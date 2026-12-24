/* RASPEHR Stage 04 — fast same-origin connector to the canonical dossier.
 * The 3D parent warms the profile-only iframe after a marker selection, fetches
 * the canonical record once, and transfers only that record to the original renderer.
 * The 2D dossier, media rights, renderers and tab logic remain canonical.
 */
(function(global){
 'use strict';
 const $=id=>document.getElementById(id);
 const overlay=$('dossierOverlay'), frame=$('dossierFrame'), status=$('dossierStatus');
 const close=$('dossierClose'), profileButton=$('entityFullProfile'), countryButton=$('countryProfileBtn'), countrySelect=$('entityCountry');
 const origin=global.location.origin;
 const url='../index.html?raspehr_profile_embedded=1';
 const COMPANY_CATEGORIES=new Set(['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','test_facility','ground_station','mission_control']);
 const DATA_VERSION='20261128-stage1-data-v1';
 const COMPANY_VERSION='20261128-stage1-companies-v1';
 const COUNTRY_FAST_URL='../data/country_profile_fast_v1.json?v=20261212-v259-country-logo';
 let selected=null,catalog=null,ready=false,loading=false,pending=null,sequence=0,previousFocus=null;
 let warmTimer=0,warmIdle=false,warmToken=0,frameStartedAt=0,frameReadyAt=0,lastOpenAt=0,lastOpenedAt=0,lastOpenMs=null;
 const recordPromises=new Map(),recordCache=new Map(),datasetPromises=new Map(),datasetCache=new Map(),urlPromises=new Map();
 function now(){return global.performance&&typeof global.performance.now==='function'?global.performance.now():Date.now();}
 function statusText(s){status.textContent=s||'';status.hidden=!s;}
 function activeOrigin(event){return event.origin===origin && event.source===frame.contentWindow;}
 function setPrewarm(on){
   if(on){
     overlay.hidden=false;overlay.classList.add('stage4-dossier-prewarm');overlay.setAttribute('aria-hidden','true');
     overlay.inert=true;
   }else{
     overlay.classList.remove('stage4-dossier-prewarm');overlay.removeAttribute('aria-hidden');overlay.inert=false;
   }
 }
 function ensureFrame(prewarm){
   if(prewarm)setPrewarm(true);
   else {overlay.hidden=false;setPrewarm(false);}
   frame.hidden=false;frame.loading='eager';
   if(loading)return;
   loading=true;frameStartedAt=now();
   frame.src=url;
 }
 function prefetchUrl(resource){
   if(urlPromises.has(resource))return urlPromises.get(resource);
   const promise=global.fetch(resource,{credentials:'same-origin',cache:'force-cache'})
     .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status+' '+resource);return response.arrayBuffer();})
     .then(()=>true)
     .catch(error=>{urlPromises.delete(resource);console.warn('[RASPEHR dossier prefetch]',resource,error);return false;});
   urlPromises.set(resource,promise);return promise;
 }
 function dossierUrl(request){
   if(request.kind==='company' && COMPANY_CATEGORIES.has(request.category)){
     const version=(request.category==='launch'||request.category==='propulsion')?COMPANY_VERSION:DATA_VERSION;
     return '../data/companies_'+request.category+'.json?v='+version;
   }
   if(request.kind==='site')return '../data/sites.json?v='+DATA_VERSION;
   if(request.kind==='recovery')return '../data/recovery_sites.json';
   return null;
 }
 function loadDataset(request,resource){
   if(datasetCache.has(resource))return Promise.resolve(datasetCache.get(resource));
   if(datasetPromises.has(resource))return datasetPromises.get(resource);
   const promise=global.fetch(resource,{credentials:'same-origin',cache:'force-cache'})
     .then(response=>{if(!response.ok)throw new Error('HTTP '+response.status);return response.json();})
     .then(data=>{
       const rows=request.kind==='recovery'?(data&&Array.isArray(data.sites)?data.sites:data):data;
       if(!Array.isArray(rows))throw new Error('ساختار دادهٔ شناسنامه معتبر نیست.');
       datasetCache.set(resource,rows);return rows;
     })
     .catch(error=>{datasetPromises.delete(resource);console.warn('[RASPEHR dossier dataset]',resource,error);return null;});
   datasetPromises.set(resource,promise);return promise;
 }
 function loadRecord(request){
   const key=[request.kind,request.category||'',request.id].join(':');
   if(recordCache.has(key))return Promise.resolve(recordCache.get(key));
   if(recordPromises.has(key))return recordPromises.get(key);
   const resource=dossierUrl(request);if(!resource)return Promise.resolve(null);
   const promise=loadDataset(request,resource).then(rows=>{
     const row=Array.isArray(rows)?(rows.find(item=>item&&String(item.id)===String(request.id))||null):null;
     if(row)recordCache.set(key,row);else recordPromises.delete(key);
     return row;
   }).catch(error=>{recordPromises.delete(key);console.warn('[RASPEHR dossier record]',key,error);return null;});
   recordPromises.set(key,promise);return promise;
 }
 function prefetchRelated(request){
   if(request.kind==='company' && request.category==='launch')prefetchUrl('../data/companies_propulsion.json?v='+COMPANY_VERSION);
   if(request.kind==='company' && request.category==='propulsion')prefetchUrl('../data/companies_launch.json?v='+COMPANY_VERSION);
 }
 function clearWarmTimer(){
   if(!warmTimer)return;
   if(warmIdle&&typeof global.cancelIdleCallback==='function')global.cancelIdleCallback(warmTimer);
   else global.clearTimeout(warmTimer);
   warmTimer=0;warmIdle=false;
 }
 function scheduleWarm(callback){
   if(typeof global.requestIdleCallback==='function'){
     warmIdle=true;warmTimer=global.requestIdleCallback(()=>{warmTimer=0;warmIdle=false;callback();},{timeout:900});
   }else{
     warmIdle=false;warmTimer=global.setTimeout(()=>{warmTimer=0;callback();},450);
   }
 }
 function warmSelection(row){
   if(!row)return;
   const request={kind:row.kind,id:row.id,category:row.category};
   if(global.navigator&&global.navigator.connection&&
      (global.navigator.connection.saveData||['slow-2g','2g'].includes(global.navigator.connection.effectiveType)))return;
   try{if((global.matchMedia&&global.matchMedia('(pointer: coarse)').matches)||(global.innerWidth||1200)<=820||(Number(global.navigator.deviceMemory)||8)<=4||(Number(global.navigator.hardwareConcurrency)||8)<=4)return;}catch(_){}
   const token=++warmToken;clearWarmTimer();
   scheduleWarm(()=>{
     if(token!==warmToken||!selected||selected.id!==row.id||selected.kind!==row.kind)return;
     ensureFrame(true);
     if(request.kind==='company'||request.kind==='site'||request.kind==='recovery')loadRecord(request);
     prefetchRelated(request);
   });
 }
 function send(request){
   if(!ready||!pending||pending.requestId!==request.requestId||pending.sent||!pending.recordResolved)return;
   const payload={channel:'RASPEHR_STAGE4',type:'open',kind:request.kind,id:request.id,category:request.category,requestId:request.requestId};
   if(request.countryFa)payload.countryFa=request.countryFa;
   if(request.record)payload.record=request.record;
   pending.sent=true;frame.contentWindow.postMessage(payload,origin);
 }
 function cancelWarm(){clearWarmTimer();++warmToken;}
 function openRequest(request,title){
   cancelLeave();cancelWarm();previousFocus=document.activeElement;
   const requestId=++sequence;
   const needsRecord=request.kind==='company'||request.kind==='site'||request.kind==='recovery';
   pending={...request,requestId,record:null,recordResolved:!needsRecord,sent:false};
   lastOpenAt=now();lastOpenedAt=0;lastOpenMs=null;
   $('dossierHeading').textContent=title||'شناسنامه کامل';
   overlay.hidden=false;setPrewarm(false);
   document.body.classList.add('stage4-profile-open');
   overlay.setAttribute('aria-busy','true');
   statusText(ready?'در حال آماده‌سازی اطلاعات شناسنامه…':'در حال آماده‌سازی نمایشگر شناسنامه…');
   close.focus({preventScroll:true});
   if(!loading)ensureFrame(false);
   else if(ready)send(pending);
   prefetchRelated(request);
   if(needsRecord){
     loadRecord(request).then(record=>{
       if(!pending||pending.requestId!==requestId)return;
       pending.record=record||null;pending.recordResolved=true;send(pending);
     });
   }else send(pending);
 }
 function setCatalog(records){catalog=records;}
 function openSelected(){if(!selected)return;openRequest({kind:selected.kind,id:selected.id,category:selected.category},selected.fa||selected.en||'شناسنامه کامل');}
 function openCountry(){
   const name=countrySelect.value;if(!name||!catalog)return;
   const row=catalog.markers.find(r=>r.country===name)||catalog.all.find(r=>r.country===name);if(!row)return;
   const title=row.countryFa||name;
   openRequest({kind:'country',id:name,category:'country',countryFa:title},title);
 }
 function select(row){
   selected=row&&row.kind&&row.id?row:null;
   profileButton.disabled=!selected;
   if(!selected){cancelWarm();return;}
   warmSelection(selected);
 }
 // v24: the dossier eases out instead of vanishing.
 let leaveTimer=0;
 function cancelLeave(){if(leaveTimer){clearTimeout(leaveTimer);leaveTimer=0;overlay.classList.remove('kb-leaving');}}
 function hide(){
   if(leaveTimer)return;
   if(!overlay.hidden&&!overlay.classList.contains('stage4-dossier-prewarm')&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
     overlay.classList.add('kb-leaving');
     leaveTimer=setTimeout(()=>{leaveTimer=0;overlay.classList.remove('kb-leaving');hideNow();},210);
     return;
   }
   hideNow();
 }
 function hideNow(){
   cancelWarm();overlay.hidden=true;overlay.classList.remove('stage4-dossier-prewarm');overlay.removeAttribute('aria-hidden');overlay.inert=false;
   overlay.removeAttribute('aria-busy');document.body.classList.remove('stage4-profile-open');pending=null;
   if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
 }
 function maybeSendPending(){if(pending)send(pending);}
 profileButton.disabled=true;
 close.addEventListener('click',hide);
 profileButton.addEventListener('click',openSelected);
 countryButton.addEventListener('click',openCountry);
 countrySelect.addEventListener('change',()=>{
   countryButton.disabled=!countrySelect.value;
   if(countrySelect.value){
     if(global.navigator&&global.navigator.connection&&(global.navigator.connection.saveData||['slow-2g','2g'].includes(global.navigator.connection.effectiveType)))return;
     const token=++warmToken;clearWarmTimer();
     scheduleWarm(()=>{if(token!==warmToken||!countrySelect.value)return;ensureFrame(true);prefetchUrl(COUNTRY_FAST_URL);});
   }
 });
 $('entityClear').addEventListener('click',()=>queueMicrotask(()=>{countryButton.disabled=!countrySelect.value;}));
 global.addEventListener('keydown',event=>{
   if(overlay.hidden)return;
   if(event.key==='Escape'&&document.activeElement!==frame){event.preventDefault();hide();}
 });
 global.addEventListener('message',event=>{
   if(!activeOrigin(event))return;
   const data=event.data;if(!data || (data.channel!=='RASPEHR_STAGE4'&&data.channel!=='RASPEHR_COUNTRY_A2'))return;
   if(data.channel==='RASPEHR_COUNTRY_A2' && data.type==='focus'){
     const allowed=['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','test_facility','ground_station','mission_control','site','recovery'];
     if(!pending || pending.kind!=='country' || typeof data.country!=='string' || data.country.length>110 || !allowed.includes(data.category))return;
     // Prevent the embedded page from navigating to a different country's data.
     if(String(pending.id).toLowerCase()!==data.country.toLowerCase())return;
     const ok=typeof global.RaspehrCountryMapFocus3D==='function' && global.RaspehrCountryMapFocus3D(data.country,data.category);
     try{frame.contentWindow.postMessage({channel:'RASPEHR_COUNTRY_A2',type:'focus-result',ok:!!ok},origin);}catch(_){/* iframe may be closing */}
     if(ok)hide();
     return;
   }
   if(data.channel!=='RASPEHR_STAGE4')return;
   if(data.type==='ready'){
     ready=true;frameReadyAt=now();maybeSendPending();
   }else if(data.type==='close')hide();
   else if(data.type==='opened'&&pending&&data.requestId===pending.requestId){
     lastOpenedAt=now();lastOpenMs=Math.max(0,lastOpenedAt-lastOpenAt);
     statusText('');overlay.removeAttribute('aria-busy');
     $('dossierHeading').textContent=data.title||$('dossierHeading').textContent;
   }else if(data.type==='error'&&(!data.requestId||(pending&&data.requestId===pending.requestId))){
     if(!data.requestId){loading=false;ready=false;}
     statusText('بارگذاری ناموفق: '+(data.message||'خطای ناشناخته'));overlay.removeAttribute('aria-busy');
   }
 });
 frame.addEventListener('error',()=>{loading=false;ready=false;statusText('بارگذاری نمایشگر اصلی شناسنامه ناموفق بود.');});
 function getState(){return !overlay.hidden&&pending?{kind:pending.kind,id:pending.id,category:pending.category||pending.kind}:null;}
 function openByState(profile){
   if(!profile){hide();return;}
   const request={kind:profile.kind,id:profile.id,category:profile.category};
   let title=profile.id;
   if(catalog){const row=catalog.all.find(item=>item.id===profile.id&&item.kind===profile.kind);if(row)title=row.fa||row.en||title;}
   openRequest(request,title);
 }
 function getPerformance(){return {frameState:ready?'ready':loading?'loading':'idle',frameWarmMs:frameStartedAt&&frameReadyAt?Math.max(0,frameReadyAt-frameStartedAt):null,lastOpenMs,lastOpenAt,lastOpenedAt,prefetchedRecords:recordCache.size,cachedDatasets:datasetCache.size,prefetchRequests:urlPromises.size};}
 global.RaspehrStage4={select,setCatalog,openSelected,openCountry,hide,getState,openByState,getPerformance};
})(window);
