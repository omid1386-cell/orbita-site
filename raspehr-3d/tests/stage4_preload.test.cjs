'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../assets/js/entity-stage4-dossier.js'),'utf8');
const listeners={};
const fetches=[];
const sent=[];
let clock=100;
function classes(){const values=new Set();return {add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x),_values:values};}
function element(id){return {id,hidden:id==='dossierOverlay',disabled:false,value:'',textContent:'',attributes:{},events:{},classList:classes(),isConnected:true,
 addEventListener(name,fn){this.events[name]=fn;},setAttribute(k,v){this.attributes[k]=String(v);},removeAttribute(k){delete this.attributes[k];},focus(){document.activeElement=this;},
 contentWindow:null,src:'',loading:'lazy',inert:false};}
const ids=['dossierOverlay','dossierFrame','dossierStatus','dossierClose','entityFullProfile','countryProfileBtn','entityCountry','entityClear','dossierHeading'];
const nodes=Object.fromEntries(ids.map(id=>[id,element(id)]));
nodes.dossierFrame.contentWindow={postMessage:(data,origin)=>sent.push({data,origin})};
const document={activeElement:{isConnected:true,focus(){}},body:{classList:classes()},getElementById:id=>nodes[id]||null};
const window={location:{origin:'https://raspehr.test'},navigator:{connection:{saveData:false,effectiveType:'4g'}},performance:{now:()=>++clock},
 addEventListener:(name,fn)=>{listeners[name]=fn;},setTimeout,clearTimeout,fetch:async(url)=>{
  fetches.push(String(url));
  if(String(url).includes('companies_agency.json'))return {ok:true,json:async()=>[{id:'nasa',cat:'agency',fa:'ناسا',en:'NASA'},{id:'noaa',cat:'agency',fa:'NOAA',en:'NOAA'}],arrayBuffer:async()=>new ArrayBuffer(0)};
  return {ok:true,json:async()=>({schema_version:1}),arrayBuffer:async()=>new ArrayBuffer(0)};
 }};
window.document=document;
vm.runInNewContext(source,{window,document,console,queueMicrotask,Set,Map,Date,Promise,Math});
const api=window.RaspehrStage4;
assert.ok(api,'Stage4 API exported');
const selection={kind:'company',id:'nasa',category:'agency',fa:'ناسا',en:'NASA'};
api.select(selection);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 await wait(520);
 assert.equal(nodes.dossierFrame.src,'../index.html?raspehr_profile_embedded=1','iframe should warm after a settled marker selection');
 assert.equal(nodes.dossierFrame.loading,'eager');
 assert.equal(nodes.dossierOverlay.hidden,false);
 assert.equal(nodes.dossierOverlay.classList.contains('stage4-dossier-prewarm'),true);
 assert.equal(nodes.dossierOverlay.attributes['aria-hidden'],'true');
 assert.ok(fetches.some(x=>x.includes('../data/companies_agency.json?v=20261128-stage1-data-v1')),'primary canonical record is prefetched');
 // The iframe announces ready before the user opens the profile.
 listeners.message({origin:'https://raspehr.test',source:nodes.dossierFrame.contentWindow,data:{channel:'RASPEHR_STAGE4',type:'ready'}});
 nodes.entityFullProfile.events.click();
 await wait(20);
 assert.equal(nodes.dossierOverlay.classList.contains('stage4-dossier-prewarm'),false,'prewarm mode must be removed on open');
 assert.equal(nodes.dossierOverlay.attributes['aria-hidden'],undefined);
 assert.equal(document.body.classList.contains('stage4-profile-open'),true);
 assert.equal(sent.length,1,'one open message should be sent');
 assert.equal(sent[0].data.kind,'company');
 assert.equal(sent[0].data.record.id,'nasa','canonical row is transferred instead of re-fetched by the iframe');
 assert.equal(sent[0].data.requestId,1);
 assert.ok(!fetches.some(x=>x.includes('catalog.v1.json')||x.includes('verified_relations.json')),'gallery and relation data remain single-fetch lazy resources inside the canonical iframe');
 listeners.message({origin:'https://raspehr.test',source:nodes.dossierFrame.contentWindow,data:{channel:'RASPEHR_STAGE4',type:'opened',requestId:1,title:'ناسا'}});
 assert.equal(api.getPerformance().lastOpenMs>=0,true);
 nodes.dossierClose.events.click();
 assert.equal(nodes.dossierOverlay.hidden,true,'close hides overlay but retains warm iframe');
 assert.equal(api.getPerformance().frameState,'ready');
 // A second record from the same category reuses the already-parsed category data.
 api.select({kind:'company',id:'noaa',category:'agency',fa:'NOAA',en:'NOAA'});
 nodes.entityFullProfile.events.click();await wait(20);
 assert.equal(sent.length,2);assert.equal(sent[1].data.record.id,'noaa');
 assert.equal(fetches.filter(x=>x.includes('companies_agency.json')).length,1,'same category JSON must be fetched and parsed only once per session');
 console.log('PASS Stage4 prewarm: settled-selection warm-up, off-screen inert iframe, canonical row transfer, per-category data cache, timing and close');
})().catch(error=>{console.error(error);process.exitCode=1;});
