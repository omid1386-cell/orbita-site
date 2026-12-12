'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const file=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const json=(p)=>JSON.parse(file(p));

test('stage A+B media gallery is still last tab for all fourteen map layers',()=>{
 const media=require('../assets/js/media-bank.js');
 const cases={agency:'esa',launch:'spacex',propulsion:'bellatrix',satmaker:'blue-canyon',components:'dhv-technology',ground_station:'ssc-irbene',university_space:'ucla',inspace_services:'sample',test_facility:'sample',mission_control:'sample',ground_services:'sample',payloads:'sample',site:'sutherland',recovery:'recovery-lz4'};
 assert.equal(Object.keys(cases).length,14);
 for(const [cat,id] of Object.entries(cases)) assert.ok(media.keyFor(cat,id),cat);
 const s=file('assets/js/media-gallery.js');
 assert.match(s,/ctx\.nav\.append\(tab\)/);
 assert.match(s,/activateGalleryTab\(\)/);
 assert.match(s,/renderDetails\(/);
 assert.match(s,/renderViewer\(/);
});

test('stage C Arianespace and ArianeGroup logo paths exist and white group logo has dark background',()=>{
 const base=['data/companies.json','data/companies_launch.json','data/country_profile_fast_v1.json'];
 for(const p of base){
   const j=json(p);const rows=Array.isArray(j)?j:j.companies;
   for(const id of ['arianespace','arianegroup']){
    const item=rows.find(v=>v.id===id);
    assert.ok(item,p+':'+id);
    assert.ok(item.logo && fs.existsSync(path.join(root,item.logo)),p+':'+id+' logo path');
    assert.equal(item.logo_bg, id==='arianegroup'?'dark':'light');
   }
 }
 assert.match(file('assets/img/logos/arianegroup-logo.svg'),/fill="white"/);
});

test('stage C statistics carry stored as-of and reproducible count source URLs without invented current dates',()=>{
 const rows=json('data/sites.json');
 const covered=rows.filter(v=>Array.isArray(v.stats_count_query_sources) && v.stats_count_query_sources.length);
 assert.ok(covered.length>=45,'source links present for site stats');
 for(const r of covered){
  assert.match(r.stats_asof||'',/^\d{4}-\d\d-\d\d$/);
  for(const q of r.stats_count_query_sources){
   for(const key of ['total_query_url','successful_query_url']) assert.match(q[key]||'',/^https:\/\/ll\.thespacedevs\.com\/2\.3\.0\/launches\/previous\//);
  }
 }
 const update=file('tools/seed_site_stats.py');
 assert.match(update,/stats_count_query_sources/);
 assert.match(update,/successful_query_url/);
 const app=file('assets/js/app.js');
 assert.match(app,/raspehr-stats-provenance/);
 assert.match(app,/stats\.as_of/);
 assert.match(app,/stats_asof/);
});

test('stage C data URLs updated in 2D and 3D without changing global world map layers and theme controls',()=>{
 const index=file('index.html');
 assert.match(index,/20261212-v259-company-logo/);
 const app=file('assets/js/app.js');
 assert.match(app,/country_profile_fast_v1\.json\?v=20261212-v259-country-logo/);
 assert.match(app,/v259-stats/);
 const globe=file('raspehr-3d/assets/js/entity-stage4-dossier.js');
 assert.match(globe,/country_profile_fast_v1\.json\?v=20261212-v259-country-logo/);
 assert.match(index,/id="rsnavDesktop"/);
 assert.match(index,/upcomingLaunchesBtn/);
 assert.match(index,/upcomingLandingsBtn/);
});

test('stage D country report remains country-only without map state transfer',()=>{
 const mod=require('../assets/js/raspehr-country-report-v258.js');
 const c={code:'fr',en:'France',fa:'فرانسه'};
 const url=mod.urlFor({origin:'https://example.org',pathname:'/',search:'?zoom=7&lat=12'},c);
 assert.equal(url,'https://example.org/?country=fr');
 assert.equal(mod.CATEGORIES.length,14);
 const dash=file('assets/js/raspehr-country-dashboard.js');
 assert.match(dash,/data-rcd-export-pdf/);
 assert.match(dash,/data-rcd-share/);
});
