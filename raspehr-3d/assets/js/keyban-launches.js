/* KEYBAN / 3D — launches mode (v74, read-only).
   Data (read only, never written here): ../data/upcoming_global.json (worldwide, LL2) merged by ll2_id
   with ../data/upcoming.json (curated sites: Persian labels + stream links). Site coordinates: ../sites.json.
   Loaded lazily when the mode is opened. */
(function(global){
'use strict';
var doc=document,T=global.THREE,eng=null,mk=null,DEG=Math.PI/180,RADIUS=1.72;
var LANG=function(){var l=(doc.documentElement.lang||'fa').slice(0,2);return l==='en'||l==='ar'?l:'fa'};
var TX={
 fa:{loading:'در حال بارگذاری پرتاب‌ها…',fail:'بارگذاری پرتاب‌ها ممکن نشد',all:'همه',w:'۷ روز',m:'۳۰ روز',go:'تأییدشده',none:'پرتابی در این بازه نیست',n:'پرتاب',status:{Go:'تأییدشده',TBC:'در انتظار تأیید',TBD:'زمان مشخص نشده',Hold:'متوقف',Success:'موفق',Failure:'ناموفق'},approx:'زمان تقریبی',exact:'زمان مشخص',op:'شرکت',pad:'سکو',where:'پایگاه',type:'نوع مأموریت',stream:'پخش زنده',focus:'تمرکز روی پایگاه',close:'بستن',data:'به‌روزرسانی داده',note:'زمان پرتاب‌ها ممکن است تغییر کند؛ منبع: Launch Library 2 و داده‌ی کیبان.',back:'بازگشت',more:'پرتاب دیگر'},
 en:{loading:'Loading launches…',fail:'Could not load launches',all:'All',w:'7 days',m:'30 days',go:'Confirmed',none:'No launches in this range',n:'launches',status:{Go:'Go',TBC:'To be confirmed',TBD:'Date TBD',Hold:'Hold',Success:'Success',Failure:'Failure'},approx:'Approximate time',exact:'Exact time',op:'Operator',pad:'Pad',where:'Site',type:'Mission type',stream:'Live stream',focus:'Focus on site',close:'Close',data:'Data updated',note:'Launch times can change. Source: Launch Library 2 and Keyban data.',back:'Back',more:'more'},
 ar:{loading:'جارٍ تحميل الإطلاقات…',fail:'تعذر تحميل الإطلاقات',all:'الكل',w:'7 أيام',m:'30 يومًا',go:'مؤكد',none:'لا إطلاقات في هذه الفترة',n:'إطلاق',status:{Go:'مؤكد',TBC:'بانتظار التأكيد',TBD:'الموعد غير محدد',Hold:'متوقف',Success:'ناجح',Failure:'فاشل'},approx:'وقت تقريبي',exact:'وقت محدد',op:'الجهة',pad:'المنصة',where:'الموقع',type:'نوع المهمة',stream:'بث مباشر',focus:'التركيز على الموقع',close:'إغلاق',data:'تحديث البيانات',note:'قد تتغير مواعيد الإطلاق. المصدر: Launch Library 2 وبيانات كيبان.',back:'رجوع',more:'إطلاق آخر'}
};
function t(){return TX[LANG()]}
/* LL2 location text -> sites.json id (site-level; pad-level coordinates are not in the LL2 snapshot) */
var LOC=[[/vandenberg/i,'vandenberg'],[/cape canaveral/i,'ccsfs'],[/kennedy/i,'ksc39a'],[/guiana|kourou/i,'kourou'],[/baikonur/i,'baikonur'],[/jiuquan/i,'jiuquan'],[/xichang/i,'xichang'],[/taiyuan/i,'taiyuan'],[/wenchang/i,'wenchang'],[/haiyang/i,'haiyang'],[/satish dhawan|sriharikota/i,'sriharikota'],[/tanegashima/i,'tanegashima'],[/uchinoura/i,'uchinoura'],[/kii/i,'kii'],[/andøya|andoya/i,'andoya'],[/wallops/i,'wallops'],[/mahia|rocket lab launch complex/i,'mahia'],[/bowen/i,'bowen'],[/vostochny/i,'vostochny'],[/plesetsk/i,'plesetsk'],[/starbase|boca chica/i,'starbase'],[/kodiak/i,'kodiak'],[/naro/i,'naro'],[/semnan|imam khomeini/i,'imam-khomeini'],[/shahroud/i,'shahroud'],[/alc[aâ]ntara/i,'alcantara'],[/palmachim/i,'palmachim'],[/sohae/i,'sohae'],[/kapustin/i,'kapyar'],[/woomera/i,'woomera'],[/esrange/i,'esrange'],[/saxavord/i,'saxavord']];
function siteIdOf(loc){for(var i=0;i<LOC.length;i++)if(LOC[i][0].test(loc||''))return LOC[i][1];return ''}

var st={on:false,loaded:false,loading:false,items:[],sites:{},groups:{},range:'all',goOnly:false,meshes:[],group:null,sel:'',selItem:-1,chipsEl:null,cardEl:null,down:null,updated:'',tick:0};

function fj(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
function load(){
 if(st.loaded||st.loading)return Promise.resolve(st.loaded);st.loading=true;
 return Promise.all([fj('../data/upcoming_global.json').catch(function(){return null}),fj('../data/upcoming.json').catch(function(){return null}),fj('../sites.json')]).then(function(a){
  var G=a[0]&&a[0].launches||[],C=a[1]&&a[1].launches||[],S=a[2],by={};
  S.forEach(function(s){by[s.id]=s});
  var map={};
  G.forEach(function(x){
   var sid=siteIdOf(x.location_name);
   map[x.ll2_id]={id:x.ll2_id,net:x.net,prec:x.net_precision||'',status:x.status||'',name:(x.launch_name||'').trim(),rocket:x.rocket_name||'',mission:x.mission_name||'',mtype:x.mission_type||'',op:x.operator_name||'',pad:x.pad_name||'',loc:x.location_name||'',site:sid,stream:'',fa:null};
  });
  C.forEach(function(c){
   var m=map[c.ll2_id];
   if(!m){m=map[c.ll2_id]={id:c.ll2_id,net:c.net,prec:c.precision||'',status:c.status||'',name:(c.rocket_en||'')+' | '+(c.payload_en||''),rocket:c.rocket_en||'',mission:c.payload_en||'',mtype:c.mtype_en||'',op:c.customer_en||'',pad:'',loc:'',site:c.site||'',stream:'',fa:null}}
   else if(!m.site)m.site=c.site||'';
   if(c.stream_url)m.stream=c.stream_url;
   m.fa={rocket:c.rocket_fa,payload:c.payload_fa,op:c.customer_fa,status:c.status_fa,mtype:c.mtype_fa};
   if(c.precision)m.prec=m.prec||c.precision;
  });
  var now=Date.now();
  st.items=Object.keys(map).map(function(k){return map[k]}).filter(function(x){var ts=Date.parse(x.net);x.t=ts;return ts&&ts>now-3600e3&&x.site&&by[x.site]}).sort(function(p,q){return p.t-q.t});
  st.sites=by;st.updated=((a[0]&&a[0].updated_utc)||(a[1]&&a[1].updated)||'').slice(0,10);
  buildMarkers();st.loaded=true;st.loading=false;return true;
 }).catch(function(e){st.loading=false;console.warn('[KEYBAN launches]',e);return false});
}

/* ---------- filters / groups ---------- */
function isExact(x){return !/month|quarter|year|tbd/i.test(x.prec||'')&&x.status!=='TBD'}
function passes(x){
 var d=(x.t-Date.now())/864e5;
 if(st.range==='w'&&d>7)return false;if(st.range==='m'&&d>30)return false;
 if(st.goOnly&&x.status!=='Go')return false;return true;
}
function bySite(){var g={};st.items.forEach(function(x,i){if(!passes(x))return;(g[x.site]=g[x.site]||[]).push(i)});return g}

/* ---------- markers (numbered round sprites) ---------- */
function tex(n,hot){
 var c=doc.createElement('canvas'),S=96;c.width=c.height=S;var g=c.getContext('2d');
 g.fillStyle=hot?'#ECAF48':'#36A9D6';g.beginPath();g.arc(48,48,34,0,7);g.fill();
 g.lineWidth=5;g.strokeStyle='#071426';g.stroke();
 g.fillStyle='#071426';g.font='700 40px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n>99?'99+':n),48,51);
 var tx=new T.CanvasTexture(c);tx.anisotropy=1;return tx;
}
function buildMarkers(){
 if(!st.group){st.group=new T.Group();st.group.visible=false;eng.globeGroup.add(st.group)}
 st.meshes.forEach(function(m){st.group.remove(m);if(m.material.map)m.material.map.dispose();m.material.dispose()});st.meshes=[];
 var g=bySite(),ids=Object.keys(g);
 ids.forEach(function(sid){
  var s=st.sites[sid],list=g[sid],soon=list.some(function(i){return (st.items[i].t-Date.now())<864e5*3});
  var sp=new T.Sprite(new T.SpriteMaterial({map:tex(list.length,soon),transparent:true,depthWrite:false,sizeAttenuation:false}));
  var p=geo(s.lat,s.lon,RADIUS*1.03);sp.position.copy(p);sp.scale.set(0.055,0.055,1);sp.renderOrder=7;sp.userData={site:sid};
  st.group.add(sp);st.meshes.push(sp);
 });
}
function geo(lat,lon,r){var p=lat*DEG,l=lon*DEG;return new T.Vector3(r*Math.cos(p)*Math.cos(l),r*Math.sin(p),-r*Math.cos(p)*Math.sin(l))}

/* ---------- picking ---------- */
function pick(cx,cy){
 var el=eng.renderer.domElement,rect=el.getBoundingClientRect(),cam=eng.camera;cam.updateMatrixWorld(true);eng.globeGroup.updateMatrixWorld(true);
 var cp=cam.position,best=null,bd=1e9,lim=global.matchMedia('(pointer:coarse)').matches?30:20,R2=RADIUS*RADIUS,V=new T.Vector3();
 st.meshes.forEach(function(m){
  V.copy(m.position).applyMatrix4(eng.globeGroup.matrixWorld);
  var dx=V.x-cp.x,dy=V.y-cp.y,dz=V.z-cp.z,L=Math.hypot(dx,dy,dz),ux=dx/L,uy=dy/L,uz=dz/L,b=cp.x*ux+cp.y*uy+cp.z*uz,c=cp.x*cp.x+cp.y*cp.y+cp.z*cp.z-R2,disc=b*b-c;
  if(disc>0){var t0=-b-Math.sqrt(disc);if(t0>0&&t0<L-0.001)return}
  V.project(cam);var sx=(V.x*.5+.5)*rect.width,sy=(-V.y*.5+.5)*rect.height,d=Math.hypot(sx-(cx-rect.left),sy-(cy-rect.top));
  if(d<bd){bd=d;best=m.userData.site}
 });
 return bd<=lim?best:'';
}

/* ---------- formatting ---------- */
function fmtNum(v){var L=LANG();try{return Number(v).toLocaleString(L==='fa'?'fa-IR':L==='ar'?'ar-EG':'en-US',{useGrouping:false})}catch(e){return String(v)}}
function when(x){
 var L=LANG();try{return new Date(x.t).toLocaleString(L==='fa'?'fa-IR':L==='ar'?'ar':'en-GB',{month:'short',day:'numeric',hour:isExact(x)?'2-digit':undefined,minute:isExact(x)?'2-digit':undefined})}catch(e){return x.net}
}
function rel(x){
 var d=x.t-Date.now(),a=Math.abs(d),dd=Math.floor(a/864e5),h=Math.floor(a%864e5/36e5),m=Math.floor(a%36e5/6e4),L=LANG(),s=d<0?'+':'−';
 if(!isExact(x))return '';
 var p=function(n){return n<10?'0'+n:''+n};
 var core=(dd?dd+'d ':'')+p(h)+':'+p(m);return 'T'+s+core;
}
function title(x){var L=LANG();
 if(L==='fa'&&x.fa&&x.fa.rocket&&x.fa.payload&&!/نامشخص|اعلام نشده/.test(x.fa.payload))return x.fa.rocket+' — '+x.fa.payload;
 return x.name||x.rocket;}
function stLabel(x){var L=LANG();if(L==='fa'&&x.fa&&x.fa.status)return x.fa.status;return t().status[x.status]||x.status||'—'}

/* ---------- UI ---------- */
function ic(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
var IC={x:'<path d="M6 6l12 12M18 6L6 18"/>',rk:'<path d="M12 3c3 2.5 4.5 6 4.5 9.5L12 17l-4.5-4.5C7.5 9 9 5.5 12 3z"/><circle cx="12" cy="9.5" r="1.4"/><path d="M8 15l-3 2 1 3 3-2M16 15l3 2-1 3-3-2"/>',tgt:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/>',lt:'<path d="M15 6l-6 6 6 6"/>'};
function toast(msg){var n=doc.getElementById('kbsToast');if(!n)return;n.textContent=msg;n.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(function(){n.hidden=true},3600)}
function buildChips(){
 var host=doc.querySelector('.globe-panel');if(!host)return;var box=doc.getElementById('kbsLaunchChips');
 if(!box){box=doc.createElement('div');box.id='kbsLaunchChips';box.className='kbs-chips kbs-satchips';box.setAttribute('role','group');host.appendChild(box);
  box.addEventListener('click',function(e){var c=e.target.closest('.kbs-chip');if(!c||!st.loaded)return;var k=c.dataset.k;
   if(k==='go')st.goOnly=!st.goOnly;else st.range=k;
   if(st.sel&&!bySite()[st.sel])closeCard();
   buildMarkers();st.group.visible=true;paintChips();if(st.sel)renderCard();});
 }
 st.chipsEl=box;paintChips();
}
function paintChips(){
 var box=st.chipsEl;if(!box)return;
 if(!st.loaded){box.innerHTML='<span class="kbs-chip on" style="pointer-events:none"><span>'+(st.loading?t().loading:t().fail)+'</span></span>';return}
 var total=0,g=bySite();Object.keys(g).forEach(function(k){total+=g[k].length});
 function c(k,label,on){return '<button type="button" class="kbs-chip'+(on?' on':'')+'" data-k="'+k+'" aria-pressed="'+on+'"><span>'+label+'</span></button>'}
 box.innerHTML=c('all',t().all,st.range==='all')+c('w',t().w,st.range==='w')+c('m',t().m,st.range==='m')+c('go',t().go,st.goOnly)+'<span class="kbs-chip" style="pointer-events:none"><span>'+fmtNum(total)+' '+t().n+'</span></span>';
}
function buildCard(){
 var host=doc.querySelector('.globe-panel');if(!host||doc.getElementById('kbLaunchCard'))return;
 var c=doc.createElement('aside');c.id='kbLaunchCard';c.className='kbsat kbl';c.hidden=true;
 c.innerHTML='<div class="kbsat-hd"><i class="kbsat-h"></i><button type="button" class="kbsat-x" data-a="x">'+ic(IC.x)+'</button></div><div class="kbl-body"></div>';
 host.appendChild(c);st.cardEl=c;
 c.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='x'){closeCard();return}
  if(a==='row'){st.selItem=+b.dataset.i;renderCard();return}
  if(a==='back'){st.selItem=-1;renderCard();return}
  if(a==='focus'){var s=st.sites[st.sel];if(s&&eng.flyToGeo)eng.flyToGeo(s.lat,s.lon,3.6,{duration:1100,minDistance:2.6})}
 });
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function siteName(s){var L=LANG();return s[L]||s.en||s.id}
function renderCard(){
 var c=st.cardEl;if(!c||!st.sel)return;var s=st.sites[st.sel],list=(bySite()[st.sel]||[]),body=c.querySelector('.kbl-body'),h='';
 if(st.selItem>=0&&st.items[st.selItem]){
  var x=st.items[st.selItem];
  h+='<div class="kbsat-r">'+((bySite()[st.sel]||[]).length>1?'<button type="button" class="kbl-back" data-a="back" aria-label="'+t().back+'">'+ic(IC.lt)+'</button>':'')+'<div class="kbsat-tx"><div class="kbsat-t kbl-t">'+esc(title(x))+'</div><div class="kbsat-s">'+esc(siteName(s))+'</div></div></div>';
  var tl=[[stLabel(x),isExact(x)?t().exact:t().approx],[when(x),rel(x)||'—'],[x.op||'—',t().op],[x.pad||x.mtype||'—',x.pad?t().pad:t().type]];
  h+='<div class="kbsat-tiles kbl-tiles">'+tl.map(function(r,i){return '<div class="kbsat-tile'+(i===0&&x.status==='Go'?' go':'')+'"><b>'+esc(r[0])+'</b><small>'+esc(r[1])+'</small></div>'}).join('')+'</div>';
  h+='<div class="kbsat-n">'+esc(t().note)+(st.updated?'\n'+t().data+': '+st.updated:'')+'</div><div class="kbsat-btns">';
  if(x.stream)h+='<a class="kbl-lnk" href="'+esc(x.stream)+'" target="_blank" rel="noopener noreferrer">'+ic(IC.play)+'<span>'+t().stream+'</span></a>';
  h+='<button type="button" class="p" data-a="focus">'+ic(IC.tgt)+'<span>'+t().focus+'</span></button></div>';
 }else{
  h+='<div class="kbsat-r"><div class="kbsat-lg" style="color:#ECAF48">'+ic(IC.rk)+'</div><div class="kbsat-tx"><div class="kbsat-t kbl-t">'+esc(siteName(s))+'</div><div class="kbsat-s">'+esc((s['country_'+LANG()]||s.country_fa||s.country||''))+' · '+fmtNum(list.length)+' '+t().n+'</div></div></div>';
  h+='<div class="kbl-list">'+(list.length?list.slice(0,30).map(function(i){var x=st.items[i];
   return '<button type="button" class="kbl-row" data-a="row" data-i="'+i+'"><span class="kbl-dot'+(x.status==='Go'?' go':'')+'"></span><span class="kbl-rt">'+esc(title(x))+'</span><span class="kbl-rw">'+esc(when(x))+'</span></button>'}).join(''):'<div class="kbsat-n">'+t().none+'</div>')+'</div>';
  h+='<div class="kbsat-btns"><button type="button" class="p" data-a="focus">'+ic(IC.tgt)+'<span>'+t().focus+'</span></button></div>';
 }
 body.innerHTML=h;c.querySelector('.kbsat-x').setAttribute('aria-label',t().close);
 c.hidden=false;doc.body.classList.add('kb-sat-open');doc.body.style.setProperty('--kbsat-h',c.offsetHeight+'px');
 try{global.dispatchEvent(new Event('resize'))}catch(e){}
}
function openSite(sid){
 st.sel=sid;var list=bySite()[sid]||[];st.selItem=list.length===1?list[0]:-1;renderCard();
 var s=st.sites[sid];if(s&&eng.flyToGeo)eng.flyToGeo(s.lat,s.lon,Math.max(eng.camera.position.z,5.2),{duration:900});
}
function closeCard(){st.sel='';st.selItem=-1;if(st.cardEl)st.cardEl.hidden=true;doc.body.classList.remove('kb-sat-open');try{global.dispatchEvent(new Event('resize'))}catch(e){}}

/* ---------- mode ---------- */
function bindCanvas(){
 var el=eng.renderer.domElement;if(el._kbLaunch)return;el._kbLaunch=1;
 el.addEventListener('pointerdown',function(e){st.down={x:e.clientX,y:e.clientY,t:performance.now()}});
 el.addEventListener('pointerup',function(e){
  var d=st.down;st.down=null;if(!st.on||!st.loaded||!d)return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7||performance.now()-d.t>450)return;
  var s=pick(e.clientX,e.clientY);if(s)openSite(s);else if(st.sel)closeCard();
 });
}
function setMode(on){
 eng=global.__kbEngine;mk=global.__kbMarkers;if(!eng||!T)return;if(on===st.on)return;
 st.on=on;doc.body.classList.toggle('kb-launch',on);
 if(on){
  var ck=doc.getElementById('selectedLocationClose'),sc=doc.getElementById('selectedLocationCard');if(ck&&sc&&!sc.hidden)ck.click();
  if(mk)mk.setVisible(false);
  buildChips();buildCard();bindCanvas();
  load().then(function(ok){if(!st.on)return;paintChips();if(ok){buildMarkers();st.group.visible=true;if(!st.items.length)toast(t().none);
   clearInterval(st.tick);st.tick=setInterval(function(){if(st.sel&&st.selItem>=0&&!doc.hidden)renderCard()},30000)}});
 }else{
  clearInterval(st.tick);closeCard();if(st.group)st.group.visible=false;
  var mt=doc.getElementById('markerToggle');if(mk)mk.setVisible(mt?mt.checked:true);
 }
}
global.KeybanLaunches={setMode:setMode,isOn:function(){return st.on},_state:st};
})(window);
