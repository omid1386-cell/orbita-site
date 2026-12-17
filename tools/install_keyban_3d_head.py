#!/usr/bin/env python3
"""Patch the *current* 3D page without replacing it with an older source."""
from pathlib import Path
import argparse,re,os,tempfile
p=argparse.ArgumentParser()
p.add_argument('root',type=Path,nargs='?',default=Path('.'))
p.add_argument('--check',action='store_true')
a=p.parse_args()
root=a.root.resolve()
target=root/'raspehr-3d/index.html'
if not target.is_file() or not (root/'assets/css/keyban-3d-unified.css').is_file(): p.error('Copy the performance package into the full site first.')
s=target.read_text(encoding='utf-8')
# remove our earlier optional installer block, if present, only the explicitly marked block.
s=re.sub(r'<!-- KEYBAN standalone 3D theme -->\s*<link id="keyban3dUnifiedCSS"[^>]*>\s*<script>.*?</script>\s*','',s,flags=re.S)
s=re.sub(r'\n<meta name="keyban-3d-head" content="perf[34]">\n','',s,flags=re.I)
s=re.sub(r'<!-- KEYBAN PERF[34] HEAD START -->.*?<!-- KEYBAN PERF[34] HEAD END -->\s*','',s,flags=re.S)
if not re.search(r'</head\s*>',s,re.I):p.error('No closing head; manual review required')
block='''<!-- KEYBAN PERF4 HEAD START -->
<script>
(function(){
  var t;
  try{if(parent!==window)t=parent.document.documentElement.getAttribute("data-theme");}catch(e){}
  try{if(t!=="light"&&t!=="navy")t=localStorage.getItem("orbita_theme");}catch(e){}
  document.documentElement.setAttribute("data-keyban-ui","3");
  document.documentElement.setAttribute("data-keyban-theme",t==="light"?"light":"navy");
})();
</script>
<link rel="preload" as="font" type="font/woff2" crossorigin href="../assets/fonts/Dana-Regular.woff2">
<link rel="preload" as="font" type="font/woff2" crossorigin href="../assets/fonts/Dana-Bold.woff2">
<link id="keyban3dUnifiedCSS" rel="stylesheet" href="../assets/css/keyban-3d-unified.css?v=20261217-perf4">
<!-- KEYBAN PERF4 HEAD END -->
'''
new=re.sub(r'</head\s*>',lambda m:block+m.group(),s,count=1,flags=re.I)
new=re.sub(r'<head(?:\s[^>]*)?>',lambda m:m.group()+'\n<meta name="keyban-3d-head" content="perf4">\n',new,count=1,flags=re.I)
# The current 3D engine loads the political module dynamically. Bust both
# cached URLs; never replace the whole engine with an older source.
engine=root/'raspehr-3d/assets/js/globe-engine.js'
political=root/'raspehr-3d/assets/js/keyban-political-v6.js'
if not engine.is_file() or not political.is_file():
    p.error('3D engine/political module missing; full checkout required.')
es=engine.read_text(encoding='utf-8')
new_es, n=re.subn(r"keyban-political-v6\.js(?:\?[^\"'\s]*)?",'keyban-political-v6.js?v=20261217-perf4',es)
if n!=1:
    p.error('Expected exactly one political-module URL in current engine; no files patched. Inspect before release.')
new,n=re.subn(r'globe-engine\.js(?:\?[^\"\'\s>]*)?', 'globe-engine.js?v=20261217-perf4',new)
if n!=1:
    p.error('Expected exactly one globe-engine URL in current HTML; no files patched.')
if a.check:
    print('OK — 3D head and engine cache-busting can be applied; no write.')
else:
    def write_atomic(path, text):
        if path.read_text(encoding='utf-8')==text:
            print('Already installed:',path); return
        fd,tmp=tempfile.mkstemp(prefix='.keyban-head-',dir=path.parent)
        try:
            with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(text)
            os.chmod(tmp,path.stat().st_mode & 0o777)
            os.replace(tmp,path)
        finally:
            if os.path.exists(tmp):os.unlink(tmp)
        print('Updated:',path)
    write_atomic(engine,new_es)
    write_atomic(target,new)
