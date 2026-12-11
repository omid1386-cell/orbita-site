const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..');
const get=p=>fs.readFileSync(path.join(root,p),'utf8');
const old=JSON.parse(get('data/infrastructure_bank_v1.json'));
const n=JSON.parse(get('data/infrastructure_relationship_review_v1.json'));
const ids=new Set(old.records.map(x=>x.id));
const hav=(a,b)=>{let [p,q]=a.map(x=>x*Math.PI/180),[r,s]=b.map(x=>x*Math.PI/180);let v=Math.sin((r-p)/2)**2+Math.cos(p)*Math.cos(r)*Math.sin((s-q)/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(v)));};
test('original index and 137 original link identities remain intact',()=>{
 assert.equal(old.records.length,137);assert.equal(ids.size,137);assert.equal(old.schema_version,1);
 assert.deepEqual(old.counts,{launch_site:79,ground_station:39,mission_control:15,test_facility:4});
});
test('conservative reviewed relationship count and decisions',()=>{
 assert.equal(n.schema_version,1);assert.equal(n.method.no_auto_merge,true);assert.equal(n.reviewed_pairs.length,14);
 assert.deepEqual(n.reviewed_pairs.reduce((x,p)=>(x[p.decision]=(x[p.decision]||0)+1,x),{}),
   {coordinate_review:1,verified_relation:7,proximity_only:6});
 assert.equal(n.method.constraint_term_unresolved,true);
});
test('pair links point to two distinct existing IDs with correct distances',()=>{
 const by=Object.fromEntries(old.records.map(x=>[x.id,x]));
 const seen=new Set();
 for(const p of n.reviewed_pairs){
  assert.ok(ids.has(p.a)&&ids.has(p.b)&&p.a!==p.b,p.id);
  assert.ok(!seen.has([p.a,p.b].sort().join('|')),p.id);seen.add([p.a,p.b].sort().join('|'));
  assert.ok(hav(by[p.a].coordinates,by[p.b].coordinates)<=5.2+1e-6);
  assert.ok(Math.abs(hav(by[p.a].coordinates,by[p.b].coordinates)-p.index_distance_km)<0.002);
  for(const l of ['fa','en','ar'])assert.ok(p.label[l]&&p.note[l]);
  assert.ok(Array.isArray(p.sources));
  if(p.decision!=='proximity_only')assert.ok(p.sources.length>=1,p.id);
 }
});
test('source-backed claims are tri-lingual, scoped and linked to official HTTPS',()=>{
 assert.equal(n.verified_facts.length,11);
 for(const f of n.verified_facts){assert.ok(ids.has(f.record_id),f.id);
  for(const l of ['fa','en','ar'])assert.ok(f.claim[l],f.id);
  assert.match(f.source.url,/^https:\/\//);assert.equal(f.verification_scope,'specific_published_fact_not_real_time');
 }
});
test('original constraint records remain entirely empty and unscoped',()=>{
 for(const r of old.records){assert.deepEqual(r.operational_constraints,[]);assert.equal(r.constraints_review_state,'not_scoped');assert.equal(r.capabilities_verified,false);}
});
test('relation UI exists without rewriting map or app.js',()=>{
 const html=get('index.html'),js=get('assets/js/raspehr-infrastructure-bank-v230.js');
 assert.ok(html.includes('id="rsif-rel"'));
 assert.ok(html.includes('p3b-v231'));assert.ok(js.includes('infrastructure_relationship_review_v1.json'));
 for(const x of ['rsif-relationships','rsif-facts','rsif-relation-flag','viewRelated','openDetailById'])assert.ok(js.includes(x));
 assert.ok(js.includes("a.rel='noopener noreferrer'")||js.includes("link.rel='noopener noreferrer'"));
});
test('no new markers in original datasets',()=>{
 for(const [f,len] of [['data/sites.json',79],['data/companies_ground_station.json',39],['data/companies_mission_control.json',15],['data/companies_test_facility.json',4]]){
  assert.equal(JSON.parse(get(f)).length,len);
 }
});
test('important relations are not marked as duplicate objects',()=>{
 const gsoc=n.reviewed_pairs.find(x=>x.a.includes('dlr-columbus')||x.b.includes('dlr-columbus'));
 const misasa=n.reviewed_pairs.find(x=>x.a.includes('jaxa-misasa')||x.b.includes('jaxa-misasa'));
 const kourou=n.reviewed_pairs.find(x=>(x.a.includes('esa-kourou')||x.b.includes('esa-kourou')));
 assert.equal(gsoc.relationship,'subunit_in_center');
 assert.equal(misasa.relationship,'different_sites_common_center');
 assert.equal(kourou.decision,'coordinate_review');
 assert.equal(n.method.published_boundary_data,false);
});
