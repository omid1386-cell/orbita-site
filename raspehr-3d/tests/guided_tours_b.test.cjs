'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const js=fs.readFileSync(path.resolve(__dirname,'../assets/js/guided-tours-b-v170.js'),'utf8');
const w={};vm.runInNewContext(js,{window:w,console});
const api=w.RaspehrGuidedTours;
const record=(kind,id,country,cat,lat,lon)=>({key:kind+':'+id,id,fa:id,en:id,kind,country,categories:[cat],category:cat,lat,lon});
const sample={markers:[
 record('site','Kennedy Space Center','United States','site',28.6,-80.6),
 record('site','Baikonur Cosmodrome','Kazakhstan','site',46.0,63.3),
 record('site','Guiana Space Centre','France','site',5.2,-52.7),
 record('site','Imam Khomeini Space Center','Iran','site',35.1,53.6),
 record('site','Invalid Coordinate','China','site',999,8),
 record('company','Iran Agency','Iran','agency',35.8,51.4),
 record('company','Iran Research','Iran','university_space',35.9,51.5),
 record('company','SpaceX','United States','launch',33.9,-118),
 record('company','Arianespace','France','launch',48.9,2.2),
 record('company','Rocket Lab','New Zealand','launch',-36.8,174)
]};
test('three paths use only canonical records and valid coordinates',()=>{
 assert.equal(Array.from(api.tourIds,x=>x.id).join(','),'sites,iran,launch');
 for(const id of ['sites','iran','launch']){
   const result=api.chooseTourStops(sample,id);
   assert.ok(result.length>=2);
   assert.ok(result.every(x=>sample.markers.includes(x) && Number.isFinite(x.lat)&&Math.abs(x.lat)<=90 && Number.isFinite(x.lon)&&Math.abs(x.lon)<=180));
   assert.equal(new Set(result.map(x=>x.key)).size,result.length);
 }
});
test('site tour curates name matches and does not use invalid source coordinates',()=>{
 const sites=api.chooseTourStops(sample,'sites');
 assert.ok(sites[0].fa.includes('Kennedy'));
 assert.equal(sites.some(x=>x.id==='Invalid Coordinate'),false);
 assert.equal(sites.length,4);
});
test('iran tour includes only Iran records across multiple categories',()=>{
 const iran=api.chooseTourStops(sample,'iran');
 assert.ok(iran.every(x=>x.country==='Iran'));
 assert.ok(iran.some(x=>x.categories.includes('agency')));
 assert.ok(iran.some(x=>x.categories.includes('site')));
});
test('launch tour includes only company entries categorized launch',()=>{
 const launch=api.chooseTourStops(sample,'launch');
 assert.ok(launch.every(x=>x.kind==='company'&&x.categories.includes('launch')));
 assert.ok(launch.every(x=>x.country!=='Iran'));
});
test('empty/insufficient data yields disabled tour, never fictitious stops',()=>{
 assert.equal(api.chooseTourStops({markers:[]},'sites').length,0);
 assert.equal(api.chooseTourStops({markers:[sample.markers[0]]},'sites').length,1);
 assert.equal(api.chooseTourStops(null,'launch').length,0);
});
test('location notes differentiate registered and approximate location without inventing precision',()=>{
 const p={...sample.markers[0],precision:'approximate_reference'};
 assert.equal(api.makeNote(p).precision,'مختصات با دقت تقریبی');
});
