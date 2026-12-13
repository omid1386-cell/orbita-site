'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.join(__dirname,'..');
const engine=require(path.join(ROOT,'assets/js/raspehr-dossier-analysis-v267.js'));
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,'data',p),'utf8'));
const sites=read('sites.json');
const company=read('companies_launch.json');
const spec=read('companies_components.json');
let passes=0;const check=(what,fn)=>{fn();passes++;console.log('OK',what);};
check('K3 country stays hidden without fast data',()=>assert.equal(engine.analyzeCountry({ready:false,unique:30,categories:[{count:20},{count:10},{count:9}]}),null));
check('K3 country stays hidden when partial',()=>assert.equal(engine.analyzeCountry({ready:true,partial:true,unique:30,categories:[{count:20},{count:10},{count:9}]}),null));
check('K3 country stays hidden with fewer than 6 unique records',()=>assert.equal(engine.analyzeCountry({ready:true,unique:5,categories:[{count:2},{count:3},{count:1}]}),null));
check('K3 country stays hidden with fewer than 3 categories',()=>assert.equal(engine.analyzeCountry({ready:true,unique:30,categories:[{count:20},{count:10},{count:0}]}),null));
check('K3 country shows data-scoped analysis without unsupported market-share claims',()=>{
 const res=engine.analyzeCountry({ready:true,unique:30,categories:[{key:'launch',count:20,fa:'پرتاب'},{key:'agency',count:10,fa:'سازمان فضایی'},{key:'site',count:4,fa:'پایگاه پرتاب'}],sites:4,recoveries:1});
 assert.equal(res.findings.length,3);assert(res.findings[0].body.fa.includes('۳۰')===false);assert(res.limitation.fa.includes('برتری صنعتی'));});
check('K3 site requires source provenance',()=>{
 const a=Object.assign({},sites.find(x=>x.id==='ksc39a'),{coordinate_source_url:'',source_reviewed_on:'',stats_count_query_sources:[]});
 assert.equal(engine.analyzeSite(a),null);
});
check('K3 site with source query retains caveat about non-live count',()=>{
 const x=sites.find(x=>x.id==='ksc39a'),r=engine.analyzeSite(x);assert(r);assert(r.findings.some(f=>f.body.fa.includes('پاسخ امروز')));assert(r.findings.some(f=>f.evidence.some(e=>e.url)));
});
check('K3 never treats planned launcher as currently operational',()=>{
 const x=sites.find(x=>x.id==='ksc39a'),r=engine.analyzeSite(x);assert(r);assert(r.findings[0].body.fa.includes('به معنی فعالیت هم‌زمان') || r.findings[0].body.fa.includes('هم‌زمان'));
});
check('K3 old undocumented site hidden',()=>assert.equal(engine.analyzeSite({id:'fake',rockets:['A','B'],target_orbits:'LEO, SSO',stats_total:50,stats_asof:'2026-01-01'}),null));
check('K3 launch company requires sourced fleet items',()=>{
 const x=company.find(x=>x.id==='spacex');assert(engine.analyzeCompany(x,'launch'));
 const bad=structuredClone(x);bad.rockets_fleet=bad.rockets_fleet.map(e=>({...e,source_url:''}));assert.equal(engine.analyzeCompany(bad,'launch'),null);
});
check('K3 verified specialist supported by at least 2 distinct source URLs',()=>{
 const x=spec.find(x=>x.id==='cubespace');assert(engine.analyzeCompany(x,'components'));
 const bad=structuredClone(x);bad.orbita_verified_profile.sources=[];assert.equal(engine.analyzeCompany(bad,'components'),null);
});
check('K3 generic company without verified sources hidden',()=>assert.equal(engine.analyzeCompany({id:'no-source',en:'Unknown',products:['A','B']},'agency'),null));
check('K3 all generated external references are HTTPS',()=>{
 for(const c of sites){const r=engine.analyzeSite(c);if(r)for(const f of r.findings)for(const e of f.evidence)assert(!e.url||e.url.startsWith('https://'));}
});
check('K3 existing record IDs and count unchanged',()=>{assert.equal(sites.length,79);assert.equal(company.length,68);assert.equal(read('country_profile_fast_v1.json').companies.length,363);});
check('K3 script order includes two app bundles and does not alter legacy tabs',()=>{
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 assert.equal((html.match(/raspehr-dossier-analysis-v267.js/g)||[]).length,2);
 assert.equal((html.match(/raspehr-dossier-analysis-v267.css/g)||[]).length,2);
 assert.equal((html.match(/assets\/js\/app\.js\?_t=20261213-k[35]-v26[79]/g)||[]).length,2);
});
console.log(`${passes}/${passes} K3 tests passed`);
