#!/usr/bin/env python3
"""Rebuild V2.4.0 industrial search index from local catalog sources. No network access."""
from pathlib import Path
from collections import Counter,defaultdict
import json,hashlib,shutil,os,re
B=Path(__file__).resolve().parents[1]
W=B
def put(rel,s):
 p=W/rel;p.parent.mkdir(parents=True,exist_ok=True)
 if p.exists():p.unlink()
 p.write_text(s,encoding='utf-8')
def load(name):return json.loads((B/'data'/name).read_text())
def v(o,*keys):
 for key in keys:
  x=o.get(key)
  if isinstance(x,str) and x.strip():return x.strip()
 return ''
def langs(o,prefix=''):
 if prefix=='name':return {'en':v(o,'en','fa','ar'),'fa':v(o,'fa','en','ar'),'ar':v(o,'ar','en','fa')}
 if prefix=='country':return {'en':v(o,'country'),'fa':v(o,'country_fa','country'),'ar':v(o,'country_ar','country')}
 if prefix=='city':return {'en':v(o,'city'),'fa':v(o,'city_fa','city'),'ar':v(o,'city_ar','city')}
def lists(o):
 vals=[]
 for fld in ('products','rockets','specialties','services','sectors'):
  x=o.get(fld)
  if isinstance(x,str):x=[x]
  if isinstance(x,list):
   for z in x:
    if isinstance(z,str) and z.strip() and z.strip() not in vals:vals.append(z.strip())
 return vals[:38]
def describe(o):
 return {l:v(o,l+'_d','en_d','fa_d')[:520] for l in ('en','fa','ar')}
company_files=['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','test_facility','ground_station','mission_control']
byid=defaultdict(list); inputs=[]
for cat in company_files:
 fn='companies_'+cat+'.json';inputs.append(fn)
 for row in load(fn):
  if row['id'] not in byid or cat not in byid[row['id']]:byid[row['id']].append(cat)
canonical=load('companies.json'); inputs.append('companies.json')
canonical=canonical if isinstance(canonical,list) else canonical['companies']
for r in canonical:
 if r['id'] not in byid: byid[r['id']].append(r.get('cat') or 'components')
index=[]
for r in canonical:
 cats=byid[r['id']];main=r.get('cat') or cats[0]
 if main not in cats: main=cats[0]
 e={'id':r['id'],'kind':'company','category':main,'categories':cats,'name':langs(r,'name'),'country':langs(r,'country'),'city':langs(r,'city'),
    'products':lists(r),'description':describe(r),'search_extra':' '.join([v(r,'sectors_fa','sectors_en'),v(r,'propulsion_category_fa','propulsion_category_en'),v(r,'org_type_fa'),v(r,'parent_institution')])[:400],
    'dossier':{'record_id':r['id'],'category':main},'source':'data/companies.json'}
 index.append(e)
for r in load('sites.json'):
 index.append({'id':'site:'+r['id'],'kind':'site','category':'site','categories':['site'],'name':langs(r,'name'),'country':langs(r,'country'),'city':langs(r,'city'),
 'products':lists(r),'description':describe(r),'search_extra':' '.join([v(r,'op','op_fa'),v(r,'pads')])[:400], 'dossier':{'record_id':r['id'],'category':'site'},'source':'data/sites.json'})
inputs.append('sites.json')
for r in load('recovery_sites.json')['sites']:
 index.append({'id':'recovery:'+r['id'],'kind':'recovery','category':'recovery','categories':['recovery'],'name':langs(r,'name'),'country':langs(r,'country'),'city':langs(r,'city'),
 'products':lists(r),'description':describe(r),'search_extra':' '.join([v(r,'op','op_fa'),v(r,'method_en','method_fa'),v(r,'recovery_type')])[:400],
 'dossier':{'record_id':r['id'],'category':'recovery'},'source':'data/recovery_sites.json'})
inputs.append('recovery_sites.json')
assert len({x['kind']+':'+x['dossier']['record_id'] for x in index})==len(index)
# profile country policy, without rewriting historical English data
for r in index:
 if r['country']['en']=='Israel':r['country']['fa']='فلسطین اشغالی';r['country']['ar']='فلسطين المحتلة'
index.sort(key=lambda r:(r['kind']!='company',r['name']['en'].casefold(),r['id']))
source_hashes={('data/'+fn):hashlib.sha256((B/'data'/fn).read_bytes()).hexdigest() for fn in inputs}
payload={'schema_version':1,'version':'V2.4.0-P4A','generated_on':__import__('datetime').date.today().isoformat(),'source_versions_sha256':source_hashes,
 'scope':{'fa':'نمایه جست‌وجو از بانک‌های فعلی رسپهر است؛ داده یا قابلیت عملیاتی جدید را تأیید نمی‌کند.','en':'Search index generated from existing RASPEHR catalogs; not new verification of operational claims.','ar':'فهرس بحث من سجلات رَسپهر القائمة؛ لا يثبت معلومات تشغيلية جديدة.'},
 'counts':{'company_unique':sum(1 for x in index if x['kind']=='company'),'company_memberships':sum(len(v) for v in byid.values()),'launch_site':sum(1 for x in index if x['kind']=='site'),'recovery':sum(1 for x in index if x['kind']=='recovery'),'total_unique':len(index)},'records':index}
put('data/industrial_search_v1.json',json.dumps(payload,ensure_ascii=False,separators=(',',':'))+'\n')
