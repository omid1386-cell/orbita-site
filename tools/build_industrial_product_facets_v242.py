#!/usr/bin/env python3
"""Regenerate source-derived, claim-safe product facet index (RASPEHR V2.4.2).
Usage: python tools/build_industrial_product_facets_v242.py [project_root]
No external web/API access. Does not infer technological capability from descriptions.
"""
import collections,hashlib,json,re,sys,unicodedata
from pathlib import Path
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
input_file=root/'data/industrial_search_v1.json'
raw=input_file.read_bytes(); data=json.loads(raw)
assert data['schema_version']==1 and len(data['records'])==data['counts']['total_unique']
def norm(s):
 s=unicodedata.normalize('NFKC',str(s)).lower();s=re.sub(r'[\u064b-\u065f\u0670\u0640]','',s)
 s=s.translate(str.maketrans({'ي':'ی','ى':'ی','ك':'ک','ۀ':'ه','ة':'ه','أ':'ا','إ':'ا','ٱ':'ا','آ':'ا'}))
 s=re.sub(r'[\u200c\u200d\u200e\u200f_\-\/.,;:()\[\]{}]+',' ',s)
 return re.sub(r'\s+',' ',s).strip()
entries={};links=0;records_with_products=0
for rec in data['records']:
 records_with_products+=bool(rec['products'])
 seen=set()
 for label in rec['products']:
  key=norm(label)
  if not key or key in seen:continue
  seen.add(key);links+=1
  item=entries.setdefault(key,{'name':label,'folded':key,'record_ids':[]})
  item['record_ids'].append(rec['id'])
facets={'schema_version':1,'version':'V2.4.2','source_file':'data/industrial_search_v1.json',
'source_sha256':hashlib.sha256(raw).hexdigest(),
'counts':{'total_unique_records':len(data['records']),'records_with_product_list':records_with_products,
'explicit_product_links':links,'distinct_product_names':len(entries)},
'entries':sorted(entries.values(),key=lambda x:x['folded'])}
out=root/'data/industrial_search_products_v1.json';out.write_text(json.dumps(facets,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print('PRODUCT_INDEX_OK',facets['counts'])
