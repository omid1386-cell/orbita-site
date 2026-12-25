/* KEYBAN V2.4.3 / Priority 4 Stage D. Search reliability, repeatability and keyboard focus. */
(function(global){
'use strict';
if(global.RASPEHR_PROFILE_EMBEDDED)return;
const d=global.document,$=id=>d.getElementById(id),dlg=$('rsis-dialog'),trigger=$('rsis-open');
if(!dlg||!trigger)return;
const labels={
fa:{title:'جست‌وجوی ترکیبی صنعتی',subtitle:'جست‌وجو در مجموعه‌ها و زیرساخت‌های ثبت‌شده کی‌بان',keyword:'نام، موضوع یا محصول',keywordPH:'نام شرکت، پایگاه، محصول یا فناوری…',sector:'حوزه فعالیت',country:'کشور',tech:'محصول یا فناوری (اختیاری)',techPH:'مثلاً Falcon 9 یا سنجنده',allSector:'همه حوزه‌ها',allCountry:'همه کشورها',reset:'پاک‌کردن فیلترها',results:'نتایج جست‌وجو',details:'شناسنامه خلاصه',noResults:'هیچ موردی با این ترکیب فیلترها پیدا نشد.',choose:'یک نتیجه انتخاب کنید.',more:'نمایش بیشتر',open:'بازکردن شناسنامه اصلی',location:'موقعیت ثبت‌شده',areas:'حوزه‌های فعالیت',products:'محصولات، فناوری‌ها یا سامانه‌های ثبت‌شده',missing:'ثبت نشده',count:'نتیجه از',loading:'در حال بارگذاری نمایه…',error:'بارگذاری داده‌ها ناموفق بود.',retry:'تلاش دوباره',close:'بستن',caution:'این جست‌وجو از داده‌های موجود کی‌بان ساخته شده است؛ حضور یک نام یا محصول در متن به‌تنهایی تأیید فنی یا عملیاتی مستقل نیست.',typecompany:'شرکت/سازمان',typesite:'پایگاه پرتاب',typerecovery:'محل بازیابی',launch:'پرتاب',propulsion:'پیشرانش',agency:'سازمان فضایی',satmaker:'ماهواره‌سازی',components:'قطعات و زیرسامانه‌ها',payloads:'محموله‌ها و ابزارها',ground_services:'خدمات زمینی',inspace_services:'خدمات مداری',university_space:'دانشگاه و پژوهش',test_facility:'تأسیسات آزمون',ground_station:'ایستگاه زمینی',mission_control:'کنترل مأموریت',site:'پایگاه پرتاب',recovery:'فرود و بازیابی',noDescription:'برای این رکورد شرحی ثبت نشده است.',evidence:'نوع شواهد رابطه',allEvidence:'همه رکوردها',externalEvidence:'دارای رابطه با منبع بیرونی',catalogueEvidence:'دارای رابطه کاتالوگی',sort:'ترتیب نتایج',sortRelevance:'مرتبط‌ترین',sortName:'نام (الفبایی)',matchName:'تطابق نام',matchProduct:'تطابق محصول',matchLocation:'تطابق مکان',matchRelation:'تطابق رابطه مستند',matchDescription:'تطابق شرح',relationTitle:'روابط و شواهد ثبت‌شده',externalLabel:'دارای پیوند منبع بیرونی',catalogueLabel:'ثبت‌شده در کاتالوگ داخلی',moreEvidence:'مشاهده روابط بیشتر',relationNone:'رابطه‌ای در بانک روابط ثبت نشده است.',sourceLink:'مشاهده منبع',relationSource:'رکورد داخلی',evidenceUnavailable:'بانک روابط در دسترس نیست؛ جست‌وجوی اصلی فعال است.',productMode:'دامنه بررسی فناوری',productModeBroad:'شرح‌ها و روابط (گسترده)',productModeListed:'فقط محصولات ثبت‌شده',productSuggestions:'محصولات درج‌شده در بانک',productSourceNotice:'این نام‌ها از فهرست محصول در شناسنامه کی‌بان استخراج شده‌اند و تأیید مستقل مشخصات یا وضعیت عملیاتی نیستند.',productCount:'شناسنامه',productIndexUnavailable:'پیشنهادهای محصول در دسترس نیستند؛ جست‌وجو همچنان فعال است.',matchProductExplicit:'فهرست محصول ثبت‌شده',moreProducts:'نمایش همه محصولات'},
en:{title:'Cross-sector industrial search',subtitle:'Search registered organizations and space infrastructure',keyword:'Name, topic or product',keywordPH:'Company, site, product or technology…',sector:'Sector',country:'Country',tech:'Product or technology (optional)',techPH:'e.g. Falcon 9 or sensor',allSector:'All sectors',allCountry:'All countries',reset:'Clear filters',results:'Search results',details:'Record overview',noResults:'No entries match these filters.',choose:'Select a result.',more:'Show more',open:'Open original dossier',location:'Recorded location',areas:'Activity sectors',products:'Listed products, technologies or systems',missing:'Not recorded',count:'results of',loading:'Loading search index…',error:'Unable to load search data.',retry:'Retry',close:'Close',caution:'Built from existing KEYBAN catalogs. A product or capability mentioned in a record is not independent verification of operational status.',typecompany:'Company / organization',typesite:'Launch site',typerecovery:'Recovery location',launch:'Launch',propulsion:'Propulsion',agency:'Space agency',satmaker:'Satellite manufacturing',components:'Components & subsystems',payloads:'Payloads & instruments',ground_services:'Ground services',inspace_services:'In-space services',university_space:'University & research',test_facility:'Test facility',ground_station:'Ground station',mission_control:'Mission control',site:'Launch site',recovery:'Landing & recovery',noDescription:'No description is recorded for this entry.',evidence:'Relation evidence',allEvidence:'All records',externalEvidence:'Has externally sourced edge',catalogueEvidence:'Has catalogue edge',sort:'Sort by',sortRelevance:'Most relevant',sortName:'Name A–Z',matchName:'Name match',matchProduct:'Product match',matchLocation:'Location match',matchRelation:'Documented relation match',matchDescription:'Description match',relationTitle:'Recorded relations and evidence',externalLabel:'External source link',catalogueLabel:'Internal catalogue record',moreEvidence:'Show more relations',relationNone:'No relation recorded in the graph.',sourceLink:'Open source',relationSource:'Internal record',evidenceUnavailable:'Relation index unavailable; ordinary search remains available.',productMode:'Technology search scope',productModeBroad:'Descriptions and relations (broad)',productModeListed:'Explicitly listed products only',productSuggestions:'Products listed in catalog',productSourceNotice:'These names come from KEYBAN dossier product lists. Specifications and operational status are not independently verified.',productCount:'records',productIndexUnavailable:'Product suggestions unavailable; search still works.',matchProductExplicit:'Listed product match',moreProducts:'Show all listed products'},
ar:{title:'البحث الصناعي الموحّد',subtitle:'البحث في المؤسسات والمرافق الفضائية المسجلة',keyword:'الاسم أو الموضوع أو المنتج',keywordPH:'شركة أو موقع أو منتج أو تقنية…',sector:'قطاع النشاط',country:'البلد',tech:'منتج أو تقنية (اختياري)',techPH:'مثل Falcon 9 أو جهاز استشعار',allSector:'جميع القطاعات',allCountry:'جميع البلدان',reset:'مسح المرشحات',results:'نتائج البحث',details:'ملخص السجل',noResults:'لا توجد سجلات تطابق المرشحات.',choose:'اختر إحدى النتائج.',more:'عرض المزيد',open:'فتح الملف الأصلي',location:'الموقع المسجل',areas:'قطاعات النشاط',products:'المنتجات والتقنيات أو الأنظمة المدرجة',missing:'غير مسجل',count:'نتيجة من',loading:'يجري تحميل فهرس البحث…',error:'تعذر تحميل بيانات البحث.',retry:'إعادة المحاولة',close:'إغلاق',caution:'نتائج من سجلات کی‌بان القائمة ولا تشكل تحققًا مستقلًا من تفاصيل المنتجات أو حالتها التشغيلية.',typecompany:'شركة / مؤسسة',typesite:'موقع إطلاق',typerecovery:'موقع استعادة',launch:'إطلاق',propulsion:'دفع',agency:'وكالة فضاء',satmaker:'صناعة الأقمار الصناعية',components:'مكونات وأنظمة فرعية',payloads:'حمولات وأجهزة',ground_services:'خدمات أرضية',inspace_services:'خدمات مدارية',university_space:'جامعة وبحوث',test_facility:'منشأة اختبار',ground_station:'محطة أرضية',mission_control:'التحكم بالمهمات',site:'موقع إطلاق',recovery:'الهبوط والاستعادة',noDescription:'لا يوجد وصف مسجل لهذا السجل.',evidence:'أدلة العلاقات',allEvidence:'جميع السجلات',externalEvidence:'علاقة ذات مصدر خارجي',catalogueEvidence:'علاقة في فهرس داخلي',sort:'ترتيب النتائج',sortRelevance:'الأكثر صلة',sortName:'الاسم أبجديا',matchName:'تطابق الاسم',matchProduct:'تطابق المنتج',matchLocation:'تطابق الموقع',matchRelation:'تطابق علاقة موثقة',matchDescription:'تطابق الوصف',relationTitle:'العلاقات والأدلة المسجلة',externalLabel:'رابط مصدر خارجي',catalogueLabel:'سجل كتالوج داخلي',moreEvidence:'عرض المزيد من العلاقات',relationNone:'لا توجد علاقة مسجلة.',sourceLink:'فتح المصدر',relationSource:'سجل داخلي',evidenceUnavailable:'فهرس العلاقات غير متاح؛ البحث الأساسي متاح.',productMode:'نطاق بحث التقنية',productModeBroad:'الأوصاف والعلاقات (واسع)',productModeListed:'المنتجات المدرجة صراحة فقط',productSuggestions:'المنتجات المذكورة في السجلات',productSourceNotice:'هذه الأسماء مأخوذة من قوائم المنتجات في ملفات کی‌بان ولا تمثل تحققًا مستقلاً من المواصفات أو الحالة التشغيلية.',productCount:'سجلات',productIndexUnavailable:'اقتراحات المنتجات غير متاحة؛ البحث مستمر.',matchProductExplicit:'تطابق منتج مدرج',moreProducts:'عرض كل المنتجات'}
};
const sectorKeys=['launch','propulsion','agency','satmaker','components','payloads','ground_services','inspace_services','university_space','ground_station','mission_control','test_facility','site','recovery'];
const state={data:null,promise:null,query:'',tech:'',sector:'',country:'',selected:'',limit:30,lastFocus:null,evidence:'all',sort:'relevance',relations:null,relationError:false,techMode:'broad',products:null,productError:false};
const lang=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const t=k=>(labels[lang()]||labels.fa)[k]||labels.en[k]||k;
const loc=(r,k)=>r[k]?.[lang()]||r[k]?.en||r[k]?.fa||'';
const el=(tag,cls,txt)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ه').replace(/[أإٱآ]/g,'ا').replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)>=0?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\u200c\u200d\u200e\u200f_\-\/.,;:()\[\]{}]+/g,' ').replace(/\s+/g,' ').trim();
const terms=s=>fold(s).split(' ').filter(Boolean);
const sourceLabel=r=>r.kind==='company'?t('typecompany'):(r.kind==='site'?t('typesite'):t('typerecovery'));
const relationList=r=>state.relations?.by_record?.[r.id]||[];
const productTokens=(text)=>terms(text);
const listedProductMatch=(r,tech)=>{const tokens=productTokens(tech);return r.products.filter(p=>{const normalized=fold(p);return !tokens.length||tokens.every(token=>normalized.includes(token));});};
const relationText=r=>relationList(r).map(e=>Object.values(e.claim||{}).join(' ')+' '+Object.values(e.other_name||{}).join(' ')).join(' ');
const compact=r=>[...Object.values(r.name),...Object.values(r.country),...Object.values(r.city),r.id,r.products.join(' '),...Object.values(r.description),r.search_extra||'',r.categories.map(c=>labels[lang()][c]||c).join(' ')].join(' ');
// Per-record pre-normalization: keep ranking identical while avoiding repeated multi-language folds on every keystroke.
const searchCache=new WeakMap();
function fields(r){
 const cached=searchCache.get(r),language=lang(),relRef=state.relations;
 if(cached&&cached.language===language&&cached.relations===relRef)return cached;
 const n=fold(Object.values(r.name).join(' ')),p=fold(r.products.join(' '));
 const place=fold(Object.values(r.country).join(' ')+' '+Object.values(r.city).join(' '));
 const desc=fold(Object.values(r.description).join(' ')+' '+r.search_extra);
 const rels=fold(relationText(r)),all=fold(compact(r));
 const item={language,relations:relRef,n,p,place,desc,rels,all,techPool:fold(r.products.join(' ')+' '+Object.values(r.description).join(' ')+' '+r.search_extra)};
 searchCache.set(r,item);return item;
}

// Rank on canonical records, never on recursively inferred partner/contract relationships.
// Evidence matches are explicitly flagged and cannot outweigh direct name/product matches.
function scoreDetail(r,q,tech,queryPlan){
 const {n,p,place,desc,rels,all,techPool}=fields(r);
 let value=0;const reasons=new Set();const phrase=queryPlan.phrase;
 if(phrase&&n===phrase){value+=250;reasons.add('matchName');}
 else if(phrase&&n.startsWith(phrase)){value+=90;reasons.add('matchName');}
 for(const token of queryPlan.qTerms){
  if(n.includes(token)){value+=n===token?100:n.startsWith(token)?65:42;reasons.add('matchName');}
  else if(p.includes(token)){value+=32;reasons.add('matchProduct');}
  else if(place.includes(token)){value+=16;reasons.add('matchLocation');}
  else if(desc.includes(token)||all.includes(token)){value+=5;reasons.add('matchDescription');}
  else if(rels.includes(token)){value+=4;reasons.add('matchRelation');}
  else return null;
 }
 const rawTech=queryPlan.rawTech;
 if(state.techMode==='listed'){
  const explicit=listedProductMatch(r,tech);if(!explicit.length)return null;
  if(rawTech){value+=explicit.some(p=>fold(p)===rawTech)?140:70;reasons.add('matchProductExplicit');}
  return {relevance:value,reasons:[...reasons]};
 }
 for(const token of queryPlan.techTerms){
  if(p.includes(token)){value+=40;reasons.add('matchProduct');}
  else if(techPool.includes(token)){value+=12;reasons.add('matchDescription');}
  else if(rels.includes(token)){value+=7;reasons.add('matchRelation');}
  else return null;
 }
 if(rawTech&&p.includes(rawTech))value+=30;
 return {relevance:value,reasons:[...reasons]};
}
function searchDetailed(){if(!state.data)return [];
 const rows=[];
 const queryPlan={phrase:fold(state.query),qTerms:terms(state.query),techTerms:terms(state.tech),rawTech:fold(state.tech)};
 for(const r of state.data.records){
  if(state.sector&&!r.categories.includes(state.sector))continue;
  if(state.country&&r.country.en!==state.country)continue;
  const edges=relationList(r);
  if(state.evidence==='external'&&!edges.some(e=>e.kind==='external_source'))continue;
  if(state.evidence==='catalogue'&&!edges.some(e=>e.kind==='catalogue_record'))continue;
  const match=scoreDetail(r,state.query,state.tech,queryPlan);if(!match)continue;
  rows.push({r,...match});
 }
 const byName=(a,b)=>loc(a.r,'name').localeCompare(loc(b.r,'name'),lang())||a.r.id.localeCompare(b.r.id);
 rows.sort((a,b)=>state.sort==='name'?byName(a,b):b.relevance-a.relevance||byName(a,b));
 return rows;
}
function search(){return searchDetailed().map(x=>x.r);}

function renderProductSuggestions(){
 const box=$('rsis-product-suggest');box.replaceChildren();if(!state.products){box.hidden=true;return;}
 const recordMap=state.byId||new Map(state.data.records.map(r=>[r.id,r]));const needle=fold(state.tech);
 const available=state.products.entries.map(entry=>{
  const count=entry.record_ids.filter(id=>{const r=recordMap.get(id);return r&&(!state.sector||r.categories.includes(state.sector))&&(!state.country||r.country.en===state.country);}).length;
  return {entry,count};
 }).filter(x=>x.count&&(needle.length===0||needle.split(' ').every(token=>x.entry.folded.includes(token))));
 available.sort((a,b)=>Number(b.entry.folded.startsWith(needle))-Number(a.entry.folded.startsWith(needle))||b.count-a.count||a.entry.name.localeCompare(b.entry.name,lang()));
 box.hidden=!available.length;if(box.hidden)return;
 box.append(el('span','rsis-product-hint',t('productSuggestions')+': '));
 for(const {entry,count} of available.slice(0,10)){
  const b=el('button','rsis-product-chip',entry.name+' · '+count.toLocaleString(lang()));b.type='button';
  b.setAttribute('aria-label',entry.name+' — '+count.toLocaleString(lang())+' '+t('productCount'));
  b.addEventListener('click',()=>{state.tech=entry.name;state.techMode='listed';state.limit=30;$('rsis-tech').value=entry.name;$('rsis-tech-mode').value='listed';render();$('rsis-results').scrollTop=0;});box.append(b);
 }
}
function options(select,choices,value){select.replaceChildren();for(const [v,txt] of choices){const opt=el('option','',txt);opt.value=v;select.append(opt);}select.value=value;}
function translate(){
 for(const [id,key] of Object.entries({'rsis-title':'title','rsis-subtitle':'subtitle','rsis-keyword-label':'keyword','rsis-sector-label':'sector','rsis-country-label':'country','rsis-tech-label':'tech','rsis-reset':'reset','rsis-result-label':'results','rsis-detail-label':'details','rsis-close':'close','rsis-more':'more','rsis-evidence-label':'evidence','rsis-sort-label':'sort','rsis-tech-mode-label':'productMode','rsis-retry':'retry','rsis-caution':'caution'}))$(id).textContent=t(key);
 $('rsis-close').setAttribute('aria-label',t('close'));
 $('rsis-keyword').placeholder=t('keywordPH');$('rsis-tech').placeholder=t('techPH');
 options($('rsis-sector'),[['',t('allSector')],...sectorKeys.map(k=>[k,t(k)])],state.sector);
 const countries=state.data?[...new Map(state.data.records.map(r=>[r.country.en,loc(r,'country')])).entries()].filter(x=>x[0]).sort((a,b)=>a[1].localeCompare(b[1],lang())):[];
 options($('rsis-country'),[['',t('allCountry')],...countries],state.country);
 options($('rsis-evidence'),[['all',t('allEvidence')],['external',t('externalEvidence')],['catalogue',t('catalogueEvidence')]],state.evidence);
 options($('rsis-sort'),[['relevance',t('sortRelevance')],['name',t('sortName')]],state.sort);
 options($('rsis-tech-mode'),[['broad',t('productModeBroad')],['listed',t('productModeListed')]],state.techMode);
 if(state.data)render();
}
function render(){const matched=searchDetailed(),rows=matched.map(x=>x.r),results=$('rsis-results');const oldTop=results.scrollTop,oldLeft=results.scrollLeft;
 results.replaceChildren();
 if(!rows.some(r=>r.id===state.selected))state.selected=rows[0]?.id||'';
 $('rsis-count').textContent=rows.length.toLocaleString(lang())+' '+t('count')+' '+(state.data?.records.length||0).toLocaleString(lang());
 if(!rows.length)results.append(el('p','rsis-muted',t('noResults')));
 for(const {r,reasons} of matched.slice(0,state.limit)){
  const b=el('button','rsis-result');b.type='button';b.dataset.recordId=r.id;b.setAttribute('aria-pressed',String(state.selected===r.id));
  b.append(el('strong','',loc(r,'name')));b.append(el('span','rsis-muted',sourceLabel(r)+' · '+(loc(r,'country')||t('missing'))));
  const caps=r.categories.slice(0,3).map(k=>t(k)).join(' · ');b.append(el('small','',caps));
  if(reasons.length)b.append(el('small','rsis-reason',t(reasons[0])));
  const evidence=relationList(r),independent=evidence.filter(e=>e.kind==='external_source').length;
  if(independent)b.append(el('small','rsis-evidence-tag',t('externalLabel')+' · '+independent.toLocaleString(lang())));
  b.addEventListener('click',()=>{state.selected=r.id;render();
   const selected=[...results.querySelectorAll('button.rsis-result')].find(item=>item.dataset.recordId===r.id);
   selected?.focus({preventScroll:true});$('rsis-detail').scrollTop=0;});results.append(b);
 }
 results.scrollTop=oldTop;results.scrollLeft=oldLeft;
 $('rsis-more').hidden=rows.length<=state.limit;
 $('rsis-more').textContent=t('more')+' ('+Math.min(state.limit,rows.length).toLocaleString(lang())+' / '+rows.length.toLocaleString(lang())+')';
 renderDetail();renderProductSuggestions();
}

function renderDetail(){const box=$('rsis-detail');box.replaceChildren();const r=state.data?.records.find(r=>r.id===state.selected);
 if(!r){box.append(el('p','rsis-muted',t('choose')));return;}
 box.append(el('h4','',loc(r,'name')),el('p','rsis-kind',sourceLabel(r)));
 const facts=el('dl','rsis-facts');
 const add=(key,val)=>{const w=el('div','rsis-fact');w.append(el('dt','',t(key)),el('dd','',val||t('missing')));facts.append(w);};
 add('location',[loc(r,'city'),loc(r,'country')].filter(Boolean).join('، '));add('areas',r.categories.map(k=>t(k)).join('، '));box.append(facts);
 const open=el('button','rsis-open-dossier',t('open'));open.type='button';open.addEventListener('click',()=>{
  dlg.close();if(typeof global.openDetailById==='function')global.openDetailById(r.dossier.record_id,r.dossier.category);
 });box.append(open);
 const compare=el('button','rsis-to-compare',lang()==='fa'?'افزودن به مقایسه':lang()==='ar'?'إضافة إلى المقارنة':'Add to comparison');
 compare.type='button';compare.addEventListener('click',async()=>{
  if(typeof global.RASPEHR_COMPARISON?.openWithRecord!=='function')return;
  dlg.close();await global.RASPEHR_COMPARISON.openWithRecord(r.id);
 });
 if(typeof global.RASPEHR_COMPARISON?.openWithRecord==='function')box.append(compare);
 const desc=loc(r,'description');box.append(el('p','rsis-description',desc||t('noDescription')));
 if(r.products.length){
  const section=el('section','rsis-product-section');section.append(el('h5','',t('products')));
  section.append(el('p','rsis-product-notice',t('productSourceNotice')));
  const ul=el('ul','rsis-products');const display=(limit)=>{
   ul.replaceChildren();r.products.slice(0,limit).forEach(p=>{const item=el('li','',p);if(state.tech&&listedProductMatch({products:[p]},state.tech).length)item.classList.add('rsis-product-match');ul.append(item);});
  };display(20);section.append(ul);
  if(r.products.length>20){const show=el('button','rsis-show-products',t('moreProducts')+' ('+r.products.length.toLocaleString(lang())+')');show.type='button';show.addEventListener('click',()=>{display(r.products.length);show.remove();});section.append(show);}
  box.append(section);
 }
 const related=relationList(r);
 const section=el('section','rsis-evidence-section');section.append(el('h5','',t('relationTitle')));
 if(!related.length)section.append(el('p','rsis-muted',t('relationNone')));
 else{
  const list=el('div','rsis-evidence-list');
  const renderEdges=limit=>{list.replaceChildren();for(const edge of related.slice(0,limit)){
   const item=el('article','rsis-edge');const head=el('strong','',edge.kind==='external_source'?t('externalLabel'):t('catalogueLabel'));
   item.append(head,el('p','',edge.claim[lang()]||edge.claim.en||''));
   const meta=el('small','rsis-muted',edge.other_name[lang()]||edge.other_name.en||'');item.append(meta);
   if(edge.kind==='external_source'&&/^https:\/\/[^\s]+$/i.test(edge.source_url)){
    const a=el('a','rsis-source-link',t('sourceLink'));a.href=edge.source_url;a.target='_blank';a.rel='noopener noreferrer';item.append(a);
   }else if(edge.source_ref)item.append(el('small','rsis-source-ref',t('relationSource')+' · '+edge.source_ref));
   list.append(item);
  }};
  renderEdges(6);section.append(list);
  if(related.length>6){const show=el('button','rsis-show-edges',t('moreEvidence')+' ('+related.length.toLocaleString(lang())+')');show.type='button';show.addEventListener('click',()=>{renderEdges(Math.min(related.length,50));show.remove();});section.append(show);}
 }
 box.append(section);
 box.append(el('p','rsis-footnote',t('caution')));
}
async function load(){if(state.data)return state.data;if(state.promise)return state.promise;
 state.promise=global.fetch('data/industrial_search_v1.json?v=20261211-p4a-v240',{cache:'no-store'}).then(async resp=>{
  if(!resp.ok)throw new Error('HTTP '+resp.status);const body=await resp.json();
  if(body.schema_version!==1||!Array.isArray(body.records)||body.records.length!==body.counts?.total_unique||!body.records.length)throw new Error('index schema/count mismatch');
  const ids=new Set();for(const r of body.records){if(!r.id||ids.has(r.id)||!r.name?.en||!r.dossier?.record_id||!Array.isArray(r.products)||!r.country?.en||!r.city||!r.description||!Array.isArray(r.categories)||!sectorKeys.includes(r.category)||!r.categories?.includes(r.category)||!['company','site','recovery'].includes(r.kind))throw new Error('invalid search entry');ids.add(r.id);}
  state.data=body;state.byId=new Map(body.records.map(r=>[r.id,r]));return body;
 }).finally(()=>{state.promise=null;});return state.promise;
}
async function loadProducts(){
 if(state.products||state.productError)return;
 try{
  const resp=await global.fetch('data/industrial_search_products_v1.json?v=20261211-p4c-v242',{cache:'no-store'});
  if(!resp.ok)throw new Error('HTTP '+resp.status);
  const body=await resp.json();if(body.schema_version!==1||body.source_file!=='data/industrial_search_v1.json'||!Array.isArray(body.entries)||body.counts.total_unique_records!==state.data.records.length)throw new Error('invalid product facet schema');
  const recordMap=new Map(state.data.records.map(r=>[r.id,r]));
  const canonicalPairs=new Set();const listedIds=new Set();
  for(const r of state.data.records){const seen=new Set();for(const p of r.products){const key=fold(p);if(!key||seen.has(key))continue;seen.add(key);listedIds.add(r.id);canonicalPairs.add(r.id+'\u0000'+key);}}
  const pairs=new Set(),names=new Set(),clean=[];
  for(const entry of body.entries){
   if(!entry.name||!Array.isArray(entry.record_ids)||!entry.record_ids.length)throw new Error('invalid product facet entry');
   const key=fold(entry.name);if(!key||names.has(key))throw new Error('duplicate/invalid facet name');names.add(key);
   for(const id of entry.record_ids){if(!recordMap.has(id))throw new Error('unknown product record');const pair=id+'\u0000'+key;if(pairs.has(pair)||!canonicalPairs.has(pair))throw new Error('stale product facet record');pairs.add(pair);}
   clean.push({...entry,folded:key});
  }
  if(pairs.size!==canonicalPairs.size||names.size!==body.counts.distinct_product_names||pairs.size!==body.counts.explicit_product_links||listedIds.size!==body.counts.records_with_product_list)throw new Error('stale/mismatched product index');
  state.products={...body,entries:clean};
 }catch(e){state.productError=true;$('rsis-product-status').hidden=false;$('rsis-product-status').textContent=t('productIndexUnavailable');}
}
async function loadRelations(){
 if(state.relations||state.relationError)return;
 try{
  const resp=await global.fetch('data/industrial_search_relationships_v1.json?v=20261211-p4b-v241',{cache:'no-store'});
  if(!resp.ok)throw new Error('HTTP '+resp.status);
  const data=await resp.json();
  if(data.schema_version!==1||!data.counts||!data.by_record||data.counts.source_graph_edges!==226)throw new Error('invalid relations index');
  const ids=state.byId||new Map(state.data.records.map(r=>[r.id,r]));let links=0;
  for(const [id,edges] of Object.entries(data.by_record)){
   if(!ids.has(id)||!Array.isArray(edges))throw new Error('relation index references unknown record');
   const seen=new Set();for(const edge of edges){
    if(!edge?.id||seen.has(edge.id)||!['external_source','catalogue_record'].includes(edge.kind)||!edge.claim?.en||!edge.other_name?.en)throw new Error('invalid relation edge');
    if(edge.kind==='external_source'&&!/^https:\/\/[^\s]+$/i.test(edge.source_url||''))throw new Error('invalid relation URL');
    seen.add(edge.id);links++;
   }
  }
  if(data.counts.record_links!==links)throw new Error('stale relation links');
  state.relations=data;
 }catch(e){state.relationError=true;state.evidence='all';$('rsis-evidence').disabled=true;$('rsis-evidence-status').hidden=false;$('rsis-evidence-status').textContent=t('evidenceUnavailable');}
}
function close(){if(dlg.open)dlg.close();}
async function open(){state.lastFocus=d.activeElement;trigger.setAttribute('aria-expanded','true');dlg.showModal();translate();$('rsis-loading').textContent=t('loading');$('rsis-loading').hidden=false;$('rsis-error').hidden=true;$('rsis-retry').hidden=true;
 try{await load();await Promise.all([loadRelations(),loadProducts()]);translate();$('rsis-keyword').focus();}
 catch(e){$('rsis-error').hidden=false;$('rsis-error').textContent=t('error')+' '+String(e.message||e);$('rsis-retry').hidden=false;}
 finally{$('rsis-loading').hidden=true;}
}
function bindInput(id,key){$(id).addEventListener('input',e=>{state[key]=e.target.value;state.limit=30;render();});}
trigger.addEventListener('click',open);$('rsis-close').addEventListener('click',close);
dlg.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(state.lastFocus?.isConnected)state.lastFocus.focus();});
bindInput('rsis-keyword','query');bindInput('rsis-tech','tech');
for(const [id,key] of [['rsis-sector','sector'],['rsis-country','country'],['rsis-evidence','evidence'],['rsis-sort','sort'],['rsis-tech-mode','techMode']])$(id).addEventListener('change',e=>{state[key]=e.target.value;state.limit=30;render();});
$('rsis-more').addEventListener('click',()=>{state.limit+=30;render();});
$('rsis-results').addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;const buttons=[...$('rsis-results').querySelectorAll('button.rsis-result')],idx=buttons.indexOf(d.activeElement);if(idx<0)return;const next=Math.min(Math.max(idx+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1),0),buttons.length-1);e.preventDefault();buttons[next]?.focus();});
$('rsis-reset').addEventListener('click',()=>{Object.assign(state,{query:'',tech:'',sector:'',country:'',evidence:'all',sort:'relevance',techMode:'broad',limit:30});$('rsis-keyword').value='';$('rsis-tech').value='';translate();});
$('rsis-retry').addEventListener('click',openRetry);
async function openRetry(){
 $('rsis-loading').hidden=false;$('rsis-error').hidden=true;$('rsis-retry').hidden=true;
 state.productError=false;state.relationError=false;
 $('rsis-evidence').disabled=false;$('rsis-evidence-status').hidden=true;$('rsis-product-status').hidden=true;
 try{await load();await Promise.all([loadRelations(),loadProducts()]);translate();$('rsis-keyword').focus();}
 catch(e){$('rsis-error').textContent=t('error')+' '+String(e.message||e);$('rsis-error').hidden=false;$('rsis-retry').hidden=false;}
 finally{$('rsis-loading').hidden=true;}
}
new MutationObserver(events=>{if(events.some(e=>e.attributeName==='lang'))translate();}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
global.RASPEHR_INDUSTRIAL_SEARCH={open,close,getCount:()=>state.data?.records.length||0,find:(query,tech='',sector='',country='')=>{if(!state.data)return [];const previous={query:state.query,tech:state.tech,sector:state.sector,country:state.country};Object.assign(state,{query,tech,sector,country});const results=search();Object.assign(state,previous);return results;},findDetailed:(query,tech='',sector='',country='')=>{if(!state.data)return [];const previous={query:state.query,tech:state.tech,sector:state.sector,country:state.country};Object.assign(state,{query,tech,sector,country});const results=searchDetailed();Object.assign(state,previous);return results;},getRelations:id=>state.relations?.by_record?.[id]||[],getProductFacets:()=>state.products?.entries||[],findListedProducts:(term)=>{if(!state.data)return [];return state.data.records.filter(r=>listedProductMatch(r,term).length);},normalize:fold};
})(window);
