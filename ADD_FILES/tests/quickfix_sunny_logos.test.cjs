"use strict";
const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"),vm=require("node:vm"), path=require("node:path");
const root=path.join(__dirname,"..");
const app=fs.readFileSync(path.join(root,"assets/js/app.js"),"utf8");
function snippet(start,end){ const i=app.indexOf(start),j=app.indexOf(end,i+start.length);assert.ok(i!==-1&&j>i);return app.slice(i,j); }
test("Sunny online style draws an offline country underlay without affecting dark",()=>{
  const src=snippet('  function withCountryInteractionSource(style) {','  function countryInteractionSourceId() {');
  const c={JSON,window:{ORBITA_V:'test'},COUNTRY_OVERLAY_SOURCE:'geo',MAP_STYLE:'sunny'};vm.createContext(c);vm.runInContext(src,c);
  const source={version:8,sources:{remote:{type:'vector'}},layers:[{id:'background',type:'background',paint:{'background-color':'#aaa'}},{id:'roads',type:'line',source:'remote'}]};
  const result=c.withCountryInteractionSource(source);const names=result.layers.map(x=>x.id);
  assert.deepEqual(Array.from(names),['background','orbita-sunny-local-land','orbita-sunny-local-borders','roads']);
  assert.equal(result.layers[1].source,'geo');assert.equal(result.layers[2].source,'geo');
  assert.equal(result.layers[0].paint['background-color'],'#dbe7f3');
  assert.equal(source.layers[0].paint['background-color'],'#aaa','Must not mutate cached online style');
  c.MAP_STYLE='dark';const dark=c.withCountryInteractionSource(source);
  assert.equal(dark.layers.length,2);assert.equal(dark.layers[0].paint['background-color'],'#aaa');
});
test("Nine missing logo paths restored as actual non-empty PNG assets",()=>{
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'LOGO_RECOVERY_MANIFEST.json'),'utf8'));
  assert.equal(manifest.length,9);
  for(const row of manifest){
    const b=fs.readFileSync(path.join(root,row.path));
    assert.ok(b.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),row.id);
  }
});
