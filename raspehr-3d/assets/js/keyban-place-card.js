/* Keyban v74 — phone place card: the single bottom card for a selected place.
   Reads the fields the atlas already fills in #selectedLocationCard; does not touch its data flow. */
(function(){
'use strict';
var doc=document,root=doc.documentElement,$=function(i){return doc.getElementById(i)};
var L={
 fa:{lat:'عرض',lon:'طول',cat:'دسته',acc:'دقت مختصات',share:'اشتراک',save:'ذخیره',map2d:'نمایش روی نقشه‌ی ۲بعدی',sky:'ماهواره‌های بالای افق این ایستگاه',profile:'شناسنامه',close:'بستن',more:'جزئیات بیشتر',ref:'نقطه مرجع',exact:'دقیق',unv:'تأییدنشده',copied:'مختصات کپی شد',saved:'در ذخیره‌شده‌ها افزوده شد',unsaved:'از ذخیره‌شده‌ها برداشته شد'},
 en:{lat:'Lat',lon:'Lon',cat:'Category',acc:'Coordinates',share:'Share',save:'Save',map2d:'Show on 2D map',sky:'Satellites above this station\'s horizon',profile:'Profile',close:'Close',more:'More details',ref:'Reference',exact:'Precise',unv:'Unverified',copied:'Coordinates copied',saved:'Saved',unsaved:'Removed from saved'},
 ar:{lat:'العرض',lon:'الطول',cat:'الفئة',acc:'دقة الإحداثيات',share:'مشاركة',save:'حفظ',map2d:'عرض على الخريطة ثنائية الأبعاد',sky:'الأقمار فوق أفق هذه المحطة',profile:'الملف',close:'إغلاق',more:'المزيد',ref:'نقطة مرجعية',exact:'دقيق',unv:'غير مؤكد',copied:'تم نسخ الإحداثيات',saved:'تم الحفظ',unsaved:'أُزيل من المحفوظات'}
};
function T(){return L[(root.lang||'fa').split('-')[0]]||L.fa}
function fa(s){return (root.lang||'fa').slice(0,2)==='fa'?String(s).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]}).replace(/\./g,'٫'):s}
var isPhone=function(){return matchMedia('(max-width:700px)').matches};
var card,els={},tt;

var SV={
 lat:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/>',
 lon:'<circle cx="12" cy="12" r="8"/><path d="M12 4c-3 3-3 13 0 16M12 4c3 3 3 13 0 16"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
 tgt:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 share:'<circle cx="6" cy="12" r="2.3"/><circle cx="17" cy="6" r="2.3"/><circle cx="17" cy="18" r="2.3"/><path d="M8 11l7-4M8 13l7 4"/>',
 save:'<path d="M7 4h10v17l-5-4-5 4z"/>',
 doc:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 up:'<path d="M6 15l6-6 6 6"/>',
 lt:'<path d="M15 6l-6 6 6 6"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+SV[n]+'</svg>'}
var SAVED='kb_saved_places_v1';
function savedList(){try{return JSON.parse(localStorage.getItem(SAVED)||'[]')}catch(e){return []}}
function curKey(){var n=$('entityId');return n?n.textContent.trim():''}
function isSaved(){var k=curKey();return !!k&&savedList().indexOf(k)>=0}
function toggleSave(){
 var k=curKey();if(!k)return null;var l=savedList(),i=l.indexOf(k);
 if(i>=0)l.splice(i,1);else l.push(k);
 try{localStorage.setItem(SAVED,JSON.stringify(l))}catch(e){return null}
 return i<0;
}
function initials(){
 var fa=txt('selectedLocationTitle')||'',pm=fa.match(/\(([A-Za-z0-9 .\-]{2,12})\)/),en=pm?pm[1]:(txt('selectedLocationEnglish')||'');var fa0=txt('selectedLocationTitle')||'';
 var w=en.replace(/\(.*?\)/g,'').split(/[\s\-\/]+/).filter(function(x){return /^[A-Za-z]/.test(x)});
 if(w.length>=2)return (w[0][0]+w[1][0]+(w[2]?w[2][0]:'')).toUpperCase().slice(0,3);
 if(w.length===1)return w[0].slice(0,4).toUpperCase();
 return (fa0||fa).trim().slice(0,1);
}
function build(){
 var host=doc.querySelector('.globe-panel');if(!host||$('kbPlaceCard'))return;
 card=doc.createElement('aside');card.id='kbPlaceCard';card.className='kbp';card.hidden=true;card.setAttribute('aria-live','polite');
 card.innerHTML='<div class="kbp-hd"><i class="kbp-h"></i><button type="button" class="kbp-x" data-a="x">'+ic('x')+'</button></div>'
 +'<div class="kbp-r" data-a="more" role="button" tabindex="0"><div class="kbp-lg"></div><div class="kbp-tx"><div class="kbp-t"></div><div class="kbp-s"></div></div><span class="kbp-up">'+ic('up')+'</span></div>'
 +'<div class="kbp-tiles"></div>'
 +'<div class="kbp-btns"><button type="button" class="ib" data-a="save">'+ic('save')+'</button><button type="button" class="p" data-a="profile">'+ic('doc')+'<span></span></button><button type="button" class="ib" data-a="share">'+ic('share')+'</button></div>'
 +'<div class="kbp-toast" hidden></div>';
 host.appendChild(card);
 els.t=card.querySelector('.kbp-t');els.s=card.querySelector('.kbp-s');els.lg=card.querySelector('.kbp-lg');els.tiles=card.querySelector('.kbp-tiles');els.toast=card.querySelector('.kbp-toast');
 card.addEventListener('click',onClick);
 card.querySelector('.kbp-r').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();onClick({target:e.target})}});
 // "on 2D map" lives as a row inside the details sheet
 var act=doc.querySelector('#selectedLocationCard .atlas-place-main-actions');
 if(act&&!$('kbTo2D')){var r=doc.createElement('button');r.type='button';r.id='kbTo2D';r.className='kbp-rowbtn';r.innerHTML=ic('pin')+'<span></span>'+ic('lt');act.insertAdjacentElement('afterend',r);r.addEventListener('click',function(){onClick({target:r,_2d:true})});setRow();
  var k=doc.createElement('button');k.type='button';k.id='kbToSky';k.className='kbp-rowbtn';k.hidden=true;k.innerHTML=ic('tgt')+'<span></span>'+ic('lt');r.insertAdjacentElement('afterend',k);
  k.addEventListener('click',function(){var row=window.__kbGetSelected&&window.__kbGetSelected();if(row&&window.KeybanSats)window.KeybanSats.showStation({id:row.id,name:row.fa,lat:row.lat,lon:row.lon})})}
}
function txt(id){var n=$(id);return n?n.textContent.trim():''}
function coords(){
 var m=txt('selectedLocationCoordinates').match(/(-?\d+(?:\.\d+)?)\s*°?\s*,\s*(-?\d+(?:\.\d+)?)/);
 return m?{lat:parseFloat(m[1]),lon:parseFloat(m[2]),raw:m}:null;
}
function dms(v,pos,neg){var a=Math.abs(v);var s=(Math.round(a*100)/100).toFixed(2);return fa(s)+'°'+(v>=0?pos:neg)}
function fill(){
 var t=T(),src=$('selectedLocationCard');if(!card||!src)return;
 els.t.textContent=txt('selectedLocationTitle');
 var pl=txt('selectedLocationPlace').split(/[،,]/).map(function(x){return x.trim()}).filter(Boolean);
 els.s.textContent=[txt('selectedLocationKind'),pl.length?pl[pl.length-1]:''].filter(Boolean).join(' · ');
 els.lg.textContent=initials();
 var c=coords(),cat=txt('selectedLocationCategory').split(/[،,]/)[0].trim();
 var pr=txt('selectedLocationCoordinates')+' '+txt('selectedLocationPrecision');
 var acc=/مرجع|تقریبی|reference|approx/i.test(pr)?t.ref:(/مبنای مختصات|basis/i.test(pr)?t.exact:t.unv);
 var tiles=[['lat',c?dms(c.lat,'N','S'):'—',t.lat],['lon',c?dms(c.lon,'E','W'):'—',t.lon],['tag',cat||'—',t.cat],['tgt',acc,t.acc]];
 els.tiles.replaceChildren();
 tiles.forEach(function(x){var d=doc.createElement('div');d.className='kbp-tile';d.innerHTML=ic(x[0]);var b=doc.createElement('b');b.textContent=x[1];var sm=doc.createElement('small');sm.textContent=x[2];d.append(b,sm);els.tiles.appendChild(d)});
 card.querySelector('.p span').textContent=t.profile;
 var sv=card.querySelector('[data-a=save]');sv.classList.toggle('on',isSaved());sv.setAttribute('aria-pressed',isSaved()?'true':'false');sv.setAttribute('aria-label',t.save);
 card.querySelector('[data-a=share]').setAttribute('aria-label',t.share);
 card.querySelector('.kbp-x').setAttribute('aria-label',t.close);card.querySelector('.kbp-r').setAttribute('aria-label',t.more);
 setRow();
 fit();
}
function setRow(){var k=$('kbToSky');if(k){var row=window.__kbGetSelected&&window.__kbGetSelected(),gs=!!(row&&row.categories&&(row.categories.indexOf('ground_station')>=0||row.categories.indexOf('mission_control')>=0));if(k.hidden===gs)k.hidden=!gs;var ks=k.querySelector('span'),kv=T().sky;if(ks.textContent!==kv)ks.textContent=kv}var r=$('kbTo2D');if(!r)return;var sp=r.querySelector('span'),v=T().map2d;if(sp.textContent!==v)sp.textContent=v}
function fit(){
 var n=els.t;n.style.fontSize='';var fs=17;
 while(n.scrollWidth>n.clientWidth+1&&fs>12){fs-=.5;n.style.fontSize=fs+'px'}
}
function snap(){var p=$('mobileMainSheet');return p?p.dataset.mobileSnap:'collapsed'}
function sync(){
 var src=$('selectedLocationCard');if(!card||!src)return;
 var show=isPhone()&&!src.hidden&&snap()==='collapsed'&&doc.body.classList.contains('mobile-sheet-ready');
 if(show){fill();doc.body.style.setProperty('--kbp-h',card.offsetHeight+'px')}
 if(card.hidden===!show)return;
 card.hidden=!show;doc.body.classList.toggle('kb-place-open',show);if(show)doc.body.style.setProperty('--kbp-h',card.offsetHeight+'px');
 try{window.dispatchEvent(new Event('resize'));setTimeout(function(){window.dispatchEvent(new Event('resize'))},280)}catch(e){}
}
function toast(m){els.toast.textContent=m;els.toast.hidden=false;clearTimeout(tt);tt=setTimeout(function(){els.toast.hidden=true},1600)}
function onClick(e){
 var b=e._2d?{dataset:{a:'map2d'}}:(e.target.closest?e.target.closest('[data-a]'):null);if(!b)return;var a=b.dataset.a,t=T();
 if(a==='x'){var x=$('selectedLocationClose');if(x)x.click();return}
 if(a==='more'){var q=doc.querySelector('[data-mobile-quick="place"]');if(q&&!q.disabled)q.click();return}
 if(a==='profile'){var p=$('selectedLocationProfile');if(p)p.click();return}
 if(a==='save'){var r=toggleSave();if(r===null)return;var sv=card.querySelector('[data-a=save]');sv.classList.toggle('on',r);sv.setAttribute('aria-pressed',r?'true':'false');toast(r?t.saved:t.unsaved);return}
 if(a==='share'){
  var title=txt('selectedLocationTitle'),c=coords(),text=title+(c?' — '+c.lat.toFixed(5)+', '+c.lon.toFixed(5):'');
  if(navigator.share){navigator.share({title:title,text:text}).catch(function(){})}
  else{var cp=$('atlasCopyCoordinates');if(cp)cp.click();else if(navigator.clipboard)navigator.clipboard.writeText(text).catch(function(){});toast(t.copied)}
  return;
 }
 if(a==='map2d'){
  var c2=coords();
  try{var P=window.parent;if(P&&P!==window){if(c2&&P.map&&P.map.jumpTo)P.map.jumpTo({center:[c2.lon,c2.lat],zoom:8.5});var sw=P.document.querySelector('#kbModeSwitch [data-mode="2d"]');if(sw)sw.click()}}catch(err){}
 }
}
function start(){
 build();var src=$('selectedLocationCard');if(!src)return;
 window.KeybanPlaceCard={sync:sync};
 new MutationObserver(sync).observe(src,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(function(){if(!card.hidden)fill()}).observe(src,{childList:true,subtree:true,characterData:true});
 var sheet=$('mobileMainSheet');if(sheet)new MutationObserver(sync).observe(sheet,{attributes:true,attributeFilter:['data-mobile-snap']});
 new MutationObserver(function(){if(!card.hidden)fill()}).observe(root,{attributes:true,attributeFilter:['lang']});
 addEventListener('resize',function(){var s=isPhone()&&!src.hidden&&snap()==='collapsed';if(s===card.hidden)sync()});
 sync();
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
})();
