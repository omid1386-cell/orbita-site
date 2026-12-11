'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p)),data=p=>JSON.parse(read(p));
const source=data('data/industrial_search_v1.json'),product=data('data/industrial_search_products_v1.json');
const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex');
const byId=new Map(source.records.map(r=>[r.id,r]));
const js=read('assets/js/raspehr-industrial-search-v240.js').toString('utf8'),html=read('index.html').toString('utf8'),css=read('assets/css/raspehr-industrial-search-v240.css').toString('utf8');
test('P4C facet index references unmodified canonical 463-record search',()=>{
 assert.equal(source.records.length,463);assert.equal(product.source_sha256,hash(product.source_file));assert.equal(product.counts.total_unique_records,463);assert.equal(product.schema_version,1);
});
test('P4C every facet has a real explicit product field on every linked dossier',()=>{
 const ids=new Set(),links=new Set();
 for(const p of product.entries){assert.ok(p.folded);assert.ok(!ids.has(p.folded));ids.add(p.folded);assert.ok(p.record_ids.length);
  for(const id of p.record_ids){assert.ok(byId.has(id));assert.ok(byId.get(id).products.some(s=>s===p.name||s.toLowerCase().replace(/[-_\/.,;:()\[\]{}]+/g,' ').replace(/\s+/g,' ').trim()===p.folded));
   const key=id+'|'+p.folded;assert.ok(!links.has(key));links.add(key);}
 }
 assert.equal(links.size,product.counts.explicit_product_links);
 assert.equal(ids.size,product.counts.distinct_product_names);
});
test('P4C product counts are source-derived, no false uniqueness',()=>{
 assert.equal(product.counts.records_with_product_list,source.records.filter(r=>r.products.length).length);
 assert.equal(product.counts.explicit_product_links,825);
 assert.equal(product.counts.distinct_product_names,765);
});
test('P4C all 3 supported languages and accessible product mode controls',()=>{
 for(const id of ['rsis-tech-mode','rsis-tech-mode-label','rsis-product-suggest','rsis-product-status']) assert.ok(html.includes(`id="${id}"`));
 for(const tag of ['productModeListed','productModeBroad','productSourceNotice','productSuggestions','productIndexUnavailable']) assert.ok(js.split(tag).length>=4,tag);
 assert.match(html,/20261211-p4b-v241-p4c-v242/);
});
test('P4C explicit-only product search does not silently fall back to descriptions or graph',()=>{
 assert.match(js,/state\.techMode==='listed'/);assert.match(js,/if\(!explicit\.length\)return null/);assert.match(js,/listedProductMatch/);
 assert.match(js,/matchProductExplicit/);
});
test('P4C product hints safely use textContent and limit UI results',()=>{
 assert.match(js,/available\.slice\(0,10\)/);assert.match(js,/el\('button','rsis-product-chip'/);assert.match(js,/b\.setAttribute\('aria-label'/);assert.doesNotMatch(js,/\.innerHTML\s*=/);
});
test('P4C retains existing document-provenance and graceful fallback',()=>{
 assert.match(js,/catalogue_record/);assert.match(js,/external_source/);assert.match(js,/productError=true/);assert.match(js,/await Promise\.all\(\[loadRelations\(\),loadProducts\(\)\]\)/);
});
test('P4C no mutation to original site counts, mission or infrastructure data',()=>{
 assert.equal(data('data/sites.json').length,79);
 assert.equal(data('data/infrastructure_bank_v1.json').records.length,137);
 assert.equal(data('data/verified_relations.json').edges.length,226);
 assert.ok(css.includes('rsis-product-chip'));
});
