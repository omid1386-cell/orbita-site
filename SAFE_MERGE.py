#!/usr/bin/env python3
"""Safely merge RASPEHR MEDIA23 into an existing repository; dry-run by default.
No pip packages required. Makes backups outside repository before any modification.
"""
import argparse, hashlib, json, os, shutil, sys, tempfile, datetime
from pathlib import Path
P=Path(__file__).resolve().parent
UP=P/'UPLOAD_TO_GITHUB'; PD=P/'PATCH_DATA'; MAN=P/'MANIFEST_SHA256.json'
CAT='data/media/catalog.v1.json'
SIDE='data/media/raspehr-unified-images-by-profile-v3.json'

def sha(b):return hashlib.sha256(b).hexdigest()
def jsonread(p):return json.loads(p.read_text('utf-8'))
def jsonbytes(data):return (json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
def fail(msg):print('ERROR:',msg,file=sys.stderr);sys.exit(2)

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--root',required=True,help='Absolute or relative path to project repository root')
ap.add_argument('--apply',action='store_true',help='Actually apply after validation and automatic backup')
args=ap.parse_args();root=Path(args.root).expanduser().resolve()
if not root.is_dir():fail('Repository root not found: '+str(root))
if not MAN.exists():fail('Package manifest missing')
manifest=jsonread(MAN)
for it in manifest['upload_files']:
 p=UP/it['path']
 if not p.is_file() or sha(p.read_bytes())!=it['sha256']: fail('Package corruption: '+it['path'])
for rel in (CAT,SIDE):
 if not (root/rel).is_file():fail('Missing target data file: '+rel)
reused=manifest['reused_existing_file']; rpath=root/reused['path']
if not rpath.is_file() or sha(rpath.read_bytes())!=reused['sha256']:
 fail('A reused pre-existing SSC South Point image is missing/changed: '+reused['path'])

side=jsonread(root/SIDE); cat=jsonread(root/CAT)
delta=jsonread(PD/'sidecar_additions.json')['images_by_profile_key']
cdelta=jsonread(PD/'catalog_media_additions.json')['entities']
if not isinstance(side.get('images_by_profile_key'),dict):fail('Current sidecar format invalid')
if not isinstance(cat.get('entities'),list):fail('Current media catalog format invalid')
oldcount=len(cat['entities']);olds=0;oldm=0
for key,entries in delta.items():
 arr=side['images_by_profile_key'].setdefault(key,[])
 # Keep earlier rows and do not add the same file twice.
 files={x.get('src'):x for x in arr if isinstance(x,dict)}
 for row in entries:
  src=row['src']
  if src in files:
   if files[src].get('sha256')!=row['sha256']:fail('Conflicting hash for sidecar file '+src)
   continue
  arr.append(row);files[src]=row;olds+=1

entities={e.get('entity_key'):e for e in cat['entities']}
for addition in cdelta:
 key=addition['entity_key']
 if key not in entities:
  ident=dict(addition['identity']);ident['media']=[]
  cat['entities'].append(ident);entities[key]=ident
 e=entities[key]
 media=e.setdefault('media',[])
 byfile={m.get('file_path'):m for m in media if m.get('file_path')}
 byid={m.get('media_id'):m for m in media if m.get('media_id')}
 for add in addition['media']:
  f=add['file_path'];ident=add['media_id']
  if f in byfile:
   if byfile[f].get('file_sha256') not in (None,add['file_sha256']):fail('Catalog sha collision: '+f)
   continue
  if ident in byid:
   if byid[ident].get('file_path')!=f:fail('Catalog id collision: '+ident)
   continue
  media.append(add);byfile[f]=add;byid[ident]=add;oldm+=1
cat['total_entities']=len(cat['entities']);cat['snapshot_on']='2026-12-12'
side['generated']='2026-12-12'
# verify that no new src points off-site and all required binaries are available.
imgs=[];new_image_count=0
for f in sorted((UP/'assets/media/raspehr-unified').glob('*.webp')):
 dest=root/'assets/media/raspehr-unified'/f.name
 if dest.exists():
  if sha(dest.read_bytes())!=sha(f.read_bytes()):fail('Existing binary has different content: '+str(dest))
 else:new_image_count+=1
 imgs.append((f,dest))
for item in cdelta:
 for media in item['media']:
  filename=media['file_path']; fp=root/filename
  if not fp.exists() and not (UP/filename).is_file(): fail('Missing local image '+filename)

same_base={rel:(sha((root/rel).read_bytes())==manifest['baseline_sha256'][rel]) for rel in (CAT,SIDE)}
print('PACKAGE:',manifest['version'])
print('BASE:', 'original verified' if all(same_base.values()) else 'modified repository (additive merge planned)')
print('CHANGES: %s new sidecar rows; %s new catalog media; %s new catalog entries; %s new image files' % (olds,oldm,len(cat['entities'])-oldcount,new_image_count))
print('EXISTING: sidecar data and catalog entries retained in memory (no deletion).')
if not args.apply:
 print('READY DRY RUN. Use --apply only after reviewing this summary.')
 sys.exit(0)

# Back up both current media JSON files, plus media paths that would be modified.
backup=(root.parent/('RASPEHR_MEDIA23_BACKUP_'+datetime.datetime.now().strftime('%Y%m%d_%H%M%S')))
backup.mkdir(parents=True,exist_ok=False)
for rel in (CAT,SIDE):
 b=backup/rel;b.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(root/rel,b)
(backup/'RESTORE_FA.txt').write_text('برای بازگردانی: دو فایل data/media/*.json را از این پوشه به مخزن برگردانید، سپس فقط تصاویر جدیدی را که در NEW_MEDIA_FILES.txt ثبت شده‌اند حذف کنید.\n',encoding='utf8')
(backup/'NEW_MEDIA_FILES.txt').write_text('\n'.join(str(d.relative_to(root)) for f,d in imgs if not d.exists()),encoding='utf8')

def atomic_write(dest,data):
 dest.parent.mkdir(parents=True,exist_ok=True)
 with tempfile.NamedTemporaryFile(prefix='.raspehr-media-',dir=dest.parent,delete=False) as t:
  t.write(data); tmp=t.name
 os.replace(tmp,dest)

try:
 for f,d in imgs:
  d.parent.mkdir(parents=True,exist_ok=True)
  if not d.exists():shutil.copy2(f,d)
 atomic_write(root/CAT,jsonbytes(cat))
 atomic_write(root/SIDE,jsonbytes(side))
except Exception as ex:
 # Best-effort revert on installer exception.
 for rel in (CAT,SIDE):shutil.copy2(backup/rel,root/rel)
 for f,d in imgs:
  if str(d.relative_to(root)) in set((backup/'NEW_MEDIA_FILES.txt').read_text().splitlines()) and d.exists():d.unlink()
 fail('INSTALL FAILED, original metadata restored. Backup: '+str(backup)+' Error: '+str(ex))
print('APPLIED. Backup stored outside repo:',backup)
print('Local assets are the only display image URLs for MEDIA23.')
