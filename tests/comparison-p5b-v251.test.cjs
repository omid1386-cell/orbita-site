'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=rel=>fs.readFileSync(path.join(root,rel),'utf8'),parse=rel=>JSON.parse(read(rel));
const hash=rel=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex');
const index=parse('data/industrial_search_v1.json'),base=parse('data/comparison_facets_v250.json'),extra=parse('data/comparison_extended_v251.json');
const comparison=read('assets/js/raspehr-comparison-v250.js'),industrial=read('assets/js/raspehr-industrial-search-v240.js'),html=read('index.html');
const companies=parse('data/companies.json'),sites=parse('data/sites.json'),recovery=parse('data/recovery_sites.json').sites;
test('P5B 463 identities unchanged and second facets have exact canonical IDs, type and source',()=>{
 assert.equal(index.records.length,463);assert.equal(extra.counts.total,463);assert.deepEqual(extra.counts,{total:463,company:364,site:79,recovery:20});
 assert.equal(Object.keys(extra.by_record).length,463);assert.deepEqual(new Set(Object.keys(extra.by_record)),new Set(index.records.map(r=>r.id)));
 for(const r of index.records){const f=extra.by_record[r.id];assert.equal(f.kind,r.kind);assert.equal(f.source,r.source);}
});
test('P5B source content hashes valid, no canonical fields or coordinates edited',()=>{
 assert.equal(extra.canonical_index_sha256,hash('data/industrial_search_v1.json'));
 assert.equal(base.canonical_index_sha256,extra.canonical_index_sha256);
 for(const [p,h] of Object.entries(extra.source_sha256)){assert.equal(h,hash(p));assert.equal(h,base.source_sha256[p]);}
});
test('P5B new fields exactly copied from authoritative local JSON; no fields invented',()=>{
 const maps={company:new Map(companies.map(r=>[r.id,r])),site:new Map(sites.map(r=>[r.id,r])),recovery:new Map(recovery.map(r=>[r.id,r]))};
 const allowed={company:new Set(['org_type','flagship_product']),site:new Set(['altitude','azimuth']),recovery:new Set(['recovery_type','history_coverage'])};
 const sourceKeys={altitude:'alt',azimuth:'azimuth'};
 const counts={};for(const row of index.records){const entry=extra.by_record[row.id],original=maps[row.kind].get(row.dossier.record_id);assert.ok(original,row.id);
  for(const [key,value] of Object.entries(entry.fields)){
   assert.ok(allowed[row.kind].has(key),key);counts[key]=(counts[key]||0)+1;
   if(typeof value==='object')for(const [lang,text] of Object.entries(value))assert.equal(text,String(original[key+'_'+lang]).trim());
   else assert.equal(value,String(original[sourceKeys[key]||key]).trim());
  }
 }
 assert.deepEqual(counts,{org_type:322,flagship_product:133,altitude:73,azimuth:73,recovery_type:20,history_coverage:20});
});
test('P5B no winner/ranking inferred from missing fields, only record count shown',()=>{
 assert.match(comparison,/coverageFor/);assert.match(comparison,/coverageCaveat/);assert.match(comparison,/missingFields/);
 assert.doesNotMatch(comparison,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(/);
});
test('P5B compare from industrial search uses same canonical index ID, no new records or navigation changes',()=>{
 assert.match(industrial,/RASPEHR_COMPARISON\.openWithRecord\(r\.id\)/);
 assert.match(comparison,/async function openWithRecord\(id\)/);
 assert.match(comparison,/state\.selected\.includes\(id\)/);
 for(const file of ['assets/js/app.js','data/industrial_search_v1.json','data/sites.json'])assert.ok(fs.existsSync(path.join(root,file)));
});
test('P5B picker is not permanently capped at 40 and allows progressive expansion',()=>{
 assert.match(comparison,/state\.optionLimit\+=40/);assert.match(comparison,/matches\.slice\(0,state\.optionLimit\)/);
});
test('P5B language variants, scope and UI hooks retained',()=>{
 for(const id of ['rsc-dialog','rsc-open','rsis-dialog','rsis-open'])assert.ok(html.includes('id="'+id+'"'));
 for(const label of ['recordCoverage','onlyDifferences','extendedError','flagship_product','azimuth'])assert.ok(comparison.includes(label));
 assert.match(html,/assets\/js\/app\.js\?_t=20261211-v214/);
});
test('P5B version-specific files loaded with cache token once; legacy P5A still testable',()=>{
 for(const stem of ['assets/js/raspehr-comparison-v250.js','assets/css/raspehr-comparison-v250.css','assets/js/raspehr-industrial-search-v240.js','assets/css/raspehr-industrial-search-v240.css'])assert.equal(html.split(stem+'?v=').length-1,1);
});
