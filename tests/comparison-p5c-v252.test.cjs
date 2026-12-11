'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const j=f=>JSON.parse(read(f));
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const index=j('data/industrial_search_v1.json'),fac=j('data/comparison_facets_v250.json'),ext=j('data/comparison_extended_v251.json');
const js=read('assets/js/raspehr-comparison-v250.js'),html=read('index.html'),css=read('assets/css/raspehr-comparison-v250.css');
test('P5C canonical 463 records preserved, all comparative facets aligned with unchanged input hashes',()=>{
 assert.equal(index.records.length,463);assert.equal(new Set(index.records.map(x=>x.id)).size,463);
 assert.equal(fac.canonical_index_sha256,sha('data/industrial_search_v1.json'));
 assert.equal(ext.canonical_index_sha256,sha('data/industrial_search_v1.json'));
 for(const [f,h] of Object.entries(fac.source_sha256))assert.equal(sha(f),h);
 for(const [f,h] of Object.entries(ext.source_sha256))assert.equal(sha(f),h);
});
test('P5C choices collapse accessible mobile-only, labels available in all three languages',()=>{
 assert.match(html,/id="rsc-picker-toggle"[^>]*aria-controls="rsc-options"[^>]*aria-expanded="true"/);
 for(const key of ['pickerCollapse','pickerExpand'])assert.equal((js.match(new RegExp(key+':','g'))||[]).length,3);
 assert.match(js,/setAttribute\('aria-expanded',String\(!state.pickerCollapsed\)\)/);
 assert.match(css,/@media\(max-width:750px\)/);assert.match(css,/\.rsc-picker-collapsed \.rsc-options\{display:none\}/);
});
test('P5C selection focus not discarded, load more retains scroll and keyboard interaction',()=>{
 assert.match(js,/const previousScroll=box.scrollTop,previousLeft=box.scrollLeft/);
 assert.match(js,/box\.scrollTop=previousScroll;box\.scrollLeft=previousLeft/);
 assert.match(js,/if\(focusWasPicker\)byId\('rsc-search'\)\.focus/);
 assert.match(js,/if\(focusWasChip\)/);
 assert.match(js,/const next=box\.querySelector\('\.rsc-more'\)/);
});
test('P5C no focus steal from opened dossier and no async repaint after dialog closure',()=>{
 assert.match(js,/state\.dossierNavigation=true;dialog\.close\(\)/);
 assert.match(js,/if\(!navigated\)state\.lastFocus/);
 assert.match(js,/epoch===state\.openEpoch&&dialog\.open/);
 assert.match(js,/state\.openEpoch\+\+/);
});
test('P5C mixed-type comparison remains common-only; unavailable data remains missing',()=>{
 assert.match(js,/if\(same&&state\.facets\)keys=keys\.concat\(groups\[records\[0\]\.kind\]/);
 assert.match(js,/v\|\|t\('missing'\)/);assert.match(js,/coverageCaveat/);
 assert.doesNotMatch(js,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(/);
});
test('P5C only comparison assets cache-busted, core map and industrial search URLs unchanged',()=>{
 for(const p of ['assets/js/raspehr-comparison-v250.js','assets/css/raspehr-comparison-v250.css'])assert.equal(html.split(p+'?v=20261211-p5c-v252').length-1,1);
 assert.match(html,/assets\/js\/app\.js\?_t=20261211-v214/);
 assert.match(html,/assets\/js\/raspehr-industrial-search-v240\.js\?v=20261211-p4b-v241-p4c-v242-p4d-v243-p5b-v251/);
});
test('P5C new isolated tests shipped, production sources present',()=>{
 for(const f of ['tests/test_comparison_p5c_browser.py','assets/js/app.js','data/sites.json','data/companies.json','data/recovery_sites.json','data/industrial_search_products_v1.json'])assert.ok(fs.existsSync(path.join(root,f)),f);
});
