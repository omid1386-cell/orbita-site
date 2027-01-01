/* KEYBAN / 3D — satellites mode (v74).
   Lazy: nothing is downloaded until the user opens the «ماهواره‌ها» mode.
   Data: ../data/sats.json (TLE + metadata), SGP4: ../assets/vendor/satellite7.min.js (satellite.js 7: TLE + OMM, 9-digit NORAD ids).
   Positions are computed in the browser in small time-sliced chunks (no worker, no blocking). */
(function(global){
'use strict';
var doc=document,T=global.THREE,eng=null,mk=null;
var DEG=Math.PI/180,EARTH_KM=6371,RADIUS=1.72;
var LANG=function(){var l=(doc.documentElement.lang||'fa').slice(0,2);return l==='en'||l==='ar'?l:'fa'};
var TX={
 fa:{loading:'در حال بارگذاری ماهواره‌ها…',fail:'بارگذاری ماهواره‌ها ممکن نشد',all:'همه',alt:'ارتفاع',spd:'سرعت',per:'دوره',inc:'میل',km:'کیلومتر',kms:'کیلومتر/ثانیه',min:'دقیقه',focus:'تمرکز روی ماهواره',close:'بستن',launch:'پرتاب',note:'ارتفاع مدارها روی کره فشرده نمایش داده می‌شود و مقیاس واقعی نیست.',epoch:'مدار بر پایه‌ی داده‌ی TLE محاسبه می‌شود؛ هرچه قدیمی‌تر باشد دقت کمتر است.',count:'ماهواره',data:'تاریخ داده‌ی مداری',stTitle:'بالای افق ایستگاه',stN:'ماهواره‌ی قابل‌دید',elev:'زاویه',rng:'فاصله',stNote:'فقط محاسبه‌ی هندسی است (ماهواره بالای افق است)، نه تأیید تماس واقعی؛ تماس به آنتن، فرکانس و برنامه‌ی ایستگاه بستگی دارد. زاویه‌ی حداقل ۱۰ درجه و دایره‌ی پوشش برای ارتفاع ۵۵۰ کیلومتر.',stNone:'در این لحظه ماهواره‌ی فعالی بالای افق نیست.'},
 en:{loading:'Loading satellites…',fail:'Could not load satellites',all:'All',alt:'Altitude',spd:'Speed',per:'Period',inc:'Inclination',km:'km',kms:'km/s',min:'min',focus:'Focus on satellite',close:'Close',launch:'Launched',note:'Orbit heights are compressed on the globe and not to scale.',epoch:'Orbits come from TLE data; older data means lower accuracy.',count:'satellites',data:'Orbital data date',stTitle:'Above the horizon of',stN:'visible satellites',elev:'Elev.',rng:'Range',stNote:'Geometric only (the satellite is above the horizon), not a confirmed contact: real contact depends on antenna, frequency and station schedule. Minimum elevation 10°; footprint ring drawn for 550 km altitude.',stNone:'No active satellite is above the horizon right now.'},
 ar:{loading:'جارٍ تحميل الأقمار…',fail:'تعذر تحميل الأقمار',all:'الكل',alt:'الارتفاع',spd:'السرعة',per:'الدورة',inc:'الميل',km:'كم',kms:'كم/ث',min:'دقيقة',focus:'التركيز على القمر',close:'إغلاق',launch:'الإطلاق',note:'ارتفاعات المدارات مضغوطة على الكرة وليست بمقياس حقيقي.',epoch:'المدارات من بيانات TLE؛ كلما قدمت قلّت الدقة.',count:'قمر',data:'تاريخ بيانات المدار',stTitle:'فوق أفق المحطة',stN:'قمر مرئي',elev:'الزاوية',rng:'المسافة',stNote:'حساب هندسي فقط (القمر فوق الأفق) وليس تأكيدًا للاتصال؛ الاتصال الفعلي يعتمد على الهوائي والتردد وجدول المحطة. الحد الأدنى 10° ودائرة التغطية لارتفاع 550 كم.',stNone:'لا يوجد قمر نشط فوق الأفق الآن.'}
};
function t(){return TX[LANG()]}
/* meta groups: id -> [fa,en,ar,color, source groups] */
var META=[
 ['stations',['ایستگاه‌های فضایی','Stations','المحطات'],'#FFFFFF',['stations']],
 ['starlink',['استارلینک','Starlink','ستارلينك'],'#6FC8EE',['starlink']],
 ['oneweb',['وان‌وب','OneWeb','ون ويب'],'#ECAF48',['oneweb']],
 ['iridium',['ایریدیوم','Iridium','إيريديوم'],'#B79CFF',['iridium-NEXT']],
 ['nav',['ناوبری','Navigation','الملاحة'],'#62E0A8',['gps-ops','glo-ops','galileo','beidou','musson']],
 ['geo',['زمین‌ثابت','Geostationary','ثابتة بالنسبة للأرض'],'#F08A8A',['geo','intelsat','ses','tdrss']],
 ['eo',['رصد زمین و هواشناسی','Earth observation & weather','رصد الأرض والطقس'],'#7FE3F0',['resource','planet','spire','weather','dmc','argos','sarsat']],
 ['sci',['علمی و فناوری','Science & tech','العلوم والتقنية'],'#F2D27A',['science','engineering','education','cubesat','amateur','x-comm','radar']],
 ['other',['سایر','Other','أخرى'],'#98AFC4',null]
];
var metaOf={};META.forEach(function(m){if(m[3])m[3].forEach(function(g){metaOf[g]=m[0]})});
function metaIdx(id){for(var i=0;i<META.length;i++)if(META[i][0]===id)return META[i];return META[META.length-1]}
function metaId(s){return s.grp in metaOf?metaOf[s.grp]:(s.cls==='geo'?'geo':'other')}

var st={on:false,loaded:false,loading:false,sats:[],recs:[],meta:[],enabled:{},pos:null,col:null,points:null,sel:-1,selPt:null,orbit:null,timer:0,selTimer:0,
 gmstFix:null,raw:null,chipsEl:null,cardEl:null,down:null};

function loadScript(src){return new Promise(function(res,rej){if(global.satellite&&global.satellite.json2satrec)return res();var s=doc.createElement('script');s.src=src;s.onload=res;s.onerror=rej;doc.head.appendChild(s)})}
function dispRadius(km){var h=Math.max(0,km)/EARTH_KM;return RADIUS*(1+0.05+0.55*(1-Math.exp(-h*1.2)))}
function toVec(latR,lonR,r,out,o){out[o]=r*Math.cos(latR)*Math.cos(lonR);out[o+1]=r*Math.sin(latR);out[o+2]=-r*Math.cos(latR)*Math.sin(lonR)}
function toast(msg){var n=doc.getElementById('kbsToast');if(!n)return;n.textContent=msg;n.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(function(){n.hidden=true},3600)}

/* ---------- data ---------- */
function load(){
 if(st.loaded||st.loading)return Promise.resolve(st.loaded);
 st.loading=true;
 return Promise.all([loadScript('../assets/vendor/satellite7.min.js'),fetch('../data/sats.json').then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()})]).then(function(a){
  var d=a[1],F=d.fields,ix={};F.forEach(function(f,i){ix[f]=i});
  st.raw=d;st.sats=d.sats.map(function(r){return{omm:ix.omm!=null?r[ix.omm]:null,id:r[ix.id],name:r[ix.name],t1:r[ix.t1],t2:r[ix.t2],grp:r[ix.grp],own:r[ix.own],launch:r[ix.launch],site:r[ix.site],period:r[ix.period],inc:r[ix.inc],cls:r[ix.cls]}});
  st.meta=st.sats.map(metaId);st.recs=new Array(st.sats.length);
  st.enabled={};META.forEach(function(m){st.enabled[m[0]]=true});
  var n=st.sats.length;st.hk=new Float32Array(n);st.pos=new Float32Array(n*3);st.col=new Float32Array(n*3);
  for(var i=0;i<n;i++){var c=new T.Color(metaIdx(st.meta[i])[2]);st.col[i*3]=c.r;st.col[i*3+1]=c.g;st.col[i*3+2]=c.b}
  var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(st.pos,3));g.setAttribute('color',new T.BufferAttribute(st.col,3));
  var m=new T.PointsMaterial({size:(global.devicePixelRatio>1?2.6:2.2),sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.95,depthWrite:false});
  st.points=new T.Points(g,m);st.points.frustumCulled=false;st.points.renderOrder=5;st.points.visible=false;eng.globeGroup.add(st.points);
  var sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(3),3));
  st.selPt=new T.Points(sg,new T.PointsMaterial({size:10,sizeAttenuation:false,color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));
  st.selPt.frustumCulled=false;st.selPt.renderOrder=6;st.selPt.visible=false;eng.globeGroup.add(st.selPt);
  st.loaded=true;st.loading=false;return true;
 }).catch(function(e){st.loading=false;console.warn('[KEYBAN sats]',e);return false});
}
function ommObj(s){var o=s.omm;return{NORAD_CAT_ID:s.id,OBJECT_NAME:s.name,EPOCH:o[0],MEAN_MOTION:o[1],ECCENTRICITY:o[2],INCLINATION:o[3],RA_OF_ASC_NODE:o[4],ARG_OF_PERICENTER:o[5],MEAN_ANOMALY:o[6],BSTAR:o[7],MEAN_MOTION_DOT:o[8],MEAN_MOTION_DDOT:o[9],EPHEMERIS_TYPE:0,CLASSIFICATION_TYPE:'U',ELEMENT_SET_NO:999,REV_AT_EPOCH:0,OBJECT_ID:''}}
function rec(i){var r=st.recs[i];if(r===undefined){var s=st.sats[i];try{r=s.t1?global.satellite.twoline2satrec(s.t1,s.t2):(s.omm?global.satellite.json2satrec(ommObj(s)):null)}catch(e){r=null}if(r&&r.error)r=null;st.recs[i]=r}return r}
function prop(i,date,gmst){
 var r=rec(i);if(!r)return null;var pv;try{pv=global.satellite.propagate(r,date)}catch(e){return null}
 if(!pv||!pv.position||pv.position===true)return null;
 var g=global.satellite.eciToGeodetic(pv.position,gmst);if(!isFinite(g.height))return null;
 return{lat:g.latitude,lon:g.longitude,h:g.height,v:pv.velocity?Math.hypot(pv.velocity.x,pv.velocity.y,pv.velocity.z):0};
}

/* ---------- time-sliced refresh ---------- */
function refresh(){
 clearTimeout(st.timer);if(!st.on||!st.loaded)return;
 if(doc.hidden){st.timer=setTimeout(refresh,2000);return}
 var date=new Date(),gmst=global.satellite.gstime(date),n=st.sats.length,i=0,CH=1800;
 (function step(){
  if(!st.on)return;
  var end=Math.min(n,i+CH);
  for(;i<end;i++){
   var o=i*3;
   if(!st.enabled[st.meta[i]]){st.pos[o]=st.pos[o+1]=st.pos[o+2]=0;continue}
   var p=prop(i,date,gmst);
   if(!p){st.pos[o]=st.pos[o+1]=st.pos[o+2]=0;continue}
   toVec(p.lat,p.lon,dispRadius(p.h),st.pos,o);st.hk[i]=p.h;
  }
  if(i<n){st.timer=setTimeout(step,0);return}
  st.points.geometry.attributes.position.needsUpdate=true;
  if(st.sel>=0)updateSelected();
  if(st.station)computeVisible();
  st.timer=setTimeout(refresh,2500);
 })();
}
function updateSelected(){
 if(st.sel<0)return;var date=new Date(),gmst=global.satellite.gstime(date),p=prop(st.sel,date,gmst);if(!p)return;
 var a=st.selPt.geometry.attributes.position.array;toVec(p.lat,p.lon,dispRadius(p.h),a,0);st.selPt.geometry.attributes.position.needsUpdate=true;
 var c=st.cardEl,ea=c&&c.querySelector('[data-k=alt] b'),es=c&&c.querySelector('[data-k=spd] b');if(ea)ea.textContent=fmt(p.h,0);if(es)es.textContent=fmt(p.v,2)
 st.last=p;
}
function fmt(v,d){var s=Number(v).toFixed(d);if(LANG()==='fa'||LANG()==='ar'){try{return Number(s).toLocaleString(LANG()==='fa'?'fa-IR':'ar-EG',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false})}catch(e){}}return s}

/* ---------- orbit line ---------- */
function drawOrbit(i){
 if(st.orbit){eng.globeGroup.remove(st.orbit);st.orbit.geometry.dispose();st.orbit.material.dispose();st.orbit.children.forEach(function(c){c.material.dispose()});st.orbit=null}
 if(i<0)return null;
 var s=st.sats[i],per=s.period>20&&s.period<2000?s.period:100,date=new Date(),gmst=global.satellite.gstime(date),N=160,arr=new Float32Array(N*3),k=0;
 for(var j=0;j<N;j++){
  var d=new Date(date.getTime()+per*60000*j/N),p=prop(i,d,gmst);if(!p)continue;
  toVec(p.lat,p.lon,dispRadius(p.h),arr,k*3);k++;
 }
 if(k<8)return null;
 var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arr.slice(0,k*3),3));
 st.orbit=new T.LineLoop(g,new T.LineBasicMaterial({color:new T.Color(metaIdx(st.meta[i])[2]),transparent:true,opacity:.85,depthWrite:false}));
 st.orbit.frustumCulled=false;st.orbit.renderOrder=4;eng.globeGroup.add(st.orbit);
 var dots=new T.Points(g,new T.PointsMaterial({size:3.2,sizeAttenuation:false,color:new T.Color(metaIdx(st.meta[i])[2]),transparent:true,opacity:1,depthWrite:false}));dots.frustumCulled=false;dots.renderOrder=5;st.orbit.add(dots);
 var a=arr,q=Math.max(1,Math.floor(k/6)),x1=a[0],y1=a[1],z1=a[2],x2=a[q*3],y2=a[q*3+1],z2=a[q*3+2],nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2,nl=Math.hypot(nx,ny,nz)||1;
 nx/=nl;ny/=nl;nz/=nl;if(ny<0){nx=-nx;ny=-ny;nz=-nz}
 return{x:nx,y:ny,z:nz};
}

/* ---------- picking ---------- */
function pick(cx,cy){
 var el=eng.renderer.domElement,rect=el.getBoundingClientRect(),cam=eng.camera;cam.updateMatrixWorld(true);eng.globeGroup.updateMatrixWorld(true);
 var M=eng.globeGroup.matrixWorld,V=new T.Vector3(),cp=cam.position,best=-1,bd=1e9,lim=global.matchMedia('(pointer:coarse)').matches?26:16,n=st.sats.length,R2=RADIUS*RADIUS;
 for(var i=0;i<n;i++){
  if(!st.enabled[st.meta[i]])continue;var o=i*3;if(st.pos[o]===0&&st.pos[o+1]===0&&st.pos[o+2]===0)continue;
  V.set(st.pos[o],st.pos[o+1],st.pos[o+2]).applyMatrix4(M);
  /* hidden behind Earth? ray camera->point vs sphere(0,R) */
  var dx=V.x-cp.x,dy=V.y-cp.y,dz=V.z-cp.z,L=Math.hypot(dx,dy,dz),ux=dx/L,uy=dy/L,uz=dz/L,b=cp.x*ux+cp.y*uy+cp.z*uz,c=cp.x*cp.x+cp.y*cp.y+cp.z*cp.z-R2,disc=b*b-c;
  if(disc>0){var t0=-b-Math.sqrt(disc);if(t0>0&&t0<L-0.001)continue}
  V.project(cam);if(V.z>1||V.z<-1)continue;
  var sx=(V.x*.5+.5)*rect.width,sy=(-V.y*.5+.5)*rect.height,d=Math.hypot(sx-(cx-rect.left),sy-(cy-rect.top));
  if(d<bd){bd=d;best=i}
 }
 return bd<=lim?best:-1;
}
function select(i){
 st.sel=i;if(st.points)st.points.material.opacity=i<0?.95:.28;
 if(i<0){st.selPt.visible=false;drawOrbit(-1);hideCard();if(st.station)renderStationCard();return}
 st.selPt.visible=true;updateSelected();var nrm=drawOrbit(i);showCard(i);
 var p=st.last;if(p&&eng.flyToGeo){
  var px=Math.cos(p.lat)*Math.cos(p.lon),py=Math.sin(p.lat),pz=-Math.cos(p.lat)*Math.sin(p.lon),dx=px,dy=py,dz=pz;
  if(nrm){dx=px*.45+nrm.x*.9;dy=py*.45+nrm.y*.9;dz=pz*.45+nrm.z*.9}
  var dl=Math.hypot(dx,dy,dz)||1;dx/=dl;dy/=dl;dz/=dl;
  eng.flyToGeo(Math.asin(dy)/DEG,Math.atan2(-dz,dx)/DEG,Math.max(eng.camera.position.z,5.6),{duration:900})}
}

/* ---------- UI ---------- */
function ic(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var IC={x:'<path d="M6 6l12 12M18 6L6 18"/>',sat:'<path d="M9 7l3-3 3 3-3 3zM5 11l3-3 3 3-3 3zM13 15l3-3 3 3-3 3z"/><path d="M10 12l2 2M4 20l5-5"/>',alt:'<path d="M12 20V5M6 11l6-6 6 6"/>',spd:'<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',per:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',inc:'<path d="M4 19h16M4 19l12-9"/><path d="M9 19a5 5 0 0 0-1.5-3.6"/>',tgt:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'};
function buildChips(){
 var host=doc.querySelector('.globe-panel');if(!host)return;
 var box=doc.getElementById('kbsSatChips');
 if(!box){box=doc.createElement('div');box.id='kbsSatChips';box.className='kbs-chips kbs-satchips';box.setAttribute('role','group');host.appendChild(box);
  box.addEventListener('click',function(e){
   var c=e.target.closest('.kbs-chip');if(!c||!st.loaded)return;var id=c.dataset.g;
   if(id==='__all'){var all=META.every(function(m){return st.enabled[m[0]]});META.forEach(function(m){st.enabled[m[0]]=!all})}
   else st.enabled[id]=!st.enabled[id];
   if(st.sel>=0&&!st.enabled[st.meta[st.sel]])select(-1);
   paintChips();clearTimeout(st.timer);refresh();
  });
 }
 st.chipsEl=box;paintChips();
}
function paintChips(){
 var box=st.chipsEl;if(!box)return;var L=LANG(),li=L==='fa'?0:L==='en'?1:2;
 if(!st.loaded){box.innerHTML='<span class="kbs-chip on" style="pointer-events:none"><span>'+(st.loading?t().loading:t().fail)+'</span></span>';return}
 var cnt={};st.meta.forEach(function(m){cnt[m]=(cnt[m]||0)+1});
 var allOn=META.every(function(m){return st.enabled[m[0]]});
 var h='<button type="button" class="kbs-chip kbs-all'+(allOn?' on':'')+'" data-g="__all" aria-pressed="'+allOn+'"><span>'+t().all+'</span></button>';
 META.forEach(function(m){if(!cnt[m[0]])return;
  h+='<button type="button" class="kbs-chip'+(st.enabled[m[0]]?' on':'')+'" data-g="'+m[0]+'" aria-pressed="'+!!st.enabled[m[0]]+'"><i style="--c:'+m[2]+'"></i><span>'+m[1][li]+'</span><em>'+fmt(cnt[m[0]],0).replace(/٬/g,'')+'</em></button>'});
 box.innerHTML=h;
}
function buildCard(){
 var host=doc.querySelector('.globe-panel');if(!host||doc.getElementById('kbSatCard'))return;
 var c=doc.createElement('aside');c.id='kbSatCard';c.className='kbsat';c.hidden=true;
 c.innerHTML='<div class="kbsat-hd"><i class="kbsat-h"></i><button type="button" class="kbsat-x" data-a="x">'+ic(IC.x)+'</button></div>'
 +'<div class="kbsat-r"><div class="kbsat-lg">'+ic(IC.sat)+'</div><div class="kbsat-tx"><div class="kbsat-t"></div><div class="kbsat-s"></div></div></div>'
 +'<div class="kbsat-tiles"></div>'
 +'<div class="kbsat-n"></div>'
 +'<div class="kbsat-btns"><button type="button" class="p" data-a="focus">'+ic(IC.tgt)+'<span></span></button></div>';
 host.appendChild(c);st.cardEl=c;
 c.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='x')select(-1);
  else if(b.dataset.a==='focus'&&st.last&&eng.flyToGeo)eng.flyToGeo(st.last.lat/DEG,st.last.lon/DEG,3.4,{duration:1100,minDistance:2.6})});
}
function showCard(i){
 var s=st.sats[i],c=st.cardEl,L=LANG(),li=L==='fa'?0:L==='en'?1:2,m=metaIdx(st.meta[i]),own=st.raw.owners[s.own],g=st.raw.groups[s.grp];
 c.querySelector('.kbsat-t').textContent=s.name;
 var sub=[m[1][li]];if(own)sub.push(own[L==='fa'?0:1]);c.querySelector('.kbsat-s').textContent=sub.join(' · ');
 c.querySelector('.kbsat-lg').style.color=m[2];
 var yr=(s.launch||'').slice(0,4),p=st.last||{h:0,v:0};
 var tl=[['alt',IC.alt,fmt(p.h,0),t().alt+' ('+t().km+')'],['spd',IC.spd,fmt(p.v,2),t().spd+' ('+t().kms+')'],['per',IC.per,s.period?fmt(s.period,1):'—',t().per+' ('+t().min+')'],['inc',IC.inc,s.inc!=null?fmt(s.inc,1)+'°':'—',t().inc]];
 c.querySelector('.kbsat-tiles').innerHTML=tl.map(function(x){return '<div class="kbsat-tile" data-k="'+x[0]+'">'+ic(x[1])+'<b>'+x[2]+'</b><small>'+x[3]+'</small></div>'}).join('');
 c.querySelector('.kbsat-n').textContent=(yr?t().launch+': '+(L==='en'?yr:fmt(yr,0))+(s.site?' · '+s.site:'')+'\n':'')+t().note+(st.raw.epoch?'\n'+t().data+': '+st.raw.epoch.slice(0,10):'');
 c.querySelector('.p span').textContent=t().focus;c.querySelector('.kbsat-x').setAttribute('aria-label',t().close);
 if(st.stCard)st.stCard.hidden=true;
 c.hidden=false;doc.body.classList.add('kb-sat-open');doc.body.style.setProperty('--kbsat-h',c.offsetHeight+'px');
 try{global.dispatchEvent(new Event('resize'))}catch(e){}
}
function hideCard(){if(st.cardEl)st.cardEl.hidden=true;doc.body.classList.remove('kb-sat-open');try{global.dispatchEvent(new Event('resize'))}catch(e){}}


/* ---------- F03: ground-station visibility (geometric) ---------- */
var MINEL=10,FOOT_KM=550;
function vecAt(lat,lon,r){return new T.Vector3(r*Math.cos(lat)*Math.cos(lon),r*Math.sin(lat),-r*Math.cos(lat)*Math.sin(lon))}
function buildStationGfx(){
 clearStationGfx();var S=st.station,g=new T.Group(),lat=S.lat*DEG,lon=S.lon*DEG;
 /* footprint ring: angular radius for a satellite at FOOT_KM seen at MINEL */
 var el=MINEL*DEG,lam=Math.acos(EARTH_KM/(EARTH_KM+FOOT_KM)*Math.cos(el))-el;
 var c=vecAt(lat,lon,1).normalize(),up=Math.abs(c.y)>.99?new T.Vector3(1,0,0):new T.Vector3(0,1,0),e1=new T.Vector3().crossVectors(c,up).normalize(),e2=new T.Vector3().crossVectors(c,e1),pts=[];
 for(var k=0;k<=96;k++){var a=k/96*Math.PI*2,d=e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),p=c.clone().multiplyScalar(Math.cos(lam)).addScaledVector(d,Math.sin(lam)).multiplyScalar(RADIUS*1.006);pts.push(p)}
 var ring=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x36A9D6,transparent:true,opacity:.9,depthWrite:false}));ring.renderOrder=6;g.add(ring);
 var dot=new T.Points(new T.BufferGeometry().setFromPoints([vecAt(lat,lon,RADIUS*1.01)]),new T.PointsMaterial({size:11,sizeAttenuation:false,color:0xECAF48,transparent:true,depthWrite:false}));dot.renderOrder=8;g.add(dot);
 var vp=new T.BufferGeometry();vp.setAttribute('position',new T.BufferAttribute(new Float32Array(3*2000),3));vp.setDrawRange(0,0);
 var vis=new T.Points(vp,new T.PointsMaterial({size:5,sizeAttenuation:false,color:0xffffff,transparent:true,opacity:1,depthWrite:false}));vis.frustumCulled=false;vis.renderOrder=7;g.add(vis);
 var lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(6*24),3));lg.setDrawRange(0,0);
 var lines=new T.LineSegments(lg,new T.LineBasicMaterial({color:0xECAF48,transparent:true,opacity:.3,depthWrite:false}));lines.frustumCulled=false;lines.renderOrder=6;g.add(lines);
 g.userData={vis:vis,lines:lines,stPos:vecAt(lat,lon,RADIUS*1.01)};eng.globeGroup.add(g);st.stGroup=g;
}
function clearStationGfx(){var g=st.stGroup;if(!g)return;eng.globeGroup.remove(g);g.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});st.stGroup=null}
function computeVisible(){
 var S=st.station;if(!S||!st.stGroup||!st.loaded)return;
 var lat=S.lat*DEG,lon=S.lon*DEG,ox=Math.cos(lat)*Math.cos(lon),oy=Math.sin(lat),oz=-Math.cos(lat)*Math.sin(lon),R=EARTH_KM,sMin=Math.sin(MINEL*DEG),n=st.sats.length,list=[];
 for(var i=0;i<n;i++){
  if(!st.enabled[st.meta[i]])continue;var o=i*3,x=st.pos[o],y=st.pos[o+1],z=st.pos[o+2],l=Math.sqrt(x*x+y*y+z*z);if(!l)continue;
  var rs=R+st.hk[i],dx=rs*x/l-R*ox,dy=rs*y/l-R*oy,dz=rs*z/l-R*oz,rng=Math.sqrt(dx*dx+dy*dy+dz*dz),se=(dx*ox+dy*oy+dz*oz)/rng;
  if(se>=sMin)list.push([i,Math.asin(se)/DEG,rng]);
 }
 list.sort(function(a,b){return b[1]-a[1]});st.visible=list;
 var d=st.stGroup.userData,va=d.vis.geometry.attributes.position.array,m=Math.min(list.length,2000);
 for(var k=0;k<m;k++){var q=list[k][0]*3;va[k*3]=st.pos[q];va[k*3+1]=st.pos[q+1];va[k*3+2]=st.pos[q+2]}
 d.vis.geometry.setDrawRange(0,m);d.vis.geometry.attributes.position.needsUpdate=true;
 var la=d.lines.geometry.attributes.position.array,ml=Math.min(list.length,24),sp=d.stPos;
 for(var j=0;j<ml;j++){var q2=list[j][0]*3;la[j*6]=sp.x;la[j*6+1]=sp.y;la[j*6+2]=sp.z;la[j*6+3]=st.pos[q2];la[j*6+4]=st.pos[q2+1];la[j*6+5]=st.pos[q2+2]}
 d.lines.geometry.setDrawRange(0,ml*2);d.lines.geometry.attributes.position.needsUpdate=true;
 renderStationCard();
}
function buildStationCard(){
 var host=doc.querySelector('.globe-panel');if(!host||doc.getElementById('kbStationCard'))return;
 var c=doc.createElement('aside');c.id='kbStationCard';c.className='kbsat kbl';c.hidden=true;
 c.innerHTML='<div class="kbsat-hd"><i class="kbsat-h"></i><button type="button" class="kbsat-x" data-a="x">'+ic(IC.x)+'</button></div><div class="kbl-body"></div>';
 host.appendChild(c);st.stCard=c;
 c.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='x'){hideStation();return}
  if(b.dataset.a==='row'){var i=+b.dataset.i;select(i)}});
}
function renderStationCard(){
 var c=st.stCard,S=st.station;if(!c||!S)return;var L=LANG(),li=L==='fa'?0:L==='en'?1:2,list=st.visible||[];
 var h='<div class="kbsat-r"><div class="kbsat-lg" style="color:#ECAF48">'+ic(IC.tgt)+'</div><div class="kbsat-tx"><div class="kbsat-t kbl-t">'+esc2(S.name)+'</div><div class="kbsat-s">'+t().stTitle+' · '+fmt(list.length,0)+' '+t().stN+'</div></div></div>';
 h+='<div class="kbl-list">'+(list.length?list.slice(0,25).map(function(r){var s=st.sats[r[0]];return '<button type="button" class="kbl-row" data-a="row" data-i="'+r[0]+'"><span class="kbl-dot" style="background:'+metaIdx(st.meta[r[0]])[2]+'"></span><span class="kbl-rt" style="direction:ltr;text-align:start">'+esc2(s.name)+'</span><span class="kbl-rw">'+fmt(r[1],0)+'° · '+fmt(r[2],0)+' '+t().km+'</span></button>'}).join(''):'<div class="kbsat-n">'+t().stNone+'</div>')+'</div>';
 h+='<div class="kbsat-n">'+t().stNote+'</div>';
 c.querySelector('.kbl-body').innerHTML=h;c.hidden=false;doc.body.classList.add('kb-sat-open');doc.body.style.setProperty('--kbsat-h',c.offsetHeight+'px');
}
function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function showStation(S){
 var btn=doc.querySelector('.kbs-seg [data-m=sats]');
 if(!st.on&&btn)btn.click();else if(!st.on)setMode(true);
 st.pendingStation=S;
 var go=function(){if(!st.loaded){return false}
  st.station=S;st.visible=[];buildStationCard();buildStationGfx();select(-1);
  if(eng.flyToGeo)eng.flyToGeo(S.lat,S.lon,4.3,{duration:1100});
  clearTimeout(st.timer);refresh();return true};
 if(!go()){var tries=0,iv=setInterval(function(){if(!st.on||++tries>80){clearInterval(iv);return}if(go())clearInterval(iv)},250)}
}
function hideStation(){st.station=null;st.pendingStation=null;clearStationGfx();if(st.stCard)st.stCard.hidden=true;if(st.sel<0)doc.body.classList.remove('kb-sat-open');try{global.dispatchEvent(new Event('resize'))}catch(e){}}

/* ---------- mode ---------- */
function bindCanvas(){
 var el=eng.renderer.domElement;if(el._kbSat)return;el._kbSat=1;
 el.addEventListener('pointerdown',function(e){st.down={x:e.clientX,y:e.clientY,t:performance.now()}});
 el.addEventListener('pointerup',function(e){
  var d=st.down;st.down=null;if(!st.on||!st.loaded||!d)return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7||performance.now()-d.t>450)return;
  var i=pick(e.clientX,e.clientY);if(i>=0)select(i);else if(st.sel>=0)select(-1);
 });
}
function setMode(on){
 eng=global.__kbEngine;mk=global.__kbMarkers;if(!eng||!T)return;
 if(on===st.on)return;
 st.on=on;doc.body.classList.toggle('kb-sats',on);
 if(on){
  var ck=doc.getElementById('selectedLocationClose');if(ck&&!doc.getElementById('selectedLocationCard').hidden)ck.click();
  if(mk)mk.setVisible(false);
  buildChips();buildCard();bindCanvas();
  load().then(function(ok){if(!st.on)return;paintChips();if(ok){st.points.visible=true;refresh();toast(t().note)}});
 }else{
  clearTimeout(st.timer);select(-1);hideStation();if(st.points)st.points.visible=false;
  var mt=doc.getElementById('markerToggle');if(mk)mk.setVisible(mt?mt.checked:true);
 }
}
global.KeybanSats={setMode:setMode,showStation:showStation,hideStation:hideStation,select:select,isOn:function(){return st.on},_state:st};
})(window);
