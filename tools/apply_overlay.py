#!/usr/bin/env python3
"""Check exact Perf5 files, then copy 3 replacements with a private backup."""
import argparse, hashlib, json, os, shutil, pathlib, tempfile
BASE=pathlib.Path(__file__).resolve().parents[1]
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',required=True,type=pathlib.Path)
    ap.add_argument('--backup',type=pathlib.Path)
    ap.add_argument('--apply',action='store_true')
    a=ap.parse_args();root=a.root.resolve()
    manifest=json.loads((BASE/'tools/base-sha256.json').read_text())
    for name,digest in manifest.items():
        p=root/name
        if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=digest:
            ap.error('Different baseline: '+name+'. Do not overwrite; merge tools/perf5-espash.patch against current code.')
    diag='assets/js/keyban-espash-diagnostics.js'
    if (root/diag).exists():ap.error('Diagnostic file already exists; inspect before replacing.')
    if not a.apply: print('PASS: exact Perf5 baseline. No files written.');return
    if not a.backup:ap.error('--backup required for apply')
    backup=a.backup.resolve()
    if backup==root or root in backup.parents or backup.exists():ap.error('Backup must be a NEW path outside web root')
    for p in manifest:
        dest=backup/p;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/p,dest)
    # Write all complete files as temporary siblings first. Rename diagnostic and JS before index.
    replacement=[diag,'assets/js/app.js','index.html'];temps=[]
    try:
        for name in replacement:
            dest=root/name
            with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as t:
                t.write((BASE/'site-overlay'/name).read_bytes());t.flush();os.fsync(t.fileno())
                os.chmod(t.name,0o644);temps.append((t.name,dest))
        for tmp,dest in temps:os.replace(tmp,dest)
    finally:
        for tmp,_ in temps:
            if os.path.exists(tmp):os.unlink(tmp)
    print('Applied 3 files; private backup:',backup)
if __name__=='__main__':main()
