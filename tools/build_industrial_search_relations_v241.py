#!/usr/bin/env python3
"""V2.4.1: rebuild documented direct-edge search overlay from existing RASPEHR graph.
No network calls, no guessing, no modification of map/catalogue sources.
Run: python tools/build_industrial_search_relations_v241.py
"""
from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parents[1]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
source=root/'data/verified_relations.json';search_file=root/'data/industrial_search_v1.json'
graph=json.loads(source.read_text());search=json.loads(search_file.read_text())
records={r['id']:r for r in search['records']};nodes={n['id']:n for n in graph['nodes']}
def map_id(node):
 if node in records:return node
 if node.startswith('site:') and node[5:] in records and records[node[5:]]['kind']=='site':return node[5:]
 return None
by={};externals=set();catalogues=set()
for e in graph['edges']:
 if e.get('source_kind') not in ('external_source','catalogue_record'):continue
 for rid,other,direction in [(map_id(e['from_id']),e['to_id'],'outgoing'),(map_id(e['to_id']),e['from_id'],'incoming')]:
  if not rid:continue
  if e['source_kind']=='external_source':
   assert e.get('source_url','').startswith('https://'),e['id'];externals.add(e['id'])
  else:
   assert e.get('source_ref','').startswith('data/'),e['id'];catalogues.add(e['id'])
  othername=nodes.get(other,{})
  row={'id':e['id'],'kind':e['source_kind'],'relation_type':e['relation_type'],'direction':direction,'other_id':other,
       'other_name':{l:othername.get(l,other) for l in ('fa','en','ar')},'claim':{l:e.get(l,'') for l in ('fa','en','ar')},
       'source_authority':e.get('source_authority',''),'scope':e.get('scope','')}
  if e['source_kind']=='external_source':row.update(source_url=e['source_url'],checked_on=e.get('checked_on',''))
  else:row.update(source_ref=e['source_ref'],source_mission_id=e.get('source_mission_id',''))
  by.setdefault(rid,[]).append(row)
for rows in by.values():rows.sort(key=lambda r:(r['kind']!='external_source',r['relation_type'],r['id']))
out={'schema_version':1,'version':'V2.4.1-P4B',
     'review_notice':{'fa':'روابط فقط از شبکه مستند موجود رسپهر استخراج شده‌اند. منبع بیرونی به معنی تأیید مستقل تمام ادعاها نیست؛ داده کاتالوگی نیز قرارداد یا همکاری جدید را اثبات نمی‌کند.',
     'en':'Edges come solely from RASPEHR’s existing relation graph. An external URL is not independent verification of every claim; catalogue entries are not evidence of new business contracts.',
     'ar':'العلاقات مشتقة فقط من شبكة رَسپهر الحالية. المصدر الخارجي لا يثبت كل التفاصيل، وسجل الكتالوج لا يثبت عقودًا جديدة.'},
     'source_file':'data/verified_relations.json','source_sha256':sha(source),'search_index_sha256':sha(search_file),
     'counts':{'source_graph_edges':len(graph['edges']),'linked_external_edges':len(externals),'linked_catalogue_edges':len(catalogues),
               'record_links':sum(map(len,by.values())),'unique_entities_with_relations':len(by)},'by_record':dict(sorted(by.items()))}
path=root/'data/industrial_search_relationships_v1.json'
path.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Wrote',path,'counts',out['counts'])
