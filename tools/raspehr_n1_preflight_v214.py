#!/usr/bin/env python3
"""Read-only safe preflight: check modified files against V2.1.2 expected hashes.
Run from the root of the checkout BEFORE overlaying the N1 patch.
No files are written or deleted. Exit 1 on unknown changes.
"""
from pathlib import Path
import hashlib,json,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
manifest=Path(__file__).resolve().parent.parent/'RELEASE_DOCS'/'RASPEHR_N1_V214'/'MANIFEST_SHA256.json'
if not manifest.is_file():
 print('FAIL: manifest missing:',manifest);sys.exit(1)
checks=json.loads(manifest.read_text(encoding='utf-8'))['changes'];errors=[]
for rel,v in checks.items():
 p=root/rel
 if not p.is_file():
  if v['previous_sha256']:errors.append(rel+' | MISSING EXISTING BASELINE FILE')
  else:print('SAFE NEW',rel)
  continue
 actual=hashlib.sha256(p.read_bytes()).hexdigest()
 if actual==v['new_sha256']: print('ALREADY INSTALLED',rel)
 elif v['previous_sha256'] and actual==v['previous_sha256']:print('SAFE UPDATE',rel)
 else:errors.append(rel+' | CONFLICT (unexpected current SHA256 '+actual+')')
for issue in errors:print('STOP',issue)
print('PREFLIGHT', 'FAIL' if errors else 'PASS', 'conflicts:',len(errors))
sys.exit(1 if errors else 0)
