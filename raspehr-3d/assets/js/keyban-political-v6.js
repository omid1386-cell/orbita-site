/* KEYBAN S6: local cartography. No third-party runtime requests. */
(function(global){
'use strict';
const CODES=new Set(["ae","af","al","am","ao","aq","ar","at","au","az","ba","bd","be","bf","bg","bh","bi","bj","bn","bo","br","bs","bt","bw","by","bz","ca","cd","cf","cg","ch","ci","cl","cm","cn","co","cr","cu","cy","cz","de","dj","dk","do","dz","ec","ee","eg","eh","er","es","et","eu","fi","fj","fk","fr","ga","gb","ge","gf","gh","gl","gm","gn","gq","gr","gt","gw","gy","hk","hn","hr","ht","hu","id","ie","il","in","iq","ir","is","it","jm","jo","jp","ke","kg","kh","kp","kr","kw","kz","la","lb","lk","lr","ls","lt","lu","lv","ly","ma","mc","md","me","mg","mh","mk","ml","mm","mn","mr","mt","mw","mx","my","mz","na","nc","ne","ng","ni","nl","no","np","nz","om","pa","pe","pg","ph","pk","pl","pr","ps","pt","py","qa","ro","rs","ru","rw","sa","sb","sd","se","sg","si","sk","sl","sn","so","sr","ss","sv","sy","sz","td","tf","tg","th","tj","tl","tm","tn","tr","tt","tw","tz","ua","ug","un","us","uy","uz","ve","vn","vu","ye","za","zm","zw"]);
const around=(lon,ref)=>lon+360*Math.round((ref-lon)/360);
function unwrap(ring){
  if(!Array.isArray(ring)||ring.length<4)return [];
  const clean=ring.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180.001&&Math.abs(p[1])<=90.001);
  if(clean.length<4)return [];
  // A polar ring may follow the +/-180 edges to the pole on a planar map.
  if(clean.some(p=>Math.abs(p[1])>=89.99)&&extent(clean).x1-extent(clean).x0>350)return clean.map(p=>p.slice(0,2));
  let prev=clean[0][0];return clean.map(p=>{const x=around(p[0],prev);prev=x;return [x,p[1]]});
}
function extent(ring){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const [x,y] of ring){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {x0,x1,y0,y1};}
function area(r){let a=0;for(let i=0;i<r.length;i++){const j=(i+1)%r.length;a+=r[i][0]*r[j][1]-r[j][0]*r[i][1]}return Math.abs(a/2)}
function normalizeFeature(f){
 const g=f&&f.geometry;if(!g||!Array.isArray(g.coordinates))return null;
 const raw=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
 const polys=raw.map(poly=>{if(!Array.isArray(poly)||!poly.length)return [];const outer=unwrap(poly[0]);return outer.length<4?[]:[outer,...poly.slice(1).map(unwrap).filter(r=>r.length>=4)]}).filter(p=>p.length);
 if(!polys.length)return null;
 const primary=polys.reduce((a,b)=>area(a[0])>=area(b[0])?a:b), main=extent(primary[0]),center=(main.x0+main.x1)/2;
 const aligned=polys.map(poly=>{let e=extent(poly[0]), shift=around((e.x0+e.x1)/2,center)-(e.x0+e.x1)/2;
   return poly.map((r,i)=>{const a=extent(r),offset=i?around((a.x0+a.x1)/2,(e.x0+e.x1)/2)-(a.x0+a.x1)/2:0;return r.map(([x,y])=>[x+shift+offset,y])})});
 const all=aligned.flatMap(p=>p[0]);const box=extent(all);
 const p=f.properties||{},code=String(p.ISO||p.ISO_A2||p.ISO_A2_EH||'').toLowerCase();
 return {polys:aligned,box,code:CODES.has(code)?code:null};
}
function atlasCopies(box){let shifts=[];for(let n=Math.ceil((-180-box.x1)/360);n<=Math.floor((180-box.x0)/360);n++)shifts.push(n*360);return shifts;}
function pathFor(ctx,f,shift,w,h){ctx.beginPath();for(const poly of f.polys)for(const ring of poly){ring.forEach(([lon,lat],i)=>{const x=(lon+shift+180)/360*w,y=(90-lat)/180*h;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});ctx.closePath()}}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function flagImage(url){return new Promise(resolve=>{const img=new Image();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(v)};const timer=setTimeout(()=>finish(null),9000);img.decoding='async';img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=url})}
const labels={
 fa:['مرز کشورها','پرچم روی تمام سطح کشور','مرزها مطابق داده نقشه هستند و بیانگر موضع حقوقی نیستند. پرچم‌ها فقط برای محدوده دارای فایل معتبر نمایش داده می‌شوند.','در حال آماده‌سازی مرزها…','در حال آماده‌سازی پرچم‌ها…','نمای سیاسی آماده است.','داده مرزها در دسترس نیست؛ دوباره تلاش کنید.','پرچم موجود / محدوده دارای کد','لایه‌های سیاسی','لایه‌های سیاسی خاموش‌اند.'],
 en:['Country boundaries','Flags across country surfaces','Boundaries follow the map dataset and do not express a legal position. Flags appear only where a matching local asset exists.','Preparing boundaries…','Preparing flags…','Political overlay ready.','Boundary data unavailable; try again.','available flags / coded areas','Political layers','Political layers are off.'],
 ar:['حدود الدول','الأعلام فوق كامل مساحة الدولة','الحدود بحسب بيانات الخريطة ولا تمثل موقفًا قانونيًا. تظهر الأعلام عند توفر ملف محلي مطابق.','جارٍ إعداد الحدود…','جارٍ إعداد الأعلام…','الطبقة السياسية جاهزة.','بيانات الحدود غير متاحة؛ حاول مجددًا.','الأعلام المتاحة / المناطق ذات الرموز','الطبقات السياسية','الطبقات السياسية متوقفة.']
};
function mount(engine){
 const settings=document.getElementById('atlasSettings');if(!settings||!engine.uniforms.uPolitical)return {dispose(){}};
 const T=global.THREE, root=new URL('../',document.baseURI), cap=engine.renderer.capabilities.maxTextureSize||2048;
 const width=Math.min(cap>=4096&&engine.perfPolicy.mode!=='economy'&&!engine.perfPolicy.mobile?4096:2048,cap),height=Math.floor(width/2);
 const key='keyban:3d:political:v2';let border=false,flags=false,disposed=false,geoPromise=null,features=null,borderCanvas=null,flagCanvas=null,texture=null,flagTask=null,flagStats=null,token=0;
 // V1 wrote the default (true) even without a user action; it cannot tell
 // consent from auto-initialization. Start V2 with borders off. Preserve only
 // the old flags=true choice (flags were off by default).
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved&&typeof saved==='object'){border=saved.border===true;flags=saved.flags===true}
 else{const old=JSON.parse(localStorage.getItem('keyban:3d:political:v1')||'null');flags=!!(old&&old.flags===true)}
 }catch(_){}
 let out=null,ctx=null;const group=document.createElement('fieldset');group.className='atlas-lighting-modes keyban-political-controls';
 const legend=document.createElement('legend'), desc=document.createElement('p'), row=document.createElement('div');row.className='option-grid';
 const make=()=>{const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');i.type='checkbox';l.append(i,s);row.append(l);return [i,s]};
 const [b,bLabel]=make(),[f,fLabel]=make();b.checked=border;f.checked=flags;
 const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');group.append(legend,desc,row,status);
 const anchor=document.getElementById('atlasLightingModes');if(anchor)anchor.after(group);else settings.prepend(group);
 const language=()=>labels[(document.documentElement.lang||'fa').split('-')[0]]||labels.fa;
 let state=5;
 function localize(){const l=language();legend.textContent=l[8];bLabel.textContent=l[0];fLabel.textContent=l[1];desc.textContent=l[2];status.textContent=l[state]+(flags&&flagStats?' '+flagStats[0]+'/'+flagStats[1]+' '+l[7]:'')}
 const observer=new MutationObserver(localize);observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();
 function publish(){if(disposed)return;
   if(!border&&!flags){engine.uniforms.uPoliticalOn.value=0;return;}
   if(!out){out=canvas(width,height);ctx=out.getContext('2d')}
   ctx.clearRect(0,0,width,height);if(flags&&flagCanvas)ctx.drawImage(flagCanvas,0,0);if(border&&borderCanvas)ctx.drawImage(borderCanvas,0,0);
   if(!texture){texture=new T.CanvasTexture(out);texture.flipY=true;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.wrapS=T.RepeatWrapping;texture.wrapT=T.ClampToEdgeWrapping;}
   texture.needsUpdate=true;engine.uniforms.uPolitical.value=texture;engine.uniforms.uPoliticalOn.value=1;
 }
 function loadGeo(){if(geoPromise)return geoPromise;geoPromise=fetch(new URL('assets/geo/countries.json',root),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(fc=>{
  if(!fc||!Array.isArray(fc.features))throw Error('Bad feature collection');features=fc.features.map(normalizeFeature).filter(Boolean);if(!features.length)throw Error('Empty features');
  if(disposed)return;
 }).catch(err=>{geoPromise=null;throw err});return geoPromise;}
 function buildBorders(){if(borderCanvas||disposed)return;
  borderCanvas=canvas(width,height);const c=borderCanvas.getContext('2d');c.lineJoin='round';c.lineCap='round';
  for(const feature of features)for(const shift of atlasCopies(feature.box)){pathFor(c,feature,shift,width,height);c.strokeStyle='rgba(12,21,30,0.83)';c.lineWidth=width/2048*2.15;c.stroke();c.strokeStyle='rgba(246,242,219,0.94)';c.lineWidth=width/2048*.9;c.stroke();}
 }
 async function buildFlags(){
  if(flagCanvas)return;if(flagTask)return flagTask;
  flagTask=(async()=>{const tmp=canvas(width,height),c=tmp.getContext('2d');let idx=0,ok=0;const eligible=features.filter(x=>x.code);
   await Promise.all(Array.from({length:6},async()=>{while(!disposed&&idx<eligible.length){const feature=eligible[idx++],image=await flagImage(new URL('assets/img/flags/'+feature.code+'.svg',root).href);if(!image||disposed)continue;
     const box=feature.box;for(const shift of atlasCopies(box)){c.save();pathFor(c,feature,shift,width,height);c.clip('evenodd');c.globalAlpha=.83;
       const x=(box.x0+shift+180)/360*width,y=(90-box.y1)/180*height,ww=(box.x1-box.x0)/360*width,hh=(box.y1-box.y0)/180*height;
       if(ww>0&&hh>0)c.drawImage(image,x,y,ww,hh);c.restore();
     }ok++;}}));if(!disposed){flagCanvas=tmp;flagStats=[ok,eligible.length];}
  })().finally(()=>{flagTask=null});return flagTask;
 }
 async function refresh(remember=false){const id=++token;if(remember)try{localStorage.setItem(key,JSON.stringify({border,flags}))}catch(_){}
   if(!border&&!flags){engine.uniforms.uPoliticalOn.value=0;state=9;localize();return}
   state=3;localize();
   try{await loadGeo();if(disposed||id!==token)return;if(border)buildBorders();publish();
    if(flags){state=4;localize();await buildFlags();if(disposed||id!==token)return;publish()}
    state=5;localize();
   }catch(e){if(!disposed&&id===token){state=6;localize();engine.uniforms.uPoliticalOn.value=0;console.warn('[KEYBAN S6]',e)}}
 }
 b.addEventListener('change',()=>{border=b.checked;refresh(true)});
 f.addEventListener('change',()=>{flags=f.checked;refresh(true)});
 refresh();
 return {dispose(){disposed=true;token++;observer.disconnect();engine.uniforms.uPoliticalOn.value=0;if(texture)texture.dispose();group.remove();borderCanvas=flagCanvas=out=ctx=null;features=null;}};
}
global.KeybanPoliticalLayer={mount,normalizeFeature,atlasCopies,unwrap,extent,area};
})(window);
