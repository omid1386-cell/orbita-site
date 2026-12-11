/* RASPEHR Priority 3 Stage D: final claim-scoped evidence and geographic QA; no inferred restrictions. */
(function(global){
  'use strict';
  if(global.RASPEHR_PROFILE_EMBEDDED)return;
  const d=global.document,$=id=>d.getElementById(id),dlg=$('rsif-dialog'),trigger=$('rsif-open');
  if(!dlg||!trigger)return;
  const dict={
    fa:{title:'بانک محدودات و زیرساخت‌های فضایی',subtitle:'مرحله چهارم: وضعیت منابع و جمع‌بندی روابط مکانی',search:'جستجوی نام، شهر، کشور یا شناسه…',type:'نوع زیرساخت',country:'کشور',all:'همه',allCountries:'همه کشورها',allTypes:'همه انواع',list:'زیرساخت‌های ثبت‌شده',detail:'جزئیات رکورد',choose:'یک زیرساخت را انتخاب کنید',more:'نمایش موارد بیشتر',noMatch:'رکوردی مطابق فیلترها پیدا نشد.',loading:'در حال بارگذاری بانک…',fail:'خطا در بارگذاری بانک',retry:'تلاش مجدد',close:'بستن',openDossier:'بازکردن شناسنامه اصلی',source:'منابع پیوست شناسنامه',site:'وب‌سایت معرفی‌شده',location:'موقعیت ثبت‌شده',coord:'مختصات نمایه',precision:'دقت مختصات طبق رکورد',status:'وضعیت ثبت‌شده (نه برخط)',missing:'ثبت نشده',profileSources:'منابع در شناسنامه',catalogueOnly:'فقط رکورد داخلی',coordSource:'منبع مختصات',infrastructure:'زیرساخت',constraints:'محدودات',constraintsNotScoped:'دامنه و شواهد محدودات هنوز نهایی نشده‌اند؛ هیچ محدودیت مکانی، ایمنی یا عملیاتی از متن‌های عمومی استنباط نشده است.',caution:'این فهرست از داده‌های فعلی رسپهر ساخته شده و شامل سایت‌های غیرفعال یا برنامه‌ریزی‌شده نیز هست؛ منابعِ شناسنامه تأیید همه تجهیزات نیستند.',coordsApprox:'نقطه نمایه است، نه مرز تأسیسات.',count:'رکورد',launch_site:'پایگاه/سکوی پرتاب',ground_station:'ایستگاه زمینی',mission_control:'کنترل مأموریت',test_facility:'مرکز آزمون',auditLabel:'وضعیت منابع تکمیلی',auditAll:'همه رکوردها',auditSupported:'منبع تکمیلی بررسی‌شده',auditQueue:'در صف مستندسازی تکمیلی',auditTitle:'منبع تکمیلی با دامنه اعتبار مشخص',auditNotice:'منبع تنها نام یا نقش معرفی‌شده را پشتیبانی می‌کند؛ مختصات، تجهیزات و وضعیت فعلی تأیید نشده‌اند.',auditBadge:'دارای منبع مستقل بررسی‌شده',auditNotListed:'برای این رکورد مدرک تکمیلی در ممیزی فعلی ثبت نشده است.',relationLabel:'وضعیت رابطه مکانی',relationAll:'همه رکوردها',relationVerified:'دارای رابطه مستند',relationReview:'نیازمند بررسی مکانی',relationTitle:'ارتباط با زیرساخت‌های دیگر',factTitle:'اطلاعات فنی با منبع مشخص',relationDistance:'فاصله نقاط نمایه',relationVerifiedTag:'رابطه مستند',relationCandidateTag:'فقط مجاورت مکانی',relationConflictTag:'ناسازگاری مکانی',relationUnverified:'فاصله نقطه‌ها، سند هم‌مکانی یا تکراری‌بودن نیست.',sourceScope:'منبع فقط گزاره درج‌شده را پشتیبانی می‌کند؛ وضعیت لحظه‌ای تأیید نشده است.',viewRelated:'مشاهده رکورد مرتبط',origin:'بانک مبنا',showing:'نمایش',of:'از'},
    en:{title:'Space Infrastructure and Constraints Bank',subtitle:'Stage D: source quality and relationship closure',search:'Search name, city, country or ID…',type:'Infrastructure type',country:'Country',all:'All',allCountries:'All countries',allTypes:'All types',list:'Indexed infrastructure',detail:'Record details',choose:'Choose an infrastructure record',more:'Show more',noMatch:'No records match your filters.',loading:'Loading bank…',fail:'Unable to load bank',retry:'Retry',close:'Close',openDossier:'Open original dossier',source:'Sources linked to dossier',site:'Listed website',location:'Recorded location',coord:'Index coordinates',precision:'Coordinate precision in source',status:'Recorded status (not live)',missing:'Not recorded',profileSources:'Sources in dossier',catalogueOnly:'Internal record only',coordSource:'Coordinate source',infrastructure:'Infrastructure',constraints:'Constraints',constraintsNotScoped:'The definition and evidence standard for constraints are pending. No operational, safety or geographic restrictions have been inferred.',caution:'Built from current RASPEHR data, including inactive or planned launch sites; dossier sources do not verify every listed component.',coordsApprox:'Index point, not a facility boundary.',count:'records',launch_site:'Launch site / pad',ground_station:'Ground station',mission_control:'Mission control',test_facility:'Test facility',auditLabel:'Additional source evidence',auditAll:'All records',auditSupported:'Reviewed additional source',auditQueue:'No reviewed additional source',auditTitle:'Source-scoped additional evidence',auditNotice:'This source supports only the named facility or published role; coordinates, equipment and current activity are not verified.',auditBadge:'Independently sourced identification',auditNotListed:'No additional source review has been attached to this record.',relationLabel:'Location relationship',relationAll:'All records',relationVerified:'Source-supported relation',relationReview:'Location review needed',relationTitle:'Related infrastructure',factTitle:'Source-scoped technical facts',relationDistance:'Index-point distance',relationVerifiedTag:'Source-backed relation',relationCandidateTag:'Proximity only',relationConflictTag:'Location discrepancy',relationUnverified:'Index-point proximity is not proof of co-location or duplicate facilities.',sourceScope:'The source supports only the stated claim; live status is not verified.',viewRelated:'View related record',origin:'Source dataset',showing:'Showing',of:'of'},
    ar:{title:'بنك البنية التحتية والقيود الفضائية',subtitle:'المرحلة د: جودة المصادر وتدقيق العلاقات',search:'ابحث بالاسم أو المدينة أو البلد أو المعرّف…',type:'نوع المنشأة',country:'البلد',all:'الكل',allCountries:'جميع البلدان',allTypes:'جميع الأنواع',list:'المنشآت المسجلة',detail:'تفاصيل السجل',choose:'اختر سجل منشأة',more:'إظهار المزيد',noMatch:'لا توجد سجلات تطابق عوامل التصفية.',loading:'جار تحميل الفهرس…',fail:'تعذر تحميل الفهرس',retry:'إعادة المحاولة',close:'إغلاق',openDossier:'فتح الملف الأصلي',source:'المصادر المرتبطة بالملف',site:'الموقع الإلكتروني المذكور',location:'الموقع المسجل',coord:'الإحداثيات للفهرس',precision:'دقة الإحداثيات حسب السجل',status:'الحالة المسجلة (ليست مباشرة)',missing:'غير مسجل',profileSources:'مصادر في الملف',catalogueOnly:'سجل داخلي فقط',coordSource:'مصدر الإحداثيات',infrastructure:'البنية التحتية',constraints:'القيود',constraintsNotScoped:'لم يكتمل تعريف القيود ومعايير أدلتها. لم نستنتج أي قيود تشغيلية أو أمنية أو جغرافية.',caution:'هذا فهرس من بيانات رَسپهر الحالية، ويشمل مواقع غير نشطة أو مخططاً لها؛ ولا تؤكد مصادر الملفات كل المعدات.',coordsApprox:'نقطة فهرسة وليست حدود منشأة.',count:'سجلات',launch_site:'موقع/منصة إطلاق',ground_station:'محطة أرضية',mission_control:'مركز تحكم مهمة',test_facility:'مركز اختبار',auditLabel:'حالة مراجعة المصادر',auditAll:'جميع السجلات',auditSupported:'مصدر إضافي راجَعْناه',auditQueue:'دون مصدر إضافي مُراجع',auditTitle:'أدلة مستقلة محدودة النطاق',auditNotice:'يثبت المصدر هوية المنشأة أو دورها المنشور فقط، وليس إحداثياتها أو معداتها أو حالتها الراهنة.',auditBadge:'تحديد بمصدر موثق',auditNotListed:'لم تكتمل مراجعة مصدر مستقل إضافي لهذا السجل في هذه المرحلة.',relationLabel:'حالة العلاقة المكانية',relationAll:'جميع السجلات',relationVerified:'علاقة موثقة',relationReview:'تحتاج مراجعة مكانية',relationTitle:'منشآت ذات صلة',factTitle:'حقائق تقنية محددة المصدر',relationDistance:'مسافة نقطتي الفهرسة',relationVerifiedTag:'علاقة موثقة',relationCandidateTag:'قرب مكاني فقط',relationConflictTag:'تعارض مكاني',relationUnverified:'قرب النقطتين لا يثبت الموقع المشترك أو التكرار.',sourceScope:'يدعم المصدر الادعاء المذكور فقط ولا يثبت الحالة المباشرة.',viewRelated:'عرض السجل المرتبط',origin:'ملف المصدر',showing:'عرض',of:'من'}
  };
  const state={data:null,review:null,audit:null,promise:null,query:'',type:'',country:'',relation:'all',auditFilter:'all',selected:'',limit:32,lastFocus:null};
  function lang(){const l=d.documentElement.lang;return dict[l]?l:'fa';}
  function t(k){return dict[lang()][k]||dict.fa[k]||k;}
  function name(r){return r?.name?.[lang()]||r?.name?.en||r?.id||'';}
  function loc(r,key){return r?.[key]?.[lang()]||r?.[key]?.en||'';}
  function el(tag,cls,txt){let n=d.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
  function clear(n){n.replaceChildren();}
  function safeURL(u){try{const p=new URL(u,global.location.href);return p.protocol==='https:'?p.href:'';}catch(e){return '';}}
  function normalize(x){return String(x||'').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[\s\u200c_-]+/g,' ').trim();}
  function displayRows(){if(!state.data)return [];let rows=state.data.records.filter(r=>{
    if(state.type&&r.type!==state.type)return false;
    if(state.country&&r.country.en!==state.country)return false;
    if(state.auditFilter==='reviewed'&&!auditFor(r.id))return false;
    if(state.auditFilter==='pending'&&auditFor(r.id))return false;
    if(state.relation!=='all'){const p=related(r.id);if(state.relation==='verified'&&!p.some(x=>x.decision==='verified_relation'))return false;if(state.relation==='review'&&!p.some(x=>x.decision!=='verified_relation'))return false;}
    return !state.query||normalize([r.id,name(r),r.name.en,r.name.fa,r.name.ar,r.country.en,r.country.fa,r.country.ar,r.city.en,r.city.fa,r.city.ar].join(' ')).includes(normalize(state.query));
  });return rows;}
  function auditFor(id){return state.audit?.reviewed_sources.find(x=>x.record_id===id)||null;}
  function related(id){return state.review?.reviewed_pairs.filter(x=>x.a===id||x.b===id)||[];}
  function factsFor(id){return state.review?.verified_facts.filter(x=>x.record_id===id)||[];}
  async function load(){if(state.data&&state.review&&state.audit)return state.data;if(state.promise)return state.promise;
    state.promise=Promise.all([
      global.fetch('data/infrastructure_bank_v1.json?v=20261211-p3a-v230',{cache:'no-store'}),
      global.fetch('data/infrastructure_relationship_review_v1.json?v=20261211-p3d-v233',{cache:'no-store'}),
      global.fetch('data/infrastructure_source_review_v1.json?v=20261211-p3d-v233',{cache:'no-store'})
    ]).then(async responses=>{
      for(const r of responses){if(!r.ok)throw new Error('HTTP '+r.status);}
      const [x,review,audit]=await Promise.all(responses.map(r=>r.json()));
      if(x.schema_version!==1||!Array.isArray(x.records)||x.records.length!==137)throw new Error('Unexpected infrastructure index schema');
      const ids=new Set();x.records.forEach(r=>{if(!r.id||ids.has(r.id)||!r.origin?.record_id||!r.origin?.dataset||!Array.isArray(r.operational_constraints)||r.operational_constraints.length)throw new Error('Invalid infrastructure record');ids.add(r.id);});
      if(review.schema_version!==1||!Array.isArray(review.reviewed_pairs)||!Array.isArray(review.verified_facts)||review.method?.no_auto_merge!==true)throw new Error('Invalid relationship review');
      const pairids=new Set();for(const p of review.reviewed_pairs){if(!ids.has(p.a)||!ids.has(p.b)||p.a===p.b||pairids.has(p.id)||!['verified_relation','proximity_only','coordinate_review'].includes(p.decision)||!Array.isArray(p.sources))throw new Error('Invalid relationship pair');pairids.add(p.id);}
      for(const f of review.verified_facts){if(!ids.has(f.record_id)||!safeURL(f.source?.url)||!f.claim?.fa||!f.claim?.en||!f.claim?.ar)throw new Error('Invalid sourced fact');}
      if(audit.schema_version!==1||!Array.isArray(audit.reviewed_sources)||audit.reviewed_count!==audit.reviewed_sources.length||!Array.isArray(audit.pending_review)||audit.scope?.no_coordinate_validation!==true)throw new Error('Invalid source audit');
      const evidenceIds=new Set();for(const e of audit.reviewed_sources){if(!ids.has(e.record_id)||evidenceIds.has(e.record_id)||!safeURL(e.source?.url)||!e.claim?.fa||!e.claim?.en||!e.claim?.ar||e.coordinate_validated!==false||e.live_operational_status_validated!==false)throw new Error('Invalid source audit evidence');evidenceIds.add(e.record_id);}
      state.data=x;state.review=review;state.audit=audit;return x;
    }).finally(()=>state.promise=null);return state.promise;
  }
  function resetTranslations(){
    const pairs={'rsif-title':'title','rsif-subtitle':'subtitle','rsif-type-label':'type','rsif-country-label':'country','rsif-rel-label':'relationLabel','rsif-audit-label':'auditLabel','rsif-list-label':'list','rsif-detail-label':'detail','rsif-coverage-note':'caution','rsif-more':'more','rsif-close':'close'};
    Object.entries(pairs).forEach(([id,key])=>{const n=$(id);if(n)n.textContent=t(key);});
    $('rsif-search').placeholder=t('search');$('rsif-search').setAttribute('aria-label',t('search'));
    const currentType=state.type;clear($('rsif-type'));
    [['',t('allTypes')],['launch_site',t('launch_site')],['ground_station',t('ground_station')],['mission_control',t('mission_control')],['test_facility',t('test_facility')]].forEach(([v,label])=>{let o=el('option','',label);o.value=v;$('rsif-type').append(o);});$('rsif-type').value=currentType;
    if(state.data){const countries=[...new Set(state.data.records.map(r=>r.country.en))].filter(Boolean).sort();clear($('rsif-country'));const first=el('option','',t('allCountries'));first.value='';$('rsif-country').append(first);
      countries.forEach(c=>{const row=state.data.records.find(r=>r.country.en===c);const o=el('option','',loc(row,'country'));o.value=c;$('rsif-country').append(o);});$('rsif-country').value=state.country;}
    const selector=$('rsif-rel');if(selector){const prev=state.relation;clear(selector);[['all','relationAll'],['verified','relationVerified'],['review','relationReview']].forEach(([v,k])=>{const o=el('option','',t(k));o.value=v;selector.append(o);});selector.value=prev;}
    const auditSelect=$('rsif-audit');if(auditSelect){const prev=state.auditFilter;clear(auditSelect);[['all','auditAll'],['reviewed','auditSupported'],['pending','auditQueue']].forEach(([v,k])=>{const o=el('option','',t(k));o.value=v;auditSelect.append(o);});auditSelect.value=prev;}
    if(state.data){renderList();renderDetail();}
  }
  function renderList(){const rows=displayRows(),target=$('rsif-list');clear(target);
    if(rows.length&&!rows.some(r=>r.id===state.selected))state.selected=rows[0].id;
    if(!rows.length)state.selected='';
    $('rsif-count').textContent=rows.length.toLocaleString(lang())+' '+t('count');
    $('rsif-showing').textContent=t('showing')+' '+Math.min(rows.length,state.limit).toLocaleString(lang())+' '+t('of')+' '+rows.length.toLocaleString(lang());
    if(!rows.length){target.append(el('p','rsif-muted',t('noMatch')));$('rsif-more').hidden=true;return;}
    rows.slice(0,state.limit).forEach(r=>{const b=el('button','rsif-result');b.type='button';b.setAttribute('aria-pressed',String(state.selected===r.id));b.append(el('strong','',name(r)));
      b.append(el('small','',t(r.type)+' · '+(loc(r,'country')||t('missing'))));b.addEventListener('click',()=>{state.selected=r.id;renderList();renderDetail();});target.append(b);});
    $('rsif-more').hidden=rows.length<=state.limit;
  }
  function meta(target,title,value){const item=el('div','rsif-meta');item.append(el('dt','',title),el('dd','',value||t('missing')));target.append(item);}
  function renderDetail(){const target=$('rsif-detail');clear(target);const r=state.data?.records.find(r=>r.id===state.selected);if(!r){target.append(el('p','rsif-muted',t('choose')));return;}
    target.append(el('h3','',name(r)));target.append(el('p','rsif-eyebrow',t(r.type)));
    const dl=el('dl','rsif-metadata');meta(dl,t('location'),[loc(r,'city'),loc(r,'country')].filter(Boolean).join('، '));
    meta(dl,t('coord'),r.coordinates?.length===2?r.coordinates.map(n=>Number(n).toFixed(5)).join(', ')+' · '+t('coordsApprox'):t('missing'));
    if(r.coordinate_precision)meta(dl,t('precision'),r.coordinate_precision);
    if(r.status_legacy)meta(dl,t('status'),r.status_legacy);
    meta(dl,t('origin'),r.origin.dataset+' · '+r.origin.record_id);target.append(dl);
    const actions=el('div','rsif-actions'),open=el('button','rsif-action primary',t('openDossier'));open.type='button';open.addEventListener('click',()=>{const id=r.origin.record_id,kind=r.origin.dossier_category;close();if(typeof global.openDetailById==='function')global.openDetailById(id,kind);});actions.append(open);
    if(r.website){const u=safeURL(r.website);if(u){const a=el('a','rsif-action',t('site'));a.href=u;a.target='_blank';a.rel='noopener noreferrer';actions.append(a);}}
    target.append(actions);
    const info=el('section','rsif-info');info.append(el('h4','',t('source')));
    info.append(el('p','rsif-muted',r.catalogue_evidence_grade==='catalogue_record_only'?t('catalogueOnly'):t('profileSources')));
    if(r.profile_sources.length){const ul=el('ul','rsif-source-list');r.profile_sources.slice(0,5).forEach((s,i)=>{const u=safeURL(s.url);if(!u)return;const li=el('li');const a=el('a','',s.title||('Source '+(i+1)));a.href=u;a.rel='noopener noreferrer';a.target='_blank';li.append(a);if(s.checked_on)li.append(el('small','',s.checked_on));ul.append(li);});info.append(ul);}target.append(info);
    const relationRows=related(r.id);if(relationRows.length){
      const group=el('section','rsif-info rsif-relationships');group.append(el('h4','',t('relationTitle')));
      group.append(el('p','rsif-muted',t('relationUnverified')));
      for(const pair of relationRows){const other=state.data.records.find(x=>x.id===(pair.a===r.id?pair.b:pair.a));if(!other)continue;
        const item=el('article','rsif-related-item');const flag=el('span','rsif-relation-flag '+pair.decision,
          pair.decision==='verified_relation'?t('relationVerifiedTag'):pair.decision==='coordinate_review'?t('relationConflictTag'):t('relationCandidateTag'));
        item.append(flag,el('strong','',name(other)));
        item.append(el('p','rsif-muted',pair.label[lang()]||pair.label.en));
        item.append(el('p','rsif-muted',(pair.note[lang()]||pair.note.en)+' · '+t('relationDistance')+': '+Number(pair.index_distance_km).toFixed(2)+' km'));
        if(pair.sources.length){const ul=el('ul','rsif-source-list');pair.sources.forEach(s=>{const u=safeURL(s.url);if(!u)return;const li=el('li');const a=el('a','',s.title);a.href=u;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li);});item.append(ul);}
        const view=el('button','rsif-action',t('viewRelated'));view.type='button';view.addEventListener('click',()=>{
          state.selected=other.id;state.query='';state.type='';state.country='';state.relation='all';state.auditFilter='all';
          const position=state.data.records.findIndex(x=>x.id===other.id);state.limit=Math.max(32,Math.ceil((position+1)/32)*32);
          $('rsif-search').value='';$('rsif-type').value='';$('rsif-country').value='';$('rsif-rel').value='all';$('rsif-audit').value='all';renderList();renderDetail();$('rsif-detail').scrollTop=0;
        });item.append(view);group.append(item);
      }target.append(group);
    }
    const facts=factsFor(r.id);if(facts.length){const sec=el('section','rsif-info rsif-facts');sec.append(el('h4','',t('factTitle')));
      facts.forEach(f=>{const block=el('div','rsif-fact');block.append(el('p','',f.claim[lang()]||f.claim.en));const u=safeURL(f.source.url);if(u){const link=el('a','',f.source.title);link.href=u;link.target='_blank';link.rel='noopener noreferrer';block.append(link);}sec.append(block);});
      sec.append(el('p','rsif-muted',t('sourceScope')));target.append(sec);
    }
    const ev=auditFor(r.id);if(ev){const sec=el('section','rsif-info rsif-audit');sec.append(el('h4','',t('auditTitle')));sec.append(el('p','rsif-muted',ev.claim[lang()]||ev.claim.en));const u=safeURL(ev.source.url);if(u){const a=el('a','rsif-source-review',ev.source.title);a.href=u;a.target='_blank';a.rel='noopener noreferrer';sec.append(a);}if(ev.scope_note)sec.append(el('small','rsif-muted',ev.scope_note));sec.append(el('p','rsif-muted',t('auditNotice')));target.append(sec);}
    const outstanding=state.audit?.pending_review?.find(x=>x.record_id===r.id);if(outstanding){const note=el('section','rsif-info rsif-review-queue');note.append(el('h4','',t('auditQueue')),el('p','rsif-muted',lang()==='fa'?outstanding.reason_fa:t('auditNotListed')));target.append(note);}
    const pending=el('section','rsif-info rsif-pending');pending.append(el('h4','',t('constraints')),el('p','',t('constraintsNotScoped')));target.append(pending);
  }
  function close(){if(dlg.open)dlg.close();trigger.setAttribute('aria-expanded','false');if(state.lastFocus?.isConnected)state.lastFocus.focus();}
  async function open(){state.lastFocus=d.activeElement;trigger.setAttribute('aria-expanded','true');dlg.showModal();resetTranslations();$('rsif-loading').hidden=false;$('rsif-error').hidden=true;
    try{await load();resetTranslations();if(!state.selected&&state.data.records.length)state.selected=state.data.records[0].id;resetTranslations();}
    catch(err){$('rsif-error').textContent=t('fail')+': '+String(err.message||err);$('rsif-error').hidden=false;}
    finally{$('rsif-loading').hidden=true;}
  }
  trigger.addEventListener('click',open);$('rsif-close').addEventListener('click',close);dlg.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');});
  $('rsif-search').addEventListener('input',e=>{state.query=e.target.value;state.limit=32;renderList();renderDetail();});
  $('rsif-type').addEventListener('change',e=>{state.type=e.target.value;state.limit=32;renderList();renderDetail();});
  $('rsif-country').addEventListener('change',e=>{state.country=e.target.value;state.limit=32;renderList();renderDetail();});
  $('rsif-rel').addEventListener('change',e=>{state.relation=e.target.value;state.limit=32;renderList();renderDetail();});
  $('rsif-audit').addEventListener('change',e=>{state.auditFilter=e.target.value;state.limit=32;renderList();renderDetail();});
  $('rsif-more').addEventListener('click',()=>{state.limit+=32;renderList();});
  // Existing language toggle updates <html lang>; update this dialog without changing global language behavior.
  new MutationObserver(m=>{if(m.some(x=>x.attributeName==='lang'))resetTranslations();}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
  global.RASPEHR_INFRA_BANK={open,close,getRecordCount:()=>state.data?.records.length||0,getRelationshipCount:()=>state.review?.reviewed_pairs.length||0,getSourceReviewedCount:()=>state.audit?.reviewed_count||0,getPendingReviewCount:()=>state.audit?.pending_review?.length||0};
})(window);
