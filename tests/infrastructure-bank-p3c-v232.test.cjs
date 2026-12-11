const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const bank=JSON.parse(read('data/infrastructure_bank_v1.json'));const links=JSON.parse(read('data/infrastructure_relationship_review_v1.json'));const audit=JSON.parse(read('data/infrastructure_source_review_v1.json'));
const idMap=new Map(bank.records.map(r=>[r.id,r]));
test('137 unchanged indexed facilities and four original category counts',()=>{
 assert.equal(bank.records.length,137);assert.equal(idMap.size,137);assert.deepEqual(bank.counts,{launch_site:79,ground_station:39,mission_control:15,test_facility:4});
});
test('32 independent official sources belong to formerly catalogue-only facility identities',()=>{
 assert.equal(audit.reviewed_count,32);assert.equal(audit.original_catalogue_only_total,77);assert.equal(audit.remaining_without_reviewed_official_source,45);
 const seen=new Set();for(const x of audit.reviewed_sources){assert.ok(idMap.has(x.record_id));assert.equal(idMap.get(x.record_id).catalogue_evidence_grade,'catalogue_record_only');assert.ok(!seen.has(x.record_id));seen.add(x.record_id);
  assert.match(x.source.url,/^https:\/\//);assert.ok(x.source.title);assert.equal(x.scope,'facility_identity_or_published_role_only');
  for(const l of ['fa','en','ar'])assert.ok(x.claim[l]);assert.equal(x.coordinate_validated,false);assert.equal(x.live_operational_status_validated,false);}
});
test('no location/status/constraint claims are promoted from site identification',()=>{
 assert.equal(audit.scope.no_coordinate_validation,true);assert.equal(audit.scope.no_live_status_validation,true);
 assert.equal(audit.scope.constraints_still_not_scoped,true);for(const x of bank.records){assert.deepEqual(x.operational_constraints,[]);assert.equal(x.constraints_review_state,'not_scoped');assert.equal(x.capabilities_verified,false);}
});
test('updated 14 relationships: 11 supported, 2 proximity, 1 coordinate conflict',()=>{
 assert.equal(links.reviewed_pairs.length,14);assert.deepEqual(links.reviewed_pairs.reduce((a,p)=>(a[p.decision]=(a[p.decision]||0)+1,a),{}),{coordinate_review:1,verified_relation:11,proximity_only:2});
});
test('all relations retain original pair IDs and recorded index separation',()=>{
 for(const p of links.reviewed_pairs){assert.ok(idMap.has(p.a)&&idMap.has(p.b));assert.notEqual(p.a,p.b);assert.equal(p.id,'relation:'+[p.a,p.b].sort().join('|'));
 assert.ok(p.index_distance_km>=0&&p.index_distance_km<=5.2);for(const l of ['fa','en','ar'])assert.ok(p.note[l]&&p.label[l]);
 if(p.decision==='verified_relation'||p.decision==='coordinate_review')assert.ok(p.sources.length>=1);
 for(const s of p.sources)assert.match(s.url,/^https:\/\//);}
});
test('Alcantara relationship documented; still distinct IDs',()=>{
 const p=links.reviewed_pairs.find(p=>p.a.includes('inpe-alcantara')||p.b.includes('inpe-alcantara'));assert.equal(p.relationship,'ground_station_inside_named_launch_center');
 assert.equal(p.decision,'verified_relation');assert.ok(p.sources[0].url.includes('inpe.br')); 
});
test('Kourou remains disputed and cites all three mutually divergent ESA descriptions',()=>{
 const p=links.reviewed_pairs.find(p=>p.a.includes('esa-kourou')||p.b.includes('esa-kourou'));
 assert.equal(p.decision,'coordinate_review');assert.equal(p.relationship,'published_esa_distance_and_reference_conflict');assert.equal(p.sources.length,3);
 assert.ok(p.note.en.includes('19 km'));assert.ok(p.note.en.includes('5 km'));
});
test('unresolved Hainan and Alaska index-point relationships remain provisional',()=>{
 for(const x of ['hainan-commercial','asf-richardson']){const p=links.reviewed_pairs.find(p=>p.a.includes(x)||p.b.includes(x));assert.equal(p.decision,'proximity_only');}
});
test('UI source filter, source-scoped citation, cache busting and safe URLs exist',()=>{
 const html=read('index.html'),js=read('assets/js/raspehr-infrastructure-bank-v230.js');
 for(const x of ['id="rsif-audit"','id="rsif-dialog"','p3c-v232'])assert.ok(html.includes(x));
 for(const x of ['infrastructure_source_review_v1.json','auditFor','auditFilter','rsif-audit','rsif-source-review','getSourceReviewedCount','noopener noreferrer'])assert.ok(js.includes(x));
});
test('record and map origins are still referenced without new markers',()=>{
 for(const [f,n] of [['data/sites.json',79],['data/companies_ground_station.json',39],['data/companies_mission_control.json',15],['data/companies_test_facility.json',4]])assert.equal(JSON.parse(read(f)).length,n);
});
