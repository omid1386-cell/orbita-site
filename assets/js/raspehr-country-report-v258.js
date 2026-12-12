/* RASPEHR V2.5.8 — Country-only report and deep link. No map-state serialization. */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) root.RASPEHR_COUNTRY_REPORT = api;
})(typeof window !== 'undefined' ? window : null, function (root) {
  'use strict';
  var CATEGORIES = [
    {key:'launch',fa:'شرکت‌های پرتاب',en:'Launch providers',ar:'شركات الإطلاق'},
    {key:'propulsion',fa:'پیشرانش',en:'Propulsion',ar:'الدفع'},
    {key:'satmaker',fa:'سازندگان ماهواره',en:'Satellite manufacturers',ar:'مصنّعو الأقمار'},
    {key:'components',fa:'قطعات و زیرسامانه‌ها',en:'Components and subsystems',ar:'المكونات والأنظمة الفرعية'},
    {key:'payloads',fa:'محموله‌ها و ابزارها',en:'Payloads and instruments',ar:'الحمولات والأجهزة'},
    {key:'ground_services',fa:'خدمات زمینی و داده',en:'Ground services and data',ar:'الخدمات الأرضية والبيانات'},
    {key:'inspace_services',fa:'خدمات مداری',en:'In-space services',ar:'الخدمات في المدار'},
    {key:'agency',fa:'سازمان‌های فضایی',en:'Space agencies',ar:'الوكالات الفضائية'},
    {key:'university_space',fa:'دانشگاه‌ها و آزمایشگاه‌ها',en:'Universities and labs',ar:'الجامعات والمختبرات'},
    {key:'site',fa:'پایگاه‌های پرتاب',en:'Launch sites',ar:'مواقع الإطلاق'},
    {key:'recovery',fa:'مراکز فرود و بازیابی',en:'Landing and recovery sites',ar:'مواقع الهبوط والاستعادة'},
    {key:'test_facility',fa:'تأسیسات آزمون',en:'Test facilities',ar:'مرافق الاختبار'},
    {key:'ground_station',fa:'ایستگاه‌های زمینی',en:'Ground stations',ar:'المحطات الأرضية'},
    {key:'mission_control',fa:'مراکز کنترل مأموریت',en:'Mission control centers',ar:'مراكز التحكم بالمهمات'}
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function normalize(s) { return String(s == null ? '' : s).trim().toLocaleLowerCase('en'); }
  function validSlug(slug) { return typeof slug==='string' && slug.length>0 && slug.length<=120 && !/[<>\\\x00-\x1F\x7F]/.test(slug); }
  function resolve(countries,slug) {
    if (!Array.isArray(countries) || !validSlug(slug)) return null;
    var key=normalize(slug);
    return countries.find(function(c){ return c && (normalize(c.code)===key || normalize(c.en)===key || normalize(c.displayEn)===key); }) || null;
  }
  function urlFor(loc,country) {
    if (!loc || !country || !validSlug(country.en)) return '';
    var origin=String(loc.origin||'');
    if (!/^https?:\/\//.test(origin)) return '';
    var url = new URL(String(loc.pathname||'/'), origin);
    url.searchParams.set('country', (country.code && /^[a-z]{2}$/i.test(country.code)) ? country.code.toLowerCase() : country.en);
    return url.toString();
  }
  function language(lang) { return ['fa','en','ar'].indexOf(lang)>-1?lang:'fa'; }
  function formatted(n,lang) { return Number(n||0).toLocaleString(lang==='fa'?'fa-IR':lang==='ar'?'ar':'en-US'); }
  function titleFor(def,lang) { return def[language(lang)]||def.en; }
  function collect(adapter,country,lang,partial,dateNow) {
    if (!adapter || !adapter.stats || !adapter.records || !country) return null;
    var s=adapter.stats(country.en,country.fa);
    if (!s) return null;
    var categories=CATEGORIES.map(function(def){
      var entries=adapter.records(country.en,country.fa,def.key) || [];
      return {key:def.key, title:titleFor(def,lang), count:entries.length,
        records:entries.map(function(item){return {id:String(item.id||''),name:String(item.name||''),city:String(item.city||''),website:(typeof item.website==='string'&&/^https?:\/\//i.test(item.website))?item.website:'',hasCoords:!!item.hasCoords};})};
    });
    var date=dateNow || new Date();
    return {country:country,language:language(lang),generatedAt:date.toISOString(),
      partial:!!partial,total:Number(s.total||0),companies:Number(s.companies||0),sites:Number(s.sites||0),recoveries:Number(s.recoveries||0),
      categories:categories,source:(typeof adapter.source==='function'?adapter.source():'بانک داده‌های داخلی رسپهر'),lastReviewed:null};
  }
  function htmlFor(report,shareUrl,fontUrl) {
    if (!report) return '';
    var lang=language(report.language),rtl=lang!=='en';
    var name=lang==='fa'?(report.country.fa||report.country.en):lang==='ar'?(report.country.ar||report.country.en):(report.country.displayEn||report.country.en);
    var date;
    try { date=new Intl.DateTimeFormat(lang==='fa'?'fa-IR':lang==='ar'?'ar':'en-US',{dateStyle:'long',timeStyle:'short'}).format(new Date(report.generatedAt)); }
    catch(e){ date=String(report.generatedAt).slice(0,16); }
    var text=lang==='fa'?{
      subtitle:'گزارش شناسنامه فضایی کشور',generate:'زمان تهیه گزارش',total:'مجموع موارد ثبت‌شده',company:'شرکت‌ها و سازمان‌ها',sites:'پایگاه‌های پرتاب',recovery:'مراکز فرود و بازیابی',distribution:'رکوردهای ثبت‌شده به تفکیک حوزه',record:'نام مجموعه یا تأسیسات',location:'شهر / موقعیت',source:'منبع داده',validation:'آخرین اعتبارسنجی مستقل',unknown:'در داده مبنا ثبت نشده',notice:'آمار بر اساس پرونده‌های ثبت‌شده در رسپهر است، نه آمار رسمی و جامع صنعت فضایی کشور. یک بازیگر ممکن است در چند دسته وجود داشته باشد، اما در مجموع فقط یک‌بار شمرده می‌شود.',partial:'هشدار: برخی داده‌های کشور بارگذاری نشده‌اند؛ این گزارش ممکن است ناقص باشد.',print:'چاپ / ذخیره به‌صورت PDF',close:'بستن',none:'موردی ثبت نشده',share:'لینک شناسنامه',site:'پایگاه/تأسیسات',website:'وب‌سایت رسمی',websiteCaution:'نشانی وب‌سایت مجموعه به معنای تأیید مستقل تمام آمار نیست.',report:'رَسپهر | اطلس صنعت فضایی جهان'}:
      lang==='ar'?{subtitle:'تقرير الملف الفضائي للدولة',generate:'وقت إنشاء التقرير',total:'إجمالي السجلات المسجلة',company:'الشركات والهيئات',sites:'مواقع الإطلاق',recovery:'مواقع الهبوط والاستعادة',distribution:'السجلات حسب المجال',record:'اسم الجهة أو المرفق',location:'المدينة / الموقع',source:'مصدر البيانات',validation:'آخر تحقق مستقل',unknown:'غير مسجل في البيانات',notice:'الأعداد مأخوذة من بيانات رسپهر وليست إحصاء رسميا شاملا. قد تظهر الجهة في أكثر من مجال ولكنها تحسب مرة واحدة في الإجمالي.',partial:'تنبيه: البيانات غير مكتملة.',print:'طباعة / حفظ PDF',close:'إغلاق',none:'لا سجلات',share:'رابط الملف',site:'موقع/مرفق',website:'الموقع الرسمي',websiteCaution:'الموقع الرسمي ليس توثيقاً مستقلاً لجميع الإحصاءات.',report:'رَسپهر | أطلس الفضاء العالمي'}:
      {subtitle:'National space sector dossier',generate:'Report generated',total:'Registered records',company:'Companies and agencies',sites:'Launch sites',recovery:'Landing and recovery sites',distribution:'Records by field',record:'Organization / facility',location:'City / location',source:'Dataset source',validation:'Last independent verification',unknown:'Not recorded in dataset',notice:'Counts represent RASPEHR registered records, not an official or complete census. One entity can have multiple roles but appears only once in the overall total.',partial:'Warning: some country datasets did not load; this report may be incomplete.',print:'Print / Save as PDF',close:'Close',none:'No records',share:'Dossier link',site:'Site/facility',website:'Official website',websiteCaution:'A website link does not independently verify all figures.',report:'RASPEHR | Global Space Atlas'};
    var sourceURL=report.source;
    var nums=[{n:report.total,label:text.total},{n:report.companies,label:text.company},{n:report.sites,label:text.sites},{n:report.recoveries,label:text.recovery}];
    var css = `@font-face{font-family:RaspehrReport;src:url('${fontUrl}') format('woff2');font-weight:400;font-display:swap}
      :root{font-family:RaspehrReport,Tahoma,Arial,sans-serif;color:#162f40;background:#f3f6f8}*{box-sizing:border-box}body{margin:0;direction:${rtl?'rtl':'ltr'};line-height:1.8}
      .toolbar{background:#16394c;color:white;padding:12px 16px;display:flex;gap:10px;justify-content:center;position:sticky;top:0;z-index:2}
      button{font:inherit;border:1px solid #3f7789;border-radius:8px;background:#fff;color:#16394c;padding:7px 15px;cursor:pointer}
      main{max-width:210mm;margin:22px auto;background:white;padding:17mm 15mm;box-shadow:0 4px 30px #1e344b24}
      header{border-bottom:3px solid #007d91;padding-bottom:13px;margin-bottom:20px}header .brand{font-size:14px;font-weight:750;color:#007d91}h1{font-size:26px;line-height:1.4;margin:8px 0}h2{font-size:17px;border-bottom:1px solid #d5e3e7;margin-top:22px;padding-bottom:6px;break-after:avoid}p{font-size:12px}
      .metadata{font-size:11px;color:#506878}.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0}.kpi{border:1px solid #d1dfe5;border-top:3px solid #007d91;border-radius:9px;padding:9px;text-align:center;break-inside:avoid}.kpi strong{display:block;font-size:23px;font-weight:800}.kpi span{font-size:10px}
      .notice{font-size:11px;border-inline-start:3px solid #ebb40f;padding:8px 12px;background:#fcf8eb}.warning{border-inline-start-color:#b45309;background:#fff1dc}
      table{width:100%;border-collapse:collapse;font-size:11px;table-layout:fixed}th,td{border-bottom:1px solid #e1e8ec;padding:5px 7px;overflow-wrap:anywhere;text-align:start;vertical-align:top}th{background:#ecf4f6;color:#14364b}thead{display:table-header-group}tr{break-inside:avoid}
      .summary th:last-child,.summary td:last-child{width:19%;text-align:center}.records th:last-child,.records td:last-child{width:32%}section.category{break-inside:auto}section.category h2{margin-bottom:8px}.fine{font-size:10px;color:#557180}a{color:#006f84;overflow-wrap:anywhere}
      @page{size:A4;margin:13mm} @media print{body{background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}.toolbar{display:none!important}main{margin:0;max-width:none;padding:0;box-shadow:none}h1{font-size:21px}.kpi strong{font-size:19px}.kpis{gap:6px}a{color:#16394c;text-decoration:none}section.category{break-before:auto}}
      @media(max-width:680px){main{padding:20px 15px;margin:0}.kpis{grid-template-columns:repeat(2,1fr)}}`;
    var h='<!doctype html><html lang="'+lang+'" dir="'+(rtl?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(text.subtitle+' — '+name)+'</title><style>'+css+'</style></head><body>';
    h+='<div class="toolbar"><button type="button" onclick="window.print()">'+esc(text.print)+'</button><button type="button" onclick="window.close()">'+esc(text.close)+'</button></div><main>';
    h+='<header><div class="brand">'+esc(text.report)+'</div><h1>'+esc(text.subtitle+' — '+name)+'</h1><div class="metadata">'+esc(text.generate)+': '+esc(date)+'</div></header>';
    h+='<div class="kpis">'+nums.map(function(q){return '<div class="kpi"><strong>'+formatted(q.n,lang)+'</strong><span>'+esc(q.label)+'</span></div>';}).join('')+'</div>';
    h+='<p class="notice">'+esc(text.notice)+'</p>'+(report.partial?'<p class="notice warning">'+esc(text.partial)+'</p>':'');
    h+='<h2>'+esc(text.distribution)+'</h2><table class="summary"><thead><tr><th>'+esc(text.distribution)+'</th><th>'+esc(text.total)+'</th></tr></thead><tbody>'+report.categories.map(function(c){return '<tr><td>'+esc(c.title)+'</td><td>'+formatted(c.count,lang)+'</td></tr>';}).join('')+'</tbody></table>';
    report.categories.forEach(function(cat){
      if(!cat.records.length) return; // Empty categories remain visible in the summary table.
      h+='<section class="category"><h2>'+esc(cat.title)+' ('+formatted(cat.count,lang)+')</h2>';
      if(!cat.records.length){h+='<p class="fine">'+esc(text.none)+'</p>';}
      else {h+='<table class="records"><thead><tr><th>'+esc(text.record)+'</th><th>'+esc(text.location)+'</th></tr></thead><tbody>'+cat.records.map(function(e){return '<tr><td>'+esc(e.name||e.id)+(e.website?'<div class="fine"><a href="'+esc(e.website)+'" rel="noopener noreferrer">'+esc(text.website)+'</a></div>':'')+'</td><td>'+esc(e.city||'—')+'</td></tr>';}).join('')+'</tbody></table>';}
      h+='</section>';
    });
    h+='<h2>'+esc(text.source)+'</h2><p><code>'+esc(sourceURL)+'</code></p><p>'+esc(text.validation)+': '+esc(text.unknown)+'</p><p class="fine">'+esc(text.websiteCaution)+'</p>';
    if(shareUrl)h+='<p class="fine">'+esc(text.share)+': <a href="'+esc(shareUrl)+'">'+esc(shareUrl)+'</a></p>';
    h+='</main></body></html>';
    return h;
  }
  function sectionOf(el) { return el && el.closest ? el.closest('.raspehr-country-dashboard'):null; }
  function status(section,message) {var el=section&&section.querySelector('.rcd-share-status');if(el){el.hidden=false;el.textContent=message;}}
  function countryOf(section,adapter){
    var candidates=adapter.countries ? adapter.countries() : [];
    var code=normalize(section.dataset.countryEn), matched=resolve(candidates,code);
    return matched || {en:section.dataset.countryEn,fa:section.dataset.countryFa,code:''};
  }
  function exportPDF(section) {
    var a=root.RaspehrCountryInsightsAdapter,lang=language(section.dataset.lang);
    if(!a||!a.stats||!a.records)return status(section,lang==='fa'?'اطلاعات کشور هنوز آماده نیست.':'Country data not ready.');
    var c=countryOf(section,a),r=collect(a,c,lang,section.dataset.partial==='true');
    if(!r)return status(section,lang==='fa'?'تهیه گزارش ممکن نشد.':'Report unavailable.');
    // A browser print sheet preserves Farsi/Arabic shaping without external PDF services.
    var popup=root.open('','_blank');
    if(!popup){status(section,lang==='fa'?'پنجره گزارش بسته شد. بازشدن پنجره‌های جدید را مجاز کنید.':'Allow pop-ups to open the report.');return;}
    var fontUrl='assets/fonts/Vazirmatn-Regular.woff2';
    try {fontUrl=new URL(fontUrl, root.location.href).href;}catch(e){}
    var link=urlFor(root.location,c);
    popup.document.open();popup.document.write(htmlFor(r,link,fontUrl));popup.document.close();
    status(section,lang==='fa'?'گزارش باز شد؛ گزینه «چاپ / ذخیره به‌صورت PDF» را انتخاب کنید.':'Report opened. Choose Print / Save as PDF.');
  }
  async function share(section) {
    var a=root.RaspehrCountryInsightsAdapter,lang=language(section.dataset.lang);
    if(!a||!a.countries)return;
    var c=countryOf(section,a),url=urlFor(root.location,c);
    if(!url)return status(section,lang==='fa'?'لینک معتبر ساخته نشد.':'Could not create link.');
    var title=lang==='fa'?'شناسنامه فضایی '+(c.fa||c.en):'RASPEHR country dossier — '+c.en;
    try {
      if(root.navigator.share){await root.navigator.share({title:title,url:url});status(section,lang==='fa'?'گزینه‌های اشتراک‌گذاری نمایش داده شدند.':'Share options opened.');return;}
    }catch(e){if(e.name==='AbortError')return;}
    try {
      await root.navigator.clipboard.writeText(url);
      status(section,lang==='fa'?'لینک شناسنامه کشور کپی شد.':lang==='ar'?'تم نسخ رابط الملف.':'Country dossier link copied.');
    }catch(e){
      status(section,(lang==='fa'?'لینک را کپی کنید: ':lang==='ar'?'انسخ الرابط: ':'Copy link: ')+url);
    }
  }
  function initDeepLink() {
    if (!root || !root.document || root.RASPEHR_PROFILE_EMBEDDED) return;
    var target=new URLSearchParams(root.location.search).get('country');
    if(!validSlug(target))return;
    var a=root.RaspehrCountryInsightsAdapter;
    if(!a||!a.load||!a.countries||typeof root.openDetail!=='function')return;
    Promise.resolve(a.load()).then(function(){
      var c=resolve(a.countries(),target);
      if(!c)return;
      if(normalize(c.en)==='antarctica'||normalize(c.code)==='aq')return;
      root.openDetail({kind:'country',cat:'country',country_en:c.en,country_fa:c.fa||c.en,country_iso:c.code||''});
    }).catch(function(e){if(root.console&&root.console.warn)root.console.warn('[RASPEHR country link]',e);});
  }
  if (root && root.document) {
    root.document.addEventListener('click',function(e){
      var b=e.target && e.target.closest && e.target.closest('[data-rcd-export-pdf],[data-rcd-share]');
      if(!b)return;
      var section=sectionOf(b);if(!section)return;
      e.preventDefault();
      if(b.hasAttribute('data-rcd-export-pdf'))exportPDF(section);
      else share(section);
    });
    // Defer until the original country dossier and adapter have initialized.
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',initDeepLink,{once:true});
    else initDeepLink();
  }
  return {CATEGORIES:CATEGORIES,resolve:resolve,urlFor:urlFor,collect:collect,htmlFor:htmlFor,validSlug:validSlug};
});
