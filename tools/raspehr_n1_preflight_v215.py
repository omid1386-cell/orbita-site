#!/usr/bin/env python3
"""Read-only V2.1.5 deployment guard, compare expected V2.1.4 checksums."""
from pathlib import Path
import hashlib,json,argparse,sys
p=argparse.ArgumentParser();p.add_argument('--root',required=True);args=p.parse_args()
root=Path(args.root)
manifest=json.loads((Path(__file__).resolve().parent.parent/'RELEASE_DOCS/RASPEHR_N1_V215/FILE_MANIFEST_SHA256.json').read_text())
errors=[];safe=0;already=0
for info in manifest['modified']:
    target=root/info['path']
    if not target.is_file(): errors.append(('MISSING_PARENT',info['path']));continue
    digest=hashlib.sha256(target.read_bytes()).hexdigest()
    if digest==info['sha256_before']:safe+=1
    elif digest==info['sha256_after']:already+=1
    else:errors.append(('CONFLICT',info['path']))
for name in manifest['added']:
    target=root/name
    if target.exists():
        expected=(Path(__file__).resolve().parent.parent/name)
        if expected.exists() and target.read_bytes()==expected.read_bytes():already+=1
        else:errors.append(('EXISTING_NEW_FILE_CONFLICT',name))
    else:safe+=1
print(json.dumps({'safe_to_add_or_replace':safe,'already_installed':already,'conflicts':errors},ensure_ascii=False,indent=2))
sys.exit(2 if errors else 0)
