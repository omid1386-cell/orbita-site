/* RASPEHR — Package C mission catalogue: stable IDs, curated programs, selected launch
   history and source snapshots. No client-side live API requests. */
(function (global) {
  'use strict';
  if (global.RASPEHR_PROFILE_EMBEDDED) return;
  const doc = global.document;
  const el = id => doc.getElementById(id);
  const dialog = el('raspehrMissionBankDialog');
  const trigger = el('raspehrMissionBankBtn');
  if (!dialog || !trigger) return;
  const t = {
    fa: {title:'بانک مأموریت‌های فضایی',sub:'مأموریت‌ها، پرتاب‌های منتخب تاریخی و برنامه‌های پرتاب',search:'نام مأموریت، پرتابگر، اپراتور یا پایگاه…',
      all:'همه',mission:'مأموریت‌ها و برنامه‌ها',historical_launch:'پرتاب‌های تاریخی',scheduled_launch:'برنامه پرتاب',
      year:'سال',country:'کشور یا کد کشور',rocket:'پرتابگر',operator:'اپراتور',site:'پایگاه',missionType:'نوع مأموریت',countryName:'کشور محل',countryOfOperator:'کشور اپراتور',cost:'هزینه ثبت‌شده',launchTime:'ساعت پرتاب',analysis:'توضیح رویداد',status:'وضعیت',
      any:'همه موارد',result:'رکورد',loading:'در حال دریافت بانک مأموریت‌ها…',error:'بارگذاری بانک مأموریت‌ها ناموفق بود.',retry:'تلاش دوباره',
      empty:'رکوردی با این فیلترها پیدا نشد.',clear:'پاک‌کردن فیلترها',detail:'اطلاعات رکورد',select:'یک رکورد را برای مشاهده جزئیات انتخاب کنید.',
      next:'بعدی',prev:'قبلی',close:'بستن',more:'مشاهده موارد بیشتر',source:'منبع داده',date:'تاریخ ثبت‌شده',precision:'دقت زمان',
      snapshot:'آخرین داده برنامه پرتاب',stale:'اطلاعات برنامه پرتاب به‌روز نیست؛ زمان‌ها و نتایج را پیش از استناد بررسی کنید.',
      coverage:'پوشش این بانک گزیده است؛ نبود رکورد به معنی نبود مأموریت واقعی نیست.',
      caution:'موعد این پرتاب گذشته، اما نتیجه آن در داده‌های فعلی تأیید نشده است.',
      scheduled:'برنامه‌ریزی‌شده (نه نتیجه قطعی)',absent:'در آخرین فهرست برنامه‌ها نیست؛ نتیجه مشخص نشده',
      success:'موفق',failure:'ناموفق',unknown:'نامشخص',operational:'عملیاتی',development:'در توسعه',cruise:'در مسیر',deployment:'استقرار',upcoming:'آتی/برنامه‌ریزی‌شده',partial:'موفقیت جزئی',
      summary:'شرح مأموریت',orbit:'مدار / مقصد',noValue:'ثبت نشده',siteDossier:'مشاهده شناسنامه پایگاه',
      exact:'زمان ثبت‌شده با دقت ساعت/دقیقه',day:'روز',month:'ماه',yearOnly:'سال',notExact:'زمان تقریبی یا بدون جزئیات',
      newTab:'بازکردن پیوند مأموریت',filters:'فیلترهای بانک',recordKind:'نوع رکورد',timeNote:'زمان پرتاب اعلامی است؛ وقوع پرتاب را تأیید نمی‌کند.',
      counts:'پوشش داده',records:'رکورد',allTypes:'همه گونه‌ها',dateOrder:'جدیدترین تاریخ',nameOrder:'نام مأموریت',sort:'مرتب‌سازی'},
    en: {title:'Space mission catalogue',sub:'Space programs, selected historical launches and launch schedules',search:'Search mission, vehicle, operator or launch site…',
      all:'All',mission:'Missions & programs',historical_launch:'Selected launch history',scheduled_launch:'Launch schedules',
      year:'Year',country:'Country / code',rocket:'Vehicle',operator:'Operator',site:'Launch site',missionType:'Mission type',countryName:'Launch country',countryOfOperator:'Operator country',cost:'Recorded cost',launchTime:'Launch time',analysis:'Event notes',status:'Status',any:'Any',
      result:'records',loading:'Loading the mission catalogue…',error:'Unable to load the mission catalogue.',retry:'Retry',empty:'No matching records.',clear:'Clear filters',
      detail:'Record details',select:'Choose a record to see details.',next:'Next',prev:'Previous',close:'Close',more:'Load more',source:'Data source',date:'Recorded date',precision:'Date precision',snapshot:'Schedule snapshot updated',stale:'The launch schedule is stale; check dates and outcomes before relying on them.',
      coverage:'This is a selected dataset, not an exhaustive global mission history.',caution:'The scheduled date has passed; launch outcome is not confirmed by this dataset.',scheduled:'Scheduled (not an outcome)',absent:'Not in latest feed; outcome unknown',
      success:'Success',failure:'Failure',unknown:'Unverified',operational:'Operational',development:'Development',cruise:'In transit',deployment:'Deployment',upcoming:'Planned',partial:'Partial success',
      summary:'Summary',orbit:'Orbit / destination',noValue:'Not recorded',siteDossier:'Open launch-site dossier',exact:'Hour / minute',day:'Day',month:'Month',yearOnly:'Year',notExact:'Approximate/unknown',newTab:'Open mission link',filters:'Catalogue filters',recordKind:'Record kind',timeNote:'A scheduled time does not prove the launch took place.',counts:'Coverage',records:'records',allTypes:'All types',dateOrder:'Newest dated first',nameOrder:'Mission name',sort:'Sort'},
    ar: {title:'فهرس المهام الفضائية',sub:'البرامج والرحلات التاريخية المختارة وجداول الإطلاق',search:'البحث عن المهمة أو الصاروخ أو المشغّل أو الموقع…',
      all:'الكل',mission:'المهمات والبرامج',historical_launch:'الإطلاقات التاريخية المختارة',scheduled_launch:'جداول الإطلاق',year:'السنة',country:'الدولة/رمزها',rocket:'الصاروخ',operator:'المشغّل',site:'موقع الإطلاق',missionType:'نوع المهمة',countryName:'بلد الإطلاق',countryOfOperator:'بلد المشغّل',cost:'التكلفة المسجلة',launchTime:'ساعة الإطلاق',analysis:'ملاحظات الحدث',status:'الحالة',any:'الكل',result:'سجل',loading:'جار تحميل الفهرس…',error:'تعذر تحميل فهرس المهام.',retry:'أعد المحاولة',empty:'لا توجد نتائج.',clear:'مسح المرشحات',detail:'تفاصيل السجل',select:'اختر سجلاً لعرض التفاصيل.',next:'التالي',prev:'السابق',close:'إغلاق',more:'عرض المزيد',source:'مصدر البيانات',date:'التاريخ المسجل',precision:'دقة التاريخ',snapshot:'تحديث جدول الإطلاق',stale:'جدول الإطلاق قديم، تحقّق من المواعيد والنتائج.',coverage:'البيانات مختارة وليست سجلاً عالمياً شاملاً.',caution:'مضى موعد الإطلاق لكن النتيجة لم تؤكَّد.',scheduled:'مجدول وليس نتيجة',absent:'غير موجود في أحدث لقطة؛ النتيجة غير معروفة',success:'نجاح',failure:'فشل',unknown:'غير معروف',operational:'تشغيلي',development:'قيد التطوير',cruise:'في الرحلة',deployment:'نشر',upcoming:'مخطط',partial:'نجاح جزئي',summary:'الملخص',orbit:'المدار / الوجهة',noValue:'غير مسجل',siteDossier:'ملف موقع الإطلاق',exact:'الساعة/الدقيقة',day:'يوم',month:'شهر',yearOnly:'سنة',notExact:'تقريبي/غير معلوم',newTab:'فتح رابط المهمة',filters:'مرشحات الفهرس',recordKind:'نوع السجل',timeNote:'الموعد المعلن لا يؤكد حدوث الإطلاق.',counts:'التغطية',records:'سجل',allTypes:'كل الأنواع',dateOrder:'الأحدث أولاً',nameOrder:'اسم المهمة',sort:'الترتيب'}
  };
  const extraT={
    fa:{upcomingToggle:'پرتاب‌های پیش‌رو',upcomingHint:'۳ مورد نزدیک · جزئیات',filterHint:'تصفیه سریع نتایج',advanced:'فیلترهای تخصصی بیشتر',resultsLabel:'نتایج مطابق فیلترها',coverageToggle:'پوشش داده و محدودیت‌ها',backToList:'بازگشت به فهرست',activeFilters:'فیلترهای فعال',orbitFilter:'مدار یا مقصد',typeFilter:'نوع مأموریت',allOrbits:'همه مدارها',allCategories:'همه نوع مأموریت‌ها',oldest:'قدیمی‌ترین تاریخ',nearDate:'نزدیک‌ترین زمان آتی',recent:'پرتاب‌های پیش‌رو از داده ثبت‌شده',update:'بررسی به‌روزرسانی',offline:'اتصال تازه‌سازی در دسترس نیست؛ آخرین اطلاعات ذخیره‌شده نمایش داده می‌شود.',checked:'آخرین بررسی در مرورگر',imageReview:'تصویر این پروژه در حال بازبینی است.',share:'پیوند مستقیم',copied:'پیوند کپی شد',copyFailed:'پیوند را از نوار نشانی کپی کنید',mega:'پرتاب‌های منظومه',megaExpand:'نمایش پرتاب‌ها',noLaunch:'پرتاب آینده با زمان دقیق در داده موجود یافت نشد.',precisionCaution:'زمان‌های تقریبی برای شمارش معکوس دقیق استفاده نمی‌شوند.',unknownSite:'پیوند پایگاه برای این پرونده هنوز مشخص نیست.',currentSnapshot:'این اطلاعات از آخرین فایل منتشرشده دریافت شده است؛ لزوماً لحظه‌ای نیست.',updated:'به‌روزرسانی انجام شد'},
    en:{upcomingToggle:'Upcoming launches',upcomingHint:'Next 3 · expand to view',filterHint:'Refine results',advanced:'Advanced filters',resultsLabel:'Matching results',coverageToggle:'Data coverage and limitations',backToList:'Back to results',activeFilters:'Active filters',orbitFilter:'Orbit / destination',typeFilter:'Mission category',allOrbits:'All orbits',allCategories:'All mission categories',oldest:'Oldest dated first',nearDate:'Nearest upcoming date',recent:'Upcoming launches in the published snapshot',update:'Check for updates',offline:'Refresh unavailable; showing previously stored data.',checked:'Last checked in browser',imageReview:'This project image is under review.',share:'Share record',copied:'Link copied',copyFailed:'Copy the link from the address bar',mega:'Constellation launches',megaExpand:'Show launches',noLaunch:'No upcoming precisely dated launch in the available data.',precisionCaution:'Approximate dates are not used for exact countdowns.',unknownSite:'No verified launch-site link for this record.',currentSnapshot:'From the latest published snapshot; not necessarily real-time.',updated:'Catalogue updated'},
    ar:{upcomingToggle:'الإطلاقات القادمة',upcomingHint:'أقرب ٣ مواعيد · عرض التفاصيل',filterHint:'تصفية النتائج',advanced:'مرشحات متقدمة',resultsLabel:'النتائج المطابقة',coverageToggle:'تغطية البيانات وحدودها',backToList:'العودة إلى القائمة',activeFilters:'المرشحات النشطة',orbitFilter:'المدار أو الوجهة',typeFilter:'نوع المهمة',allOrbits:'جميع المدارات',allCategories:'جميع أنواع المهمات',oldest:'الأقدم أولاً',nearDate:'أقرب موعد قادم',recent:'الإطلاقات القادمة في أحدث ملف منشور',update:'التحقق من التحديثات',offline:'تعذر التحديث؛ تُعرض آخر بيانات محفوظة.',checked:'آخر فحص في المتصفح',imageReview:'صورة المشروع قيد المراجعة.',share:'مشاركة السجل',copied:'تم نسخ الرابط',copyFailed:'انسخ الرابط من شريط العنوان',mega:'إطلاقات المنظومة',megaExpand:'عرض الإطلاقات',noLaunch:'لا يوجد إطلاق قادم بتوقيت دقيق في البيانات.',precisionCaution:'لا تُستخدم التواريخ التقريبية لعدّ تنازلي دقيق.',unknownSite:'رابط موقع الإطلاق غير محدد.',currentSnapshot:'من آخر ملف منشور، وليس بالضرورة مباشراً.',updated:'تم تحديث الفهرس'}
  };
  const state = {data:null, promise:null, tab:'all',query:'', year:'', country:'', status:'', rocket:'',operator:'',site:'',orbit:'',missionType:'',sort:'newest', shown:24, selected:'',detailOpen:false,lastFocus:null, fetchedAt:0, expandedGroups:new Set(), refreshTimer:0};
  function lang() { let value=doc.documentElement.lang||'fa';try{value=global.localStorage?.getItem('orbita_lang')||value;}catch(e){}return t[value]?value:'fa'; }
  function word(key) {return extraT[lang()]?.[key]||t[lang()][key]||t.fa[key]||key;}
  function q(id){return el('rsmb-'+id);}
  function str(value){return value==null?'':String(value).trim();}
  function norm(value){return str(value).toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670]/g,'').replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\s\u200c_-]+/g,' ').trim();}
  function name(row){const x=row.name||{};return str(x[lang()]||x.fa||x.en)||word('unknown');}
  function operator(row){const x=row.operator||{};return str(x[lang()]||x.en||x.fa)||'';}
  function humanDate(row){const d=str(row.date);if(!d)return word('noValue');const p=row.precision;
    if(p==='year')return d.slice(0,4)+' · '+word('yearOnly');
    if(p==='month')return d.slice(0,7)+' · '+word('month');
    if(p==='day')return d.slice(0,10);
    if(/T/.test(d)){if(p==='quarter')return d.slice(0,4)+' · '+word('notExact');
      return d.slice(0,16).replace('T',' ')+' UTC';}
    return d;
  }
  function effectiveStatus(row){if(row.kind==='scheduled_launch'){
      if(row.in_current_feed===false)return word('absent');
      const d=Date.parse(row.date);if(Number.isFinite(d)&&d<Date.now()-24*60*60*1000)return word('caution');
      return word('scheduled')+(row.status?' · '+row.status:'');
    }
    return word(row.status)||row.status||word('unknown');
  }
  function kindName(row){return word(row.kind);}
  function make(tag,cls,txt){const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function appendText(node,tag,cls,text){const e=make(tag,cls,text);node.appendChild(e);return e;}
  function sourceFreshness(){const s=state.data?.snapshots?.global_utc;const d=Date.parse(s||'');return Number.isFinite(d)&&Date.now()-d>48*3600*1000;}
  function relevantText(row){return norm([row.id,row.name?.fa,row.name?.en,row.name?.ar,row.operator?.fa,row.operator?.en,row.rocket,row.orbit,row.site,row.pad,row.location,row.country,row.country_code,row.operator_country_code,row.mission_type?.fa,row.mission_type?.en,row.date,row.status,row.site_id,row.summary?.fa,row.summary?.en].join(' '));}
  function year(row){return str(row.date).slice(0,4);}
  function comparableDate(row){const s=str(row.date);const p=row.precision;
    if(!/^\d{4}(-\d{2}(-\d{2})?)?/.test(s))return null;
    // Date comparison is internal; approximate precision is still clearly labelled.
    const m=s.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
    if(!m)return null;
    const ts=Date.UTC(+m[1],+(m[2]||1)-1,+(m[3]||1));return Number.isFinite(ts)?ts:null;
  }
  function missionCategory(row){return norm(row.mission_type?.en||row.mission_type?.fa);}
  function constellation(row){if(row.kind!=='scheduled_launch'&&row.kind!=='historical_launch')return '';
    const title=str(row.name?.en||row.name?.fa);
    for(const [key,re] of [['Starlink',/starlink/i],['OneWeb',/oneweb/i],['Kuiper',/kuiper/i],['Qianfan',/qianfan|thousand sails/i],['Guowang',/guowang|sat[ -]?net/i]])if(re.test(title))return key;
    return '';
  }
  function filterRows(){let rows=state.data?.records||[];const search=norm(state.query), country=norm(state.country), rocket=norm(state.rocket),operator=norm(state.operator), site=norm(state.site);
    rows=rows.filter(row=>{
      if(state.orbit&&!norm(row.orbit).includes(norm(state.orbit)))return false;
      if(state.missionType&&!missionCategory(row).includes(norm(state.missionType)))return false;
      if(state.tab!=='all'&&row.kind!==state.tab)return false;
      if(state.year&&year(row)!==state.year)return false;
      if(state.status==='success'&&!(row.status==='success'&&row.kind!=='scheduled_launch'))return false;
      if(state.status==='failure'&&!(row.status==='failure'&&row.kind!=='scheduled_launch'))return false;
      if(state.status==='unverified'&&!(row.kind==='scheduled_launch'||row.status==='unknown'))return false;
      if(country&&!norm([row.country,row.country_code,row.operator_country_code,row.location].join(' ')).includes(country))return false;
      if(rocket&&!norm(row.rocket).includes(rocket))return false;
      if(operator&&!norm([row.operator?.fa,row.operator?.en].join(' ')).includes(operator))return false;
      if(site&&!norm([row.site,row.site_id,row.pad].join(' ')).includes(site))return false;
      return !search||relevantText(row).includes(search);
    });
    rows.sort((a,b)=>{
      if(state.sort==='name')return name(a).localeCompare(name(b),lang());
      const da=comparableDate(a),db=comparableDate(b);
      if(state.sort==='near'){
        const now=Date.now(), precise=x=>['day','hour','minute','second'].includes(x.precision);
        const fa=da!=null&&da>=now&&precise(a)?da:Infinity,fb=db!=null&&db>=now&&precise(b)?db:Infinity;
        return fa-fb||a.id.localeCompare(b.id);
      }
      if(da==null)return 1;if(db==null)return -1;
      return (state.sort==='oldest'?da-db:db-da)||a.id.localeCompare(b.id);
    });
    return rows;
  }
  function bindLabels(){
    dialog.dir=lang()==='en'?'ltr':'rtl';dialog.lang=lang();
    const entryLabel=trigger.querySelector('.rsmb-entry-label');if(entryLabel)entryLabel.textContent=word('title');
    const nodes=dialog.querySelectorAll('[data-rsmb-label]');nodes.forEach(node=>{const label=node.dataset.rsmbLabel;if(label)node.textContent=word(label);});
    q('search').placeholder=word('search');
    const opts=q('status').options;if(opts.length>=4){opts[0].textContent=word('any');opts[1].textContent=word('success');opts[2].textContent=word('failure');opts[3].textContent=word('unknown');}
    const sortOpts=q('sort').options;
    for(const o of sortOpts){o.textContent=word(({newest:'dateOrder',oldest:'oldest',near:'nearDate',name:'nameOrder'})[o.value]||'sort');}
    for(const id of ['orbit','missionType']){const elem=q(id);if(elem){const k=id==='orbit'?'allOrbits':'allCategories';elem.setAttribute('aria-label',word(id==='orbit'?'orbitFilter':'typeFilter'));const first=elem.querySelector('option');if(first)first.textContent=word(k);}}
    if(q('refresh'))q('refresh').textContent=word('update');
  }
  function renderTabs(){const tabs=q('tabs');tabs.replaceChildren();for(const key of ['all','mission','historical_launch','scheduled_launch']){
    const n=state.data?.records.filter(r=>key==='all'||r.kind===key).length||0;
    const btn=make('button','rsmb-tab'+(state.tab===key?' is-active':''),word(key)+' · '+n);btn.type='button';btn.dataset.kind=key;
    btn.setAttribute('aria-pressed',String(state.tab===key));tabs.appendChild(btn);
  }}
  function renderYears(){const node=q('year');const selected=state.year;const years=[...new Set((state.data?.records||[]).map(year).filter(x=>/^\d{4}$/.test(x)))].sort((a,b)=>b.localeCompare(a));
    node.replaceChildren(new Option(word('any'),''));years.forEach(y=>node.add(new Option(y,y)));node.value=years.includes(selected)?selected:'';state.year=node.value;
  }
  function renderCategoryOptions(){
    for(const [key,arr] of [['orbit',[...new Set((state.data?.records||[]).map(r=>str(r.orbit)).filter(Boolean))]],['missionType',[...new Set((state.data?.records||[]).map(r=>str(r.mission_type?.en||r.mission_type?.fa)).filter(Boolean))]]]){
      const node=q(key);if(!node)continue;
      const value=state[key];node.replaceChildren(new Option(word(key==='orbit'?'allOrbits':'allCategories'),''));
      arr.sort((a,b)=>a.localeCompare(b)).forEach(x=>node.add(new Option(x,x)));
      node.value=arr.includes(value)?value:'';state[key]=node.value;
    }
  }
  function renderFilters(){q('type').value=state.tab;q('country').value=state.country;q('rocket').value=state.rocket;q('operator').value=state.operator;q('site').value=state.site;q('status').value=state.status;q('sort').value=state.sort;q('search').value=state.query;
    if(q('orbit'))q('orbit').value=state.orbit;if(q('missionType'))q('missionType').value=state.missionType;
  }
  function renderActiveFilters(){
    const box=q('active-filters');if(!box)return;box.replaceChildren();
    const fields=[['year','year'],['country','country'],['rocket','rocket'],['operator','operator'],['site','site'],['orbit','orbitFilter'],['missionType','typeFilter'],['status','status']];
    let count=0;for(const [key,label] of fields){if(!state[key])continue;count++;
      const chip=make('button','rsmb-filter-chip',word(label)+': '+state[key]+' ×');chip.type='button';chip.dataset.clearField=key;
      chip.setAttribute('aria-label',word('clear')+' '+word(label));box.appendChild(chip);
    }
    box.hidden=!count;
  }
  function setDetailOpen(open,focus=false){
    state.detailOpen=!!open;
    dialog.classList.toggle('rsmb-detail-open',state.detailOpen);
    const pane=q('detail'),scrim=q('detail-scrim');
    pane.setAttribute('aria-hidden',String(!state.detailOpen));scrim.hidden=!state.detailOpen;
    if(state.detailOpen){pane.scrollTop=0;if(focus)q('detail-close')?.focus();}
    else if(focus)q('search')?.focus();
  }
  function recordButton(row){
    const btn=make('button','rsmb-record'+(state.selected===row.id?' is-selected':''));btn.type='button';btn.dataset.recordId=row.id;
    btn.setAttribute('aria-pressed',String(state.selected===row.id));
    const top=make('div','rsmb-record-head');appendText(top,'strong','rsmb-record-name',name(row));appendText(top,'span','rsmb-kind',kindName(row));btn.appendChild(top);
    const meta=make('div','rsmb-record-meta');appendText(meta,'span','',humanDate(row));appendText(meta,'span','',str(row.rocket)||word('noValue'));btn.appendChild(meta);
    return btn;
  }
  function renderList(){if(!state.data)return;const results=filterRows();q('count').textContent=results.length.toLocaleString(lang());const list=q('list');list.replaceChildren();
    if(!results.length){state.selected='';setDetailOpen(false);appendText(list,'p','rsmb-empty',word('empty'));q('more').hidden=true;renderDetail();return;}
    if(!results.some(x=>x.id===state.selected))state.selected=results[0].id;
    // Group only in presentation; every mission/launch keeps its unique ID.
    const groups=new Map();for(const r of results){const k=constellation(r);if(k){if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}}
    const seen=new Set(),display=[];
    for(const r of results){const key=constellation(r);if(key&&groups.get(key).length>=3){if(!seen.has(key)){seen.add(key);display.push({key,rows:groups.get(key)});}continue;}display.push(r);}
    const visible=display.slice(0,state.shown);
    const pinned=results.find(r=>r.id===state.selected);
    if(pinned&&!visible.some(x=>(x.rows||[x]).some(r=>r.id===pinned.id)))visible.unshift(pinned);
    for(const item of visible){
      if(!item.rows){list.appendChild(recordButton(item));continue;}
      const details=make('details','rsmb-mega');details.dataset.group=item.key;
      details.open=state.expandedGroups.has(item.key)||item.rows.some(r=>r.id===state.selected);
      const summary=make('summary','rsmb-mega-summary');
      appendText(summary,'strong','',item.key);appendText(summary,'span','',word('mega')+' · '+item.rows.length.toLocaleString(lang()));details.appendChild(summary);
      const body=make('div','rsmb-mega-rows');item.rows.forEach(r=>body.appendChild(recordButton(r)));details.appendChild(body);
      details.addEventListener('toggle',()=>{if(details.open)state.expandedGroups.add(item.key);else state.expandedGroups.delete(item.key);});
      list.appendChild(details);
    }
    q('more').hidden=display.length<=state.shown;q('more').textContent=word('more')+' ('+Math.min(Math.max(display.length-state.shown,0),24).toLocaleString(lang())+')';
    renderDetail();renderActiveFilters();
  }
  // Package E: on-demand, persisted *observations* of LL2 schedule changes.
  // A snapshot on its own is not evidence of a historical postponement.
  const SCHEDULE_HISTORY_URL='data/launch_schedule_history_v1.json?v=e-20261211';
  const SCHEDULE_HISTORY_KEY='raspehr_schedule_history_v1_last_valid';
  const scheduleHistory={data:null, loading:null, checkedAt:0, offline:false};
  const historyT={
    fa:{title:'تاریخچه تغییر زمان پرتاب',hint:'تغییرات ثبت‌شده از زمان فعال‌شدن پایش؛ نه تمام تعویق‌های تاریخی.',pending:'در حال دریافت تاریخچه…',empty:'از آغاز پایش، تغییر زمان ثبت‌شده‌ای برای این پرتاب وجود ندارد.',failed:'تاریخچه در دسترس نیست.',offline:'نسخه ذخیره‌شده نمایش داده می‌شود؛ ممکن است قدیمی باشد.',detected:'زمان مشاهده تغییر',initial:'زمان قبلی',latest:'زمان جدید',later:'انتقال به زمان دیرتر',earlier:'انتقال به زمان زودتر',undetermined:'زمان اعلامی تغییر کرده',detailChange:'جزئیات ساعت تغییر کرده، اما دقت منبع این تغییر را تأیید نمی‌کند',precision:'فقط دقت اعلام زمان تغییر کرده',cause:'علت تغییر اعلام نشده است.',source:'منبع',count:'تغییر زمانی'},
    en:{title:'Launch schedule history',hint:'Changes observed since monitoring was enabled, not an exhaustive postponement history.',pending:'Loading schedule history…',empty:'No time changes have been observed for this launch since monitoring began.',failed:'Schedule history unavailable.',offline:'Showing a cached snapshot that may be outdated.',detected:'Change detected',initial:'Previous value',latest:'New value',later:'Rescheduled later',earlier:'Rescheduled earlier',undetermined:'Published schedule changed',detailChange:'Clock detail changed beyond the stated precision',precision:'Only declared time precision changed',cause:'Reason for the change not provided.',source:'Source',count:'time changes'},
    ar:{title:'سجل تغير مواعيد الإطلاق',hint:'التغييرات المرصودة منذ بدء التسجيل، وليس جميع التأجيلات السابقة.',pending:'جار تحميل السجل…',empty:'لم تُرصد تغييرات للموعد منذ بدء التسجيل.',failed:'السجل غير متاح.',offline:'تُعرض نسخة مخزنة قد تكون قديمة.',detected:'وقت رصد التغيير',initial:'الموعد السابق',latest:'الموعد الجديد',later:'تأخير الموعد',earlier:'تقديم الموعد',undetermined:'تغير الموعد المنشور',detailChange:'تغيّر الوقت التفصيلي بما يتجاوز الدقة المعلنة',precision:'تغيرت دقة الموعد فقط',cause:'سبب التغيير غير معلن.',source:'المصدر',count:'تغييرات الموعد'}
  };
  function hw(key){return historyT[lang()]?.[key]||historyT.fa[key]||key;}
  function validateScheduleHistory(data){
    if(!data || data.schema_version!==1 || !Array.isArray(data.events) || typeof data.observations!=='object' || !data.observations)throw new Error('Invalid launch schedule history');
    const ids=new Set();
    for(const ev of data.events){if(!ev || !ev.id || !ev.mission_id || ids.has(ev.id) || !['time_change','precision_change','detail_change'].includes(ev.type))throw new Error('Invalid history event');ids.add(ev.id);}
    return data;
  }
  function cachedScheduleHistory(){try{return validateScheduleHistory(JSON.parse(global.localStorage?.getItem(SCHEDULE_HISTORY_KEY)||'null'));}catch(e){return null;}}
  function loadScheduleHistory(){
    if(scheduleHistory.loading)return scheduleHistory.loading;
    if(scheduleHistory.data&&Date.now()-scheduleHistory.checkedAt<15*60*1000)return Promise.resolve(scheduleHistory.data);
    scheduleHistory.loading=global.fetch(SCHEDULE_HISTORY_URL,{cache:'no-store'})
      .then(r=>{if(!r.ok)throw new Error('History HTTP '+r.status);return r.json();})
      .then(data=>{validateScheduleHistory(data);scheduleHistory.data=data;scheduleHistory.checkedAt=Date.now();scheduleHistory.offline=false;
        try{global.localStorage?.setItem(SCHEDULE_HISTORY_KEY,JSON.stringify(data));}catch(e){}return data;})
      .catch(err=>{console.warn('[RASPEHR schedule history]',err);scheduleHistory.data=scheduleHistory.data||cachedScheduleHistory();scheduleHistory.offline=true;return scheduleHistory.data;})
      .finally(()=>{scheduleHistory.loading=null;});
    return scheduleHistory.loading;
  }
  function displayScheduleTime(raw,precision){
    const v=str(raw),p=str(precision);
    if(!v)return word('noValue');
    if(p==='year')return v.slice(0,4);
    if(p==='month')return v.slice(0,7);
    if(p==='day')return v.slice(0,10);
    if(p==='hour')return v.slice(0,13).replace('T',' ') + ':00 UTC';
    if(p==='minute')return v.slice(0,16).replace('T',' ')+' UTC';
    if(p==='second')return v.slice(0,19).replace('T',' ')+' UTC';
    return v;
  }
  function fillHistoryCard(card,missionId){
    const summary=card.querySelector('summary');const area=card.querySelector('.rsmb-history-body');
    if(!summary||!area)return;
    area.replaceChildren();
    if(!scheduleHistory.data){appendText(area,'p','rsmb-history-empty',hw('failed'));return;}
    const events=scheduleHistory.data.events.filter(e=>e.mission_id===missionId).slice().reverse();
    const shifted=events.filter(e=>e.type==='time_change');
    summary.textContent=hw('title')+' · '+shifted.length.toLocaleString(lang())+' '+hw('count');
    appendText(area,'p','rsmb-history-note',hw('hint'));
    if(scheduleHistory.offline)appendText(area,'p','rsmb-history-warning',hw('offline'));
    if(!events.length){appendText(area,'p','rsmb-history-empty',hw('empty'));return;}
    const timeline=make('ol','rsmb-history-timeline');
    for(const ev of events){
      const li=make('li','rsmb-history-event');
      const heading=ev.type==='precision_change'?hw('precision'):ev.type==='detail_change'?hw('detailChange'):(ev.direction==='later'?hw('later'):ev.direction==='earlier'?hw('earlier'):hw('undetermined'));
      appendText(li,'strong','rsmb-history-event-title',heading);
      const rows=make('div','rsmb-history-dates');
      for(const [caption,value,precision] of [[hw('initial'),ev.old_net,ev.old_precision],[hw('latest'),ev.new_net,ev.new_precision]]){
        const block=make('div','rsmb-history-date');appendText(block,'small','',caption);
        const v=appendText(block,'bdi','',displayScheduleTime(value,precision));v.dir='ltr';rows.appendChild(block);
      }
      li.appendChild(rows);
      appendText(li,'p','rsmb-history-detected',hw('detected')+': '+str(ev.detected_utc).replace('T',' ').replace('Z',' UTC'));
      appendText(li,'p','rsmb-history-source',hw('source')+': '+str(ev.source));
      appendText(li,'p','rsmb-history-cause',hw('cause'));
      timeline.appendChild(li);
    }
    area.appendChild(timeline);
  }
  function insertHistoryCard(node, row){
    if(row.kind!=='scheduled_launch')return;
    const card=make('details','rsmb-history');
    const summary=make('summary','rsmb-history-summary',hw('title'));
    card.appendChild(summary);
    const body=make('div','rsmb-history-body');card.appendChild(body);
    card.addEventListener('toggle',()=>{
      if(!card.open)return;
      if(!scheduleHistory.data)appendText(body,'p','rsmb-history-empty',hw('pending'));
      loadScheduleHistory().then(()=>{if(card.isConnected&&card.open)fillHistoryCard(card,row.id);});
    });
    node.appendChild(card);
  }
  function renderDetail(){const node=q('detail-body');node.replaceChildren();const row=state.data?.records.find(r=>r.id===state.selected);if(!row){appendText(node,'p','rsmb-empty',word('select'));return;}
    appendText(node,'div','rsmb-detail-type',kindName(row));appendText(node,'h3','rsmb-detail-title',name(row));
    const en=str(row.name?.en);if(en&&en!==name(row))appendText(node,'p','rsmb-detail-en',en);
    appendText(node,'p','rsmb-detail-status',effectiveStatus(row));
    if(row.kind==='scheduled_launch')appendText(node,'p','rsmb-caution',word('timeNote'));
    if(row.image&&/^assets\/img\/missions\/[a-zA-Z0-9._-]+$/.test(row.image)){
      const img=make('img','rsmb-detail-img');img.src=row.image;img.alt=name(row);img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove(),{once:true});node.appendChild(img);
    }
    else if(row.image_needs_review || row.kind==='mission'){
      const placeholder=make('div','rsmb-image-placeholder');
      placeholder.setAttribute('role','img');placeholder.setAttribute('aria-label',word('imageReview'));
      appendText(placeholder,'span','','◌');appendText(placeholder,'small','',word('imageReview'));node.appendChild(placeholder);
    }
    const actions=make('div','rsmb-actions');
    const share=make('button','rsmb-share',word('share'));share.type='button';share.addEventListener('click',async()=>{
      const url=new URL(global.location.href);url.searchParams.set('raspehr_mission',row.id);url.searchParams.delete('raspehr_missions');
      try{await global.navigator.clipboard.writeText(url.href);share.textContent=word('copied');}
      catch(e){share.textContent=word('copyFailed');}
    });actions.appendChild(share);node.appendChild(actions);
    const grid=make('dl','rsmb-metadata');
    const pairs=[['date',humanDate(row)],['precision',row.precision==='year'?word('yearOnly'):row.precision==='day'?word('day'):row.precision==='month'?word('month'):row.precision==='hour'||row.precision==='minute'||row.precision==='second'?word('exact'):word('notExact')],['rocket',row.rocket],['missionType',str(row.mission_type?.[lang()]||row.mission_type?.fa||row.mission_type?.en)],['operator',operator(row)],['site',row.site],['countryName',row.country||row.country_code],['countryOfOperator',row.operator_country_code],['launchTime',row.launch_time_utc],['orbit',row.orbit],['cost',row.cost]];
    pairs.filter(([k,v])=>str(v)||k==='date'||k==='precision').forEach(([k,v])=>{const dt=make('dt','',word(k));const dd=make('dd','',str(v)||word('noValue'));grid.append(dt,dd);});node.appendChild(grid);
    insertHistoryCard(node,row);
    const summary=str(row.summary?.[lang()]||row.summary?.fa||row.summary?.en);
    if(summary){appendText(node,'h4','rsmb-section-title',word('summary'));appendText(node,'p','rsmb-summary',summary);}
    const analysis=str(row.analysis?.[lang()]||row.analysis?.fa||row.analysis?.en);if(analysis){appendText(node,'h4','rsmb-section-title',word('analysis'));appendText(node,'p','rsmb-summary',analysis);}
    const source=make('p','rsmb-source');source.textContent=word('source')+': '+str(row.sources?.join(' + ')||row.source)+(row.source_updated_utc?' · '+row.source_updated_utc:'');node.appendChild(source);
    appendText(node,'p','rsmb-id','ID: '+row.id);
    if(row.site_id&&typeof global.openDetailById==='function'){
      const btn=make('button','rsmb-site-link',word('siteDossier'));btn.type='button';btn.addEventListener('click',()=>{
        dialog.close();global.openDetailById(row.site_id,'site');
      });node.appendChild(btn);
    }
    if(row.kind==='mission'){
      const network=make('button','rsmb-site-link',lang()==='fa'?'مشاهده ارتباطات این مأموریت':lang()==='ar'?'استكشاف علاقات هذه المهمة':'Explore mission relationships');
      network.type='button';network.dataset.rsrelOpenNode=row.id;node.appendChild(network);
    }
    if(global.RaspehrNews)global.RaspehrNews.mountMission(row,node);
  }
  function render(){if(!state.data)return;bindLabels();renderTabs();renderYears();renderCategoryOptions();renderFilters();renderList();
    q('notice').textContent=word('coverage');
    renderNextLaunches();
    if(q('checked'))q('checked').textContent=state.fetchedAt?word('checked')+': '+new Date(state.fetchedAt).toLocaleTimeString(lang()):'';
    const d=state.data.snapshots||{};
    q('snapshot').replaceChildren();q('snapshot').appendChild(make('span','',word('snapshot')+': '));
    const ts=make('bdi','',str(d.global_utc).replace('T',' ').replace('Z',' UTC')||word('noValue'));ts.dir='ltr';q('snapshot').appendChild(ts);
    q('stale').hidden=!sourceFreshness();q('stale').textContent=word('stale');
  }
  function reset(){setDetailOpen(false);Object.assign(state,{tab:'all',query:'',year:'',country:'',status:'',rocket:'',operator:'',site:'',orbit:'',missionType:'',sort:'newest',shown:24});render();}
  function renderNextLaunches(){
    const area=q('upcomingStrip');if(!area||!state.data)return;area.replaceChildren();
    const head=make('div','rsmb-upcoming-header');appendText(head,'strong','',word('recent'));appendText(head,'small','',word('currentSnapshot'));area.appendChild(head);
    const now=Date.now();const rows=state.data.records.filter(r=>r.kind==='scheduled_launch'&&r.in_current_feed!==false&&r.precision&&['minute','hour','second'].includes(r.precision)&&Date.parse(r.date)>now)
      .sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)).slice(0,3);
    if(!rows.length){appendText(area,'div','rsmb-upcoming-empty',word('noLaunch'));return;}
    const cards=make('div','rsmb-upcoming-cards');for(const row of rows){
      const b=make('button','rsmb-upcoming-card');b.type='button';b.dataset.upcomingId=row.id;
      appendText(b,'strong','',name(row));appendText(b,'span','',humanDate(row));cards.appendChild(b);
    }area.appendChild(cards);
  }
  function error(text){q('loading').hidden=false;q('loading').replaceChildren();appendText(q('loading'),'p','rsmb-empty',text);const b=make('button','rsmb-retry',word('retry'));b.type='button';b.addEventListener('click',()=>{state.promise=null;load();});q('loading').appendChild(b);}
  const CACHE_KEY='raspehr_mission_bank_c2_last_valid';
  const REFRESH_MS=15*60*1000;
  function validate(data){if(data.schema_version!==1||!Array.isArray(data.records))throw new Error('Unexpected bank schema');
    const ids=new Set();data.records.forEach(r=>{if(!r.id||ids.has(r.id))throw new Error('Duplicate catalogue ID');ids.add(r.id);});return data;
  }
  function cachedData(){try{const text=global.localStorage?.getItem(CACHE_KEY);if(text)return validate(JSON.parse(text));}catch(e){}return null;}
  async function load(force=false){
    if(state.promise)return state.promise;
    if(state.data&&!force&&Date.now()-state.fetchedAt<REFRESH_MS){render();return state.data;}
    if(!state.data){q('loading').hidden=false;q('loading').textContent=word('loading');}
    state.promise=global.fetch('data/mission_bank_v1.json?v=c2-20261211',{cache:'no-store'})
      .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .then(data=>{
        validate(data);state.data=data;state.fetchedAt=Date.now();q('loading').hidden=true;
        try{global.localStorage?.setItem(CACHE_KEY,JSON.stringify(data));}catch(e){}
        render();return data;
      }).catch(e=>{
        console.warn('[RASPEHR mission bank update]',e);
        if(!state.data)state.data=cachedData();
        if(state.data){q('loading').hidden=true;render();q('stale').hidden=false;q('stale').textContent=word('offline');return state.data;}
        error(word('error'));return null;
      }).finally(()=>{state.promise=null;});
    return state.promise;
  }
  function openById(id){state.selected=str(id);setDetailOpen(true);Object.assign(state,{tab:'all',query:'',year:'',country:'',status:'',rocket:'',operator:'',site:'',shown:24});return open();}
  async function open(){state.lastFocus=doc.activeElement;
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
    trigger.setAttribute('aria-expanded','true');const loaded=await load();if(loaded&&state.selected){
      if(loaded.records.some(r=>r.id===state.selected)){state.tab='all';state.query='';state.year='';state.shown=24;render();}
    }
    return loaded;
  }
  function close(){setDetailOpen(false);if(dialog.open)dialog.close();else dialog.removeAttribute('open');}
  trigger.addEventListener('click',open);
  bindLabels();
  el('langBtn')?.addEventListener('click',()=>global.setTimeout(bindLabels,0));
  q('close').addEventListener('click',close);
  if(q('refresh'))q('refresh').addEventListener('click',()=>load(true));
  if(q('upcomingStrip'))q('upcomingStrip').addEventListener('click',e=>{
    const b=e.target.closest('[data-upcoming-id]');if(b)openById(b.dataset.upcomingId);
  });
  // Data is fetched from the local published snapshot, never direct from LL2.
  state.refreshTimer=global.setInterval(()=>{if(dialog.open&&!doc.hidden&&Date.now()-state.fetchedAt>=REFRESH_MS)load(true);},60*1000);
  doc.addEventListener('visibilitychange',()=>{if(!doc.hidden&&dialog.open&&Date.now()-state.fetchedAt>=REFRESH_MS)load(true);});
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');if(state.lastFocus&&state.lastFocus.isConnected)state.lastFocus.focus();});
  dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&state.detailOpen){event.preventDefault();event.stopPropagation();setDetailOpen(false,true);}});
  q('tabs').addEventListener('click',event=>{const b=event.target.closest('[data-kind]');if(!b)return;state.tab=b.dataset.kind;state.shown=24;setDetailOpen(false);render();});
  q('list').addEventListener('click',event=>{const b=event.target.closest('[data-record-id]');if(!b)return;state.selected=b.dataset.recordId;renderList();setDetailOpen(true,true);
  });
  q('detail-close').addEventListener('click',()=>setDetailOpen(false,true));
  q('detail-scrim').addEventListener('click',()=>setDetailOpen(false));
  q('active-filters').addEventListener('click',event=>{const b=event.target.closest('[data-clear-field]');if(!b)return;state[b.dataset.clearField]='';render();});
  q('more').addEventListener('click',()=>{state.shown+=24;renderList();});
  q('clear').addEventListener('click',reset);
  let searchHandle=0;
  q('search').addEventListener('input',e=>{clearTimeout(searchHandle);searchHandle=setTimeout(()=>{state.query=e.target.value;state.shown=24;setDetailOpen(false);renderList();},120);});
  for(const key of ['year','country','rocket','operator','site','status','sort','type','orbit','missionType']){
    const node=q(key);node.addEventListener(key==='rocket'||key==='country'||key==='operator'||key==='site'?'input':'change',()=>{
      const action=()=>{const k=key==='type'?'tab':key;state[k]=node.value;state.shown=24;setDetailOpen(false);renderList();if(k==='tab')renderTabs();};
      if(['rocket','country','operator','site'].includes(key)){clearTimeout(searchHandle);searchHandle=setTimeout(action,120);}else action();
    });
  }
  global.addEventListener('message',e=>{
    if(e.origin!==global.location.origin||!e.data||e.data.channel!=='RASPEHR_MISSION_BANK_C')return;
    if(e.data.action==='open')openById(e.data.id||'');
  });
  global.addEventListener('storage',e=>{if(e.key==='orbita_lang'&&dialog.open)render();});
  global.RaspehrMissionBank={open,openById,close,refresh:()=>load(true),getCounts:()=>state.data?.counts||null};
  try{const params=new URLSearchParams(global.location.search);const id=params.get('raspehr_mission');
    if(id){openById(id);}else if(params.get('raspehr_missions')==='open'){open();}
  }catch(e){}
})(window);
