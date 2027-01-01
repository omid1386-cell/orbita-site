/* RASPEHR Stage 03 — Explorer UI, globe projection, adaptive clustering and country selection.
 * All canonical JSON files and 2D map components remain read-only.
 */
(function(global){
 'use strict';
 const $=id=>document.getElementById(id);
 const format=n=>n.toLocaleString('fa-IR');
 function clusterFitDistance(cluster,engine){
   const members=cluster && Array.isArray(cluster.members) ? cluster.members : [];
   if(members.length<2)return 3.55;
   const toUnit=(row)=>{
     const lat=row.lat*Math.PI/180,lon=row.lon*Math.PI/180;
     return {x:Math.cos(lat)*Math.cos(lon),y:Math.sin(lat),z:-Math.cos(lat)*Math.sin(lon)};
   };
   const center=toUnit(cluster);
   let angle=0;
   for(const row of members){
     const p=toUnit(row);
     const dot=Math.max(-1,Math.min(1,center.x*p.x+center.y*p.y+center.z*p.z));
     angle=Math.max(angle,Math.acos(dot));
   }
   const radius=1.72,vertical=(engine.camera.fov||42)*Math.PI/360;
   const aspect=engine.camera.aspect||1;
   const horizontal=Math.atan(Math.tan(vertical)*aspect);
   const safeHalf=Math.max(0.09,Math.min(vertical,horizontal)*0.76);
   const distance=radius*Math.cos(angle)+radius*Math.sin(angle)/Math.tan(safeHalf)+0.14;
   return Math.max(2.15,Math.min(6.8,distance));
 }
 class Controller {
   constructor(engine,markers,catalog,showEntity){
     this.engine=engine;this.markers=markers;this.catalog=catalog;this.showEntityCallback=showEntity;
     this.explore=global.RaspehrEntityExplore;
     this.categories=new Set(['agency','site']);
     this.query='';this.country='';this.filtered=[];this.searchMatches=[];this.view=null;this.timer=null;
     this.lastCamera='';this.lastClusterAt=0;this.pinnedKey='';this.clusterPointerHeld=false;this.clusterHoldUntil=0;this.overlay=document.createElement('div');
     this.overlay.id='clusterOverlay';this.overlay.className='cluster-overlay';
     $('globeMount').appendChild(this.overlay);
     this.initialize();
     this.removeFrameObserver=this.engine.addFrameObserver
       ? this.engine.addFrameObserver(()=>this.positionClusters()) : null;
   }
   initialize(){
     const defs=global.RaspehrEntityData.CATEGORIES;
     const countryList=$('entityCountry');
     for(const country of this.explore.countries(this.catalog.all)){
       const option=document.createElement('option');option.value=country.value;option.textContent=country.label;
       countryList.appendChild(option);
     }
     const legend=$('entityLegend');legend.replaceChildren();
     for(const [key,def] of Object.entries(defs)){
       const label=document.createElement('label');label.className='legend-item';
       const input=document.createElement('input');input.type='checkbox';input.value=key;input.checked=this.categories.has(key);
       input.className='category-checkbox';input.setAttribute('aria-label',def.fa);
       const dot=document.createElement('span');dot.className='legend-dot';
       dot.style.setProperty('--dot','#'+def.color.toString(16).padStart(6,'0'));
       const text=document.createElement('span');
       text.textContent=def.fa+' ('+format(this.catalog.roles[key]||0)+')';
       label.append(input,dot,text);legend.append(label);
       input.addEventListener('change',()=>{
         if(input.checked)this.categories.add(key);else this.categories.delete(key);
         this.refreshFilters();
       });
     }
     let debounce;
     $('entitySearch').addEventListener('input',event=>{
       this.query=event.target.value;
       clearTimeout(debounce);debounce=setTimeout(()=>this.refreshFilters(),120);
     });
     $('entitySearch').addEventListener('keydown',event=>{
       if(event.key==='Enter' && this.searchMatches.length){event.preventDefault();this.selectRecord(this.searchMatches[0]);}
     });
     countryList.addEventListener('change',event=>{
       this.country=event.target.value;this.refreshFilters();
       if(this.country && this.searchMatches.length){
         const center=this.explore.centralGeo(this.searchMatches);
         if(typeof this.engine.flyToGeo==='function')this.engine.flyToGeo(center.lat,center.lon,4.0,{duration:1250});
         else this.markers.focus(center);
       }
     });
     $('categoryAll').addEventListener('click',()=>{this.categories=new Set(Object.keys(defs));this.syncCheckboxes();this.refreshFilters();});
     $('categoryNone').addEventListener('click',()=>{this.categories.clear();this.syncCheckboxes();this.refreshFilters();});
     $('entityClear').addEventListener('click',()=>{
       $('entitySearch').value='';$('entityCountry').value='';this.query='';this.country='';
       // Search and globe layers are independent in V24. Clearing one does
       // not silently rewrite the 14 chosen map categories.
       this.refreshFilters();
     });
     $('clusterFocusBtn').addEventListener('click',()=>{
       if(this.activeCluster)this.focusCluster(this.activeCluster);
     });
     $('markerToggle').addEventListener('change',()=>{
       this.overlay.hidden=!$('markerToggle').checked;
       this.refreshView(true);
     });
     this.refreshFilters();
     this.timer=global.setInterval(()=>{
       if(document.hidden || this.engine.stopped || this.engine.active===false)return;
       this.refreshView(false);
     },220);
   }
   syncCheckboxes(){
     document.querySelectorAll('.category-checkbox').forEach(checkbox=>{checkbox.checked=this.categories.has(checkbox.value);});
   }
   refreshFilters(){
     const selectionCount=$('atlasLayerSelectionCount');
     if(selectionCount)selectionCount.textContent= this.categories.size.toLocaleString('fa-IR')+' دسته از '+Object.keys(global.RaspehrEntityData.CATEGORIES).length.toLocaleString('fa-IR')+' دسته نقشه فعال است';
     this.filtered=this.explore.filter(this.catalog.markers,{
       query:this.query,country:this.country,categories:[...this.categories]
     });
     this.clusterPointerHeld=false;this.clusterHoldUntil=0;
     const card=$('entityCard');card.hidden=true;
     $('clusterCard').hidden=true;this.activeCluster=null;this.pinnedKey='';
     this.markers.clearSelection();
     this.showEntityCallback(null);
     this.populateResults();this.lastCamera='';this.refreshView(true);
   }
   populateResults(){
     const results=$('entityResults');results.replaceChildren();
     // Search independently across all 420 mapped records, even when its
     // category is currently hidden on the globe by the Layers tab.
     this.searchMatches=this.explore.filter(this.catalog.markers,{query:this.query,country:this.country,
       categories:this.countryLensCategory?[this.countryLensCategory]:undefined});
     const shouldShow=this.query.trim().length>0 || !!this.country;
     results.hidden=!shouldShow;
     if(!shouldShow)return;
     const visible=this.searchMatches.slice(0,24);
     if(!visible.length){
       const empty=document.createElement('p');empty.className='entity-note';empty.textContent='موردی مطابق این فیلترها پیدا نشد.';results.appendChild(empty);return;
     }
     for(const row of visible){
       const button=document.createElement('button');button.type='button';button.className='entity-result';
       const name=document.createElement('strong');name.textContent=row.fa;
       const subtitle=document.createElement('small');
       subtitle.textContent=[row.countryFa||row.country,row.cityFa||row.city,(row.precision||'').startsWith('approximate')?'نشانگر تقریبی':null].filter(Boolean).join(' · ');
       button.append(name,subtitle);button.addEventListener('click',()=>this.selectRecord(row));results.appendChild(button);
     }
     if(this.searchMatches.length>visible.length){
       const note=document.createElement('p');note.className='entity-note';
       note.textContent='فقط '+format(visible.length)+' نتیجه نخست نمایش داده شده است؛ جست‌وجو را دقیق‌تر کنید.';
       results.appendChild(note);
     }
   }
   cameraSignature(){
     const g=this.engine.globeGroup.rotation,c=this.engine.camera;
     const bounds=this.engine.renderer.domElement.getBoundingClientRect();
     return [g.x,g.y,c.position.z,bounds.width,bounds.height].map(n=>Math.round(n*20)).join(',');
   }
   projector(edgePadding=0){
     this.engine.scene.updateMatrixWorld(true);
     this.engine.camera.updateMatrixWorld(true);
     const box=this.engine.renderer.domElement.getBoundingClientRect();
     const context=this.markers.createProjectionContext(box);
     return row=>this.markers.projectAnchor(row,box,edgePadding,context);
   }
   positionClusters(){
     if(this.overlay.hidden || !this.view)return;
     const project=this.projector(21);
     // v74: bubbles must not show through (blurred, translucent) toolbar/zoom buttons; hide any
     // bubble whose centre falls under floating chrome. Rects are cached for 350 ms.
     const nowT=performance.now();
     if(!this._chromeAt||nowT-this._chromeAt>350){
       this._chromeAt=nowT;
       const host=this.engine.renderer.domElement.getBoundingClientRect();
       this._chrome=['.atlas-zoom-tools','#mobileMapShortcuts','#atlasPanelOpen','#stage5BackToMap','.atlas-globe-toolbar > button']
         .flatMap(q=>[...document.querySelectorAll(q)]).filter(n=>!n.hidden&&n.getClientRects().length)
         .map(n=>{const r=n.getBoundingClientRect();return {l:r.left-host.left-16,t:r.top-host.top-16,r:r.right-host.left+16,b:r.bottom-host.top+16};})
         .filter(r=>r.r>r.l&&r.b>r.t);
     }
     const chrome=this._chrome||[];
     for(const button of this.overlay.children){
       const cluster=button.clusterRecord;
       if(!cluster)continue;
       const at=project(cluster.anchor||cluster);
       const visible=!!at && !chrome.some(r=>at.x>r.l&&at.x<r.r&&at.y>r.t&&at.y<r.b);
       // Never allow an old screen-space bubble to linger over space after a
       // spin, zoom or crossing the limb of the globe.
       if(button.hidden===visible)button.hidden=!visible;
       if(visible){
         // Pixel quantization avoids forcing style/layout recalculation for
         // sub-pixel camera jitter or stationary frames.
         // v74: compositor-driven sub-pixel placement (1/8 px). Integer left/top snapped
         // the bubbles to whole pixels, so during slow auto-rotation they stepped while
         // the GPU-drawn globe moved smoothly. The CSS keeps translate(-50%,-50%).
         const x=Math.round(at.x*8)/8,y=Math.round(at.y*8)/8;
         if(button._raspehrX!==x||button._raspehrY!==y){
           if(button._raspehrX===undefined){button.style.left='0px';button.style.top='0px';}
           button.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
           button._raspehrX=x;button._raspehrY=y;
         }
       }
     }
   }
   refreshView(force){
     if(!$('markerToggle').checked){
       this.overlay.replaceChildren();this.overlay.hidden=true;
       const list=$('atlasDiscoverList'),count=$('atlasDiscoverCount');
       if(list)list.replaceChildren();if(count)count.textContent='نمایش نشانگرها غیرفعال است';
       this._atlasVisibleKey=null;return;
     }
     const now=performance.now(), signature=this.cameraSignature();
     if(!force){
       if(this.clusterPointerHeld || now<this.clusterHoldUntil)return;
       if(signature===this.lastCamera)return;
       // Do not rebuild cluster membership during a drag, pinch or momentum
       // rotation; existing cluster anchors still move every rendered frame.
       const inputActive=this.engine.controls && this.engine.controls.size>0;
       const v=this.engine.dragVelocity||{x:0,y:0};
       const spinning=Math.hypot(v.x,v.y)>0.025;
       const turning=Math.abs(this.engine.target.rx-this.engine.globeGroup.rotation.x)>0.018
         || Math.abs(Math.atan2(Math.sin(this.engine.target.ry-this.engine.globeGroup.rotation.y),
                               Math.cos(this.engine.target.ry-this.engine.globeGroup.rotation.y)))>0.018;
       const timed=now-this.lastClusterAt>=1600;
       if(inputActive || spinning || (turning && !timed))return;
       if(!timed && now-this.lastClusterAt<350)return;
     }
     this.lastCamera=signature;this.lastClusterAt=now;
     const project=this.projector(4);
     // Larger mobile grouping radius reduces clutter on small screens.
     const width=this.engine.renderer.domElement.getBoundingClientRect().width;
     const close=this.engine.camera.position.z<2.9;
     const radius=width<600?(close?44:68):(close?34:56);
     const pinned=this.pinnedKey?this.filtered.find(row=>row.key===this.pinnedKey):null;
     const clusterRows=pinned?this.filtered.filter(row=>row.key!==pinned.key):this.filtered;
     const view=this.explore.cluster(clusterRows,project,radius);
     if(pinned){
       view.singles.push(pinned);
       if(project(pinned))view.visibleCount+=1;
     }
     this.view=view;
     this.markers.setDisplay(view.singles,view.clusters);
     this.showClusters(view);
     this.positionClusters();
     $('entityResultCount').textContent=(this.query.trim()||this.country?format(this.searchMatches.length)+' نتیجه جستجو در کل اطلس · ':'')+format(this.filtered.length)+' مکان روی لایه‌های فعال · '+format(view.visibleCount)+' در نمای فعلی کره';
     this.renderExploreVisible(view,project);
   }
   renderExploreVisible(view,project){
     const list=$('atlasDiscoverList'),count=$('atlasDiscoverCount');
     if(!list||!count)return;
     count.textContent=format(view.visibleCount)+' مکان قابل مشاهده';
     const rect=this.engine.renderer.domElement.getBoundingClientRect();
     const cx=rect.width/2,cy=rect.height/2;
     const candidates=[];
     for(const row of view.singles){
       const at=project(row);
       if(!at)continue;
       candidates.push({key:row.key,record:row,x:at.x,y:at.y});
     }
     for(const cluster of view.clusters){
       if(!cluster.anchor)continue;
       candidates.push({key:cluster.key,record:cluster,x:cluster.x,y:cluster.y});
     }
     candidates.sort((a,b)=>((a.x-cx)**2+(a.y-cy)**2)-((b.x-cx)**2+(b.y-cy)**2));
     const chosen=candidates.slice(0,5);
     const key=chosen.map(item=>item.key).join('::');
     if(key===this._atlasVisibleKey)return;
     this._atlasVisibleKey=key;
     list.replaceChildren();
     if(!chosen.length){
       const empty=document.createElement('p');empty.className='atlas-discover-empty';
       empty.textContent='در این نما نشانگری دیده نمی‌شود. کره را بچرخانید یا از بخش لایه‌ها، دسته‌های دیگر را فعال کنید.';
       list.appendChild(empty);return;
     }
     for(const item of chosen){
       const row=item.record;
       const button=document.createElement('button');button.type='button';button.className='atlas-discover-result';
       const copy=document.createElement('span');copy.className='atlas-discover-result-copy';
       const name=document.createElement('strong');
       name.textContent=row.isCluster?format(row.count)+' مکان در یک محدوده':row.fa;
       const desc=document.createElement('small');
       desc.textContent=row.isCluster?'مشاهده مکان‌های این خوشه':([row.cityFa||row.city,row.countryFa||row.country].filter(Boolean).join('، ')||'نمایش مکان روی کره');
       copy.append(name,desc);
       const icon=document.createElement('span');icon.className='atlas-discover-result-arrow';icon.setAttribute('aria-hidden','true');icon.textContent='‹';
       button.append(copy,icon);
       button.setAttribute('aria-label',row.isCluster?'مشاهده '+format(row.count)+' مکان در خوشه':'مشاهده '+row.fa);
       button.addEventListener('click',()=>row.isCluster?this.selectCluster(row):this.selectRecord(row));
       list.appendChild(button);
     }
   }
   showClusters(view){
     this.overlay.hidden=false;
     // Reuse cluster controls across frames so a pointerdown remains attached
     // to the same DOM element until pointerup (avoids lost clicks on moving globe).
     const old=new Map([...this.overlay.children].map(el=>[el.dataset.key,el]));
     for(const cluster of view.clusters){
       if(!cluster.anchor)continue;
       let button=old.get(cluster.key);
       if(button){old.delete(cluster.key);}
       else{
         button=document.createElement('button');button.type='button';
         button.className='cluster-bubble';button.dataset.key=cluster.key;
         button.addEventListener('pointerdown',event=>{
           event.stopPropagation();
           this.clusterPointerHeld=true;
           this.clusterHoldUntil=performance.now()+450;
           // Capture release even if a finger slides away from the bubble.
           try{button.setPointerCapture(event.pointerId);}catch(_){/* fallback to cancel */}
           // v12: a drag that starts on a bubble must still rotate the globe (was a dead zone)
           button._kbDrag={id:event.pointerId,x:event.clientX,y:event.clientY,fwd:false,type:event.pointerType};
         });
         button.addEventListener('pointermove',event=>{
           const d=button._kbDrag;if(!d||d.id!==event.pointerId)return;
           const canvas=this.engine&&this.engine.renderer&&this.engine.renderer.domElement;if(!canvas)return;
           const mk=(type,x,y)=>new PointerEvent(type,{pointerId:event.pointerId,pointerType:d.type,isPrimary:true,button:0,buttons:1,clientX:x,clientY:y,bubbles:true});
           if(!d.fwd){
             if(Math.hypot(event.clientX-d.x,event.clientY-d.y)<9)return;
             d.fwd=true;button._kbSuppressClick=true;canvas.dispatchEvent(mk('pointerdown',d.x,d.y));
           }
           canvas.dispatchEvent(mk('pointermove',event.clientX,event.clientY));
         });
         const release=event=>{
           event.stopPropagation();
           const d=button._kbDrag;
           if(d&&d.fwd){const canvas=this.engine&&this.engine.renderer&&this.engine.renderer.domElement;
             if(canvas)canvas.dispatchEvent(new PointerEvent('pointerup',{pointerId:d.id,pointerType:d.type,isPrimary:true,button:0,clientX:event.clientX,clientY:event.clientY,bubbles:true}));}
           button._kbDrag=null;
           this.clusterPointerHeld=false;
           this.clusterHoldUntil=performance.now()+300;
           this.lastCamera='';
         };
         button.addEventListener('pointerup',release);
         button.addEventListener('pointercancel',release);
         button.addEventListener('lostpointercapture',release);
         button.addEventListener('click',()=>{if(button._kbSuppressClick){button._kbSuppressClick=false;return;}this.selectCluster(button.clusterRecord);});
         this.overlay.appendChild(button);
       }
       button.clusterRecord=cluster;
       button.textContent=format(cluster.count);
       const roles=new Set((cluster.members||[]).map(row=>row.category));
       const dominant=roles.size===1?[...roles][0]:null;
       const palette=global.RaspehrEntityData.CATEGORIES;
       const accent=dominant&&palette[dominant]?'#'+palette[dominant].color.toString(16).padStart(6,'0'):'#d4b781';
       button.style.setProperty('--cluster-accent',accent);
       button.dataset.density=cluster.count>=25?'high':cluster.count>=8?'medium':'low';
       button.dataset.mixed=String(roles.size!==1);
       button.classList.toggle('is-selected',!!(this.activeCluster&&this.activeCluster.key===cluster.key));
       button.setAttribute('aria-pressed',String(!!(this.activeCluster&&this.activeCluster.key===cluster.key)));
       button.title=format(cluster.count)+' مکان؛ برای تمرکز روی محدوده و مشاهده اعضا کلیک کنید';
       button.setAttribute('aria-label',button.title);
       // The geographic anchor is projected each render frame by positionClusters().
     }
     old.forEach(button=>button.remove());
   }
   showCluster(cluster){
     this.activeCluster=cluster;
     $('entityCard').hidden=true;
     $('clusterCard').hidden=false;
     $('clusterFocusBtn').textContent='تمرکز دوباره روی این خوشه';
     $('clusterSummary').textContent='خوشه شامل '+format(cluster.count)+' مکان';
     const list=$('clusterMembers');list.replaceChildren();
     for(const row of cluster.members.slice(0,28)){
       const btn=document.createElement('button');btn.type='button';btn.className='entity-result';
       btn.textContent=row.fa;btn.addEventListener('click',()=>this.selectRecord(row));list.appendChild(btn);
     }
     $('clusterMore').textContent=cluster.members.length>28?'برای مشاهده همه '+format(cluster.members.length)+' مورد، بزرگ‌نمایی یا فیلتر جست‌وجو را محدودتر کنید.':'';
   }
   hideCluster(){$('clusterCard').hidden=true;this.activeCluster=null;}
   selectCluster(cluster){
     if(!cluster)return;
     this.pinnedKey='';
     this.markers.clearSelection();
     $('entityCard').hidden=true;
     this.showEntityCallback(null);
     this.showCluster(cluster);
     this.focusCluster(cluster);
   }
   focusCluster(cluster){
     if(!cluster)return;
     const distance=clusterFitDistance(cluster,this.engine);
     if(typeof this.engine.flyToGeo==='function')this.engine.flyToGeo(cluster.lat,cluster.lon,distance,{duration:1350});
     else this.markers.focus(cluster);
     this.lastCamera='';
   }
   pinSelected(row){
     if(!row||!row.key)return;
     this.pinnedKey=row.key;
     this.lastCamera='';
     this.refreshView(true);
   }
   selectRecord(row){
     if(!row)return;
     // The search can return a company whose layer is hidden. Make only its
     // required category visible before selecting, without resetting filters.
     if(!this.filtered.some(item=>item.key===row.key)){
       if(!(row.categories||[]).some(cat=>this.categories.has(cat)))this.categories.add(row.category);
       this.syncCheckboxes();this.refreshFilters();
     }
     this.hideCluster();
     this.pinnedKey=row.key;
     this.markers.select(row,true);
     $('entitySearch').blur();
   }
   clearSelected(){
     this.pinnedKey='';
     this.markers.clearSelection();
     $('entityCard').hidden=true;
     this.hideCluster();
     this.showEntityCallback(null);
     this.lastCamera='';
     this.refreshView(true);
   }
   getState(){return {query:this.query,country:this.country,categories:[...this.categories],markerVisible:$('markerToggle').checked};}
   applyState(state){
     const s=global.RaspehrStage5State.normalize(state);
     this.query=s.query;this.country=[...$('entityCountry').options].some(opt=>opt.value===s.country)?s.country:'';
     this.categories=new Set(s.categories);
     $('entitySearch').value=this.query;$('entityCountry').value=this.country;
     $('markerToggle').checked=s.markerVisible;this.markers.setVisible(s.markerVisible);
     this.syncCheckboxes();this.refreshFilters();
     $('countryProfileBtn').disabled=!this.country;
     return s;
   }
   dispose(){if(this.timer){global.clearInterval(this.timer);this.timer=null;}if(this.removeFrameObserver)this.removeFrameObserver();this.clusterPointerHeld=false;this.overlay.remove();}
 }
 global.RaspehrStage3={Controller,clusterFitDistance};
})(window);
