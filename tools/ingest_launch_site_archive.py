#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Ingest a user-provided launch-site photo archive into RASPEHR's local media bank.

Input: a ZIP whose first-level folders are Persian launch-site names.
Output:
  * converted WebP files under assets/media/raspehr-unified/
  * updated data/media/raspehr-unified-images-by-profile-v3.json
  * a JSON manifest describing matches, skips and per-profile counts

This tool is intentionally conservative: it only touches launch-site profiles
that can be matched against data/sites.json, and it de-duplicates images within
one profile by perceptual hash and by final file path.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import zipfile
from collections import defaultdict
import datetime as dt

from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ZIP = Path('/mnt/data/پایگاه های پرتاب.zip')
SIDECAR = ROOT / 'data' / 'media' / 'raspehr-unified-images-by-profile-v3.json'
ASSET_DIR = ROOT / 'assets' / 'media' / 'raspehr-unified'
SITES = ROOT / 'data' / 'sites.json'
MANIFEST = ROOT / 'docs' / 'launch_site_archive_ingest_manifest_stage_j.json'
REPORT = ROOT / 'docs' / 'LAUNCH_SITE_MEDIA_STAGE_J_FA.md'
TODAY = dt.date.today().isoformat()
ORIGIN_TAG = 'STAGE_J_USER_UPLOAD_2026-12-13'
LICENSE_CLAIM = 'User-supplied local archive for RASPEHR launch-site media enrichment'
REVIEWER = 'RASPEHR Stage J local archive ingest'
PERSIAN_ROOT = 'پایگاه های پرتاب'
ALIASES = {
    'پایگاه فضایی امام خمینی': 'imam-khomeini',
    'پایگاه فضایی امام خمینی (سمنان)': 'imam-khomeini',
    'پایگاه فضایی چابهار': 'chabahar',
}
VALID_EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.bmp', '.tif', '.tiff'}


def load_sites(path: Path):
    rows = json.loads(path.read_text(encoding='utf-8'))
    exact = {r.get('fa'): r.get('id') for r in rows if isinstance(r, dict) and r.get('fa') and r.get('id')}
    exact.update(ALIASES)
    return exact


def dhash(img: Image.Image, size: int = 8) -> str:
    img = img.convert('L').resize((size + 1, size), Image.Resampling.LANCZOS)
    bits = []
    px = list(img.getdata())
    for row in range(size):
        base = row * (size + 1)
        for col in range(size):
            bits.append('1' if px[base + col] > px[base + col + 1] else '0')
    return f'{int("".join(bits), 2):0{size*size//4}x}'


def distance_hex(a: str, b: str) -> int:
    return (int(a, 16) ^ int(b, 16)).bit_count()


def open_image(blob: bytes) -> Image.Image:
    with Image.open(io.BytesIO(blob)) as im:
        out = ImageOps.exif_transpose(im)
        if out.mode not in ('RGB', 'RGBA'):
            out = out.convert('RGB')
        elif out.mode == 'RGBA':
            base = Image.new('RGB', out.size, (255, 255, 255))
            base.paste(out, mask=out.getchannel('A'))
            out = base
        return out.copy()


def normalize_webp(img: Image.Image, max_dim: int = 1800) -> bytes:
    img = img.copy()
    w, h = img.size
    scale = min(1.0, float(max_dim) / max(w, h)) if max(w, h) else 1.0
    if scale < 1.0:
        img = img.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)
    bio = io.BytesIO()
    img.save(bio, format='WEBP', quality=84, method=6)
    return bio.getvalue()


def profile_key(site_id: str) -> str:
    return f'launch_site:launch_site:{site_id}'


def file_stem_sha(content: bytes) -> tuple[str, str]:
    sha = hashlib.sha256(content).hexdigest()
    return sha[:24], sha


def ensure_sidecar(path: Path):
    if path.exists():
        return json.loads(path.read_text(encoding='utf-8'))
    return {
        'version': '3.0',
        'generated': TODAY,
        'offline_image_assets': True,
        'images_by_profile_key': {}
    }


def caption_fa(site_name: str, ordinal: int) -> str:
    if ordinal == 1:
        return f'نمایی از {site_name}'
    return f'نمایی از {site_name} — تصویر {ordinal}'


def caption_en(site_name: str, ordinal: int) -> str:
    if ordinal == 1:
        return f'{site_name} — view'
    return f'{site_name} — view {ordinal}'


def rel_asset_path(stem24: str) -> str:
    return f'assets/media/raspehr-unified/{stem24}.webp'


def ingest(zip_path: Path, sidecar_path: Path = SIDECAR, asset_dir: Path = ASSET_DIR,
           sites_path: Path = SITES, manifest_path: Path = MANIFEST, report_path: Path = REPORT):
    site_map = load_sites(sites_path)
    sidecar = ensure_sidecar(sidecar_path)
    profiles = sidecar.setdefault('images_by_profile_key', {})
    asset_dir.mkdir(parents=True, exist_ok=True)

    summary = {
        'zip': str(zip_path), 'generated_on': TODAY, 'origin_tag': ORIGIN_TAG,
        'matched_profiles': {}, 'unmatched_folders': [], 'skipped_files': [],
        'new_assets_written': 0, 'rows_added': 0
    }

    with zipfile.ZipFile(zip_path) as zf:
        grouped: dict[str, list[zipfile.ZipInfo]] = defaultdict(list)
        for info in zf.infolist():
            if info.is_dir():
                continue
            parts = [p for p in info.filename.split('/') if p]
            if len(parts) < 3 or parts[0] != PERSIAN_ROOT:
                continue
            ext = Path(parts[-1]).suffix.lower()
            if ext not in VALID_EXTS:
                summary['skipped_files'].append({'path': info.filename, 'reason': 'unsupported_extension'})
                continue
            grouped[parts[1]].append(info)

        for folder_name, infos in sorted(grouped.items()):
            site_id = site_map.get(folder_name)
            if not site_id:
                summary['unmatched_folders'].append(folder_name)
                continue
            pkey = profile_key(site_id)
            existing = profiles.setdefault(pkey, [])
            existing_src = {row.get('src') for row in existing if isinstance(row, dict) and row.get('src')}
            existing_hashes = []
            for row in existing:
                if not isinstance(row, dict):
                    continue
                h = row.get('dhash')
                if isinstance(h, str) and h:
                    existing_hashes.append(h)
            added = []
            phashes = existing_hashes[:]
            ordinal = len(existing) + 1
            for info in infos:
                try:
                    blob = zf.read(info)
                    img = open_image(blob)
                    ph = dhash(img)
                except (KeyError, OSError, UnidentifiedImageError, ValueError) as exc:
                    summary['skipped_files'].append({'path': info.filename, 'reason': f'read_error:{type(exc).__name__}'})
                    continue
                if any(distance_hex(ph, prior) == 0 for prior in phashes if isinstance(prior, str) and prior):
                    summary['skipped_files'].append({'path': info.filename, 'reason': 'duplicate_perceptual_hash'})
                    continue
                out = normalize_webp(img)
                stem24, sha256 = file_stem_sha(out)
                rel = rel_asset_path(stem24)
                if rel in existing_src:
                    summary['skipped_files'].append({'path': info.filename, 'reason': 'duplicate_existing_asset'})
                    continue
                (asset_dir / f'{stem24}.webp').write_bytes(out)
                summary['new_assets_written'] += 1
                row = {
                    'src': rel,
                    'sha256': sha256,
                    'role': 'facility',
                    'kind': 'photo',
                    'caption_fa': caption_fa(folder_name, ordinal),
                    'caption_en': caption_en(folder_name, ordinal),
                    'source': '',
                    'license_claim': LICENSE_CLAIM,
                    'status': 'USER_ARCHIVE_SELECTED',
                    'origin': ORIGIN_TAG,
                    'dhash': ph,
                }
                existing.append(row)
                added.append(row)
                existing_src.add(rel)
                phashes.append(ph)
                ordinal += 1
                summary['rows_added'] += 1

            summary['matched_profiles'][pkey] = {
                'site_fa': folder_name,
                'site_id': site_id,
                'input_files': len(infos),
                'new_rows_added': len(added),
                'total_rows_after': len(existing),
            }

    sidecar['generated'] = TODAY
    sidecar['version'] = sidecar.get('version', '3.0')
    sidecar['offline_image_assets'] = True
    sidecar_path.write_text(json.dumps(sidecar, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    manifest_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    matched = [v for v in summary['matched_profiles'].values() if v['new_rows_added'] > 0]
    total_profiles = len(summary['matched_profiles'])
    report_lines = [
        '# گزارش ادغام آرشیو محلی پایگاه‌های پرتاب — مرحله J',
        '',
        f'- فایل ورودی: `{zip_path.name}`',
        f'- تاریخ اجرا: {TODAY}',
        f'- تعداد پوشه‌های شناسایی‌شده: {total_profiles}',
        f'- تعداد تصاویر جدید افزوده‌شده: {summary["rows_added"]}',
        f'- تعداد فایل‌های WebP نوشته‌شده: {summary["new_assets_written"]}',
        f'- پوشه‌های بدون تطبیق: {len(summary["unmatched_folders"])}',
        '',
        '## جمع‌بندی تطبیق‌ها',
        '',
        '| نام پایگاه | شناسه | فایل ورودی | تصویر جدید | مجموع پس از ادغام |',
        '|---|---:|---:|---:|---:|',
    ]
    for pkey, row in sorted(summary['matched_profiles'].items(), key=lambda kv: kv[1]['site_fa']):
        report_lines.append(f"| {row['site_fa']} | `{row['site_id']}` | {row['input_files']} | {row['new_rows_added']} | {row['total_rows_after']} |")
    if summary['unmatched_folders']:
        report_lines += ['', '## پوشه‌های بدون تطبیق خودکار', '']
        for name in summary['unmatched_folders']:
            report_lines.append(f'- {name}')
    if summary['skipped_files']:
        report_lines += ['', '## فایل‌های عبور داده‌نشده', '']
        for row in summary['skipped_files'][:50]:
            report_lines.append(f"- `{row['path']}` — {row['reason']}")
        if len(summary['skipped_files']) > 50:
            report_lines.append(f'- ... و {len(summary["skipped_files"]) - 50} مورد دیگر در فایل manifest JSON')
    report_path.write_text('\n'.join(report_lines) + '\n', encoding='utf-8')
    return summary


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip_path', nargs='?', default=str(DEFAULT_ZIP))
    args = parser.parse_args(argv)
    summary = ingest(Path(args.zip_path))
    print(json.dumps({
        'matched_profiles': len(summary['matched_profiles']),
        'rows_added': summary['rows_added'],
        'new_assets_written': summary['new_assets_written'],
        'unmatched_folders': len(summary['unmatched_folders']),
        'skipped_files': len(summary['skipped_files']),
    }, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
