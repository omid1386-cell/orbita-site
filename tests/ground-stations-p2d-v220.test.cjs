'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const data=JSON.parse(read('data/companies_ground_station.json'));const idx=read('index.html'),app=read('assets/js/app.js');
const get=(r,scope)=>r.orbita_verified_profile.sections.flatMap(s=>s.items.filter(x=>x.editorial_scope===scope));
const c=data.flatMap(r=>get(r,'P2D_2026-12-11_FINAL_SOURCE_BOUNDED').map(x=>({r,x})));
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function render(r,lang){const i=app.indexOf('  function renderVerifiedSpecialistProfile(p) {');const j=app.indexOf('  function bindVerifiedSpecialistTabs() {',i);assert(i>=0&&j>i);const ctx={LANG:lang,verifiedText:o=>String(o?.[lang]||o?.en||o?.fa||''),layerName:()=>({fa:'ایستگاه زمینی',en:'Ground station',ar:'محطة أرضية'})[lang],esc,name:o=>o[lang]||o.en,desc:o=>o[lang+'_d']||o.en_d,fallbackLogoDataUri:()=>'',logoZoomAttrs:()=>'',fallbackImageErrorAttribute:()=>'',t:x=>x,record:r,console};vm.createContext(ctx);return vm.runInContext(app.slice(i,j)+';renderVerifiedSpecialistProfile({o:record})',ctx)}
test('39 existing station records remain unique with >=10 items; historic stage counts remain',()=>{
 assert.equal(data.length,39);assert.equal(new Set(data.map(d=>d.id)).size,39);
 assert.equal(c.length,32);assert.equal(new Set(c.map(x=>x.r.id)).size,16);
 assert.equal(data.flatMap(r=>r.orbita_verified_profile.sections.flatMap(s=>s.items.filter(x=>x.reviewed_on==='2026-12-11'))).length,53);
 assert.equal(data.flatMap(r=>get(r,'P2B_2026-12-11_TRANSLATED_SOURCE_BOUNDED')).length,23);
 assert.equal(data.flatMap(r=>get(r,'P2C_2026-12-11_TRANSLATED_SOURCE_BOUNDED')).length,52);
 for(const r of data){assert.equal(r.cat,'ground_station');assert(Number.isFinite(r.lat)&&Math.abs(r.lat)<=90);assert(Number.isFinite(r.lon)&&Math.abs(r.lon)<=180);assert.equal(r.orbita_verified_profile.sections.length,5);assert(r.orbita_verified_profile.sections.flatMap(s=>s.items).length>=10,r.id)}
});
test('new P2D claims are three-language, single-source, source-registered and safe text',()=>{
 const urls=new Set();for(const {r,x} of c){for(const lang of ['fa','en','ar']){assert(x[lang].length>=60);assert(!/(<script|javascript:|<iframe)/i.test(x[lang]))}assert.equal(x.kind,'verified_research_supplement');assert.deepEqual(x.show_langs,['fa','en','ar']);assert.equal(x.source_ids.length,1);const src=r.orbita_verified_profile.sources.find(s=>s.id===x.source_ids[0]);assert(src&&src.url.startsWith('https://'),r.id);urls.add(src.url)}
 assert.equal(urls.size,16)
});
test('all 16 edited profiles render in actual app renderer in fa/en/ar and cite evidence',()=>{
 for(const r of data.filter(r=>get(r,'P2D_2026-12-11_FINAL_SOURCE_BOUNDED').length))for(const lang of ['fa','en','ar']){
  const html=render(r,lang);assert.equal((html.match(/class="site-tab-btn verified-tab/g)||[]).length,5,r.id);assert(html.includes('verified-claim-sources'));assert(!html.includes('undefined'));for(const x of get(r,'P2D_2026-12-11_FINAL_SOURCE_BOUNDED'))assert(html.includes(esc(x[lang])),r.id+' '+lang);
 }
});
test('four legacy corrections remove technical contradiction',()=>{
 const en=id=>data.find(r=>r.id===id).orbita_verified_profile.sections.flatMap(s=>s.items.map(x=>x.en)).join(' ');
 assert(/18 m and 10 m/.test(en('raspehr-gs-jaxa-okinawa')));
 assert(/Ka as a possible future expansion/.test(en('raspehr-gs-ssc-siracha')));
 assert(/11 m White Sands Complex/.test(en('raspehr-gs-nasa-white-sands-complex')));
 assert(/without antenna-specific evidence/.test(en('raspehr-gs-nasa-asf-richardson-as4')));
});
test('version token and existing loader remain compatible',()=>{
 assert(idx.includes('window.ORBITA_V = "20261211-ground-stations-p2d-v220"'));
 assert(!idx.includes('20261211-ground-stations-p2c-v219'));
 assert(/ground_station: "data\/companies_ground_station\.json"/.test(app));
});
