/* RASPEHR Step 6 — same-origin 3D-to-2D satellite handoff.
 * Only uses existing Stage5 map/state adapter and K4 satellite control.
 * If satellite mode is unavailable, the 2D map remains usable (no faux tiles).
 */
(function (global) {
 'use strict';
 if(global.RASPEHR_PROFILE_EMBEDDED) return;
 const doc=global.document,frame=doc.getElementById('raspehrStage5Frame');
 if(!frame)return;
 const origin=global.location.origin;
 let returnPanel=null, status=null, pending=0, lastRequest=null;
 const languages={
   fa:{back:'بازگشت به کره سه‌بعدی',loading:'در حال آماده‌سازی تصویر ماهواره‌ای…',
     missing:'موقعیت منتقل شد؛ برای دیدن تصویر، گزینه «ماهواره‌ای» نقشه را فعال کنید.',
     blocked:'تصاویر ماهواره‌ای فعال نیستند؛ نقشه عادی حفظ شد.'},
   en:{back:'Back to the 3D globe',loading:'Switching to satellite imagery…',
     missing:'Location preserved; select Satellite on the map to see imagery.',
     blocked:'Satellite imagery is unavailable; regular map remains active.'},
   ar:{back:'العودة إلى الكرة ثلاثية الأبعاد',loading:'جارٍ تجهيز صور الأقمار الصناعية…',
     missing:'تم حفظ الموقع؛ اختر وضع الصور الفضائية من الخريطة.',
     blocked:'الصور الفضائية غير متاحة؛ تم الاحتفاظ بالخريطة العادية.'}
 };
 function l(){const v=(doc.documentElement.lang||'fa').toLowerCase();return v.startsWith('en')?'en':v.startsWith('ar')?'ar':'fa';}
 function phrase(k){return languages[l()][k];}
 function ensureBar(){
   if(returnPanel)return;
   returnPanel=doc.createElement('div');returnPanel.id='raspehrStep6ReturnBar';returnPanel.hidden=true;
   const button=doc.createElement('button');button.id='raspehrStep6BackToGlobe';button.type='button';
   button.addEventListener('click',()=>{
      const switcher=global.RaspehrStage5Switch;
      if(switcher && !switcher.isActive()){hideBar();switcher.activate();}
   });
   status=doc.createElement('p');status.id='raspehrStep6Status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
   returnPanel.append(button,status);
   const dock=doc.getElementById('raspehrStage5Dock');
   if(dock && dock.parentNode)dock.insertAdjacentElement('afterend',returnPanel);
   else doc.getElementById('view-map')?.appendChild(returnPanel);
 }
 function hideBar(){if(returnPanel)returnPanel.hidden=true;}
 function note(message){if(status)status.textContent=message||'';}
 // K4 is intentionally not modified. Prefer a public adapter if the current
 // installation offers one; otherwise activate its existing visible UI.
 function explicitK4Adapter(){
   return global.RaspehrSatelliteMap || global.RASPEHR_SATELLITE_MAP || global.RaspehrSatelliteController || null;
 }
 function modeFromUi(el){
   const source=[el.textContent,el.getAttribute('aria-label'),el.getAttribute('title'),el.getAttribute('data-mode'),el.getAttribute('value')].filter(Boolean).join(' ').toLowerCase();
   if(/wayback|archive|historical|history|آرشیو|تاریخی|أرشيف/.test(source))return false;
   return /satellite|sat imagery|ماهواره‌ای|ماهواره اي|ماهواره ای|صور الأقمار|القمر الصناعي|فضائي/.test(source);
 }
 function satelliteControl(){
   const host=doc.getElementById('view-map')||doc;
   const selector='button,[role="button"],input[type="radio"],label';
   const inMap=Array.from(host.querySelectorAll(selector));
   const candidates=inMap.length?inMap:Array.from(doc.querySelectorAll(selector));
   const acceptable=el=>!el.closest('#raspehrStep6ReturnBar') && !el.closest('#raspehr3dOverlay') && modeFromUi(el);
   return candidates.find(acceptable) || (host===doc?null:Array.from(doc.querySelectorAll(selector)).find(acceptable)) || null;
 }
 function activateSatellite(){
   const adapter=explicitK4Adapter();
   try{
     if(adapter && typeof adapter.setMode==='function'){adapter.setMode('satellite');return 'requested';}
     if(adapter && typeof adapter.activate==='function'){adapter.activate('satellite');return 'requested';}
   }catch(err){console.warn('[Raspehr S6] K4 adapter',err);}
   const control=satelliteControl();
   if(!control)return 'missing';
   if(control.disabled || control.getAttribute('aria-disabled')==='true')return 'blocked';
   if(control.getAttribute('aria-pressed')==='true' || control.checked ||
      (control.classList && (control.classList.contains('active')||control.classList.contains('is-active'))))return 'already';
   try{control.click();return 'requested';}catch(err){return 'missing';}
 }
 function safelyHandleHandoff(data){
   if (!data || !data.step6 || data.step6.intent!=='satellite-2d')return;
   const state=data.state,position=state&&state.camera, distance=Number(data.step6.distance);
   if (!position || !Number.isFinite(position.lat)||Math.abs(position.lat)>85 ||
       !Number.isFinite(position.lon)||Math.abs(position.lon)>180 ||
       !Number.isFinite(position.zoom)||position.zoom<5.5||position.zoom>20 ||
       !Number.isFinite(distance)||distance>2.72||distance<1.80)return;
   ensureBar(); returnPanel.hidden=false;
   returnPanel.querySelector('button').textContent=phrase('back');
   returnPanel.dir=l()==='en'?'ltr':'rtl';
   note(phrase('loading'));
   lastRequest={lat:position.lat,lon:position.lon,zoom:position.zoom};
   const ticket=++pending;
   // Wait until Stage5's synchronous handler has restored map visibility,
   // MapLibre has received jumpTo, and K4 has reacted to its zoom listener.
   global.setTimeout(()=>{
     if(ticket!==pending || !lastRequest || returnPanel.hidden)return;
     let result=activateSatellite();
     if(result==='missing'){
       global.setTimeout(()=>{
         if(ticket!==pending || returnPanel.hidden)return;
         result=activateSatellite();
         note(result==='missing'?phrase('missing'):result==='blocked'?phrase('blocked'):'');
       },450);
     }else note(result==='blocked'?phrase('blocked'):'');
   },180);
 }
 global.addEventListener('message',event=>{
   if(event.origin!==origin || event.source!==frame.contentWindow)return;
   const d=event.data;
   if(!d || d.channel!=='RASPEHR_STAGE5')return;
   if(d.type==='switchTo2d' && d.step6 && d.step6.intent==='satellite-2d' &&
      global.RaspehrStage5Switch && global.RaspehrStage5Switch.isActive()) safelyHandleHandoff(d);
 }, true); // Capture runs before Stage5's normal listener closes the 3D overlay.
 const entry=doc.getElementById('raspehrStage5Toggle');
 if(entry)entry.addEventListener('click',()=>{pending++;hideBar();});
 global.RaspehrStep6Parent={activateSatellite,safelyHandleHandoff,getLastRequest:()=>lastRequest};
})(window);
