/* RASPEHR K3 / v2.6.7 — source-scoped dossier analysis.
 * No network/AI generation. A tab appears only if deterministic evidence gates pass.
 * Same panel supports main 2D dossiers and embedded 3D dossier iframe.
 */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.RASPEHR_DOSSIER_ANALYSIS=factory();
}(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  var TITLE={fa:'تحلیل و ارزیابی',en:'Analysis & assessment',ar:'التحليل والتقييم'};
  var K={
    fa:{intro:'این تحلیل فقط از داده‌های ثبت‌شده در رسپهر و منابع مشخص‌شده استفاده می‌کند؛ نه ارزیابی مستقل تمام صنعت.',evidence:'داده و منبع پشتیبان',limits:'محدودیت‌های تحلیل',scope:'دامنه داده',read:'مشاهده مرجع',internal:'داده داخلی رسپهر (تأیید مستقل نشده)',catalog:'فهرست ثبت‌شده در رسپهر',asof:'تاریخ مرجع'},
    en:{intro:'This analysis describes recorded RASPEHR data and identified sources, not an independent assessment of the whole industry.',evidence:'Evidence and provenance',limits:'Interpretation limits',scope:'Data scope',read:'Open source',internal:'RASPEHR internal record (not independently reverified)',catalog:'RASPEHR recorded catalogue',asof:'As-of date'},
    ar:{intro:'يعتمد هذا التحليل على بيانات رَسپهر ومراجعها المذكورة، ولا يمثل تقييماً مستقلاً للصناعة بأكملها.',evidence:'المصدر والدليل',limits:'حدود التفسير',scope:'نطاق البيانات',read:'عرض المرجع',internal:'سجل رَسپهر الداخلي (غير معاد التحقق مستقلاً)',catalog:'فهرس رَسپهر المسجل',asof:'تاريخ المرجع'}
  };
  var COUNTRY_CATEGORY_LABELS={
    launch:words('شرکت‌های پرتاب','Launch service providers','شركات الإطلاق'),
    propulsion:words('پیشرانش','Propulsion','الدفع'),
    satmaker:words('سازندگان ماهواره','Satellite manufacturers','صنّاع الأقمار الصناعية'),
    components:words('قطعات و زیرسامانه‌ها','Components and subsystems','المكونات والأنظمة الفرعية'),
    payloads:words('محموله‌ها','Payloads','الحمولات'),
    ground_services:words('خدمات زمینی','Ground services','الخدمات الأرضية'),
    inspace_services:words('خدمات در فضا','In-space services','الخدمات داخل الفضاء'),
    agency:words('سازمان‌های فضایی','Space agencies','وكالات الفضاء'),
    university_space:words('دانشگاه‌ها و پژوهشگاه‌ها','Universities and research','الجامعات والبحوث'),
    site:words('پایگاه‌های پرتاب','Launch sites','مواقع الإطلاق'),
    recovery:words('فرود و بازیابی','Recovery sites','مواقع الهبوط والاستعادة'),
    test_facility:words('مراکز آزمون','Test facilities','مرافق الاختبار'),
    ground_station:words('ایستگاه‌های زمینی','Ground stations','المحطات الأرضية'),
    mission_control:words('کنترل مأموریت','Mission control','التحكم بالمهمات')
  };
  function categoryLabel(category,lang){return pick(COUNTRY_CATEGORY_LABELS[category.key],lang)||text(category[lang])||category.key;}
  var state={profile:null,context:null,analysis:null,lang:'fa',tab:null,panel:null,selected:false,observer:null,observed:null,token:0};
  function text(x){return x===null||x===undefined?'':String(x).trim();}
  function valid(x){var s=text(x);return !!s&&s!=='—'&&s!=='-'&&s.toLowerCase()!=='unknown';}
  function safeUrl(x){try{var u=new URL(text(x));return u.protocol==='https:'&&u.hostname?u.href:null;}catch(_){return null;}}
  function unique(arr){return Array.from(new Set((Array.isArray(arr)?arr:[]).map(text).filter(valid)));}
  function words(fa,en,ar){return {fa:fa,en:en,ar:ar};}
  function pick(trans,lang){return trans&&(trans[lang]||trans.en||trans.fa||trans.ar)||'';}
  function fact(title,body,evidence){return {title:title,body:body,evidence:evidence||[]};}
  function ev(path,url,date){return {path:path,url:safeUrl(url),date:text(date)};}
  function result(kind,findings,limitation,notes){if(findings.length<2)return null;return {kind:kind,findings:findings,limitation:limitation,notes:notes||''};}
  function urlFromQuery(row){if(!row||typeof row!=='object')return null;return safeUrl(row.total_query_url)||safeUrl(row.success_query_url)||safeUrl(row.fail_query_url)||null;}

  function analyzeCountry(ctx){
    if(!ctx||ctx.ready!==true||ctx.partial===true||!Array.isArray(ctx.categories))return null;
    var records=Number(ctx.unique), parts=ctx.categories.filter(function(c){return Number(c.count)>0;});
    if(!Number.isInteger(records)||records<6||parts.length<3)return null;
    var sorted=parts.slice().sort(function(a,b){return b.count-a.count;});
    var top=sorted.slice(0,3);
    var topFa=top.map(function(c){return categoryLabel(c,'fa')+': '+c.count;}).join('، ');
    var topEn=top.map(function(c){return categoryLabel(c,'en')+': '+c.count;}).join('; ');
    var topAr=top.map(function(c){return categoryLabel(c,'ar')+': '+c.count;}).join('؛ ');
    var findings=[
      fact(words('گستره ثبت‌شده در اطلس','Coverage within the atlas','التغطية المسجلة في الأطلس'),
        words('در این کشور '+records+' رکورد یکتا در '+parts.length+' دسته ثبت شده است. این شمار نشان‌دهنده اندازه واقعی صنعت یا سهم بازار نیست.',
          records+' unique records appear in '+parts.length+' categories. This is not an industry-size or market-share estimate.',
          'يوجد '+records+' سجل فريد ضمن '+parts.length+' فئات؛ وهذا لا يقيس حجم الصناعة أو حصتها السوقية.'),
        [ev('data/country_profile_fast_v1.json → companies/sites/recoveries')]),
      fact(words('پرتراکم‌ترین دسته‌ها در بانک رسپهر','Most represented categories in the registry','الفئات الأكثر حضوراً في السجل'),
        words(topFa+'؛ یک مجموعه ممکن است در چند دسته ثبت شده باشد و جمع دسته‌ها برابر شمار شرکت‌های یکتا نیست.',
          topEn+'. One entity may appear in multiple categories; category counts must not be summed as unique companies.',
          topAr+'؛ قد تُصنّف الجهة في أكثر من فئة، ولا يجوز جمع الفئات باعتبارها جهات فريدة.'),
        top.map(function(c){return ev('data/country_profile_fast_v1.json → category: '+c.key);}))
    ];
    var sites=Number(ctx.sites)||0, recoveries=Number(ctx.recoveries)||0;
    if(sites+recoveries>0)findings.push(fact(
      words('زیرساخت‌های مکانی ثبت‌شده','Registered location-based infrastructure','البنية التحتية المكانية المسجلة'),
      words('در شناسنامه '+sites+' پایگاه پرتاب و '+recoveries+' محل فرود/بازیابی ثبت شده است. این ارقام به معنی عملیاتی‌بودن همه مراکز نیست.',
        'The dossier lists '+sites+' launch sites and '+recoveries+' recovery locations. These are not all necessarily operational.',
        'يسجل الملف '+sites+' موقع إطلاق و'+recoveries+' موقع هبوط/استعادة؛ ولا يعني ذلك أنها جميعاً تشغيلية.'),
      [ev('data/country_profile_fast_v1.json → sites/recoveries')]));
    return result('country',findings,
      words('تحلیل صرفاً توزیع رکوردهای فعلی در ۱۴ لایه را توصیف می‌کند؛ پوشش کشورها یکسان نیست و شمار بیشتر، برتری صنعتی را اثبات نمی‌کند.',
        'The 14-layer registry is not an exhaustive national census. More entries do not imply greater technical capability.',
        'سجل الفئات الأربع عشرة ليس إحصاءً وطنياً شاملاً، وكثرة السجلات لا تعني التفوق التقني.'),
      'country-profile-v1');
  }

  function analyzeSite(o){
    if(!o||!valid(o.id))return null;
    var qs=Array.isArray(o.stats_count_query_sources)?o.stats_count_query_sources:[];
    var liveRef=qs.map(urlFromQuery).find(Boolean);
    var coords=safeUrl(o.coordinate_source_url);
    var vehicles=unique(o.rockets);
    var orbitWords=Array.isArray(o.target_orbits)?unique(o.target_orbits):text(o.target_orbits).split(',').map(text).filter(valid);
    var n=Number(o.stats_total), statDate=text(o.stats_asof);
    // Source lookup URLs identify a retrieval method, NOT proof that the count
    // matches a live result; require dated local data and distinct dimensions.
    var hasStats=Number.isFinite(n)&&n>=0&&/^\d{4}-\d{2}-\d{2}$/.test(statDate)&&!!liveRef;
    var independent=!!coords&&/^\d{4}-\d{2}-\d{2}$/.test(text(o.source_reviewed_on));
    if(!(hasStats||independent)||vehicles.length<2||orbitWords.length<2)return null;
    var fs=[fact(words('پرتابگرهای فهرست‌شده','Listed launcher families','عائلات الإطلاق المدرجة'),
      words(vehicles.length+' پرتابگر یا خانواده پرتابگر در شناسنامه آمده است: '+vehicles.slice(0,4).join('، ')+'. این فهرست به معنی فعالیت هم‌زمان همه آن‌ها نیست.',
        vehicles.length+' launch vehicles/families are listed: '+vehicles.slice(0,4).join(', ')+'. Not all are necessarily active at the same time.',
        'تُذكر '+vehicles.length+' مركبة أو عائلة إطلاق: '+vehicles.slice(0,4).join('، ')+'. ولا يعني ذلك تشغيلها جميعاً في الوقت نفسه.'),
      [ev('data/sites.json → '+o.id+'.rockets')]),
      fact(words('مدارها یا مقصدهای ثبت‌شده','Recorded orbit and mission destinations','المدارات والوجهات المدرجة'),
      words('در پرونده این پایگاه مقصدهای '+orbitWords.slice(0,5).join('، ')+' ثبت شده‌اند. این فهرست، مجوز عملیاتی یا توان تضمین‌شده برای هر مدار نیست.',
        'The record names '+orbitWords.slice(0,5).join(', ')+'. This does not establish an approved or guaranteed capability for every orbit.',
        'تُذكر الوجهات '+orbitWords.slice(0,5).join('، ')+'. ولا يثبت ذلك الترخيص أو القدرة المضمونة لكل مدار.'),
      [ev('data/sites.json → '+o.id+'.target_orbits')])];
    if(hasStats)fs.push(fact(words('شمار ثبت‌شده در تاریخ مرجع','Recorded count at snapshot date','العدد المسجل بتاريخ المرجع'),
      words('در آخرین مقدار ذخیره‌شده برای این رکورد، '+n+' پرتاب تا تاریخ '+statDate+' ذکر شده است؛ لینک ارائه‌شده فقط مسیر بازدریافت آمار است و پاسخ امروز آن تأیید نشده.',
        'The local record reports '+n+' launches as of '+statDate+'. The link is a retrieval query, not a live verification of this count.',
        'يذكر السجل '+n+' إطلاقاً حتى '+statDate+'؛ الرابط استعلام لإعادة البيانات ولا يثبت الرقم الحالي.'),
      [ev('data/sites.json → '+o.id+'.stats_total / stats_asof',liveRef,statDate)]));
    if(independent)fs.push(fact(words('موقعیت و دامنهٔ تأیید مکانی','Location and coordinate evidence','الموقع ودليل الإحداثيات'),
      words('مختصات نقطه مرجع در فایل ثبت شده و منبع مکانی آن در '+o.source_reviewed_on+' بررسی شده است. این نقطه الزاماً مرز یا سکوی دقیق تأسیسات نیست.',
        'The record has a coordinate reference reviewed on '+o.source_reviewed_on+'. It is not necessarily an exact pad or facility boundary.',
        'توجد إحداثيات مرجعية روجع مصدرها في '+o.source_reviewed_on+'، ولا تمثل بالضرورة حدود المنشأة أو المنصة الدقيقة.'),
      [ev('data/sites.json → '+o.id+'.coordinate_source_url',coords,o.source_reviewed_on)]));
    return result('site',fs,words(
      'بخشی از اطلاعات تاریخی و عملیاتی به‌صورت فهرست منتخب ثبت شده‌اند. آمار، مدارهای هدف و فهرست پرتابگرها نباید بدون تأیید مجدد به‌عنوان قابلیت عملیاتی کنونی تفسیر شوند.',
      'Historical events may be selectively documented. Counts, target orbits and launcher lists are not verified current operating capabilities.',
      'قد تكون الأحداث التاريخية مختارة وليست شاملة؛ ولا تثبت الأعداد والمدارات والمركبات قدرات تشغيلية حالية.'), 'site-catalog-v1');
  }

  function verifiedSpecialist(o,cat){
    var pf=o&&o.orbita_verified_profile;
    if(!pf||pf.profile_type!==cat||!Array.isArray(pf.sources)||!Array.isArray(pf.sections))return null;
    var sources={};pf.sources.forEach(function(s){if(s.id&&safeUrl(s.url))sources[s.id]=s;});
    var supported=[];
    pf.sections.forEach(function(sec){(Array.isArray(sec.items)?sec.items:[]).forEach(function(it){
      var ids=(Array.isArray(it.source_ids)?it.source_ids:[]).filter(function(id){return !!sources[id];});
      if(ids.length&&it.en&&it.fa&&it.ar){supported.push({item:it,ids:ids,sec:sec});}
    });});
    var ids=unique(supported.flatMap(function(v){return v.ids;}));
    if(supported.length<2||ids.length<2)return null;
    var selected=supported.slice(0,3);
    var fs=selected.map(function(x){
      return fact(words((x.item.heading&&x.item.heading.fa)||x.sec.fa||'یافته ثبت‌شده',
                        (x.item.heading&&x.item.heading.en)||x.sec.en||'Recorded finding',
                        (x.item.heading&&x.item.heading.ar)||x.sec.ar||'نتيجة مسجلة'),
        words(x.item.fa,x.item.en,x.item.ar),
        x.ids.map(function(id){var s=sources[id];return ev('orbita_verified_profile.sources → '+id,s.url,s.checked_on);}));
    });
    return result('specialist',fs,words(
      'ادعاهای بالا از شناسنامه بررسی‌شده و منابع مشخص آن بازتاب یافته‌اند. این بخش برتری عملکردی، قابلیت اثبات‌نشده یا پوشش کامل محصولات را نتیجه نمی‌گیرد.',
      'Findings reproduce source-scoped verified dossier claims, not a performance ranking or a complete product inventory.',
      'تُنقل هنا إفادات محددة المصادر من الملف المراجع، وليست تصنيفاً للأداء أو حصراً كاملاً للمنتجات.'),'verified-specialist-v1');
  }

  function launchCompany(o){
    var fleet=Array.isArray(o.rockets_fleet)?o.rockets_fleet:[];
    var sourced=fleet.filter(function(x){return valid(x.name)&&safeUrl(x.source_url)&&x.verification_status==='source_confirmed_for_listed_fields';});
    var names=unique(sourced.map(function(x){return x.name;}));
    if(names.length<2 || !/^\d{4}-\d{2}-\d{2}$/.test(text(o.launch_profile_review_date)))return null;
    var siteIds=unique(o.site_ids), kinds=unique(sourced.map(function(x){return x.status_en;}));
    var fs=[fact(words('ناوگان دارای مرجع','Sourced launch-vehicle roster','أسطول الإطلاق ذي المراجع'),
      words(names.length+' نام پرتابگر با پیوند منبع و وضعیت بازبینی در شناسنامه ثبت شده است: '+names.slice(0,5).join('، ')+'.',
        names.length+' launcher names have per-vehicle source references: '+names.slice(0,5).join(', ')+'.',
        'سُجلت '+names.length+' مركبة إطلاق مع مراجع خاصة بها: '+names.slice(0,5).join('، ')+'.'),
      sourced.slice(0,5).map(function(x,i){return ev('data/companies_launch.json → '+o.id+'.rockets_fleet['+i+']',x.source_url,o.launch_profile_review_date);})),
      fact(words('مراحل بلوغ ثبت‌شده','Reported vehicle status categories','فئات حالة المركبات المسجلة'),
      words('وضعیت‌هایی که در پرونده ناوگان آمده‌اند: '+(kinds.join('، ')||'ثبت نشده')+'. این برچسب‌ها جایگزین بررسی مستقل آمادگی روز نیستند.',
        'Recorded fleet status labels: '+(kinds.join(', ')||'none')+'. They are not a live readiness verification.',
        'حالات الأسطول المسجلة: '+(kinds.join('، ')||'غير مذكورة')+'، ولا تثبت الجاهزية الآنية.'),
      [ev('data/companies_launch.json → '+o.id+'.rockets_fleet',sourced[0].source_url,o.launch_profile_review_date)])];
    if(siteIds.length)fs.push(fact(words('پیوندهای ثبت‌شده به پایگاه‌ها','Recorded launch-site links','الارتباطات المسجلة بمواقع الإطلاق'),
      words(siteIds.length+' شناسه پایگاه در پرونده شرکت آمده است. پیوند در بانک به معنی قرارداد جاری یا دسترسی تضمین‌شده نیست.',
        siteIds.length+' launch-site IDs are recorded. A link is not proof of a current contract or guaranteed access.',
        'يسجل الملف '+siteIds.length+' مواقع إطلاق؛ ولا يثبت ذلك عقداً سارياً أو وصولاً مضموناً.'),
      [ev('data/companies_launch.json → '+o.id+'.site_ids')]));
    return result('launch_company',fs,words(
      'فهرست پرتابگرها و وضعیت‌ها مربوط به تاریخ بازبینی '+o.launch_profile_review_date+' است. آمار موفقیت یا سهم بازار از آن استنتاج نمی‌شود.',
      'Fleet records were reviewed on '+o.launch_profile_review_date+'. No success rate or market-share ranking is inferred.',
      'رُوجع سجل المركبات في '+o.launch_profile_review_date+'؛ ولا نستنتج منه معدلات نجاح أو حصصاً سوقية.'),'launch-company-v1');
  }

  function analyzeCompany(o,cat){
    if(!o||!valid(o.id))return null;
    var specialist=verifiedSpecialist(o,cat);
    if(specialist)return specialist;
    if(cat==='launch')return launchCompany(o);
    return null;
  }

  function analyzeRecovery(o){
    var evts=Array.isArray(o&&o.events)?o.events:[];
    var coord=safeUrl(o&&o.coordinate_source_url);
    if(!coord||evts.length<3||!valid(o.recovery_type)||!valid(o.method))return null;
    var fs=[fact(words('نوع و روش ثبت‌شده','Recorded recovery type and method','نوع الاستعادة وطريقتها'),
      words('نوع محل '+o.recovery_type+' و روش '+o.method+' در بانک ثبت شده است. این داده‌ها تضمین‌کننده عملیاتی‌بودن امروز نیستند.',
      'The record identifies type '+o.recovery_type+' and method '+o.method+'. Current operating status is not implied.',
      'نوع الموقع '+o.recovery_type+' وطريقته '+o.method+' مذكوران دون إثبات حالته التشغيلية الحالية.'),
      [ev('data/recovery_sites.json → '+o.id+'.recovery_type / method')]),
      fact(words('دامنه تاریخچه ثبت‌شده','Scope of recorded events','نطاق الأحداث المسجلة'),
      words(evts.length+' رویداد در فهرست این محل آمده است. این تعداد لزوماً کل عملیات انجام‌شده نیست.',
        evts.length+' events appear in this dossier; this is not necessarily the full operational history.',
        'يضم هذا السجل '+evts.length+' أحداث، ولا يعني ذلك شمول جميع العمليات.'),
      [ev('data/recovery_sites.json → '+o.id+'.events')]),
      fact(words('مرجع موقعیت','Coordinate provenance','مرجع الإحداثيات'),
      words('برای نقطه مرجع مکانی پیوند منبع ثبت شده است؛ این نقطه الزاماً محل دقیق هر عملیات بازیابی نیست.',
        'A coordinate source is recorded; the reference point may differ from the precise location of each recovery event.',
        'سُجل مصدر لإحداثيات الموقع، وقد يختلف الموضع المرجعي عن موقع كل عملية استعادة.'),
      [ev('data/recovery_sites.json → '+o.id+'.coordinate_source_url',coord)])];
    return result('recovery',fs,words(
      'فهرست رویدادهای بازیابی گزینشی است و تاریخ پرتاب مرتبط، زمان دقیق فرود محسوب نمی‌شود.',
      'Recovery history is selective; an associated launch date is not a verified landing timestamp.',
      'سجل الاستعادة انتقائي؛ وتاريخ الإطلاق المرتبط ليس توقيت هبوط مؤكداً.'),'recovery-v1');
  }

  function analyze(kind, o, opts){
    opts=opts||{};
    if(kind==='country')return analyzeCountry(opts);
    if(kind==='site')return analyzeSite(o);
    if(kind==='recovery')return analyzeRecovery(o);
    return analyzeCompany(o,opts.cat||o&&o.cat||'');
  }

  function element(tag,cls,value){var n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined&&value!==null)n.textContent=String(value);return n;}
  function htmlPanel(data,lang){
    var key=K[lang]||K.fa, root=element('div','rsda-wrap');root.dir=lang==='en'?'ltr':'rtl';root.lang=lang;
    root.appendChild(element('h3','rsda-heading',pick(TITLE,lang)));
    root.appendChild(element('p','rsda-intro',key.intro));
    data.findings.forEach(function(f,i){
      var card=element('article','rsda-card');
      card.appendChild(element('span','rsda-index',String(i+1)));
      card.appendChild(element('h4','rsda-card-title',pick(f.title,lang)));
      card.appendChild(element('p','rsda-card-desc',pick(f.body,lang)));
      var details=element('details','rsda-evidence');var summary=element('summary','',key.evidence+' ('+f.evidence.length+')');details.appendChild(summary);
      var list=element('ul','rsda-evidence-list');
      f.evidence.forEach(function(src){var li=element('li');
        li.appendChild(element('code','',src.path));
        if(src.date)li.appendChild(element('span','rsda-date',' · '+key.asof+': '+src.date));
        if(src.url){var a=element('a','rsda-evidence-link',key.read+' ↗');a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';li.appendChild(a);}
        else li.appendChild(element('span','rsda-internal',' · '+key.internal));
        list.appendChild(li);
      });
      details.appendChild(list);card.appendChild(details);root.appendChild(card);
    });
    var limit=element('aside','rsda-limit');limit.appendChild(element('strong','',key.limits));limit.appendChild(element('p','',pick(data.limitation,lang)));root.appendChild(limit);
    return root;
  }
  function navFor(body){
    if(!body)return null;
    if(state.profile&&state.profile.kind==='country')return body.querySelector('.country-profile-tabs');
    if(state.profile&&state.profile.kind==='recovery')return body.querySelector('.recovery-dossier .recovery-tabs');
    return body.querySelector('.verified-profile > .verified-tabs, .site-tabs:not(.orbita-media-fallback-tabs):not(.country-profile-tabs)');
  }
  function attach(){
    var body=typeof document!=='undefined'?document.getElementById('detailBody'):null;
    var host=typeof document!=='undefined'?document.getElementById('detail'):null;
    if(!body||!host||!host.classList.contains('open')||!state.profile)return;
    if(state.tab&&state.tab.isConnected&&state.panel&&state.panel.isConnected)return;
    var data=state.profile.kind==='country'?analyzeCountry(state.context):analyze(state.profile.kind,state.profile.o,{cat:state.profile.cat});
    state.analysis=data;
    if(!data)return; // CRITICAL: no tab for weak or incomplete profiles.
    var nav=navFor(body);if(!nav)return;
    var mode=state.profile.kind==='country'?'country':state.profile.kind==='recovery'?'recovery':nav.classList.contains('verified-tabs')?'verified':'standard';
    var btn=element('button',mode==='recovery'?'rsda-tab':'site-tab-btn rsda-tab',pick(TITLE,state.lang));btn.type='button';
    btn.id='raspehrDossierAnalysisTab';btn.setAttribute('role','tab');btn.setAttribute('aria-selected','false');btn.setAttribute('aria-controls','raspehrDossierAnalysisPanel');btn.tabIndex=-1;
    if(mode==='verified'){btn.classList.add('verified-tab');btn.setAttribute('data-verified-index','raspehr_analysis');}
    if(mode==='recovery')btn.setAttribute('data-recovery-tab','raspehr_analysis');
    if(mode==='country')btn.classList.add('country-profile-tab');
    var media=nav.querySelector('.orbita-media-tab');if(media)nav.insertBefore(btn,media);else nav.appendChild(btn);
    var cls=mode==='recovery'?'recovery-tab-panel':mode==='verified'?'site-tab-content verified-panel':'site-tab-content';
    var panel=element('section',cls+' rsda-panel');panel.id='raspehrDossierAnalysisPanel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',btn.id);panel.hidden=true;panel.style.display='none';
    if(mode==='verified')panel.setAttribute('data-verified-panel','raspehr_analysis');
    var parent=mode==='verified'?nav.closest('.verified-profile'):(mode==='recovery'?nav.closest('.recovery-dossier'):body);
    parent.appendChild(panel);panel.appendChild(htmlPanel(data,state.lang));
    state.tab=btn;state.panel=panel;
    function deactivate(){state.selected=false;btn.classList.remove('active');btn.setAttribute('aria-selected','false');btn.tabIndex=-1;panel.classList.remove('active');panel.hidden=true;panel.style.display='none';}
    function activate(){
      var allBtns=Array.prototype.slice.call(nav.querySelectorAll('button'));
      allBtns.forEach(function(b){b.classList.remove('active');b.setAttribute('aria-selected','false');b.tabIndex=-1;});
      var targetPanels=Array.prototype.slice.call(parent.querySelectorAll('.site-tab-content,.recovery-tab-panel,[data-verified-panel]'));
      targetPanels.forEach(function(p){p.classList.remove('active');p.hidden=true;p.style.display='none';});
      // Country and legacy profiles may also show independent media panel.
      if(mode==='country'){body.querySelectorAll('.site-tab-content').forEach(function(p){p.classList.remove('active');p.hidden=true;p.style.display='none';});body.querySelectorAll('.site-tab-btn').forEach(function(b){b.classList.remove('active');b.setAttribute('aria-selected','false');});}
      btn.classList.add('active');btn.setAttribute('aria-selected','true');btn.tabIndex=0;
      panel.hidden=false;panel.style.display='block';panel.classList.add('active');state.selected=true;
      if(typeof btn.scrollIntoView==='function'){
        // Avoid scrolling the entire map: only adjust the tab strip when needed.
        var r=btn.getBoundingClientRect(),n=nav.getBoundingClientRect();
        if((r.left<n.left+4||r.right>n.right-4)&&typeof nav.scrollBy==='function')nav.scrollBy({left:r.left<n.left?r.left-n.left-8:r.right-n.right+8,behavior:'instant'});
      }
    }
    btn.addEventListener('click',activate);
    nav.addEventListener('click',function(e){
      var b=e.target.closest('button');
      if(!b||b===btn)return;
      // Legacy verified/recovery tab handlers restore [hidden] but do NOT
      // reset inline display:none. Remove that legacy override before the
      // original handler runs, otherwise the panel appears selected but blank.
      if(mode==='verified'||mode==='recovery'){
        var selector=mode==='verified'?'[data-verified-panel]':'.recovery-tab-panel';
        parent.querySelectorAll(selector).forEach(function(p){if(p!==panel)p.style.removeProperty('display');});
      }
      deactivate();
    },true);
    if(state.selected)activate();
  }
  function schedule(){if(typeof Promise==='undefined')return;Promise.resolve().then(attach);}
  function observe(){
    if(typeof document==='undefined'||typeof MutationObserver==='undefined')return;
    var body=document.getElementById('detailBody');if(!body)return;
    if(state.observer&&state.observed===body)return;
    if(state.observer)state.observer.disconnect();
    state.observed=body;state.observer=new MutationObserver(function(){
      if(!state.tab||!state.tab.isConnected||!state.panel||!state.panel.isConnected)schedule();
    });
    state.observer.observe(body,{childList:true,subtree:false});
  }
  function onProfileOpen(p,lang,token){
    if(!p)return;
    var o=p.o||p;
    var kind=p.kind==='country'||p.cat==='country'?'country':p.kind==='site'||p.cat==='site'?'site':p.kind==='recovery'||p.cat==='recovery'?'recovery':'company';
    state.profile={kind:kind,cat:p.cat||o.cat||'',o:o};
    state.lang=lang==='en'||lang==='ar'?lang:'fa';state.context=null;state.analysis=null;state.token=token||0;
    state.tab=null;state.panel=null;state.selected=false;
    schedule();observe();
  }
  function setCountryContext(ctx){
    if(state.profile&&state.profile.kind==='country'){state.context=ctx;state.analysis=analyzeCountry(ctx);schedule();}
  }
  function onPanelClose(){state.profile=null;state.context=null;state.analysis=null;state.selected=false;state.tab=null;state.panel=null;}
  return Object.freeze({analyze:analyze,analyzeCountry:analyzeCountry,analyzeSite:analyzeSite,analyzeCompany:analyzeCompany,
    analyzeRecovery:analyzeRecovery,verifiedSpecialist:verifiedSpecialist,launchCompany:launchCompany,
    onProfileOpen:onProfileOpen,setCountryContext:setCountryContext,onPanelClose:onPanelClose,attach:attach});
}));
