#!/usr/bin/env python3
"""Merge a propulsion research batch (JSON list) into data/profile_extra_v73.json and fill founded in companies_propulsion/companies.json.
usage: propulsion_merge.py batch.json"""
import json,sys,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rw(p):
    raw=open(p,encoding='utf-8').read(); d=json.loads(raw)
    for kw in ({'indent':2},{'separators':(',',':')},{'indent':1},{}):
        for ea in (False,True):
            if json.dumps(d,ensure_ascii=ea,**kw)==raw.rstrip('\n'): return d,(lambda x,kw=kw,ea=ea:json.dumps(x,ensure_ascii=ea,**kw)+('\n' if raw.endswith('\n') else ''))
    raise SystemExit('format? '+p)
X,wx=rw(R+'/data/profile_extra_v73.json')
batch=json.load(open(sys.argv[1],encoding='utf-8'))
fy={}
for b in batch:
    rec=X['records'].setdefault(b['id'],{'f':{},'src':[],'low':[]})
    for k,v in b['f'].items():
        if v in (None,''): continue
        rec['f'][k]=v
    for u in b.get('src',[]):
        if u not in rec['src']: rec['src'].append(u)
    rec['low']=sorted(set(rec.get('low',[]))|set(b.get('low',[])))
    fo=rec['f'].get('founded')
    if fo and not fo.get('uncertain'): fy[b['id']]=fo['year']
open(R+'/data/profile_extra_v73.json','w',encoding='utf-8').write(wx(X))
for fn in ('companies_propulsion.json','companies.json'):
    d,w=rw(R+'/data/'+fn); n=0
    for r in d:
        if r.get('id') in fy and not r.get('founded'): r['founded']=fy[r['id']]; n+=1
    open(R+'/data/'+fn,'w',encoding='utf-8').write(w(d)); print(fn,'founded filled',n)
print('records',len(batch))
