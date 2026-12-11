#!/usr/bin/env python3
"""Fail-closed release preflight. Reads only; NEVER overwrites repository files."""
import argparse, hashlib, json
from pathlib import Path

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def main():
    p=argparse.ArgumentParser(description='Check a freshly cloned orbita-site against the source baseline of the V2.1.1 patch, without modifying it.')
    p.add_argument('--repo',required=True,help='Local path to a fresh clone of GitHub main')
    args=p.parse_args()
    root=Path(__file__).resolve().parent.parent
    target=Path(args.repo).expanduser().resolve()
    manifest=root/'RELEASE_DOCS/RASPEHR_FINAL_AUDIT_V211/MANIFEST.json'
    data=json.loads(manifest.read_text(encoding='utf-8'))
    counts={'safe':0,'already':0,'conflict':0}
    conflicts=[]
    for obj in data['records']:
        f=target/obj['path']
        if not f.exists():
            if obj['action']=='add':counts['safe']+=1
            else:
                counts['conflict']+=1;conflicts.append((obj['path'],'original file is missing'))
            continue
        if not f.is_file():
            counts['conflict']+=1;conflicts.append((obj['path'],'not a regular file'));continue
        current=sha(f)
        if current==obj['sha256']:counts['already']+=1
        elif obj['baseline_sha256'] and current==obj['baseline_sha256']:counts['safe']+=1
        else:counts['conflict']+=1;conflicts.append((obj['path'],'GitHub copy differs from both baseline and patch'))
    missing=[name for name in data['omitted_unchanged_base_files'] if not (target/name).is_file()]
    print('Already patched:',counts['already'],'Safe against known baseline:',counts['safe'],'Conflicts:',counts['conflict'],'Missing inherited files:',len(missing))
    for path,why in conflicts[:100]: print('CONFLICT:',path,why)
    for path in missing[:100]:print('MISSING IN REPOSITORY:',path)
    if conflicts or missing:
        print('STOP: Merge differences and restore required inherited files before publishing. No files were changed.')
        return 2
    print('PASS for known baseline. No files were changed. Run deployment in one commit and verify real workflows/Render.')
    return 0
if __name__=='__main__':raise SystemExit(main())
