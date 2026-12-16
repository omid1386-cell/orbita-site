/* S8: sourced civil science mission partner roles; independent of the catalogue's operator field. */
(function(w,d){
'use strict';if(w.KEYBAN_MISSION_PARTNERS_V8||w.RASPEHR_PROFILE_EMBEDDED)return;w.KEYBAN_MISSION_PARTNERS_V8=true;
const lang=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const words={
fa:{title:'نقش مستند شرکای علمی',note:'این فهرست گزیده‌ای از نقش‌های انتشار‌یافته است؛ تمام پیمانکاران و شرکا را پوشش نمی‌دهد.',source:'منبع رسمی',load:'در حال دریافت نقش شرکا…',missing:'هنوز نقش مستند شرکا برای این مأموریت ثبت نشده است.',error:'دریافت منابع نقش شرکا ناموفق بود.',retry:'تلاش دوباره',country:'اگر روی نقشه کشوری داده‌ای نمی‌بینید، ابتدا عبارت جست‌وجو را پاک کنید و لایه سازمان‌های فضایی را فعال کنید. بعضی داده‌ها فقط بعد از بارگیری لایه ظاهر می‌شوند؛ نبود نشانگر به معنی نبود فعالیت فضایی نیست.'},
en:{title:'Documented science partner roles',note:'Selected published contributions; not a complete list of partners or contractors.',source:'Official source',load:'Reading partner roles…',missing:'Documented partner roles are not yet recorded for this mission.',error:'Partner role sources could not load.',retry:'Retry',country:'If a country appears empty, clear map search and enable the Space agencies layer. Records may appear only after a layer loads; no marker does not mean no space activity.'},
ar:{title:'أدوار الشركاء العلميين الموثقة',note:'مساهمات منشورة مختارة؛ ليست قائمة شاملة للشركاء أو المتعاقدين.',source:'المصدر الرسمي',load:'جارٍ تحميل أدوار الشركاء…',missing:'لم تُسجل أدوار الشركاء الموثقة لهذه المهمة بعد.',error:'تعذر تحميل مصادر الأدوار.',retry:'إعادة المحاولة',country:'إذا بدت دولة فارغة، امسح البحث وفعّل طبقة وكالات الفضاء. قد تظهر السجلات بعد تحميل الطبقة؛ غياب العلامة لا يعني غياب النشاط الفضائي.'}};
const el=(tag,val,cls)=>{const n=d.createElement(tag);if(val)n.textContent=val;if(cls)n.className=cls;return n};
const safeSource=s=>s&&typeof s.title==='string'&&/^https:\/\/(science\.nasa\.gov|www\.esa\.int)\//.test(s.url||'');
function validate(v){if(v?.schema_version!==1||!v.missions||Array.isArray(v.missions))throw Error('schema');for(const [id,m] of Object.entries(v.missions)){if(!/^mission:[a-z0-9-]+$/.test(id)||!safeSource(m.source)||!Array.isArray(m.roles)||m.roles.length<2)throw Error('mission');const seen=new Set();for(const r of m.roles){if(!r.partner||seen.has(r.partner)||!['fa','en','ar'].every(k=>typeof r[k]==='string'&&r[k].trim())||r.source&&!safeSource(r.source))throw Error('role');seen.add(r.partner)}}return v}
function init(){
 const dialog=d.getElementById('raspehrMissionBankDialog'),body=d.getElementById('rsmb-detail-body');let cache,pending,scheduled=false,failed=false;
 const guide=d.querySelector('.site-guide-topics');let tip;
 function help(){if(!guide)return;if(!tip){tip=el('p','','keyban-country-coverage-note');guide.prepend(tip)}const t=words[lang()].country;if(tip.textContent!==t)tip.textContent=t}
 function load(){if(cache)return Promise.resolve(cache);if(pending)return pending;pending=w.fetch('data/keyban_mission_partners_v1.json?v=20261216-s11a',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(validate).then(v=>{cache=v;failed=false;return v}).catch(()=>{failed=true}).finally(()=>{pending=null;queue()});return pending}
 function source(s,t){const a=el('a',t.source+' — '+s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';return a}
 function render(){scheduled=false;help();if(!body||!dialog?.open)return;
  const id=(body.querySelector('.rsmb-id')?.textContent||'').replace(/^ID:\s*/,'').trim();if(!/^mission:[a-z0-9-]+$/.test(id))return;
  const k=lang(),t=words[k],status=cache?'ready':failed?'error':'loading',key=id+'|'+k+'|'+status;
  let section=body.querySelector('.keyban-mission-partners');if(section?.dataset.key===key)return;
  if(section)section.remove();section=el('section','','keyban-mission-partners');section.dataset.key=key;section.append(el('h4',t.title));
  if(!cache){section.append(el('p',failed?t.error:t.load));if(failed){const retry=el('button',t.retry);retry.type='button';retry.addEventListener('click',()=>{failed=false;load();queue()});section.append(retry)}else load()}
  else{const m=cache.missions[id];if(!m)section.append(el('p',t.missing));else{section.append(el('p',t.note,'keyban-partner-note'));const ul=el('ul');for(const r of m.roles){const li=el('li');li.append(el('strong',r.partner),el('p',r[k]));if(r.source)li.append(source(r.source,t));ul.append(li)}section.append(ul,source(m.source,t))}}
  const marker=body.querySelector('.rsmb-id');if(marker)marker.before(section);else body.append(section);
 }
 function queue(){if(!scheduled){scheduled=true;w.requestAnimationFrame(render)}}
 if(body&&dialog){new MutationObserver(queue).observe(body,{childList:true,subtree:true});new MutationObserver(queue).observe(dialog,{attributes:true,attributeFilter:['open','class']})}
 new MutationObserver(queue).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});queue()
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
