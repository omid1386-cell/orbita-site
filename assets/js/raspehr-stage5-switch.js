/* Stage 05 — same-page switch, no duplicate 2D map or URL reload. */
(function(global){
 'use strict';
 if(global.RASPEHR_PROFILE_EMBEDDED)return; // never recurse into dossier iframe
 const root=global.document,button=root.getElementById('raspehrStage5Toggle');
 const overlay=root.getElementById('raspehr3dOverlay'),frame=root.getElementById('raspehrStage5Frame'),status=root.getElementById('raspehrStage5Status');
 if(!button||!overlay||!frame)return;
 const origin=global.location.origin;let loaded=false,ready=false,active=false,revision=0,pendingTimer=0;
 const FRAME_URL='raspehr-3d/index.html?raspehr_3d_embedded=1&v=20261224-v24';
 // Warm the HTTP cache with the globe's own scripts/styles/data so the first open is not
 // 50 sequential requests over a slow route. Low priority, once, never on data-saver/2G.
 let warmed=false;
 function warmGlobe(){
  if(warmed||loaded)return;
  const c=global.navigator&&global.navigator.connection;
  if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;
  warmed=true;
  const base=new URL(FRAME_URL,global.location.href);
  const low=u=>global.fetch(u,{priority:'low'}).catch(function(){});
  global.fetch(base.href,{priority:'low'}).then(r=>r.ok?r.text():'').then(html=>{
   const seen=new Set();
   html.replace(/<(?:script[^>]+src|link[^>]+href)=["']([^"']+)["']/g,function(m,u){
    if(/^(?:https?:)?\/\//.test(u)||/\.(?:png|jpe?g|svg|ico)(?:\?|$)/.test(u))return m;
    const abs=new URL(u,base).href;if(!seen.has(abs)){seen.add(abs);low(abs);}return m;
   });
   low(new URL('../data/globe_entities_v1.json',base).href);
  }).catch(function(){warmed=false;});
 }
 ['pointerenter','focus','touchstart'].forEach(ev=>button.addEventListener(ev,warmGlobe,{passive:true,once:false}));
 // After the 2D map is idle for a while, warm quietly so even the first click is fast.
 function warmWhenIdle(){
  if(!global.map||(global.map.areTilesLoaded&&!global.map.areTilesLoaded())||(global.map.isMoving&&global.map.isMoving())){global.setTimeout(warmWhenIdle,6000);return;}
  (global.requestIdleCallback||global.setTimeout)(warmGlobe,global.requestIdleCallback?{timeout:5000}:1500);
 }
 // v51: phones on mobile data need every byte for map tiles; there the globe is warmed only on touch of
 // its button. Elsewhere the idle warm-up waits 25 s and for a map that has been still for a while.
 const phone=global.matchMedia&&global.matchMedia('(max-width:820px)').matches;
 const cell=global.navigator&&global.navigator.connection&&global.navigator.connection.type==='cellular';
 if(!phone&&!cell)global.setTimeout(warmWhenIdle,25000);
 const dossier=root.getElementById('detail');
 function syncDossierVisibility(){
  // A profile can open asynchronously: observe its own open state, not its
  // content. No country/profile markup, data or gallery needs changing.
  root.body.classList.toggle('raspehr-stage5-detail-open',!!(dossier && dossier.classList.contains('open')));
 }
 if(dossier && typeof MutationObserver!=='undefined'){
  new MutationObserver(syncDossierVisibility).observe(dossier,{attributes:true,attributeFilter:['class']});
 }
 syncDossierVisibility();
 function note(message){status.textContent=message||'';status.hidden=!message;}
 // v24: 2D <-> 3D is a short "portal": the globe opens as a circle growing from the 3D button
 // and closes back into it, instead of an instant swap. Reduced-motion users get the instant swap.
 let portalTimer=0,lastXf=null;
 const xfOK=()=>!!(global.KeybanXfade&&global.KeybanXfade.enabled());
 function xfCtx(on){return {isReady:()=>ready,onDone:()=>{if(on){root.body.classList.toggle('raspehr-stage5-active',active);}else{stage6Visible(false);}global.dispatchEvent(new Event('keyban:mode-changed'));}};}
 function portal(on){
  global.clearTimeout(portalTimer);
  if(xfOK()){overlay.classList.remove('kb-portal-in','kb-portal-out');
   if(on){global.KeybanXfade.enter(xfCtx(true));}
   else{const pose=lastXf;lastXf=null;global.KeybanXfade.exit(pose,xfCtx(false));}
   return;}
  overlay.classList.remove('kb-portal-in','kb-portal-out');
  const reduced=global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){overlay.hidden=!on;return;}
  const r=button.getBoundingClientRect(),o=(overlay.hidden?(overlay.parentElement||root.body):overlay).getBoundingClientRect();
  const x=r.width?r.left+r.width/2-o.left:o.width/2,y=r.height?r.top+r.height/2-o.top:o.height/2;
  overlay.style.setProperty('--kb-portal-x',Math.round(x)+'px');overlay.style.setProperty('--kb-portal-y',Math.round(y)+'px');
  if(on){overlay.hidden=false;void overlay.offsetWidth;overlay.classList.add('kb-portal-in');
   portalTimer=global.setTimeout(()=>overlay.classList.remove('kb-portal-in'),620);}
  else if(!overlay.hidden){overlay.classList.add('kb-portal-out');
   portalTimer=global.setTimeout(()=>{overlay.classList.remove('kb-portal-out');if(!active)overlay.hidden=true;},460);}
 }
 function toggleVisual(on){active=on;portal(on);if(!xfOK()||!on)root.body.classList.toggle('raspehr-stage5-active',on);global.dispatchEvent(new Event('keyban:mode-changed'));
  // The parent button only enters 3D. The globe toolbar owns the sole return
  // control, so there are never two competing return buttons.
  button.setAttribute('aria-pressed',String(on));
  // Keep the improved SVG button markup intact on state changes.
  button.tabIndex=on?-1:0;
 }
 function send(type,state,requestId){if(frame.contentWindow)frame.contentWindow.postMessage({channel:'RASPEHR_STAGE5',type,state,requestId},origin);}
 function stage6Visible(visible){if(ready)send('stage6-visibility',{visible:!!visible},revision);}
 function activate(){
  if(!global.RaspehrStage5MapAdapter){note('نقشه دوبعدی هنوز آماده نیست.');return;}
  revision++;global.clearTimeout(pendingTimer);
  toggleVisual(true);note(ready?'':'در حال آماده‌سازی کره سه‌بعدی…');
  if(!loaded){loaded=true;frame.src=FRAME_URL;}
  else if(ready){stage6Visible(true);send('apply',global.RaspehrStage5MapAdapter.getState(),revision);note('');}
 }
 function finishBack(state,message){
  global.clearTimeout(pendingTimer);
  if(state){Promise.resolve(global.RaspehrStage5MapAdapter.applyState(state)).catch(function(err){console.warn('[Stage5] 2D state restore',err);});}
  toggleVisual(false);if(!xfOK())stage6Visible(false);note(message||'');
  // When the restored 2D view has a dossier open, focus its close button
  // instead of moving keyboard focus behind the dossier.
  syncDossierVisibility();
  const focusTarget=dossier && dossier.classList.contains('open') ? root.getElementById('detailClose') : button;
  if(focusTarget && typeof focusTarget.focus==='function')focusTarget.focus({preventScroll:true});
  try{global.map && global.map.resize && global.map.resize();}catch(_){/* keep view */}
 }
 function deactivate(){
  if(!active)return;
  revision++;global.clearTimeout(pendingTimer);
  if(!ready){finishBack(null);return;}
  note('در حال انتقال موقعیت و فیلترها…');const ticket=revision;
  send('snapshot',null,ticket);
  pendingTimer=global.setTimeout(()=>{if(ticket===revision){finishBack(null,'پاسخی از کره دریافت نشد؛ بازگشت بدون انتقال تغییرات جدید.');}},4000);
 }
 button.addEventListener('click',()=>active?deactivate():activate());
 frame.addEventListener('error',()=>note('بارگذاری نمای سه‌بعدی ناموفق بود. به نمای دوبعدی برگردید.'));
 global.addEventListener('message',event=>{
  if(event.origin!==origin || event.source!==frame.contentWindow)return;
  const d=event.data;
  if(!d || d.channel!=='RASPEHR_STAGE5')return;
  if(d.type==='ready'){
   ready=true;
   stage6Visible(active);
   if(active){send('apply',global.RaspehrStage5MapAdapter.getState(),revision);note('');if(global.KeybanXfade)global.KeybanXfade.onReady();}
  }else if(d.type==='snapshot' && active && d.requestId===revision){lastXf=d.xf||null;finishBack(d.state);}
  else if(d.type==='switchTo2d' && active){revision++;lastXf=d.xf||null;finishBack(d.state);}
  else if(d.type==='failure'){note('نمای سه‌بعدی با خطا مواجه شد: '+String(d.message||'').slice(0,180));}
 });
 global.RaspehrStage5Switch={activate,deactivate,isActive:()=>active,warm:warmGlobe};
})(window);
