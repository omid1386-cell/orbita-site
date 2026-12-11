#!/usr/bin/env python3
"""Validate the delta payload and preflight the user's current repo. Read-only by design."""
import argparse, hashlib, json, sys
from pathlib import Path

def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
    return h.hexdigest()

def main():
    parser=argparse.ArgumentParser(description='Validate exact V2.5.2 source patch; no writes')
    parser.add_argument('--root',help='Path to target repository/source root. Omit to check payload only.')
    a=parser.parse_args()
    here=Path(__file__).resolve().parent
    data=json.loads((here/'MANIFEST_SHA256.json').read_text(encoding='utf-8'))
    root=Path(a.root).expanduser().resolve() if a.root else None
    err=[];compatible=[];already=[]
    for item in data['files']:
        rel=Path(item['path'])
        if rel.is_absolute() or '..' in rel.parts:
            err.append('Unsafe path: '+str(rel));continue
        patch=here/'UPLOAD_TO_GITHUB'/rel
        if not patch.is_file() or sha(patch)!=item['target_sha256']:
            err.append('Patch integrity error: '+str(rel));continue
        if root:
            target=root/rel
            if target.exists():
                if not target.is_file():err.append('Not regular file: '+str(rel));continue
                actual=sha(target)
                if actual==item['target_sha256']:already.append(str(rel))
                elif item['change']=='modified' and actual==item['source_sha256']:compatible.append(str(rel))
                else:err.append('CONFLICT: '+str(rel))
            elif item['change']=='added':compatible.append(str(rel))
            else:err.append('MISSING ORIGINAL: '+str(rel))
    if err:
        print('BLOCKED:',len(err),'issue(s)')
        for e in err:print(' -',e)
        return 1
    if root:
        print('READY:',len(compatible),'changes to apply;',len(already),'already at target hash; checked',len(data['files']),'files.')
    else:
        print('PATCH INTEGRITY PASS:',len(data['files']),'files.')
    return 0
if __name__=='__main__':sys.exit(main())
