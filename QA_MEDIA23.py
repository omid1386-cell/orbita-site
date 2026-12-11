#!/usr/bin/env python3
"""Validate installed RASPEHR MEDIA23 images and metadata with Python stdlib only."""
import argparse,json,hashlib,sys
from pathlib import Path
P=Path(__file__).resolve().parent
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--root',required=True)
a=p.parse_args(); root=Path(a.root).expanduser().resolve()
fail=[];checks=0
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
try:
 side=json.loads((root/'data/media/raspehr-unified-images-by-profile-v3.json').read_text('utf-8'))['images_by_profile_key']
 cat=json.loads((root/'data/media/catalog.v1.json').read_text('utf-8'))
 entities={x['entity_key']:x for x in cat['entities']}
 expected=json.loads((P/'PATCH_DATA/sidecar_additions.json').read_text('utf-8'))['images_by_profile_key']
 for key,images in expected.items():
  if key not in side: fail.append('Missing profile sidecar '+key);continue
  if key not in entities: fail.append('Missing profile in media catalog '+key);continue
  for row in images:
   src=row['src']; candidates=[r for r in side[key] if r.get('src')==src]
   if len(candidates)!=1:fail.append('Sidecar count not 1 '+key+' '+src)
   records=[r for r in entities[key]['media'] if r.get('file_path')==src]
   if len(records)!=1:fail.append('Catalog count not 1 '+key+' '+src);continue
   rec=records[0]; fp=root/src
   if not fp.is_file():fail.append('Missing image '+src);continue
   digest=sha(fp);checks+=1
   if digest!=row['sha256'] or digest!=rec['file_sha256'] or Path(src).stem!=digest[:24]:fail.append('Wrong SHA '+src)
   if rec['verification']['status']!='verified' or not rec['source']['url'].startswith('https://'):
    fail.append('Unapproved image '+src)
   if not rec['rights'].get('credit') or not rec['rights'].get('license'):
    fail.append('Missing rights '+src)
 print('CHECKED images:',checks,'expected:',sum(map(len,expected.values())),'profiles:',len(expected),'catalog entries:',len(cat['entities']))
 if fail:
  print('FAILED:');print('\n'.join(fail));sys.exit(1)
 print('PASS: all 55 images resolve locally, have matching SHA256 and source/credit/license metadata. (No live-browser or external license audit.)')
except Exception as e:
 print('ERROR:',repr(e));sys.exit(2)
