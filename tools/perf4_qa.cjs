const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[2]||'.';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const app=read('assets/js/app.js'),css=read('assets/css/keyban-3d-unified.css'),political=read('raspehr-3d/assets/js/keyban-political-v6.js');
let count=0;function check(v,n){assert.ok(v,n);count++;console.log('PASS '+n)}
function el(tag){let children=[],events={};return {tag,children,checked:false,append(...x){children.push(...x)},prepend(x){children.unshift(x)},after(x){children.push(x)},setAttribute(){},addEventListener(k,f){events[k]=f},change(v){this.checked=v;events.change()},remove(){this.removed=true}}}
function fixture(saved={},options={}){
 let storage=new Map(Object.entries(saved)), requests=0, canvases=0,strokes=0, draws=0, pending, group, flagRequests=0;
 const settings=el('settings'),anchor=el('anchor');
 function createElement(tag){
   if(tag!=='canvas')return el(tag);
   canvases++;
   let ctx={clearRect(){},drawImage(){draws++},stroke(){strokes++},beginPath(){},moveTo(){},lineTo(){},closePath(){},save(){},restore(){},clip(){}};
   return {getContext:()=>ctx};
 }
 const doc={baseURI:'https://test.invalid/keyban/raspehr-3d/',documentElement:{lang:'fa'},getElementById:id=>id==='atlasSettings'?settings:id==='atlasLightingModes'?anchor:null,createElement};
 const window={THREE:{CanvasTexture:class{constructor(c){this.canvas=c}dispose(){this.disposed=true}},LinearFilter:1,RepeatWrapping:1,ClampToEdgeWrapping:2}};
 const engine={uniforms:{uPolitical:{value:null},uPoliticalOn:{value:0}},renderer:{capabilities:{maxTextureSize:2048}},perfPolicy:{mode:'economy',mobile:true}};
 const data={features:[{properties:{ISO:'ir'},geometry:{type:'Polygon',coordinates:[[[50,30],[51,30],[51,31],[50,30]]]}}]};
 const fetch=()=>{requests++;return new Promise(resolve=>{pending=()=>resolve({ok:true,json:async()=>data});if(!options.defer)pending()})};
 class Img{set src(v){flagRequests++;queueMicrotask(()=>this.onload?.())}}
 vm.runInNewContext(political,{window,document:doc,URL,Image:Img,fetch,setTimeout,clearTimeout,console,MutationObserver:class{observe(){}disconnect(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
 const layer=window.KeybanPoliticalLayer.mount(engine);group=anchor.children[0];
 return {layer,storage,engine,group,b:group.children[2].children[0].children[0],f:group.children[2].children[1].children[0],stats:()=>({requests,canvases,strokes,draws,flagRequests}),resolve:()=>pending?.()};
}
const wait=()=>new Promise(r=>setImmediate(r));
const key='keyban:3d:political:v2',old='keyban:3d:political:v1';
(async()=>{
 let q=fixture();await wait();
 check(!q.b.checked&&!q.f.checked&&q.engine.uniforms.uPoliticalOn.value===0,'Fresh globe: both political layers OFF');
 check(q.stats().requests===0&&q.stats().canvases===0&&!q.storage.has(key),'No automatic country fetch, texture allocation, or preference write');
 q.b.change(true);await wait();
 check(q.b.checked&&q.engine.uniforms.uPoliticalOn.value===1&&q.stats().strokes===2,'Enable borders renders outline texture');
 check(JSON.parse(q.storage.get(key)).border===true,'Explicit choice persists');
 q.b.change(false);await wait();
 check(q.engine.uniforms.uPoliticalOn.value===0,'Disable borders hides shader overlay immediately');
 q.b.change(true);await wait();
 check(q.stats().requests===1&&q.stats().strokes===2,'Re-enable uses cached geometry and outlines');
 q.layer.dispose();check(q.engine.uniforms.uPoliticalOn.value===0&&q.group.removed,'Dispose removes political overlay');
 q=fixture({[old]:JSON.stringify({border:true,flags:false})});await wait();
 check(!q.b.checked&&!q.f.checked&&q.stats().requests===0,'Legacy auto-written true does not restore unwanted borders');
 q=fixture({[key]:JSON.stringify({border:true,flags:false})});await wait();
 check(q.b.checked&&q.engine.uniforms.uPoliticalOn.value===1,'Explicit v2 preference restored on next visit');
 q=fixture();q.f.change(true);await wait();await wait();
 check(!q.b.checked&&q.f.checked&&q.stats().strokes===0&&q.stats().flagRequests===1,'Flags independent: no forced borders');
 q.b.change(true);await wait();q.b.change(false);await wait();
 check(q.f.checked&&!q.b.checked&&q.engine.uniforms.uPoliticalOn.value===1,'Turning off borders does not disable flags');
 q.f.change(false);await wait();check(q.engine.uniforms.uPoliticalOn.value===0,'All overlays off after clearing both');
 q=fixture({[old]:JSON.stringify({border:true,flags:true})});await wait();await wait();
 check(q.f.checked&&!q.b.checked,'Previously chosen flags retained, borders reset');
 q=fixture({}, {defer:true});q.b.change(true);q.b.change(false);q.resolve();await wait();
 check(q.engine.uniforms.uPoliticalOn.value===0&&q.stats().strokes===0,'Rapid off while geometry loading cannot resurrect boundaries');
 q=fixture({}, {defer:true});q.b.change(true);q.layer.dispose();q.resolve();await wait();
 check(q.engine.uniforms.uPoliticalOn.value===0&&q.stats().strokes===0,'Unmount during load never publishes stale texture');
 const a=app.indexOf('  function mobileControlInset('),b=app.indexOf('  function createMap(',a);
 const text=app.slice(a,b);
 const {mobileControlInset}=vm.runInNewContext(text+';({mobileControlInset})');
 const rect=(l,t,r,b)=>({left:l,top:t,right:r,bottom:b,width:r-l,height:b-t});
 const m=rect(0,200,390,800);
 check(mobileControlInset(m,rect(0,730,390,800),12)===82,'70px overlay → 82px control clearance');
 check(mobileControlInset(rect(0,200,390,730),rect(0,730,390,800),12)===12,'Already-reserved bar space not counted twice');
 check(mobileControlInset(m,rect(0,710,390,800),12)===102,'90px bar/safe-area → 102px offset');
 check(mobileControlInset(m,rect(0,0,0,0),12)===0,'Hidden nav → no offset');
 check(mobileControlInset(m,rect(400,730,600,800),12)===0,'Non-overlapping horizontal region → no offset');
 // Execute the actual binding on simulated mobile, desktop and fullscreen.
 let mr=m,nr=rect(0,730,390,800),visible=true,frame,ro,nav={hidden:false,getBoundingClientRect:()=>nr},values={},classes=new Set(),handlers={};
 const container={getBoundingClientRect:()=>mr,classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)},style:{setProperty:(k,v)=>values[k]=v,removeProperty:k=>delete values[k]}};
 const doc={getElementById:()=>nav,addEventListener:(k,v)=>handlers[k]=v,fullscreenElement:null};
 const win={ResizeObserver:true,MutationObserver:true,visualViewport:{addEventListener(){}},addEventListener:(k,v)=>handlers[k]=v};
 vm.runInNewContext(text+';bindMobileMapControlInset();',{map:{getContainer:()=>container},document:doc,window:win,getComputedStyle:()=>({display:visible?'flex':'none',visibility:'visible'}),ResizeObserver:class{constructor(cb){ro=cb}observe(){}},MutationObserver:class{observe(){}},requestAnimationFrame:cb=>{frame=cb;return 1}});
 check(values['--keyban-control-bottom']==='82px'&&classes.has('keyban-mobile-nav-visible'),'Binding applies computed offset');
 frame();nr=rect(0,710,390,800);ro();frame();check(values['--keyban-control-bottom']==='102px','ResizeObserver adjusts expanded bottom bar');
 doc.fullscreenElement={contains:()=>false};handlers.fullscreenchange();frame();check(!classes.size&&!values['--keyban-control-bottom'],'Fullscreen ignores outside navigation');
 doc.fullscreenElement=null;visible=false;handlers.resize();frame();check(!classes.size,'Desktop hidden bar keeps native control placement');
 check(!app.includes('keyban-world-underlay-fill')&&!app.includes('keyban-world-underlay-line'),'Foreign opaque geometry removed from native online basemap');
 check(app.includes('COUNTRY_HIT_LAYER')&&app.includes('"fill-opacity": 0.001')&&app.includes('function offlineStyle('),'Country interaction and full offline fallback retained');
 check(app.includes('dark-matter-gl-style')&&app.includes('jawg_sunny.json'),'Providers distinct');
 const bgStart=app.indexOf('  function nativeBasemapBackground('),bgEnd=app.indexOf('  function syncMapContainerBackground(',bgStart);
 const nativeBg=vm.runInNewContext(app.slice(bgStart,bgEnd)+';nativeBasemapBackground');
 check(nativeBg({layers:[{type:'background',paint:{'background-color':'#111'}}]})==='#111','Canvas fallback matches actual provider background');
 check(nativeBg({layers:[{type:'background',paint:{'background-color':['interpolate']}}]})==='','Dynamic provider expressions not guessed');
 check(nativeBg({layers:[{type:'background',paint:{'background-color':'#111','background-opacity':0}}]})==='','Transparent layer not used for opaque fallback');
 const lum=h=>h.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 for(const fg of ['14243d','4f6077','725709','006676'])for(const bg of ['ffffff','f4f7fc','e2f2f4']) check((lum(bg)+.05)/(lum(fg)+.05)>=4.5,'Light palette '+fg+' / '+bg+' meets 4.5:1');
 check(css.includes('.keyban-political-controls')&&css.includes('.atlas-lighting-options label')&&css.includes('#mobileSheetHint')&&css.includes('#mobileSheetHandle'),'Exact screenshot surface selectors included');
 console.log('TOTAL '+count+' PASS (functional fixtures + palette math; not screenshots or browser tests)');
})().catch(e=>{console.error(e);process.exit(1)});
