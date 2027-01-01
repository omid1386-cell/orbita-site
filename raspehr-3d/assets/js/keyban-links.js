/* KEYBAN / 3D — connections lens (F09, v74). Read-only.
   Shows the reviewed relations of the selected place (data/verified_relations.json) as a list and, where the
   other end has map coordinates, as arcs on the globe. Every connection says where it comes from:
   external source (with link) vs. catalogue record (not an independent verification). */
(function(global){
'use strict';
var doc=document,T=global.THREE,DEG=Math.PI/180,RADIUS=1.72;
var LANG=function(){var l=(doc.documentElement.lang||'fa').slice(0,2);return l==='en'||l==='ar'?l:'fa'};
var TX={
 fa:{btn:'اتصال‌های ثبت‌شده',title:'اتصال‌ها',src:'منبع مستقل',cat:'از رکورد کاتالوگ؛ تأیید مستقل بیرونی نیست',open:'باز کردن منبع',none:'برای این مکان اتصال ثبت‌شده‌ای نیست',note:'این شبکه گزیده است و نقشه‌ی کامل روابط صنعت فضایی نیست. خط پررنگ = با منبع مستقل، خط‌چین = از رکورد کاتالوگ. فقط اتصال‌هایی که دو سرشان مختصات دارند روی کره کشیده می‌شوند.',map:'روی کره',close:'بستن',checked:'بررسی'},
 en:{btn:'Recorded connections',title:'Connections',src:'Independent source',cat:'From catalogue record; not independently verified',open:'Open source',none:'No recorded connections for this place',note:'This network is selective, not a complete map of the space industry. Solid line = independent source, dashed = catalogue record. Only connections with coordinates at both ends are drawn on the globe.',map:'On globe',close:'Close',checked:'Checked'},
 ar:{btn:'الروابط المسجلة',title:'الروابط',src:'مصدر مستقل',cat:'من سجل الكتالوج؛ غير موثق بشكل مستقل',open:'فتح المصدر',none:'لا روابط مسجلة لهذا المكان',note:'هذه الشبكة مختارة وليست خريطة كاملة لصناعة الفضاء. خط متصل = مصدر مستقل، متقطع = سجل الكتالوج. تُرسم فقط الروابط التي لها إحداثيات في الطرفين.',map:'على الكرة',close:'إغلاق',checked:'تم التحقق'}
};
function t(){return TX[LANG()]}
var st={data:null,loading:null,edges:{},nodes:{},card:null,group:null,row:null,open:false};
function load(){
 if(st.data)return Promise.resolve(st.data);if(st.loading)return st.loading;
 st.loading=fetch('../data/verified_relations.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(function(d){
  st.data=d;d.nodes.forEach(function(n){st.nodes[n.id]=n});
  d.edges.forEach(function(e){(st.edges[e.from_id]=st.edges[e.from_id]||[]).push(e);(st.edges[e.to_id]=st.edges[e.to_id]||[]).push(e)});
  return d}).catch(function(e){console.warn('[KEYBAN links]',e);st.loading=null;return null});
 return st.loading;
}
function nodeIds(row){return [row.key,row.id,'company:'+row.id,'site:'+row.id]}
function edgesOf(row){var out=[],seen={};nodeIds(row).forEach(function(i){(st.edges[i]||[]).forEach(function(e){if(!seen[e.id]){seen[e.id]=1;out.push(e)}})});return out}
function otherId(e,row){var ids=nodeIds(row);return ids.indexOf(e.from_id)>=0?e.to_id:e.from_id}
function rowOfNode(id){
 var c=global.__kbCatalog;if(!c||!c.all)return null;
 for(var i=0;i<c.all.length;i++){var r=c.all[i];if(r.key===id||r.id===id||r.key==='company:'+id||r.key==='site:'+id)return r}return null;
}
function nm(n){var L=LANG();return (n&&(n[L]||n.en||n.fa||n.id))||''}
function sentence(e){var L=LANG();return e[L]||e.en||e.fa||''}
function ic(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var P={x:'<path d="M6 6l12 12M18 6L6 18"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',lt:'<path d="M15 6l-6 6 6 6"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',map:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c-3 3-3 13 0 16M12 4c3 3 3 13 0 16"/>'};

/* ---------- arcs ---------- */
function geo(lat,lon,r){var p=lat*DEG,l=lon*DEG;return new T.Vector3(r*Math.cos(p)*Math.cos(l),r*Math.sin(p),-r*Math.cos(p)*Math.sin(l))}
function arc(a,b,lift){
 var va=geo(a.lat,a.lon,1),vb=geo(b.lat,b.lon,1),ang=Math.acos(Math.max(-1,Math.min(1,va.dot(vb)))),pts=[],N=Math.max(24,Math.ceil(ang*40));
 for(var i=0;i<=N;i++){var f=i/N,s=Math.sin(ang)||1e-6,p=va.clone().multiplyScalar(Math.sin((1-f)*ang)/s).addScaledVector(vb,Math.sin(f*ang)/s).normalize();
  pts.push(p.multiplyScalar(RADIUS*(1.012+lift*Math.sin(Math.PI*f))))}
 return pts;
}
function clearArcs(){var g=st.group;if(!g)return;var e=global.__kbEngine;if(e)e.globeGroup.remove(g);g.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});st.group=null}
function drawArcs(row,list){
 clearArcs();var e=global.__kbEngine;if(!e||!T)return;var g=new T.Group(),n=0;
 list.forEach(function(x){
  var o=rowOfNode(x.other);if(!o||!isFinite(o.lat)||(o.lat===row.lat&&o.lon===row.lon))return;
  var ext=x.edge.source_kind==='external_source',pts=arc(row,o,0.05+0.00005*Math.hypot(row.lat-o.lat,row.lon-o.lon)),geom=new T.BufferGeometry().setFromPoints(pts);
  var mat=ext?new T.LineBasicMaterial({color:0x36A9D6,transparent:true,opacity:.95,depthWrite:false}):new T.LineDashedMaterial({color:0x8AA4B8,dashSize:.05,gapSize:.04,transparent:true,opacity:.85,depthWrite:false});
  var ln=new T.Line(geom,mat);if(!ext)ln.computeLineDistances();ln.renderOrder=6;g.add(ln);
  var dot=new T.Points(new T.BufferGeometry().setFromPoints([pts[pts.length-1]]),new T.PointsMaterial({size:9,sizeAttenuation:false,color:ext?0x36A9D6:0x8AA4B8,transparent:true,depthWrite:false}));dot.renderOrder=7;g.add(dot);n++;
 });
 var c=new T.Points(new T.BufferGeometry().setFromPoints([geo(row.lat,row.lon,RADIUS*1.012)]),new T.PointsMaterial({size:12,sizeAttenuation:false,color:0xECAF48,transparent:true,depthWrite:false}));c.renderOrder=8;g.add(c);
 e.globeGroup.add(g);st.group=g;return n;
}

/* ---------- card ---------- */
function buildCard(){
 var host=doc.querySelector('.globe-panel');if(!host||doc.getElementById('kbLinkCard'))return;
 var c=doc.createElement('aside');c.id='kbLinkCard';c.className='kbsat kbl';c.hidden=true;
 c.innerHTML='<div class="kbsat-hd"><i class="kbsat-h"></i><button type="button" class="kbsat-x" data-a="x">'+ic(P.x)+'</button></div><div class="kbl-body"></div>';
 host.appendChild(c);st.card=c;
 c.addEventListener('click',function(e){var b=e.target.closest('[data-a="x"]');if(b)closeLens()});
}
function render(row,list){
 var c=st.card,h='<div class="kbsat-r"><div class="kbsat-lg" style="color:#36A9D6">'+ic(P.link)+'</div><div class="kbsat-tx"><div class="kbsat-t kbl-t">'+esc(row.fa)+'</div><div class="kbsat-s">'+t().title+' · '+list.length+'</div></div></div>';
 h+='<div class="kbl-list kbc-list">'+(list.length?list.map(function(x){
  var e=x.edge,ext=e.source_kind==='external_source',n=st.nodes[x.other],onMap=!!rowOfNode(x.other);
  return '<div class="kbc-item"><div class="kbc-top"><span class="kbc-name">'+esc(nm(n)||x.other)+'</span>'+(onMap?'<span class="kbc-tag">'+ic(P.map)+t().map+'</span>':'')+'</div>'
   +'<div class="kbc-txt">'+esc(sentence(e))+'</div>'
   +'<div class="kbc-src '+(ext?'ext':'cat')+'">'+(ext?'<span>'+t().src+'</span>'+(e.source_url?'<a href="'+esc(e.source_url)+'" target="_blank" rel="noopener noreferrer">'+ic(P.ext)+t().open+'</a>':''):'<span>'+t().cat+'</span>')+(e.checked_on?'<em>'+t().checked+': '+esc(e.checked_on)+'</em>':'')+'</div></div>'
 }).join(''):'<div class="kbsat-n">'+t().none+'</div>')+'</div><div class="kbsat-n">'+t().note+'</div>';
 c.querySelector('.kbl-body').innerHTML=h;c.hidden=false;doc.body.classList.add('kb-sat-open','kb-links-open');doc.body.style.setProperty('--kbsat-h',c.offsetHeight+'px');
 try{global.dispatchEvent(new Event('resize'))}catch(e){}
}
function openLens(){
 var row=global.__kbGetSelected&&global.__kbGetSelected();if(!row)return;st.row=row;
 load().then(function(){
  var list=edgesOf(row).map(function(e){return{edge:e,other:otherId(e,row)}});
  list.sort(function(a,b){return (b.edge.source_kind==='external_source')-(a.edge.source_kind==='external_source')});
  buildCard();drawArcs(row,list);render(row,list);st.open=true;
 });
}
function closeLens(){st.open=false;clearArcs();if(st.card)st.card.hidden=true;doc.body.classList.remove('kb-links-open');
 if(!doc.body.classList.contains('kb-sats')&&!doc.body.classList.contains('kb-launch'))doc.body.classList.remove('kb-sat-open');
 try{global.dispatchEvent(new Event('resize'))}catch(e){}}

/* ---------- entry row in the place details ---------- */
function mountRow(){
 var anchor=doc.getElementById('kbToSky')||doc.getElementById('kbTo2D');if(!anchor)return false;
 if(doc.getElementById('kbToLinks'))return true;
 var k=doc.createElement('button');k.type='button';k.id='kbToLinks';k.className='kbp-rowbtn';k.hidden=true;k.innerHTML=ic(P.link)+'<span></span>'+ic(P.lt);
 anchor.insertAdjacentElement('afterend',k);k.addEventListener('click',openLens);return true;
}
function refreshRow(){
 var k=doc.getElementById('kbToLinks');if(!k)return;var row=global.__kbGetSelected&&global.__kbGetSelected();
 if(!row){k.hidden=true;return}
 load().then(function(){
  var n=edgesOf(row).length,cur=global.__kbGetSelected&&global.__kbGetSelected();if(cur!==row)return;
  var sp=k.querySelector('span'),v=t().btn+(n?' ('+n+')':'');if(sp.textContent!==v)sp.textContent=v;
  var hide=!n;if(k.hidden!==hide)k.hidden=hide;
 });
}
function init(){
 var tries=0,iv=setInterval(function(){
  if(mountRow()||++tries>60){clearInterval(iv);if(doc.getElementById('kbToLinks')){
   var src=doc.getElementById('selectedLocationTitle');
   if(src)new MutationObserver(function(){if(st.open)closeLens();refreshRow()}).observe(src,{childList:true,characterData:true,subtree:true});
   refreshRow();
  }}
 },300);
}
global.KeybanLinks={open:openLens,close:closeLens,_state:st};
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init);else init();
})(window);
