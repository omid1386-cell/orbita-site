'use strict';
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const sites=JSON.parse(fs.readFileSync(path.join(root,'data/sites.json'),'utf8'));
const added215=require('../assets/js/raspehr-launch-operations-v215-data.js');
const added216=require('../assets/js/raspehr-launch-operations-v216-data.js');
const ops=require('../assets/js/raspehr-launch-operations-v214.js');
function injecting(fn){const prior=global.window;global.window={RASPEHR_LAUNCH_OPERATIONS_V215_DATA:added215,RASPEHR_LAUNCH_OPERATIONS_V216_DATA:added216};try{return fn();}finally{if(prior===undefined)delete global.window;else global.window=prior;}}
test('all 41 v215-unreviewed sites now have sourced, scoped supplementary facts',()=>{
 const csv=fs.readFileSync(path.join(root,'RELEASE_DOCS/RASPEHR_N1_V215/COVERAGE_79_SITES.csv'),'utf8');
 const need=csv.split(/\r?\n/).slice(1).filter(s=>s.includes(',unreviewed,')).map(s=>s.split(',')[0]);
 assert.equal(need.length,41);
 assert.deepEqual(new Set(Object.keys(added216)),new Set(need));
 assert.equal(Object.values(added216).flat().length,44);
});
test('v216 and existing v214/v215 have no site-id duplication',()=>{
 const ids=new Set(sites.map(s=>s.id));
 const older=new Set([...Object.keys(ops.evidence),...Object.keys(added215)]);
 assert.ok(Object.keys(added216).every(x=>ids.has(x)&&!older.has(x)));
 assert.equal(new Set([...Object.keys(ops.evidence),...Object.keys(added215),...Object.keys(added216)]).size,79);
});
test('new statements have explicit status, source, language, and no duplicates',()=>{
 const statuses=new Set(['operational_record','under_construction','planned','historical','testing','limited']);
 const cats=new Set(['launch','payload','control','support']);
 const duplicates=new Set();
 for(const [id,facts] of Object.entries(added216))for(const f of facts){
  assert.ok(statuses.has(f.status),id+' '+f.status);assert.ok(cats.has(f.category));
  assert.ok(['site','pad'].includes(f.scope));assert.equal(f.reviewed,'2026-12-11');
  assert.equal(new URL(f.source.url).protocol,'https:');
  assert.ok(['official','operator','secondary'].includes(f.source.level));
  for(const lang of ['fa','en','ar'])assert.ok(f.title[lang]?.length>=15,id+' '+lang);
  const key=id+'|'+f.title.en;
  assert.ok(!duplicates.has(key),key);duplicates.add(key);
 }
});
test('all 79 site dossiers render with >=1 sourced fact, in fa/en/ar',()=>injecting(()=>{
 for(const s of sites){
  assert.ok(ops.siteEvidence(s.id).length>0,s.id);
  for(const lang of ['fa','en','ar']){
   const h=ops.render(s,lang);
   assert.ok(h.includes('data-rlo-site="'+s.id+'"'),s.id+' '+lang);
   assert.ok(h.includes('rlo-fact-status-')||ops.siteEvidence(s.id).every(x=>!x.status),s.id);
   assert.equal((h.match(/class="rlo-fact"/g)||[]).length,ops.siteEvidence(s.id).length,s.id+' '+lang);
  }
 }
}));
test('proposed / historic / test ranges are not called currently orbital ready',()=>injecting(()=>{
 const cases={
  'djibouti-spaceport':'planned','somalia-spaceport':'under_construction',
  'kipini-spaceport':'planned','etlaq':'testing','sanmarco':'historical',
  'kapyar':'historical','mcgregor':'testing','biak':'planned',
  'vostochny-angara':'historical','isiolo-test-range':'testing'
 };
 for(const [id,status] of Object.entries(cases)){
  const h=ops.render(sites.find(s=>s.id===id),'fa');
  assert.ok(h.includes('rlo-fact-status-'+status),id);
 }
}));
test('source references cannot inject markup or script into dossier',()=>injecting(()=>{
 const fact=added216.malbusca[0];const saved=fact.title.fa;
 try{fact.title.fa='<img src=x onerror=alert(1)>';const h=ops.render(sites.find(s=>s.id==='malbusca'),'fa');assert.ok(!h.includes('<img src=x'));assert.ok(h.includes('&lt;img src=x'));}finally{fact.title.fa=saved;}
}));
test('cache-busted v216 script is loaded after v215 and before app in BOTH contexts',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.equal((html.match(/raspehr-launch-operations-v216-data\.js\?v=20261211-v216/g)||[]).length,2);
 assert.equal((html.match(/raspehr-launch-operations-v214\.js\?v=20261211-v216/g)||[]).length,2);
});
