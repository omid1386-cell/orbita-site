#!/usr/bin/env python3
"""RASPEHR — conservative application of the consolidated Espash migration patch.

Requires a local clone of the existing GitHub repository and git on PATH.
Never deletes tracked files, never force-overwrites an existing new file,
and refuses to apply any source patch which does not cleanly fit the checkout.
"""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
from datetime import datetime, timezone

HERE = Path(__file__).resolve().parent
MANIFEST = HERE / 'MANIFEST_SHA256.json'
PATCH = HERE / 'PATCH_EXISTING_FILES.patch'
ADDITIONS = HERE / 'ADD_FILES'

def run(cmd, cwd, check=True):
    return subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, check=check)

def stop(message):
    print('STOP — no source files changed:', message, file=sys.stderr)
    raise SystemExit(2)

def safe_target(root, relative):
    if relative.startswith('/') or '\\' in relative or '..' in Path(relative).parts:
        stop('Unsafe manifest path: ' + relative)
    p = root / relative
    if p.is_symlink() or any(x.is_symlink() for x in p.parents if x != root.parent):
        stop('Refusing symlink path: ' + relative)
    if not p.resolve().is_relative_to(root.resolve()):
        stop('Unsafe target outside repository: ' + relative)
    return p

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def preflight(repo):
    if not (repo / '.git').exists():
        stop('Use a LOCAL git clone of the existing RASPEHR repository (not a deployed web folder).')
    m = json.loads(MANIFEST.read_text(encoding='utf-8'))
    if sha(PATCH) != m['source_patch_sha256']:
        stop('The patch checksum is wrong; re-download this release.')
    changed = m['existing_files_patched']
    extra = []
    preserve = []
    for item in m['add_files']:
        name = item['path']; source = safe_target(ADDITIONS, name)
        if not source.is_file() or sha(source) != item['sha256']:
            stop('An added file is missing or has a wrong SHA-256: ' + name)
        target = safe_target(repo, name)
        if target.exists():
            if target.is_file() and sha(target) == item['sha256']:
                preserve.append((name, 'identical; leave untouched'))
            elif name == 'data/upcoming_live.json' and target.is_file():
                # NEVER roll back an existing live snapshot to the placeholder.
                try:
                    value = json.loads(target.read_text(encoding='utf-8'))
                    if not isinstance(value, dict): raise ValueError('not a JSON object')
                except (OSError, ValueError):
                    stop('Existing near-term feed needs manual review; not replacing: ' + name)
                preserve.append((name, 'existing feed; preserve without replacement'))
            else:
                extra.append(name)
    if extra:
        stop('Different files already exist at new-file paths; manually merge these without overwriting: ' + ', '.join(extra))
    for name in changed:
        if not safe_target(repo, name).is_file():
            stop('Required original repository file is missing: ' + name)
    dirty = run(['git', 'status', '--porcelain', '--', *changed], repo)
    if dirty.returncode != 0:
        stop('Could not read git status. ' + dirty.stderr)
    if dirty.stdout.strip():
        stop('Save/commit pre-existing changes in patched source files first:\n' + dirty.stdout)
    test = run(['git', 'apply', '--check', '--whitespace=nowarn', str(PATCH)], repo, check=False)
    if test.returncode != 0:
        stop('Patch does not match this GitHub revision; STOP and request a three-way merge instead of overwriting.\n' + test.stderr)
    return m, preserve

def main():
    ap = argparse.ArgumentParser(description='Inspect/apply ONE RASPEHR migration patch without clobbering existing data')
    ap.add_argument('--repo', required=True, help='Path to local git clone (repository root)')
    ap.add_argument('--apply', action='store_true', help='Apply after passing ALL checks; without it only verifies')
    args = ap.parse_args()
    repo = Path(args.repo).expanduser().resolve()
    if not repo.is_dir(): stop('Repository folder not found: ' + str(repo))
    m, preserve = preflight(repo)
    to_copy = [item for item in m['add_files'] if not (repo / item['path']).exists()]
    print('OK: source patch can apply with context; no tracked originals will be deleted.')
    print('Original source files edited:', len(m['existing_files_patched']))
    print('New files to add:', len(to_copy), '; existing safe files preserved:', len(preserve))
    for name, reason in preserve: print('PRESERVE:', name, '—', reason)
    if not args.apply:
        print('DRY RUN complete. Re-run with --apply to install into your LOCAL clone.')
        return
    timestamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    backup = repo.parent / (repo.name + '.RASPEHR_BACKUP_' + timestamp)
    if backup.exists(): stop('Backup path exists: ' + str(backup))
    backup.mkdir(parents=True)
    originals = backup / 'ORIGINAL_FILES_BEFORE_PATCH'
    originals.mkdir()
    for name in m['existing_files_patched']:
        dst = originals / name; dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(repo/name, dst)
    (backup/'README.txt').write_text('Backup of the 8 pre-migration source files. To restore, use these copies after checking your git diff. Files not mentioned in the patch were never changed.\n',encoding='utf8')
    # Snapshot critical on-disk data before any edits. These files are NEVER a patch target.
    protected_before = {}
    for protected_dir in ('data', 'raspehr-3d'):
        folder = repo / protected_dir
        if folder.is_dir():
            for source in folder.rglob('*'):
                if source.is_file() and not source.is_symlink():
                    protected_before[source.relative_to(repo).as_posix()] = sha(source)
    (backup / 'DATA_AND_3D_HASHES_BEFORE.json').write_text(
        json.dumps(protected_before, indent=2) + '\n', encoding='utf-8')
    created = []
    patch_applied = False
    try:
        result = run(['git', 'apply', '--whitespace=nowarn', str(PATCH)], repo, check=False)
        if result.returncode != 0:
            raise RuntimeError('git apply failed: ' + result.stderr)
        patch_applied = True
        for item in to_copy:
            name = item['path']; src = ADDITIONS/name; dst = safe_target(repo,name)
            if dst.exists(): raise RuntimeError('Concurrent new file detected: '+name)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src,dst)
            created.append(dst)
        if any(sha(repo / item['path']) != item['sha256'] for item in to_copy):
            raise RuntimeError('SHA256 mismatch detected in copied files')
        for relative, digest in protected_before.items():
            path = repo / relative
            if not path.is_file() or sha(path) != digest:
                raise RuntimeError('Original data/3D content changed or disappeared: ' + relative)
    except Exception as e:
        for p in reversed(created):
            if p.exists(): p.unlink()
        if patch_applied:
            for name in m['existing_files_patched']:
                shutil.copy2(originals/name, repo/name)
        stop('Install reverted after failure: ' + str(e))
    print('APPLIED: patch and files installed in the LOCAL clone. Nothing pushed to GitHub or host.')
    print('Verified original data/ and raspehr-3d/ unchanged:', len(protected_before), 'files')
    print('Backups are OUTSIDE the repository at:', backup)
    print('NEXT: inspect git diff, run code/data tests, commit and push the approved changes.')
    print('NEXT: on host, install app + optional WordPress report plugin, configure secure sync secrets and verify real domain.')

if __name__=='__main__':
    main()
