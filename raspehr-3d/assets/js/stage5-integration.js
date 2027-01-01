/* Stage 05 — strictly same-origin state exchange with main 2D view. */
(function(global){
 'use strict';
 const embedded=new URLSearchParams(global.location.search).get('raspehr_3d_embedded')==='1' && global.parent!==global;
 if(!embedded)return;
 const origin=global.location.origin,model=global.RaspehrStage5State;
 let engine=null,controller=null,catalog=null,latest=0;
 const back=global.document.getElementById('stage5BackToMap');
 back.hidden=false;
 function reply(type,fields){global.parent.postMessage(Object.assign({channel:'RASPEHR_STAGE5',type},fields||{}),origin);}
 function current(){
  const g=engine.target,scale=180/Math.PI;
  // A snapshot mid-flight must reflect the pose actually on screen, not the
  // future target: otherwise returning to 2D causes a geographic jump.
  const pose=engine.cameraFlight && engine.globeGroup && engine.camera
   ? {rx:engine.globeGroup.rotation.x,ry:engine.globeGroup.rotation.y,distance:engine.camera.position.z}
   : g;
  const data=controller.getState();
  return model.normalize(Object.assign({},data,{
   camera:{lat:pose.rx*scale,lon:model.wrapLon(-90-pose.ry*scale),zoom:model.distanceToZoom(pose.distance)},
   profile:global.RaspehrStage4?.getState()||null
  }));
 }
 const R0=1.72,D2R=Math.PI/180;
 function viewH(){return (engine.renderer&&engine.renderer.domElement&&engine.renderer.domElement.clientHeight)||global.innerHeight||800;}
 function halfTan(){return Math.tan(((engine.camera&&engine.camera.fov)||42)*D2R/2);}
 // Physical match between a 2D web-mercator zoom (512 px tiles) and the globe camera distance.
 function zoomToDist(z,lat){const px=512*Math.pow(2,z)/360/Math.max(.2,Math.cos(lat*D2R));const h=R0*D2R*viewH()/(2*halfTan()*px);return Math.min(9.5,Math.max(1.86,R0+h));}
 function distToZoom(d,lat){const h=Math.max(.02,d-R0);const px=R0*D2R*viewH()/(2*halfTan()*h);return Math.log2(px*Math.max(.2,Math.cos(lat*D2R))*360/512);}
 function xfPose(){
  const p=engine.cameraFlight&&engine.globeGroup&&engine.camera?{rx:engine.globeGroup.rotation.x,ry:engine.globeGroup.rotation.y,distance:engine.camera.position.z}:engine.target;
  const lat=p.rx/D2R,lon=model.wrapLon(-90-p.ry/D2R);
  return {lat,lon,zoom:distToZoom(p.distance,lat)};
 }
 function stageRect(){const e=engine&&engine.renderer&&engine.renderer.domElement;if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height,W:global.innerWidth,H:global.innerHeight};}
 function follow(lat,lon,zoom){
  if(!engine)return;
  if(engine.cancelCameraFlight)engine.cancelCameraFlight();
  const rx=Math.max(-1.5,Math.min(1.5,lat*D2R)),ry=(-90-lon)*D2R,d=zoomToDist(zoom,lat);
  engine.target.rx=rx;engine.target.ry=ry;engine.target.distance=d;
  if(engine.globeGroup){engine.globeGroup.rotation.x=rx;engine.globeGroup.rotation.y=ry;}
  if(engine.camera)engine.camera.position.z=d;
  if(engine.dragVelocity){engine.dragVelocity.x=0;engine.dragVelocity.y=0;}
 }
 function apply(s){
  global.RaspehrLocalFacilityView?.exit({restoreCamera:false});
  const state=controller.applyState(s),rad=Math.PI/180;
  if(engine.cancelCameraFlight)engine.cancelCameraFlight();
  engine.target.rx=state.camera.lat*rad;
  engine.target.ry=(-90-state.camera.lon)*rad;
  engine.target.distance=model.zoomToDistance(state.camera.zoom);
  engine.dragVelocity.x=0;engine.dragVelocity.y=0;
  const row=state.profile&&catalog.markers.find(r=>r.kind===state.profile.kind&&r.id===state.profile.id);
  if(row){controller.selectRecord(row);}
  global.RaspehrStage4?.openByState(state.profile);
  return state;
 }
 global.addEventListener('message',event=>{
  if(event.origin!==origin||event.source!==global.parent)return;
  const d=event.data;
  if(!d||d.channel!=='RASPEHR_STAGE5')return;
  if(d.type==='apply'){
    latest=Math.max(latest,Number(d.requestId)||0);
    if(!engine||!controller){reply('failure',{message:'نشانگرهای سه‌بعدی هنوز آماده نیستند.'});return;}
    try{apply(d.state);}catch(err){reply('failure',{message:err.message||String(err)});}
  }else if(d.type==='stage6-visibility' && engine){
    engine.setActive(!!(d.state && d.state.visible));
  }else if(d.type==='snapshot' && engine && controller){
    reply('snapshot',{requestId:d.requestId,state:current(),xf:xfPose()});
  }
 });
 back.addEventListener('click',()=>{
   if(!engine||!controller)return;
   global.RaspehrLocalFacilityView?.exit({restoreCamera:false});
   reply('switchTo2d',{state:current(),xf:xfPose()});
 });
 global.RaspehrStage5Child={
  follow,xfPose,stageRect,
  mount(e,c,rows){engine=e;controller=c;catalog=rows;reply('ready');},
  fail(error){reply('failure',{message:error&&error.message||'خطا در موتور سه‌بعدی'});}
 };
})(window);
