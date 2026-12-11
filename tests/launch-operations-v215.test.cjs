'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const sites = JSON.parse(fs.readFileSync(path.join(root,'data/sites.json'),'utf8'));
const added = require('../assets/js/raspehr-launch-operations-v215-data.js');
const ops = require('../assets/js/raspehr-launch-operations-v214.js');
const siteIds = new Set(sites.map(s=>s.id));
function injected(fn){ const old=global.window;global.window={RASPEHR_LAUNCH_OPERATIONS_V215_DATA:added};try{return fn();}finally{if(old===undefined)delete global.window;else global.window=old;}}

test('new operational facts cover 30 additional distinct registered sites, no duplicates',()=>{
 assert.equal(Object.keys(added).length,30);
 assert.equal(Object.values(added).flat().length,49);
 assert.equal(new Set(Object.keys(added)).size,30);
 assert.ok(Object.keys(added).every(x=>siteIds.has(x)));
 assert.ok(Object.keys(added).every(x=>!Object.keys(ops.evidence).includes(x)));
});
test('every new fact has a recognized status, source, complete three-language label',()=>{
 const statuses=new Set(['operational_record','under_construction','planned','historical','testing','limited']);
 const categories=new Set(['launch','payload','control','support']);
 const urls=new Set();
 for(const [id,arr] of Object.entries(added)){
  assert.ok(arr.length>0,id);
  for(const f of arr){
   assert.ok(statuses.has(f.status),id+' status');
   assert.ok(categories.has(f.category),id+' category');
   assert.ok(['site','pad'].includes(f.scope),id+' scope');
   for(const loc of ['fa','en','ar'])assert.ok(f.title[loc]?.length>=15,id+' '+loc);
   const u=new URL(f.source.url);
   assert.equal(u.protocol,'https:');
   assert.ok(f.source.title.length>=8);
   assert.equal(f.reviewed,'2026-12-11');
   assert.ok(!urls.has(id+':'+f.source.url+':'+f.title.en));
   urls.add(id+':'+f.source.url+':'+f.title.en);
  }
 }
});
test('every one of 79 legacy dossiers still renders and verified facts are appended',()=>injected(()=>{
 for(const lang of ['fa','en','ar'])for(const s of sites){
  const rendered=ops.render(s,lang);
  assert.ok(rendered.includes('data-rlo-site="'+s.id+'"'),s.id+' '+lang);
  assert.ok(rendered.includes('class="rlo-block"'),s.id+' '+lang);
  assert.equal((rendered.match(/class="rlo-fact"/g)||[]).length,ops.siteEvidence(s.id).length,s.id+' facts');
 }
}));
test('planned/development/historical statuses visibly prevent launch-ready inference',()=>injected(()=>{
 const cases={
  esrange:['under_construction','در حال ساخت'],
  sutherland:['under_construction','در حال ساخت'],
  cornwall:['historical','سابقه تاریخی'],
  stennis:['testing','مرکز آزمون'],
  kodiak:['planned','برنامه اعلام‌شده'],
 };
 for(const [id,[status,translated]] of Object.entries(cases)){
  const s=sites.find(s=>s.id===id);
  const html=ops.render(s,'fa');
  assert.ok(html.includes('rlo-fact-status-'+status),id);
  assert.ok(html.includes(translated),id);
 }
}));
test('no new fact for unverified legacy sites and no disappearance of previous pilot',()=>injected(()=>{
 const a=ops.render(sites.find(s=>s.id==='kourou'),'en');
 assert.ok(a.includes('ESA — Europe’s Spaceport'));
 const b=ops.render(sites.find(s=>s.id==='baikonur'),'en');
 assert.ok(b.includes('await independent source review'));
 assert.ok(!b.includes('rlo-fact-status'));
}));
test('index loads v215 and v216 source supplements in BOTH contexts after base and before app',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.equal((html.match(/raspehr-launch-operations-v215-data\.js/g)||[]).length,2);
 assert.equal((html.match(/raspehr-launch-operations-v216-data\.js/g)||[]).length,2);
 const sections=[...html.matchAll(/var scripts = embedded \? \[([\s\S]*?)\] : \[([\s\S]*?)\];/g)];
 assert.equal(sections.length,1);
 for(const chunk of [sections[0][1],sections[0][2]]){
  const ix1=chunk.indexOf('raspehr-launch-operations-v214.js');
  const ix2=chunk.indexOf('raspehr-launch-operations-v215-data.js');
  const ix3=chunk.indexOf('raspehr-launch-operations-v216-data.js');
  const ix4=chunk.indexOf('assets/js/app.js');
  assert.ok(ix1>=0&&ix1<ix2&&ix2<ix3&&ix3<ix4,'load order');
 }
 assert.equal((html.match(/raspehr-launch-operations-v214\.css\?v=20261211-v215/g)||[]).length,2);
});
test('new data cannot escape HTML through untrusted strings',()=>injected(()=>{
 const html=ops.render({...sites.find(s=>s.id==='starbase'),op:'<script>evil</script>'},'fa');
 assert.ok(!html.includes('<script>evil'));
 assert.ok(html.includes('rlo-fact-status-operational_record'));
}));
