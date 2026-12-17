const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[2]||'.', html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('keyban3dWarmCSS'));
function elem(){const a={},events={},classes=new Set();return {getAttribute:k=>a[k],setAttribute:(k,v)=>a[k]=v,addEventListener:(k,cb)=>events[k]=cb,emit:k=>events[k]?.(),classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)}}}
(async()=>{
 let count=0;function check(v,n){assert.ok(v,n);console.log('PASS '+n);count++;}
 const refs=new Map(),callbacks=new Map(),headLinks=[],attrs=elem(),overlay=elem(),frame=elem(),win=elem();
 attrs.setAttribute('data-theme','light');overlay.hidden=true;
 const document={baseURI:'https://example.test/keyban/',documentElement:attrs,head:{appendChild:l=>{headLinks.push(l);refs.set(l.id,l);}},getElementById:k=>({raspehrStage5Frame:frame,raspehr3dOverlay:overlay}[k]||refs.get(k)),createElement:()=>elem(),fonts:{load:()=>Promise.resolve([])}};
 let childLinks=[],fontResolve=[],childRoot=elem(),child={URL:'https://example.test/keyban/raspehr-3d/index.html',documentElement:childRoot,head:{appendChild:l=>childLinks.push(l)},getElementById:k=>childLinks.find(l=>l.id===k),querySelector:()=>null,createElement:()=>elem(),fonts:{load:()=>new Promise(r=>fontResolve.push(r))}};
 frame.contentDocument={URL:'about:blank',head:{},documentElement:elem()};
 const timers=new Map();let seq=0;
 vm.runInNewContext(script,{window:win,document,URL,location:{origin:'https://example.test'},navigator:{},MutationObserver:class{constructor(fn){this.fn=fn}observe(q){callbacks.set(q,this.fn)}},setInterval:fn=>{timers.set(++seq,fn);return seq},clearInterval:id=>timers.delete(id),setTimeout:fn=>{timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id),console});
 check(headLinks.length===0&&childLinks.length===0,'No 3D CSS or font warmup on initial 2D execution');
 overlay.hidden=false;frame.contentDocument=child;callbacks.get(overlay)();
 check(overlay.classList.contains('keyban-3d-preparing'),'Child remains visually gated before CSS');
 check(childLinks.length===1&&childLinks[0].href.includes('/keyban/assets/css/'),'Early CSS link under subdirectory');
 check(childRoot.getAttribute('data-keyban-theme')==='light','Child theme synchronized before paint');
 childLinks[0].emit('load');await Promise.resolve();await Promise.resolve();
 check(fontResolve.length===5&&overlay.classList.contains('keyban-3d-preparing'),'CSS loaded, still waiting for font faces');
 fontResolve.forEach(r=>r([{}]));for(let i=0;i<8;i++)await Promise.resolve();
 check(!overlay.classList.contains('keyban-3d-preparing'),'Reveal only after font promises resolve');
 attrs.setAttribute('data-theme','navy');callbacks.get(attrs)();
 check(childRoot.getAttribute('data-keyban-theme')==='navy'&&childLinks.length===1,'Theme updates without duplicate stylesheet');
 console.log('TOTAL '+count+' PASS (DOM fixtures)');
})().catch(e=>{console.error(e);process.exit(1)});
