#!/usr/bin/env python3
"""Build data/globe_entities_v1.json: the few fields the 3D globe needs from
companies.json, sites.json and recovery_sites.json (≈6 MB -> ≈0.2 MB).
Deterministic; safe to re-run. The globe falls back to the full files if this
file is missing or invalid, so a stale copy can never break the view."""
from __future__ import annotations
import argparse, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
FIELDS = ('id', 'cat', 'secondary_categories', 'fa', 'en', 'country', 'country_fa', 'city', 'city_fa',
          'lat', 'lon', 'coordinates_precision', 'coordinate_precision', 'coordinate_note_fa')

def slim(rows):
    return [{k: r[k] for k in FIELDS if k in r} for r in rows if isinstance(r, dict)]

def build(root=ROOT):
    d = root / 'data'
    companies = json.loads((d / 'companies.json').read_text(encoding='utf-8'))
    sites = json.loads((d / 'sites.json').read_text(encoding='utf-8'))
    recovery = json.loads((d / 'recovery_sites.json').read_text(encoding='utf-8'))['sites']
    out = {'schema_version': 1, 'company': slim(companies), 'site': slim(sites), 'recovery': slim(recovery)}
    out['counts'] = {k: len(out[k]) for k in ('company', 'site', 'recovery')}
    assert out['counts'] == {'company': len(companies), 'site': len(sites), 'recovery': len(recovery)}
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--apply', action='store_true'); a = ap.parse_args()
    out = build()
    text = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    if a.apply:
        (ROOT / 'data' / 'globe_entities_v1.json').write_text(text, encoding='utf-8')
    print('globe_entities_v1', out['counts'], '%.0f KB' % (len(text.encode()) / 1024))

if __name__ == '__main__':
    main()
