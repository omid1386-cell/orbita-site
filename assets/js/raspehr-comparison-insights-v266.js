/* KEYBAN K2 (V2.6.6): rules-based, evidence-scoped comparison insights.
 * No remote AI, no rankings, no inferred performance. Pure analysis API for tests.
 * Only data already present in the canonical search index and vetted local facets.
 */
(function(root,factory){
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.RASPEHR_COMPARISON_INSIGHTS=api;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:null),function(){
 'use strict';
 var LANGS=['fa','en','ar'];
 var DICT={
  fa:{
   sharedSectors:'حوزه‌های مشترک ثبت‌شده',differentSectors:'تفاوت در حوزه‌های فعالیت ثبت‌شده',
   products:'محصولات و سامانه‌های ثبت‌شده',first:'زمان آغاز فعالیت ثبت‌شده',
   countries:'پراکندگی جغرافیایی رکوردها',siteStatus:'وضعیت ثبت‌شده پایگاه‌ها',
   siteVehicles:'پرتابگرهای درج‌شده',siteOrbits:'مدارهای هدف درج‌شده',siteFirst:'سال نخست ثبت‌شده',
   recoveryType:'نوع موقعیت‌های بازیابی',recoveryMethod:'روش‌های ثبت‌شده بازیابی',
   recoveryEvents:'پوشش رویدادهای ثبت‌شده',scope:'دامنه مجاز مقایسه',
   noEvidence:'اطلاعات مقایسه‌پذیر کافی برای نتیجه‌گیری تحلیلی در این انتخاب ثبت نشده است.',
   sectorShared:'در همه شناسنامه‌های انتخاب‌شده این حوزه‌ها ثبت شده‌اند: {values}. اشتراک دسته‌بندی به معنی یکسان‌بودن توانمندی فنی نیست.',
   sectorDifferent:'حوزه‌های درج‌شده به یک شکل توزیع نشده‌اند: {values}. این تفاوت مربوط به طبقه‌بندی بانک کی‌بان است، نه سهم واقعی بازار.',
   productsDifferent:'مجموعه نام محصولات و سامانه‌های ثبت‌شده در شناسنامه‌ها متفاوت است: {values}. این فهرست، جامع‌بودن سبد محصولات یا برتری عملیاتی را اثبات نمی‌کند.',
   foundedDifferent:'سال تأسیس درج‌شده: {values}. تقدم زمانی به‌تنهایی نشانه برتری فنی یا تجربه عملیاتی بیشتر نیست.',
   countriesSame:'همه رکوردهای انتخاب‌شده در کشور {country} ثبت شده‌اند؛ این مورد صرفاً زمینه جغرافیایی مقایسه است.',
   countriesDifferent:'موقعیت کشوریِ ثبت‌شده متفاوت است: {values}. تفاوت کشور به‌تنهایی شاخص توانمندی، عملکرد یا مالکیت نیست.',
   siteStatuses:'وضعیت درج‌شده پایگاه‌ها یکسان نیست: {values}. وضعیت، بازتاب رکوردهای بانک و نه تأیید مستقل فعالیت امروز است.',
   siteVehiclesText:'فهرست پرتابگرها در رکوردها متفاوت است: {values}. درج نام پرتابگر به معنی عملکرد فعلی یا مجوز پرتاب آن نیست.',
   siteOrbitsText:'مدارهای هدف درج‌شده در شناسنامه‌ها تفاوت دارند: {values}. این‌ها مدارهای ذکرشده در کاتالوگ‌اند و به‌تنهایی صلاحیت پرتاب را اثبات نمی‌کنند.',
   siteFirstText:'نخستین سال درج‌شده برای پایگاه‌ها: {values}. این تاریخ‌ها معادل شمار پرتاب یا نرخ موفقیت نیستند.',
   recoveryTypesText:'رده محل‌های بازیابیِ ثبت‌شده متفاوت است: {values}. این رده‌ها جایگزین مشخصات عملیاتی نیستند.',
   recoveryMethodsText:'روش‌های بازیابیِ توصیف‌شده متفاوت‌اند: {values}. تطبیق فنی دقیق‌تر نیازمند منابع عملیاتی مستقل است.',
   recoveryEventsText:'تعداد رویدادهای فهرست‌شده در این بانک: {values}. پوشش سوابق ناقص است و این اعداد نباید به‌عنوان حجم کل عملیات مقایسه شوند.',
   mixedScope:'این انتخاب شامل چند نوع شناسنامه است؛ تحلیل فقط از اطلاعات مشترک مانند کشور استفاده می‌کند و مشخصات فنی نامتجانس با یکدیگر سنجیده نمی‌شوند.',
   sameScope:'این مقایسه بر اساس فیلدهای هم‌نوعِ موجود در شناسنامه‌های انتخاب‌شده انجام شده است؛ هیچ امتیاز یا رتبه‌ای محاسبه نشده است.',
   caveat:'تمام یافته‌ها توصیف داده‌های ثبت‌شده کی‌بان هستند و تأیید مستقل، رتبه‌بندی یا پیش‌بینی عملکرد محسوب نمی‌شوند.',
   missing:'فیلدهای ناقص مانع برخی مقایسه‌ها شده‌اند: {values}. نبود مقدار به معنی صفر نیست.',
   fields:{categories:'حوزه‌های فعالیت',products:'محصولات ثبت‌شده',founded:'سال تأسیس',country:'کشور',status:'وضعیت پایگاه',vehicles:'فهرست پرتابگرها',target_orbits:'مدارهای هدف',first:'سال نخست',recovery_type:'رده بازیابی',method:'روش بازیابی',recorded_event_count:'رویدادهای ثبت‌شده'}
  },
  en:{
   sharedSectors:'Shared listed sectors',differentSectors:'Different catalog sector coverage',
   products:'Listed products and systems',first:'Recorded founding years',countries:'Recorded geographic context',
   siteStatus:'Recorded site statuses',siteVehicles:'Listed launch vehicles',siteOrbits:'Listed target orbits',siteFirst:'First recorded site years',
   recoveryType:'Recovery location classes',recoveryMethod:'Recorded recovery methods',recoveryEvents:'Partial event coverage',scope:'Comparison scope',
   noEvidence:'Not enough comparable information is recorded to support an analytical conclusion for this selection.',
   sectorShared:'Every selected dossier lists these sectors: {values}. Shared catalog categories do not establish equivalent technical capability.',
   sectorDifferent:'Catalog sector memberships differ: {values}. This describes KEYBAN classification, not real-world market share.',
   productsDifferent:'Registered product and system lists differ: {values}. These lists do not establish catalog completeness or operational superiority.',
   foundedDifferent:'Recorded founding years: {values}. An earlier founding date alone does not prove stronger technical performance.',
   countriesSame:'All records are listed under {country}; this is geographic context only.',
   countriesDifferent:'Recorded countries differ: {values}. Country alone is not an indicator of capability, performance or ownership.',
   siteStatuses:'Recorded site statuses differ: {values}. Current operations have not been independently confirmed.',
   siteVehiclesText:'Listed launch vehicles differ: {values}. Listing a vehicle does not establish its present operational status or launch authorization.',
   siteOrbitsText:'Listed target orbits differ: {values}. Catalog targets do not independently prove launch capability.',
   siteFirstText:'First recorded years for selected sites: {values}. These do not indicate total launches or success rates.',
   recoveryTypesText:'Recorded recovery categories differ: {values}. Categories are not operational specifications.',
   recoveryMethodsText:'Recorded recovery methods differ: {values}. A technical judgment requires independently sourced operational details.',
   recoveryEventsText:'Events listed in this catalog: {values}. Historical coverage is partial; these are not total lifetime operations.',
   mixedScope:'Different record kinds are selected; only compatible shared information is analyzed. Incommensurate technical specifications are not combined.',
   sameScope:'This comparison uses available fields from compatible dossier types. It does not calculate scores or rankings.',
   caveat:'All findings describe KEYBAN catalog records, not independent verification, rankings or performance predictions.',
   missing:'Incomplete fields prevent some comparisons: {values}. Missing is not zero.',
   fields:{categories:'listed sectors',products:'listed products',founded:'founding year',country:'country',status:'site status',vehicles:'launch vehicles',target_orbits:'target orbits',first:'first year',recovery_type:'recovery class',method:'recovery method',recorded_event_count:'listed events'}
  },
  ar:{
   sharedSectors:'القطاعات المشتركة المسجلة',differentSectors:'اختلاف القطاعات المسجلة',
   products:'المنتجات والأنظمة المدرجة',first:'سنوات التأسيس المسجلة',countries:'السياق الجغرافي المسجل',
   siteStatus:'حالة مواقع الإطلاق',siteVehicles:'مركبات الإطلاق المسجلة',siteOrbits:'المدارات المستهدفة',siteFirst:'سنوات التسجيل الأولى',
   recoveryType:'فئات مواقع الاستعادة',recoveryMethod:'طرق الاستعادة المسجلة',recoveryEvents:'تغطية الأحداث الجزئية',scope:'نطاق المقارنة',
   noEvidence:'لا تتوفر بيانات كافية قابلة للمقارنة لدعم استنتاج تحليلي لهذا الاختيار.',
   sectorShared:'تسجل جميع الملفات هذه القطاعات: {values}. التشابه في التصنيف لا يثبت تكافؤ القدرات التقنية.',
   sectorDifferent:'تختلف القطاعات المذكورة: {values}. هذا وصف لتصنيف فهرس کی‌بان وليس حصة السوق.',
   productsDifferent:'تختلف قوائم المنتجات المسجلة: {values}. لا تثبت القوائم شمولية المنتجات أو التفوق التشغيلي.',
   foundedDifferent:'سنوات التأسيس المسجلة: {values}. الأسبقية الزمنية لا تثبت تفوقاً تقنياً.',
   countriesSame:'كل السجلات مسجلة في {country}؛ وهذا سياق جغرافي فقط.',
   countriesDifferent:'تختلف البلدان المسجلة: {values}. البلد وحده لا يحدد القدرة أو الأداء.',
   siteStatuses:'تختلف حالات مواقع الإطلاق: {values}. النشاط الحالي غير مؤكد بشكل مستقل.',
   siteVehiclesText:'تختلف مركبات الإطلاق المدرجة: {values}. إدراج مركبة لا يؤكد أنها تعمل حالياً.',
   siteOrbitsText:'تختلف المدارات المستهدفة المدرجة: {values}. لا يثبت ذلك القدرة التشغيلية بشكل مستقل.',
   siteFirstText:'السنوات الأولى المسجلة: {values}. لا تشير إلى إجمالي الإطلاقات أو معدل النجاح.',
   recoveryTypesText:'تختلف فئات مناطق الاستعادة: {values}. التصنيف ليس مواصفة تشغيلية.',
   recoveryMethodsText:'تختلف طرق الاستعادة المسجلة: {values}. يلزم دليل تشغيلي مستقل للحكم التقني.',
   recoveryEventsText:'أعداد الأحداث المدرجة: {values}. التغطية جزئية وليست العدد الكلي للعمليات.',
   mixedScope:'تضم المقارنة أنواع سجلات مختلفة؛ تُحلل الحقول المشتركة فقط دون خلط مواصفات غير متجانسة.',
   sameScope:'تستخدم المقارنة الحقول المتاحة لسجلات من النوع نفسه دون درجات أو ترتيب.',
   caveat:'النتائج وصف لبيانات کی‌بان وليست تحققاً مستقلاً أو ترتيباً أو توقعاً للأداء.',
   missing:'حقول غير مكتملة تمنع بعض المقارنات: {values}. الغياب لا يعني الصفر.',
   fields:{categories:'قطاعات النشاط',products:'المنتجات',founded:'سنة التأسيس',country:'البلد',status:'حالة الموقع',vehicles:'مركبات الإطلاق',target_orbits:'المدارات المستهدفة',first:'السنة الأولى',recovery_type:'فئة الاستعادة',method:'طريقة الاستعادة',recorded_event_count:'الأحداث المدرجة'}
  }
 };
 function text(x){return x==null?'':String(x).trim();}
 function loc(v,lang){if(!v)return '';if(typeof v==='object'&&!Array.isArray(v))return text(v[lang]||v.en||v.fa||v.ar);return text(v);}
 function norm(x){return text(x).toLowerCase().normalize('NFKC').replace(/\s+/g,' ');}
 function distinct(arr){return Array.from(new Set(arr.filter(Boolean)));}
 function readable(v,lang){if(Array.isArray(v))return v.map(x=>loc(x,lang)).filter(Boolean).join(' · ');return loc(v,lang);}
 function meaningful(v){if(v==null||v==='')return false;if(Array.isArray(v))return v.some(meaningful);if(typeof v==='object')return Object.values(v).some(meaningful);var s=norm(v);return !!s&&!['—','-','unknown','not recorded','none','null','n/a','نامشخص','ثبت نشده'].includes(s);}
 function field(r,key,facets,extended){var id=r.id;var extra=extended&&extended.by_record&&extended.by_record[id];var basic=facets&&facets.by_record&&facets.by_record[id];if(extra&&extra.fields&&meaningful(extra.fields[key]))return extra.fields[key];if(basic&&basic.fields)return basic.fields[key];return undefined;}
 function fmt(template,values){return template.replace(/\{(\w+)\}/g,function(_,k){return values[k]||'';});}
 function year(value){var s=text(value);return /^\d{4}$/.test(s)&&Number(s)>=1850&&Number(s)<=2200?Number(s):null;}
 function analyze(records,options){
  options=options||{};var lang=LANGS.includes(options.lang)?options.lang:'fa',t=DICT[lang];
  if(!Array.isArray(records)||records.length<2||records.length>4||records.some(x=>!x||!x.id||!['company','site','recovery'].includes(x.kind))||new Set(records.map(r=>r.id)).size!==records.length)
    return {eligible:false,insights:[],insufficient:true,message:t.noEvidence,scope:'',limitations:[t.caveat],sources:[]};
  var fs=options.facets||{},ext=options.extended||{},kind=records[0].kind;
  var same=records.every(r=>r.kind===kind);
  var sources=records.map(function(r){return {id:r.id,name:loc(r.name,lang),path:text(r.source),category:r.kind};});
  var findings=[];
  function reference(key,rec){return rec.map(function(r){return {id:r.id,name:loc(r.name,lang),field:t.fields[key]||key,source:text(r.source)};});}
  function push(id,template,details,key,subset){findings.push({id:id,title:t[id],text:fmt(t[template],details),evidence:reference(key,subset||records)});}
  function labeled(v){return records.map((r,i)=>loc(r.name,lang)+': '+readable(v[i],lang)).join(' | ');}
  function allKey(key){var values=records.map(r=>field(r,key,fs,ext));return values.every(meaningful)?values:null;}
  var countries=records.map(r=>loc(r.country,lang)), cCodes=records.map(r=>loc(r.country,'en'));
  if(cCountriesOk()){
   var sameCountry=cCodes.every(x=>norm(x)===norm(cCodes[0]));
   push('countries',sameCountry?'countriesSame':'countriesDifferent',sameCountry?{country:countries[0]}:{values:labeled(countries)},'country');
  }
  function cCountriesOk(){return cCodes.every(meaningful);}
  if(same&&kind==='company'){
   var raw=records.map(r=>(Array.isArray(r.categories)?r.categories:[]).map(x=>text(x)).filter(Boolean));
   if(raw.every(a=>a.length)){
    var intersection=raw.reduce((a,b)=>a.filter(x=>b.includes(x)),raw[0].slice());
    if(intersection.length){
     var catLabels=options.categoryLabels||{};
     push('sharedSectors','sectorShared',{values:intersection.map(x=>text(catLabels[x])||x).join('، ')},'categories');
    }
    var sig=raw.map(a=>[...a].sort().join('|'));
    if(new Set(sig).size>1){
     var labels=raw.map(a=>a.map(x=>text((options.categoryLabels||{})[x])||x).join('، '));
     push('differentSectors','sectorDifferent',{values:labeled(labels)},'categories');
    }
   }
   var products=records.map(r=>Array.isArray(r.products)?r.products.map(text).filter(Boolean):[]);
   if(products.every(a=>a.length)&&new Set(products.map(a=>[...a].sort().join('|'))).size>1)
    push('products','productsDifferent',{values:labeled(products.map(a=>a.slice(0,3).join('، ')+(a.length>3?' …':'')))},'products');
   var years=allKey('founded');
   if(years&&years.every(x=>year(x)!==null)&&new Set(years.map(year)).size>1)
    push('first','foundedDifferent',{values:labeled(years)},'founded');
  }
  if(same&&kind==='site'){
   var props=[['siteStatus','siteStatuses','status'],['siteVehicles','siteVehiclesText','vehicles'],['siteOrbits','siteOrbitsText','target_orbits'],['siteFirst','siteFirstText','first']];
   props.forEach(function(row){var values=allKey(row[2]);if(!values)return;
    if(row[2]==='first'&&!values.every(x=>year(x)!==null))return;
    var valuesAsText=values.map(v=>readable(v,'en'));
    if(new Set(valuesAsText.map(norm)).size<=1)return;
    var printable=values.map(v=>{var s=readable(v,lang);return s.length>115?s.slice(0,112)+'…':s;});
    push(row[0],row[1],{values:labeled(printable)},row[2]);
   });
  }
  if(same&&kind==='recovery'){
   var fields=[['recoveryType','recoveryTypesText','recovery_type'],['recoveryMethod','recoveryMethodsText','method'],['recoveryEvents','recoveryEventsText','recorded_event_count']];
   fields.forEach(function(row){var values=allKey(row[2]);if(!values)return;
    if(row[2]==='recorded_event_count'&&!values.every(v=>Number.isInteger(Number(v))&&Number(v)>=0))return;
    if(new Set(values.map(v=>norm(readable(v,'en')))).size<=1)return;
    push(row[0],row[1],{values:labeled(values.map(v=>readable(v,lang).slice(0,105)))},row[2]);
   });
  }
  var watched=same?(kind==='company'?['categories','products','founded']:kind==='site'?['status','vehicles','target_orbits','first']:['recovery_type','method','recorded_event_count']):['country'];
  var unavailable=watched.filter(function(key){return records.some(function(r){var v=key==='categories'?r.categories:key==='products'?r.products:key==='country'?r.country:field(r,key,fs,ext);return !meaningful(v);});});
  return {eligible:true,insights:findings.slice(0,5),insufficient:findings.length===0,
   message:t.noEvidence,scope:t[same?'sameScope':'mixedScope'],
   limitations:[t.caveat].concat(unavailable.length?[fmt(t.missing,{values:unavailable.map(k=>t.fields[k]||k).join('، ')})]:[]),
   sources:sources};
 }
 return Object.freeze({analyze:analyze,labels:DICT});
});
