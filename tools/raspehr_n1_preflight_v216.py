#!/usr/bin/env python3
"""Read-only V2.1.6 source conflict checker: run before copying files."""
from pathlib import Path
import json, hashlib, sys
repo=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
manifest=json.loads((Path(__file__).resolve().parent.parent/'RELEASE_DOCS/RASPEHR_N1_V216/FILE_MANIFEST_SHA256.json').read_text(encoding='utf-8'))
problems=[]
for name,spec in manifest['files'].items():
 p=repo/name
 if not p.exists():
  if spec.get('previous'):
   problems.append((name,'MISSING PRE-EXISTING'))
  else:print('NEW',name)
  continue
 current=hashlib.sha256(p.read_bytes()).hexdigest()
 if current==spec['sha256']:
  print('ALREADY',name)
 elif spec.get('previous') and current==spec['previous']:
  print('SAFE BASELINE',name)
 else:
  problems.append((name,'CONFLICT — newer or unexpected version'))
if problems:
 print('STOP; manual merge required:')
 for x in problems: print(' -',*x)
 sys.exit(2)
print('PASS: no conflicts in the checked file set. This does not replace real browser tests.')
