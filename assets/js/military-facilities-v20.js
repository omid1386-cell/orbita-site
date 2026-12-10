/* RASPEHR Military Space Facilities v1.6.0 — additive map-layer + 20 public profiles.
 * No modifications to existing GeoJSON, agencies, launches, 3D assets, or map style.
 * Only seven source-provided PUBLIC GENERAL reference coordinates are plotted.
 */
(function () {
  'use strict';
  if (window.RASPEHR_MILITARY_FACILITIES_V16) return;
  window.RASPEHR_MILITARY_FACILITIES_V16 = true;
  const DATA_URL = 'data/military_facilities_v2_0.json';
  const T = {
    fa: {button:'مراکز فضایی نظامی', title:'زیرساخت‌ها و مراکز فضایی نظامی',subtitle:'۲۰ شناسنامه پژوهشی؛ ۷ مرجع عمومی و ۱۱ مرجع منطقه‌ای تقریبی روی نقشه نمایش داده می‌شوند.',search:'جست‌وجوی مرکز، کشور یا شناسه', all:'تمام کشورها',count:'شناسنامه',map:'نمایش ۱۷ نشانگر (۱۸ مرکز؛ دو مرکز هم‌منطقه)',close:'بستن',source:'منبع عمومی',region:'محدوده مکانی منتشرشده',type:'نوع فعالیت',quality:'وضعیت شواهد',location:'مکان‌گذاری',mapPin:'نقطه مرجع عمومی/منطقه‌ای تقریبی؛ نه مختصات دقیق تأسیسات',pending:'فاقد مختصات معتبر؛ فقط فهرست',nested:'زیرمجموعه پایگاه پیتوفیک؛ بدون نشانگر مستقل',dual:'دوکاربردی',military:'نظامی فضایی',note:'موقعیت‌های نمایش‌داده‌شده، مراجع عمومی یا شهری/منطقه‌ای تقریبی هستند؛ هیچ‌کدام موقعیت دقیق ساختمان، رادار یا تجهیزات را نشان نمی‌دهند.',loading:'در حال خواندن اطلاعات…',error:'بارگذاری اطلاعات ممکن نشد. فایل JSON و مسیر هاست را بررسی کنید.',retry:'تلاش دوباره',empty:'نتیجه‌ای پیدا نشد.',locate:'نمایش روی نقشه',country:'کشور / قلمرو'},
    en: {button:'Military space sites',title:'Military space facilities',subtitle:'20 research profiles: 7 existing public points and 11 approximate regional references.',search:'Search location, country or identifier',all:'All countries',count:'profiles',map:'Show 17 markers for 18 mapped facilities',close:'Close',source:'Public source',region:'Publicly documented region',type:'Public mission',quality:'Evidence',location:'Map status',mapPin:'General/approximate regional reference; not exact site coordinates',pending:'No verified coordinates; directory only',nested:'Part of Pituffik base; no separate pin',dual:'Dual-use',military:'Military space',note:'Map pins are general public or approximate regional references. They do not locate actual equipment or installations.',loading:'Loading data…',error:'Could not load data. Check JSON path and server settings.',retry:'Retry',empty:'No matching facilities.',locate:'Locate on map',country:'Country / territory'},
    ar: {button:'المواقع الفضائية العسكرية',title:'المنشآت الفضائية العسكرية',subtitle:'٢٠ ملفاً بحثياً؛ ٧ نقاط عامة و١١ مرجعاً إقليمياً تقريبياً على الخريطة.',search:'البحث عن موقع أو دولة أو معرّف',all:'كل الدول',count:'ملفاً',map:'عرض ١٧ علامة لـ١٨ منشأة',close:'إغلاق',source:'مصدر علني',region:'المنطقة المنشورة',type:'الدور المعلن',quality:'مستوى الأدلة',location:'حالة الموقع',mapPin:'منطقة مرجعية عامة وتقريبية؛ وليست إحداثيات المنشأة',pending:'لا تتوفر إحداثيات موثوقة؛ في الدليل فقط',nested:'ضمن قاعدة بيتوفيك، دون علامة مستقلة',dual:'مزدوج الاستخدام',military:'فضائي عسكري',note:'تمثل العلامات نطاقات عامة أو مناطق تقريبية، وليست مواقع دقيقة للمنشآت أو المعدات.',loading:'جارٍ تحميل البيانات…',error:'تعذر تحميل البيانات. تحقق من ملف JSON ومسار الاستضافة.',retry:'إعادة المحاولة',empty:'لا توجد نتائج.',locate:'عرض على الخريطة',country:'الدولة / الإقليم'}
  };
  let records = [], selected = '', loading = null, markerMap = null, markerList = [], mapPinsOn = true;
  const ui = {};
  const $ = s => document.querySelector(s);
  function lang() { const v=(document.documentElement.lang||'fa').slice(0,2);return T[v]?v:'fa'; }
  function tr(key) {return T[lang()][key];}
  function name(r) {return r['name_'+lang()]||r.name_en;}
  function country(r) {return r['country_'+lang()]||r.country_en;}
  function role(r) {return r['role_'+lang()]||r.role_en;}
  function desc(r) {return r['description_'+lang()]||r.description_en;}
  function normal(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u200c\u200d]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک');}
  function e(tag,cl,value){const x=document.createElement(tag);if(cl)x.className=cl;if(value!==undefined&&value!==null)x.textContent=String(value);return x;}
  function safeUrl(value){try{const v=new URL(value);return v.protocol==='https:'?v.href:'';}catch(_){return '';}}
  function shield(){
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width','18');s.setAttribute('height','18');s.setAttribute('aria-hidden','true');
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M12 2.4 20 6v5.7c0 5-3.4 8.1-8 9.9-4.6-1.8-8-4.9-8-9.9V6L12 2.4Z');p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.9');s.appendChild(p);
    const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d','M8 12h8m-4-4v8');q.setAttribute('fill','none');q.setAttribute('stroke','currentColor');q.setAttribute('stroke-width','1.4');s.appendChild(q);return s;
  }
  function build(){
    if($('#raspehrMilFacilitiesDialog'))return;
    const d=e('dialog','raspehr-facility-dialog');d.id='raspehrMilFacilitiesDialog';d.setAttribute('aria-labelledby','raspehrMilFacilitiesTitle');
    const head=e('div','raspehr-facility-head');const intro=e('div','');
    intro.append(e('div','raspehr-facility-eyebrow','RASPEHR / MILITARY SPACE FACILITIES'),e('h2','',tr('title')),e('p','',tr('subtitle')));
    intro.querySelector('h2').id='raspehrMilFacilitiesTitle';
    const close=e('button','raspehr-facility-close','×');close.type='button';close.setAttribute('aria-label',tr('close'));
    head.append(intro,close);
    const controls=e('div','raspehr-facility-controls');
    const search=e('input','raspehr-facility-search');search.type='search';search.placeholder=tr('search');search.setAttribute('aria-label',tr('search'));
    const filter=e('select','raspehr-facility-country');filter.setAttribute('aria-label',tr('country'));
    const toggleLabel=e('label','raspehr-facility-toggle');const toggle=e('input','');toggle.type='checkbox';toggle.checked=true;toggleLabel.append(toggle,e('span','',tr('map')));
    controls.append(search,filter,toggleLabel);
    const body=e('div','raspehr-facility-body');const list=e('div','raspehr-facility-list');const detail=e('section','raspehr-facility-detail');detail.setAttribute('aria-live','polite');body.append(list,detail);
    const footer=e('p','raspehr-facility-note',tr('note'));
    d.append(head,controls,body,footer);document.body.append(d);
    Object.assign(ui,{dialog:d,title:intro.querySelector('h2'),intro:intro.querySelector('p'),close,search,filter,toggle,toggleLabel,list,detail,footer});
    close.addEventListener('click',()=>d.close());d.addEventListener('click',ev=>{if(ev.target===d)d.close();});
    search.addEventListener('input',render);filter.addEventListener('change',render);
    toggle.addEventListener('change',()=>{mapPinsOn=toggle.checked;updatePinVisibility();});
    new MutationObserver(m=>{if(m.some(x=>x.attributeName==='lang'))refreshLanguage();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    refreshLanguage();
  }
  function refreshLanguage(){
    if(!ui.dialog)return;
    ui.dialog.dir=lang()==='en'?'ltr':'rtl';ui.title.textContent=tr('title');ui.intro.textContent=tr('subtitle');
    ui.search.placeholder=tr('search');ui.close.setAttribute('aria-label',tr('close'));
    ui.toggleLabel.querySelector('span').textContent=tr('map');ui.footer.textContent=tr('note');
    if(ui.trigger){ui.trigger.querySelector('span').textContent=tr('button');ui.trigger.setAttribute('aria-label',tr('button'));}
    renderOptions();render();updatePinTitles();
  }
  function renderOptions(){
    if(!ui.filter)return;
    const previous=ui.filter.value, choices=new Map(records.map(r=>[r.country_en,country(r)]));ui.filter.replaceChildren();
    const first=e('option','',tr('all'));first.value='';ui.filter.append(first);
    [...choices.entries()].sort((a,b)=>a[1].localeCompare(b[1],lang())).forEach(([v,label])=>{const o=e('option','',label);o.value=v;ui.filter.append(o);});
    ui.filter.value=previous;
  }
  function open(id){
    if(!ui.dialog)build();
    if(id)selected=id;
    if(!ui.dialog.open){if(ui.dialog.showModal)ui.dialog.showModal();else ui.dialog.setAttribute('open','');}
    load();render();
  }
  function status(label,error){
    if(!ui.list)return;ui.list.replaceChildren(e('p',error?'raspehr-facility-error':'raspehr-facility-status',label));ui.detail.replaceChildren();
    if(error){const b=e('button','raspehr-facility-retry',tr('retry'));b.type='button';b.addEventListener('click',()=>{loading=null;load();});ui.list.append(b);}
  }
  function validate(data){
    if(!data||data.version!=='2.0.0'||!Array.isArray(data.records)||data.records.length!==20)throw Error('Invalid military facility data');
    const ids=new Set();let pins=0,nested=0;
    data.records.forEach(r=>{
      if(!/^mil-fac-P2-\d{3}$/.test(r.id)||ids.has(r.id)||!safeUrl(r.source_url))throw Error('Invalid facility: '+r.id);
      ids.add(r.id);if(r.location){pins++;if(!['map_public_reference','map_approximate_region'].includes(r.publication_status)||!Number.isFinite(r.location.lat)||!Number.isFinite(r.location.lon)||Math.abs(r.location.lat)>90||Math.abs(r.location.lon)>180)throw Error('Invalid marker');}
      if(r.publication_status==='nested_with_parent'){nested++;if(r.location||r.parent_atlas_id!=='P2-028')throw Error('Bad nested location');}
    });
    if(pins!==18||nested!==2)throw Error('Incorrect source-backed location set');
    return data.records;
  }
  function load(){
    if(records.length){render();initPins();return Promise.resolve();}
    if(loading)return loading;
    status(tr('loading'),false);
    loading=fetch(DATA_URL,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(x=>{
      records=validate(x);selected=selected||records[0].id;renderOptions();render();initPins();
    }).catch(()=>{status(tr('error'),true);}).finally(()=>{loading=null;});return loading;
  }
  function filtered(){const q=normal(ui.search.value),c=ui.filter.value;return records.filter(r=>(!c||r.country_en===c)&&(!q||[r.id,r.atlas_id,r.name_en,r.name_fa,r.country_en,r.country_fa,r.region_fa].some(s=>normal(s).includes(q))));}
  function render(){if(!records.length||!ui.list)return;const list=filtered();ui.list.replaceChildren();
    if(!list.length){ui.list.append(e('p','raspehr-facility-status',tr('empty')));ui.detail.replaceChildren();return;}
    if(!list.some(r=>r.id===selected))selected=list[0].id;
    list.forEach(r=>{const b=e('button','raspehr-facility-row');b.type='button';b.classList.toggle('active',r.id===selected);b.setAttribute('aria-pressed',String(r.id===selected));const mark=e('span','raspehr-facility-row-shield');mark.append(shield());
      const label=e('span','');label.append(e('strong','',name(r)),e('small','',country(r)+' · '+r.atlas_id));b.append(mark,label);
      b.addEventListener('click',()=>{selected=r.id;render();});ui.list.append(b);});
    detail(list.find(r=>r.id===selected));
  }
  function field(label,value){const w=e('div','raspehr-facility-field');w.append(e('span','raspehr-facility-label',label),e('p','',value));return w;}
  function detail(r){ui.detail.replaceChildren();if(!r)return;
    const head=e('div','raspehr-facility-detail-head');const ico=e('span','raspehr-facility-detail-icon');ico.append(shield());const h=e('div','');h.append(e('h3','',name(r)),e('small','',r.name_en));head.append(ico,h);ui.detail.append(head);
    const badge=e('span','raspehr-facility-badge'+(r.classification==='dual_use'?' dual':''),tr(r.classification==='dual_use'?'dual':'military'));ui.detail.append(badge);
    ui.detail.append(field(tr('type'),role(r)),field(tr('region'),r.region_fa),field(tr('quality'),r.quality==='B'?'B — institutional source':'A — official/public source'),field(tr('location'),r.publication_status==='nested_with_parent'?tr('nested'):(r.location?tr('mapPin'):tr('pending'))));
    ui.detail.append(field(tr('title'),desc(r)));
    const url=safeUrl(r.source_url);if(url){const a=e('a','raspehr-facility-source',tr('source'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';ui.detail.append(a);}
    if(r.location){
      if(r.location.precision==='approximate_regional_reference_not_facility')ui.detail.append(field(tr('location'),(r.location.public_reference_name||r.region_fa)+' — '+(r.location.caution_fa||tr('mapPin'))));
      const b=e('button','raspehr-facility-locate',tr('locate'));b.type='button';b.addEventListener('click',()=>{
      ui.dialog.close();const m=window.map;if(m&&m.flyTo){m.flyTo({center:[r.location.lon,r.location.lat],zoom:5,essential:true});}
    });ui.detail.append(b);}
  }
  function addControl(){const bar=$('#layerbar');if(!bar)return;if(ui.trigger){if(!ui.trigger.isConnected)bar.append(ui.trigger);return;}
    const b=e('button','raspehr-facility-trigger');b.type='button';b.id='raspehrMilFacilitiesTrigger';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','raspehrMilFacilitiesDialog');b.setAttribute('aria-label',tr('button'));b.append(shield(),e('span','',tr('button')));
    b.addEventListener('click',()=>open());bar.append(b);ui.trigger=b;
  }
  function initPins(){if(!records.length||typeof window.maplibregl==='undefined')return;
    const m=window.map;if(!m||typeof m.getCanvas!=='function'||!m.getCanvas())return;
    if(markerMap===m&&markerList.length===17)return;
    markerList.forEach(x=>{try{x.marker.remove();}catch(_){}});markerList=[];markerMap=m;
    // Merge coincident broad region references into one accessible marker; do not fabricate offsets.
    const grouped = new Map();
    records.filter(r=>r.location).forEach(r=>{
      const key=r.location.lat.toFixed(2)+','+r.location.lon.toFixed(2);
      if(!grouped.has(key)) grouped.set(key,[]);
      grouped.get(key).push(r);
    });
    grouped.forEach(group=>{
      const r=group[0];
      const b=e('button','raspehr-facility-pin'+(r.classification==='dual_use'?' dual':''));b.type='button';b.append(shield());
      if(group.length>1){const count=e('span','raspehr-facility-pin-count',String(group.length));b.append(count);}
      b.title=(group.length>1?group.map(name).join(' + '):name(r))+' — '+tr('mapPin');b.setAttribute('aria-label',b.title);
      b.addEventListener('click',ev=>{ev.stopPropagation();if(group.length>1){open(r.id);ui.search.value='Exmouth';render();}else{ui.search.value='';open(r.id);}});
      const marker=new window.maplibregl.Marker({element:b,anchor:'bottom'}).setLngLat([r.location.lon,r.location.lat]).addTo(m);
      markerList.push({marker,button:b,record:r,group});
    });updatePinVisibility();
  }
  function updatePinVisibility(){markerList.forEach(o=>{o.button.style.display=mapPinsOn?'grid':'none';});}
  function updatePinTitles(){markerList.forEach(o=>{o.button.title=(o.group&&o.group.length>1?o.group.map(name).join(' + '):name(o.record))+' — '+tr('mapPin');o.button.setAttribute('aria-label',o.button.title);});}
  function init(){build();load();
    // Main app creates/replaces MapLibre after DOM ready; respond without rewriting its map initialization.
    let attempts=0;const interval=setInterval(()=>{
      if(!ui.trigger)addControl();
      if(records.length)initPins();
      if(++attempts>=120){clearInterval(interval);}
    },1000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
