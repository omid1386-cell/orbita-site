/* RASPEHR - additive 3D desktop dossier host sizing; iframe content remains canonical. */
(function () {
  'use strict';
  function boot() {
    var overlay=document.getElementById('dossierOverlay');
    var head=overlay&&overlay.querySelector('.stage4-dossier-head');
    var close=document.getElementById('dossierClose');
    if(!overlay||!head||!close||document.getElementById('rs3dDossierExpand'))return;
    var button=document.createElement('button');
    button.id='rs3dDossierExpand';button.type='button';
    button.setAttribute('aria-controls','dossierFrame');
    head.insertBefore(button,close);
    var mq=window.matchMedia('(min-width: 761px)');
    function label(){var expanded=overlay.classList.contains('rs-dossier-expanded');
      button.textContent=expanded?'↙':'⛶';
      button.setAttribute('aria-expanded',String(expanded));
      var title=expanded?'بازگشت به اندازه عادی شناسنامه':'نمایش تمام‌صفحه شناسنامه';
      button.setAttribute('aria-label',title);button.title=title;
    }
    function resizeFrame(){
      var frame=document.getElementById('dossierFrame');
      try {
        var body=frame&&frame.contentDocument&&frame.contentDocument.getElementById('detailBody');
        if(body)body.style.maxWidth=overlay.classList.contains('rs-dossier-expanded')?'1440px':'';
      } catch (_) { /* the existing same-origin host normally permits this */ }
      window.dispatchEvent(new Event('resize'));
    }
    var dossierFrame=document.getElementById('dossierFrame');
    if(dossierFrame)dossierFrame.addEventListener('load',resizeFrame);
    function setExpanded(value){
      if(value&&(!mq.matches||overlay.hidden||overlay.classList.contains('stage4-dossier-prewarm')))return;
      if(overlay.classList.contains('rs-dossier-expanded')===!!value)return;
      overlay.classList.toggle('rs-dossier-expanded',!!value);label();resizeFrame();
    }
    button.addEventListener('click',function(){setExpanded(!overlay.classList.contains('rs-dossier-expanded'));});
    new MutationObserver(function(){if(overlay.hidden||overlay.classList.contains('stage4-dossier-prewarm'))setExpanded(false);label();})
      .observe(overlay,{attributes:true,attributeFilter:['hidden','class']});
    if(mq.addEventListener)mq.addEventListener('change',function(e){if(!e.matches)setExpanded(false);});
    else if(mq.addListener)mq.addListener(function(e){if(!e.matches)setExpanded(false);});
    window.addEventListener('keydown',function(ev){
      if(ev.key!=='Escape'||!overlay.classList.contains('rs-dossier-expanded'))return;
      ev.preventDefault();ev.stopImmediatePropagation();setExpanded(false);button.focus();
    },true);
    label();
    window.RASPEHR_3D_DOSSIER_EXPAND={setExpanded:setExpanded,isExpanded:function(){return overlay.classList.contains('rs-dossier-expanded');}};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
