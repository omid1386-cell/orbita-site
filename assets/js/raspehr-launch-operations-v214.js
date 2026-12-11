/* RASPEHR Launch Site Operations | V2.1.4
 * Progressive enrichment of existing 79 launch-site dossiers.
 * IMPORTANT: Original data/sites.json remains canonical; this module never
 * infers readiness, site certification, capacity, or existence from blanks.
 * All additional facts are site-scoped and carry direct source references.
 */
(function(root,factory){
  'use strict';
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.RASPEHR_LAUNCH_OPERATIONS=api;
})(typeof window!=='undefined'?window:null,function(){
  'use strict';
  var REPORT_DATE='2026-12-11';
  var labels={
    fa:{title:'مشخصات فنی و عملیاتی پایگاه',eyebrow:'پرونده عملیاتی | بر پایه داده‌های ثبت‌شده',
      core:'مشخصات ثبت‌شده در رسپهر', operator:'بهره‌بردار ثبت‌شده',pads:'سکوها و مجتمع‌ها',vehicles:'پرتابگرهای مرتبط',orbits:'مدارهای هدف / ثبت‌شده',
      first:'نخستین پرتاب ثبت‌شده',status:'وضعیت پایگاه در بانک',features:'زیرساخت‌ها و ظرفیت‌های مستند',coverage:'وضعیت پوشش اطلاعات',
      reviewed:'جزئیات منتخب با منابع مشخص بررسی شده‌اند',pending:'جزئیات عملیاتی نیازمند بررسی منابع مستقل است',
      recorded:'ثبت اولیه در بانک؛ هنوز راستی‌آزمایی فیلدی نشده',inventory:'موارد دارای علامت مثبت در چک‌لیست قدیمی',
      inventoryNote:'این فهرست فقط بازتاب داده‌های پیشین رسپهر است؛ «ثبت‌شده» به معنی تأیید مستقل، فعالیت فعلی یا آمادگی عملیاتی نیست.',
      noInventory:'در چک‌لیست فعلی مورد تأییدشده‌ای برای نمایش وجود ندارد؛ این به معنی نبود تأسیسات نیست.',
      foot:'وضعیت عملیاتی و تجهیزات ممکن است تغییر کنند. مدارهای هدف، پرتابگرها و وجود تأسیسات، مجوز یا آمادگی پرتاب در زمان حاضر را اثبات نمی‌کنند.',
      source:'منبع اطلاعات',date:'تاریخ بررسی',unknown:'اطلاعات ثبت نشده',more:'بازکردن فهرست اولیه زیرساخت‌ها',
      cap:'پوشش این نسخه: اطلاعات عمومی همه پایگاه‌های ثبت‌شده و جزئیات مستند منتخب، نه ممیزی جامع تمام تأسیسات.',
      padScope:'حوزه اطلاعات',siteScope:'پایگاه / مجموعه',launchScope:'سکو / مجتمع',
      categories:{launch:'زیرساخت پرتاب',payload:'آماده‌سازی و یکپارچه‌سازی',control:'کنترل و پایش',support:'پشتیبانی و خدمات'},
      statuses:{operational_record:'کاربری مستند',under_construction:'در حال ساخت / توسعه',planned:'برنامه اعلام‌شده',historical:'سابقه تاریخی',testing:'مرکز آزمون',limited:'کاربری محدود'},
      count:'مورد مستند',method:'راهنمای تفسیر اطلاعات',missing:'فیلدهای نامشخص به جای حدس زدن، خالی یا «ثبت نشده» باقی می‌مانند.'},
    en:{title:'Launch-site operations & facilities',eyebrow:'Operational dossier | registered data',
      core:'Recorded in RASPEHR',operator:'Recorded operator',pads:'Pads & launch complexes',vehicles:'Associated launch vehicles',orbits:'Recorded / target orbits',
      first:'Recorded first launch',status:'Site status in catalogue',features:'Source-backed facilities & functions',coverage:'Evidence coverage',
      reviewed:'Selected details checked against identified sources',pending:'Operational details await independent source review',
      recorded:'Legacy catalogue entry — not individually verified',inventory:'Positive entries in legacy facility checklist',
      inventoryNote:'These are legacy RASPEHR entries, not independent confirmation of current operations, licensing or launch readiness.',
      noInventory:'No confirmed entry to display in the legacy checklist. This does not mean the facilities are absent.',
      foot:'Facilities and operations change. Target orbits, vehicle associations and listed equipment do not establish a live launch license or readiness.',
      source:'Evidence source',date:'Reviewed',unknown:'Not recorded',more:'Show existing facility checklist',
      cap:'This release covers all registered sites with existing fields and adds sourced details for selected examples; it is not a comprehensive survey.',
      padScope:'Scope',siteScope:'Spaceport / facility',launchScope:'Pad / complex',
      categories:{launch:'Launch infrastructure',payload:'Payload & integration',control:'Command & tracking',support:'Support services'},
      statuses:{operational_record:'Documented facility',under_construction:'Under development',planned:'Announced plan',historical:'Historical activity',testing:'Test facility',limited:'Limited scope'},
      count:'documented items',method:'How to read these data',missing:'Unknown values remain unfilled rather than guessed.'},
    ar:{title:'المواصفات التشغيلية ومرافق الإطلاق',eyebrow:'ملف تشغيلي | بيانات مسجلة',
      core:'البيانات المسجلة في RASPEHR',operator:'المشغل المسجل',pads:'المنصات ومجمعات الإطلاق',vehicles:'مركبات الإطلاق المرتبطة',orbits:'المدارات المسجلة / المستهدفة',
      first:'أول إطلاق مسجل',status:'حالة الموقع في قاعدة البيانات',features:'مرافق ووظائف موثقة بالمصادر',coverage:'تغطية الأدلة',
      reviewed:'تمت مراجعة تفاصيل مختارة وفق مصادر محددة',pending:'التفاصيل التشغيلية بانتظار مراجعة مستقلة',
      recorded:'بيانات قديمة مسجلة، دون تحقق منفصل',inventory:'المرافق المشار إليها في القائمة القديمة',
      inventoryNote:'هذه بيانات RASPEHR السابقة ولا تؤكد التشغيل الحالي أو الترخيص أو الجاهزية للإطلاق.',
      noInventory:'لا توجد عناصر مؤكدة للعرض في القائمة السابقة؛ هذا لا يعني غياب المرافق.',
      foot:'قد تتغير المرافق والعمليات. لا تثبت البيانات المسجلة صلاحية ترخيص الإطلاق أو الجاهزية الحالية.',
      source:'مصدر المعلومات',date:'تاريخ المراجعة',unknown:'غير مسجل',more:'عرض قائمة المرافق السابقة',
      cap:'تغطي هذه النسخة المواقع المسجلة ببياناتها الحالية وتضيف معلومات موثقة لأمثلة محددة فقط.',
      padScope:'نطاق البيان',siteScope:'موقع أو منشأة',launchScope:'منصة أو مجمع',
      categories:{launch:'بنية الإطلاق',payload:'الحمولات والتكامل',control:'القيادة والتتبع',support:'الخدمات المساندة'},
      statuses:{operational_record:'منشأة موثقة',under_construction:'قيد التطوير',planned:'خطة معلنة',historical:'نشاط تاريخي',testing:'منشأة اختبار',limited:'نطاق محدود'},
      count:'عناصر موثقة',method:'كيفية تفسير البيانات',missing:'تُترك البيانات المجهولة دون افتراض أو تخمين.'}
  };
  function fact(category,scope,fa,en,ar,src,sourceTitle){return {category:category,scope:scope,title:{fa:fa,en:en,ar:ar},source:{url:src,title:sourceTitle}};}
  var evidence={
    ksc39a:[
      fact('launch','pad','مجموعه پرتاب LC-39A در همکاری ناسا و اسپیس‌ایکس','LC-39A is operated through NASA’s partnership with SpaceX','مجمع LC-39A ضمن شراكة ناسا مع سبيس إكس','https://www.nasa.gov/kennedy/partnerships/physicalassetsfaqs/','NASA — Physical Assets FAQ')
    ],
    ksc39b:[
      fact('launch','pad','مجتمع LC-39B برای مأموریت‌های آرتمیس با ماهواره‌بر SLS به‌کار گرفته شده است','LC-39B supports NASA Artemis missions using the SLS launch system','يدعم مجمع LC-39B مهمات أرتميس بمركبة الإطلاق SLS','https://www.nasa.gov/kennedy/partnerships/physicalassetsfaqs/','NASA — Physical Assets FAQ'),
      fact('support','pad','به‌روزرسانی زیرساخت‌های زمینی LC-39B برای مأموریت‌های جدید','Ground infrastructure at LC-39B has been upgraded for newer missions','تم تحديث البنية الأرضية في LC-39B للمهمات الجديدة','https://www.nasa.gov/reference/launch-complex-39b/','NASA — Launch Complex 39B')
    ],
    kourou:[
      fact('launch','site','مجموعه‌های پرتاب برای آریان ۶ و وگا-سی','Launch facilities for Ariane 6 and Vega-C','منشآت إطلاق آريان 6 وفيغا-سي','https://www.esa.int/about-us/directorates/space-transportation/europe-s-spaceport','ESA — Europe’s Spaceport'),
      fact('payload','site','تأسیسات آماده‌سازی ماهواره و پرتابگر','Satellite and launcher preparation facilities','مرافق إعداد الأقمار الصناعية ومركبات الإطلاق','https://www.esa.int/about-us/directorates/space-transportation/europe-s-spaceport','ESA — Europe’s Spaceport'),
      fact('control','site','اتاق‌های کنترل عملیات پرتاب','Launch operations control rooms','غرف التحكم بعمليات الإطلاق','https://www.esa.int/about-us/directorates/space-transportation/europe-s-spaceport','ESA — Europe’s Spaceport')
    ],
    sriharikota:[
      fact('launch','site','دو مجتمع اصلی پرتاب FLP و SLP در منبع رسمی معرفی شده‌اند','The official launch-services page identifies FLP and SLP launch complexes','تحدد صفحة الإطلاق الرسمية مجمعي FLP وSLP','https://www.isro.gov.in/ISRO_EN/launchservices.html','ISRO — Launch Services'),
      fact('payload','site','ساختمان‌های مونتاژ و امکانات اتاق تمیز برای آماده‌سازی','Vehicle assembly and clean-room facilities support launch preparation','مرافق تجميع المركبات والغرف النظيفة للتحضير','https://www.isro.gov.in/ISRO_EN/launchservices.html','ISRO — Launch Services'),
      fact('support','site','سامانه‌های پشتیبانی و جابه‌جایی سوخت‌های متعارف و برودتی برای مجتمع‌های اصلی','Facilities support conventional and cryogenic propellant servicing','تدعم المرافق خدمة الوقود التقليدي والمبرد','https://www.isro.gov.in/ISRO_EN/launchservices.html','ISRO — Launch Services')
    ],
    mahia:[
      fact('launch','site','دو سکوی پرتاب A و B در مجتمع LC-1','Launch Complex 1 has two pads, A and B','يضم مجمع الإطلاق 1 المنصتين A وB','https://rocketlabcorp.com/launch/launch-with-us/index.php','Rocket Lab — Launch Experience'),
      fact('payload','site','اتاق‌های تمیز ماهواره و محل مونتاژ پرتابگر','Satellite cleanrooms and launch-vehicle assembly facility','غرف نظيفة للأقمار ومرفق لتجميع مركبات الإطلاق','https://rocketlabcorp.com/launch/launch-with-us/index.php','Rocket Lab — Launch Experience'),
      fact('control','site','تأسیسات اختصاصی کنترل محدوده پرتاب','Dedicated range control facilities','مرافق مخصصة للتحكم في نطاق الإطلاق','https://rocketlabcorp.com/launch/launch-with-us/index.php','Rocket Lab — Launch Experience')
    ],
    wallops:[
      fact('launch','site','پایگاه MARS در مجموعه والاپس دارای چند سکوی پرتاب معرفی شده است','MARS at Wallops is documented as a multi-pad launch complex','يوثق موقع MARS في والوبس كمجمع إطلاق متعدد المنصات','https://www.faa.gov/space/spaceports_by_state','FAA — Spaceports by State'),
      fact('payload','site','تأسیسات فرآوری محموله و ساختمان‌های یکپارچه‌سازی و آزمون در MARS معرفی شده‌اند','MARS documents payload processing and integration/testing facilities','يوثق موقع MARS مرافق معالجة الحمولات والتكامل والاختبار','https://www.faa.gov/space/spaceports_by_state','FAA — Spaceports by State')
    ],
    vandenberg:[
      fact('launch','site','دارای مجتمع‌ها و تأسیسات پرتاب و آزمون متعددی است','Multiple launch and test complexes are documented at the base','توثق في القاعدة عدة مجمعات للإطلاق والاختبار','https://www.vandenberg.spaceforce.mil/About-Us/History/','US Space Force — Vandenberg History'),
      fact('support','site','موقعیت آن برای پرتاب به مدارهای قطبی مورد استفاده قرار می‌گیرد','Its location supports launches to polar orbits','يساعد موقعها في إطلاق الحمولات إلى المدارات القطبية','https://www.vandenberg.spaceforce.mil/About-Us/History/','US Space Force — Vandenberg History')
    ],
    pad0a:[
      fact('launch','pad','پرتاب فضاپیمای سیگنوس با موشک آنتارس از سکوی 0A والاپس ثبت شده است','NASA documents an Antares/Cygnus launch at Wallops Pad 0A','توثق ناسا إطلاق أنتاريس/سيغنوس من المنصة 0A في والوبس','https://www.nasa.gov/kennedy/launch-services-program/','NASA — Launch Services Program')
    ]
  };
  function val(x){return x===undefined||x===null||String(x).trim()===''||String(x).trim()==='—'?'':String(x).trim();}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
  function noPersian(s,loc){
    if(loc==='fa')return val(s);
    return /[\u0600-\u06FF]/.test(String(s||''))?'':val(s);
  }
  /* Supplement loaded after this module but before app.js, preserving the 79 original records. */
  function siteEvidence(id){
    var extra=(typeof window!=='undefined'&&window.RASPEHR_LAUNCH_OPERATIONS_V215_DATA)||{};
    var next=(typeof window!=='undefined'&&window.RASPEHR_LAUNCH_OPERATIONS_V216_DATA)||{};
    return (evidence[id]||[]).concat(Array.isArray(extra[id])?extra[id]:[],Array.isArray(next[id])?next[id]:[]);
  }
  function render(site,lang){
    site=site||{};lang=labels[lang]?lang:'fa';var t=labels[lang],rows=siteEvidence(String(site.id||''));
    var operator=lang==='fa'?(site.op_fa||site.op):(lang==='ar'?site.op_ar||noPersian(site.op_en||site.op,lang):noPersian(site.op_en||site.op,lang));
    var pads=lang==='fa'?(site.pads_fa||site.pads):(lang==='ar'?site.pads_ar||noPersian(site.pads,lang):noPersian(site.pads,lang));
    var vehicles=Array.isArray(site.rockets)?site.rockets.filter(function(x){return noPersian(x,lang);}).join(' · '):noPersian(site.rockets,lang);
    var orbit=lang==='fa'?(site.target_orbits_fa||site.target_orbits):(lang==='ar'?site.target_orbits_ar||noPersian(site.target_orbits_en||site.target_orbits,lang):noPersian(site.target_orbits_en||site.target_orbits,lang));
    var status={active:{fa:'فعال (ثبت در بانک)',en:'Active (catalogue)',ar:'نشط (مسجل)'},inactive:{fa:'غیرفعال (ثبت در بانک)',en:'Inactive (catalogue)',ar:'غير نشط (مسجل)'},dormant:{fa:'راکد (ثبت در بانک)',en:'Dormant (catalogue)',ar:'متوقف (مسجل)'},under_construction:{fa:'در دست ساخت (ثبت در بانک)',en:'Under construction (catalogue)',ar:'قيد الإنشاء (مسجل)'},planned:{fa:'برنامه‌ریزی‌شده (ثبت در بانک)',en:'Planned (catalogue)',ar:'مخطط له (مسجل)'},unknown:{fa:'نامشخص (ثبت در بانک)',en:'Unknown (catalogue)',ar:'غير معروف (مسجل)'}};
    var stat=status[site.status]?(status[site.status][lang]):String(site.status||'');
    var cells=[ [t.operator,operator],[t.pads,pads],[t.vehicles,vehicles],[t.orbits,orbit],[t.first,val(site.first)],[t.status,stat] ];
    var out='<section class="rlo" aria-label="'+esc(t.title)+'" data-rlo-site="'+esc(site.id)+'" dir="'+(lang==='en'?'ltr':'rtl')+'">';
    out+='<header class="rlo-head"><div><small>'+esc(t.eyebrow)+'</small><h3>'+esc(t.title)+'</h3></div><span class="rlo-status '+(rows.length?'rlo-status-evidence':'rlo-status-pending')+'">'+esc(rows.length?t.reviewed:t.pending)+'</span></header>';
    out+='<div class="rlo-block"><h4>'+esc(t.core)+'</h4><div class="rlo-core">';
    cells.forEach(function(c){out+='<div class="rlo-core-item"><span>'+esc(c[0])+'</span><strong dir="auto">'+esc(noPersian(c[1],lang)||t.unknown)+'</strong></div>';});
    out+='</div></div>';
    out+='<div class="rlo-block"><div class="rlo-rowhead"><h4>'+esc(t.features)+'</h4><span>'+esc(rows.length)+' '+esc(t.count)+'</span></div>';
    if(!rows.length){out+='<p class="rlo-note">'+esc(t.pending)+' — '+esc(t.missing)+'</p>';}
    else {
      out+='<div class="rlo-facts">';
      rows.forEach(function(f){var title=f.title[lang]||f.title.en;var type=t.categories[f.category]||f.category;
        out+='<article class="rlo-fact"><div class="rlo-fact-main"><span class="rlo-kind">'+esc(type)+'</span><b>'+esc(title)+'</b></div>'+
        '<span class="rlo-scope">'+esc(f.scope==='pad'?t.launchScope:t.siteScope)+'</span>'+
        (f.status?'<span class="rlo-fact-status rlo-fact-status-'+esc(f.status)+'">'+esc((t.statuses||{})[f.status]||f.status)+'</span>':'')+
        '<div class="rlo-source"><span>'+esc(t.source)+'</span> <a href="'+esc(f.source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(f.source.title)+'</a> <small>· '+esc(t.date)+' '+REPORT_DATE+'</small></div></article>';
      });out+='</div>';
    }
    out+='</div>';
    var recorded=Array.isArray(site.infra)?site.infra.filter(function(x){return x&&x.active===true;}):[];
    out+='<details class="rlo-legacy"><summary>'+esc(t.more)+' <span>('+recorded.length+')</span></summary><p>'+esc(t.inventoryNote)+'</p>';
    if(!recorded.length)out+='<p>'+esc(t.noInventory)+'</p>';
    else out+='<div class="rlo-legacy-tags">'+recorded.slice(0,45).map(function(it){var n=val(it.name);
      if(lang==='en'){var m=n.match(/\(([^()]*)\)\s*$/);n=m?m[1]:noPersian(n,lang);}
      if(lang==='ar'){var englishTerm=n.match(/\(([^()]*)\)\s*$/);n=englishTerm?englishTerm[1]:noPersian(n,lang);}
      return n?'<span>'+esc(n)+' <small>· '+esc(t.recorded)+'</small></span>':'';
    }).join('')+'</div>';
    out+='</details><aside class="rlo-method"><b>'+esc(t.method)+'</b><p>'+esc(t.cap)+'</p><p>'+esc(t.foot)+'</p></aside></section>';
    return out;
  }
  return {render:render,labels:labels,evidence:evidence,siteEvidence:siteEvidence,reportDate:REPORT_DATE};
});
