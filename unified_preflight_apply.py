#!/usr/bin/env python3
"""One transaction to combine RASPEHR Steps 1..8 on latest K4-enabled checkout.
No network use; no Github/Render modifications. Abort on any discrepancy.
"""
import argparse,importlib.util,hashlib,json,re,sys
from pathlib import Path
HERE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('stage7_core',HERE/'_stage7_install_core.py')
core=importlib.util.module_from_spec(spec);spec.loader.exec_module(core)
CSS='assets/css/raspehr-verified-tabs-overflow-step8.css'
# An explicit sentinel avoids duplicate references, including older installed Step8.
LINE="    styles.push('assets/css/raspehr-verified-tabs-overflow-step8.css?v=20261214-unified8');\\n"

def sha(b):return hashlib.sha256(b).hexdigest()
def preflight(repo):
 errors,updates,orig=core.preflight(repo)
 manifest=json.loads((HERE/'UNIFIED_MANIFEST.json').read_text(encoding='utf-8'))
 for item in manifest['files']:
  rel=item['path']; src=HERE/'ONLY_CHANGES'/rel; dest=repo/rel
  if rel.startswith('/') or '..' in Path(rel).parts or not src.is_file() or sha(src.read_bytes())!=item['sha256']:
   errors.append('bad package file '+rel);continue
  if dest.is_symlink():errors.append('symlink target '+rel)
  elif dest.exists() and (not dest.is_file() or sha(dest.read_bytes())!=item['sha256']):
   errors.append('CONFLICT existing '+rel)
  elif not dest.exists(): updates[rel]=src.read_bytes()
 if not (repo/'assets/css/app.css').is_file() or not (repo/'assets/js/app.js').is_file():
  errors.append('missing specialist dossier main assets')
 else:
  css=(repo/'assets/css/app.css').read_text(encoding='utf8',errors='replace')
  js=(repo/'assets/js/app.js').read_text(encoding='utf8',errors='replace')
  if 'verified-tabs' not in css or 'verified-tab' not in js:
   errors.append('specialist dossier verified tabs not detected')
 path=repo/'index.html'
 if path.is_file():
  before=updates.get('index.html',path.read_bytes())
  try:
   t=before.decode('utf-8')
   refs=t.count('raspehr-verified-tabs-overflow-step8.css')
   if refs>1: raise RuntimeError('duplicate Step8 reference')
   if refs==0:
    if 'var styles = embedded ? [' not in t:raise RuntimeError('missing shared stylesheet dispatcher')
    marker='styles.forEach(function (href) { document.write('
    pos=t.find(marker)
    match=(pos if pos>=0 and t.count(marker)==1 else None)
    if match is None:raise RuntimeError('missing or ambiguous stylesheet injection anchor')
    t=t[:t.rfind("\n",0,match)+1]+LINE.replace('\\n','\n')+t[t.rfind("\n",0,match)+1:]
    updates['index.html']=t.encode('utf-8')
   elif 'assets/css/raspehr-verified-tabs-overflow-step8.css' not in t:
    raise RuntimeError('bad Step8 reference')
  except Exception as e:errors.append('Step8 HTML: '+str(e))
 return errors,updates,orig

def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--repo',type=Path,required=True)
 group=ap.add_mutually_exclusive_group(required=True)
 group.add_argument('--check',action='store_true');group.add_argument('--apply',action='store_true')
 ap.add_argument('--json',action='store_true')
 a=ap.parse_args();repo=a.repo.resolve()
 errors,changes,original=preflight(repo)
 result={'status':'BLOCKED' if errors else ('READY' if changes else 'NO_CHANGES'),
 'blocked_reasons':errors,'files_to_add_or_modify':sorted(changes),'original_json_count':len(original),
 'warning':'Use ONLY on latest actual checkout with real K4; historical archive is not deployable.'}
 if a.apply and not errors and changes:
  b=core.apply(repo,changes,original);result['backup']=str(b);result['status']='APPLIED'
  post,remain,_=preflight(repo)
  result['post_check']='PASS' if not post and not remain else 'FAILED'
  if post or remain:raise RuntimeError('Post-check failed: '+str(post or remain))
 print(json.dumps(result,ensure_ascii=False,indent=2) if a.json else '\n'.join([
  'STATUS: '+result['status'],*('BLOCK: '+e for e in errors),
  *(' FILE: '+p for p in sorted(changes)),
  ('BACKUP: '+result.get('backup',''))]))
 return 2 if errors else 0
if __name__=='__main__':sys.exit(main())
