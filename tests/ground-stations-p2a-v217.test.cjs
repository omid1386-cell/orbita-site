'use strict';
// Run against the merged V2.1.6 source tree after applying this incremental patch.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p),'utf8');
const data = JSON.parse(read('data/companies_ground_station.json'));
const core = read('assets/js/app.js');
const index = read('index.html');
const enriched = data.filter(row => row.orbita_verified_profile.enrichment_stage === 'P2-A-1.0');
const updatedItems = enriched.flatMap(row => row.orbita_verified_profile.sections.flatMap(s => s.items.filter(i => i.reviewed_on==='2026-12-11').map(i => ({id:row.id,sec:s.id,claim:i,profile:row.orbita_verified_profile}))));

function esc(s){return String(s??'').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function render(row, lang){
  const start=core.indexOf('  function renderVerifiedSpecialistProfile(p) {');
  const stop=core.indexOf('  function bindVerifiedSpecialistTabs() {',start);
  assert(start>0 && stop>start);
  const implementation=core.slice(start,stop);
  const ctx={LANG:lang,verifiedText:obj=>String(obj?.[lang]||obj?.en||obj?.fa||''),layerName:()=>lang==='fa'?'ایستگاه‌های زمینی':'Ground station',esc,name:x=>x[lang]||x.en,desc:x=>x[lang+'_d']||x.en_d,
   fallbackLogoDataUri:()=>'',logoZoomAttrs:()=>'',fallbackImageErrorAttribute:()=>'',t:x=>x,console};
  vm.createContext(ctx);
  return vm.runInContext(implementation+'; renderVerifiedSpecialistProfile({o:record})',Object.assign(ctx,{record:row}));
}

test('all 39 station identities preserved, no duplicates, stable 5-tab profile schema',()=>{
 assert.equal(data.length,39);
 assert.equal(new Set(data.map(x=>x.id)).size,39);
 assert.equal(enriched.length,23);
 for(const r of data){
  assert.equal(r.cat,'ground_station');
  assert(Number.isFinite(r.lat) && Math.abs(r.lat)<=90);
  assert(Number.isFinite(r.lon) && Math.abs(r.lon)<=180);
  assert.deepEqual(r.orbita_verified_profile.sections.map(s=>s.id).length,5);
  for(const key of ['fa','en','ar','country_fa','country_ar','fa_d','en_d','ar_d'])assert(r[key]?.length,r.id+':'+key);
 }
});

test('53 new evidence-linked distinct trilingual claims are present and source refs resolve',()=>{
 assert.equal(updatedItems.length,53);
 assert.equal(new Set(updatedItems.map(o=>o.id)).size,23);
 const urls=new Set();
 for(const {id,claim,profile} of updatedItems){
  for(const lang of ['fa','en','ar']){
   assert(claim[lang] && claim[lang].trim().length>=40, id+':'+lang);
   assert(!/<script|javascript:/i.test(claim[lang]));
  }
  assert.equal(claim.kind,'reviewed_public_fact');
  assert.equal(claim.reviewed_on,'2026-12-11');
  assert.equal(claim.source_ids.length,1);
  const source=profile.sources.find(s=>s.id===claim.source_ids[0]);
  assert(source && source.url.startsWith('https://'),id);
  urls.add(source.url);
 }
 assert(urls.size>=15,'diverse public agency and operator sources');
});

test('Irbene correction and Siracha Ka-stage interpretation are explicit and source-linked',()=>{
 const ib=data.find(r=>r.id==='raspehr-gs-ssc-irbene');
 assert.equal(ib.lat,57.56);
 assert.equal(ib.lon,21.86);
 assert.match(ib.coordinate_reference.source_url,/sscspace\.com/);
 assert.match(ib.coordinate_precision,/rounded/);
 const sir=data.find(r=>r.id==='raspehr-gs-ssc-siracha');
 assert.match(sir.en_d,/Ka-band is a potential future upgrade/);
 assert.match(sir.fa_d,/آینده/);
 assert.match(sir.ar_d,/مستقبلية/);
});

test('version token changes to force refreshed station dossiers when deployed',()=>{
 assert(index.includes('window.ORBITA_V = "20261211-ground-stations-p2a-v217"'));
 assert(/ground_station: "data\/companies_ground_station\.json"/.test(core));
 assert(/window\.ORBITA_V \|\| "1"/.test(core));
});

test('actual dossier renderer displays all new citations in Persian English Arabic',()=>{
 for(const r of enriched){
  for(const lang of ['fa','en','ar']){
   const out=render(r,lang);
   assert.match(out,/verified-profile/);
   assert.equal((out.match(/class="site-tab-btn verified-tab/g)||[]).length,5,r.id+':tabs:'+lang);
   assert.match(out,/verified-claim-sources/,r.id+':cites:'+lang);
   for(const sec of r.orbita_verified_profile.sections){
    for(const c of sec.items.filter(i=>i.reviewed_on==='2026-12-11')){
     assert(out.includes(esc(c[lang])),r.id+':rendered:'+lang+':'+sec.id);
    }
   }
   assert(!out.includes('undefined'));
  }
 }
});
