/* RASPEHR / V1.8: source-led USSF supplement. Self-contained, additive UI.
 * Does NOT edit original site or company JSON, the main map, launch feeds or 3D.
 * Regional markers show CITY/AREA references, NOT operational facilities.
 */
(function () {
 'use strict';
 if(window.RASPEHR_PROFILE_EMBEDDED || window.RASPEHR_USSF_V19) return;
 window.RASPEHR_USSF_V19 = true;
 const URL_DATA = 'data/military_ussf_supplement_v2_0.json';
 const LANG={
 fa:{tab:'تکمیل اطلس نظامی',title:'تکمیل اطلس فضایی نظامی — نیروی فضایی آمریکا',sub:'۴۱ شناسنامه سازمانی و ۲۲ شناسنامه مکانی؛ نشانی‌های جغرافیایی تقریبی و عمومی‌اند.',org:'سازمان‌ها و یگان‌ها',site:'مکان‌ها و پایگاه‌ها',all:'همه گروه‌ها',search:'جست‌وجوی نام، مأموریت یا منطقه',source:'مشاهده سند رسمی',parent:'وابستگی / رابطه',scope:'کیفیت شواهد',country:'کشور',description:'معرفی',loc:'موقعیت منطقه‌ای',linked:'رکورد موجود؛ نشانگر جدید ندارد',same:'هم‌مکان؛ نشانگر جدید ندارد',pin:'نشانگر مرجع عمومی',close:'بستن',empty:'موردی یافت نشد.',load:'در حال بارگذاری اطلاعات…',error:'بارگذاری فایل داده انجام نشد؛ مسیر JSON را بررسی کنید.',locate:'نمایش در نقشه',toggle:'نمایش ۲۰ نشانگر منطقه‌ای',note:'نشانگرها مرکز شهر یا منطقه عمومی را نشان می‌دهند، نه محل دقیق تأسیسات یا تجهیزات. برخی شناسنامه‌ها با کیفیت B و توضیح محدودیت ثبت شده‌اند.',a:'A — سند رسمی',b:'B — سند رسمی گروهی یا نیازمند تطبیق بیشتر'},
 en:{tab:'Military atlas update',title:'U.S. military space atlas supplement',sub:'41 organizational profiles and 22 site profiles; locations are regional public references.',org:'Organizations and units',site:'Sites and bases',all:'All types',search:'Search name, role or region',source:'Official source',parent:'Organizational relation',scope:'Evidence',country:'Country',description:'Profile',loc:'Approximate regional location',linked:'Existing site; no extra marker',same:'Co-located; no extra marker',pin:'Public region reference',close:'Close',empty:'No results.',load:'Loading records…',error:'Cannot load JSON; check its path.',locate:'Show on map',toggle:'Show 20 regional markers',note:'Markers indicate approximate public towns or regions, NOT specific facility/equipment coordinates. Quality B records are scoped and flagged.',a:'A — official source',b:'B — group/indirect official evidence'},
 ar:{tab:'تحديث الأطلس العسكري',title:'ملحق الأطلس الفضائي العسكري الأمريكي',sub:'٤١ شناسنامه تنظيمياً و٢٢ ملفاً مكانياً؛ مواقع تقريبية عامة.',org:'القيادات والوحدات',site:'المواقع والقواعد',all:'كل الفئات',search:'بحث عن الاسم أو الدور أو المنطقة',source:'مصدر رسمي',parent:'الجهة الأم',scope:'مستوى الدليل',country:'الدولة',description:'الملف التعريفي',loc:'موقع إقليمي تقريبي',linked:'موجود سابقاً؛ دون علامة جديدة',same:'مشترك الموقع؛ دون علامة جديدة',pin:'مرجع جغرافي عام',close:'إغلاق',empty:'لا نتائج.',load:'جار تحميل البيانات…',error:'تعذر تحميل البيانات.',locate:'عرض على الخريطة',toggle:'عرض ٢٠ علامة إقليمية',note:'تمثل العلامات مناطق أو مدناً عامة وليست إحداثيات المعدات أو المنشآت.',a:'A — مصدر رسمي',b:'B — دليل رسمي غير مباشر'}
 };
 const el={};let records=[],loading=null,selected=null,filter='all',shown=true,markers=[],mapInstance=null;
 const $=s=>document.querySelector(s);const lang=()=>{const x=(document.documentElement.lang||'fa').slice(0,2);return LANG[x]?x:'fa';};const t=k=>LANG[lang()][k];
 const text=(tag,cls,txt)=>{const z=document.createElement(tag);if(cls)z.className=cls;if(txt!==undefined)z.textContent=String(txt);return z;};
 const nm=r=>r['name_'+lang()]||r.name_en;const role=r=>r['role_'+lang()]||r.role_fa||r.role_en;
 const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u200c\u200d]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک');
 function safe(h){try{let u=new URL(h);return u.protocol==='https:'?u.href:null;}catch(_){return null;}}
 function build(){if($('#ussf18Dialog'))return;
  const nav=$('.topbar .tabs');if(!nav)return;
  const btn=text('button','tab ussf18-tab','🛡️ '+t('tab'));btn.id='ussf18Button';btn.type='button';nav.append(btn);
  const dialog=text('dialog','ussf18-dialog');dialog.id='ussf18Dialog';dialog.setAttribute('aria-labelledby','ussf18Title');
  const wrap=text('div','ussf18-wrap');const head=text('div','ussf18-head');const title=text('h2','',t('title'));title.id='ussf18Title';const close=text('button','ussf18-close','×');close.type='button';close.setAttribute('aria-label',t('close'));
  const intro=text('div','');intro.append(title,text('p','',t('sub')));head.append(intro,close);
  const controls=text('div','ussf18-controls');const search=text('input','ussf18-search');search.type='search';search.placeholder=t('search');search.setAttribute('aria-label',t('search'));
  const kind=text('select','ussf18-kind');kind.setAttribute('aria-label',t('all'));
  const toggle=text('label','ussf18-toggle');const chk=text('input','');chk.type='checkbox';chk.checked=true;toggle.append(chk,text('span','',t('toggle')));
  controls.append(search,kind,toggle);
  const contents=text('div','ussf18-content');const list=text('div','ussf18-list');list.setAttribute('role','list');const detail=text('section','ussf18-detail');detail.setAttribute('aria-live','polite');contents.append(list,detail);
  const foot=text('p','ussf18-foot',t('note'));wrap.append(head,controls,contents,foot);dialog.append(wrap);document.body.append(dialog);
  Object.assign(el,{btn,dialog,title,subtitle:intro.querySelector('p'),close,search,kind,chk,toggle,list,detail,foot});
  btn.addEventListener('click',()=>{if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');load();});
  close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  search.addEventListener('input',render);kind.addEventListener('change',()=>{filter=kind.value;render();});
  chk.addEventListener('change',()=>{shown=chk.checked;updatePins();});
  new MutationObserver(m=>{if(m.some(x=>x.attributeName==='lang'))refresh();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  refresh();
 }
 function refresh(){if(!el.btn)return;el.dialog.dir=lang()==='en'?'ltr':'rtl';el.btn.textContent='🛡️ '+t('tab');el.title.textContent=t('title');el.subtitle.textContent=t('sub');el.close.setAttribute('aria-label',t('close'));el.search.placeholder=t('search');el.toggle.querySelector('span').textContent=t('toggle');el.foot.textContent=t('note');
  const old=el.kind.value;el.kind.replaceChildren();[['all',t('all')],['organization',t('org')],['site',t('site')]].forEach(([v,s])=>{const opt=text('option','',s);opt.value=v;el.kind.append(opt);});el.kind.value=old||'all';render();updateTitles();
 }
 function load(){if(records.length){render();initPins();return Promise.resolve();}if(loading)return loading;
  el.list.replaceChildren(text('p','',t('load')));
  loading=fetch(URL_DATA,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(d=>{
   if(!d||d.version!=='2.0.0'||!Array.isArray(d.records)||d.records.length!==63)throw Error('Unexpected data version');
   const ids=new Set(),coord=new Set();let pins=0, orgs=0,sites=0;
   d.records.forEach(r=>{if(ids.has(r.id)||!safe(r.source_url))throw Error('Invalid id/source');ids.add(r.id);if(r.kind==='organization'){orgs++;if(r.location)throw Error('Org pin forbidden');}else if(r.kind==='site'){sites++;if(r.location){pins++;if(r.location.not_exact_site!==true||r.location.precision!=='regional_city_reference')throw Error('Exact location policy');const k=r.location.lat+','+r.location.lon;if(coord.has(k))throw Error('Duplicate map region');coord.add(k);}}});
   if(orgs!==41||sites!==22||pins!==20)throw Error('Unexpected record count');
   records=d.records;selected=records[0].id;render();initPins();
  }).catch(e=>{el.list.replaceChildren(text('p','ussf18-error',t('error')));}).finally(()=>{loading=null;});return loading;
 }
 function results(){const q=norm(el.search.value),k=el.kind.value;return records.filter(r=>(k==='all'||r.kind===k)&&(!q||norm([r.name_fa,r.name_en,r.name_ar,r.role_fa,r.role_en,r.role_ar,r.description_fa,r.description_en,r.description_ar,r.region_fa,r.region_en,r.region_ar,r.country_fa,r.country_en,r.country_ar,r.id,r.parent_id].join(' ')).includes(q)));}
 function render(){if(!el.list||!records.length)return;let rows=results();el.list.replaceChildren();if(!rows.length){el.list.append(text('p','',t('empty')));el.detail.replaceChildren();return;}
  if(!rows.some(r=>r.id===selected))selected=rows[0].id;
  rows.forEach(r=>{const b=text('button','ussf18-item');b.type='button';b.classList.toggle('active',r.id===selected);const h=text('strong','',nm(r)),p=text('small','',r.kind==='site'? (r['region_'+lang()]||r.region_fa||r.region_en||'') : ((r['subcategory_'+lang()]||r.subcategory)+' · '+(r.quality||'')));b.append(h,p);b.addEventListener('click',()=>{selected=r.id;render();});el.list.append(b);});
  detail(records.find(r=>r.id===selected));
 }
 function detail(r){el.detail.replaceChildren();if(!r)return;el.detail.append(text('h3','',nm(r)),text('p','ussf18-role',role(r)));
  const desc=r['description_'+lang()]||r.description_fa||r.description_en;if(desc)el.detail.append(text('p','ussf18-description',desc));
  const meta=text('dl','ussf18-meta');function add(k,v){if(!v)return;meta.append(text('dt','',k),text('dd','',v));}
  add(t('country'),r['country_'+lang()]||r.country_fa||r.country_en);
  add(t('scope'),r.quality==='A'?t('a'):t('b'));
  add(t('parent'),r['parent_name_'+lang()]||r.parent_name_fa||r.parent_name_en);
  if(r.kind==='site'){add(t('loc'),r['region_'+lang()]||r.region_fa||r.region_en);add(t('scope'),r.location?t('pin'):(r.existing_record_ref?t('linked'):t('same')));}
  const caution=r['caution_'+lang()]||r.caution_fa;if(caution)add(lang()==='ar'?'تنبيه':(lang()==='en'?'Note':'توضیح'),caution);el.detail.append(meta);
  const scope=r['profile_scope_'+lang()]||r.profile_scope_fa;if(scope)el.detail.append(text('p','ussf18-foot',scope));
  const url=safe(r.source_url);if(url){const a=text('a','ussf18-source',t('source'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';el.detail.append(a);}
  if(r.location){const b=text('button','ussf18-map-action',t('locate'));b.type='button';b.addEventListener('click',()=>{if(el.dialog.open)el.dialog.close();const m=window.map;if(m&&typeof m.flyTo==='function')m.flyTo({center:[r.location.lon,r.location.lat],zoom:5,essential:true});});el.detail.append(b);}
  if(r.existing_record_ref)el.detail.append(text('p','ussf18-linked',r.existing_record_ref));
 }
 function initPins(){if(!records.length||!shown||!window.maplibregl||!window.map||typeof window.map.getCanvas!=='function')return;
  if(mapInstance===window.map&&markers.length===20){updatePins();return;}
  markers.forEach(x=>{try{x.marker.remove();}catch(_){}});markers=[];mapInstance=window.map;
  records.filter(r=>r.kind==='site'&&r.location).forEach(r=>{
   const button=text('button','ussf18-pin','🛡');button.type='button';button.setAttribute('aria-label',nm(r)+' — '+t('loc'));
   button.title=nm(r)+' — '+t('loc');button.addEventListener('click',()=>{selected=r.id;if(!el.dialog.open){if(el.dialog.showModal)el.dialog.showModal();else el.dialog.setAttribute('open','');}el.kind.value='site';filter='site';render();});
   const marker=new window.maplibregl.Marker({element:button,anchor:'bottom'}).setLngLat([r.location.lon,r.location.lat]).addTo(window.map);
   markers.push({marker,button,r});
  });updatePins();
 }
 function updatePins(){markers.forEach(o=>{o.button.style.display=shown?'grid':'none';});}
 function updateTitles(){markers.forEach(o=>{o.button.title=nm(o.r)+' — '+t('loc');o.button.setAttribute('aria-label',o.button.title);});}
 function boot(){build();load();let attempts=0;const interval=setInterval(()=>{if(!document.body.isConnected){clearInterval(interval);return;}if(!el.btn)build();initPins();if(++attempts>100)clearInterval(interval);},1000);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
