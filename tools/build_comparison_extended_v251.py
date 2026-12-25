#!/usr/bin/env python3
"""RASPEHR P5B: second optional comparison facet derived ONLY from existing catalogs.
Preserves original data; not a factual verification of source claims.
"""
from pathlib import Path
import hashlib, json
ROOT=Path(__file__).resolve().parents[1]
def read(path):return json.loads((ROOT/path).read_text(encoding='utf-8'))
def sha(path):return hashlib.sha256((ROOT/path).read_bytes()).hexdigest()
def scalar(value):
    if isinstance(value,bool) or value is None:return None
    s=str(value).strip()
    return s if s and s.lower() not in ('unknown','not known','null','none','nan','n/a') else None

def localized(item,key):
    out={lg:scalar(item.get(key+'_'+lg)) for lg in ('fa','en','ar')}
    out={lg:value for lg,value in out.items() if value}
    return out or None

paths=['data/industrial_search_v1.json','data/companies.json','data/sites.json','data/recovery_sites.json']
index=read(paths[0]);companies={r['id']:r for r in read(paths[1])};sites={r['id']:r for r in read(paths[2])};recovery={r['id']:r for r in read(paths[3])['sites']}
assert len(index['records'])==index['counts']['total_unique']
out={}
for r in index['records']:
    kind=r['kind'];rid=r['dossier']['record_id'];source=(companies if kind=='company' else sites if kind=='site' else recovery).get(rid)
    if not source:raise ValueError('missing canonical '+r['id'])
    fields={}
    if kind=='company':
        for key in ('org_type','flagship_product'):
            result=localized(source,key)
            if result:fields[key]=result
    elif kind=='site':
        for key,source_key in [('altitude','alt'),('azimuth','azimuth')]:
            s=scalar(source.get(source_key))
            if s:fields[key]=s
    else:
        for key in ('recovery_type','history_coverage'):
            s=scalar(source.get(key))
            if s:fields[key]=s
    out[r['id']]={'kind':kind,'source':r['source'],'fields':fields}
result={'schema_version':1,'version':'V2.5.1-P5B','derived_from':'data/industrial_search_v1.json','canonical_index_sha256':sha(paths[0]),'source_sha256':{p:sha(p) for p in paths[1:]},'counts':{'total':len(out),'company':364,'site':79,'recovery':20},'by_record':out,
'disclaimer':{'fa':'این فیلدها صرفاً از شناسنامه‌های داخلی استخراج شده‌اند؛ وجود یا نبود آنها نشانگر عملکرد، کیفیت یا تأیید مستقل نیست.','en':'These fields are extracted only from internal dossiers. Completeness is not a performance, quality, or independent-verification score.','ar':'هذه الحقول مأخوذة من الملفات الداخلية فقط؛ اكتمال الحقول ليس تقييماً للأداء أو الجودة أو توثيقاً مستقلاً.'}}
path=ROOT/'data/comparison_extended_v251.json';path.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(path, path.stat().st_size)
for key in ['org_type','flagship_product','altitude','azimuth','recovery_type','history_coverage']:
 print(key,sum(key in v['fields'] for v in out.values()))
