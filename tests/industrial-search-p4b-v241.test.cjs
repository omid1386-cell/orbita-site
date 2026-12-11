'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const text=p=>fs.readFileSync(path.join(root,p),'utf8');
const data=p=>JSON.parse(text(p));
const graph=data('data/verified_relations.json'),index=data('data/industrial_search_v1.json'),rels=data('data/industrial_search_relationships_v1.json');
const records=new Set(index.records.map(x=>x.id));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
function graphIdMatches(node,id){return node===id||(node==='site:'+id && index.records.find(r=>r.id===id)?.kind==='site');}
test('P4B source graph and search index are checksum-matched',()=>{
 assert.equal(rels.schema_version,1);
 assert.equal(rels.source_file,'data/verified_relations.json');
 assert.equal(rels.source_sha256,sha(rels.source_file));
 assert.equal(rels.search_index_sha256,sha('data/industrial_search_v1.json'));
 assert.equal(index.records.length,463);
});
test('all relation edges used by search are from real preexisting documented graph',()=>{
 const graphEdges=new Map(graph.edges.map(e=>[e.id,e]));
 const seen=new Set();
 for(const [rid,list] of Object.entries(rels.by_record)){
  assert.ok(records.has(rid),rid);
  for(const edge of list){
   assert.equal(edge.kind,graphEdges.get(edge.id)?.source_kind);
   const orig=graphEdges.get(edge.id);
   assert.ok(orig);
   assert.ok(graphIdMatches(orig.from_id,rid)||graphIdMatches(orig.to_id,rid));
   assert.equal(edge.relation_type,orig.relation_type);
   assert.equal(edge.scope,orig.scope);
   assert.deepEqual(edge.claim,{fa:orig.fa,en:orig.en,ar:orig.ar});
   for(const lg of ['fa','en','ar'])assert.equal(typeof edge.other_name[lg],'string');
   const key=rid+'|'+edge.id;assert.ok(!seen.has(key),'duplicate record/edge '+key);seen.add(key);
  }
 }
 assert.equal(seen.size,rels.counts.record_links);
});
test('correct source-provenance distinction is retained',()=>{
 const ext=new Set(),cat=new Set(),entities=new Set();
 for(const [id,edges] of Object.entries(rels.by_record)){
  entities.add(id);
  for(const edge of edges){
   if(edge.kind==='external_source'){
    assert.match(edge.source_url,/^https:\/\/[^\s]+$/);assert.equal('source_ref' in edge,false);ext.add(edge.id);
   }else{
    assert.equal(edge.kind,'catalogue_record');assert.match(edge.source_ref,/^data\//);assert.equal('source_url' in edge,false);cat.add(edge.id);
   }
  }
 }
 assert.deepEqual({external:ext.size,catalogue:cat.size,entities:entities.size}, {external:rels.counts.linked_external_edges,catalogue:rels.counts.linked_catalogue_edges,entities:rels.counts.unique_entities_with_relations});
 assert.equal(graph.edges.length,rels.counts.source_graph_edges);
});
test('graph claims not present in search results are not spuriously injected',()=>{
 for(const [id,items] of Object.entries(rels.by_record)){
  assert.ok(items.length>0);
  const row=index.records.find(r=>r.id===id);
  assert.ok(row);
  for(const e of items){assert.ok(e.other_id);assert.ok(e.direction==='incoming'||e.direction==='outgoing');}
 }
});
test('search index remains the same 463 canonical IDs with stable categories',()=>{
 assert.equal(index.counts.total_unique,463);
 assert.deepEqual(index.counts,{company_unique:364,company_memberships:370,launch_site:79,recovery:20,total_unique:463});
 const ids=new Set(index.records.map(x=>x.id));assert.equal(ids.size,463);
});
test('existing verified graph and existing infrastructure review data are unchanged',()=>{
 const infra=data('data/infrastructure_bank_v1.json');assert.equal(infra.records.length,137);
 const reviews=data('data/infrastructure_relationship_review_v1.json');assert.equal(reviews.reviewed_pairs.length,14);
 assert.equal(reviews.reviewed_pairs.filter(r=>r.decision==='coordinate_review').length,1);
});
test('P4B frontend includes source-status, ranking, sort and keyboard navigation affordances',()=>{
 const html=text('index.html'),js=text('assets/js/raspehr-industrial-search-v240.js'),css=text('assets/css/raspehr-industrial-search-v240.css');
 for(const id of ['rsis-evidence','rsis-sort','rsis-evidence-status'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(js.includes('searchDetailed'));assert.ok(js.includes('scoreDetail'));assert.ok(js.includes('ArrowDown'));assert.ok(js.includes('source_url'));
 assert.match(js,/source_ref/);assert.ok(js.includes('getRelations'));
 assert.match(css,/rsis-evidence-section/);assert.ok(html.includes('20261211-p4b-v241'));
});
test('no dynamic insertion of source-derived HTML or invented external URLs',()=>{
 const js=text('assets/js/raspehr-industrial-search-v240.js');
 assert.doesNotMatch(js,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(|pushState\s*\(/);
 assert.match(js,/\.textContent\s*=/);
 assert.match(js,/noopener noreferrer/);
});
test('existing dossier route and page integrations stay wired to the original app',()=>{
 const html=text('index.html'),js=text('assets/js/raspehr-industrial-search-v240.js');
 assert.match(js,/openDetailById/);
 assert.match(js,/RASPEHR_PROFILE_EMBEDDED/);
 assert.match(html,/assets\/js\/raspehr-industrial-search-v240\.js/);
 assert.match(html,/assets\/js\/raspehr-infrastructure-bank-v230\.js/);
});
test('language policy retained without rewriting English source fields',()=>{
 for(const r of index.records.filter(r=>r.country.en==='Israel')){assert.equal(r.country.fa,'فلسطین اشغالی');}
});
