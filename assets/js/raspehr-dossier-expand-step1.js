/* RASPEHR v2D additive desktop dossier expansion across all map entity categories. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;
  function boot() {
    var panel=document.getElementById('detail');
    if (!panel || !document.getElementById('detailBody') || panel.querySelector('.rs-dossier-expand-btn')) return;
    var button=document.createElement('button');
    button.type='button';button.className='rs-dossier-expand-btn';
    button.setAttribute('aria-controls','detailBody');
    button.setAttribute('aria-expanded','false');
    panel.insertBefore(button,document.getElementById('detailBody'));
    var mq=window.matchMedia('(min-width: 761px)');
    function label() {
      var l=null;try{l=window.localStorage.getItem('orbita_lang');}catch(_){}
      l=l||document.documentElement.lang||'fa';
      var expanded=panel.classList.contains('rs-dossier-expanded');
      var title=l==='en'?(expanded?'Restore dossier size':'Expand dossier'):
        l==='ar'?(expanded?'استعادة حجم الملف':'تكبير الملف'):
        (expanded?'بازگشت به اندازه عادی':'نمایش تمام‌صفحه شناسنامه');
      button.title=title;button.setAttribute('aria-label',title);
      button.textContent=expanded?'↙':'⛶';
      button.setAttribute('aria-expanded',String(expanded));
    }
    function resizeCharts(){window.dispatchEvent(new Event('resize'));}
    function setExpanded(want) {
      if(want&&!mq.matches)return;
      if(!panel.classList.contains('open')&&want)return;
      var should=!!want;
      if(panel.classList.contains('rs-dossier-expanded')===should)return;
      var scrollTop=panel.scrollTop;
      panel.classList.toggle('rs-dossier-expanded',should);
      panel.scrollTop=scrollTop;
      label();resizeCharts();
    }
    button.addEventListener('click',function(){setExpanded(!panel.classList.contains('rs-dossier-expanded'));});
    var observer=new MutationObserver(function(){
      if(!panel.classList.contains('open'))setExpanded(false);
      label();
    });
    observer.observe(panel,{attributes:true,attributeFilter:['class']});
    if(mq.addEventListener)mq.addEventListener('change',function(e){if(!e.matches)setExpanded(false);});
    else if(mq.addListener)mq.addListener(function(e){if(!e.matches)setExpanded(false);});
    document.addEventListener('keydown',function(ev){
      if(ev.key!=='Escape'||!panel.classList.contains('rs-dossier-expanded'))return;
      if(document.querySelector('dialog[open]'))return;
      ev.preventDefault();ev.stopImmediatePropagation();setExpanded(false);button.focus();
    },true);
    label();
    window.RASPEHR_DOSSIER_EXPAND={setExpanded:setExpanded,isExpanded:function(){return panel.classList.contains('rs-dossier-expanded');}};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
