/* KEYBAN B / v1.7.0 — guided tours using only canonical 3D catalog records.
 * Offline/static; no new locations, coordinates, external requests or dependencies.
 */
(function(global){
 'use strict';
 const $=id=>document.getElementById(id);
 const nf=n=>Number(n).toLocaleString('fa-IR');
 const valid=row=>row && Number.isFinite(row.lat) && Math.abs(row.lat)<=90 && Number.isFinite(row.lon) && Math.abs(row.lon)<=180;
 const norm=text=>String(text||'').normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').toLowerCase().trim();
 const ids=[
   {id:'sites',title:'پایگاه‌های پرتاب جهان',short:'سفری میان پایگاه‌های ثبت‌شده در نقاط مختلف زمین',kind:'site'},
   {id:'iran',title:'کاوش صنعت فضایی ایران',short:'آشنایی با مراکز، شرکت‌ها و سازمان‌های ثبت‌شده ایران',kind:'iran'},
   {id:'launch',title:'بازیگران صنعت پرتاب',short:'شرکت‌ها و سازمان‌های فعال در خدمات پرتاب',kind:'launch'}
 ];
 function sortRows(rows){return rows.slice().sort((a,b)=>String(a.en||a.fa).localeCompare(String(b.en||b.fa),'en'));}
 function isIran(row){return norm(row.country)==='iran'||norm(row.countryFa)==='ایران';}
 function countryKey(row){return norm(row.country||row.countryFa||row.key);}
 function diverse(rows,limit,seed){
   const picked=[],keys=new Set(),countries=new Set();
   for(const row of seed||[]){if(valid(row)&&!keys.has(row.key)){picked.push(row);keys.add(row.key);countries.add(countryKey(row));}}
   for(const row of rows){if(picked.length>=limit)break;const country=countryKey(row);if(keys.has(row.key)||countries.has(country))continue;picked.push(row);keys.add(row.key);countries.add(country);}
   for(const row of rows){if(picked.length>=limit)break;if(keys.has(row.key))continue;picked.push(row);keys.add(row.key);}
   return picked;
 }
 function findNamed(rows,patterns){
   const used=new Set(),result=[];
   for(const p of patterns){
     const row=rows.find(r=>!used.has(r.key)&&p.test([r.en,r.fa,r.id].join(' ')));
     if(row){result.push(row);used.add(row.key);}
   }
   return result;
 }
 function chooseTourStops(catalog,id){
   const rows=sortRows((catalog&&catalog.markers||[]).filter(valid));
   if(id==='sites'){
     const sites=rows.filter(r=>r.kind==='site');
     const named=findNamed(sites,[/kennedy|کندی/i,/vandenberg|وندنبرگ/i,/baikonur|بایکونور/i,/guiana|kourou|گويان|گویان/i,/wenchang|ونچانگ/i,/jiuquan|جیوچوان|جیوکوان/i,/satish dhawan|سریهاریکوتا|ساتیش/i,/imam khomeini|امام خمینی/i]);
     return diverse(sites,8,named);
   }
   if(id==='iran'){
     const iran=rows.filter(isIran);
     const priority=['site','agency','launch','propulsion','satmaker','university_space','ground_station','components'];
     const seed=[],seen=new Set();
     for(const cat of priority){const row=iran.find(r=>!seen.has(r.key)&&(r.categories||[]).includes(cat));if(row){seed.push(row);seen.add(row.key);}}
     // Diversity by *category* for this country, not arbitrary global ranking.
     const picked=seed.slice(0,8);
     for(const row of iran){if(picked.length>=8)break;if(!seen.has(row.key)){picked.push(row);seen.add(row.key);}}
     return picked;
   }
   if(id==='launch'){
     const launch=rows.filter(r=>r.kind==='company'&&(r.categories||[]).includes('launch'));
     const named=findNamed(launch,[/space ?x|اسپیس ?ایکس/i,/rocket ?lab|راکت ?لب/i,/arianespace|آریان ?اسپیس/i,/blue ?origin|بلو ?اوریجین/i,/united launch alliance|\bula\b/i,/isro|هند/i,/casc|چین/i,/roscosmos|روسکاسموس/i]);
     return diverse(launch,8,named);
   }
   return [];
 }
 function makeNote(row){
   const kind=row.kind==='site'?'پایگاه پرتاب':(row.categories||[]).includes('launch')?'بازیگر صنعت پرتاب':'بازیگر صنعت فضایی';
   const place=[row.cityFa||row.city,row.countryFa||row.country].filter(Boolean).join('، ');
   const approx=/approx|representative|reference|city|region|area|تقریبی|مرجع|نماینده|ناحیه/i.test(String(row.precision||'')+' '+String(row.coordinateNote||''));
   return {kind,place:place||'موقعیت ثبت‌شده در کی‌بان',precision:approx?'مختصات با دقت تقریبی':'مختصات ثبت‌شده در کی‌بان'};
 }
 class GuidedTour{
   constructor(options){
     this.engine=options.engine;this.stage3=options.stage3;this.markers=options.markers;this.catalog=options.catalog;
     this.getSelection=options.getSelection||(()=>null);this.beforeStart=options.beforeStart||(()=>{});
     this.active=false;this.autoplay=false;this.timer=0;this.steps=[];this.index=0;this.saved=null;this.transitioning=false;this.isNavigating=false;
     this.root=$('raspehrGuidedTours');this.hud=$('raspehrTourHud');this.dialog=$('dossierOverlay');
     if(!this.root||!this.hud)throw new Error('Tour UI not mounted');
     this.counts={};
     for(const spec of ids){this.counts[spec.id]=chooseTourStops(this.catalog,spec.id).length;}
     this.renderChoices();this.attach();this.render();
   }
   attach(){
     this.root.addEventListener('click',event=>{
       const start=event.target.closest('[data-tour-start]');if(start){this.start(start.dataset.tourStart);return;}
       const stop=event.target.closest('[data-tour-stop]');if(stop){this.go(Number(stop.dataset.tourStop));return;}
     });
     this.hud.addEventListener('click',event=>{
       const action=event.target.closest('[data-tour-action]');if(!action)return;
       switch(action.dataset.tourAction){
         case 'previous':this.go(this.index-1);break;
         case 'next':this.go(this.index+1);break;
         case 'autoplay':this.setAutoplay(!this.autoplay);break;
         case 'dossier':this.openDossier();break;
         case 'exit':this.exit(true);break;
       }
     });
     this.onInput=()=>{if(this.active)this.exit(false);};
     for(const event of ['input','change']){
       $('entitySearch')?.addEventListener(event,this.onInput);
       $('entityCountry')?.addEventListener(event,this.onInput);
       $('entityLegend')?.addEventListener(event,this.onInput);
     }
     this.onMapPointer=()=>{if(this.active&&this.autoplay)this.setAutoplay(false);};
     $('globeMount')?.addEventListener('pointerdown',this.onMapPointer);
     this.onVisibility=()=>{if(document.hidden&&this.autoplay)this.setAutoplay(false);};
     document.addEventListener('visibilitychange',this.onVisibility);
     this.onKey=event=>{
       if(!this.active||event.key!=='Escape')return;
       if(this.dialog&&!this.dialog.hidden)return; // the dossier owns Escape while open
       event.preventDefault();this.exit(true);
     };
     document.addEventListener('keydown',this.onKey);
     this.onDossierChange=()=>{if(this.active&&this.dialog&&!this.dialog.hidden)this.setAutoplay(false);};
     if(this.dialog&&global.MutationObserver){this.observer=new MutationObserver(this.onDossierChange);this.observer.observe(this.dialog,{attributes:true,attributeFilter:['hidden']});}
   }
   renderChoices(){
     const container=$('raspehrTourChoices');if(!container)return;
     container.replaceChildren();
     for(const spec of ids){
       const button=document.createElement('button');button.type='button';button.className='rs-tour-choice';
       button.dataset.tourStart=spec.id;button.disabled=(this.counts[spec.id]||0)<2;
       const title=document.createElement('strong');title.textContent=spec.title;
       const caption=document.createElement('small');caption.textContent=button.disabled?'مکان کافی در داده‌های فعلی برای این تور وجود ندارد.':spec.short+' · '+nf(this.counts[spec.id])+' ایستگاه واقعی';
       const arrow=document.createElement('span');arrow.className='rs-tour-choice-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='←';
       button.append(title,caption,arrow);container.appendChild(button);
     }
   }
   capture(){
     const e=this.engine;
     return {
       query:this.stage3.query,country:this.stage3.country,categories:[...this.stage3.categories],
       countryLensCategory:this.stage3.countryLensCategory||null,
       markerVisible:$('markerToggle').checked,
       rotation:$('rotation').checked,
       selected:this.getSelection(),
       camera:{rx:e.globeGroup.rotation.x,ry:e.globeGroup.rotation.y,distance:e.camera.position.z},
       sheet:global.RaspehrMobileSheet?.getState?.()||null
     };
   }
   start(id){
     const stops=chooseTourStops(this.catalog,id),spec=ids.find(x=>x.id===id);
     if(!spec||stops.length<2)return false;
     if(this.active)this.exit(true);
     // A country-lens session needs to end before preserving tour's filter snapshot.
     this.beforeStart();
     this.saved=this.capture();this.active=true;document.body.classList.add('rs-tour-active');this.autoplay=false;this.steps=stops;this.index=0;this.id=id;
     this.transitioning=true;
     this.stage3.query='';this.stage3.country='';this.stage3.countryLensCategory=null;
     this.stage3.categories=new Set(Object.keys(global.RaspehrEntityData.CATEGORIES));
     $('entitySearch').value='';$('entityCountry').value='';this.stage3.syncCheckboxes();
     $('markerToggle').checked=true;this.markers.setVisible(true);
     $('rotation').checked=false;this.engine.setOption('rotation',false);
     this.stage3.refreshFilters();this.transitioning=false;
     this.go(0);
     const sheet=global.RaspehrMobileSheet;
     if(sheet?.getState?.().enabled)sheet.setSnap('collapsed');
     return true;
   }
   go(next){
     if(!this.active||!this.steps.length)return false;
     const index=Math.max(0,Math.min(this.steps.length-1,Number(next)));
     const row=this.steps[index];if(!row)return false;
     this.clearTimer();this.index=index;
     this.isNavigating=true;
     try{this.stage3.selectRecord(row);}finally{this.isNavigating=false;}
     if(global.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
       this.engine.cancelCameraFlight?.();
       this.engine.target.rx=row.lat*Math.PI/180;
       this.engine.target.ry=(-90-row.lon)*Math.PI/180;
     }
     this.render();if(this.autoplay)this.schedule();return true;
   }
   setAutoplay(value){
     this.autoplay=!!value && this.active;
     this.clearTimer();this.render();if(this.autoplay)this.schedule();
   }
   schedule(){
     if(!this.autoplay||!this.active)return;
     if(this.index>=this.steps.length-1){this.setAutoplay(false);return;}
     this.timer=global.setTimeout(()=>{this.timer=0;if(this.active&&this.autoplay)this.go(this.index+1);},13000);
   }
   clearTimer(){if(this.timer){global.clearTimeout(this.timer);this.timer=0;}}
   openDossier(){
     if(!this.active)return;
     this.setAutoplay(false);
     if(global.RaspehrStage4?.openSelected)global.RaspehrStage4.openSelected();
   }
   onExternalSelection(row){
     if(this.active&&!this.isNavigating){this.exit(false);}
   }
   exit(restore){
     if(!this.active)return;
     this.clearTimer();this.autoplay=false;this.active=false;document.body.classList.remove('rs-tour-active');this.hud.hidden=true;
     if(restore&&this.saved){
       const s=this.saved,e=this.engine;
       this.transitioning=true;
       this.stage3.query=s.query;this.stage3.country=s.country;this.stage3.countryLensCategory=s.countryLensCategory;
       this.stage3.categories=new Set(s.categories);
       $('entitySearch').value=s.query;$('entityCountry').value=s.country;
       const countryBtn=$('countryProfileBtn');if(countryBtn)countryBtn.disabled=!s.country;
       $('markerToggle').checked=s.markerVisible;this.markers.setVisible(s.markerVisible);
       this.stage3.syncCheckboxes();this.stage3.refreshFilters();
       if(s.selected){
         if(!this.stage3.categories.has(s.selected.category))this.stage3.categories.add(s.selected.category);
         this.stage3.pinSelected(s.selected);this.markers.select(s.selected,false);
       }
       e.cancelCameraFlight?.();
       e.globeGroup.rotation.x=s.camera.rx;e.globeGroup.rotation.y=s.camera.ry;
       e.target.rx=s.camera.rx;e.target.ry=s.camera.ry;
       e.camera.position.z=s.camera.distance;e.target.distance=s.camera.distance;
       if(e.dragVelocity){e.dragVelocity.x=0;e.dragVelocity.y=0;}
       this.stage3.refreshView(true);
       if(s.sheet?.enabled&&global.RaspehrMobileSheet?.setSnap){global.RaspehrMobileSheet.setSnap(s.sheet.snap||'half');}
       this.transitioning=false;
     }
     if(this.saved){$('rotation').checked=this.saved.rotation;this.engine.setOption('rotation',this.saved.rotation);}
     this.steps=[];this.saved=null;this.render();
   }
   render(){
     const running=this.active&&this.steps.length;
     this.hud.hidden=!running;
     const stepsBlock=$('raspehrTourStops');if(stepsBlock)stepsBlock.hidden=!running;
     if(!running){$('raspehrTourSteps')?.replaceChildren();return;}
     const row=this.steps[this.index],note=makeNote(row);
     const $set=(id,value)=>{const node=$(id);if(node)node.textContent=value;};
     $set('rsTourHudHeading',ids.find(t=>t.id===this.id)?.title||'تور کی‌بان');
     $set('rsTourHudProgress',nf(this.index+1)+' / '+nf(this.steps.length));
     $set('rsTourHudTitle',row.fa||row.en||'مکان ثبت‌شده');
     $set('rsTourHudMeta',[note.kind,note.place].filter(Boolean).join(' · '));
     let guidance='';
     if(this.id==='sites'){
       const hemisphere=row.lat>0?'شمالی':row.lat<0?'جنوبی':'استوا';
       guidance='عرض جغرافیایی ثبت‌شده: '+Math.abs(row.lat).toFixed(1)+'° '+hemisphere+'. موقعیت این پایگاه را با توقف بعدی مقایسه کنید.';
     }else if(this.id==='iran'){
       const labels=(row.categories||[]).map(cat=>global.RaspehrEntityData.CATEGORIES[cat]?.fa).filter(Boolean);
       guidance='حوزه ثبت‌شده: '+labels.join('، ')+'. این نقطه را در کنار سایر بخش‌های زنجیره صنعت فضایی ایران بررسی کنید.';
     }else{
       guidance='این بازیگر در دسته صنعت پرتاب و در '+note.place+' ثبت شده است؛ برای جزئیات فنی و سازمانی شناسنامه را باز کنید.';
     }
     $set('rsTourHudDescription',guidance+(note.precision==='مختصات با دقت تقریبی'?' · موقعیت تقریبی است.':''));
     const prev=$('rsTourPrevious'),next=$('rsTourNext'),autoplay=$('rsTourAutoplay');
     prev.disabled=this.index===0;next.disabled=this.index===this.steps.length-1;
     autoplay.textContent=this.autoplay?'مکث':'پخش خودکار';autoplay.setAttribute('aria-pressed',String(this.autoplay));
     const items=$('raspehrTourSteps');if(items){
       items.replaceChildren();this.steps.forEach((r,i)=>{
         const b=document.createElement('button');b.type='button';b.className='rs-tour-step';b.dataset.tourStop=String(i);b.setAttribute('aria-current',i===this.index?'step':'false');
         b.textContent=nf(i+1)+' · '+r.fa;items.appendChild(b);
       });
     }
   }
   dispose(){this.exit(false);this.observer?.disconnect();this.clearTimer();document.removeEventListener('visibilitychange',this.onVisibility);document.removeEventListener('keydown',this.onKey);$('globeMount')?.removeEventListener('pointerdown',this.onMapPointer);}
 }
 global.RaspehrGuidedTours={GuidedTour,chooseTourStops,makeNote,tourIds:ids};
})(window);
