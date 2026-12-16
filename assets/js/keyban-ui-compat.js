/* KEYBAN compatibility bootstrap: preserves the current HTML/K2/K3/K4 modules.
   Only registers existing stage assets and updates known display-only text. */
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
  var phrases = {
  "این فهرست از داده‌های فعلی رسپهر ساخته شده و شامل سایت‌های غیرفعال یا برنامه‌ریزی‌شده نیز هست؛ منابعِ شناسنامه تأیید همه تجهیزات نیستند.": "این فهرست از داده‌های فعلی کی‌بان ساخته شده و شامل سایت‌های غیرفعال یا برنامه‌ریزی‌شده نیز هست؛ منابعِ شناسنامه تأیید همه تجهیزات نیستند.",
  "Built from current RASPEHR data, including inactive or planned launch sites; dossier sources do not verify every listed component.": "Built from current KEYBAN data, including inactive or planned launch sites; dossier sources do not verify every listed component.",
  "هذا فهرس من بيانات رَسپهر الحالية، ويشمل مواقع غير نشطة أو مخططاً لها؛ ولا تؤكد مصادر الملفات كل المعدات.": "هذا فهرس من بيانات کی‌بان الحالية، ويشمل مواقع غير نشطة أو مخططاً لها؛ ولا تؤكد مصادر الملفات كل المعدات.",
  "ORBITA VISUAL ARCHIVE": "KEYBAN VISUAL ARCHIVE",
  "آمار فقط بر اساس رکوردهای ثبت‌شده در رسپهر محاسبه شده است؛ نشان‌دهنده کل صنعت فضایی این کشور نیست.": "آمار فقط بر اساس رکوردهای ثبت‌شده در کی‌بان محاسبه شده است؛ نشان‌دهنده کل صنعت فضایی این کشور نیست.",
  "مقایسه فقط بر اساس داده‌های ثبت‌شده در رسپهر است، نه رتبه‌بندی واقعی کشورها.": "مقایسه فقط بر اساس داده‌های ثبت‌شده در کی‌بان است، نه رتبه‌بندی واقعی کشورها.",
  "در حال محاسبه آمار کشور از بانک اطلاعاتی رسپهر…": "در حال محاسبه آمار کشور از بانک اطلاعاتی کی‌بان…",
  "Counts reflect records in the RASPEHR dataset, not a complete census of this country’s space sector.": "Counts reflect records in the KEYBAN dataset, not a complete census of this country’s space sector.",
  "Compares RASPEHR registered data only—not national industry rankings.": "Compares KEYBAN registered data only—not national industry rankings.",
  "Calculating national counts from the RASPEHR database…": "Calculating national counts from the KEYBAN database…",
  "تستند الأعداد إلى سجلات رسپهر فقط، وليست إحصاءً شاملاً لقطاع الفضاء في الدولة.": "تستند الأعداد إلى سجلات کی‌بان فقط، وليست إحصاءً شاملاً لقطاع الفضاء في الدولة.",
  "مقارنة السجلات في رسپهر فقط، وليست تصنيفاً لقطاع الدول.": "مقارنة السجلات في کی‌بان فقط، وليست تصنيفاً لقطاع الدول.",
  "جارٍ حساب الإحصاءات من قاعدة بيانات رسپهر…": "جارٍ حساب الإحصاءات من قاعدة بيانات کی‌بان…",
  "منبع: Launch Library 2 و برنامه‌های گردآوری‌شده ORBITA · پوشش ناقص است؛ زمان فرود قطعی نیست.": "منبع: Launch Library 2 و برنامه‌های گردآوری‌شده کی‌بان · پوشش ناقص است؛ زمان فرود قطعی نیست.",
  "Source: Launch Library 2 and ORBITA curated entries · Coverage is partial; landing times are not confirmed.": "Source: Launch Library 2 and KEYBAN curated entries · Coverage is partial; landing times are not confirmed.",
  "المصدر: Launch Library 2 وسجلات ORBITA · التغطية جزئية وأوقات الهبوط غير مؤكدة.": "المصدر: Launch Library 2 وسجلات KEYBAN · التغطية جزئية وأوقات الهبوط غير مؤكدة.",
  "مشخصات ثبت‌شده در رسپهر": "مشخصات ثبت‌شده در کی‌بان",
  "این فهرست فقط بازتاب داده‌های پیشین رسپهر است؛ «ثبت‌شده» به معنی تأیید مستقل، فعالیت فعلی یا آمادگی عملیاتی نیست.": "این فهرست فقط بازتاب داده‌های پیشین کی‌بان است؛ «ثبت‌شده» به معنی تأیید مستقل، فعالیت فعلی یا آمادگی عملیاتی نیست.",
  "Recorded in RASPEHR": "Recorded in KEYBAN",
  "These are legacy RASPEHR entries, not independent confirmation of current operations, licensing or launch readiness.": "These are legacy KEYBAN entries, not independent confirmation of current operations, licensing or launch readiness.",
  "البيانات المسجلة في RASPEHR": "البيانات المسجلة في KEYBAN",
  "هذه بيانات RASPEHR السابقة ولا تؤكد التشغيل الحالي أو الترخيص أو الجاهزية للإطلاق.": "هذه بيانات KEYBAN السابقة ولا تؤكد التشغيل الحالي أو الترخيص أو الجاهزية للإطلاق.",
  "ثبت‌شده در بانک مأموریت‌های رسپهر": "ثبت‌شده در بانک مأموریت‌های کی‌بان",
  "فیلد اپراتور در بانک رسپهر؛ بدون تأیید مستقل بیرونی": "فیلد اپراتور در بانک کی‌بان؛ بدون تأیید مستقل بیرونی",
  "Recorded in the RASPEHR mission catalogue": "Recorded in the KEYBAN mission catalogue",
  "RASPEHR catalogue operator field; not independently verified externally": "KEYBAN catalogue operator field; not independently verified externally",
  "مسجل في فهرس رسپهر للمهام": "مسجل في فهرس کی‌بان للمهام",
  "حقل المشغّل في فهرس رسپهر دون تحقق خارجي مستقل": "حقل المشغّل في فهرس کی‌بان دون تحقق خارجي مستقل",
  "۴۶۳ موجودیت یکتا از بانک‌های موجود رسپهر": "۴۶۳ موجودیت یکتا از بانک‌های موجود کی‌بان",
  "این جست‌وجو از داده‌های موجود رسپهر ساخته شده است؛ حضور یک نام یا محصول در متن به‌تنهایی تأیید فنی یا عملیاتی مستقل نیست.": "این جست‌وجو از داده‌های موجود کی‌بان ساخته شده است؛ حضور یک نام یا محصول در متن به‌تنهایی تأیید فنی یا عملیاتی مستقل نیست.",
  "این نام‌ها از فهرست محصول در شناسنامه رسپهر استخراج شده‌اند و تأیید مستقل مشخصات یا وضعیت عملیاتی نیستند.": "این نام‌ها از فهرست محصول در شناسنامه کی‌بان استخراج شده‌اند و تأیید مستقل مشخصات یا وضعیت عملیاتی نیستند.",
  "463 distinct entities from existing RASPEHR catalogs": "463 distinct entities from existing KEYBAN catalogs",
  "Built from existing RASPEHR catalogs. A product or capability mentioned in a record is not independent verification of operational status.": "Built from existing KEYBAN catalogs. A product or capability mentioned in a record is not independent verification of operational status.",
  "These names come from RASPEHR dossier product lists. Specifications and operational status are not independently verified.": "These names come from KEYBAN dossier product lists. Specifications and operational status are not independently verified.",
  "٤٦٣ كيانًا فريدًا من سجلات رَسپهر": "٤٦٣ كيانًا فريدًا من سجلات کی‌بان",
  "نتائج من سجلات رَسپهر القائمة ولا تشكل تحققًا مستقلًا من تفاصيل المنتجات أو حالتها التشغيلية.": "نتائج من سجلات کی‌بان القائمة ولا تشكل تحققًا مستقلًا من تفاصيل المنتجات أو حالتها التشغيلية.",
  "هذه الأسماء مأخوذة من قوائم المنتجات في ملفات رَسپهر ولا تمثل تحققًا مستقلاً من المواصفات أو الحالة التشغيلية.": "هذه الأسماء مأخوذة من قوائم المنتجات في ملفات کی‌بان ولا تمثل تحققًا مستقلاً من المواصفات أو الحالة التشغيلية.",
  "۲ تا ۴ مورد را از بانک فعلی رسپهر انتخاب کنید.": "۲ تا ۴ مورد را از بانک فعلی کی‌بان انتخاب کنید.",
  "اطلاعات بر اساس کاتالوگ فعلی رسپهر است، نه تأیید مستقل؛ نبود داده به معنی صفر یا عملکرد ضعیف‌تر نیست.": "اطلاعات بر اساس کاتالوگ فعلی کی‌بان است، نه تأیید مستقل؛ نبود داده به معنی صفر یا عملکرد ضعیف‌تر نیست.",
  "Choose 2–4 records from current RASPEHR catalogs.": "Choose 2–4 records from current KEYBAN catalogs.",
  "اختر من سجلين إلى أربعة سجلات موجودة في رَسپهر.": "اختر من سجلين إلى أربعة سجلات موجودة في کی‌بان.",
  "بارگذاری مکان‌های رسپهر موفق نبود: ": "بارگذاری مکان‌های کی‌بان موفق نبود: ",
  " — دسترسی به WebGL و فایل‌های اصلی رسپهر را بررسی کنید.": " — دسترسی به WebGL و فایل‌های اصلی کی‌بان را بررسی کنید.",
  "موقعیت ثبت‌شده در رسپهر": "موقعیت ثبت‌شده در کی‌بان",
  "مختصات ثبت‌شده در رسپهر": "مختصات ثبت‌شده در کی‌بان",
  " · یک عکس واقعی ذخیره‌شده در رسپهر؛ نمای ۳۶۰ درجه نیست.": " · یک عکس واقعی ذخیره‌شده در کی‌بان؛ نمای ۳۶۰ درجه نیست."
};
  Object.assign(phrases, {
    'جستجو در اطلس رسپهر':'جستجو در اطلس کی‌بان',
    'نمونه مستقل برای توسعه نقشه سه‌بعدی رسپهر':'نمونه مستقل برای توسعه نقشه سه‌بعدی کی‌بان',
    'شناسنامه کامل رسپهر':'شناسنامه کامل کی‌بان',
    'آرشیو اصلی رسپهر':'آرشیو اصلی کی‌بان','شناسنامه اصلی رسپهر':'شناسنامه اصلی کی‌بان'
  });
  function brandText(s) {return (s||'').replace(/رَسپهر|رسپهر/g,'کی‌بان').replace(/\b(?:RASPEHR|ORBITA)\b/g,'KEYBAN');}
  function brandHead() {
    document.title = brandText(document.title);
    var m=document.querySelector('meta[property="og:title"]');
    if(m) m.content=brandText(m.content);
    document.querySelectorAll('.topbar .logo b,.raspehr-title,.raspehr-latin,.stage6-brand,.atlas-brand strong,.stage4-dossier-title small').forEach(function(e) {
      if(e.childNodes.length===1 && e.firstChild.nodeType===3) e.textContent=brandText(e.textContent);
      if(e.hasAttribute('aria-label')) e.setAttribute('aria-label',brandText(e.getAttribute('aria-label')));
    });
    var panel=document.getElementById('raspehrSplash');if(panel && panel.hasAttribute('aria-label')) panel.setAttribute('aria-label',brandText(panel.getAttribute('aria-label')));
  }
  function rewriteNode(node) {
    if(!node || node.nodeType!==3 || !node.parentElement || node.parentElement.closest('script,style,textarea,code,pre,svg,[contenteditable],#map,.maplibregl-map,.mapboxgl-map')) return;
    var old=node.nodeValue,trim=old.trim(),x=Object.prototype.hasOwnProperty.call(phrases,trim)?phrases[trim]:null;
    if(x && x!==trim) node.nodeValue=old.replace(trim,x);
    else if(node.parentElement.closest('.stage6-brand,.atlas-brand,.topbar .logo,.raspehr-stage')) {
      x=brandText(old);if(x!==old)node.nodeValue=x;
    }
  }
  function rewriteTree(node) {
    if(!node)return;
    if(node.nodeType===3){rewriteNode(node);return;}
    if(node.nodeType!==1||node.closest('script,style,textarea,code,pre,svg,[contenteditable],#map,.maplibregl-map,.mapboxgl-map'))return;
    var w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),n;
    while((n=w.nextNode()))rewriteNode(n);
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
      e.onload=resolve;e.onerror=function(){console.warn('[KEYBAN] stage asset unavailable',path);resolve();};
      document.head.appendChild(e);
    });
  }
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
  function run() {
    brandHead();rewriteTree(document.body);
    if(!three && !embedded)localizeNav();
    var queued=new Set(),scheduled=false;
    function flush(){scheduled=false;queued.forEach(rewriteTree);queued.clear();registerFrame();}
    new MutationObserver(function(records){
      records.forEach(function(r){
        if(r.type==='characterData')queued.add(r.target);
        else r.addedNodes.forEach(function(n){queued.add(n);});
      });
      if(!scheduled){scheduled=true;requestAnimationFrame(flush);}
    }).observe(document.body,{childList:true,subtree:true,characterData:true});
    if(!three && !embedded)new MutationObserver(localizeNav).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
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
      registerFrame();
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();
