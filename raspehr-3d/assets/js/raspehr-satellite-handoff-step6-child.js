/* RASPEHR Step 6 — 3D satellite handoff (embedded 3D only).
 * Additive to the existing Stage5 same-origin bridge; does not alter Three.js
 * geometry, camera control, markers, source data or profiles.
 */
(function (global) {
  'use strict';
  if (global === global.parent || new URLSearchParams(global.location.search).get('raspehr_3d_embedded') !== '1') return;
  const existing = global.RaspehrStage5Child;
  const model = global.RaspehrStage5State;
  if (!existing || !model || typeof existing.mount !== 'function') return;
  const MAX_OFFER_DISTANCE = 2.52;
  const HIDE_DISTANCE = 2.72; // hysteresis prevents flashing near the threshold
  const MIN_GLOBE_DISTANCE = 2.02;
  let engine = null, controller = null, catalog = null, offer = null;
  let enabled = false, lastUpdate = 0, removeObserver = null, nextId = 0;
  const radToDeg = 180 / Math.PI;
  const clamp = (x,a,b) => Math.max(a, Math.min(b,x));
  const strings = {
    fa: ['نمای دقیق ماهواره‌ای', 'همین نقطه را روی نقشه ماهواره‌ای ببینید', 'ورود به تصویر ماهواره‌ای'],
    en: ['Detailed satellite map', 'Continue at this location in satellite imagery', 'Open satellite view'],
    ar: ['عرض الصور الفضائية', 'شاهد الموقع نفسه على الخريطة الفضائية', 'انتقل إلى الصور الفضائية']
  };
  function lang() {
    const l=(global.document.documentElement.lang||'fa').toLowerCase();
    return l.startsWith('en')?'en':l.startsWith('ar')?'ar':'fa';
  }
  function pose() {
    if (!engine) return null;
    // During camera flight, read the rendered rotation and position, not
    // the future target. Otherwise the transition jumps geographically.
    const moving = !!engine.cameraFlight;
    const rendered = engine.globeGroup && engine.camera;
    return moving && rendered ? {
      rx: engine.globeGroup.rotation.x, ry: engine.globeGroup.rotation.y,
      distance: engine.camera.position.z
    } : engine.target;
  }
  function zoomForCloseDistance(distance) {
    const relative = clamp((MAX_OFFER_DISTANCE-distance)/(MAX_OFFER_DISTANCE-MIN_GLOBE_DISTANCE),0,1);
    // This is intentionally NOT RaspehrStage5State.distanceToZoom, which tops
    // out near 5 for the 3D engine's minimum distance. The 2D imagery zoom
    // needs a new map scale while geographic center is preserved.
    return Number((6.2 + 7.2*Math.pow(relative,1.33)).toFixed(2));
  }
  function selectedProfile() {
    const opened=global.RaspehrStage4 && global.RaspehrStage4.getState && global.RaspehrStage4.getState();
    if (opened) return opened;
    const key=controller && controller.pinnedKey;
    const row=key && catalog && catalog.markers && catalog.markers.find(r => r.key===key);
    if (!row || !['site','recovery','company'].includes(row.kind)) return null;
    return {kind:row.kind,id:String(row.id),category:row.kind==='company'?row.category:row.kind};
  }
  function currentState() {
    const p=pose();
    if (!p || !controller) return null;
    const state=controller.getState();
    const lat = clamp(p.rx*radToDeg,-85,85);
    const lon = model.wrapLon(-90-p.ry*radToDeg);
    return model.normalize(Object.assign({},state,{
      camera:{lat,lon,zoom:zoomForCloseDistance(p.distance)},
      profile:selectedProfile()
    }));
  }
  function update(force) {
    if (!engine || !offer) return;
    const now=global.performance&&global.performance.now?global.performance.now():Date.now();
    if (!force && now-lastUpdate<200) return;
    lastUpdate=now;
    const p=pose(); if (!p) return;
    const blocked=global.document.body.classList.contains('stage4-profile-open');
    if (enabled && (p.distance>=HIDE_DISTANCE || blocked)) enabled=false;
    else if (!enabled && p.distance<=MAX_OFFER_DISTANCE && !blocked) enabled=true;
    offer.hidden=!enabled;
    const t=strings[lang()];
    const title=offer.querySelector('[data-role="title"]');
    const hint=offer.querySelector('[data-role="hint"]');
    const button=offer.querySelector('button');
    if(title)title.textContent=t[0]; if(hint)hint.textContent=t[1]; if(button)button.textContent=t[2];
    offer.dir=lang()==='en'?'ltr':'rtl';
  }
  function handoff() {
    if (!enabled || !engine || !controller) return false;
    const p=pose();
    if (!p || p.distance>HIDE_DISTANCE || !Number.isFinite(p.distance)) return false;
    const state=currentState(); if (!state) return false;
    // Reuse the EXISTING Stage5 switchTo2d handler for state restoration.
    // The extension flag only requests satellite mode after the 2D view
    // is visible. No URL navigation, new map or imagery tiles in Three.js.
    global.parent.postMessage({channel:'RASPEHR_STAGE5',type:'switchTo2d',
      requestId:++nextId,state,step6:{intent:'satellite-2d',distance:p.distance}},global.location.origin);
    return true;
  }
  function createUi() {
    if (offer) return;
    const host=global.document.querySelector('.globe-panel');
    if (!host) return;
    offer=global.document.createElement('section');
    offer.id='raspehrStep6SatelliteOffer';
    offer.className='raspehr-step6-satellite-offer';
    offer.setAttribute('role','region');
    offer.setAttribute('aria-label','Satellite imagery transition');
    offer.hidden=true;
    const inner=global.document.createElement('div');
    const title=global.document.createElement('strong');title.dataset.role='title';
    const hint=global.document.createElement('small');hint.dataset.role='hint';
    inner.append(title,hint);
    const btn=global.document.createElement('button');btn.type='button';
    btn.addEventListener('click',handoff);
    offer.append(inner,btn);
    host.appendChild(offer);
  }
  const originalMount=existing.mount;
  existing.mount=function (e,c,rows) {
    const result=originalMount.apply(this,arguments);
    engine=e;controller=c;catalog=rows;
    createUi();
    if (removeObserver) removeObserver();
    if(typeof e.addFrameObserver==='function') removeObserver=e.addFrameObserver(()=>update(false));
    update(true);
    return result;
  };
  global.addEventListener('pagehide',()=>{if(removeObserver)removeObserver();removeObserver=null;});
  global.RaspehrStep6Child={update,handoff,currentState,zoomForCloseDistance,
    limits:{show:MAX_OFFER_DISTANCE,hide:HIDE_DISTANCE}};
})(window);
