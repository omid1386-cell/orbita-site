#!/usr/bin/env python3
"""RASPEHR P5A. Enrich 463 canonical search identities from existing internal catalogs only.
No independent source verification, measurements, identity changes or inferred facts.
"""
import json, hashlib, pathlib, re
ROOT=pathlib.Path(__file__).resolve().parents[1]
def load(p): return json.loads((ROOT/p).read_text(encoding='utf-8'))
def sha(p): return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def scalar(x):
    if x is None or isinstance(x,bool): return None
    s=str(x).strip()
    return s if s and s.lower() not in ('null','none','nan','unknown','n/a') else None
def txt(x): return scalar(x)
def url(x):
    s=scalar(x)
    return s if s and re.match(r'^https://[^\s/]+(?:/[^\s]*)?$',s,re.I) else None
def multi(row,root):
    return {lg:txt(row.get(f'{root}_{suffix}')) for lg,suffix in [('fa','fa'),('en','en'),('ar','ar')] if txt(row.get(f'{root}_{suffix}'))}
index=load('data/industrial_search_v1.json')
assert len(index['records'])==index['counts']['total_unique']
companies={r['id']:r for r in load('data/companies.json')}
sites={r['id']:r for r in load('data/sites.json')}
recovery={r['id']:r for r in load('data/recovery_sites.json')['sites']}
rows={}
for rec in index['records']:
    kind=rec['kind']; rid=rec['dossier']['record_id']
    obj=(companies if kind=='company' else sites if kind=='site' else recovery).get(rid)
    if not obj: raise ValueError(f'unresolved canonical id: {rec["id"]} > {rid}')
    fields={}; links={}
    if kind=='company':
        # Founded dates are recorded as a reference, not independently certified.
        if txt(obj.get('founded')): fields['founded']=txt(obj['founded'])
        if url(obj.get('site')): links['website']=url(obj['site'])
    elif kind=='site':
        if txt(obj.get('op')): fields['operator']={'en':txt(obj['op'])}
        for lg in ('fa','ar'):
            if txt(obj.get('op_'+lg)): fields['operator'][lg]=txt(obj['op_'+lg])
        for key,old in [('status','status'),('first','first'),('pads','pads'),('target_orbits','target_orbits')]:
            if txt(obj.get(old)): fields[key]=txt(obj[old])
        if isinstance(obj.get('rockets'),list): fields['vehicles']=[str(x) for x in obj['rockets'] if txt(x)][:30]
        for key in ('coordinates_precision','coordinate_note_fa','coordinate_note_en','coordinate_note_ar'):
            if txt(obj.get(key)): fields[key]=txt(obj[key])
        if url(obj.get('coordinate_source_url')): links['coordinate_source']=url(obj.get('coordinate_source_url'))
    else:
        if txt(obj.get('op')): fields['operator']={'en':txt(obj['op'])}
        for lg in ('fa','ar'):
            if txt(obj.get('op_'+lg)): fields['operator'][lg]=txt(obj['op_'+lg])
        for lg in ('fa','en','ar'):
            if txt(obj.get('method_'+lg)): fields.setdefault('method',{})[lg]=txt(obj['method_'+lg])
        if txt(obj.get('status')): fields['status']=txt(obj['status'])
        if txt(obj.get('coordinate_precision')): fields['coordinates_precision']=txt(obj['coordinate_precision'])
        for lg in ('fa','en','ar'):
            if txt(obj.get('coordinate_note_'+lg)): fields['coordinate_note_'+lg]=txt(obj['coordinate_note_'+lg])
        if isinstance(obj.get('recorded_event_count'),int):fields['recorded_event_count']=obj['recorded_event_count']
        if url(obj.get('coordinate_source_url')): links['coordinate_source']=url(obj['coordinate_source_url'])
    if kind in ('site','recovery'):
        a=obj.get('lat');b=obj.get('lon')
        try:
            a=float(a);b=float(b)
            if -90<=a<=90 and -180<=b<=180: fields['coordinate_point']=[a,b]
        except (ValueError,TypeError): pass
    rows[rec['id']]={'kind':kind,'source':rec['source'],'fields':fields,'links':links}
assert len(rows)==len(index['records'])
out={'schema_version':1,'version':'V2.5.0-P5A','derived_from':'data/industrial_search_v1.json','canonical_index_sha256':sha('data/industrial_search_v1.json'), 'source_sha256':{s:sha(s) for s in ('data/companies.json','data/sites.json','data/recovery_sites.json')},'disclaimer':{'fa':'مقادیر از شناسنامه‌های داخلی رسپهر استخراج شده‌اند؛ هیچ مشخصه‌ای در این مرحله مستقلاً تأیید نشده است. نبود مقدار به معنی صفر نیست.','en':'Values are derived from existing RASPEHR dossiers, not independently reverified. Missing is not zero.','ar':'القيم مأخوذة من سجلات رَسپهر الحالية ولم تُراجع بصورة مستقلة. الغياب لا يعني الصفر.'},'counts':{'total':len(rows),'company':sum(v['kind']=='company' for v in rows.values()),'site':sum(v['kind']=='site' for v in rows.values()),'recovery':sum(v['kind']=='recovery' for v in rows.values())},'by_record':rows}
p=ROOT/'data/comparison_facets_v250.json';p.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(p, p.stat().st_size, out['counts'])
