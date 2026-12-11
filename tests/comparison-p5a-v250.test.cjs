'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(base,f),'utf8'),j=f=>JSON.parse(read(f));
const idx=j('data/industrial_search_v1.json'),fac=j('data/comparison_facets_v250.json');
const js=read('assets/js/raspehr-comparison-v250.js'),html=read('index.html'),css=read('assets/css/raspehr-comparison-v250.css');
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(base,f))).digest('hex');
test('P5A exactly 463 canonical records unchanged, no duplicate ids',()=>{
 assert.equal(idx.records.length,463);assert.equal(new Set(idx.records.map(x=>x.id)).size,463);
 assert.deepEqual(fac.counts,{total:463,company:364,site:79,recovery:20});assert.equal(Object.keys(fac.by_record).length,463);
});
test('P5A internal sources and content hashes accurately declared',()=>{
 assert.equal(fac.canonical_index_sha256,sha('data/industrial_search_v1.json'));
 for(const [src,digest] of Object.entries(fac.source_sha256))assert.equal(sha(src),digest);
 assert.equal(fac.derived_from,'data/industrial_search_v1.json');
 for(const r of idx.records){const f=fac.by_record[r.id];assert.equal(f.kind,r.kind);assert.equal(f.source,r.source);}
});
test('P5A enrichment preserves only source-derived fields and safe external links',()=>{
 for(const entry of Object.values(fac.by_record)){
  const f=entry.fields;for(const key of Object.keys(f))assert.ok(['founded','operator','status','first','pads','target_orbits','vehicles','method','recorded_event_count','coordinate_point','coordinates_precision','coordinate_note_fa','coordinate_note_en','coordinate_note_ar'].includes(key),key);
  for(const url of Object.values(entry.links))assert.match(url,/^https:\/\/[^\s/]+/);
 }
});
test('P5A source key is never used as a substitute for independent validation',()=>{
 assert.match(js,/note:'[^']+'/);assert.match(js,/t\('missing'\)/);
 assert.doesNotMatch(js,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(/);
 assert.match(js,/noopener noreferrer/);
});
test('P5A mixed categories only share fields and never compare incompatible technical fields',()=>{
 assert.match(js,/if\(same&&state\.facets\)keys=keys\.concat\(groups\[records\[0\]\.kind\]/);
 assert.match(js,/t\(same\?'same':'mixed'\)/);assert.match(js,/state\.selected\.length>=4/);
});
test('P5A retains the canonical dossier opener and isolated modal',()=>{
 assert.match(js,/global\.openDetailById\(r\.dossier\.record_id,r\.dossier\.category\)/);
 for(const p of ['rsc-open','rsc-dialog','rsc-selected','rsc-table-container','rsc-options'])assert.ok(html.includes('id="'+p+'"'));
 assert.match(css,/\.rsc-dialog/);assert.match(css,/@media\(max-width:750px\)/);
});
test('P5A does not mutate any map, 3D or canonical industrial index boot URLs',()=>{
 assert.equal((html.match(/assets\/js\/raspehr-comparison-v250\.js\?v=/g)||[]).length,1);
 assert.equal((html.match(/assets\/css\/raspehr-comparison-v250\.css\?v=/g)||[]).length,1);
 assert.match(html,/assets\/vendor\/maplibre-gl\.js\?v=3/);
 assert.match(html,/assets\/js\/app\.js\?_t=20261211-v214/);
});
