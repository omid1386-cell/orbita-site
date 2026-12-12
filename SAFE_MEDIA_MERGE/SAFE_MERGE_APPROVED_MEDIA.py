#!/usr/bin/env python3
"""Idempotent media-only merge into a locally checked-out RASPEHR repository.
Requires approved_catalog_records.json / approved_sidecar_patch.json alongside this file.
Copies no images. Copy approved image assets from UPLOAD_TO_GITHUB first.
"""
import json, hashlib, argparse, shutil
from pathlib import Path

p=argparse.ArgumentParser(description='Merge only 8 reviewed V2.5.5 media records into current repository')
p.add_argument('repo',type=Path,help='Path to root of a local RASPEHR Git checkout')
a=p.parse_args(); repo=a.repo.resolve(); here=Path(__file__).resolve().parent
catalog=repo/'data/media/catalog.v1.json'
sidecar=repo/'data/media/raspehr-unified-images-by-profile-v3.json'
assert catalog.is_file() and sidecar.is_file(), 'Could not find RASPEHR media JSON at repository root'
records=json.loads((here/'approved_catalog_records.json').read_text(encoding='utf-8'))
patch=json.loads((here/'approved_sidecar_patch.json').read_text(encoding='utf-8'))
oldcat=json.loads(catalog.read_text(encoding='utf-8'))
oldside=json.loads(sidecar.read_text(encoding='utf-8'))
entities={e['entity_key']:e for e in oldcat['entities']}
inserted=0
for rec in records:
    key=rec['entity_key']; path=rec['file_path']; sha=rec['raspehr_local_image']['sha256']
    assert key in entities, f'Unknown entity {key}'
    binary=repo/path
    assert binary.is_file(),f'Missing approved image {path}'
    assert hashlib.sha256(binary.read_bytes()).hexdigest()==sha, f'SHA256 failed {path}'
    row=dict(rec)
    row['media_id']='raspehr-v255-'+sha[:20]
    row['verification']=dict(row['verification']);row['verification'].update({'reviewed_on':'2026-12-12','reviewer':'RASPEHR v2.5.5 Commons source/license & visual cross-check'})
    media=entities[key].setdefault('media',[])
    if not any(m.get('file_path')==path for m in media):media.append(row);inserted+=1
    side_rows=oldside.setdefault('images_by_profile_key',{}).setdefault(key,[])
    for r in patch['images_by_profile_key'].get(key,[]):
        if not any(e.get('src')==r.get('src') for e in side_rows):side_rows.append(r)
if inserted:
    for f in (catalog,sidecar):
        backup=f.with_suffix(f.suffix+'.bak-v255');shutil.copy2(f,backup)
    catalog.write_text(json.dumps(oldcat,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    sidecar.write_text(json.dumps(oldside,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Media records newly added: {inserted}; all approved image hashes verified; prior records retained.')
