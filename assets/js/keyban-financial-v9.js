/* S9 financial pilot. Fiscal period + unit + scope explicit, no totals or imputed values. */
(function(w,d){
'use strict';if(w.KEYBAN_FINANCIAL_V9||w.RASPEHR_PROFILE_EMBEDDED)return;w.KEYBAN_FINANCIAL_V9=true;
const $=id=>d.getElementById(id);
const lang=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const labels={
 fa:{title:'داده‌های مالی مستند',open:'نمایش نمودارهای مالی',close:'بستن داده‌های مالی',metric:'شاخص مالی',activity:'حوزه اصلی در کی‌بان',currency:'ارز',from:'از سال مالی',to:'تا سال مالی',scope:'دامنه انتخاب',selected:'موارد انتخاب‌شده در مقایسه',all:'همه موارد دارای داده',revenue:'درآمد سالانه',stockholders_equity:'حقوق صاحبان سهام در پایان سال',paid_in_capital:'سرمایه پرداخت‌شده دفتری',satmaker:'ماهواره‌سازی',launch:'پرتاب',loading:'در حال خواندن داده‌های مالی…',error:'داده مالی بارگذاری نشد؛ دوباره تلاش کنید.',empty:'برای این انتخاب داده مالی مستند موجود نیست. نبود داده صفر نیست.',note:'پوشش آزمایشی؛ ارقام تلفیقی کل گروه‌اند، نه درآمد اختصاصی حوزه فعالیت. سال‌های مالی هم‌پایان نیستند؛ تاریخ دقیق را بررسی کنید. بدون تبدیل ارز یا جمع‌کردن شرکت‌ها.',definition:['درآمد سالانه گزارش‌شده در صورت سود و زیان؛ نه سود خالص.','حقوق صاحبان سهام گزارش‌شده در ترازنامه؛ نه ارزش بازار یا سرمایه ثبت‌شده.','مجموع ارزش اسمی سهام عادی و ممتاز به‌علاوه مازاد سرمایه پرداخت‌شده؛ برآورد ارزش بازار یا مبلغ جذب‌شده طی سال نیست.'],unit:'میلیون',date:'پایان سال مالی',source:'گزارش سالانه رسمی',missing:'ثبت نشده',coverage:'پوشش داده',by:'تلفیقی · US GAAP'},
 en:{title:'Documented financial data',open:'Show financial charts',close:'Hide financial data',metric:'Financial metric',activity:'Primary KEYBAN activity',currency:'Currency',from:'From fiscal year',to:'To fiscal year',scope:'Selection',selected:'Selected comparison records',all:'All documented records',revenue:'Annual revenue',stockholders_equity:'Stockholders’ equity at year-end',paid_in_capital:'Book paid-in capital',satmaker:'Satellite manufacturing',launch:'Launch',loading:'Reading financial data…',error:'Financial data could not load; retry.',empty:'No documented financial figures for this selection. Missing is not zero.',note:'Pilot coverage; consolidated group figures, not activity-segment revenue. Fiscal years end on different dates; check the exact period. No FX conversion or company totals.',definition:['Reported annual revenue, not net income.','Reported balance-sheet equity, not market value or registered capital.','Common and preferred stock par amounts plus additional paid-in capital; not market value or capital raised during the year.'],unit:'million',date:'Fiscal year end',source:'Official annual report',missing:'Not recorded',coverage:'Data coverage',by:'Consolidated · US GAAP'},
 ar:{title:'البيانات المالية الموثقة',open:'عرض الرسوم المالية',close:'إخفاء البيانات المالية',metric:'المؤشر المالي',activity:'النشاط الرئيسي في کی‌بان',currency:'العملة',from:'من السنة المالية',to:'إلى السنة المالية',scope:'نطاق الاختيار',selected:'السجلات المحددة للمقارنة',all:'كل السجلات الموثقة',revenue:'الإيرادات السنوية',stockholders_equity:'حقوق المساهمين في نهاية السنة',paid_in_capital:'رأس المال المدفوع الدفتري',satmaker:'تصنيع الأقمار',launch:'الإطلاق',loading:'جارٍ قراءة البيانات المالية…',error:'تعذر تحميل البيانات المالية؛ حاول مرة أخرى.',empty:'لا توجد بيانات مالية موثقة لهذا الاختيار. الغياب لا يعني الصفر.',note:'تغطية تجريبية؛ الأرقام تخص المجموعة الموحدة وليست إيرادات القطاع المحدد. تختلف تواريخ نهاية السنة المالية؛ لا تحويل للعملات ولا جمع للشركات.',definition:['الإيرادات السنوية المعلنة وليست صافي الربح.','حقوق المساهمين في الميزانية وليست القيمة السوقية أو رأس المال المسجل.','القيمة الاسمية للأسهم العادية والممتازة إضافة إلى رأس المال المدفوع الإضافي؛ ليست قيمة سوقية أو تمويل السنة.'],unit:'مليون',date:'نهاية السنة المالية',source:'التقرير السنوي الرسمي',missing:'غير مسجل',coverage:'تغطية البيانات',by:'موحدة · US GAAP'}
};
Object.assign(labels.fa,{inspace_services:'خدمات فضایی',note:'پوشش مستند اما ناقص؛ ارقام کل گروه هستند نه درآمد تفکیکی حوزه. تاریخ پایان سال مالی متفاوت است. تبدیل ارز یا جمع شرکت‌ها انجام نمی‌شود.',stockholders_equity:'حقوق صاحبان سهام شرکت اصلی',definition:['درآمد سالانه گزارش‌شده، نه سود خالص.','حقوق دائمی منتسب به شرکت اصلی؛ بدون منافع فاقد کنترل و حقوق موقت، نه ارزش بازار.','ارزش اسمی سهام عادی و ممتاز در حقوق دائمی به‌علاوه صرف سهام؛ بدون حقوق موقت.']});
Object.assign(labels.en,{inspace_services:'In-space services',note:'Documented partial coverage; group totals, not activity-segment revenue. Fiscal year dates differ. No FX conversion or company totals.',stockholders_equity:'Parent-attributable equity',definition:['Reported annual revenue, not net income.','Permanent equity attributable to the parent, excluding noncontrolling and temporary equity; not market value.','Permanent equity common and preferred stock par amounts plus additional paid-in capital; excludes temporary equity.']});
Object.assign(labels.ar,{inspace_services:'الخدمات الفضائية',note:'تغطية موثقة جزئية؛ إجمالي المجموعة وليس إيرادات القطاع. تختلف نهاية السنوات المالية؛ لا تحويل للعملات ولا جمع للشركات.',stockholders_equity:'حقوق الملكية للشركة الأم',definition:['الإيرادات السنوية وليست صافي الربح.','حقوق الملكية الدائمة للشركة الأم دون حقوق غير المسيطرين أو الحقوق المؤقتة، ليست قيمة سوقية.','القيمة الاسمية للأسهم ضمن الحقوق الدائمة إضافة إلى رأس المال المدفوع الإضافي؛ تستثنى الحقوق المؤقتة.']});
Object.assign(labels.fa,{currencyHint:'برای مشاهده شرکت‌های دارای ارز دیگر، ارز را تغییر دهید. ارقام ارزهای متفاوت با هم جمع نمی‌شوند. استاندارد حسابداری هر رکورد درج شده است.',definition:['درآمد سالانه گزارش‌شده، نه سود خالص.','حقوق دائمی منتسب به شرکت اصلی؛ بدون منافع فاقد کنترل و حقوق موقت، نه ارزش بازار.','سرمایه اسمی و صرف سهام در حقوق دائمی؛ بدون حقوق موقت.']});
Object.assign(labels.en,{currencyHint:'Change currency to view entities reporting in another currency. Different currencies are not combined. Accounting standards are shown per record.',definition:['Reported annual revenue, not net income.','Permanent equity attributable to the parent; excludes noncontrolling and temporary equity.','Permanent share capital plus share premium or additional paid-in capital.']});
Object.assign(labels.ar,{currencyHint:'غيّر العملة لعرض شركات بعملة أخرى. لا تُجمع العملات المختلفة. يظهر معيار المحاسبة لكل سجل.',definition:['الإيرادات السنوية وليست صافي الربح.','حقوق الملكية الدائمة للشركة الأم دون الحقوق المؤقتة وغير المسيطرة.','رأس المال وعلاوة الإصدار ضمن الحقوق الدائمة.']});
const metrics=['revenue','stockholders_equity','paid_in_capital'];
const fold=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200f]/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function trustedSource(source){try{const u=new URL(source?.url);return u.protocol==='https:'&&['www.sec.gov','www.avio.com','www.emarketstorage.it'].includes(u.hostname)&&!u.username&&!u.password&&typeof source.title==='string'&&source.title.trim()&&typeof source.sections==='string'&&source.sections.trim()&&validDate(source.checked_on)}catch(_){return false}}
function validate(data){
 if(data?.schema_version!==1||!Array.isArray(data.entities)||!data.sources||!data.entities.length)throw Error('financial schema');
 const ids=new Set(),aliasOwners=new Map();
 for(const e of data.entities){if(typeof e.catalog_id!=='string'||ids.has(e.catalog_id)||!e.legal_name||!Array.isArray(e.aliases)||!Array.isArray(e.periods)||!e.activity)throw Error('financial entity');ids.add(e.catalog_id);
  for(const a of e.aliases.map(fold)){if(!a||aliasOwners.has(a)&&aliasOwners.get(a)!==e.catalog_id)throw Error('ambiguous alias');aliasOwners.set(a,e.catalog_id)}
  const dates=new Set();for(const r of e.periods){if(!validDate(r.fiscal_year_end)||r.period_months!==12||!/^[A-Z]{3}$/.test(r.currency)||!['units','thousands'].includes(r.unit)||r.scope!=='consolidated_group'||!['US_GAAP','IFRS'].includes(r.accounting_standard))throw Error('incomparable financial row');
   const key=r.fiscal_year_end+'|'+r.currency;if(dates.has(key))throw Error('duplicate fiscal row');dates.add(key);
   const source=data.sources[r.source_id];if(!trustedSource(source))throw Error('unverified source');
   for(const key of metrics)if(r[key]!==null&&!Number.isSafeInteger(r[key]))throw Error('invalid value');
   if(r.paid_in_capital!==null){const p=r.paid_in_components;if(!p||!Object.values(p).every(Number.isSafeInteger)||p.common_stock+p.preferred_stock+p.additional_paid_in_capital!==r.paid_in_capital)throw Error('invalid paid-in calculation')}
  }
 }
 return data;
}
function filterRows(data,options){
 const selection=new Set((options.selection||[]).map(fold));const rows=[];
 if(!metrics.includes(options.metric)||Number(options.from)>Number(options.to))return rows;
 for(const e of data.entities){
  if(options.mode==='selected'&&!e.aliases.some(a=>selection.has(fold(a)))&&!selection.has(fold(e.catalog_id)))continue;
  if(options.activity!=='all'&&e.activity!==options.activity)continue;
  for(const r of e.periods){const y=Number(r.fiscal_year_end.slice(0,4));if(r.currency!==options.currency||y<Number(options.from)||y>Number(options.to))continue;
   rows.push({e,r,value:r[options.metric]===null?null:r[options.metric]/(r.unit==='units'?1000000:1000),source:data.sources[r.source_id]});
  }
 }
 return rows.sort((a,b)=>a.e.legal_name.localeCompare(b.e.legal_name)||a.r.fiscal_year_end.localeCompare(b.r.fiscal_year_end));
}
function preferredCurrency(data,selection,prior){const selected=new Set(selection.map(fold));const matching=data.entities.filter(e=>selected.has(fold(e.catalog_id))||e.aliases.some(a=>selected.has(fold(a))));const currencies=[...new Set(matching.flatMap(e=>e.periods.map(p=>p.currency)))];return currencies.length===1?currencies[0]:prior}
function init(){
 const dialog=$('rsc-dialog'),table=$('rsc-table-container'),chosen=$('rsc-selected');if(!dialog||!table||!chosen)return;
 const root=d.createElement('section');root.className='keyban-financial';const button=d.createElement('button');button.type='button';button.className='keyban-financial-toggle';button.setAttribute('aria-expanded','false');
 const panel=d.createElement('div');panel.id='keyban-financial-panel';panel.hidden=true;button.setAttribute('aria-controls',panel.id);root.append(button,panel);table.before(root);
 let data=null,loading=null,expanded=false,controls={},output=null,note=null,initialized=false;
 const state={metric:'revenue',activity:'all',currency:'USD',from:'2023',to:'2026',mode:'selected'};
 const tr=()=>labels[lang()];const text=(tag,copy,cls)=>{const a=d.createElement(tag);if(cls)a.className=cls;a.textContent=copy;return a;};
 function selected(){return [...chosen.querySelectorAll('.rsc-selected-chip>span')].map(e=>e.textContent.trim())}
 function makeControl(container,key,values){const l=d.createElement('label'),s=d.createElement('select'),caption=text('span',tr()[key==='mode'?'scope':key]||key);l.append(caption,s);for(const [v,label] of values){const o=text('option',label);o.value=v;s.append(o)}if(!values.some(v=>v[0]===state[key]))state[key]=values[0][0];s.value=state[key];s.addEventListener('change',()=>{state[key]=s.value;renderRows()});container.append(l);controls[key]=s;}
 function build(){
  panel.replaceChildren(text('h3',tr().title),text('p',tr().note,'keyban-financial-note'),text('p',tr().currencyHint,'keyban-financial-note'));controls={};
  const form=d.createElement('div');form.className='keyban-financial-filters';
  const years=[...new Set(data.entities.flatMap(e=>e.periods.map(p=>p.fiscal_year_end.slice(0,4))))].sort();
  const currencies=[...new Set(data.entities.flatMap(e=>e.periods.map(p=>p.currency)))];
  const activities=[...new Set(data.entities.map(e=>e.activity))];
  makeControl(form,'metric',metrics.map(k=>[k,tr()[k]]));makeControl(form,'activity',[['all',tr().all],...activities.map(k=>[k,tr()[k]||k])]);makeControl(form,'currency',currencies.map(k=>[k,k]));
  makeControl(form,'from',years.map(k=>[k,k]));makeControl(form,'to',years.map(k=>[k,k]));makeControl(form,'mode',[['selected',tr().selected],['all',tr().all]]);
  note=text('p','','keyban-financial-note');output=d.createElement('div');output.className='keyban-financial-output';output.setAttribute('aria-live','polite');panel.append(form,note,output);renderRows();
 }
 function renderRows(){if(!data||!output)return;const t=tr(),rows=filterRows(data,{...state,selection:selected()});note.textContent=t.definition[metrics.indexOf(state.metric)];
  output.replaceChildren(text('p',t.coverage+': '+rows.filter(r=>r.value!==null).length+' / '+rows.length+' · '+t.unit+' '+state.currency,'keyban-financial-note'));
  if(!rows.length){output.append(text('p',t.empty),text('p',t.currencyHint,'keyban-financial-note'));return;}
  const lo=Math.min(0,...rows.filter(x=>x.value!==null).map(x=>x.value)),hi=Math.max(0,...rows.filter(x=>x.value!==null).map(x=>x.value)),span=hi-lo||1,zero=(-lo/span)*100;
  const list=d.createElement('ul');list.className='keyban-financial-list';
  for(const {e,r,value,source} of rows){const li=d.createElement('li');const name=text('strong',e.legal_name+' · '+r.fiscal_year_end);name.dir='ltr';const amount=text('span',value===null?t.missing:new Intl.NumberFormat(lang(),{minimumFractionDigits:0,maximumFractionDigits:3}).format(value)+' '+t.unit+' '+r.currency);amount.className='keyban-financial-amount';
   const header=d.createElement('div');header.className='keyban-financial-row';header.append(name,amount);li.append(header);
   if(value!==null){const track=d.createElement('div');track.className='keyban-financial-track';track.setAttribute('aria-hidden','true');const bar=d.createElement('span');bar.className='keyban-financial-bar';bar.style.left=(Math.min(0,value)-lo)/span*100+'%';bar.style.width=Math.abs(value)/span*100+'%';const axis=d.createElement('i');axis.style.left=zero+'%';track.append(axis,bar);li.append(track)}
   const meta=text('small',(t[e.activity]||e.activity)+' · '+t.by.split(' · ')[0]+' · '+(r.accounting_standard==='IFRS'?'IFRS':'US GAAP')+' · '+t.date+' '+r.fiscal_year_end);li.append(meta);if(e.comparability_note?.[lang()])li.append(text('small',e.comparability_note[lang()],'keyban-financial-note'));
   const a=text('a',t.source+' — '+source.title);a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';a.title=source.sections;li.append(a);list.append(li);
  }
  output.append(list);
 }
 async function load(){if(data)return data;if(loading)return loading;loading=w.fetch('data/keyban_financial_v1.json?v=20261216-s11b',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(validate).then(v=>data=v).finally(()=>{loading=null});return loading;}
 async function show(){expanded=true;panel.hidden=false;button.textContent=tr().close;button.setAttribute('aria-expanded','true');panel.replaceChildren(text('p',tr().loading));try{await load();if(expanded){if(!initialized){const chosenNow=selected();state.mode=chosenNow.length?'selected':'all';state.currency=preferredCurrency(data,chosenNow,state.currency);initialized=true}build()}}catch(e){if(expanded){panel.replaceChildren(text('p',tr().error));const retry=text('button',tr().open);retry.type='button';retry.addEventListener('click',show);panel.append(retry)}}}
 button.textContent=tr().open;button.addEventListener('click',()=>{if(expanded){expanded=false;panel.hidden=true;button.textContent=tr().open;button.setAttribute('aria-expanded','false')}else show()});
 new MutationObserver(()=>{button.textContent=expanded?tr().close:tr().open;if(expanded&&data)build()}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(()=>{if(expanded&&data)renderRows()}).observe(chosen,{childList:true,subtree:true});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
