/* KEYBAN compatibility bootstrap: preserves the current HTML/K2/K3/K4 modules.
   Registers existing stage assets and localizes nav labels. */
(function () {
  'use strict';
  if (window.KEYBAN_UI_COMPAT_LOADED) return;
  window.KEYBAN_UI_COMPAT_LOADED = true;
  var current = document.currentScript;
  if (!current || !current.src) return;
  var scriptUrl = new URL(current.src, location.href);
  var root = new URL('../../', scriptUrl);
  var three = location.pathname.indexOf(new URL('raspehr-3d/', root).pathname) === 0;
  var embedded = !!window.RASPEHR_PROFILE_EMBEDDED;
  var version = '?v=20261216-keyban-s11b';
  var frames = new WeakSet();
  function registerFrame() {
    if(three || embedded)return;
    var frame=document.getElementById('raspehrStage5Frame');if(!frame||frames.has(frame))return;
    frames.add(frame);
    function inject() {
      try {
        var d=frame.contentDocument,w=frame.contentWindow;
        if(!d||!w||w.location.origin!==location.origin||w.location.pathname.indexOf(new URL('raspehr-3d/',root).pathname)!==0)return;
        if(w.KEYBAN_UI_COMPAT_LOADED||d.querySelector('script[data-keyban-compat]'))return;
        var s=d.createElement('script');s.src=scriptUrl.href;s.setAttribute('data-keyban-compat','1');d.head.appendChild(s);
      }catch(_){/* unrelated or cross-origin frame: untouched */}
    }
    frame.addEventListener('load',inject);
    if(frame.contentDocument && frame.contentDocument.readyState==='complete') inject();
  }
  var nav = [
    ['.rsis-entry-label','جست‌وجوی صنعتی','Industrial search','البحث الصناعي'],
    ['.rsif-entry-label','بانک زیرساخت‌ها','Infrastructure database','قاعدة بيانات البنية التحتية'],
    ['.rsrel-entry-label','شبکه ارتباطات','Relationship network','شبكة العلاقات'],
    ['.rsc-entry-label','مقایسه','Compare','مقارنة'],
    ['.rsmb-entry-label','بانک مأموریت‌ها','Mission database','قاعدة بيانات المهمات'],
    ['#upcomingLandingsBtn > span:last-child','فرودهای پیش‌رو','Upcoming landings','عمليات الهبوط القادمة']
  ];
  function localizeNav() {
    var l=(document.documentElement.lang||'fa').split('-')[0], idx=l==='en'?2:l==='ar'?3:1;
    nav.forEach(function(x){document.querySelectorAll(x[0]).forEach(function(e){
      e.setAttribute('data-rsnav-fa',x[1]);e.setAttribute('data-rsnav-en',x[2]);e.setAttribute('data-rsnav-ar',x[3]);
      if(e.textContent!==x[idx])e.textContent=x[idx];
    });});
  }
  function present(path,selector,attribute) {
    var expected=new URL(path,root);
    return Array.prototype.some.call(document.querySelectorAll(selector),function(el){
      try {var u=new URL(el.getAttribute(attribute),document.baseURI);return u.origin===expected.origin&&u.pathname===expected.pathname;}catch(_){return false;}
    });
  }
  function css(path) {
    if(present(path,'link[rel="stylesheet"][href]','href'))return;
    var e=document.createElement('link');e.rel='stylesheet';e.href=new URL(path+version,root).href;document.head.appendChild(e);
  }
  function js(path) {
    if(present(path,'script[src]','src'))return Promise.resolve();
    return new Promise(function(resolve) {
      var e=document.createElement('script');e.src=new URL(path+version,root).href;e.async=false;
      // None of these stage modules (mobile polish, research/guide/tour, financial and
      // mission-partners panels, wayback imagery, satellite handoff) are needed for the
      // first visible map paint, so they should not compete with it for bandwidth.
      e.fetchPriority='low';
      e.onload=resolve;e.onerror=function(){console.warn('[KEYBAN] stage asset unavailable',path);resolve();};
      document.head.appendChild(e);
    });
  }
  function run() {
    if(!three && !embedded)localizeNav();
    if(!three && !embedded)new MutationObserver(localizeNav).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    registerFrame();
    if(!three){css('assets/css/keyban-mobile-v3.css');js('assets/js/keyban-mobile-v3.js');}
    if(embedded)return; // profile-only iframe receives only the mobile dossier patch.
    if(three) {
      css('raspehr-3d/assets/css/raspehr-i18n-3d-step1.css');
      css('raspehr-3d/assets/css/raspehr-dossier-expand-step1.css');
      js('raspehr-3d/assets/js/raspehr-i18n-3d-step1.js').then(function(){return js('raspehr-3d/assets/js/raspehr-dossier-expand-step1.js');});
    } else {
      css('assets/css/raspehr-dossier-expand-step1.css');
      css('assets/css/raspehr-wayback-stage5.css');
      css('assets/css/keyban-research-v45.css');
      js('assets/js/keyban-research-v45.js');
      css('assets/css/keyban-guide-v7.css');
      js('assets/js/keyban-guide-v7.js');
      css('assets/css/keyban-tour-v7.css');
      js('assets/js/keyban-tour-v7.js');
      css('assets/css/keyban-financial-v9.css');
      js('assets/js/keyban-financial-v9.js');
      css('assets/css/keyban-mission-partners-v8.css');
      js('assets/js/keyban-mission-partners-v8.js');
      // K4 must already exist in the current site. Do not replace its settings or API key.
      js('assets/js/raspehr-i18n-bridge-step1.js').then(function(){return js('assets/js/raspehr-dossier-expand-step1.js');}).then(function(){return js('assets/js/raspehr-wayback-stage5-config.js');}).then(function(){return js('assets/js/raspehr-wayback-stage5.js');});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
