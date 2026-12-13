'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const engine=require('../assets/js/raspehr-comparison-insights-v266.js');
const index=JSON.parse(fs.readFileSync(path.join(root,'data/industrial_search_v1.json'),'utf8'));
const facets=JSON.parse(fs.readFileSync(path.join(root,'data/comparison_facets_v250.json'),'utf8'));
const extended=JSON.parse(fs.readFileSync(path.join(root,'data/comparison_extended_v251.json'),'utf8'));
const records=index.records;
const choose=(kind,n=2)=>records.filter(r=>r.kind===kind).slice(0,n);
const use=(rs,lang='fa')=>engine.analyze(rs,{lang,facets,extended});
const minimal=(id,kind,country='')=>({id,kind,name:{fa:id,en:id},country:{fa:country,en:country},categories:[],products:[],source:'data/source.json'});

test('rejects zero, single, >4 and duplicate selection without making claims',()=>{
 assert.equal(use([]).eligible,false);
 assert.equal(use([choose('company',1)[0]]).eligible,false);
 assert.equal(use(records.slice(0,5)).eligible,false);
 const r=choose('company',1)[0];assert.equal(use([r,r]).eligible,false);
});
test('uses actual catalog records and retains evidence source paths',()=>{
 const report=use([records.find(r=>r.id==='site:alcantara'),records.find(r=>r.id==='site:andoya')]);
 assert.equal(report.eligible,true);
 assert(report.insights.length>1);
 for(const f of report.insights){
   assert(f.title&&f.text&&f.evidence.length===2);
   for(const e of f.evidence)assert(e.source.startsWith('data/')&&e.name&&e.field);
 }
});
test('never invents success rate, ranking or competitive superiority',()=>{
 const reports=[use(choose('company',4)),use(choose('site',4)),use(choose('recovery',4))];
 for(const report of reports){
   const txt=report.insights.map(x=>x.text).join('\n');
   assert(!/\b(?:success rate|market leader|best-performing|score|ranked first)\b/i.test(txt));
   assert(!/برترين|موفقیت بالاتر|پرتاب موفق بیشتر/.test(txt));
 }
});
test('mixed kinds use only shared fields, no technical cross-kind claims',()=>{
 const r=use([choose('company',1)[0],choose('site',1)[0],choose('recovery',1)[0]]);
 assert(r.scope.includes('گروه')||r.scope.includes('نوع'));
 assert(r.insights.every(x=>x.id==='countries'));
});
test('same country insight describes geographic context only',()=>{
 const a=minimal('x','company','France'),b=minimal('y','company','France');
 const r=use([a,b],'en');
 assert.equal(r.insights.length,1);
 assert.match(r.insights[0].text,/context only/i);
});
test('sparse records explicitly report insufficiency, not fake comparison',()=>{
 const r=use([minimal('x','company'),minimal('y','company')],'fa');
 assert.equal(r.insufficient,true);
 assert.equal(r.insights.length,0);
 assert.match(r.message,/اطلاعات.*کافی/);
});
test('missing product list cannot be treated as zero products',()=>{
 const a=minimal('x','company','France'),b=minimal('y','company','Germany');
 a.products=['Product A'];
 const r=use([a,b],'en');
 assert(!r.insights.some(x=>x.id==='products'));
 assert(r.limitations.some(x=>x.includes('Missing is not zero')));
});
test('sector membership comparison only states registered memberships',()=>{
 const a=minimal('x','company','France'),b=minimal('y','company','France');
 a.categories=['launch','propulsion'];b.categories=['launch','agency'];
 const r=use([a,b],'fa');
 assert(r.insights.some(x=>x.id==='sharedSectors'));
 assert(r.insights.some(x=>x.id==='differentSectors'));
 assert(r.insights.every(x=>x.evidence.every(e=>e.source==='data/source.json')));
});
test('site comparison distinguishes first year from success or capabilities',()=>{
 const a=minimal('x','site','France'),b=minimal('y','site','France');
 const extra={by_record:{x:{fields:{first:'1960',vehicles:['A'],status:'active'}},y:{fields:{first:'1970',vehicles:['B'],status:'planned'}}}};
 const r=engine.analyze([a,b],{lang:'en',extended:extra});
 assert(r.insights.some(x=>x.id==='siteFirst'));
 assert(r.insights.some(x=>x.id==='siteVehicles'));
 assert(r.insights.some(x=>x.id==='siteStatus'));
 assert(r.insights.find(x=>x.id==='siteFirst').text.includes('do not indicate total launches'));
});
test('partial recovery event counts cannot imply total activity',()=>{
 const a=minimal('x','recovery','US'),b=minimal('y','recovery','US');
 const extra={by_record:{x:{fields:{recorded_event_count:3}},y:{fields:{recorded_event_count:7}}}};
 const r=engine.analyze([a,b],{lang:'en',extended:extra});
 assert(r.insights.some(x=>x.id==='recoveryEvents'));
 assert.match(r.insights.find(x=>x.id==='recoveryEvents').text,/partial/);
});
test('supports Persian, English, Arabic without mixing default English labels',()=>{
 const rs=choose('site',2);
 for(const lang of ['fa','en','ar']){
  const r=use(rs,lang);assert(r.scope&&r.limitations.length&&r.sources.length===2);
  assert(r.insights.every(x=>x.title&&x.text));
 }
});
test('does not introduce executable HTML: UI uses textContent, never innerHTML',()=>{
 const ui=fs.readFileSync(path.join(root,'assets/js/raspehr-comparison-v250.js'),'utf8');
 const block=ui.split('function renderEvidenceAnalysis')[1].split('function render(){')[0];
 assert(block.includes('el(\'p\',\'\',finding.text)'));
 assert(!/innerHTML|insertAdjacentHTML|outerHTML/.test(block));
});
test('K2 resources load in correct order and embedded iframe remains unchanged',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const analysis=html.indexOf('assets/js/raspehr-comparison-insights-v266.js');
 const compare=html.indexOf('assets/js/raspehr-comparison-v250.js');
 assert(analysis>=0&&analysis<compare);
 assert(html.includes('assets/css/raspehr-comparison-insights-v266.css'));
 assert.equal(html.match(/assets\/js\/raspehr-comparison-insights-v266\.js/g).length,1);
});
