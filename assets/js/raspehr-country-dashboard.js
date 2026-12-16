/* KEYBAN Country Dashboard / Package A v1.6.0 / A2 (2026-12-11)
   Interactive country insights. Counts originate from the canonical country
   dossier and fast index; all navigation reuses the existing map / profiles. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.RASPEHR_COUNTRY_DASHBOARD = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  var dict = {
    fa: {
      eyebrow:'تصویر آماری صنعت فضایی', title:'داشبورد کشور', unique:'مجموع موارد ثبت‌شده', companies:'شرکت و سازمان', sites:'پایگاه پرتاب', recoveries:'محل فرود و بازیابی',
      groups:'ترکیب رکوردهای یکتا', companyLegend:'شرکت‌ها و سازمان‌ها', siteLegend:'پایگاه‌ها', recoveryLegend:'مکان‌های بازیابی',
      distribution:'توزیع رکوردها در ۱۴ حوزه', note:'آمار فقط بر اساس رکوردهای ثبت‌شده در کی‌بان محاسبه شده است؛ نشان‌دهنده کل صنعت فضایی این کشور نیست.',
      overlap:'یک بازیگر می‌تواند در چند حوزه فعالیت کند؛ مجموع ستون‌های حوزه‌ها لزوماً با شمار موجودیت‌های یکتا برابر نیست.',
      map:'روی نقشه', explore:'کاوش بازیگران', tools:'از آمار به اطلاعات واقعی', overview:'فهرست کامل', compare:'مقایسه دو کشور', compareWith:'کشور دوم را انتخاب کنید', compareIntro:'مقایسه فقط بر اساس داده‌های ثبت‌شده در کی‌بان است، نه رتبه‌بندی واقعی کشورها.', exploreHint:'فیلتر و جستجوی بازیگران این حوزه؛ بدون بارگذاری همه شناسنامه‌های کامل.', search:'جستجوی نام یا شهر…', openProfile:'شناسنامه', listMissing:'برای این انتخاب رکوردی وجود ندارد.', noCoords:'بدون مختصات', back:'بستن', mapError:'نمایش روی نقشه انجام نشد. اتصال یا داده‌های این حوزه را بررسی کنید.', compareLoading:'در حال دریافت فهرست کشورها…', compareEmpty:'هیچ کشوری در داده‌های موجود ثبت نشده است.', noSelection:'یک کشور دیگر انتخاب کنید.', vs:'در برابر', areaComparison:'مقایسه توزیع حوزه‌ها', countOnly:'تعداد رکوردهای ثبت‌شده', status:'داده‌های موجود، نه آمار رسمی کشور',
      more:'مشاهده همه حوزه‌ها', less:'حوزه‌های دیگر', open:'مشاهده فهرست', loading:'در حال محاسبه آمار کشور از بانک اطلاعاتی کی‌بان…', none:'هیچ رکورد ثبت‌شده‌ای برای این بخش وجود ندارد.', partial:'برخی فایل‌های داده بارگذاری نشده‌اند. آمار این کشور موقتاً ناقص است.'
    },
    en: {
      eyebrow:'National space sector overview', title:'Country dashboard', unique:'Registered records', companies:'Companies & agencies', sites:'Launch sites', recoveries:'Landing & recovery',
      groups:'Unique-record composition', companyLegend:'Companies & agencies', siteLegend:'Launch sites', recoveryLegend:'Recovery locations',
      distribution:'Records across 14 areas', note:'Counts reflect records in the KEYBAN dataset, not a complete census of this country’s space sector.',
      overlap:'A single entity may appear in several areas. Summing category counts can exceed the unique-record total.',
      map:'Show on map', explore:'Explore records', tools:'From statistics to places', overview:'Full list', compare:'Compare two countries', compareWith:'Select a second country', compareIntro:'Compares KEYBAN registered data only—not national industry rankings.', exploreHint:'Search records in this area without loading every full dossier.', search:'Search name or city…', openProfile:'Open dossier', listMissing:'No records for this selection.', noCoords:'No coordinates', back:'Close', mapError:'Map exploration failed. Check the connection or category data.', compareLoading:'Loading country options…', compareEmpty:'No countries in dataset.', noSelection:'Select another country.', vs:'versus', areaComparison:'Category comparison', countOnly:'Registered record counts', status:'Dataset coverage, not national totals',
      more:'Show all areas', less:'Other areas', open:'Open records', loading:'Calculating national counts from the KEYBAN database…', none:'No registered records in this area.', partial:'Some datasets could not be loaded. This country summary is partial.'
    },
    ar: {
      eyebrow:'ملخص قطاع الفضاء الوطني', title:'لوحة بيانات الدولة', unique:'إجمالي السجلات المسجلة', companies:'شركات وهيئات', sites:'مواقع الإطلاق', recoveries:'مواقع الهبوط والاستعادة',
      groups:'توزيع السجلات الفريدة', companyLegend:'الشركات والهيئات', siteLegend:'مواقع الإطلاق', recoveryLegend:'مواقع الاستعادة',
      distribution:'السجلات في ١٤ مجالاً', note:'تستند الأعداد إلى سجلات کی‌بان فقط، وليست إحصاءً شاملاً لقطاع الفضاء في الدولة.',
      overlap:'قد يظهر الكيان الواحد في أكثر من مجال؛ لذا قد يتجاوز مجموع المجالات عدد السجلات الفريدة.',
      map:'عرض على الخريطة', explore:'استكشاف الجهات', tools:'من الإحصاءات إلى المواقع', overview:'القائمة الكاملة', compare:'مقارنة دولتين', compareWith:'اختر دولة ثانية', compareIntro:'مقارنة السجلات في کی‌بان فقط، وليست تصنيفاً لقطاع الدول.', exploreHint:'ابحث عن السجلات دون تنزيل جميع الملفات الكاملة.', search:'ابحث بالاسم أو المدينة…', openProfile:'فتح الملف', listMissing:'لا سجلات لهذا الاختيار.', noCoords:'بلا إحداثيات', back:'إغلاق', mapError:'تعذر استكشاف الخريطة. تحقق من البيانات.', compareLoading:'جارٍ تحميل الدول…', compareEmpty:'لا توجد دول في البيانات.', noSelection:'اختر دولة أخرى.', vs:'مقابل', areaComparison:'مقارنة المجالات', countOnly:'عدد السجلات المسجلة', status:'تغطية قاعدة البيانات وليست إحصاءً رسمياً',
      more:'عرض جميع المجالات', less:'مجالات أخرى', open:'فتح السجلات', loading:'جارٍ حساب الإحصاءات من قاعدة بيانات کی‌بان…', none:'لا توجد سجلات مسجلة في هذا المجال.', partial:'تعذر تحميل بعض ملفات البيانات. هذه الإحصاءات غير مكتملة.'
    }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function num(x) { x=Number(x); return Number.isFinite(x) ? Math.max(0,Math.floor(x)) : 0; }
  function token(k) { return String(k).split('_').map(function(x){return x.charAt(0).toUpperCase()+x.slice(1);}).join(''); }
  function format(n, lang) { return num(n).toLocaleString(lang==='fa'?'fa-IR':lang==='ar'?'ar':'en-US'); }
  function render(input) {
    input=input||{};
    var lang=dict[input.lang]?input.lang:'en', t=dict[lang];
    var ready=input.ready === true, labels=Array.isArray(input.categories)?input.categories:[];
    var companies=num(input.companies), sites=num(input.sites), recoveries=num(input.recoveries), unique=num(input.unique);
    // The three record types use independent identifiers; total is supplied
    // by the existing country dossier so its headline and chart always agree.
    var total=unique;
    var rows=labels.map(function(it){return {
      key: String(it.key||''), label:String(it.label||''), icon:String(it.icon||''), color:/^#[\da-fA-F]{6}$/.test(it.color)?it.color:'#178e99', count:num(it.count)
    };}).sort(function(a,b){return b.count-a.count || a.label.localeCompare(b.label);});
    var totalSectors=rows.reduce(function(n,r){return n+r.count;},0);
    var max=rows.reduce(function(n,r){return Math.max(n,r.count);},0);
    var cp=total?Math.round(10000*companies/total)/100:0;
    var sp=total?Math.round(10000*sites/total)/100:0;
    var cEnd=Math.min(100,cp), sEnd=Math.min(100,cp+sp);
    var ring=total?('conic-gradient(#27b9c7 0 '+cEnd+'%, #ebb40f '+cEnd+'% '+sEnd+'%, #8d9bbd '+sEnd+'% 100%)'):'conic-gradient(#304456 0 100%)';
    var country=input.country||{}, countryEn=String(country.en||''),countryFa=String(country.fa||''),countryDisplay=String(country.display||countryEn);
    var h='<section class="raspehr-country-dashboard" aria-label="'+esc(t.title)+'" data-ready="'+(ready?'true':'false')+'" data-country-en="'+esc(countryEn)+'" data-country-fa="'+esc(countryFa)+'" data-country-display="'+esc(countryDisplay)+'" data-lang="'+lang+'" data-partial="'+(input.partial?'true':'false')+'">';
    h+='<div class="rcd-heading"><div><div class="rcd-eyebrow">'+esc(t.eyebrow)+'</div><h3>'+esc(t.title)+'</h3></div><span class="rcd-heading-icon" aria-hidden="true">▦</span></div>';
    if (!ready) {
      h+='<p class="rcd-loading" role="status" aria-live="polite">'+esc(t.loading)+'</p></section>';
      return h;
    }
    h+='<div class="rcd-export-actions" role="group" aria-label="'+esc(lang==='fa'?'گزارش و اشتراک‌گذاری کشور':lang==='ar'?'تقرير ومشاركة الدولة':'Country report and sharing')+'">'+
      '<button type="button" data-rcd-export-pdf><span aria-hidden="true">▤</span> '+esc(lang==='fa'?'خروجی PDF':lang==='ar'?'تصدير PDF':'Export PDF')+'</button>'+
      '<button type="button" data-rcd-share><span aria-hidden="true">↗</span> '+esc(lang==='fa'?'اشتراک‌گذاری شناسنامه':lang==='ar'?'مشاركة الملف':'Share country dossier')+'</button></div>'+
      '<p class="rcd-share-status" role="status" aria-live="polite" hidden></p>';
    h+='<div class="rcd-kpis">';
    [
      {key:'unique',label:t.unique,value:unique,color:'#ebb40f'},
      {key:'company',label:t.companies,value:companies,color:'#27b9c7'},
      {key:'site',label:t.sites,value:sites,color:'#ebb40f'},
      {key:'recovery',label:t.recoveries,value:recoveries,color:'#8d9bbd'}
    ].forEach(function(k){h+='<div class="rcd-kpi rcd-kpi-'+k.key+'" style="--rcd-accent:'+k.color+'"><span>'+esc(k.label)+'</span><strong>'+format(k.value,lang)+'</strong></div>';});
    h+='</div>';
    if(input.partial) h+='<p class="rcd-partial" role="status">'+esc(t.partial)+'</p>';
    h+='<div class="rcd-composition"><div class="rcd-donut" role="img" aria-label="'+esc(t.companyLegend)+' '+format(companies,lang)+'، '+esc(t.siteLegend)+' '+format(sites,lang)+'، '+esc(t.recoveryLegend)+' '+format(recoveries,lang)+'" style="background:'+ring+'"><div class="rcd-donut-center"><strong>'+format(total,lang)+'</strong><small>'+esc(t.unique)+'</small></div></div>';
    h+='<div class="rcd-legend"><h4>'+esc(t.groups)+'</h4>';
    [{label:t.companyLegend,value:companies,color:'#27b9c7'},{label:t.siteLegend,value:sites,color:'#ebb40f'},{label:t.recoveryLegend,value:recoveries,color:'#8d9bbd'}].forEach(function(k){
      h+='<div class="rcd-legend-item"><span class="rcd-key"><i style="background:'+k.color+'"></i>'+esc(k.label)+'</span><b>'+format(k.value,lang)+'</b></div>';
    });
    h+='</div></div>';
    h+='<div class="rcd-bars-head"><h4>'+esc(t.distribution)+'</h4><span>'+format(totalSectors,lang)+'</span></div>';
    if (!totalSectors) h+='<p class="rcd-empty">'+esc(t.none)+'</p>';
    function bar(r) {
      var width=max?Math.round(1000*r.count/max)/10:0;
      var main='<button class="rcd-bar" type="button" data-raspehr-country-jump="'+esc(r.key)+'" aria-label="'+esc(t.open+': '+r.label+' — '+format(r.count,lang))+'" title="'+esc(t.open+': '+r.label)+'">'+
        '<span class="rcd-bar-title"><span class="rcd-bar-label"><span aria-hidden="true">'+esc(r.icon)+'</span>'+esc(r.label)+'</span><strong>'+format(r.count,lang)+'</strong></span>'+
        '<span class="rcd-bar-track"><span class="rcd-bar-fill" style="width:'+width+'%;--rcd-bar-color:'+r.color+'"></span></span></button>';
      var actions=r.count?'<div class="rcd-bar-actions"><button type="button" data-raspehr-country-map="'+esc(r.key)+'" aria-label="'+esc(t.map+': '+r.label)+'">'+esc(t.map)+'</button>'+
        '<button type="button" data-raspehr-country-explore="'+esc(r.key)+'" aria-label="'+esc(t.explore+': '+r.label)+'">'+esc(t.explore)+'</button></div>':'';
      return '<div class="rcd-bar-wrap">'+main+actions+'</div>';
    }
    h+='<div class="rcd-bars">'+rows.slice(0,5).map(bar).join('')+'</div>';
    if (rows.length>5) h+='<details class="rcd-more"><summary>'+esc(t.more)+' <span aria-hidden="true">⌄</span></summary><div class="rcd-bars">'+rows.slice(5).map(bar).join('')+'</div></details>';
    h+='<div class="rcd-tools"><span>'+esc(t.tools)+'</span><button type="button" data-rcd-compare-init aria-expanded="false">'+esc(t.compare)+'</button></div>';
    h+='<div class="rcd-explorer" hidden aria-live="polite"></div><div class="rcd-comparison" hidden aria-live="polite"></div>';
    h+='<p class="rcd-disclaimer">'+esc(t.note)+'</p><p class="rcd-overlap">'+esc(t.overlap)+'</p></section>';
    return h;
  }
  function jumpToCategory(key, doc) {
    doc=doc || (typeof document!=='undefined'?document:null);
    if(!doc||!/^[a-z_]+$/.test(key))return false;
    var controls='compTabcCategory'+token(key);
    var target=(doc.getElementById('detailBody')||doc).querySelector('.country-profile-tabs [aria-controls="'+controls+'"]');
    if(!target)return false;
    if(typeof target.click==='function')target.click();
    var panel=doc.getElementById(controls);
    if(panel&&typeof panel.scrollIntoView==='function'){
      try {panel.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){panel.scrollIntoView();}
    }
    return true;
  }
  function rootOf(el){return el&&el.closest&&el.closest('.raspehr-country-dashboard');}
  function context(section){return {
    en:section.dataset.countryEn||'',fa:section.dataset.countryFa||'',display:section.dataset.countryDisplay||section.dataset.countryEn||'',lang:dict[section.dataset.lang]?section.dataset.lang:'en'
  };}
  function adapter(){return (typeof window!=='undefined'&&window.RaspehrCountryInsightsAdapter)||null;}
  function notice(section,msg){
    var host=section.querySelector('.rcd-action-status');if(!host){host=document.createElement('p');host.className='rcd-action-status';host.setAttribute('role','status');section.querySelector('.rcd-tools').insertAdjacentElement('afterend',host);}
    host.textContent=msg;
  }
  function showExplorer(section,category){
    var a=adapter(), c=context(section), t=dict[c.lang]; if(!a||!a.records)return;
    var labels=Array.from(section.querySelectorAll('[data-raspehr-country-jump]'));
    var tab=labels.find(function(el){return el.dataset.raspehrCountryJump===category;});
    var categoryLabel=tab?(tab.querySelector('.rcd-bar-label')||tab).textContent.trim():category;
    var entries=a.records(c.en,c.fa,category);
    var host=section.querySelector('.rcd-explorer');host.hidden=false;host.dataset.category=category;
    host.innerHTML='<div class="rcd-module-head"><div><h4>'+esc(t.explore)+' — '+esc(categoryLabel)+'</h4><p>'+esc(t.exploreHint)+'</p></div><button type="button" data-rcd-close="explore" aria-label="'+esc(t.back)+'">×</button></div>'+
      '<label class="rcd-explorer-search"><span>'+esc(t.search)+'</span><input type="search" data-rcd-search placeholder="'+esc(t.search)+'" autocomplete="off" /></label>'+
      '<div class="rcd-record-count" aria-live="polite"></div><div class="rcd-record-list"></div>';
    host._entries=entries;
    updateExplorer(host, c.lang);
    if(host.scrollIntoView)host.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function updateExplorer(host,lang){
    var t=dict[lang],term=((host.querySelector('[data-rcd-search]')||{}).value||'').trim().toLocaleLowerCase(),entries=host._entries||[];
    var matched=entries.filter(function(r){return (r.name+' '+r.city).toLocaleLowerCase().indexOf(term)>=0;});
    host.querySelector('.rcd-record-count').textContent=format(matched.length,lang)+' / '+format(entries.length,lang)+' · '+esc(t.countOnly);
    var list=host.querySelector('.rcd-record-list');
    if(!matched.length){list.innerHTML='<p class="rcd-empty">'+esc(t.listMissing)+'</p>';return;}
    list.innerHTML=matched.slice(0,90).map(function(r){return '<div class="rcd-record"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.city||'—')+(r.hasCoords?'':' · '+esc(t.noCoords))+'</small></div><button type="button" data-rcd-open-id="'+esc(r.id)+'" data-rcd-open-category="'+esc(r.category)+'">'+esc(t.openProfile)+'</button></div>';}).join('');
    if(matched.length>90){var tail=document.createElement('small');tail.className='rcd-limit-note';tail.textContent=format(matched.length-90,lang)+' '+(lang==='en'?'more matches. Refine the search.':'مورد دیگر؛ جستجو را دقیق‌تر کنید.');list.appendChild(tail);}
  }
  function showCompare(section){
    var a=adapter(), c=context(section),t=dict[c.lang],host=section.querySelector('.rcd-comparison');
    if(!a||!a.load||!a.countries||!a.stats)return;
    host.hidden=false;host.innerHTML='<div class="rcd-module-head"><div><h4>'+esc(t.compare)+'</h4><p>'+esc(t.compareIntro)+'</p></div><button type="button" data-rcd-close="compare" aria-label="'+esc(t.back)+'">×</button></div><p role="status">'+esc(t.compareLoading)+'</p>';
    section.querySelector('[data-rcd-compare-init]').setAttribute('aria-expanded','true');
    var token=String(Date.now())+'-'+Math.random();host.dataset.compareToken=token;
    Promise.resolve(a.load()).then(function(ok){
      if(host.hidden||host.dataset.compareToken!==token)return;
      if(!ok){host.innerHTML='<p role="alert">'+esc(t.compareEmpty)+'</p>';return;}
      var countries=a.countries().filter(function(x){return x.en!==c.en&&x.code!=='globe';});
      host.innerHTML='<div class="rcd-module-head"><div><h4>'+esc(t.compare)+'</h4><p>'+esc(t.compareIntro)+'</p></div><button type="button" data-rcd-close="compare" aria-label="'+esc(t.back)+'">×</button></div>'+
        '<label class="rcd-compare-select"><span>'+esc(t.compareWith)+'</span><select data-rcd-compare-select><option value="">'+esc(t.compareWith)+'</option>'+countries.map(function(x,i){var label=c.lang==='fa'&&x.fa?x.fa:(x.displayEn||x.en);return '<option value="'+i+'">'+esc(label)+'</option>';}).join('')+'</select></label><div class="rcd-compare-result" aria-live="polite"></div>';
      host._countries=countries;
    }).catch(function(e){if(host.dataset.compareToken===token)host.innerHTML='<p role="alert">'+esc(t.compareEmpty)+'</p>';});
  }
  function updateComparison(section,chosen){
    var a=adapter(), c=context(section),t=dict[c.lang],host=section.querySelector('.rcd-comparison'),out=host.querySelector('.rcd-compare-result');
    if(!out||!a)return;
    if(!chosen){out.textContent=t.noSelection;return;}
    var base=a.stats(c.en,c.fa),other=a.stats(chosen.en,chosen.fa),nameB=c.lang==='fa'&&chosen.fa?chosen.fa:(chosen.displayEn||chosen.en);
    var rows=Array.from(section.querySelectorAll('[data-raspehr-country-jump]')).map(function(el){return {key:el.dataset.raspehrCountryJump,label:(el.querySelector('.rcd-bar-label')||el).textContent.trim()};});
    out.innerHTML='<div class="rcd-compare-totals"><div><small>'+esc(c.display)+'</small><strong>'+format(base.total,c.lang)+'</strong></div><span>'+esc(t.vs)+'</span><div><small>'+esc(nameB)+'</small><strong>'+format(other.total,c.lang)+'</strong></div></div>'+
      '<h4>'+esc(t.areaComparison)+'</h4><div class="rcd-compare-legend"><span>'+esc(c.display)+'</span><span>'+esc(nameB)+'</span></div>'+
      '<div class="rcd-compare-rows">'+rows.map(function(r){var v1=num(base.counts[r.key]),v2=num(other.counts[r.key]),max=Math.max(v1,v2,1);return '<div class="rcd-compare-row"><span>'+esc(r.label)+'</span><div class="rcd-compare-tracks"><div class="rcd-compare-track"><i style="width:'+(100*v1/max)+'%"></i><b>'+format(v1,c.lang)+'</b></div><div class="rcd-compare-track"><i style="width:'+(100*v2/max)+'%"></i><b>'+format(v2,c.lang)+'</b></div></div></div>';}).join('')+'</div><p class="rcd-overlap">'+esc(t.compareIntro)+' '+esc(t.overlap)+'</p>';
  }
  if(typeof window!=='undefined')window.addEventListener('message',function(e){
    if(e.origin!==window.location.origin||e.source!==window.parent)return;
    if(!e.data||e.data.channel!=='RASPEHR_COUNTRY_A2'||e.data.type!=='focus-result')return;
    if(e.data.ok===false){
      var section=document.querySelector('.raspehr-country-dashboard');
      if(section){var c=context(section);notice(section,dict[c.lang].mapError);}
    }
  });
  if(typeof document!=='undefined'){
    document.addEventListener('click',function(e){
      var target=e.target&&e.target.closest&&e.target.closest('[data-raspehr-country-jump],[data-raspehr-country-map],[data-raspehr-country-explore],[data-rcd-compare-init],[data-rcd-close],[data-rcd-open-id]');
      if(!target)return;
      var section=rootOf(target);if(!section)return;
      var c=context(section),t=dict[c.lang],a=adapter();
      if(target.hasAttribute('data-raspehr-country-jump')){
        if(jumpToCategory(target.getAttribute('data-raspehr-country-jump'),document))e.preventDefault();
      }else if(target.hasAttribute('data-raspehr-country-map')){
        var key=target.getAttribute('data-raspehr-country-map');if(!a||!a.focus)return;
        target.disabled=true;
        Promise.resolve(a.focus(c.en,c.fa,c.display,key)).then(function(ok){
          if(!ok&&target.isConnected)notice(section,t.mapError);
        }).finally(function(){if(target.isConnected)target.disabled=false;});
      }else if(target.hasAttribute('data-raspehr-country-explore')){
        showExplorer(section,target.getAttribute('data-raspehr-country-explore'));
      }else if(target.hasAttribute('data-rcd-compare-init')){
        var host=section.querySelector('.rcd-comparison');if(!host.hidden){host.hidden=true;target.setAttribute('aria-expanded','false');}else showCompare(section);
      }else if(target.hasAttribute('data-rcd-close')){
        var name=target.getAttribute('data-rcd-close');var node=section.querySelector(name==='compare'?'.rcd-comparison':'.rcd-explorer');
        if(node)node.hidden=true;
        if(name==='compare')section.querySelector('[data-rcd-compare-init]').setAttribute('aria-expanded','false');
      }else if(target.hasAttribute('data-rcd-open-id')){
        if(a&&a.openEntity)a.openEntity(target.dataset.rcdOpenId,target.dataset.rcdOpenCategory);
      }
    });
    document.addEventListener('input',function(e){
      if(e.target&&e.target.matches&&e.target.matches('[data-rcd-search]')){
        var host=e.target.closest('.rcd-explorer'),section=rootOf(host);if(host&&section)updateExplorer(host,context(section).lang);
      }
    });
    document.addEventListener('change',function(e){
      if(e.target&&e.target.matches&&e.target.matches('[data-rcd-compare-select]')){
        var host=e.target.closest('.rcd-comparison'),section=rootOf(host);if(!host||!section)return;
        var index=e.target.value,chosen=index!==''&&host._countries?host._countries[Number(index)]:null;
        updateComparison(section,chosen||null);
      }
    });
  }
  return {render:render,jumpToCategory:jumpToCategory};
});
