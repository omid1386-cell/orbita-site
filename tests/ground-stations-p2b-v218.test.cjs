'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const data=JSON.parse(read('data/companies_ground_station.json'));const core=read('assets/js/app.js');const idx=read('index.html');
const s2b=data.flatMap(d=>d.orbita_verified_profile.sections.flatMap(s=>s.items.filter(c=>c.editorial_scope==='P2B_2026-12-11_TRANSLATED_SOURCE_BOUNDED').map(c=>({r:d,s,c}))));
const s2a=data.flatMap(d=>d.orbita_verified_profile.sections.flatMap(s=>s.items.filter(c=>c.reviewed_on==='2026-12-11')));
function esc(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function render(row,lang){
 const start=core.indexOf('  function renderVerifiedSpecialistProfile(p) {');
 const stop=core.indexOf('  function bindVerifiedSpecialistTabs() {',start);assert(start>0&&stop>start);
 const ctx={LANG:lang,verifiedText:o=>String(o?.[lang]||o?.en||o?.fa||''),layerName:()=>lang==='fa'?'ایستگاه‌های زمینی':'Ground station',esc,name:x=>x[lang]||x.en,desc:x=>x[lang+'_d']||x.en_d,fallbackLogoDataUri:()=>'',logoZoomAttrs:()=>'',fallbackImageErrorAttribute:()=>'',t:x=>x,console};vm.createContext(ctx);
 return vm.runInContext(core.slice(start,stop)+';renderVerifiedSpecialistProfile({o:record})',Object.assign(ctx,{record:row}));
}
test('39 original ground stations remain unique; 23 new, sourced claims at 12 sites',()=>{
 assert.equal(data.length,39);assert.equal(new Set(data.map(d=>d.id)).size,39);
 assert.equal(s2b.length,23);assert.equal(new Set(s2b.map(z=>z.r.id)).size,12);
 assert.equal(s2a.length,53);assert.equal(data.filter(d=>d.orbita_verified_profile.enrichment_stage==='P2-A-1.0').length,23);
 for(const r of data){assert.equal(r.cat,'ground_station'); assert(Number.isFinite(r.lat)&&Math.abs(r.lat)<=90);assert(Number.isFinite(r.lon)&&Math.abs(r.lon)<=180);assert.equal(r.orbita_verified_profile.sections.length,5);}
});
test('P2B items are trilingual and every official URL is registered',()=>{
 const sourceUrls=new Set();for(const {r,s,c} of s2b){
  for(const lang of ['fa','en','ar']){assert(c[lang].length>=70, r.id+lang);assert(!/<script|javascript:/i.test(c[lang]));}
  assert.equal(c.source_ids.length,1);const src=r.orbita_verified_profile.sources.find(x=>x.id===c.source_ids[0]);assert(src&&/^https:\/\//.test(src.url),r.id);sourceUrls.add(src.url);
  assert.equal(c.kind,'verified_research_supplement');assert.deepEqual(c.show_langs,['fa','en','ar']);
 }assert.equal(sourceUrls.size,13);
});
test('P2B station source claims render in actual site renderer in each language',()=>{
 for(const r of data.filter(d=>s2b.some(z=>z.r.id===d.id))){
  for(const lang of ['fa','en','ar']){
   const html=render(r,lang);assert.equal((html.match(/class="site-tab-btn verified-tab/g)||[]).length,5);
   for(const {c} of s2b.filter(z=>z.r.id===r.id)) assert(html.includes(esc(c[lang])),r.id+'/'+lang);
   assert(html.includes('verified-claim-sources'));assert(!html.includes('undefined'));
  }
 }
});
test('new version cache token loads ground station records from existing loader',()=>{
 assert(idx.includes('window.ORBITA_V = "20261211-ground-stations-p2b-v218"'));
 assert(/ground_station: "data\/companies_ground_station\.json"/.test(core));
 assert(/window\.ORBITA_V \|\| "1"/.test(core));
});
test('time-dependent equipment claims distinguish operational versus planned',()=>{
 const newN=data.find(r=>r.id==='orbita-esa-new-norcia');
 assert(newN.orbita_verified_profile.sections.some(x=>x.items.some(c=>/hybrid coupler/.test(c.en))));
 const gold=data.find(r=>r.id==='orbita-nasa-goldstone');
 assert(gold.orbita_verified_profile.sections.some(x=>x.items.some(c=>/3 August 2026/.test(c.en))));
 const can=data.find(r=>r.id==='orbita-nasa-canberra');
 assert(can.orbita_verified_profile.sections.some(x=>x.items.some(c=>/2029/.test(c.en)&&/planned/.test(c.en))));
});
