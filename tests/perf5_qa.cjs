const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const app=fs.readFileSync(path.join(process.argv[2]||'.','assets/js/app.js'),'utf8');
const slice=(a,b)=>{let i=app.indexOf(a),j=app.indexOf(b,i);assert(i>=0&&j>i,a);return app.slice(i,j)};
const controller=slice('  var automaticBasemapFallback','  // Published read-only integration state');
const transitions=slice('  function useOfflineStyleFallback(','  /* country name labels');
const gate=slice('  function checkRenderedBasemap(','  // A2 temporary country lens');
let count=0;const check=(x,n)=>{assert.ok(x,n);console.log('PASS '+n);count++};
function fixture(){
 let timers=new Map(),seq=0,now=0,requests=[],installs=[],warn=[],invalid=[],notices=0,events={},store=new Map(),waiting=[];
 const doc={hidden:false,createElement(){return {setAttribute(){},addEventListener(){},remove(){notices--}}},getElementById(){return {appendChild(){notices++}}},addEventListener(k,f){events[k]=f}};
 let c={document:doc,navigator:{onLine:true},window:{addEventListener(k,f){events[k]=f}},console:{warn(...m){warn.push(m)}},
  setTimeout:(f,n)=>{timers.set(++seq,{f,at:now+n});return seq},clearTimeout:id=>timers.delete(id),
  localStorage:{setItem:(k,v)=>store.set(k,v)},$:(sel)=>null,t:x=>x,LANG:'fa',THEME:'navy',MAP_STYLE:'dark',
  BASEMODE:'online',activeMapStyleMode:'online',activeOfflineTheme:'',mapStyleRequestId:0,mapStyleTransitionPending:false,
  suppressCountryInteractionBootstrap:false,countryGeoJsonData:{features:[{}]},splashMapStyleReady:true,splashMapStyleVeilTimer:0,
  mapStyleVeilTimer:0,mapStyleWatchdogTimer:0,activeOnlineStyleUrl:'dark',lastOnlineTileAt:1,basemapSourceIds:['native'],COUNTRY_OVERLAY_SOURCE:'countries',
  onlineStyleUrl:()=>c.MAP_STYLE,cacheCountryGeoJsonInBackground:async()=>({features:[{}]}),captureBeforeStyleSwitch:(id,cb)=>cb(),
  scheduleMapOverlayRepair(){},offlineStyle:()=>({local:true}),invalidateProviderStyle:u=>invalid.push(u),hideMapStyleVeil(){},
  maybeReleaseSplash(){c.released=true},prewarmAlternateMapStyle(){},fetchOnlineStyle:u=>{requests.push(u);return new Promise(r=>waiting.push(r))},
  installMapStyle:(s,m,u)=>{installs.push([m,u]);c.activeMapStyleMode=m;c.activeOfflineTheme=c.THEME;c.activeOnlineStyleUrl=u;c.splashMapStyleReady=false},
  map:{isMoving:()=>!!c.moving,once:(ev,cb)=>{c.moveDone=cb},areTilesLoaded:()=>c.tilesLoaded!==false,isSourceLoaded:()=>c.nativeLoaded!==false,getSource:()=>({}),getStyle:()=>({layers:[{id:'n',source:'native'}]}),queryRenderedFeatures:()=>[]}
 };
 vm.createContext(c);vm.runInContext(controller+transitions+gate,c);
 return {c,requests,installs,warn,invalid,timers,events,store,notices:()=>notices,resolve:s=>waiting.shift()(s),
  advance(ms){let target=now+ms;while(1){let e=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];if(!e||e[1].at>target)break;now=e[1].at;timers.delete(e[0]);e[1].f()}now=target}};
}
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 let q=fixture(),c=q.c;c.onBasemapRendered('online');check(!q.timers.size&&!q.notices()&&!q.requests.length,'Healthy render: zero recovery requests, timers or extra DOM');
 c.applyMapStyle();check(q.requests.length===0,'Already-active healthy provider untouched');
 c.MAP_STYLE='sunny';c.applyMapStyle();check(q.requests[0]==='sunny'&&!q.notices(),'Healthy theme switch unchanged');q.resolve({});await flush();check(q.installs[0][1]==='sunny','Native light style installed');
 q=fixture();c=q.c;c.useOfflineStyleFallback('native-tile-errors');await flush();check(c.BASEMODE==='offline'&&c.automaticBasemapFallback&&q.installs[0][0]==='offline','Automatic failure distinguished and actual local map installed');
 check(q.notices()===1&&!q.timers.size,'No retry until fallback ready');c.onBasemapRendered('offline');check(q.timers.size===1,'Exactly one retry scheduled');
 c.onBasemapRendered('offline');check(q.timers.size===1,'Duplicate render cannot schedule extra retry');q.advance(2999);check(!q.requests.length,'Backoff respected');q.advance(1);check(q.requests[0]==='dark'&&c.BASEMODE==='online','Automatic recovery requests original dark');q.resolve({});await flush();check(c.automaticBasemapFallback,'Style JSON alone does not clear failure');
 c.onBasemapRendered('online');check(!c.automaticBasemapFallback&&!q.notices()&&!q.timers.size&&q.store.get('orbita_base')==='online','Actual native frame clears fallback and returns online');
 q=fixture();c=q.c;c.useOfflineStyleFallback('style-fetch');await flush();c.onBasemapRendered('offline');c.MAP_STYLE='sunny';c.THEME='light';c.retryOriginalBasemap(true);check(q.requests[0]==='sunny'&&!q.timers.size,'Theme switch during automatic fallback retries new provider immediately');
 c.MAP_STYLE='dark';c.applyMapStyle();q.resolve({});await flush();check(q.installs.length===1,'Stale style response ignored after rapid theme change');q.resolve({});await flush();check(q.installs.at(-1)[1]==='dark','Latest requested provider wins');
 q=fixture();c=q.c;c.useOfflineStyleFallback('manual-local',true);await flush();c.onBasemapRendered('offline');q.advance(100000);check(!c.automaticBasemapFallback&&!q.requests.length&&q.notices()===1,'Manual local never auto-retries; explicit return available');
 q=fixture();c=q.c;c.useOfflineStyleFallback('style-fetch');await flush();c.onBasemapRendered('offline');for(const d of [3000,12000,45000]){q.advance(d);q.resolve(null);await flush()}
 check(q.requests.length===3&&q.invalid.length===1&&!q.timers.size,'Three bounded retries, one cache refresh; no endless requests');
 q.events.online();check(q.timers.size===1,'Reconnect re-arms bounded recovery');c.navigator.onLine=false;q.advance(3000);check(q.requests.length===3,'Offline browser does not request');
 c.navigator.onLine=true;q.events.online();c.document.hidden=true;q.advance(3000);check(q.requests.length===3,'Hidden tab does not retry');c.document.hidden=false;q.events.visibilitychange();check(q.timers.size===1,'Visible tab re-arms');
 c.moving=true;q.advance(3000);check(q.requests.length===3&&q.timers.size===1,'Moving camera not interrupted by retry');c.moving=false;q.advance(3000);check(q.requests.length===4,'Recovery resumes when stationary');
 q=fixture();c=q.c;c.automaticBasemapFallback=true;c.applyMapStyle();check(q.requests.length===1,'Recovery does not short-circuit on stale online style registry');q.resolve({});await flush();
 q=fixture();c=q.c;c.splashMapStyleReady=false;c.tilesLoaded=false;c.nativeLoaded=true;c.checkRenderedBasemap();check(!c.splashMapStyleReady,'Normal readiness path unchanged when tiles incomplete');
 c.checkRenderedBasemap(true);check(c.splashMapStyleReady,'Watchdog accepts genuine native frame despite optional source delay');
 c.splashMapStyleReady=false;c.lastOnlineTileAt=0;c.checkRenderedBasemap(true);check(!c.splashMapStyleReady,'No false readiness on missing native data');
 c.lastOnlineTileAt=1;c.nativeLoaded=false;c.checkRenderedBasemap(true);check(!c.splashMapStyleReady,'Native source itself must be ready');
 console.log('TOTAL '+count+' PASS (deterministic recovery fixtures)');
})().catch(e=>{console.error(e);process.exit(1)});
