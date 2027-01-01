/* Keyban v74 — seamless 2D <-> 3D. The two views are one camera: while the 2D map zooms out, the
 * (already running) globe is slaved to the map's centre+zoom every frame, and fades in when both show
 * the same scale. Returning does the reverse: the map is placed at the scale the globe had, then the
 * globe fades away. Also builds the persistent "2D | 3D" switch. */
(function(global){
 'use strict';
 if(global.RASPEHR_PROFILE_EMBEDDED)return;
 const doc=global.document,view=doc.getElementById('view-map'),overlay=doc.getElementById('raspehr3dOverlay'),frame=doc.getElementById('raspehrStage5Frame');
 if(!view||!overlay||!frame)return;
 const R=1.72,DEG=Math.PI/180;
 const reduced=()=>global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 let run=null,listeners=null;
 function child(){try{return frame.contentWindow&&frame.contentWindow.RaspehrStage5Child;}catch(_){return null;}}
 function endDistanceZoom(lat){ // 2D zoom at which the globe sits at its default home distance (~5.3)
  const H=overlay.clientHeight||view.clientHeight||800,h=5.3-R;
  const px=R*DEG*H/(2*Math.tan(21*DEG)*h);
  return Math.log2(px*Math.max(.2,Math.cos(lat*DEG))*360/512);
 }
 function stagePad(){const c=child(),r=c&&c.stageRect&&c.stageRect();if(!r||!r.w)return {left:0,right:0,top:0,bottom:0};
  return {left:Math.max(0,Math.round(r.l)),top:Math.max(0,Math.round(r.t)),right:Math.max(0,Math.round(r.W-r.l-r.w)),bottom:Math.max(0,Math.round(r.H-r.t-r.h))};}
 const ZERO={left:0,right:0,top:0,bottom:0};
 function follow(){
  const m=global.map,c=child();if(!m||!c||!c.follow)return false;
  const ctr=m.getCenter();c.follow(ctr.lat,ctr.lng,m.getZoom());return true;
 }
 function stopRun(){
  if(!run)return;
  const m=global.map;
  if(m&&listeners){m.off('move',listeners.move);m.off('moveend',listeners.end);}
  listeners=null;global.clearTimeout(run.timer);run=null;
 }
 function clearFx(){overlay.style.transition='';overlay.style.opacity='';doc.body.classList.remove('kb-xf-running');}
 const api={
  enabled(){return !!global.map&&!reduced();},
  /** 2D -> 3D. onDone runs when the globe fully owns the screen. */
  enter(ctx){
   stopRun();const m=global.map;
   overlay.hidden=false;overlay.style.transition='';overlay.style.opacity='0';doc.body.classList.add('kb-xf-running');
   const z0=m.getZoom(),lat0=m.getCenter().lat,zEnd=Math.min(z0,Math.max(1.2,endDistanceZoom(lat0)));
   const dur=Math.round(Math.min(1250,Math.max(520,520+160*Math.max(0,z0-zEnd))));
   run={kind:'in',z0,zEnd,ctx,start:performance.now(),dur,faded:false};
   const fade=p=>{if(!ctx.isReady())return;overlay.style.opacity=String(smooth(.32,.95,p));};
   const progress=()=>z0-zEnd<.05?1:Math.min(1,Math.max(0,(z0-m.getZoom())/(z0-zEnd)));
   listeners={move(){follow();fade(progress());},end(){finish();}};
   const finish=()=>{
    if(!run||run.kind!=='in')return;
    const c=run.ctx;follow();
    const done=()=>{if(!run)return;stopRun();clearFx();c.onDone();};
    if(c.isReady()){overlay.style.transition='opacity .22s ease';overlay.style.opacity='1';run.timer=global.setTimeout(done,240);}
    else{run.waiting=true;} // onReady() will finish
   };
   m.on('move',listeners.move);m.on('moveend',listeners.end);
   follow();const pad=stagePad();
   if(z0-zEnd<.05){m.easeTo({pitch:0,bearing:0,padding:pad,duration:dur,essential:true});}
   else m.easeTo({zoom:zEnd,pitch:0,bearing:0,padding:pad,duration:dur,easing:ease,essential:true});
  },
  /** the globe reported ready while the opening run was waiting for it */
  onReady(){
   if(!run||run.kind!=='in')return;
   follow();
   if(run.waiting){const c=run.ctx;overlay.style.transition='opacity .45s ease';overlay.style.opacity='1';
    run.timer=global.setTimeout(()=>{if(!run)return;stopRun();clearFx();c.onDone();},470);}
  },
  /** 3D -> 2D. pose = {lat,lon,zoom} from the globe (may be null). */
  exit(pose,ctx){
   stopRun();const m=global.map;
   overlay.hidden=false;overlay.style.transition='';overlay.style.opacity='1';doc.body.classList.add('kb-xf-running');
   if(m&&pose&&isFinite(pose.lat)&&isFinite(pose.lon)&&isFinite(pose.zoom)){
    try{m.jumpTo({center:[pose.lon,pose.lat],zoom:Math.min(Math.max(pose.zoom,m.getMinZoom?m.getMinZoom():0),18),pitch:0,bearing:0,padding:stagePad()});}catch(_){}
   }
   try{m&&m.resize();}catch(_){}
   void overlay.offsetWidth;
   run={kind:'out',ctx};
   overlay.style.transition='opacity .5s ease';overlay.style.opacity='0';
   run.timer=global.setTimeout(()=>{stopRun();clearFx();ctx.onDone();try{m&&m.easeTo({padding:ZERO,duration:420,essential:true});}catch(_){}},520);
  },
  cancel(){stopRun();clearFx();}
 };
 global.KeybanXfade=api;

 /* ---- persistent 2D | 3D switch ---- */
 const L={fa:['۲بعدی','۳بعدی','نمای نقشه'],en:['2D','3D','Map view'],ar:['ثنائي','ثلاثي','عرض الخريطة']};
 const ico2='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3.5 6.2v13.3L9 17.3l6 2.2 5.5-2.2V4L15 6.2 9 4z"/><path d="M9 4v13.3M15 6.2v13.3"/></svg>';
 const ico3='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5"/><path d="M3.6 12h16.8M5 7.5h14M5 16.5h14"/></svg>';
 const sw=doc.createElement('div');sw.id='kbModeSwitch';sw.className='kb-mode-switch';sw.setAttribute('role','group');
 sw.innerHTML='<button type="button" data-mode="2d" aria-pressed="true">'+ico2+'<span></span></button><button type="button" data-mode="3d" aria-pressed="false">'+ico3+'<span></span></button>';
 view.appendChild(sw);
 function label(){
  const lang=(doc.documentElement.lang||'fa').slice(0,2),t=L[lang]||L.fa;
  sw.setAttribute('aria-label',t[2]);sw.querySelector('[data-mode="2d"] span').textContent=t[0];sw.querySelector('[data-mode="3d"] span').textContent=t[1];
 }
 label();
 if(global.MutationObserver)new MutationObserver(label).observe(doc.documentElement,{attributes:true,attributeFilter:['lang']});
 function sync(){
  const on=!!(global.RaspehrStage5Switch&&global.RaspehrStage5Switch.isActive());
  sw.querySelector('[data-mode="2d"]').setAttribute('aria-pressed',String(!on));
  sw.querySelector('[data-mode="3d"]').setAttribute('aria-pressed',String(on));
  sw.dataset.mode=on?'3d':'2d';
 }
 sw.addEventListener('click',e=>{
  const b=e.target.closest('button[data-mode]');if(!b)return;
  const S=global.RaspehrStage5Switch;if(!S)return;
  const want=b.dataset.mode==='3d';if(want===S.isActive())return;
  want?S.activate():S.deactivate();
 });
 ['pointerenter','focus','touchstart'].forEach(ev=>sw.addEventListener(ev,()=>{const S=global.RaspehrStage5Switch;S&&S.warm&&S.warm();},{passive:true}));
 global.addEventListener('keyban:mode-changed',sync);
 sync();
 /* shared link ?k3=… → open the 3D view; the 3D page restores the rest (keyban-deeplink.js) */
 try{if(new URL(location.href).searchParams.get('k3')){let n=0;const iv=setInterval(()=>{const S=global.RaspehrStage5Switch;if(S&&S.activate){clearInterval(iv);if(!S.isActive())S.activate()}else if(++n>60)clearInterval(iv)},500)}}catch(e){}
})(window);
