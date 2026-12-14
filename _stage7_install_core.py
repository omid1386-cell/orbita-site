#!/usr/bin/env python3
"""RASPEHR Step7 additive, transactional preflight/install, never contacts GitHub or Render.
On *latest real* source checkout, with K4 already present: --check then --apply.
On five-part old archive, deliberately BLOCKS: do not infer it is a current deploy source.
"""
import argparse,hashlib,json,os,sys,tempfile,zipfile,datetime,re
from pathlib import Path
HERE=Path(__file__).resolve().parent
PAYLOAD=HERE/'ONLY_CHANGES'
MANIFEST=PAYLOAD/'docs/STEP7_STAGE_MANIFEST.json'
DATA_SOURCES=(
 'data/companies.json','data/companies_components.json','data/verified_relations.json',
 'data/sites.json','data/recovery_sites.json')
# Tags inserted once; all main JavaScript and data files remain exactly as in the target checkout.
MAIN_HEAD=(
 '<link rel="stylesheet" href="assets/css/raspehr-dossier-expand-step1.css?v=step7-20261214">',
 '<link rel="stylesheet" href="assets/css/raspehr-wayback-stage5.css?v=step7-20261214">',
 '<link rel="stylesheet" href="assets/css/raspehr-satellite-handoff-step6.css?v=step7-20261214">',
)
MAIN_BODY=(
 '<script defer src="assets/js/raspehr-dossier-expand-step1.js?v=step7-20261214"></script>',
 '<script defer src="assets/js/raspehr-wayback-stage5-config.js?v=step7-20261214"></script>',
 '<script defer src="assets/js/raspehr-wayback-stage5.js?v=step7-20261214"></script>',
 '<script defer src="assets/js/raspehr-satellite-handoff-step6-parent.js?v=step7-20261214"></script>',
)
CHILD_HEAD=(
 '<link rel="stylesheet" href="assets/css/raspehr-dossier-expand-step1.css?v=step7-20261214">',
 '<link rel="stylesheet" href="assets/css/raspehr-satellite-handoff-step6.css?v=step7-20261214">',
)
CHILD_BODY=(
 '<script defer src="assets/js/raspehr-dossier-expand-step1.js?v=step7-20261214"></script>',
)
CHILD_BEFORE_PROTOTYPE='<script src="assets/js/raspehr-satellite-handoff-step6-child.js?v=step7-20261214"></script>'

def checksum(data):return hashlib.sha256(data).hexdigest()
def desc(path):return str(path).replace(os.sep,'/')
def is_safe_repo(repo):
 return (repo/'index.html').is_file() and (repo/'raspehr-3d/index.html').is_file() and (repo/'assets/js/app.js').is_file()
def captured_data(repo):
 d={}
 for f in repo.glob('data/**/*.json'):
  if f.is_file():d[f.relative_to(repo).as_posix()]=checksum(f.read_bytes())
 return d

def has_asset(text,tag):
 m=re.search(r'(?:href|src)="([^"?]+)',tag)
 return bool(m and m.group(1) in text)

def transform(text,rel):
 if text.count('</head>')!=1 or text.count('</body>')!=1:
  raise ValueError(rel+' missing/duplicated HTML closures')
 if rel=='index.html':
  if 'id="detail"' not in text or 'id="raspehrStage5Frame"' not in text:
   raise ValueError('2D dossier / existing 3D integration not found')
  for tag in MAIN_HEAD:
   if not has_asset(text,tag):
    text=text.replace('</head>','  '+tag+'\n</head>',1)
  for tag in MAIN_BODY:
   if not has_asset(text,tag):
    text=text.replace('</body>','  '+tag+'\n</body>',1)
 else:
  if 'id="dossierOverlay"' not in text or 'id="stage5BackToMap"' not in text:
   raise ValueError('3D dossier / Stage5 return not found')
  for tag in CHILD_HEAD:
   if not has_asset(text,tag):text=text.replace('</head>','  '+tag+'\n</head>',1)
  for tag in CHILD_BODY:
   if not has_asset(text,tag):text=text.replace('</body>','  '+tag+'\n</body>',1)
  if not has_asset(text,CHILD_BEFORE_PROTOTYPE):
   anchor='<script src="assets/js/prototype.js'
   if text.count(anchor)!=1:raise ValueError('3D prototype loading anchor missing/ambiguous')
   text=text.replace(anchor,'  '+CHILD_BEFORE_PROTOTYPE+'\n  '+anchor,1)
 return text

def preflight(repo):
 errors=[];updates={};manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
 if not is_safe_repo(repo):errors.append('not a recognized RASPEHR checkout');return errors,updates,{}
 needs=('assets/js/raspehr-satellite-map-v268.js','assets/js/raspehr-satellite-config.js',
 'assets/js/raspehr-stage5-switch.js','raspehr-3d/assets/js/stage5-integration.js')
 for path in needs:
  if not (repo/path).is_file():errors.append('missing prerequisite '+path)
 index=(repo/'index.html').read_text(encoding='utf-8')
 if 'raspehr-satellite-map-v268.js' not in index:
  errors.append('K4 satellite script not referenced in HTML: old archive is NOT the latest target')
 if 'window.map' not in (repo/'assets/js/app.js').read_text(encoding='utf-8',errors='ignore'):
  errors.append('window.map integration missing: unknown app structure')
 # Do not include any previously installed step files with different bytes.
 for item in manifest['stage_files']:
  rel=item['path'];origin=PAYLOAD/rel;dest=repo/rel
  if not origin.is_file() or checksum(origin.read_bytes())!=item['sha256']:
   errors.append('package corrupt: '+rel);continue
  if dest.is_symlink():errors.append('symlink at target: '+rel)
  elif dest.exists() and not dest.is_file():errors.append('not a regular target: '+rel)
  elif dest.exists() and checksum(dest.read_bytes())!=item['sha256']:
   errors.append('CONFLICT existing: '+rel)
  elif not dest.exists():updates[rel]=origin.read_bytes()
 for rel in ('index.html','raspehr-3d/index.html'):
  dest=repo/rel
  if dest.is_symlink():errors.append('symlink at HTML target '+rel);continue
  try:
   before=dest.read_text(encoding='utf-8')
   after=transform(before,rel)
   # If a prior script version is installed, block manual review unless exact Step7 set is already present.
   # Existing Step1 tags may use an older cache version. Reuse them (do not duplicate).
   # Detect broken half-installed S5 and duplicated scripts, but allow independent stages.
   critical=('raspehr-wayback-stage5-config.js','raspehr-wayback-stage5.js')
   if rel=='index.html' and (critical[0] in before)!=(critical[1] in before):
    errors.append('partially installed S5 references in index.html')
   asset_set=MAIN_HEAD+MAIN_BODY if rel=='index.html' else CHILD_HEAD+CHILD_BODY+(CHILD_BEFORE_PROTOTYPE,)
   for tag in asset_set:
    m=re.search(r'(?:href|src)="([^"?]+)',tag)
    if m and before.count(m.group(1))>1:
     errors.append('duplicate reference '+m.group(1)+' in '+rel)
   if before!=after:updates[rel]=after.encode('utf-8')
  except Exception as exc:errors.append(rel+': '+str(exc))
 source_hashes=captured_data(repo)
 return errors,updates,source_hashes

def apply(repo,changes,before_data):
 # Single backup is created BEFORE writing to any destination.
 label=hashlib.sha256((repo/'index.html').read_bytes()).hexdigest()[:12]
 archive=repo.parent/('RASPEHR_UNIFIED8_BACKUP_'+label+'.zip')
 existed=[p for p in changes if (repo/p).is_file()]
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
  for p in existed:z.write(repo/p,p)
  z.writestr('STEP7_BACKUP_META.json',json.dumps({'created':datetime.datetime.now(datetime.timezone.utc).isoformat(),
   'original_sha256':{p:checksum((repo/p).read_bytes()) for p in existed},
   'new_paths':[p for p in changes if p not in existed]},ensure_ascii=False,indent=2))
 written=[]
 try:
  for rel,data in changes.items():
   target=repo/rel;target.parent.mkdir(parents=True,exist_ok=True)
   fd,tmp=tempfile.mkstemp(prefix='.rs-step7-',dir=str(target.parent))
   try:
    with os.fdopen(fd,'wb') as f:f.write(data)
    os.replace(tmp,target)
   finally:
    if os.path.exists(tmp):os.unlink(tmp)
   written.append(rel)
  if captured_data(repo) != {**before_data,**{k:checksum(v) for k,v in changes.items() if k.startswith('data/') and k.endswith('.json')}}:
   raise RuntimeError('Data integrity verification failed, rollback initiated')
 except Exception:
  with zipfile.ZipFile(archive) as z:
   originals=set(existed)
   for rel in written:
    dest=repo/rel
    if rel in originals:dest.write_bytes(z.read(rel))
    else:dest.unlink(missing_ok=True)
  raise
 return archive

def run():
 a=argparse.ArgumentParser()
 a.add_argument('--repo',required=True,type=Path)
 action=a.add_mutually_exclusive_group(required=True)
 action.add_argument('--check',action='store_true');action.add_argument('--apply',action='store_true')
 a.add_argument('--json',action='store_true',help='output status as JSON')
 args=a.parse_args();repo=args.repo.resolve()
 errors,updates,datahash=preflight(repo)
 res={'status':'BLOCKED' if errors else ('READY' if updates else 'NO_CHANGES'),
      'repo':str(repo),'errors':errors,'files_to_add_or_update':sorted(updates),'existing_json_count':len(datahash)}
 if args.apply and not errors and updates:
  backup=apply(repo,updates,datahash)
  res['status']='APPLIED';res['backup']=str(backup)
 if args.json:print(json.dumps(res,ensure_ascii=False,indent=2))
 else:
  print('STATUS: '+res['status'])
  for e in errors:print(' BLOCK:',e)
  for f in sorted(updates):print(' ',f)
  if 'backup' in res:print('Backup:',res['backup'])
 return 2 if errors else 0
if __name__=='__main__':sys.exit(run())
