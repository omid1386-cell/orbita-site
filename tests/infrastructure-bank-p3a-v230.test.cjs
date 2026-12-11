const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(x)=>fs.readFileSync(path.join(root,x),'utf8');
const bank=JSON.parse(read('data/infrastructure_bank_v1.json'));
const counts={launch_site:79,ground_station:39,mission_control:15,test_facility:4};
test('schema and category counts are stable',()=>{
 assert.equal(bank.schema_version,1);assert.equal(bank.version,'V2.3.0-P3A');assert.equal(bank.records.length,137);
 assert.deepEqual(bank.counts,counts);assert.equal(new Set(bank.records.map(x=>x.id)).size,137);
});
test('entries all resolve to existing original dossier, no markers introduced',()=>{
 const sources={
  'data/sites.json':new Map(JSON.parse(read('data/sites.json')).map(x=>[x.id,x])),
  'data/companies_ground_station.json':new Map(JSON.parse(read('data/companies_ground_station.json')).map(x=>[x.id,x])),
  'data/companies_mission_control.json':new Map(JSON.parse(read('data/companies_mission_control.json')).map(x=>[x.id,x])),
  'data/companies_test_facility.json':new Map(JSON.parse(read('data/companies_test_facility.json')).map(x=>[x.id,x]))
 };
 for(const e of bank.records){assert.ok(e.id);const orig=sources[e.origin.dataset]?.get(e.origin.record_id);assert.ok(orig,`missing source ${e.id}`);
  assert.equal(e.name.en,orig.en);assert.equal(e.country.en,orig.country);
  if(e.coordinates.length){assert.deepEqual(e.coordinates,[orig.lat,orig.lon]);}
  assert.ok(['site','company'].includes(e.origin.dossier_kind));
 }
});
test('do not represent unverified constraints as legal or operational facts',()=>{
 assert.equal(bank.scope.constraints_status,'definition_pending');assert.equal(bank.scope.unresolved_user_term,'محدودات');
 for(const x of bank.records){assert.deepEqual(x.operational_constraints,[]);assert.equal(x.constraints_review_state,'not_scoped');assert.equal(x.capabilities_verified,false);}
});
test('every multilingual record has name and location',()=>{
 for(const x of bank.records){for(const l of ['fa','en','ar']){assert.ok(x.name[l],x.id);assert.ok(x.country[l],x.id);}
  for(const s of x.profile_sources){assert.ok(s.url.startsWith('https://'),x.id);}
 }
});
test('minimal isolated page integration and external links safe',()=>{
 const html=read('index.html');const js=read('assets/js/raspehr-infrastructure-bank-v230.js');
 for(const needle of ['id="rsif-dialog"','id="rsif-open"','assets/js/raspehr-infrastructure-bank-v230.js','assets/css/raspehr-infrastructure-bank-v230.css'])assert.ok(html.includes(needle));
 assert.ok(js.includes('global.RASPEHR_PROFILE_EMBEDDED'));assert.ok(js.includes('openDetailById'));
 assert.ok(js.includes('textContent'));assert.ok(js.includes("a.rel='noopener noreferrer'"));
 assert.ok(html.includes('window.ORBITA_V = "20261211-ground-stations-p2d-v220"'));
});
test('existing original feature inventories unaffected',()=>{
 assert.equal(JSON.parse(read('data/sites.json')).length,79);
 assert.equal(JSON.parse(read('data/companies_ground_station.json')).length,39);
 assert.equal(JSON.parse(read('data/companies_mission_control.json')).length,15);
 assert.equal(JSON.parse(read('data/companies_test_facility.json')).length,4);
});
