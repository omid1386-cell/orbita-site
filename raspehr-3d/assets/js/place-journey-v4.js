/* RASPEHR V4 — lightweight journey between discovery and the canonical dossier.
 * Deliberately no new imagery, image loading, tracking or persistent storage.
 * The existing Stage3 controller remains the only owner of marker selection.
 */
(function(root,factory){
 'use strict';
 const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.RaspehrPlaceJourney=api;
})(typeof window!=='undefined'?window:null,function(root){
 'use strict';
 const $=id=>root.document.getElementById(id);
 const history=[];
 let catalog=null,goTo=null,current=null;
 function approximate(row){
   const note=String(row&&row.precision||'')+' '+String(row&&row.coordinateNote||'');
   return /approx|representative|reference|city|locality|region|area|campus|district|town|تقریبی|مرجع|نماینده|ناحیه|شهر|محوطه|پردیس/i.test(note);
 }
 function positionStatus(row){
   if(!row || !Number.isFinite(row.lat)||!Number.isFinite(row.lon))return {label:'مختصات ثبت نشده',note:'مکان را از شناسنامه اصلی بررسی کنید.',approximate:false};
   if(approximate(row))return {label:'نقطه مرجع تقریبی',note:'مختصات معادل محل دقیق ساختمان یا سکو نیست.',approximate:true};
   return {label:'مختصات ثبت‌شده',note:'دقت مکانی را در جزئیات و شناسنامه بررسی کنید.',approximate:false};
 }
 function formatCoords(row){
   if(!row || !Number.isFinite(row.lat)||!Number.isFinite(row.lon))return '';
   const digits=approximate(row)?2:6;
   return row.lat.toFixed(digits)+', '+row.lon.toFixed(digits);
 }
 // Distances represent coordinate proximity only; they never assert the
 // same building or an exact facility for approximate/reference coordinates.
 function distanceKm(a,b){
   if(!a||!b||![a.lat,a.lon,b.lat,b.lon].every(Number.isFinite))return Infinity;
   const toRad=Math.PI/180,dLat=(b.lat-a.lat)*toRad,dLon=(b.lon-a.lon)*toRad;
   const h=Math.sin(dLat/2)**2+Math.cos(a.lat*toRad)*Math.cos(b.lat*toRad)*Math.sin(dLon/2)**2;
   return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
 }
 function nearbyRecords(row,records){
   if(!row||!Array.isArray(records))return [];
   return records.filter(other=>other&&other.key!==row.key).map(other=>({row:other,distance:distanceKm(row,other)}))
     .filter(item=>item.distance<=25).sort((a,b)=>a.distance-b.distance||a.row.fa.localeCompare(b.row.fa,'fa'));
 }
 function renderNearby(){
   const section=$('atlasNearbyLocations'),list=$('atlasNearbyList');
   if(!section||!list)return;
   list.replaceChildren();section.hidden=true;
   // A new selection should never expose the nearby list ahead of the primary actions.
   if(section.tagName === 'DETAILS')section.open=false;
   if(!current||!catalog||!catalog.markers)return;
   const nearby=nearbyRecords(current,catalog.markers);
   if(!nearby.length)return;
   const colocated=nearby.filter(item=>item.distance<=.5);
   const shown=nearby.slice(0,5);
   const heading=$('atlasNearbyHeading'),count=$('atlasNearbyCount'),hint=$('atlasNearbyHint');
   if(heading)heading.textContent=colocated.length
     ?'مکان‌های هم‌موقعیت و نزدیک':'مکان‌های نزدیک این موقعیت';
   if(count)count.textContent=(nearby.length+1).toLocaleString('fa-IR')+' مکان شامل مکان انتخاب‌شده';
   if(hint)hint.textContent=approximate(current)||shown.some(item=>approximate(item.row))
     ?'نزدیکی بر اساس نقاط مرجع جغرافیایی است، نه لزوما مجاورت ساختمان‌ها.'
     :'نزدیکی بر اساس مختصات ثبت‌شده محاسبه شده است.';
   for(const item of shown){
     const button=root.document.createElement('button');button.type='button';button.className='atlas-nearby-item';
     const title=root.document.createElement('strong');title.textContent=item.row.fa;
     const sub=root.document.createElement('small');
     const position=item.distance<=.5?'مختصات بسیار نزدیک':item.distance<1?'کمتر از یک کیلومتر':item.distance.toLocaleString('fa-IR',{maximumFractionDigits:1})+' کیلومتر فاصله مختصاتی';
     sub.textContent=position;
     const arrow=root.document.createElement('span');arrow.textContent='‹';arrow.setAttribute('aria-hidden','true');
     button.append(title,sub,arrow);
     button.setAttribute('aria-label','مشاهده مکان '+item.row.fa);
     button.addEventListener('click',()=>{if(goTo)goTo(item.row);});
     list.appendChild(button);
   }
   if(nearby.length>shown.length){
     const note=root.document.createElement('small');note.className='atlas-nearby-more';
     note.textContent='۵ مکان نزدیک‌تر از '+(nearby.length).toLocaleString('fa-IR')+' مکان مرتبط نمایش داده شده است.';
     list.appendChild(note);
   }
   section.hidden=false;
 }
 function renderHistory(){
   const section=$('atlasRecentLocations'),list=$('atlasRecentList');
   if(!section||!list)return;
   section.hidden=history.length===0;list.replaceChildren();
   history.forEach(key=>{
     const row=catalog&&catalog.markers.find(item=>item.key===key);
     if(!row)return;
     const b=root.document.createElement('button');b.type='button';b.className='atlas-recent-item';
     b.setAttribute('aria-label','بازگشت به '+row.fa);
     const name=root.document.createElement('strong');name.textContent=row.fa;
     const loc=root.document.createElement('small');loc.textContent=[row.countryFa||row.country,row.cityFa||row.city].filter(Boolean).join('، ');
     b.append(name,loc);
     b.addEventListener('click',()=>{if(goTo)goTo(row);});
     list.appendChild(b);
   });
 }
 function select(row){
   current=row||null;
   const position=$('atlasLocationPosition'),note=$('atlasLocationPositionNote');
   if(current){
     const state=positionStatus(current);
     if(position){position.textContent=state.label;position.classList.toggle('is-approximate',state.approximate);}
     if(note)note.textContent=state.note;
     if(catalog){
       const i=history.indexOf(current.key);if(i>=0)history.splice(i,1);
       history.unshift(current.key);if(history.length>5)history.pop();
       renderHistory();
     }
   }else{
     if(position)position.textContent='';if(note)note.textContent='';
   }
   renderNearby();
   const feedback=$('atlasPlaceActionStatus');if(feedback)feedback.textContent='';
   if(current && root && typeof root.dispatchEvent==='function' && typeof root.CustomEvent==='function'){
     root.dispatchEvent(new root.CustomEvent('raspehr:place-selected',{detail:{key:current.key}}));
   }
 }
 async function copyCoords(){
   const feedback=$('atlasPlaceActionStatus'),value=formatCoords(current);
   if(!feedback)return false;
   if(!value){feedback.textContent='مختصات معتبری برای کپی در دسترس نیست.';return false;}
   try{
     if(!root.navigator.clipboard||typeof root.navigator.clipboard.writeText!=='function')throw new Error('clipboard unsupported');
     await root.navigator.clipboard.writeText(value);
     feedback.textContent='مختصات کپی شد.';return true;
   }catch(_){
     // In non-secure environments avoid pretending that copy worked.
     feedback.textContent='کپی خودکار در این مرورگر ممکن نشد؛ مختصات را از بخش جزئیات انتخاب و کپی کنید.';
     const details=$('selectedLocationCoordinates')&&$('selectedLocationCoordinates').closest('details');
     if(details)details.open=true;
     return false;
   }
 }
 function backToExplore(){
   const sheet=root.RaspehrMobileSheet;
   if(sheet){
     if(sheet.getState&&sheet.getState().enabled)sheet.setTab('filters',{snap:'half'});
     else {sheet.setDesktopCollapsed(false);sheet.setSection('explore');}
   }
   const input=$('entitySearch');
   if(input)input.focus({preventScroll:true});
 }
 function connect(data,navigate){
   catalog=data||null;goTo=typeof navigate==='function'?navigate:null;
   if(current&&current.key&&catalog&&catalog.markers.some(row=>row.key===current.key)){
     history.unshift(current.key);
   }
   renderHistory();renderNearby();
 }
 function clearRecent(){history.splice(0);renderHistory();}
 const doc=root&&root.document;
 if(doc){
   const copy=$('atlasCopyCoordinates'),back=$('atlasBackToExplore'),clear=$('atlasRecentClear');
   if(copy)copy.addEventListener('click',copyCoords);
   if(back)back.addEventListener('click',backToExplore);
   if(clear)clear.addEventListener('click',clearRecent);
 }
 return {select,connect,positionStatus,formatCoords,distanceKm,nearbyRecords,copyCoords,backToExplore,clearRecent,getRecentKeys:()=>history.slice()};
});
