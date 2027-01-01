/* Keyban v74 — 3D shell: mode capsule, search button, category chips. 3D is always dark green. */
(function(){
'use strict';
var doc=document,root=doc.documentElement;
function lock(){if(root.getAttribute('data-keyban-theme')!=='navy')root.setAttribute('data-keyban-theme','navy')}
lock();new MutationObserver(lock).observe(root,{attributes:true,attributeFilter:['data-keyban-theme']});

var L={
 fa:{places:'مکان‌ها',launches:'پرتاب‌ها',sats:'ماهواره‌ها',soon:'به‌زودی',search:'جستجو',all:'همه',chips:'فیلتر دسته‌ها',modes:'حالت‌های کره'},
 en:{places:'Places',launches:'Launches',sats:'Satellites',soon:'Coming soon',search:'Search',all:'All',chips:'Category filters',modes:'Globe modes'},
 ar:{places:'الأماكن',launches:'الإطلاقات',sats:'الأقمار',soon:'قريبًا',search:'بحث',all:'الكل',chips:'تصفية الفئات',modes:'أوضاع الكرة'}
};
function T(){return L[(root.lang||'fa').split('-')[0]]||L.fa}

var IC={
 places:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
 launches:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 2 5 6 5 10l-2 3H9l-2-3c0-4 2-8 5-10z"/><path d="M9 16l-3 3 1 2 3-2M15 16l3 3-1 2-3-2"/><circle cx="12" cy="10" r="1.5"/></svg>',
 sats:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l3-3 3 3-3 3zM5 11l3-3 3 3-3 3zM13 15l3-3 3 3-3 3z"/><path d="M10 12l2 2M4 20l5-5"/></svg>',
 all:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>'
};
function setSeg(b,key,text){b.innerHTML=IC[key];var sp=doc.createElement('span');sp.textContent=text;b.appendChild(sp)}
function build(){
 var host=doc.querySelector('.globe-panel');if(!host||doc.getElementById('kbShell'))return;
 var t=T(),s=doc.createElement('div');s.id='kbShell';s.className='kbs';
 s.innerHTML='<div class="kbs-top"><button type="button" id="kbsSearch" class="kbs-circ"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>'
 +'<div class="kbs-seg" role="group"><button type="button" class="on" data-m="places" aria-pressed="true"></button><button type="button" data-m="launches" aria-pressed="false"></button><button type="button" data-m="sats" aria-pressed="false"></button></div></div>'
 +'<div class="kbs-chips" id="kbsChips" role="group"></div><div class="kbs-toast" id="kbsToast" role="status" aria-live="polite" hidden></div>';
 host.appendChild(s);
 label();
 doc.getElementById('kbsSearch').addEventListener('click',function(){
  var b=doc.querySelector('[data-mobile-quick="search"]');
  if(b){b.click();setTimeout(function(){var i=doc.getElementById('entitySearch');if(i)i.focus({preventScroll:true})},260)}
  else{var tab=doc.querySelector('[data-mobile-tab="search"]');if(tab)tab.click();var i=doc.getElementById('entitySearch');if(i)i.focus()}
 });
 s.querySelector('.kbs-seg').addEventListener('click',function(e){
  var b=e.target.closest('button[data-m]');if(!b)return;
  if(b.getAttribute('aria-disabled')==='true'){toast(b.textContent.trim()+' — '+T().soon);return}
  var m=b.dataset.m;if(window.KeybanSats&&m!=='sats')window.KeybanSats.setMode(false);if(window.KeybanLaunches&&m!=='launches')window.KeybanLaunches.setMode(false);
  if(m==='sats'&&window.KeybanSats)window.KeybanSats.setMode(true);if(m==='launches'&&window.KeybanLaunches)window.KeybanLaunches.setMode(true);
  s.querySelectorAll('.kbs-seg button').forEach(function(x){var on=x===b;x.classList.toggle('on',on);if(x.getAttribute('aria-disabled')!=='true')x.setAttribute('aria-pressed',on?'true':'false')});
 });
}
function label(){
 var t=T(),s=doc.getElementById('kbShell');if(!s)return;
 setSeg(s.querySelector('[data-m=places]'),'places',t.places);
 setSeg(s.querySelector('[data-m=launches]'),'launches',t.launches);
 setSeg(s.querySelector('[data-m=sats]'),'sats',t.sats);
 s.querySelector('.kbs-seg').setAttribute('aria-label',t.modes);
 doc.getElementById('kbsChips').setAttribute('aria-label',t.chips);
 var b=doc.getElementById('kbsSearch');b.setAttribute('aria-label',t.search);b.title=t.search;
}
var tt;function toast(m){var n=doc.getElementById('kbsToast');if(!n)return;n.textContent=m;n.hidden=false;clearTimeout(tt);tt=setTimeout(function(){n.hidden=true},1800)}

/* chips mirror the category checkboxes that the atlas already owns */
function chips(){
 var legend=doc.getElementById('entityLegend'),box=doc.getElementById('kbsChips');if(!legend||!box)return;
 var items=legend.querySelectorAll('label.legend-item');if(!items.length)return;
 var frag=doc.createDocumentFragment(),t=T();
 var all=doc.createElement('button');all.type='button';all.className='kbs-chip kbs-all';all.innerHTML=IC.all+'<span></span>';all.lastChild.textContent=t.all;frag.appendChild(all);
 items.forEach(function(lab){
  var inp=lab.querySelector('input'),dot=lab.querySelector('.legend-dot'),txt=lab.querySelector('span:last-child');
  var c=doc.createElement('button');c.type='button';c.className='kbs-chip';c._in=inp;
  var d=doc.createElement('i');d.style.setProperty('--c',dot?dot.style.getPropertyValue('--dot'):'#fff');
  var n=doc.createElement('span');n.textContent=(txt?txt.textContent:inp.getAttribute('aria-label')||'').replace(/\s*\([^)]*\)\s*$/,'');
  c.append(d,n);frag.appendChild(c);
 });
 box.replaceChildren(frag);sync();try{window.dispatchEvent(new Event('resize'))}catch(e){}
}
function sync(){
 var box=doc.getElementById('kbsChips');if(!box)return;var on=0,tot=0;
 box.querySelectorAll('.kbs-chip:not(.kbs-all)').forEach(function(c){var v=c._in&&c._in.checked;tot++;if(v)on++;c.classList.toggle('on',!!v);c.setAttribute('aria-pressed',v?'true':'false')});
 var a=box.querySelector('.kbs-all');if(a){a.classList.toggle('on',tot>0&&on===tot);a.setAttribute('aria-pressed',on===tot?'true':'false')}
}
function wire(){
 var box=doc.getElementById('kbsChips'),legend=doc.getElementById('entityLegend');if(!box||!legend)return;
 box.addEventListener('click',function(e){
  var c=e.target.closest('.kbs-chip');if(!c)return;
  if(c.classList.contains('kbs-all')){var b=doc.getElementById('categoryAll');if(b)b.click();setTimeout(sync,30);return}
  if(c._in)c._in.click();setTimeout(sync,30);
 });
 legend.addEventListener('change',sync);
 ['categoryAll','categoryNone'].forEach(function(id){var b=doc.getElementById(id);if(b)b.addEventListener('click',function(){setTimeout(sync,60)})});
 new MutationObserver(function(){if(!box.querySelector('.kbs-chip:not(.kbs-all)'))chips()}).observe(legend,{childList:true});
 new MutationObserver(function(){label();chips()}).observe(root,{attributes:true,attributeFilter:['lang']});
}
function start(){build();wire();chips();var n=0,iv=setInterval(function(){chips();if(++n>20||doc.querySelectorAll('#entityLegend label.legend-item').length)clearInterval(iv)},400)}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
})();
