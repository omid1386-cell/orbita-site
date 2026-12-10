/* RASPEHR Military Commands Directory v1.4.0
 * Additive module: no modification of DATA, MapLibre layers, marker locations,
 * launch feeds, report API, or 3D state. All records are directory-only.
 */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED || window.RASPEHR_MILITARY_DIRECTORY_LOADED) return;
  window.RASPEHR_MILITARY_DIRECTORY_LOADED = true;

  var DATA_URL = 'data/military_commands_directory_v2_0.json';
  var records = [];
  var selectedId = null;
  var loading = null;
  var els = {};
  var labels = {
    fa: {nav:'یگان‌های فضایی نظامی',title:'یگان‌ها و فرماندهی‌های فضایی نظامی',intro:'شناسنامه‌های سازمانیِ دارای پشتوانه عمومی؛ این بخش نشانگر مکانی جدید ایجاد نمی‌کند.',search:'جست‌وجوی نام، کشور یا شناسه',all:'همه کشورها',count:'شناسنامه منتشرشده',close:'بستن',role:'معرفی و مأموریت',parent:'وابستگی سازمانی (پیشنهادی)',source:'مشاهده منبع رسمی',quality:'سطح شواهد: A/B ـ وضعیت در هر شناسنامه',updated:'بازبینی پژوهشی',note:'این بخش فهرست سازمانی است، نه فهرست محل استقرار یا تأسیسات عملیاتی.',empty:'موردی با این جست‌وجو پیدا نشد.',load:'در حال بارگذاری شناسنامه‌ها…',error:'بارگذاری فهرست ممکن نشد. مسیر فایل یا تنظیمات هاست را بررسی کنید.',retry:'تلاش دوباره',descFallback:'شرح این پرونده به زبان انتخاب‌شده در دسترس نیست.'},
    en: {nav:'Military space units',title:'Military space commands and units',intro:'Publicly sourced organizational profiles. No new location markers are created.',search:'Search name, country or identifier',all:'All countries',count:'published profiles',close:'Close',role:'Overview and mission',parent:'Organizational relation (proposed)',source:'Official public source',quality:'Evidence: A/B — see individual record',updated:'Research reviewed',note:'This is an organizational directory, not a registry of deployment locations or operational sites.',empty:'No matching entries.',load:'Loading profiles…',error:'Could not load the directory. Check its file path and hosting configuration.',retry:'Retry',descFallback:'Description is not available in this language.'},
    ar: {nav:'الوحدات الفضائية العسكرية',title:'القيادات والوحدات الفضائية العسكرية',intro:'ملفات تنظيمية تستند إلى مصادر عامة؛ لا تُنشأ علامات مواقع جديدة.',search:'البحث بالاسم أو الدولة أو المعرّف',all:'كل الدول',count:'ملفاً منشوراً',close:'إغلاق',role:'التعريف والمهمة',parent:'الارتباط التنظيمي (مقترح)',source:'المصدر الرسمي العام',quality:'مستوى الدليل: A/B — راجع الملف',updated:'تاريخ مراجعة البحث',note:'هذا دليل تنظيمي، وليس سجلاً لمواقع انتشار الوحدات أو المنشآت العملياتية.',empty:'لا توجد نتائج مطابقة.',load:'جارٍ تحميل الملفات…',error:'تعذر تحميل الدليل. يرجى فحص مسار الملف وإعدادات الاستضافة.',retry:'إعادة المحاولة',descFallback:'الوصف غير متوفر بهذه اللغة.'}
  };

  function lang() { var l = document.documentElement.lang || 'fa'; return labels[l] ? l : 'fa'; }
  function tr(key) { return labels[lang()][key]; }
  function name(r) { return r['name_' + lang()] || r.name_en; }
  function country(r) { return r['country_' + lang()] || r.country_fa; }
  function description(r) { return r['description_' + lang()] || tr('descFallback'); }
  function node(tag, className, textValue) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (textValue !== undefined && textValue !== null) e.textContent = String(textValue);
    return e;
  }
  function normalize(v) { return String(v || '').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u200c\u200d]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').trim(); }
  function shieldSvg() {
    var s = document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('width','18');s.setAttribute('height','18');s.setAttribute('aria-hidden','true');
    var p = document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d','M12 2.5 20 6v5.7c0 5-3.35 8.16-8 9.8-4.65-1.64-8-4.8-8-9.8V6l8-3.5Z');
    p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.8');p.setAttribute('stroke-linejoin','round');
    var q = document.createElementNS('http://www.w3.org/2000/svg','path');
    q.setAttribute('d','M8 12h8m-4-4v8');q.setAttribute('fill','none');q.setAttribute('stroke','currentColor');q.setAttribute('stroke-width','1.5');q.setAttribute('stroke-linecap','round');
    s.append(p,q);return s;
  }
  function setText(el, value) { if (el) el.textContent = value; }
  function safeUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } }

  function init() {
    if (document.getElementById('raspehrMilitaryDirectoryBtn')) return;
    var nav = document.querySelector('.topbar .tabs');
    if (!nav) return;
    var btn = node('button','tab raspehr-military-trigger');
    btn.id = 'raspehrMilitaryDirectoryBtn'; btn.type='button';
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','raspehrMilitaryDirectoryDialog');btn.setAttribute('aria-expanded','false');
    btn.append(shieldSvg(),node('span','raspehr-military-trigger-label',tr('nav')));
    nav.appendChild(btn);

    var dialog = node('dialog','raspehr-military-dialog');
    dialog.id='raspehrMilitaryDirectoryDialog';
    dialog.setAttribute('aria-labelledby','raspehrMilitaryTitle');
    var shell=node('div','raspehr-military-shell');
    var header=node('header','raspehr-military-header');
    var heading=node('div','raspehr-military-heading');
    var kicker=node('span','raspehr-military-kicker','RASPEHR / MILITARY SPACE DIRECTORY');
    var title=node('h2','raspehr-military-title',tr('title')); title.id='raspehrMilitaryTitle';
    var intro=node('p','raspehr-military-intro',tr('intro'));
    heading.append(kicker,title,intro);
    var close=node('button','raspehr-military-close','×'); close.type='button';close.id='raspehrMilitaryClose';close.setAttribute('aria-label',tr('close'));
    header.append(heading,close);
    var controls=node('div','raspehr-military-controls');
    var search=node('input','raspehr-military-search');search.id='raspehrMilitarySearch';search.type='search';search.autocomplete='off';search.placeholder=tr('search');search.setAttribute('aria-label',tr('search'));
    var filter=node('select','raspehr-military-country');filter.id='raspehrMilitaryCountry';filter.setAttribute('aria-label',tr('all'));
    var count=node('span','raspehr-military-count');count.id='raspehrMilitaryCount';
    controls.append(search,filter,count);
    var content=node('div','raspehr-military-content');
    var list=node('div','raspehr-military-list');list.id='raspehrMilitaryList';list.setAttribute('role','list');
    var detail=node('section','raspehr-military-detail');detail.id='raspehrMilitaryDetail';detail.setAttribute('aria-live','polite');
    content.append(list,detail);
    var footer=node('p','raspehr-military-note',tr('note'));
    shell.append(header,controls,content,footer);dialog.appendChild(shell);document.body.appendChild(dialog);
    els={btn:btn,dialog:dialog,title:title,intro:intro,close:close,search:search,filter:filter,count:count,list:list,detail:detail,footer:footer};
    btn.addEventListener('click',open);
    close.addEventListener('click',function(){dialog.close();});
    dialog.addEventListener('click',function(e){if(e.target===dialog) dialog.close();});
    dialog.addEventListener('close',function(){btn.setAttribute('aria-expanded','false');btn.focus();});
    search.addEventListener('input',renderList);
    filter.addEventListener('change',renderList);
    new MutationObserver(function(m){for(var i=0;i<m.length;i++){if(m[i].attributeName==='lang'){refreshLanguage();break;}}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    refreshLanguage();
  }
  function refreshLanguage(){
    if (!els.btn)return;
    setText(els.btn.querySelector('span'),tr('nav'));setText(els.title,tr('title'));setText(els.intro,tr('intro'));
    els.close.setAttribute('aria-label',tr('close'));
    els.search.placeholder=tr('search');els.search.setAttribute('aria-label',tr('search'));
    els.filter.setAttribute('aria-label',tr('all'));
    els.footer.textContent=tr('note');
    els.dialog.setAttribute('dir',lang()==='en'?'ltr':'rtl');
    renderCountryOptions();renderList();
  }
  function renderCountryOptions(){
    var selected=els.filter.value, countries=new Map();
    for(var i=0;i<records.length;i++) countries.set(records[i].country_fa,country(records[i]));
    els.filter.replaceChildren();
    var all=node('option','',tr('all'));all.value='';els.filter.appendChild(all);
    [...countries.entries()].sort(function(a,b){return a[1].localeCompare(b[1],lang());}).forEach(function(pair){var opt=node('option','',pair[1]);opt.value=pair[0];els.filter.appendChild(opt);});
    els.filter.value=selected||'';
  }
  function open(){
    if (!els.dialog)return;
    if (typeof els.dialog.showModal === 'function')els.dialog.showModal();
    else els.dialog.setAttribute('open','');
    els.btn.setAttribute('aria-expanded','true');
    els.search.focus();
    loadData();
  }
  function setStatus(text,error){
    els.list.replaceChildren();els.detail.replaceChildren();
    var box=node('p',error?'raspehr-military-error':'raspehr-military-status',text);els.list.appendChild(box);
    if(error){var retry=node('button','raspehr-military-retry',tr('retry'));retry.type='button';retry.addEventListener('click',function(){loading=null;loadData();});els.list.appendChild(retry);}
  }
  function loadData(){
    if(records.length){renderList();return;}
    if(loading)return;
    setStatus(tr('load'),false);
    loading=fetch(DATA_URL,{cache:'no-cache'}).then(function(res){if(!res.ok)throw new Error('HTTP '+res.status);return res.json();}).then(function(payload){
      if(!payload || !Array.isArray(payload.records) || payload.records.length!==28 || payload.version!=='2.0.0') throw new Error('Invalid military directory data');
      var seen=new Set();
      payload.records.forEach(function(r){if(seen.has(r.id)||r.coordinates!==null||r.display!=='directory_only'||!['A','B'].includes(r.quality)||!safeUrl(r.official_source)) throw new Error('Invalid record '+r.id);seen.add(r.id);});
      records=payload.records;selectedId=records[0].id;renderCountryOptions();renderList();
    }).catch(function(){setStatus(tr('error'),true);}).finally(function(){loading=null;});
  }
  function filtered(){
    var q=normalize(els.search.value), c=els.filter.value;
    return records.filter(function(r){
      if(c && r.country_fa!==c)return false;
      if(!q)return true;
      return [r.name_fa,r.name_en,r.country_fa,r.country_en,r.country_ar,r.atlas_id,r.parent_relation_fa].some(function(s){return normalize(s).indexOf(q)!==-1;});
    });
  }
  function renderList(){
    if(!els.list||!records.length)return;
    var rows=filtered();els.list.replaceChildren();
    els.count.textContent=rows.length+' / '+records.length+' '+tr('count');
    if(!rows.length){els.list.appendChild(node('p','raspehr-military-status',tr('empty')));els.detail.replaceChildren();return;}
    if(!rows.some(function(r){return r.id===selectedId;}))selectedId=rows[0].id;
    rows.forEach(function(r){
      var b=node('button','raspehr-military-row');b.type='button';b.setAttribute('role','listitem');
      b.classList.toggle('selected',r.id===selectedId);b.setAttribute('aria-pressed',r.id===selectedId?'true':'false');
      var shield=node('span','raspehr-military-row-icon');shield.appendChild(shieldSvg());
      var info=node('span','raspehr-military-row-copy');
      info.append(node('strong','',name(r)),node('small','',country(r)+' · '+r.atlas_id));
      b.append(shield,info);
      b.addEventListener('click',function(){selectedId=r.id;renderList();});
      els.list.appendChild(b);
    });
    renderDetail(rows.find(function(r){return r.id===selectedId;}));
  }
  function section(label,value){var s=node('div','raspehr-military-field');s.append(node('span','raspehr-military-field-label',label),node('p','',value));return s;}
  function renderDetail(r){
    els.detail.replaceChildren();if(!r)return;
    var head=node('div','raspehr-military-detail-head');var icon=node('span','raspehr-military-detail-icon');icon.appendChild(shieldSvg());
    var h=node('div','');h.append(node('h3','',name(r)),node('p','raspehr-military-official-name',r.name_en));head.append(icon,h);
    els.detail.append(head);
    els.detail.append(section(tr('role'),description(r)));
    if (r.profile_status==='forming_not_operational'||r.profile_status==='historical_public_2024_not_confirmed_current') { els.detail.append(section(lang()==='fa'?'وضعیت انتشار':lang()==='ar'?'حالة النشر':'Publication status', r['publication_note_'+lang()]||r.publication_note_fa)); }
    if(lang()==='fa' && r.parent_relation_fa)els.detail.append(section(tr('parent'),r.parent_relation_fa));
    var meta=node('div','raspehr-military-meta');meta.append(node('span','',tr('quality')+' '+r.quality),node('span','',tr('updated')+': '+r.source_reviewed_on),node('span','',r.atlas_id));els.detail.append(meta);
    var url=safeUrl(r.official_source);
    if(url){var a=node('a','raspehr-military-source',tr('source'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';els.detail.append(a);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
