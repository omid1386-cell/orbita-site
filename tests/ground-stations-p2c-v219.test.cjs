'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const assert=require('node:assert/strict'), test=require('node:test');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const data=JSON.parse(read('data/companies_ground_station.json'));
const idx=read('index.html'), app=read('assets/js/app.js');
const claims=data.flatMap(r=>r.orbita_verified_profile.sections.flatMap(s=>s.items.filter(c=>c.editorial_scope==='P2C_2026-12-11_TRANSLATED_SOURCE_BOUNDED').map(c=>({r,s,c}))));
const stationIds=new Set(claims.map(c=>c.r.id));
const oldA=data.flatMap(r=>r.orbita_verified_profile.sections.flatMap(s=>s.items.filter(c=>c.reviewed_on==='2026-12-11')));
const oldB=data.flatMap(r=>r.orbita_verified_profile.sections.flatMap(s=>s.items.filter(c=>c.editorial_scope==='P2B_2026-12-11_TRANSLATED_SOURCE_BOUNDED')));
function esc(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function render(row,lang){
 const i=app.indexOf('  function renderVerifiedSpecialistProfile(p) {');
 const j=app.indexOf('  function bindVerifiedSpecialistTabs() {',i);
 assert(i>=0&&j>i);
 const ctx={LANG:lang,verifiedText:o=>String(o?.[lang]||o?.en||o?.fa||''),layerName:()=>lang==='fa'?'ایستگاه‌های زمینی':'Ground stations',esc,name:o=>o[lang]||o.en,desc:o=>o[lang+'_d']||o.en_d, fallbackLogoDataUri:()=>'',logoZoomAttrs:()=>'',fallbackImageErrorAttribute:()=>'',t:x=>x,console,record:row};vm.createContext(ctx);
 return vm.runInContext(app.slice(i,j)+';renderVerifiedSpecialistProfile({o:record})',ctx);
}
test('no marker, coordinate, ID or legacy record loss; old additions preserved',()=>{
 assert.equal(data.length,39);assert.equal(new Set(data.map(d=>d.id)).size,39);
 assert.equal(oldA.length,53);assert.equal(oldB.length,23);
 assert.equal(claims.length,52);assert.equal(stationIds.size,24);
 for(const r of data){assert.equal(r.cat,'ground_station');assert(Number.isFinite(r.lat)&&Number.isFinite(r.lon));assert(r.lat>=-90&&r.lat<=90&&r.lon>=-180&&r.lon<=180);assert.equal(r.orbita_verified_profile.sections.length,5);}
});
test('all new claims in three languages link to an internal registered HTTPS source',()=>{
 const sources=new Set();
 for(const {r,c} of claims){
  for(const lang of ['en','fa','ar']){assert(c[lang].length>35);assert(!/(<script|javascript:|<iframe)/i.test(c[lang]));}
  assert.equal(c.kind,'verified_research_supplement');
  assert.deepEqual(c.show_langs,['fa','en','ar']);
  assert.equal(c.source_ids.length,1);
  const src=r.orbita_verified_profile.sources.find(s=>s.id===c.source_ids[0]);
  assert(src&&/^https:\/\//.test(src.url),r.id);sources.add(src.url);
 }
 assert.equal(sources.size,24);
});
test('all stage C claims render through actual production specialist renderer (fa/en/ar)',()=>{
 for(const row of data.filter(d=>stationIds.has(d.id))){
  for(const lang of ['fa','en','ar']){
   const html=render(row,lang);
   assert.equal((html.match(/class="site-tab-btn verified-tab/g)||[]).length,5,row.id);
   assert(html.includes('verified-claim-sources'));assert(!html.includes('undefined'));
   for(const {c} of claims.filter(a=>a.r.id===row.id))assert(html.includes(esc(c[lang])),row.id+'/'+lang+' '+c.en.slice(0,30));
  }
 }
});
test('new revision ID is wired to data loader and previous stage tokens are absent',()=>{
 assert(idx.includes('window.ORBITA_V = "20261211-ground-stations-p2c-v219"'));
 assert(!idx.includes('20261211-ground-stations-p2b-v218'));
 assert(/ground_station: "data\/companies_ground_station\.json"/.test(app));
});
test('sensitive time-specific claims identify past vs planned',()=>{
 const enOf=id=>data.find(d=>d.id===id).orbita_verified_profile.sections.flatMap(s=>s.items).map(i=>i.en||'').join(' ');
 assert(/2022/.test(enOf('raspehr-0131-noaa-fairbanks-command-and-data-acq')));
 assert(/June 2026/.test(enOf('raspehr-gs-inpe-cuiaba')));
 assert(/future/.test(enOf('raspehr-gs-ssc-siracha')));
 assert(/September 2026/.test(enOf('raspehr-gs-nasa-white-sands-complex')));
});
