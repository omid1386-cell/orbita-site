/* KEYBAN: preserve current index.html; recognize prior inline splash release if present. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;
  var current=document.currentScript;
  function compat() {
    if(window.KEYBAN_UI_COMPAT_LOADED || document.querySelector('script[data-keyban-compat]'))return;
    if(!current||!current.src)return;
    var tag=document.createElement('script');tag.src=new URL('keyban-ui-compat.js?v=20261216-keyban-merged',current.src).href;
    tag.setAttribute('data-keyban-compat','1');document.head.appendChild(tag);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',compat,{once:true});else compat();
  var splash=document.getElementById('raspehrSplash');
  document.title=document.title.replace(/رَسپهر|رسپهر/g,'کی‌بان').replace(/\b(?:ORBITA|RASPEHR)\b/g,'KEYBAN');
  var brand=document.querySelector('.topbar .logo b');if(brand){brand.textContent='KEYBAN';brand.setAttribute('aria-label','کی‌بان — KEYBAN');}
  if(splash) {
    var fa=splash.querySelector('.raspehr-title'),en=splash.querySelector('.raspehr-latin');
    if(fa)fa.textContent='کی‌بان';if(en)en.textContent='KEYBAN';splash.setAttribute('aria-label','در حال آماده‌سازی کی‌بان');
  }
  if(typeof window.KEYBAN_RELEASE_SPLASH==='function'){
    window.RASPEHR_READY=function(){if(window.performance&&performance.mark)performance.mark('raspehr-map-visible');window.KEYBAN_RELEASE_SPLASH('map-ready');};return;
  }
  if(!splash)return;
  var logo=splash.querySelector('.raspehr-espash[data-raspehr-src]');if(logo)logo.src=logo.getAttribute('data-raspehr-src');
  var finished=false,deadline;
  function release(reason){
    if(finished)return;finished=true;clearTimeout(deadline);
    if(window.performance&&performance.mark)performance.mark('keyban-shell-visible');
    splash.classList.add('raspehr-complete');splash.setAttribute('aria-hidden','true');splash.style.pointerEvents='none';
    window.setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash);},400);
  }
  window.KEYBAN_RELEASE_SPLASH=release;
  window.RASPEHR_READY=function(){if(window.performance&&performance.mark)performance.mark('raspehr-map-visible');release('map-ready');};
  var skip=document.getElementById('raspehrSkip');if(skip){skip.hidden=false;skip.addEventListener('click',function(){release('skip');});}
  deadline=window.setTimeout(function(){release('deadline');},2800);
})();
