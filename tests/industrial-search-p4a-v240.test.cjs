'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=r=>fs.readFileSync(path.join(root,r),'utf8');
const data=JSON.parse(read('data/industrial_search_v1.json'));
const records=data.records;
const categories=['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','ground_station','mission_control','test_facility','site','recovery'];
test('P4A index has exact 463 canonical company/site/recovery entities',()=>{
 assert.equal(records.length,463);assert.equal(data.counts.total_unique,463);
 for(const [kind,count] of [['company',364],['site',79],['recovery',20]])assert.equal(records.filter(x=>x.kind===kind).length,count);
 assert.equal(new Set(records.map(r=>r.id)).size,463);
});
test('all company catalog memberships preserve 370 roles across 364 unique companies',()=>{
 const companyFiles=['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','test_facility','ground_station','mission_control'];
 const byid=new Map();for(const cat of companyFiles){const arr=JSON.parse(read('data/companies_'+cat+'.json'));for(const item of arr){if(!byid.has(item.id))byid.set(item.id,new Set());byid.get(item.id).add(cat);}}
 assert.equal(byid.size,364);assert.equal([...byid.values()].reduce((n,x)=>n+x.size,0),370);
 for(const r of records.filter(r=>r.kind==='company')){assert.deepEqual(new Set(r.categories),byid.get(r.id));}
});
test('primary dossier IDs point to current canonical catalogs',()=>{
 const sourceIds=new Set(JSON.parse(read('data/companies.json')).map(x=>x.id));
 const siteIds=new Set(JSON.parse(read('data/sites.json')).map(x=>x.id));
 const recoveryIds=new Set(JSON.parse(read('data/recovery_sites.json')).sites.map(x=>x.id));
 for(const r of records){assert.ok(categories.includes(r.category));assert.ok(r.categories.includes(r.category));
 assert.ok(r.dossier?.record_id);assert.equal(r.dossier.category,r.category);
 assert.ok(r.kind==='company'?sourceIds.has(r.dossier.record_id):r.kind==='site'?siteIds.has(r.dossier.record_id):recoveryIds.has(r.dossier.record_id));}
});
test('six genuinely multi-role entities remain one result each',()=>{
 const names=['hyprspace','otespace','borospace','dragonfly-space','cubespace','blue-canyon'];
 for(const n of names){const got=records.filter(r=>r.id===n);assert.equal(got.length,1,n);assert.equal(got[0].categories.length,2,n);}
});
test('search fields include multilingual names and genuinely supplied product evidence',()=>{
 for(const r of records){for(const l of ['fa','en','ar']){assert.equal(typeof r.name[l],'string');assert.ok(r.name[l]);assert.equal(typeof r.country[l],'string');}
 assert.ok(Array.isArray(r.products));assert.ok(Array.isArray(r.categories));assert.equal(typeof r.search_extra,'string');}
 const spacex=records.find(r=>r.id==='spacex');assert.ok(spacex.products.includes('Falcon 9'));
});
test('data provenance SHA256 matches current source files',()=>{
 for(const [fname,sha] of Object.entries(data.source_versions_sha256)){
  assert.match(fname,/^data\/([a-z0-9_-]+)\.json$/);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,fname))).digest('hex'),sha,fname);
 }
});
test('existing 137 infra record IDs and 14 geographic review records are untouched',()=>{
 const bank=JSON.parse(read('data/infrastructure_bank_v1.json'));
 const review=JSON.parse(read('data/infrastructure_relationship_review_v1.json'));
 assert.equal(bank.records.length,137);assert.equal(review.reviewed_pairs.length,14);
 assert.equal(review.reviewed_pairs.filter(x=>x.decision==='coordinate_review').length,1);
});
test('no restrictions inferred from products and sensitive source catalog text',()=>{
 assert.ok(!records.some(r=>'operational_constraints' in r||'coordinate_validation' in r));
 assert.match(data.scope.en,/not new verification/i);
});
test('three-language entry is loaded only in full app, after existing infra module',()=>{
 const html=read('index.html');
 assert.match(html,/id="rsis-open"/);assert.match(html,/id="rsis-dialog"/);
 for(const p of ['assets\/css\/raspehr-industrial-search-v240.css','assets\/js\/raspehr-industrial-search-v240.js'])assert.match(html,new RegExp(p));
 assert.ok(html.indexOf("'assets/js/raspehr-infrastructure-bank-v230.js?v=")<html.indexOf("'assets/js/raspehr-industrial-search-v240.js?v="));
 assert.ok(html.indexOf("'assets/js/raspehr-industrial-search-v240.js?v=")>html.indexOf('] : ['));
});
test('no unsafe innerHTML, dynamic URL submission or mutation of original map data',()=>{
 const src=read('assets/js/raspehr-industrial-search-v240.js');
 assert.doesNotMatch(src,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(|\.pushState\s*\(|\.fetch\s*\(\s*['"]https?:/);
 assert.match(src,/\.textContent\s*=/);assert.match(src,/openDetailById/);assert.match(src,/RASPEHR_PROFILE_EMBEDDED/);
});
test('Persian wording policy is applied to display without altering English raw country name',()=>{
 for(const r of records.filter(r=>r.country.en==='Israel')){assert.equal(r.country.fa,'فلسطین اشغالی');assert.equal(r.country.ar,'فلسطين المحتلة');}
});
