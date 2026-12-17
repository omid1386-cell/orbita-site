/* KEYBAN V2.5.2 / Priority 5 Stage C: A+B: catalog-grounded, 2–4-item comparison.
 * Uses canonical Industrial Search IDs and read-only optional enrichments.
 * Values absent from records remain absent, never converted to zero.
 */
(function (global) {
'use strict';
if (global.RASPEHR_PROFILE_EMBEDDED) return;
const d=global.document, byId=id=>d.getElementById(id);
const trigger=byId('rsc-open'), dialog=byId('rsc-dialog');
if (!trigger||!dialog) return;
const L={
 fa:{pickerCollapse:'بستن فهرست انتخاب',pickerExpand:'بازکردن فهرست انتخاب',recordCoverage:'پوشش فیلدهای ثبت‌شده',fieldsAvailable:'فیلد دارای مقدار از',onlyDifferences:'نمایش فقط ردیف‌های متفاوت',missingFields:'فیلدهای فاقد مقدار',coverageCaveat:'پوشش فیلدها امتیاز کیفیت، صحت یا عملکرد نیست؛ مقدار ثبت‌نشده صفر محسوب نمی‌شود.',pickerMore:'نمایش موارد بیشتر',pickerCount:'مورد از',extendedError:'اطلاعات تخصصی مرحله B در دسترس نیست؛ مقایسه اصلی همچنان کار می‌کند.',org_type:'نوع سازمان (ثبت‌شده)',flagship_product:'محصول شاخص ثبت‌شده',altitude:'ارتفاع ثبت‌شده',azimuth:'آزیموت ثبت‌شده',recovery_type:'نوع عملیات بازیابی',history_coverage:'پوشش سوابق ثبت‌شده',title:'مقایسه شرکت‌ها و پایگاه‌ها',intro:'۲ تا ۴ مورد را از بانک فعلی کی‌بان انتخاب کنید.',search:'افزودن مورد',searchPH:'جست‌وجوی نام شرکت، پایگاه یا محل بازیابی…',type:'نوع',all:'همه انواع',company:'شرکت یا سازمان',site:'پایگاه پرتاب',recovery:'فرود و بازیابی',selected:'موارد انتخاب‌شده',add:'افزودن',remove:'حذف از مقایسه',compare:'مقایسه انتخاب‌ها',clear:'پاک‌کردن',close:'بستن',results:'گزینه‌های قابل انتخاب',empty:'موردی پیدا نشد.',more:'برای نمایش نتایج دقیق‌تر جست‌وجو کنید.',loading:'در حال خواندن بانک موجود…',error:'بارگذاری بانک اصلی انجام نشد.',retry:'تلاش دوباره',needTwo:'حداقل دو مورد انتخاب کنید.',maxFour:'حداکثر چهار مورد قابل مقایسه است.',duplicate:'این مورد قبلاً انتخاب شده است.',open:'باز کردن شناسنامه اصلی',mixed:'گروه‌های متفاوت انتخاب شده‌اند؛ فقط فیلدهای مشترک قابل مقایسه هستند. مشخصات فنی غیرهم‌سنخ کنار هم قرار نمی‌گیرند.',same:'فیلدهای تخصصی گروه انتخاب‌شده از شناسنامه‌های موجود گرفته شده‌اند.',note:'اطلاعات بر اساس کاتالوگ فعلی کی‌بان است، نه تأیید مستقل؛ نبود داده به معنی صفر یا عملکرد ضعیف‌تر نیست.',source:'منشأ داخلی',missing:'ثبت نشده',kind:'نوع رکورد',country:'کشور',city:'شهر / مکان',sectors:'حوزه‌های فعالیت',products:'محصولات یا سامانه‌های درج‌شده',description:'خلاصه شناسنامه',founded:'سال تأسیس',operator:'بهره‌بردار ثبت‌شده',status:'وضعیت ثبت‌شده',first:'نخستین سال ثبت‌شده',pads:'سکوهای درج‌شده',target_orbits:'مدارهای هدف ثبت‌شده',vehicles:'پرتابگرهای ثبت‌شده',method:'روش بازیابی',recorded_event_count:'تعداد رویدادهای فهرست‌شده (ناقص)',coordinate_point:'نقطه نمایشی',coordinates_precision:'دقت مختصات',coordinate_note:'توضیح محدودیت مختصات',website:'وب‌سایت درج‌شده',coordinate_source:'منبع ثبت‌شده مختصات',openLink:'مشاهده پیوند ثبت‌شده',coverage:'مشخصات فنی مقایسه‌ای',noTech:'در بانک فعلی اطلاعات تخصصی هم‌سنخ برای این انتخاب موجود نیست.',facetError:'جزئیات فنی تکمیلی در دسترس نیست؛ مقایسه فیلدهای مشترک همچنان ممکن است.',choose:'برای دیدن جدول، دست‌کم دو مورد اضافه کنید.'},
 en:{pickerCollapse:'Collapse choices',pickerExpand:'Expand choices',recordCoverage:'Recorded field coverage',fieldsAvailable:'fields with values of',onlyDifferences:'Show only differing rows',missingFields:'Fields without a recorded value',coverageCaveat:'Field coverage is not a quality, accuracy or performance score. Missing is not zero.',pickerMore:'Show more entries',pickerCount:'entries of',extendedError:'Stage B technical fields unavailable; basic comparison still works.',org_type:'Recorded organization type',flagship_product:'Listed flagship product',altitude:'Recorded altitude',azimuth:'Recorded azimuth',recovery_type:'Recorded recovery type',history_coverage:'Recorded history coverage',title:'Compare companies and sites',intro:'Choose 2–4 records from current KEYBAN catalogs.',search:'Add an entry',searchPH:'Search companies, launch sites, recovery locations…',type:'Record type',all:'All types',company:'Company / organization',site:'Launch site',recovery:'Landing & recovery',selected:'Selected records',add:'Add',remove:'Remove from comparison',compare:'Compare selected',clear:'Clear',close:'Close',results:'Available records',empty:'No matching records.',more:'Search to narrow down available records.',loading:'Loading existing records…',error:'Could not load primary catalog.',retry:'Retry',needTwo:'Select at least two items.',maxFour:'You can compare at most four entries.',duplicate:'Already selected.',open:'Open original dossier',mixed:'Different record types: only shared fields are shown. Incomparable technical specifications are not aligned.',same:'Type-specific fields come from existing catalog dossiers.',note:'Catalog values are not independently reverified. Missing does not mean zero or lower performance.',source:'Internal data source',missing:'Not recorded',kind:'Record type',country:'Country',city:'City / location',sectors:'Activity areas',products:'Listed products / systems',description:'Dossier summary',founded:'Founded (recorded)',operator:'Recorded operator',status:'Recorded status',first:'First recorded year',pads:'Listed pads',target_orbits:'Listed target orbits',vehicles:'Listed launch vehicles',method:'Recovery method',recorded_event_count:'Listed events (partial)',coordinate_point:'Map reference point',coordinates_precision:'Coordinate precision',coordinate_note:'Coordinate caveat',website:'Listed website',coordinate_source:'Listed coordinate source',openLink:'Open listed link',coverage:'Comparable technical details',noTech:'No comparable type-specific fields were recorded for this selection.',facetError:'Optional technical details unavailable; basic comparison remains accessible.',choose:'Add at least two records to compare.'},
 ar:{pickerCollapse:'طيّ قائمة الاختيار',pickerExpand:'فتح قائمة الاختيار',recordCoverage:'تغطية الحقول المسجلة',fieldsAvailable:'حقول لها قيمة من',onlyDifferences:'عرض الصفوف المختلفة فقط',missingFields:'حقول بلا قيمة مسجلة',coverageCaveat:'تغطية الحقول ليست درجة للجودة أو الدقة أو الأداء؛ الغياب ليس صفراً.',pickerMore:'عرض سجلات أخرى',pickerCount:'سجلات من',extendedError:'الحقول التقنية الإضافية غير متاحة؛ المقارنة الأساسية تعمل.',org_type:'نوع المؤسسة المسجل',flagship_product:'المنتج الرئيسي المسجل',altitude:'الارتفاع المسجل',azimuth:'السمت المسجل',recovery_type:'نوع الاستعادة المسجل',history_coverage:'تغطية السجل التاريخي',title:'مقارنة الشركات ومواقع الإطلاق',intro:'اختر من سجلين إلى أربعة سجلات موجودة في کی‌بان.',search:'إضافة سجل',searchPH:'ابحث عن شركة أو موقع إطلاق أو هبوط…',type:'النوع',all:'جميع الأنواع',company:'شركة / مؤسسة',site:'موقع إطلاق',recovery:'موقع هبوط واستعادة',selected:'السجلات المحددة',add:'إضافة',remove:'إزالة من المقارنة',compare:'مقارنة المحدد',clear:'مسح',close:'إغلاق',results:'السجلات المتاحة',empty:'لا توجد نتائج.',more:'ابحث لتضييق نطاق النتائج.',loading:'تحميل السجلات…',error:'تعذر تحميل الفهرس الرئيسي.',retry:'إعادة المحاولة',needTwo:'اختر سجلين على الأقل.',maxFour:'الحد الأقصى أربعة سجلات.',duplicate:'السجل محدد مسبقاً.',open:'فتح الملف الأصلي',mixed:'أنواع مختلفة: تتم مقارنة الحقول المشتركة فقط، ولا تخلط المواصفات التقنية غير المتجانسة.',same:'الحقول التقنية مأخوذة من السجلات الحالية.',note:'البيانات مأخوذة من الفهرس ولم تُراجع بشكل مستقل؛ الغياب لا يعني الصفر.',source:'مصدر داخلي',missing:'غير مسجل',kind:'نوع السجل',country:'البلد',city:'المدينة / الموقع',sectors:'مجالات النشاط',products:'المنتجات أو الأنظمة المسجلة',description:'ملخص السجل',founded:'سنة التأسيس المسجلة',operator:'المشغّل المسجل',status:'الحالة المسجلة',first:'السنة الأولى المسجلة',pads:'المنصات المسجلة',target_orbits:'المدارات المستهدفة',vehicles:'مركبات الإطلاق المسجلة',method:'طريقة الاستعادة',recorded_event_count:'الأحداث المدرجة (جزئية)',coordinate_point:'نقطة الخريطة المرجعية',coordinates_precision:'دقة الإحداثيات',coordinate_note:'ملاحظة دقة الإحداثيات',website:'الموقع الإلكتروني المسجل',coordinate_source:'مصدر الإحداثيات المسجل',openLink:'فتح الرابط المسجل',coverage:'التفاصيل التقنية القابلة للمقارنة',noTech:'لا توجد حقول تقنية قابلة للمقارنة لهذا الاختيار.',facetError:'الحقول التقنية الإضافية غير متاحة، لكن المقارنة الأساسية تعمل.',choose:'أضف سجلين على الأقل للمقارنة.'}
};
const LANG=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const t=key=>L[LANG()][key]||L.en[key]||key;
const local=(obj)=>typeof obj==='object'&&obj!==null&&!Array.isArray(obj)?(obj[LANG()]||obj.en||obj.fa||obj.ar||''):obj;
const val=x=>x===undefined||x===null||x===''||Array.isArray(x)&&!x.length?'':String(x);
const el=(tag,cls,text)=>{const node=d.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه').replace(/[أإٱآ]/g,'ا').replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)>=0?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\u200c\u200d\u200e\u200f_\-\/.,;:()\[\]{}]+/g,' ').replace(/\s+/g,' ').trim();
const state={index:null,facets:null,extended:null,loading:null,query:'',kind:'all',selected:[],lastFocus:null,error:false,facetError:false,extendedError:false,open:false,optionLimit:40,onlyDifferences:false,openEpoch:0,dossierNavigation:false,pickerCollapsed:false};
const names={fa:{launch:'پرتاب',propulsion:'پیشرانش',agency:'سازمان فضایی',satmaker:'ماهواره‌سازی',components:'قطعات و زیرسامانه‌ها',payloads:'محموله‌ها',ground_services:'خدمات زمینی',inspace_services:'خدمات مداری',university_space:'دانشگاه و پژوهش',ground_station:'ایستگاه زمینی',mission_control:'کنترل مأموریت',test_facility:'تأسیسات آزمون',site:'پایگاه پرتاب',recovery:'فرود و بازیابی'},en:{launch:'Launch',propulsion:'Propulsion',agency:'Space agency',satmaker:'Satellite manufacturing',components:'Components',payloads:'Payloads',ground_services:'Ground services',inspace_services:'In-space services',university_space:'University / research',ground_station:'Ground station',mission_control:'Mission control',test_facility:'Test facility',site:'Launch site',recovery:'Recovery'},ar:{launch:'إطلاق',propulsion:'دفع',agency:'وكالة فضاء',satmaker:'تصنيع الأقمار',components:'مكونات',payloads:'حمولات',ground_services:'خدمات أرضية',inspace_services:'خدمات مدارية',university_space:'جامعات وبحوث',ground_station:'محطة أرضية',mission_control:'مراقبة المهمات',test_facility:'منشأة اختبار',site:'موقع إطلاق',recovery:'استعادة'}};
const byRecord=id=>state.index?.records.find(r=>r.id===id);
const field=(id,key)=>state.extended?.by_record[id]?.fields?.[key]??state.facets?.by_record[id]?.fields?.[key];
const display=(x)=>Array.isArray(x)?x.join(' · '):val(local(x));
const isValidHttps=s=>typeof s==='string'&&/^https:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(s);
const setNotice=(text)=>{const n=byId('rsc-notice');n.textContent=text;n.hidden=!text;};
function updatePicker(){
 const b=byId('rsc-picker-toggle');if(!b)return;
 dialog.classList.toggle('rsc-picker-collapsed',state.pickerCollapsed);
 b.setAttribute('aria-expanded',String(!state.pickerCollapsed));
 b.textContent=t(state.pickerCollapsed?'pickerExpand':'pickerCollapse');
}

const kindText=k=>t(k);
async function load(){
 if(state.index)return;
 if(state.loading)return state.loading;
 state.error=false;
 state.loading=(async()=>{
  const res=await global.fetch('data/industrial_search_v1.json?v=20261211-p5a-v250',{cache:'no-store'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const payload=await res.json();
  if(payload.schema_version!==1||payload.records?.length!==463||payload.counts?.total_unique!==463||new Set(payload.records.map(r=>r.id)).size!==463)throw Error('invalid canonical index');
  for(const r of payload.records)if(!r.id||!r.name?.en||!['company','site','recovery'].includes(r.kind)||!r.dossier?.record_id||!Array.isArray(r.categories)||!Array.isArray(r.products))throw Error('invalid catalog record');
  state.index=payload;
  try{
   const extra=await global.fetch('data/comparison_facets_v250.json?v=20261211-p5a-v250',{cache:'no-store'});
   if(!extra.ok)throw Error('HTTP '+extra.status);
   const f=await extra.json();
   if(f.schema_version!==1||f.derived_from!=='data/industrial_search_v1.json'||f.counts?.total!==payload.records.length||Object.keys(f.by_record||{}).length!==payload.records.length)throw Error('invalid facets');
   for(const r of payload.records)if(!f.by_record[r.id]||f.by_record[r.id].kind!==r.kind||f.by_record[r.id].source!==r.source)throw Error('facets stale');
   state.facets=f;
   // The optional second facet must correspond to the exact same canonical source snapshot.
   try {
    const response=await global.fetch('data/comparison_extended_v251.json?v=20261211-p5b-v251',{cache:'no-store'});
    if(!response.ok)throw Error('HTTP '+response.status);
    const ext=await response.json();
    if(ext.schema_version!==1||ext.derived_from!=='data/industrial_search_v1.json'||ext.canonical_index_sha256!==f.canonical_index_sha256||ext.counts?.total!==payload.records.length||Object.keys(ext.by_record||{}).length!==payload.records.length)throw Error('stale comparison extra');
    for(const [path,digest] of Object.entries(f.source_sha256||{}))if(ext.source_sha256?.[path]!==digest)throw Error('stale source digest');
    for(const r of payload.records)if(ext.by_record[r.id]?.kind!==r.kind||ext.by_record[r.id]?.source!==r.source)throw Error('mismatched extended identity');
    state.extended=ext;
   }catch(e){state.extended=null;state.extendedError=true;}

  }catch(e){state.facets=null;state.facetError=true;}
 })().catch(e=>{state.index=null;state.error=true;throw e;}).finally(()=>{state.loading=null;});
 return state.loading;
}
function language(){
 for(const [id,key] of Object.entries({'rsc-title':'title','rsc-intro':'intro','rsc-search-label':'search','rsc-kind-label':'type','rsc-selected-title':'selected','rsc-results-title':'results','rsc-compare':'compare','rsc-clear':'clear','rsc-close':'close','rsc-retry':'retry','rsc-disclaimer':'note'}))byId(id).textContent=t(key);
 byId('rsc-search').placeholder=t('searchPH');byId('rsc-close').setAttribute('aria-label',t('close'));
 const select=byId('rsc-kind');select.replaceChildren();for(const k of ['all','company','site','recovery']){const o=el('option','',t(k));o.value=k;select.append(o);}select.value=state.kind;
 updatePicker();
 if(state.index)render();
}
function options(){
 if(!state.index)return [];
 const terms=fold(state.query).split(' ').filter(Boolean);
 const matches=state.index.records.filter(r=>{
  if(state.kind!=='all'&&r.kind!==state.kind)return false;
  const hay=fold([r.id,...Object.values(r.name||{}),...Object.values(r.country||{}),...Object.values(r.city||{}),...(r.products||[])].join(' '));
  return terms.every(term=>hay.includes(term));
 });
 matches.sort((a,b)=>display(a.name).localeCompare(display(b.name),LANG())||a.id.localeCompare(b.id));
 return matches;
}
function renderOptions(){
 const box=byId('rsc-options');
 const previousScroll=box.scrollTop,previousLeft=box.scrollLeft;
 box.replaceChildren();
 if(!state.index)return;
 const matches=options();const rows=matches.slice(0,state.optionLimit);
 if(!rows.length)box.append(el('p','rsc-muted',t('empty')));
 for(const r of rows){
  const button=el('button','rsc-option');button.type='button';button.dataset.recordId=r.id;button.disabled=state.selected.includes(r.id)||state.selected.length>=4;
  button.append(el('strong','',display(r.name)));
  button.append(el('small','',kindText(r.kind)+' · '+(display(r.country)||t('missing'))));
  button.addEventListener('click',()=>add(r.id));box.append(button);
 }
 const line=el('small','rsc-muted',rows.length.toLocaleString(LANG())+' '+t('pickerCount')+' '+matches.length.toLocaleString(LANG()));box.append(line);
 if(rows.length<matches.length){const more=el('button','rsc-action rsc-more',t('pickerMore')+' ('+Math.min(rows.length+40,matches.length).toLocaleString(LANG())+' / '+matches.length.toLocaleString(LANG())+')');more.type='button';more.addEventListener('click',()=>{state.optionLimit+=40;renderOptions();const next=box.querySelector('.rsc-more');(next||box.querySelector('.rsc-option:last-of-type'))?.focus({preventScroll:true});});box.append(more);}
 box.scrollTop=previousScroll;box.scrollLeft=previousLeft;
}
function add(id){
 if(state.selected.includes(id)){setNotice(t('duplicate'));return false;}
 if(state.selected.length>=4){setNotice(t('maxFour'));return false;}
 if(!byRecord(id))return false;
 const focusWasPicker=!!d.activeElement?.closest?.('#rsc-options');
 state.selected.push(id);setNotice('');render();
 if(focusWasPicker)byId('rsc-search').focus({preventScroll:true});
 return true;
}
function remove(id){
 const focusWasChip=!!d.activeElement?.closest?.('#rsc-selected');
 state.selected=state.selected.filter(x=>x!==id);setNotice('');render();
 if(focusWasChip)(byId('rsc-selected').querySelector('button')||byId('rsc-search')).focus({preventScroll:true});
}
function selection(){
 const box=byId('rsc-selected');box.replaceChildren();
 for(const id of state.selected){const r=byRecord(id);if(!r)continue;
  const chip=el('div','rsc-selected-chip');chip.append(el('span','',display(r.name)));
  const b=el('button','', '×');b.type='button';b.setAttribute('aria-label',t('remove')+': '+display(r.name));b.addEventListener('click',()=>remove(id));chip.append(b);box.append(chip);
 }
 byId('rsc-compare').disabled=state.selected.length<2;
 byId('rsc-selection-count').textContent=state.selected.length+' / 4';
}
const common=['kind','country','city','sectors','products','description'];
const groups={company:['org_type','founded','flagship_product','website'],site:['operator','status','first','pads','vehicles','target_orbits','altitude','azimuth','coordinate_point','coordinates_precision','coordinate_note','coordinate_source'],recovery:['operator','status','recovery_type','method','history_coverage','recorded_event_count','coordinate_point','coordinates_precision','coordinate_note','coordinate_source']};
function valueFor(r,key){
 if(key==='kind')return kindText(r.kind);
 if(key==='country'||key==='city'||key==='description')return display(r[key]);
 if(key==='sectors')return r.categories.map(k=>names[LANG()]?.[k]||k).join(' · ');
 if(key==='products')return r.products.join(' · ');
 if(key==='website'||key==='coordinate_source')return state.facets?.by_record[r.id]?.links?.[key]||'';
 if(key==='org_type'||key==='flagship_product')return display(field(r.id,key));
 if(key==='coordinate_note')return field(r.id,'coordinate_note_'+LANG())||field(r.id,'coordinate_note_en')||field(r.id,'coordinate_note_fa')||'';
 if(key==='coordinate_point'){
  const point=field(r.id,key);return Array.isArray(point)&&point.length===2?point[0].toFixed(4)+', '+point[1].toFixed(4):'';
 }
 return display(field(r.id,key));
}
function comparableKeys(records){
 const same=records.length>1&&records.every(r=>r.kind===records[0].kind);
 const keys=[...common];
 if(same&&state.facets)keys.push(...(groups[records[0].kind]||[]));
 return keys;
}
function coverageFor(r,keys){
 const available=keys.filter(k=>k!=='kind'&&Boolean(valueFor(r,k)));
 const scoped=keys.filter(k=>k!=='kind');
 const absent=scoped.filter(k=>!valueFor(r,k));
 return {available:available.length,total:scoped.length,missing:absent};
}
function renderTable(){
 const root=byId('rsc-table-container');root.replaceChildren();
 if(state.selected.length<2){root.append(el('p','rsc-muted',t('choose')));return;}
 const records=state.selected.map(byRecord);const same=records.every(r=>r.kind===records[0].kind);let keys=[...common];
 if(same&&state.facets)keys=keys.concat(groups[records[0].kind]||[]);
 if(!state.extended)keys=keys.filter(k=>!['org_type','flagship_product','altitude','azimuth','recovery_type','history_coverage'].includes(k));
 root.append(el('p','rsc-scope-note',t(same?'same':'mixed')));
 if(state.facetError)root.append(el('p','rsc-scope-note',t('facetError')));
 else if(state.extendedError)root.append(el('p','rsc-scope-note',t('extendedError')));
 const checkLabel=el('label','rsc-differences');const checkbox=el('input');checkbox.type='checkbox';checkbox.checked=state.onlyDifferences;
 checkbox.addEventListener('change',()=>{state.onlyDifferences=checkbox.checked;renderTable();root.querySelector('.rsc-differences input')?.focus({preventScroll:true});});
 checkLabel.append(checkbox,el('span','',t('onlyDifferences')));root.append(checkLabel);
 root.append(el('p','rsc-coverage-caveat',t('coverageCaveat')));
 const scroll=el('div','rsc-table-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label',t('title'));
 const table=el('table','rsc-matrix');
 const head=el('thead'),tr=el('tr');const corner=el('th','rsc-key',t('coverage'));corner.scope='col';tr.append(corner);
 for(const r of records){const th=el('th','',display(r.name));th.scope='col';
  const c=coverageFor(r,keys),coverage=el('div','rsc-coverage');
  coverage.append(el('strong','',t('recordCoverage')+': '+c.available+' / '+c.total));
  if(c.missing.length)coverage.append(el('small','',t('missingFields')+': '+c.missing.map(k=>t(k)).join('، ')));
  th.append(coverage);
  const b=el('button','rsc-dossier',t('open'));b.type='button';b.addEventListener('click',()=>{
   state.dossierNavigation=true;dialog.close();
   if(typeof global.openDetailById==='function')global.openDetailById(r.dossier.record_id,r.dossier.category);
  });th.append(b);tr.append(th);}
 head.append(tr);table.append(head);
 const body=el('tbody');
 for(const key of keys){
  if(state.onlyDifferences&&records.every(r=>fold(valueFor(r,key))===fold(valueFor(records[0],key))))continue;
  const row=el('tr');const label=el('th','rsc-key',t(key));label.scope='row';row.append(label);
  for(const r of records){const cell=el('td');const v=valueFor(r,key);
   if((key==='website'||key==='coordinate_source')&&isValidHttps(v)){
    const link=el('a','rsc-link',t('openLink'));link.href=v;link.target='_blank';link.rel='noopener noreferrer';link.title=v;cell.append(link);
   } else {cell.append(el('span',v?'':'rsc-missing',v||t('missing')));}
   row.append(cell);
  }
  body.append(row);
 }
 if(!body.children.length)root.append(el('p','rsc-muted',LANG()==='fa'?'برای فیلدهای انتخاب‌شده تفاوتی ثبت نشده است.':LANG()==='ar'?'لم تُسجّل اختلافات بين الحقول المحددة.':'No differences recorded for the selected fields.'));
 table.append(body);scroll.append(table);root.append(scroll);
 renderEvidenceAnalysis(root,records);
 const source=el('p','rsc-footnote',t('source')+': '+[...new Set(records.map(r=>r.source))].join('، '));root.append(source);
}

function renderEvidenceAnalysis(root,records){
 const engine=global.RASPEHR_COMPARISON_INSIGHTS;
 if(!engine||typeof engine.analyze!=='function')return; // core comparison remains usable
 const lang=LANG();
 const D={
  fa:{title:'تحلیل مقایسه‌ای',scope:'دامنه و محدودیت',evidence:'شواهد هر یافته',sources:'منشأ رکوردها',insufficient:'داده کافی برای تحلیل معتبر ثبت نشده است'},
  en:{title:'Comparative analysis',scope:'Scope and limits',evidence:'Evidence for this observation',sources:'Record provenance',insufficient:'Insufficient evidence for a grounded analysis'},
  ar:{title:'التحليل المقارن',scope:'النطاق والقيود',evidence:'أدلة كل ملاحظة',sources:'مصادر السجلات',insufficient:'البيانات غير كافية لتحليل موثق'}
 }[lang];
 const categoryLabels=names[lang]||names.en;
 const result=engine.analyze(records,{lang:lang,facets:state.facets,extended:state.extended,categoryLabels:categoryLabels});
 const section=el('section','rsc-insights');section.setAttribute('aria-label',D.title);
 const heading=el('h3','rsc-insights-title',D.title);section.append(heading);
 section.append(el('p','rsc-insights-scope',result.scope||D.scope));
 if(result.insufficient)section.append(el('p','rsc-insights-empty',result.message||D.insufficient));
 else {
   const findings=el('div','rsc-insights-list');
   result.insights.forEach(function(finding){
     const article=el('article','rsc-insight-card');
     article.append(el('h4','',finding.title),el('p','',finding.text));
     const disclosure=el('details','rsc-insight-evidence');
     disclosure.append(el('summary','',D.evidence));
     const evidence=el('ul','');
     (finding.evidence||[]).forEach(function(ref){
       const li=el('li','');li.append(el('strong','',ref.name+': '));
       li.append(el('span','',ref.field+' · '));
       li.append(el('code','',ref.source||'—'));
       evidence.append(li);
     });
     disclosure.append(evidence);article.append(disclosure);findings.append(article);
   });
   section.append(findings);
 }
 const note=el('div','rsc-insights-limit');note.append(el('strong','',D.scope+': '));
 (result.limitations||[]).forEach(function(item){note.append(el('p','',item));});section.append(note);
 const provenance=el('details','rsc-insights-sources');provenance.append(el('summary','',D.sources));
 const recordsList=el('ul','');(result.sources||[]).forEach(function(src){
   const li=el('li','');li.append(el('span','',src.name+': '),el('code','',src.path||'—'));recordsList.append(li);
 });provenance.append(recordsList);section.append(provenance);
 root.append(section);
}

function render(){renderOptions();selection();renderTable();}
async function open(){
 if(dialog.open){language();return;}
 const epoch=++state.openEpoch;
 state.lastFocus=d.activeElement;trigger.setAttribute('aria-expanded','true');dialog.showModal();state.open=true;language();
 byId('rsc-loading').hidden=false;byId('rsc-error').hidden=true;byId('rsc-retry').hidden=true;
 try{await load();if(epoch===state.openEpoch&&dialog.open)render();}
 catch(e){if(epoch===state.openEpoch&&dialog.open){byId('rsc-error').hidden=false;byId('rsc-error').textContent=t('error');byId('rsc-retry').hidden=false;}}
 finally{if(epoch===state.openEpoch&&dialog.open)byId('rsc-loading').hidden=true;}
}
function close(){if(dialog.open)dialog.close();}
trigger.addEventListener('click',open);byId('rsc-close').addEventListener('click',close);
dialog.addEventListener('close',()=>{
 state.open=false;state.openEpoch++;trigger.setAttribute('aria-expanded','false');
 const navigated=state.dossierNavigation;state.dossierNavigation=false;
 if(!navigated)state.lastFocus?.focus?.({preventScroll:true});
});
byId('rsc-picker-toggle')?.addEventListener('click',()=>{
 state.pickerCollapsed=!state.pickerCollapsed;updatePicker();
});
byId('rsc-search').addEventListener('input',e=>{state.query=e.target.value;state.optionLimit=40;renderOptions();});
byId('rsc-kind').addEventListener('change',e=>{state.kind=e.target.value;state.optionLimit=40;renderOptions();});
byId('rsc-clear').addEventListener('click',()=>{state.selected=[];setNotice('');render();});
byId('rsc-compare').addEventListener('click',()=>{if(state.selected.length<2){setNotice(t('needTwo'));return;}setNotice('');renderTable();byId('rsc-table-container').scrollIntoView({block:'nearest',behavior:'instant'});});
byId('rsc-retry').addEventListener('click',async()=>{
 byId('rsc-retry').hidden=true;byId('rsc-error').hidden=true;byId('rsc-loading').hidden=false;
 try{await load();render();}catch(e){byId('rsc-error').textContent=t('error');byId('rsc-error').hidden=false;byId('rsc-retry').hidden=false;}
 finally{byId('rsc-loading').hidden=true;}
});
const mo=new MutationObserver((mutations)=>{if(state.open&&mutations.some(m=>m.attributeName==='lang'))language();});mo.observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
async function openWithRecord(id){
 // Search must first close its own modal; keep the same canonical ID, no duplicate records.
 await open();
 if(!state.index)return false;
 if(state.selected.includes(id)){setNotice(t('duplicate'));render();return true;}
 if(state.selected.length>=4){setNotice(t('maxFour'));return false;}
 const ok=add(id);if(ok)byId('rsc-selected').scrollIntoView({block:'nearest'});return ok;
}
global.RASPEHR_COMPARISON={open,openWithRecord,close,getCount:()=>state.index?.records.length||0,getSelected:()=>state.selected.slice(),add,remove};
})(window);
