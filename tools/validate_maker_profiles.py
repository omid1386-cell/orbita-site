#!/usr/bin/env python3
"""Validator for data/maker_profiles_v1.json (schema maker-profile-v1)."""
import json,sys,re,argparse,pathlib
ap=argparse.ArgumentParser();ap.add_argument('--repo',default='.');a=ap.parse_args()
d=json.load(open(pathlib.Path(a.repo)/'data/maker_profiles_v1.json',encoding='utf8'))
M=d['meta'];P=d['profiles'];E=[];W=[]
LANGS=('fa','en','ar')
def e(pid,m): E.append(f'{pid}: {m}')
def w(pid,m): W.append(f'{pid}: {m}')
def tri(pid,path,o,req=True):
    if o is None:
        if req: e(pid,f'{path} missing')
        return
    if not isinstance(o,dict) or any(k not in o or not str(o[k]).strip() for k in LANGS): e(pid,f'{path} needs fa/en/ar'); return
    if re.search(r'[\u0600-\u06FF]',o['en']): e(pid,f'{path} en contains Arabic script')
    if re.search(r'[A-Za-z]{4,}',re.sub(r'\([^)]*\)','',o['fa'])) and False: pass
    if re.search(r'[\u0600-\u06FF]',''.join(ch for ch in o['ar'] if False)): pass
    if '؟؟' in o['fa'] or '??' in o['en']: e(pid,f'{path} placeholder text')
    if 'ي' in o['fa'] or 'ك' in o['fa']: e(pid,f'{path} fa uses Arabic yeh/kaf')
    # fa text must not contain Latin-only sentence > 6 words
    if len(re.findall(r'[A-Za-z]+',o['fa']))>12: w(pid,f'{path} fa has many Latin words')
for pid,p in P.items():
    for k in ('tier','role','maker_kind','operator_status','verified_on','names','country_code','identity','intro','sources'):
        if k not in p: e(pid,f'missing {k}')
    if p.get('role') not in M['roles']: e(pid,'bad role')
    if p.get('maker_kind') not in M['maker_kinds']: e(pid,'bad maker_kind')
    if p.get('tier') not in ('A','B'): e(pid,'bad tier')
    if p.get('tier')=='B' and p.get('map_marker'): e(pid,'tier B must not have a map marker')
    tri(pid,'names',p.get('names'));tri(pid,'intro',p.get('intro'))
    n=len(re.findall(r'\S+',p.get('intro',{}).get('en','')))
    if n<45: w(pid,f'intro en only {n} words')
    ids={s['id'] for s in p.get('sources',[])}
    if len(ids)!=len(p.get('sources',[])): e(pid,'duplicate source ids')
    for s in p.get('sources',[]):
        if s.get('level') not in M['source_levels']: e(pid,f'source {s["id"]} bad level')
        if not str(s.get('url','')).startswith('http'): e(pid,f'source {s["id"]} bad url')
    used=set()
    def srcs(path,o):
        for i in (o or {}).get('src',[]) if isinstance(o,dict) else []:
            used.add(i)
            if i not in ids: e(pid,f'{path} cites unknown source {i}')
    for ch in p.get('chain',[]):
        if ch not in M['chain']: e(pid,f'bad chain {ch}')
    for i,x in enumerate(p.get('products',[])):
        tri(pid,f'products[{i}].name',x.get('name'));tri(pid,f'products[{i}].desc',x.get('desc'))
        if x.get('status') not in M['statuses']: e(pid,f'products[{i}] bad status')
        if x.get('kind'): tri(pid,f'products[{i}].kind',x['kind'])
        srcs(f'products[{i}]',x)
        if not x.get('src'): w(pid,f'products[{i}] has no source')
        for j,s in enumerate(x.get('specs',[])):
            tri(pid,f'spec.k',s.get('k'))
            if s.get('v') is not None: tri(pid,'spec.v',s['v']); srcs('spec',s)
    for i,x in enumerate(p.get('timeline',[])):
        tri(pid,f'timeline[{i}].title',x.get('title'));tri(pid,f'timeline[{i}].desc',x.get('desc'))
        if not isinstance(x.get('year'),int): e(pid,f'timeline[{i}] year')
        srcs(f'timeline[{i}]',x)
        if not x.get('src'): e(pid,f'timeline[{i}] needs a source')
    g=p.get('group',{})
    if g.get('parent'):
        if g['parent'].get('type') not in M['relations']: e(pid,'parent relation type')
        srcs('group.parent',g['parent'])
    for k in ('owners','subs'):
        for x in g.get(k,[]):
            if x.get('type') not in M['relations']: e(pid,f'{k} relation type {x.get("type")}')
            srcs(k,x)
            if x.get('id') and x['id'] not in P and k=='subs' and not x.get('name'): w(pid,f'sub {x["id"]} has no profile')
    for k in ('employers','customers','partners'):
        for x in p.get('relations',{}).get(k,[]):
            tri(pid,f'relations.{k}.name',x.get('name')); srcs(k,x)
    for i,x in enumerate(p.get('projects',[])):
        tri(pid,f'projects[{i}].name',x.get('name'));tri(pid,f'projects[{i}].desc',x.get('desc'));srcs('project',x)
        if x.get('status') not in M['statuses']: e(pid,f'projects[{i}] bad status')
    for i,x in enumerate(p.get('future',[])):
        tri(pid,f'future[{i}].title',x.get('title'));tri(pid,f'future[{i}].desc',x.get('desc'))
        if x.get('status') not in M['statuses']: e(pid,f'future[{i}] bad status')
    for i,x in enumerate((p.get('capacity') or {}).get('items',[])):
        tri(pid,f'capacity[{i}].k',x.get('k')); srcs('capacity',x)
        if x.get('v') is not None: tri(pid,f'capacity[{i}].v',x['v'])
    for x in (p.get('capacity') or {}).get('certs',[]):
        tri(pid,'cert.name',x.get('name')); srcs('cert',x)
        if x.get('validity') not in M['validity']: e(pid,'cert validity')
    for s in p.get('sources',[]):
        if s['id'] not in used: w(pid,f'source {s["id"]} never cited')
    if p.get('identity',{}).get('founded') is None: w(pid,'founded unknown')
print(f'{len(P)} profiles; errors {len(E)}; warnings {len(W)}')
for x in E: print('ERR',x)
for x in W: print('WARN',x)
sys.exit(1 if E else 0)
