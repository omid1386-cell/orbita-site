/* RASPEHR Military Space Ecosystem Directory v1.7.0
 * Additive module: no modification of DATA, MapLibre layers, marker locations,
 * launch feeds, report API, or 3D state. All records are directory-only.
 */
(function () {
  'use strict';
  if (window.RASPEHR_ECOSYSTEM_DIRECTORY_LOADED) return;
  window.RASPEHR_ECOSYSTEM_DIRECTORY_LOADED = true;

  var DATA_URL = 'data/military_ecosystem_v2_0.json';
  var records = [];
  var selectedId = null;
  var loading = null;
  var els = {};
  var labels = {
    fa: {nav:'صنعت و نهادهای دفاعی',title:'نهادها، صنعت و خدمات فضایی مرتبط با دفاع',intro:'۴۲ پرونده قابل نمایش با درجات A/B؛ یک پرونده در صف کنترل. بدون نشانگر جدید.',search:'جست‌وجوی نام، کشور یا شناسه',all:'همه کشورها',count:'شناسنامه پژوهشی',close:'بستن',role:'معرفی و مأموریت',parent:'ملاحظات و کنترل کیفیت',source:'مشاهده منبع',quality:'درجه شواهد: در شناسنامه مشخص شده',updated:'بازبینی پژوهشی',note:'فقط شناسنامه‌های دارای تأیید محدودِ نام و نقش عمومی نمایش داده می‌شوند. مکان‌ها و ادعاهای عملیاتی در این مرحله تأیید نشده‌اند.',empty:'موردی با این جست‌وجو پیدا نشد.',load:'در حال بارگذاری شناسنامه‌ها…',error:'بارگذاری فهرست ممکن نشد. مسیر فایل یا تنظیمات هاست را بررسی کنید.',retry:'تلاش دوباره',descFallback:'شرح این پرونده به زبان انتخاب‌شده در دسترس نیست.'},
    en: {nav:'Defence space ecosystem',title:'Defence-linked space industry and institutions',intro:'42 scoped-verified directory records (A/B), 1 retained for further research; no new map pins.',search:'Search name, country or identifier',all:'All countries',count:'research profiles',close:'Close',role:'Overview and mission',parent:'Source limitations / review notes',source:'Open source',quality:'Source review status: per record',updated:'Research reviewed',note:'Evidence Only scoped-verified profiles are shown. Others remain in the review archive. No new map pins.',empty:'No matching entries.',load:'Loading profiles…',error:'Could not load the directory. Check its file path and hosting configuration.',retry:'Retry',descFallback:'Description is not available in this language.'},
    ar: {nav:'مؤسسات الفضاء والدفاع',title:'مؤسسات وصناعة الفضاء ذات الصلة بالدفاع',intro:'٤٢ ملفاً للعرض بدرجتي A/B، وملف واحد قيد المراجعة. دون مواقع جديدة.',search:'البحث بالاسم أو الدولة أو المعرّف',all:'كل الدول',count:'ملفاً بحثياً',close:'إغلاق',role:'التعريف والمهمة',parent:'ملاحظات المصادر',source:'المصدر',quality:'درجة المصدر: لكل ملف',updated:'تاريخ مراجعة البحث',note:'تعرض الملفات ذات المراجعة المحدودة فقط؛ المواقع والتفاصيل التشغيلية غير مؤكدّة. لا علامات جديدة.',empty:'لا توجد نتائج مطابقة.',load:'جارٍ تحميل الملفات…',error:'تعذر تحميل الدليل. يرجى فحص مسار الملف وإعدادات الاستضافة.',retry:'إعادة المحاولة',descFallback:'الوصف غير متوفر بهذه اللغة.'}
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
    if (document.getElementById('raspehrEcosystemDirectoryBtn')) return;
    var nav = document.querySelector('.topbar .tabs');
    if (!nav) return;
    var btn = node('button','tab raspehr-ecosystem-trigger');
    btn.id = 'raspehrEcosystemDirectoryBtn'; btn.type='button';
    btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-controls','raspehrEcosystemDirectoryDialog');btn.setAttribute('aria-expanded','false');
    btn.append(shieldSvg(),node('span','raspehr-ecosystem-trigger-label',tr('nav')));
    nav.appendChild(btn);

    var dialog = node('dialog','raspehr-ecosystem-dialog');
    dialog.id='raspehrEcosystemDirectoryDialog';
    dialog.setAttribute('aria-labelledby','raspehrEcosystemTitle');
    var shell=node('div','raspehr-ecosystem-shell');
    var header=node('header','raspehr-ecosystem-header');
    var heading=node('div','raspehr-ecosystem-heading');
    var kicker=node('span','raspehr-ecosystem-kicker','RASPEHR / DEFENCE & SPACE ECOSYSTEM DIRECTORY');
    var title=node('h2','raspehr-ecosystem-title',tr('title')); title.id='raspehrEcosystemTitle';
    var intro=node('p','raspehr-ecosystem-intro',tr('intro'));
    heading.append(kicker,title,intro);
    var close=node('button','raspehr-ecosystem-close','×'); close.type='button';close.id='raspehrEcosystemClose';close.setAttribute('aria-label',tr('close'));
    header.append(heading,close);
    var controls=node('div','raspehr-ecosystem-controls');
    var search=node('input','raspehr-ecosystem-search');search.id='raspehrEcosystemSearch';search.type='search';search.autocomplete='off';search.placeholder=tr('search');search.setAttribute('aria-label',tr('search'));
    var filter=node('select','raspehr-ecosystem-country');filter.id='raspehrEcosystemCountry';filter.setAttribute('aria-label',tr('all'));
    var count=node('span','raspehr-ecosystem-count');count.id='raspehrEcosystemCount';
    controls.append(search,filter,count);
    var content=node('div','raspehr-ecosystem-content');
    var list=node('div','raspehr-ecosystem-list');list.id='raspehrEcosystemList';list.setAttribute('role','list');
    var detail=node('section','raspehr-ecosystem-detail');detail.id='raspehrEcosystemDetail';detail.setAttribute('aria-live','polite');
    content.append(list,detail);
    var footer=node('p','raspehr-ecosystem-note',tr('note'));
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
    var box=node('p',error?'raspehr-ecosystem-error':'raspehr-ecosystem-status',text);els.list.appendChild(box);
    if(error){var retry=node('button','raspehr-ecosystem-retry',tr('retry'));retry.type='button';retry.addEventListener('click',function(){loading=null;loadData();});els.list.appendChild(retry);}
  }
  function loadData(){
    if(records.length){renderList();return;}
    if(loading)return;
    setStatus(tr('load'),false);
    loading=fetch(DATA_URL,{cache:'no-cache'}).then(function(res){if(!res.ok)throw new Error('HTTP '+res.status);return res.json();}).then(function(payload){
      if(!payload || !Array.isArray(payload.records) || payload.records.length!==43 || payload.version!=='2.0.0') throw new Error('Invalid military directory data');
      var seen=new Set();
      payload.records.forEach(function(r){if(seen.has(r.id)||r.coordinates!==null||r.display!=='directory_only'||!['A','B','C'].includes(r.quality)||!safeUrl(r.source_url)) throw new Error('Invalid record '+r.id);seen.add(r.id);});
      records=payload.records.filter(function(r){return r.publication_status==='reviewed_directory' && ['A','B'].includes(r.quality);});if(records.length!==42)throw new Error('Invalid public review count');selectedId=records[0].id;renderCountryOptions();renderList();
    }).catch(function(){setStatus(tr('error'),true);}).finally(function(){loading=null;});
  }
  function filtered(){
    var q=normalize(els.search.value), c=els.filter.value;
    return records.filter(function(r){
      if(c && r.country_fa!==c)return false;
      if(!q)return true;
      return [r.name_fa,r.name_en,r.country_fa,r.country_en,r.country_ar,r.atlas_id,r.review_note_fa].some(function(s){return normalize(s).indexOf(q)!==-1;});
    });
  }
  function renderList(){
    if(!els.list||!records.length)return;
    var rows=filtered();els.list.replaceChildren();
    els.count.textContent=rows.length+' / '+records.length+' '+tr('count');
    if(!rows.length){els.list.appendChild(node('p','raspehr-ecosystem-status',tr('empty')));els.detail.replaceChildren();return;}
    if(!rows.some(function(r){return r.id===selectedId;}))selectedId=rows[0].id;
    rows.forEach(function(r){
      var b=node('button','raspehr-ecosystem-row');b.type='button';b.setAttribute('role','listitem');
      b.classList.toggle('selected',r.id===selectedId);b.setAttribute('aria-pressed',r.id===selectedId?'true':'false');
      var shield=node('span','raspehr-ecosystem-row-icon');shield.appendChild(shieldSvg());
      var info=node('span','raspehr-ecosystem-row-copy');
      info.append(node('strong','',name(r)),node('small','',country(r)+' · '+r.atlas_id));
      b.append(shield,info);
      b.addEventListener('click',function(){selectedId=r.id;renderList();});
      els.list.appendChild(b);
    });
    renderDetail(rows.find(function(r){return r.id===selectedId;}));
  }
  function section(label,value){var s=node('div','raspehr-ecosystem-field');s.append(node('span','raspehr-ecosystem-field-label',label),node('p','',value));return s;}
  function renderDetail(r){
    els.detail.replaceChildren();if(!r)return;
    var head=node('div','raspehr-ecosystem-detail-head');var icon=node('span','raspehr-ecosystem-detail-icon');icon.appendChild(shieldSvg());
    var h=node('div','');h.append(node('h3','',name(r)),node('p','raspehr-ecosystem-official-name',r.name_en));head.append(icon,h);
    els.detail.append(head);
    els.detail.append(section(tr('role'),description(r)));
    if(r['publication_note_'+lang()] || r.review_note_fa)els.detail.append(section(tr('parent'),r['publication_note_'+lang()]||r.review_note_fa));
    var meta=node('div','raspehr-ecosystem-meta');meta.append(node('span','',r.category_fa),node('span','',tr('quality')+' '+r.quality),node('span','',tr('updated')+': '+(r.last_verified_on || '2026-12-09')),node('span','',r.atlas_id));if(r.existing_id)meta.append(node('span','', 'RASPEHR ID: '+r.existing_id));els.detail.append(meta);
    var url=safeUrl(r.source_url);
    if(url){var a=node('a','raspehr-ecosystem-source',tr('source'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';els.detail.append(a);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
