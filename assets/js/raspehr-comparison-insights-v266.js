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
  /* v67: profile-backed analysis (age, scale, track record, group links, value chain, capabilities, evidence depth) */
  var PF=(options.pfacts&&options.pfacts.by_id)||null;
  if(PF&&same&&kind==='company'){
   var Lx=function(fa,en,ar){return lang==='fa'?fa:lang==='ar'?ar:en;};
   var N=function(n){return lang==='fa'?String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d];}):String(n);};
   var nm=function(r){return loc(r.name,lang);};
   var F=records.map(function(r){var key=(r.dossier&&r.dossier.record_id)||r.id;return PF[key]||PF[r.id]||null;});
   var add=function(id,title,txt,key,subset){findings.push({id:id,title:title,text:txt,evidence:(subset||records).map(function(r){return {id:r.id,name:nm(r),field:key,source:'data/comparison_profile_facts_v1.json'};})});};
   // group relationship between the compared actors (most decisive fact, so first)
   records.forEach(function(r,i){var f=F[i];if(!f||!f.parent)return;records.forEach(function(q,j){var k=(q.dossier&&q.dossier.record_id)||q.id;if(i!==j&&f.parent===k)add('pfGroup',Lx('رابطهٔ مالکیتی','Ownership link','علاقة الملكية'),Lx(nm(r)+' زیرمجموعهٔ '+nm(q)+' است؛ پس این دو رقیب مستقل نیستند و نتیجه‌ها باید در سطح گروه خوانده شوند.',nm(r)+' is a subsidiary of '+nm(q)+'; they are not independent competitors, so read the results at group level.',nm(r)+' تابعة لـ'+nm(q)+'؛ فليستا متنافستين مستقلتين.'),Lx('گروه','Group','المجموعة'),[r,q]);});});
   // age
   var yrs=records.map(function(r,i){var y=F[i]&&F[i].founded;if(!y){var v=field(r,'founded',fs,ext);y=year(v);}return y||null;});
   if(yrs.filter(Boolean).length>=2){var idx=yrs.map(function(y,i){return [y,i];}).filter(function(x){return x[0];}).sort(function(a,b){return a[0]-b[0];});var o=idx[0],y=idx[idx.length-1];
    if(y[0]>o[0])add('pfAge',Lx('سابقه','Track length','الأقدمية'),Lx(nm(records[o[1]])+' با تأسیس در '+N(o[0])+' باسابقه‌ترین است و '+nm(records[y[1]])+' ('+N(y[0])+') جوان‌ترین؛ فاصله '+N(y[0]-o[0])+' سال.',nm(records[o[1]])+' (founded '+o[0]+') is the oldest and '+nm(records[y[1]])+' ('+y[0]+') the youngest — a '+(y[0]-o[0])+'-year gap.',nm(records[o[1]])+' (تأسست '+o[0]+') الأقدم و'+nm(records[y[1]])+' ('+y[0]+') الأحدث؛ بفارق '+(y[0]-o[0])+' سنة.'),Lx('سال تأسیس','Founded','التأسيس'));}
   // scale
   var em=records.map(function(r,i){return F[i]&&F[i].emp?{i:i,v:F[i].emp,a:F[i].emp_approx,y:F[i].emp_asof}:null;}).filter(Boolean).sort(function(a,b){return b.v-a.v;});
   if(em.length>=2){var big=em[0],sm=em[em.length-1],ratio=big.v/sm.v;
    var lst=em.map(function(e){return nm(records[e.i])+': '+(e.a?'≈':'')+N(e.v.toLocaleString('en-US'))+(e.y?' ('+N(e.y)+')':'');}).join(' | ');
    add('pfScale',Lx('اندازهٔ سازمان','Organisation size','حجم المؤسسة'),Lx('نیروی انسانی '+nm(records[big.i])+' '+(ratio>=1.5?'حدود '+N(ratio>=10?Math.round(ratio):ratio.toFixed(1))+' برابر ':'هم‌اندازهٔ تقریبی ')+nm(records[sm.i])+' است. '+lst,nm(records[big.i])+(ratio>=1.5?' has about '+(ratio>=10?Math.round(ratio):ratio.toFixed(1))+'× the workforce of ':' is roughly the same size as ')+nm(records[sm.i])+'. '+lst,'قوة عمل '+nm(records[big.i])+(ratio>=1.5?' نحو '+(ratio>=10?Math.round(ratio):ratio.toFixed(1))+' أضعاف ':' تقارب ')+nm(records[sm.i])+'. '+lst)+(em.some(function(e){return e.a;})?Lx(' (برخی اعداد تقریبی‌اند)',' (some figures approximate)',' (بعض الأرقام تقريبية)'):'')+(em.length<records.length?Lx('؛ برای بقیه عدد کارکنان ثبت نشده.','; no headcount recorded for the rest.','؛ لا يوجد رقم للبقية.'):''),Lx('کارکنان','Employees','الموظفون'),em.map(function(e){return records[e.i];}));}
   // launch track record
   var ln=records.map(function(r,i){return F[i]&&F[i].launches!=null?{i:i,v:F[i].launches,p:F[i].stats_status==='partial',d:F[i].stats_asof,r:F[i].reuse,o:F[i].veh_op}:null;}).filter(Boolean).sort(function(a,b){return b.v-a.v;});
   if(ln.length>=2){var a0=ln[0],a1=ln[ln.length-1];
    add('pfLaunch',Lx('کارنامهٔ پرتاب','Launch record','سجل الإطلاق'),ln.map(function(e){return nm(records[e.i])+': '+N(e.v)+Lx(' پرتاب',' launches',' إطلاق')+(e.d?' ('+Lx('تا ','to ','حتى ')+N(e.d)+')':'');}).join(' | ')+'. '+(a1.v>0?(function(q){var qs=q>=10?String(Math.round(q)):q.toFixed(1).replace(/\.0$/,'');return Lx(nm(records[a0.i])+' حدود '+N(qs)+' برابر '+nm(records[a1.i])+' پرتاب انجام داده است.',nm(records[a0.i])+' has flown about '+qs+'× as many launches as '+nm(records[a1.i])+'.',nm(records[a0.i])+' نفّذت نحو '+qs+' أضعاف إطلاقات '+nm(records[a1.i])+'.');})(a0.v/a1.v):Lx(nm(records[a1.i])+' هنوز پرتاب ثبت‌شده ندارد.',nm(records[a1.i])+' has no recorded launch yet.',nm(records[a1.i])+' ليس لديها إطلاق مسجل بعد.'))+(ln.some(function(e){return e.p;})?Lx(' آمار بخشی از منابع، تقریبی است.',' Some totals are partial/approximate.',' بعض الإجماليات تقريبية.'):''),Lx('آمار پرتاب','Launch stats','إحصاءات الإطلاق'),ln.map(function(e){return records[e.i];}));
    var ru=ln.filter(function(e){return e.r;}),nr=ln.filter(function(e){return !e.r;});
    if(ru.length&&nr.length)add('pfReuse',Lx('بازمصرف‌پذیری','Reusability','إعادة الاستخدام'),Lx('پرتابگر بازمصرف‌پذیر عملیاتی/ثبت‌شده: '+ru.map(function(e){return nm(records[e.i]);}).join('، ')+'؛ بدون آن: '+nr.map(function(e){return nm(records[e.i]);}).join('، ')+'. این مزیت مستقیم در هزینه و آهنگ پرتاب است.','Reusable launcher on record: '+ru.map(function(e){return nm(records[e.i]);}).join(', ')+'; none: '+nr.map(function(e){return nm(records[e.i]);}).join(', ')+'. This bears directly on cost and cadence.','مُطلق قابل لإعادة الاستخدام: '+ru.map(function(e){return nm(records[e.i]);}).join('، ')+'؛ بدون: '+nr.map(function(e){return nm(records[e.i]);}).join('، ')+'.'),Lx('ناوگان','Fleet','الأسطول'));}
   // value chain: competitors or complementary?
   var ch=records.map(function(r,i){return F[i]&&F[i].chain&&F[i].chain.length?F[i].chain:null;});
   if(ch.filter(Boolean).length>=2&&ch.every(Boolean)){
    var CN={design:['طراحی','design','التصميم'],component:['قطعه','components','المكونات'],subsystem:['زیرسامانه','subsystems','الأنظمة الفرعية'],integration:['یکپارچه‌سازی ماهواره','satellite integration','التكامل'],launch:['پرتاب','launch','الإطلاق'],ground:['زمینی','ground','الأرضي'],ops:['عملیات','operations','التشغيل']},ci=lang==='fa'?0:lang==='en'?1:2,cn=function(x){return (CN[x]||[x,x,x])[ci];};
    var common=ch.reduce(function(a,b){return a.filter(function(x){return b.indexOf(x)>-1;});},ch[0].slice());
    var only=records.map(function(r,i){var u=ch[i].filter(function(x){return common.indexOf(x)<0;});return u.length?nm(r)+': '+u.map(cn).join('، '):'';}).filter(Boolean);
    var inGroup=findings.some(function(x){return x.id==='pfGroup';});var verdict=inGroup?Lx('چون در یک گروه‌اند، این هم‌پوشانی بیشتر تقسیم کار درون گروه است تا رقابت.','As they belong to one group, this overlap reflects division of work rather than competition.','لأنهما في مجموعة واحدة، فالتداخل تقسيم عمل لا منافسة.'):common.length>=2?Lx('هم‌پوشانی زیاد؛ رقیب مستقیم در این حلقه‌ها.','High overlap: direct competitors in these links.','تداخل كبير: منافسون مباشرون.'):common.length===1?Lx('هم‌پوشانی محدود؛ رقابت جزئی.','Limited overlap: partial competition.','تداخل محدود.'):Lx('بدون هم‌پوشانی؛ بیشتر مکمل یکدیگر در زنجیرهٔ تأمین‌اند.','No overlap: mostly complementary in the supply chain.','بلا تداخل: متكاملون في سلسلة التوريد.');
    add('pfChain',Lx('جایگاه در زنجیرهٔ ارزش','Value-chain position','الموقع في سلسلة القيمة'),(common.length?Lx('حلقه‌های مشترک: ','Shared links: ','الحلقات المشتركة: ')+common.map(cn).join(Lx('، ',', ','، '))+'. ':'')+(only.length?Lx('اختصاصی — ','Exclusive — ','حصري — ')+only.join(' | ')+'. ':'')+verdict,Lx('زنجیرهٔ ارزش','Value chain','سلسلة القيمة'));}
   // agency capabilities
   var cp=records.map(function(r,i){return F[i]&&F[i].src==='agency'?(F[i].cap||[]):null;});
   if(cp.filter(Boolean).length>=2&&cp.every(Boolean)){var CL={independent_launch:Lx('پرتاب مستقل','independent launch','إطلاق مستقل'),satellite_operation:Lx('بهره‌برداری ماهواره','satellite operation','تشغيل الأقمار'),crewed:Lx('پرواز سرنشین‌دار','crewed flight','رحلات مأهولة')};
    var diff=Object.keys(CL).filter(function(k){var h=cp.map(function(c){return c.indexOf(k)>-1;});return h.some(Boolean)&&!h.every(Boolean);});
    if(diff.length)add('pfCap',Lx('توانمندی‌های کلیدی','Key capabilities','القدرات الرئيسية'),diff.map(function(k){return CL[k]+': '+records.filter(function(r,i){return cp[i].indexOf(k)>-1;}).map(nm).join('، ');}).join(' | ')+Lx('. این‌ها شکاف اصلی توانمندی بین این سازمان‌هاست.','. These are the main capability gaps between them.','. هذه أهم الفجوات.'),Lx('توانمندی','Capability','القدرة'));}
   // evidence depth
   var sv=records.map(function(r,i){return F[i]&&F[i].nsrc?nm(r)+': '+N(F[i].nsrc)+Lx(' منبع',' sources',' مصادر')+(F[i].verified?' · '+Lx('بازبینی ','checked ','مراجعة ')+N(F[i].verified):''):'';}).filter(Boolean);
   if(sv.length>=2)add('pfEvidence',Lx('عمق شواهد','Evidence depth','عمق الأدلة'),sv.join(' | ')+Lx('. مقایسه برای موردی که منبع کمتری دارد با احتیاط خوانده شود.','. Read conclusions for the less-sourced item with caution.','. تُقرأ النتائج للعنصر الأقل مصادر بحذر.'),Lx('منابع','Sources','المصادر'));
   // put profile-backed findings first (they are more specific), keep generic ones after
   var pf=findings.filter(function(x){return /^pf/.test(x.id);}),hasAge=pf.some(function(x){return x.id==='pfAge';}),gen=findings.filter(function(x){return !/^pf/.test(x.id)&&!(hasAge&&x.id==='first');});findings.length=0;Array.prototype.push.apply(findings,pf.concat(gen));
  }
  var watched=same?(kind==='company'?['categories','products','founded']:kind==='site'?['status','vehicles','target_orbits','first']:['recovery_type','method','recorded_event_count']):['country'];
  var unavailable=watched.filter(function(key){return records.some(function(r){var v=key==='categories'?r.categories:key==='products'?r.products:key==='country'?r.country:field(r,key,fs,ext);return !meaningful(v);});});
  return {eligible:true,insights:findings.slice(0,9),insufficient:findings.length===0,
   message:t.noEvidence,scope:t[same?'sameScope':'mixedScope'],
   limitations:[t.caveat].concat(unavailable.length?[fmt(t.missing,{values:unavailable.map(k=>t.fields[k]||k).join('، ')})]:[]),
   sources:sources};
 }
 return Object.freeze({analyze:analyze,labels:DICT});
});
