"""Staging HTTP file integrity check; does not claim end-user browser validation."""
from __future__ import annotations
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import functools
from pathlib import Path
from html.parser import HTMLParser
import json
import threading
from urllib.request import urlopen
from urllib.parse import urlparse,unquote

ROOT=Path(__file__).resolve().parents[1]/'host-app'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def copyfile(self,source,out):
        try: super().copyfile(source,out)
        except (BrokenPipeError,ConnectionResetError): pass
class Assets(HTMLParser):
    def __init__(self):super().__init__(); self.refs=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ('src','href','poster') and v and not v.startswith(('http:','https:','data:','mailto:','#','//','javascript:')):
                self.refs.append(unquote(urlparse(v).path))

def main():
    h=functools.partial(Quiet,directory=str(ROOT))
    srv=ThreadingHTTPServer(('127.0.0.1',0),h)
    thread=threading.Thread(target=srv.serve_forever,daemon=True); thread.start()
    base='http://127.0.0.1:'+str(srv.server_port)+'/'
    fails=[];n=0
    try:
        for filename in ('index.html','raspehr-3d/index.html'):
            html=(ROOT/filename).read_text()
            parser=Assets();parser.feed(html)
            for rel in parser.refs:
                loc=((ROOT/filename).parent/rel).resolve()
                n+=1
                if not loc.is_file() or not loc.is_relative_to(ROOT):fails.append(filename+' missing '+rel)
                else:
                    relurl=str(loc.relative_to(ROOT))
                    with urlopen(base+relurl,timeout=10) as r:
                        if r.status!=200:fails.append('HTTP non200 '+relurl)
        for file in ('data/companies.json','data/companies_agency.json','data/upcoming_global.json',
                     'data/upcoming_live.json','data/upcoming_global_landings.json','data/sites.json',
                     'raspehr-3d/data/site-views-local.v1.json'):
            n+=1
            with urlopen(base+file,timeout=15) as r:doc=json.loads(r.read())
            if not isinstance(doc,(list,dict)):fails.append('Invalid JSON root '+file)
        for png in ('cnsa.png','suparco.png','tua.png','conae.png'):
            n+=1
            with urlopen(base+'assets/img/logos/'+png,timeout=8) as r:
                if not r.read(8).startswith(b'\x89PNG\r\n\x1a\n'):fails.append('invalid png '+png)
        print('HTTP/JSON/PNG tests:',n,'checked,',len(fails),'failed')
        for f in fails:print('FAIL',f)
        return bool(fails)
    finally:srv.shutdown()
if __name__=='__main__':raise SystemExit(main())
