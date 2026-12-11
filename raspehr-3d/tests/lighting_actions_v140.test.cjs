'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const globe=fs.readFileSync(path.join(base,'assets/js/globe-engine.js'),'utf8');
const prototype=fs.readFileSync(path.join(base,'assets/js/prototype.js'),'utf8');
const journey=fs.readFileSync(path.join(base,'assets/js/place-journey-v4.js'),'utf8');
const styles=fs.readFileSync(path.join(base,'assets/css/atlas-refinements-v140.css'),'utf8');
function stubGlobe(){
 class Vector3 {
  constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
  copy(v){return this.set(v.x,v.y,v.z);}
  normalize(){const n=Math.hypot(this.x,this.y,this.z)||1;return this.set(this.x/n,this.y/n,this.z/n);}
 }
 const window={THREE:{Vector3}};
 vm.runInNewContext(globe,{window,performance:{now:()=>500},Date,Math,console}, {filename:'globe-engine.js'});
 const engine=Object.create(window.RaspehrGlobe.GlobeEngine.prototype);
 engine.options={lightMode:'balanced',lighting:true};
 engine.uniforms={uLightMode:{value:1},uSun:{value:new Vector3()}};
 return engine;
}
test('4 explicit selector modes; balanced starts selected',()=>{
 const radios=[...html.matchAll(/name="earthLightingMode"\s+value="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(radios,['balanced','day','night','realtime']);
 assert.match(html,/name="earthLightingMode" value="balanced" checked/);
 assert.match(html,/id="atlasLightModeStatus" role="status"/);
});
test('balanced mode places sunlight perpendicular to camera in world +X',()=>{
 const e=stubGlobe();
 assert.equal(e.applyLightingMode('balanced'),'balanced');
 assert.equal(e.uniforms.uLightMode.value,1);
 assert.deepEqual([e.uniforms.uSun.value.x,e.uniforms.uSun.value.y,e.uniforms.uSun.value.z],[1,0,0]);
});
test('day and night select distinct shader values, without changes to clouds or stars',()=>{
 const e=stubGlobe();
 e.options.clouds=false;e.options.stars=true;e.options.terrain=true;
 e.setOption('lightMode','day');assert.equal(e.uniforms.uLightMode.value,0);
 e.setOption('lightMode','night');assert.equal(e.uniforms.uLightMode.value,2);
 assert.equal(e.options.clouds,false);assert.equal(e.options.stars,true);assert.equal(e.options.terrain,true);
});
test('realtime mode reuses solar calculations and invalid mode safely returns balanced',()=>{
 const e=stubGlobe();
 e.setOption('lightMode','realtime');assert.equal(e.uniforms.uLightMode.value,3);
 assert.ok(Number.isFinite(e.uniforms.uSun.value.x));
 assert.ok(e.sunCoordinates.lat>=-24&&e.sunCoordinates.lat<=24);
 assert.equal(e.lastSunUpdate,500);
 e.applyLightingMode('invalid');assert.equal(e.options.lightMode,'balanced');
});
test('sun updates in animation are guarded by realtime mode',()=>{
 assert.match(globe,/this\.options\.lightMode === 'realtime' && now - this\.lastSunUpdate > 15000/);
});
test('single and multilevel Earth shaders both implement day, night and balanced uniforms',()=>{
 assert.equal((globe.match(/uniform float uLightMode; uniform float uReliefStrength;/g)||[]).length,2);
 assert.equal((globe.match(/if\(uLightMode < 0\.5\) color=day;/g)||[]).length,2);
 assert.equal((globe.match(/color=night\*0\.94\+day\*0\.02;/g)||[]).length,2);
 assert.match(globe,/uLightMode:this\.uniforms\.uLightMode/);
 assert.match(globe,/this\.cloudMaterial/);
});
test('user choice persists locally and guarded storage errors do not break the app',()=>{
 assert.match(prototype,/localStorage\.getItem\(lightModeKey\)/);
 assert.match(prototype,/localStorage\.setItem\(lightModeKey,valid\)/);
 assert.match(prototype,/catch\(_\).*storage may be disabled/);
 assert.match(prototype,/selectLightMode\(savedLightMode,false\)/);
});
test('primary dossier and focus actions appear before geography and nearby locations',()=>{
 const segment=html.slice(html.indexOf('<aside id="selectedLocationCard"'),html.indexOf('</aside>'));
 assert.ok(segment.indexOf('id="selectedLocationProfile"')>0);
 assert.ok(segment.indexOf('id="selectedLocationFocus"')>0);
 assert.ok(segment.indexOf('id="selectedLocationProfile"')<segment.indexOf('id="selectedLocationCategory"'));
 assert.ok(segment.indexOf('id="selectedLocationFocus"')<segment.indexOf('id="atlasNearbyLocations"'));
 assert.ok(segment.indexOf('id="atlasNearbyLocations"')>segment.indexOf('id="selectedLocationCoordinates"'));
});
test('nearby locations are a separate collapsed disclosure with existing dynamic IDs',()=>{
 assert.match(html,/<details id="atlasNearbyLocations"[^>]*hidden/);
 for(const id of ['atlasNearbyHeading','atlasNearbyCount','atlasNearbyHint','atlasNearbyList']) assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(journey,/if\(section\.tagName === 'DETAILS'\)section\.open=false;/);
 assert.match(styles,/atlas-nearby-disclosure\[hidden\]/);
});
test('existing click handlers for dossier and focus remain wired',()=>{
 assert.match(prototype,/\$\('selectedLocationFocus'\)\.addEventListener\('click',focusSelectedPlace\)/);
 assert.match(prototype,/\$\('selectedLocationProfile'\)\.addEventListener\('click'/);
});
