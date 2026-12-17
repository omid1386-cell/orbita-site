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
s=re.sub(r'\n<meta name="keyban-3d-head" content="perf3">\n','',s,flags=re.I)
s=re.sub(r'<!-- KEYBAN PERF3 HEAD START -->.*?<!-- KEYBAN PERF3 HEAD END -->\s*','',s,flags=re.S)
if not re.search(r'</head\s*>',s,re.I):p.error('No closing head; manual review required')
block='''<!-- KEYBAN PERF3 HEAD START -->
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
<link id="keyban3dUnifiedCSS" rel="stylesheet" href="../assets/css/keyban-3d-unified.css?v=20261217-perf3">
<!-- KEYBAN PERF3 HEAD END -->
'''
new=re.sub(r'</head\s*>',lambda m:block+m.group(),s,count=1,flags=re.I)
new=re.sub(r'<head(?:\s[^>]*)?>',lambda m:m.group()+'\n<meta name="keyban-3d-head" content="perf3">\n',new,count=1,flags=re.I)
if a.check:
    print('OK — 3D head patch can be applied; no write.')
elif target.read_text(encoding='utf-8')==new:
    print('Already installed.')
else:
    # atomic replacement in same directory, no backup file published by accident.
    fd,tmp=tempfile.mkstemp(prefix='.keyban-head-',dir=target.parent)
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(new)
        os.chmod(tmp,target.stat().st_mode & 0o777)
        os.replace(tmp,target)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
    print('Updated:',target)
