/* KEYBAN: preserve current index.html; recognize prior inline splash release if present. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;
  var current=document.currentScript;
  function compat() {
    if(window.KEYBAN_UI_COMPAT_LOADED || document.querySelector('script[data-keyban-compat]'))return;
    if(!current||!current.src)return;
    var tag=document.createElement('script');tag.src=new URL('keyban-ui-compat.js?v=20261216-keyban-s11b',current.src).href;
    tag.setAttribute('data-keyban-compat','1');document.head.appendChild(tag);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',compat,{once:true});else compat();
  var splash=document.getElementById('raspehrSplash');
  if(typeof window.KEYBAN_RELEASE_SPLASH==='function'){
    window.RASPEHR_READY=function(){if(window.performance&&performance.mark)performance.mark('raspehr-map-visible');window.KEYBAN_RELEASE_SPLASH('map-ready');};return;
  }
  if(!splash)return;
  var logo=splash.querySelector('.raspehr-espash[data-raspehr-src]');if(logo)logo.src=logo.getAttribute('data-raspehr-src');
  var finished=false;
  function release(reason){
    if(finished)return;finished=true;
    if(window.performance&&performance.mark)performance.mark('keyban-shell-visible');
    splash.classList.add('raspehr-complete');splash.setAttribute('aria-hidden','true');splash.style.pointerEvents='none';
    window.setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash);},400);
  }
  window.KEYBAN_RELEASE_SPLASH=release;
  window.RASPEHR_READY=function(){if(window.performance&&performance.mark)performance.mark('raspehr-map-visible');release('map-ready');};
  // KEYBAN: the splash must stay up until the map and its default layers are actually
  // rendered (window.RASPEHR_READY fires only once that is true) — it is intentionally not
  // time-boxed, because a fixed timeout would force-close it onto an empty/partial map on a
  // slow connection, which is exactly the "loading after the splash" the design must avoid.
  // The only early exit is this explicit, user-initiated skip button.
  var skip=document.getElementById('raspehrSkip');if(skip){skip.hidden=false;skip.addEventListener('click',function(){release('skip');});}
})();
