'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const index=json('data/industrial_search_v1.json'),products=json('data/industrial_search_products_v1.json'),relations=json('data/industrial_search_relationships_v1.json');
const js=read('assets/js/raspehr-industrial-search-v240.js'),html=read('index.html'),css=read('assets/css/raspehr-industrial-search-v240.css');
test('P4D canonical records remain 463, with no inferred additions',()=>{
 assert.equal(index.records.length,463);assert.equal(index.counts.company_unique,364);assert.equal(index.counts.launch_site,79);assert.equal(index.counts.recovery,20);
 assert.equal(new Set(index.records.map(x=>x.id)).size,463);
});
test('P4D product and relation supplements still match source SHA256',()=>{
 const sha=p=>crypto.createHash('sha256').update(Buffer.from(read(p))).digest('hex');
 assert.equal(products.source_sha256,sha('data/industrial_search_v1.json'));
 assert.equal(relations.search_index_sha256,sha('data/industrial_search_v1.json'));
 assert.equal(relations.source_sha256,sha('data/verified_relations.json'));
 assert.equal(relations.counts.source_graph_edges,226);
});
test('P4D cache is keyed by both language and relation object identity',()=>{
 assert.match(js,/const searchCache=new WeakMap\(\)/);assert.match(js,/cached\.language===language&&cached\.relations===relRef/);
 assert.match(js,/scoreDetail\(r,state\.query,state\.tech,queryPlan\)/);
});
test('P4D explicit products and source relation distinction preserved',()=>{
 assert.match(js,/listedProductMatch/);assert.match(js,/catalogue_record/);assert.match(js,/external_source/);
 assert.match(js,/const canonicalPairs=new Set\(\)/);
 assert.match(js,/stale\/mismatched product index/);
});
test('P4D rejects stale relations without claiming to have verified contracts',()=>{
 assert.match(js,/stale relation links/);assert.match(js,/relation index references unknown record/);
 assert.match(js,/invalid relation URL/);
});
test('P4D main-index loading errors show reachable retry',()=>{
 assert.match(js,/\$\('rsis-retry'\)\.hidden=false;\}\s*finally/);
 assert.match(js,/async function openRetry\(\)/);
 assert.match(js,/state\.productError=false;state\.relationError=false/);
});
test('P4D focus restored to re-rendered selected result',()=>{
 assert.match(js,/selected\?\.focus\(\{preventScroll:true\}\)/);
 assert.match(js,/setAttribute\('aria-pressed'/);
 assert.match(css,/#rsis-retry:focus-visible/);
});
test('P4D keeps HTML safe by never inserting user-supplied HTML',()=>{
 assert.doesNotMatch(js,/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(/);
 assert.match(js,/\.textContent\s*=/);assert.match(js,/noopener noreferrer/);
});
test('P4D assets cache busting updated without changing map boot versions',()=>{
 assert.equal((html.match(/20261211-p4b-v241-p4c-v242-p4d-v243/g)||[]).length,2);
 assert.match(html,/assets\/vendor\/maplibre-gl\.js/);
 assert.match(html,/assets\/js\/app\.js/);
});
test('P4D all existing product links remain source-derived',()=>{
 assert.equal(products.counts.records_with_product_list,258);
 assert.equal(products.counts.explicit_product_links,825);
 assert.equal(products.counts.distinct_product_names,765);
 assert.equal(index.records.filter(x=>x.products.length).length,258);
});
