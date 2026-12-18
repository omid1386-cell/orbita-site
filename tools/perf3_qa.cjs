const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas}=require('@napi-rs/canvas');
const root=process.argv[2]||'.',source=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8'),
 html=fs.readFileSync(path.join(root,'index.html'),'utf8'),css=fs.readFileSync(path.join(root,'assets/css/keyban-3d-unified.css'),'utf8'),
 splash=fs.readFileSync(path.join(root,'assets/js/raspehr-splash.js'),'utf8');
const between=(a,b)=>{let i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i,a);return source.slice(i,j);};
const theme=between('  var ONLINE_DARK_URL =','  // Verify the WHOLE marker overlay');
const apply=between('  function applyMapStyle(deferUntilSettled) {','  /* country name labels');
const zoom=between('  function scheduleMarkerZoomRefresh(finalUpdate) {','  function publishMarkerFeatureCollection()');
const marker=between('  var decodedMarkerImages =','  function markerFeature(p, sc)');
const tileGate=between('  function maybeReleaseSplash()','  // A2 temporary country lens');
let count=0;function check(v,msg){assert.ok(v,msg);count++;console.log('PASS',msg);}
(async()=>{
 const container={clientWidth:800,clientHeight:600,appendChild(){}};
 const mk=()=>{let c=createCanvas(1,1);c.style={};c.setAttribute=()=>{};return c;};
 const saved=new Map(),localStorage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)};
 const window={devicePixelRatio:1,requestIdleCallback:null,performance,RASPEHR_READY:()=>{released++}};
 const navigator={connection:{saveData:true}};
 const document={baseURI:'https://test.invalid/',querySelector:()=>container,createElement:mk};
 const $=()=>({style:{}});
 let THEME='navy',MAP_STYLE='dark',LANG='fa',BASEMODE='online',activeMapStyleMode='online',activeOfflineTheme='',mapStyleTransitionPending=false,mapStyleRequestId=0,automaticBasemapFallback=false,
 countryGeoJsonData=null,suppressCountryInteractionBootstrap=false,mapStyleVeilTimer=0,mapStyleWatchdogTimer=0,lastOnlineTileAt=0,splashReleased=false,splashMapStyleReady=false,splashInitialLayersReady=true,splashDataGraceTimer=0,splashDataGraceExpired=false,released=0;
 let styleCalls=0,installed=[],requests=[],renders=0,markerZoomRefreshTimer=0,lastMarkerZoom=4.5,filters={recovery:false},z=4.5,moving=false,zooming=false;
 let layerIds=new Set(['points','clusters']),sourceReady=false,visible=[],tileReady=false,sourceExists=true,markerFeatureCollection={features:[]};
 const MARKER_SOURCE='marker',MARKER_POINT_LAYER='points',MARKER_CLUSTER_CIRCLE_LAYER='clusters',COUNTRY_OVERLAY_SOURCE='countries';
 let map={getLayer:id=>layerIds.has(id),setPaintProperty(){},setLayoutProperty(){},getZoom:()=>z,isZooming:()=>zooming,isMoving:()=>moving,
  getSource:()=>sourceExists?{}:null,isSourceLoaded:()=>sourceReady,areTilesLoaded:()=>tileReady,getStyle:()=>({layers:[]}),
  getCanvasContainer:()=>container,getLayoutProperty:()=>undefined,queryRenderedFeatures:()=>visible.map(k=>({properties:{markerKey:k}})),project:c=>({x:c[0],y:c[1]})};
 const styles={dark:{version:8,sources:{dark:{type:'vector',url:'https://dark.invalid/tile'}},layers:[{id:'d',type:'fill',source:'dark',paint:{'fill-color':'#111'}}]},
  sunny:{version:8,sources:{sunny:{type:'vector',url:'https://sunny.invalid/tile'}},layers:[{id:'s',type:'fill',source:'sunny',paint:{'fill-color':'#fff'}}]}};
 const fetch=async u=>{requests.push(u);await new Promise(r=>setTimeout(r,5));return {ok:true,json:async()=>JSON.parse(JSON.stringify(styles[u.includes('carto')?'dark':'sunny']))};};
 const cacheCountryGeoJsonInBackground=()=>new Promise(()=>{}),useOfflineStyleFallback=()=>{throw Error('unexpected fallback')},scheduleMapOverlayRepair=()=>{},offlineStyle=()=>({}),hideMapStyleVeil=()=>{mapStyleVeilTimer=0;};
 const onBasemapRendered=()=>{};
 const installMapStyle=(st,mode,u)=>{installed.push(u);styleCalls++;},captureBeforeStyleSwitch=(r,cb)=>cb(),renderMarkers=()=>{renders++;lastMarkerZoom=z;};
 await eval('(async()=>{'+theme+apply+zoom+marker+tileGate+`
 check(onlineStyleUrl().includes('dark-matter-gl-style'),'Original CARTO Dark Matter URL');
 MAP_STYLE='sunny';check(onlineStyleUrl().includes('jawg_sunny.json'),'Original Jawg light URL');
 MAP_STYLE='dark';var d=prepareBasemapStyle(cloneStyle(styles.dark),'online');check(d.layers[0].paint['fill-color']==='#111','CARTO native colors untouched');
 MAP_STYLE='sunny';THEME='light';var l=prepareBasemapStyle(cloneStyle(styles.sunny),'online');check(l.layers[0].paint['fill-color']==='#fff','Jawg native colors untouched');
 var a=await Promise.all([fetchOnlineStyle(ONLINE_DARK_URL),fetchOnlineStyle(ONLINE_DARK_URL),fetchOnlineStyle(ONLINE_SUNNY_URL)]);
 check(viewportTileURLs({tiles:['https://tiles.invalid/{z}/{x}/{y}.pbf']},{lng:20,lat:25},3).length<=4,'Tile warmup limited to four center tiles');
 check(viewportTileURLs({tiles:['https://tiles.invalid/{z}/{x}/{y}/{unknown}']},{lng:20,lat:25},3).length===0,'Unsupported tile templates not requested');
 check(requests.length===2,'Provider-specific deduplication');check(a[0].sources.dark&&a[2].sources.sunny,'Provider caches remain independent');
 a[0].layers[0].paint['fill-color']='red';check(a[1].layers[0].paint['fill-color']==='#111','Cached style cloned per consumer');
 MAP_STYLE='dark';applyMapStyle();MAP_STYLE='sunny';applyMapStyle();await new Promise(r=>setTimeout(r,20));
 check(installed.length===1&&installed[0]===ONLINE_SUNNY_URL,'Rapid switches install newest provider only');
 activeOnlineStyleUrl=ONLINE_SUNNY_URL;applyMapStyle();await new Promise(r=>setTimeout(r,10));check(installed.length===1,'Already-active provider not reinstalled');
 activeMapStyleMode='offline';BASEMODE='online';suppressCountryInteractionBootstrap=true;tileReady=true;sourceReady=true;checkRenderedBasemap();check(released===0,'Placeholder not released even if idle');
 activeMapStyleMode='online';activeOnlineStyleUrl=ONLINE_SUNNY_URL;lastOnlineTileAt=1;tileReady=false;checkRenderedBasemap();check(released===0,'Tile request in progress not released');
 tileReady=true;lastOnlineTileAt=0;checkRenderedBasemap();check(released===0,'No successful native tile: not released');
 lastOnlineTileAt=1;checkRenderedBasemap();check(released===1,'Real rendered basemap permits release');
 checkRenderedBasemap();check(released===1,'Readiness idempotent');
 splashReleased=false;splashMapStyleReady=false;activeMapStyleMode='offline';BASEMODE='offline';suppressCountryInteractionBootstrap=false;countryGeoJsonData=null;
 checkRenderedBasemap();check(released===1,'Offline empty map never accepted');
 countryGeoJsonData={features:[{}]};checkRenderedBasemap();check(released===2,'Rendered actual offline geometry accepted');
 for(let i=0;i<100;i++)scheduleMarkerZoomRefresh(false);check(renders===0,'100 zoom events do not rebuild markers');
 z=4.8;scheduleMarkerZoomRefresh(true);await new Promise(r=>setTimeout(r,15));check(renders===0,'Same tier no marker rebuild');
 z=5.1;scheduleMarkerZoomRefresh(true);await new Promise(r=>setTimeout(r,15));check(renders===1,'Tier change rebuilds once');
 z=2.2;scheduleMarkerZoomRefresh(true);await new Promise(r=>setTimeout(r,15));check(renders===2,'Zoom-out reclusters once');
 markerFeatureCollection.features=[{geometry:{coordinates:[100,100]},properties:{markerKey:'c',markerType:'cluster',clusterHaloRadius:18,clusterRadius:14,clusterStrokeWidth:2,clusterColor:'#ed0',clusterLabelText:'3'}}];
 sourceReady=false;sourceExists=false;layerIds.clear();mapStyleTransitionPending=true;paintMissingMarkers();check(markerBridgeActive,'Marker bridge paints during full provider replacement');
 check(markerBridgeCanvas.getContext('2d').getImageData(100,100,1,1).data[3]>0,'Bridge canvas pixel present');
 layerIds.add('points');layerIds.add('clusters');sourceExists=true;mapStyleTransitionPending=false;visible=['c'];paintMissingMarkers();check(!markerBridgeActive,'Native visible cluster suppresses duplicate');
 sourceReady=true;visible=[];paintMissingMarkers();check(!markerBridgeActive,'Bridge idle when native source ready');
 })()`);
 // Actual splash script with a deterministic clock.
 let ts=0,queue=[],hidden=false,events=[],splashEl={querySelector:()=>null,classList:{add(){hidden=true}},setAttribute(){},parentNode:null};
 const skip={hidden:true,addEventListener(){},textContent:''},notice={hidden:true,textContent:''},win={dispatchEvent:e=>events.push(e.type)};
 const ctx={window:win,performance:{now:()=>ts,mark(){}},document:{getElementById:id=>({raspehrSplash:splashEl,raspehrSkip:skip,raspehrLongLoad:notice}[id])},
 setTimeout:(f,n)=>{queue.push({at:ts+n,f});return 1},Event:class{constructor(type){this.type=type}},location:{reload(){}}};
 vm.runInNewContext(splash,ctx);
 function advance(to){while(true){queue.sort((a,b)=>a.at-b.at);if(!queue.length||queue[0].at>to)break;const x=queue.shift();ts=x.at;x.f();}ts=to;}
 advance(2600);check(!hidden,'No timer auto-dismisses unready splash');win.RASPEHR_READY('fake');check(!hidden,'Invalid ready reason rejected');
 win.RASPEHR_READY('map-usable');advance(2601);check(hidden,'Slow but ready map immediately transitions');
 // Early ready separately, minimum elapsed 1650 ms
 ts=0;queue=[];hidden=false;vm.runInNewContext(splash,ctx);win.RASPEHR_READY('map-usable');advance(1649);check(!hidden,'Minimum brand time honored');advance(1650);check(hidden,'Ready plus minimum time reveals');
 check(html.includes('20261217-keyban-perf5')&&html.includes('carto_dark'),'HTML preload follows selected provider');
 check(!source.includes('darkBasemapColor')&&!source.includes('darkPaintValue'),'Artificial dark transformation removed');
 check(css.includes('.rs-tour-choice small')&&css.includes('.stage-panel')&&css.includes('font-display:block'),'3D targeted contrast and early font behavior present');
 const lum=hex=>{const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
 const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
 check(contrast('5c6f8e','ffffff')>=4.5&&contrast('5c6f8e','f4f7fc')>=4.5,'Light muted text contrast >= 4.5:1 on target surfaces');
 check(html.includes('keyban-3d-preparing')&&html.includes('child.fonts.load')&&html.includes('setInterval(sync,35)'),'3D frame gated on CSS/font readiness');
 console.log('TOTAL '+count+' PASS (functional fixtures, not a live browser benchmark)');
})().catch(e=>{console.error(e);process.exit(1)});
