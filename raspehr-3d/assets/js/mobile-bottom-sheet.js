/* RASPEHR Atlas Panel P3 v1.2.0 — desktop sections + accessible mobile sheet.
 * One real DOM and one 3D renderer. Original marker/filter/profile handlers stay intact.
 * The selected card MOVES between the globe and sheet; it is never cloned.
 */
(function(global){
 'use strict';
 const $=id=>document.getElementById(id);
 const panel=$('mobileMainSheet'),header=$('mobileSheetHeader'),body=$('mobileSheetBody');
 const card=$('selectedLocationCard'),slot=$('mobileSelectedSlot');
 const shortcuts=$('mobileMapShortcuts'),mapPlace=$('mobileMapPlace'),placeTab=$('mobileLocationTab');
 const dossier=$('dossierOverlay'),dossierBar=$('mobileDossierBar');
 const media=global.matchMedia('(max-width: 700px)');
 const states=['collapsed','half','full'];
 const tabNames={filters:'مکان‌های روی کره',search:'جستجوی مکان‌ها',layers:'لایه‌های نقشه',place:'مکان انتخاب‌شده',controls:'تنظیمات نمایش'};
 const sectionNames={filters:'explore',search:'search',layers:'layers',controls:'settings'};
 const state={enabled:false,snap:'collapsed',tab:'filters',section:'explore',dossierSnap:'full',dragging:false,desktopCollapsed:false};
 const cardParent=card.parentNode,cardNext=card.nextSibling;
 let selectionWasOpen=!card.hidden,clusterWasOpen=!$('clusterCard').hidden;
 const dragThreshold=42;
 const hint=$('mobileSheetHint');
 const headline=$('mobileSheetHeadline');
 let focusRestoreSnap=null;
 const isTextEntry=element=>element&&element.matches&&element.matches('textarea,input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"]):not([type="file"])');
 const snapDescription={collapsed:'برای دیدن فهرست و فیلترها، بالا بکشید',half:'برای دیدن جزئیات بیشتر، پنل را بالا بکشید',full:'برای دیدن بیشتر کره، پنل را پایین بکشید'};
 // A single scroll container serves multiple panels; remember independent positions.
 const scrollMemory={explore:0,layers:0,settings:0,place:0};
 scrollMemory.search=0; // V24: independently preserve Search scrolling
 const viewKey=()=>state.enabled?({filters:'explore',search:'search',layers:'layers',place:'place',controls:'settings'}[state.tab]||'explore'):state.section;
 const remember=()=>{scrollMemory[viewKey()]=body.scrollTop;};
 const restore=key=>global.requestAnimationFrame(()=>{if(viewKey()===key)body.scrollTop=scrollMemory[key]||0;});
 function validSnap(v){return states.includes(v)?v:'half';}
 function syncButtons(selector,value,attribute){
   for(const btn of document.querySelectorAll(selector)){
     const active=btn.getAttribute(attribute)===value;
     btn.classList.toggle('is-active',active);
     btn.setAttribute('aria-pressed',String(active));
   }
 }
 function setSection(name){
   const section=['explore','search','layers','settings'].includes(name)?name:'explore';
   const changed=state.section!==section;
   if(changed&&!state.enabled)remember();
   state.section=section;panel.dataset.atlasSection=section;
   syncButtons('button[data-atlas-tab]',section,'data-atlas-tab');
   if(changed&&!state.enabled)restore(section);
   return section;
 }
 function setSnap(value){
   const next=validSnap(value),previous=state.snap;
   state.snap=next;panel.dataset.mobileSnap=next;
   syncButtons('button[data-mobile-snap]',next,'data-mobile-snap');
   $('mobileSheetHandle').setAttribute('aria-expanded',String(next!=='collapsed'));
   $('mobileSheetHandle').setAttribute('aria-label',next==='collapsed'?'بازکردن پنل کاوش؛ با ضربه یا کشیدن به بالا':'تغییر اندازه پنل؛ کشیدن یا کلیدهای جهت');
   $('mobileSheetMaximize').setAttribute('aria-label',next==='collapsed'?'باز کردن پنل کاوش':(next==='full'?'نمای نیمه‌باز پنل':'نمایش تمام‌صفحه پنل'));
   $('mobileSheetMaximize').setAttribute('aria-expanded',String(next!=='collapsed'));
   $('mobileSheetMinimize').setAttribute('aria-expanded',String(next!=='collapsed'));
   if(hint)hint.textContent=snapDescription[next];
   if(previous!==next)global.dispatchEvent(new CustomEvent('raspehr:sheet-snap',{detail:{snap:next,previous}}));
   return next;
 }
 function setTab(value,opts){
   const next=(value==='place'&&card.hidden)?'filters':(tabNames[value]?value:'filters');
   const changed=state.tab!==next;
   if(changed)remember();
   state.tab=next;panel.dataset.mobileTab=next;
   $('mobileSheetTitle').textContent=tabNames[next];
   syncButtons('button[data-mobile-tab]',next,'data-mobile-tab');
   syncButtons('[data-mobile-quick]',next,'data-mobile-quick');
   if(sectionNames[next])setSection(sectionNames[next]);
   if(opts&&opts.snap)setSnap(opts.snap);
   if(changed)restore(viewKey());
   if(opts&&opts.focusSearch&&next==='search')global.requestAnimationFrame(()=>{if(state.enabled&&state.tab==='search')$('entitySearch').focus({preventScroll:true});});
   return next;
 }
 function setDossierSnap(value){
   state.dossierSnap=validSnap(value);dossier.dataset.mobileSnap=state.dossierSnap;
   syncButtons('[data-dossier-snap]',state.dossierSnap,'data-dossier-snap');
   dossier.setAttribute('aria-modal',String(!state.enabled||state.dossierSnap==='full'));
   $('mobileDossierHandle').setAttribute('aria-expanded',String(state.dossierSnap!=='collapsed'));
   return state.dossierSnap;
 }
 // v24: on desktop the side panel slides out before the globe takes its space.
 let collapseTimer=0;
 function setDesktopCollapsed(collapsed){
   global.clearTimeout(collapseTimer);document.body.classList.remove('kb-panel-out');
   if(collapsed&&!state.enabled&&!state.desktopCollapsed&&!(global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches)){
     document.body.classList.add('kb-panel-out');
     collapseTimer=global.setTimeout(()=>{document.body.classList.remove('kb-panel-out');applyDesktopCollapsed(true);},230);
     return;
   }
   applyDesktopCollapsed(collapsed);
 }
 function applyDesktopCollapsed(collapsed){
   state.desktopCollapsed=!!collapsed;
   if(!state.enabled){
     document.body.classList.toggle('atlas-desktop-collapsed',state.desktopCollapsed);
     $('atlasPanelOpen').hidden=!state.desktopCollapsed;
     $('atlasPanelCollapse').setAttribute('aria-expanded',String(!state.desktopCollapsed));
     $('atlasPanelOpen').setAttribute('aria-expanded',String(!state.desktopCollapsed));
     // The globe uses ResizeObserver/window-resize to recompute its viewport.
     global.requestAnimationFrame(()=>global.dispatchEvent(new Event('resize')));
   }
 }
 function syncSelection(){
   const hasLocation=!card.hidden;
   placeTab.disabled=!hasLocation;mapPlace.disabled=!hasLocation;
   if(!state.enabled){selectionWasOpen=hasLocation;return;}
   if(hasLocation&&!selectionWasOpen)revealPlace();
   else if(!hasLocation&&state.tab==='place')setTab('filters',{snap:state.snap});
   selectionWasOpen=hasLocation;
 }
 function revealPlace(){
   if(card.hidden)return;
   // A new selected place starts at the top, but respects an intentional full panel.
   selectionWasOpen=true;
   scrollMemory.place=0;
   if(state.enabled){
     setTab('place',{snap:state.snap==='collapsed'&&!global.KeybanPlaceCard?'half':state.snap});
     body.scrollTop=0;
   }
 }
 function syncCluster(){
   const active=!$('clusterCard').hidden;
   if(active&&!clusterWasOpen){
     scrollMemory.explore=0;
     if(state.enabled){setTab('filters',{snap:state.snap==='collapsed'?'half':state.snap});body.scrollTop=0;}
     else{setSection('explore');body.scrollTop=0;}
   }
   const intro=$('atlasDiscoverIntro'),visible=$('atlasDiscoverVisible');
   if(intro)intro.hidden=active;
   if(visible)visible.hidden=active;
   clusterWasOpen=active;
 }
 function activate(enabled){
   if(state.enabled===enabled)return;
   remember();
   state.enabled=enabled;
   document.body.classList.toggle('mobile-sheet-ready',enabled);
   document.body.classList.toggle('atlas-desktop-collapsed',!enabled&&state.desktopCollapsed);
   header.hidden=!enabled;shortcuts.hidden=!enabled;dossierBar.hidden=!enabled;
   if(enabled){
     slot.appendChild(card);
     // Respect a prior selection while preserving the compact default entry state.
     setTab(!card.hidden?'place':state.tab,{snap:state.snap});
     if(!dossier.hidden)setDossierSnap('full');
   }else{
     cardParent.insertBefore(card,cardNext);
     dossier.setAttribute('aria-modal','true');
     setSection(state.section);
     $('atlasPanelOpen').hidden=!state.desktopCollapsed;
   }
   restore(viewKey());
   syncSelection();
   syncVisualViewport();
 }
 // Only the handle or the empty headline area starts a sheet gesture.
 // The card, tab bar and scrolling content retain native touch/scroll behavior.
 function bindHandle(handle,getSnap,setMode,sheet){
   let active=null;
   const clear=()=>{
     if(!active)return;
     active=null;state.dragging=false;
     sheet.removeAttribute('data-sheet-dragging');
     sheet.style.removeProperty('--rs3-drag-height');
   };
   const adjacent=(origin,direction,far)=>{
     const at=states.indexOf(origin);
     const steps=far?2:1;
     return states[Math.max(0,Math.min(2,at+direction*steps))];
   };
   handle.addEventListener('pointerdown',event=>{
     if(!state.enabled||event.isPrimary===false||(event.pointerType==='mouse'&&event.button!==0))return;
     if(event.target.closest&&event.target.closest('button')!==handle&&event.target.closest('button'))return;
     event.preventDefault();
     active={id:event.pointerId,y:event.clientY,origin:getSnap(),height:sheet.getBoundingClientRect().height,dy:0};
     state.dragging=true;
     try{handle.setPointerCapture(event.pointerId);}catch(_){/* graceful fallback */}
   });
   handle.addEventListener('pointermove',event=>{
     if(!active||active.id!==event.pointerId)return;
     const dy=event.clientY-active.y;
     active.dy=dy;
     if(Math.abs(dy)<7)return;
     event.preventDefault();
     const minimum=Math.max(70,Math.min(95,global.innerHeight*.14));
     const maximum=Math.max(minimum+20,Math.min(global.innerHeight,global.visualViewport?.height||global.innerHeight));
     sheet.style.setProperty('--rs3-drag-height',Math.max(minimum,Math.min(maximum,active.height-dy))+'px');
     sheet.setAttribute('data-sheet-dragging','true');
   });
   handle.addEventListener('pointerup',event=>{
     if(!active||active.id!==event.pointerId)return;
     const {origin,dy}=active;
     clear();
     if(Math.abs(dy)<dragThreshold){
       if(Math.abs(dy)<14)setMode(origin==='collapsed'?'half':'collapsed');
       else setMode(origin); // minor movement is not an intentional swipe
       return;
     }
     setMode(adjacent(origin,dy<0?1:-1,Math.abs(dy)>global.innerHeight*.43));
   });
   handle.addEventListener('pointercancel',clear);
   handle.addEventListener('lostpointercapture',clear);
   handle.addEventListener('keydown',event=>{
     if(!['ArrowUp','ArrowDown','Enter',' '].includes(event.key))return;
     event.preventDefault();
     if(event.key==='Enter'||event.key===' '){setMode(getSnap()==='collapsed'?'half':'collapsed');return;}
     setMode(adjacent(getSnap(),event.key==='ArrowUp'?1:-1,false));
   });
 }
 bindHandle($('mobileSheetHandle'),()=>state.snap,setSnap,panel);
 bindHandle(headline,()=>state.snap,setSnap,panel);
 bindHandle($('mobileDossierHandle'),()=>state.dossierSnap,setDossierSnap,dossier);
 for(const b of document.querySelectorAll('button[data-mobile-snap]'))b.addEventListener('click',()=>setSnap(b.dataset.mobileSnap));
 for(const b of document.querySelectorAll('[data-dossier-snap]'))b.addEventListener('click',()=>setDossierSnap(b.dataset.dossierSnap));
 for(const b of document.querySelectorAll('button[data-mobile-tab]')){
   b.addEventListener('click',()=>setTab(b.dataset.mobileTab,{snap:state.snap==='collapsed'?'half':state.snap}));
 }
 for(const b of document.querySelectorAll('[data-mobile-quick]')){
   b.addEventListener('click',()=>setTab(b.dataset.mobileQuick,{snap:'half',focusSearch:b.dataset.mobileQuick==='search'}));
 }
 for(const b of document.querySelectorAll('button[data-atlas-tab]')){
   b.addEventListener('click',()=>setSection(b.dataset.atlasTab));
 }
 $('mobileSheetMinimize').addEventListener('click',()=>setSnap('collapsed'));
 $('mobileSheetMaximize').addEventListener('click',()=>setSnap(state.snap==='collapsed'?'half':state.snap==='full'?'half':'full'));
 $('atlasPanelCollapse').addEventListener('click',()=>setDesktopCollapsed(true));
 $('atlasPanelOpen').addEventListener('click',()=>setDesktopCollapsed(false));
 // Adapt the sheet to the visual viewport when the software keyboard is open.
 // In browsers that already resize the layout viewport the inset is zero.
 function syncVisualViewport(){
   const vv=global.visualViewport;
   const inset=vv?Math.max(0,Math.round(global.innerHeight-vv.height-vv.offsetTop)):0;
   const visibleHeight=vv?Math.max(220,Math.round(vv.height)):global.innerHeight;
   document.documentElement.style.setProperty('--rs3-vv-height',visibleHeight+'px');
   document.documentElement.style.setProperty('--rs3-keyboard-inset',inset+'px');
   document.body.classList.toggle('rs3-keyboard-open',state.enabled&&inset>110&&isTextEntry(document.activeElement));
 }
 document.addEventListener('focusin',event=>{
   if(!state.enabled||!panel.contains(event.target)||!isTextEntry(event.target))return;
   if(focusRestoreSnap===null)focusRestoreSnap=state.snap;
   setSnap('full');
   global.requestAnimationFrame(syncVisualViewport);
 });
 document.addEventListener('focusout',()=>{
   if(focusRestoreSnap===null)return;
   global.setTimeout(()=>{
     if(isTextEntry(document.activeElement)&&panel.contains(document.activeElement))return;
     const previous=focusRestoreSnap;focusRestoreSnap=null;
     document.body.classList.remove('rs3-keyboard-open');
     if(state.enabled&&state.snap==='full')setSnap(previous==='collapsed'?'half':previous);
     syncVisualViewport();
   },0);
 });
 if(global.visualViewport){
   global.visualViewport.addEventListener('resize',syncVisualViewport,{passive:true});
   global.visualViewport.addEventListener('scroll',syncVisualViewport,{passive:true});
 }
 global.addEventListener('resize',syncVisualViewport,{passive:true});
 new MutationObserver(syncSelection).observe(card,{attributes:true,attributeFilter:['hidden']});
 // Explicit place-selection event avoids incidental DOM mutations re-opening the sheet
 // or downgrading a user's intentionally expanded full-screen panel.
 global.addEventListener('raspehr:place-selected',revealPlace);
 new MutationObserver(syncCluster).observe($('clusterCard'),{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(()=>{if(!dossier.hidden&&state.enabled)setDossierSnap('full');}).observe(dossier,{attributes:true,attributeFilter:['hidden']});
 global.addEventListener('keydown',event=>{
   if(!state.enabled||event.key!=='Escape'||!dossier.hidden||event.defaultPrevented)return;
   if(state.snap==='full'||state.snap==='half'){
     event.preventDefault();setSnap(state.snap==='full'?'half':'collapsed');
   }
 });
 const onChange=()=>activate(media.matches);
 if(media.addEventListener)media.addEventListener('change',onChange);
 else media.addListener(onChange);
 setSection('explore');
 activate(media.matches);
 setSnap(state.snap);
 syncVisualViewport();
 // v24: a new place replays the card's entrance instead of swapping its text in place.
 (function(){
   const title=document.getElementById('selectedLocationTitle');
   const card=title&&title.closest('.selected-location-card');
   if(!title||!card||typeof MutationObserver==='undefined')return;
   let last=title.textContent;
   new MutationObserver(()=>{
     const now=title.textContent;if(!now||now===last)return;last=now;
     card.classList.remove('kb-card-swap');void card.offsetWidth;card.classList.add('kb-card-swap');
   }).observe(title,{childList:true,characterData:true,subtree:true});
 })();
 global.RaspehrMobileSheet={setSnap,setTab,setDossierSnap,setSection,setDesktopCollapsed,revealPlace,getState:()=>({...state})};
})(window);
