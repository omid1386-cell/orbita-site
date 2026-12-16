/* KEYBAN S4/S5: additive navigation, source validation and relationship help. */
(function(w,d){
'use strict';
if(w.KEYBAN_RESEARCH_V45 || w.RASPEHR_PROFILE_EMBEDDED)return;
w.KEYBAN_RESEARCH_V45=true;
const $=id=>d.getElementById(id);
const lang=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const tr=(fa,en,ar)=>({fa,en,ar})[lang()];
const D={
manufactures:['تولیدکننده محصول','Manufactures','يصنّع','سازنده محصول مشخص‌شده در منبع است؛ نه لزوماً سازنده همه اجزا. نمونه: تولید پنل خورشیدی یک ماهواره.','Makes the named product, not necessarily every component. Example: a satellite solar panel.','يصنّع المنتج المحدد، وليس كل مكوناته بالضرورة. مثال: لوح شمسي لقمر صناعي.'],
installed_on:['نصب‌شده روی سازه یا سامانه','Installed on','مثبّت على','قطعه یا ابزار روی سامانه نام‌برده نصب شده است؛ این رابطه مالکیت یا بهره‌برداری را ثابت نمی‌کند. نمونه: دوربین یک مأموریت علمی.','A component is installed on the named system; this does not prove ownership or operation. Example: a science camera.','مكوّن مثبت على النظام المذكور؛ لا يثبت الملكية أو التشغيل. مثال: كاميرا علمية.'],
built_satellite:['سازنده ماهواره','Built satellite','صانع القمر الصناعي','نقش ساخت ماهواره ثبت شده است و الزاماً به معنی مالکیت یا بهره‌برداری نیست. نمونه: ساخت ماهواره آموزشی برای دانشگاه.','Satellite construction is documented; ownership and operation are separate. Example: building a university satellite.','دور البناء موثق؛ الملكية والتشغيل منفصلان. مثال: بناء قمر جامعي.'],
operates_service:['بهره‌بردار خدمت','Operates service','يشغّل الخدمة','مسئول ارائه یا بهره‌برداری از خدمت نام‌برده است؛ نه الزاماً مالک تجهیزات. نمونه: ارائه خدمت داده‌های هواشناسی.','Operates the named service, not necessarily its assets. Example: weather-data service.','يشغّل الخدمة المذكورة، وليس بالضرورة مالك التجهيزات. مثال: خدمة بيانات الطقس.'],
manufactures_operates:['سازنده و بهره‌بردار','Manufactures and operates','يصنّع ويشغّل','هر دو نقش ساخت و بهره‌برداری برای همان مورد مستند شده‌اند؛ دامنه ادعا محدود به منبع است. نمونه: ساخت و بهره‌برداری از یک ابزار پژوهشی.','Both construction and operation are documented for the same item. Example: a research instrument.','دورا التصنيع والتشغيل موثقان للعنصر نفسه. مثال: أداة بحثية.'],
gnc_development:['توسعه سامانه هدایت، ناوبری و کنترل','GNC development','تطوير التوجيه والملاحة والتحكم','مشارکت در توسعه این زیرسامانه ثبت شده است؛ نه اثبات ساخت کل فضاپیما یا کارکرد عملیاتی. نمونه: پژوهش کنترل وضعیت ماهواره آموزشی.','Development contribution to this subsystem, not proof of overall spacecraft manufacture or operation. Example: academic attitude-control research.','مساهمة تطويرية لهذا النظام الفرعي، وليست إثبات تصنيع أو تشغيل المركبة كاملة. مثال: بحث جامعي للتحكم في الوضعية.'],
spacecraft_bus_supplier:['تأمین‌کننده سکوی اصلی فضاپیما (باس)','Spacecraft bus supplier','مورّد منصة المركبة الفضائية','سکوی پایه فضاپیما را تأمین کرده است؛ رابطه شامل محموله یا بهره‌برداری نمی‌شود مگر مستند باشد. نمونه: سکوی یک ماهواره علمی.','Supplies the base spacecraft platform; payload and operation require separate evidence. Example: a science satellite platform.','يورّد المنصة الأساسية؛ الحمولة والتشغيل يحتاجان إلى دليل منفصل. مثال: منصة قمر علمي.'],
experiment_contributor:['مشارکت‌کننده در آزمایش','Experiment contributor','مساهم في تجربة','نقش مشخصی در آزمایش مستند شده است؛ نه لزوماً مدیریت کل مأموریت. نمونه: همکاری در آزمایش علمی ریزگرانش.','A documented contribution to an experiment, not necessarily mission management. Example: microgravity science.','مساهمة موثقة في تجربة، لا تعني إدارة المهمة. مثال: تجربة علمية في الجاذبية الصغرى.'],
mission_collaborator:['همکار مأموریت','Mission collaborator','شريك في المهمة','همکاری در مأموریت نام‌برده ثبت شده است؛ نوع همکاری باید از منبع همان رابطه مشخص شود. نمونه: همکاری دو دانشگاه در مأموریت علمی.','Collaboration on the named mission; the source defines its specific role. Example: two universities on a science mission.','تعاون في المهمة المذكورة؛ يحدد المصدر الدور. مثال: جامعتان في مهمة علمية.'],
research_mission:['مأموریت پژوهشی مرتبط','Research mission','مهمة بحثية','مأموریت با فعالیت پژوهشی موجودیت مرتبط است؛ نقش دقیق بدون شاهد مستقل تعیین نمی‌شود. نمونه: آزمایش علمی دانشگاهی.','A research mission is associated with the entity; specific roles need evidence. Example: a university science experiment.','مهمة بحثية مرتبطة بالكيان؛ الدور المحدد يحتاج إلى دليل. مثال: تجربة جامعية.'],
institutional_facility:['تأسیسات وابسته به نهاد','Institutional facility','منشأة تابعة لمؤسسة','ارتباط سازمانی میان نهاد و تأسیسات ثبت شده است؛ مالکیت حقوقی یا وضعیت امروز نیازمند مدرک جداگانه است. نمونه: آزمایشگاه دانشگاه.','Institutional association with a facility; legal ownership and current status require separate evidence. Example: university lab.','ارتباط مؤسسي بمنشأة؛ الملكية القانونية والوضع الحالي يحتاجان لدليل. مثال: مختبر جامعي.'],
ground_network_member:['عضو شبکه زمینی','Ground network member','عضو شبكة أرضية','عضویت یا ارتباط با شبکه زمینی در بازه مستند گزارش شده است؛ جزئیات بهره‌برداری استنباط نمی‌شود. نمونه: شبکه علمی دانشگاهی.','Membership or association in the documented period; no operational details are inferred. Example: an academic network.','عضوية أو ارتباط في الفترة الموثقة؛ لا تستنتج تفاصيل تشغيلية. مثال: شبكة جامعية.'],
remote_station_control:['کنترل از راه دور ایستگاه','Remote station control','تحكم عن بعد بمحطة','منبع رابطه کنترل از راه دور را ذکر می‌کند؛ نحوه اجرا و سطح دسترسی مشخص نیست. نمونه عمومی: مدیریت یک ایستگاه علمی.','Source records remote management; implementation and access are not established. Example: a science station.','يذكر المصدر إدارة عن بعد؛ لا يحدد طريقة التنفيذ أو الصلاحيات. مثال: محطة علمية.'],
mission_tested:['آزمون مأموریت در تأسیسات','Mission tested at facility','اختبار المهمة في منشأة','آزمون مشخص در تأسیسات نام‌برده مستند شده است؛ به معنی تأیید همه آزمون‌ها نیست. نمونه: آزمون محیطی ابزار علمی.','Specific testing at the named facility is documented, not all tests. Example: environmental testing of a scientific instrument.','اختبار محدد في المنشأة موثق، لا كل الاختبارات. مثال: اختبار بيئي لأداة علمية.'],
ground_support:['پشتیبانی زمینی','Ground support','دعم أرضي','ارائه پشتیبانی زمینی برای مورد مشخص ثبت شده است؛ جزئیات وظایف به منبع محدود است. نمونه: دریافت داده یک مأموریت پژوهشی.','Ground support for the named item is recorded; scope depends on evidence. Example: receiving research data.','دعم أرضي للعنصر المذكور؛ النطاق يتبع الدليل. مثال: استقبال بيانات بحثية.'],
mission_control:['کنترل مأموریت','Mission control','التحكم في المهمة','نقش کنترل مأموریت نام‌برده ثبت شده است؛ نوع و حدود مسئولیت باید جداگانه مستند باشد. نمونه: کنترل یک مأموریت علمی.','Mission-control role is recorded; exact responsibility needs evidence. Example: a science mission.','دور التحكم في المهمة مسجل؛ حدود المسؤولية تحتاج إلى دليل. مثال: مهمة علمية.'],
documented_launch_service:['ارائه خدمت پرتاب مستند','Documented launch service','خدمة إطلاق موثقة','منبع ارائه یک خدمت پرتاب را ثبت کرده است؛ به معنی قرارداد دائمی یا همه پرتاب‌ها نیست. نمونه: پرتاب ماهواره آموزشی.','A specific launch service is documented, not a permanent contract. Example: a university satellite launch.','خدمة إطلاق محددة موثقة، وليست عقداً دائماً. مثال: إطلاق قمر جامعي.'],
operated_by_or_related_to:['ارتباط ثبت‌شده با بهره‌بردار','Associated with operator','مرتبط بالمشغّل','منبع ارتباط با بهره‌بردار را گزارش کرده است؛ نوع دقیق رابطه یا مالکیت را نمی‌توان نتیجه گرفت. نمونه: مرتبط بودن با نهاد ارائه خدمت علمی.','An operator association is recorded; ownership or exact relationship is not inferred. Example: a scientific service provider.','ارتباط بالمشغّل مسجل؛ لا تستنتج الملكية أو طبيعة العلاقة الدقيقة. مثال: مقدم خدمة علمية.'],
hosts_operational_facility:['میزبان تأسیسات عملیاتی','Hosts operational facility','يستضيف منشأة تشغيلية','میزبانی تأسیسات در منبع ثبت شده است؛ به معنی مالکیت یا استقلال آن نیست. نمونه: میزبانی آزمایشگاه پژوهشی.','Hosting is documented, not necessarily ownership or independence. Example: hosting a research lab.','الاستضافة موثقة؛ لا تعني الملكية أو الاستقلال. مثال: استضافة مختبر بحثي.'],
associated_subfacility:['زیرمجموعه تأسیسات مرتبط','Associated subfacility','منشأة فرعية مرتبطة','ارتباط یک زیرمجموعه تأسیسات با مجموعه بزرگ‌تر ثبت شده است؛ آن را پایگاه مستقل محسوب نکنید. نمونه: بخش آزمایشگاهی یک مرکز علمی.','A subfacility is linked to a larger facility; it is not an independent site. Example: a lab within a science center.','منشأة فرعية مرتبطة بمجمع أكبر؛ ليست موقعاً مستقلاً. مثال: مختبر داخل مركز علمي.'],
operator_listed_in_record:['بهره‌بردار ذکرشده در بانک مأموریت','Operator listed in record','المشغّل المذكور في السجل','نام بهره‌بردار از فیلد رکورد استخراج شده است؛ این پیوند به‌تنهایی تأیید مستقل نیست. نمونه: نام نهاد در رکورد مأموریت دانشگاهی.','Derived from a catalogue field, not independent evidence. Example: a university mission record.','مستخرج من حقل الفهرس وليس دليلاً مستقلاً. مثال: سجل مهمة جامعية.'],
site_listed_in_record:['محل ذکرشده در رکورد مأموریت','Site listed in record','الموقع المذكور في السجل','نام محل از رکورد مأموریت استخراج شده است؛ محل دقیق یا سکوی مستقل تأیید نمی‌شود. نمونه: ثبت نام مرکز در رکورد علمی.','Location comes from the mission record; exact site or pad is not independently verified. Example: a named center in a science record.','الموقع من سجل المهمة؛ لا يثبت الموقع الدقيق أو المنصة. مثال: اسم مركز في سجل علمي.']
};
const oldFa={'تولید می‌کند':'تولیدکننده محصول','روی آن نصب شده':'نصب‌شده روی سازه یا سامانه','تولید و بهره‌برداری':'سازنده و بهره‌بردار','توسعه هدایت، ناوبری و کنترل':'توسعه سامانه هدایت، ناوبری و کنترل','تأمین‌کننده باس فضاپیما':'تأمین‌کننده سکوی اصلی فضاپیما (باس)','مشارکت در آزمایش':'مشارکت‌کننده در آزمایش','مرتبط با بهره‌بردار':'ارتباط ثبت‌شده با بهره‌بردار','پایگاه درج‌شده در رکورد':'محل ذکرشده در رکورد مأموریت','اپراتور درج‌شده در رکورد':'بهره‌بردار ذکرشده در بانک مأموریت'};
const aliases={'https://www.esa.int/sl/missions/about-us/directorates/technology-engineering-and-quality/cubespec':'https://www.esa.int/missions/about-us/directorates/technology-engineering-and-quality/cubespec'};
function safeURL(raw){try{const u=new URL(String(raw||'').trim());if(!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password)return null;return aliases[u.href]||u.href}catch(_){return null}}
const sourceSelector='#raspehrRelationsDialog .rsrel-edge-actions a[href],#rsis-dialog .rsis-source-link[href],#rsif-dialog .rsif-source-list a[href],#rsmb-detail-body a[href],#detailBody .verified-claim-sources a[href],#detailBody .verified-profile-sources a[href],#detailBody a.verified-citation[href],#detailBody .verified-all-sources a[href]';
function adjustLink(a){const url=safeURL(a.getAttribute('href'));if(!url){if(/^(?:javascript|data|vbscript):/i.test((a.getAttribute('href')||'').trim())){a.removeAttribute('href');a.setAttribute('aria-disabled','true')}return;}if(a.href!==url)a.href=url;if(a.target!=='_blank')a.target='_blank';if(a.rel!=='noopener noreferrer')a.rel='noopener noreferrer';}
function help(){const sel=$('rsrel-relation');if(!sel)return;let l=lang(),i=l==='fa'?0:l==='en'?1:2;Array.from(sel.options).forEach(o=>{if(D[o.value]&&o.textContent!==D[o.value][i])o.textContent=D[o.value][i]});let box=$('keyban-r45-help');if(!box){box=d.createElement('div');box.id='keyban-r45-help';box.className='keyban-r45-help';box.setAttribute('role','status');const parent=sel.closest('.rsrel-controls')||sel.parentElement;parent.appendChild(box);sel.setAttribute('aria-describedby',box.id)}const row=D[sel.value];const title=row?row[i]:tr('راهنمای نوع رابطه','Relationship guide','دليل نوع العلاقة');const text=row?row[i+3]:sel.value?tr('این نوع رابطه در نسخه فعلی راهنمای اختصاصی ندارد؛ دامنه را از منبع بررسی کنید.','No dedicated definition is available; read its source and scope.','لا يوجد تعريف خاص؛ راجع المصدر والنطاق.'):tr('نوع رابطه را انتخاب کنید تا معنی، حدود استناد و یک مثال عمومی نمایش داده شود. وجود رابطه به‌تنهایی مالکیت یا همکاری جاری را ثابت نمی‌کند.','Choose a relationship to see its meaning, limits and a general example. A link alone does not establish ownership or current collaboration.','اختر العلاقة لرؤية معناها وحدودها ومثال عام. لا يثبت الرابط وحده الملكية أو التعاون الحالي.');const val=title+'\n'+text;if(box.dataset.copy!==val){box.dataset.copy=val;box.replaceChildren();let strong=d.createElement('strong');strong.textContent=title;box.append(strong,d.createTextNode(text))}if(l==='fa')d.querySelectorAll('#raspehrRelationsDialog .rsrel-edge-relation').forEach(e=>{if(oldFa[e.textContent.trim()])e.textContent=oldFa[e.textContent.trim()]});}
const origins={raspehrRelationsDialog:'raspehrRelationsBtn',raspehrMissionBankDialog:'raspehrMissionBankBtn','rsis-dialog':'rsis-open','rsif-dialog':'rsif-open','rsc-dialog':'rsc-open'};
const research=Object.keys(origins).map(x=>'#'+x).join(',');
const txt=id=>($(id)?.textContent||'').trim();
const polish={'موجودیت‌های شبکه':'اعضا و اجزای شبکه','نوع موجودیت':'نوع عضو یا جزء','رابطه دارای منبع بیرونی':'ارتباط دارای منبع بیرونی','کاوش این موجودیت':'بررسی ارتباط‌های این مورد','بازکردن رکورد مبنا':'مشاهده رکورد مستندات','بازکردن شناسنامه':'مشاهده شناسنامه','بازکردن رکورد مأموریت':'مشاهده اطلاعات مأموریت','کاوش ارتباطات مستند میان سازمان‌ها، شرکت‌ها، مأموریت‌ها و پایگاه‌ها':'بررسی ارتباط‌های مستند میان سازمان‌ها، شرکت‌ها، مأموریت‌ها و پایگاه‌ها'};
function refresh(){
  help();d.querySelectorAll(sourceSelector).forEach(adjustLink);
  if(lang()==='fa')d.querySelectorAll('#rsrel-kind-label,#rsrel-list-title,#rsrel-source-label,#rsrel-subtitle,#raspehrRelationsDialog .rsrel-action,#raspehrRelationsDialog .rsrel-edge-actions button').forEach(e=>{if(polish[e.textContent.trim()])e.textContent=polish[e.textContent.trim()]});
  ['lnchName','landName'].forEach(id=>{const e=$(id);if(!e)return;e.classList.add('keyban-r45-ticker');e.setAttribute('role','button');e.tabIndex=0;e.setAttribute('aria-label',tr('مشاهده جزئیات اعلان','View event details','عرض تفاصيل الحدث')+': '+e.textContent)});
}
function eventDialog(ticker){
  const landing=ticker.id==='landName',kind=landing?'landing':'launch';
  const info=(w.KEYBAN_EVENT_DETAILS||{})[kind]||{},bar=$(landing?'landBar':'lnchBar');if(!bar||bar.hidden||!ticker.textContent.trim())return;
  let dialog=$('keyban-r45-event');if(dialog)dialog.remove();
  dialog=d.createElement('dialog');dialog.id='keyban-r45-event';dialog.className='keyban-r45-dialog';dialog.dir=lang()==='en'?'ltr':'rtl';dialog.setAttribute('aria-labelledby','keyban-r45-event-title');
  const title=d.createElement('h2');title.id='keyban-r45-event-title';title.textContent=ticker.textContent.trim();dialog.append(title);
  const fields=d.createElement('dl');
  function row(label,value){if(!value)return;const dt=d.createElement('dt'),dd=d.createElement('dd');dt.textContent=label;dd.textContent=value;fields.append(dt,dd)}
  row(tr('نوع رویداد','Event type','نوع الحدث'),landing?tr('فرود','Landing','هبوط'):tr('پرتاب','Launch','إطلاق'));
  row(landing?tr('محل ثبت‌شده','Listed location','الموقع المسجل'):tr('ارائه‌دهنده','Provider','مقدم الخدمة'),txt(landing?'landSite':'lnchProv')||info.provider);
  let date=landing?txt('landDate')||info.date:'';
  if(!landing&&Number.isFinite(info.epoch)){const opts={dateStyle:'medium',timeZone:'UTC'};if(info.exact)opts.timeStyle='short';date=new Intl.DateTimeFormat(lang()==='fa'?'fa-IR-u-ca-gregory':lang()==='ar'?'ar':'en-GB',opts).format(new Date(info.epoch))+(info.exact?' UTC':'');}
  row(tr('زمان اعلام‌شده','Announced date','التاريخ المعلن'),date);
  // Preserve the existing ticker's displayed countdown; do not invent missing date or time.
  row(tr('زمان باقی‌مانده','Countdown','الوقت المتبقي'),txt(landing?'landCd':'lnchCd'));
  row(tr('وضعیت','Status','الحالة'),txt('landStatus')&&landing?txt('landStatus'):info.status);
  if(info.exact===false)row(tr('قطعیت زمان','Time certainty','دقة التوقيت'),tr('زمان قطعی نیست','Time is not confirmed','التوقيت غير مؤكد'));
  dialog.append(fields);
  const actions=d.createElement('div');actions.className='keyban-r45-actions';
  const button=(label,fn)=>{const b=d.createElement('button');b.type='button';b.className='keyban-r45-button';b.textContent=label;b.addEventListener('click',fn);actions.append(b);return b};
  const link=(label,raw)=>{const href=safeURL(raw);if(!href)return false;const a=d.createElement('a');a.className='keyban-r45-button';a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;actions.append(a);return true};
  const hasSource=link(tr('منبع اعلام رویداد','Event source','مصدر الحدث'),info.source);
  link(tr('پخش رویداد','Watch event','مشاهدة الحدث'),info.video);
  function close(){if(dialog.open&&dialog.close)dialog.close();else {dialog.remove();ticker.focus()}}
  const original=ticker.onclick;
  if(typeof original==='function')button(tr('نمایش روی نقشه','Show on map','عرض على الخريطة'),()=>{close();original.call(ticker)});
  button(tr('بستن','Close','إغلاق'),close);dialog.append(actions);
  if(!hasSource){const p=d.createElement('p');p.textContent=tr('منبع اختصاصی رویداد ثبت نشده است؛ اطلاعات بالا از اعلان فعلی برنامه گرفته شده است.','No event-specific source is recorded; details are from the current app announcement.','لا يوجد مصدر خاص مسجل؛ التفاصيل من إشعار التطبيق الحالي.');dialog.append(p)}
  dialog.addEventListener('close',()=>{dialog.remove();ticker.focus()},{once:true});dialog.addEventListener('click',e=>{if(e.target===dialog)close()});d.body.append(dialog);if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
}
let pending=null,active=null;
function snapshot(origin){
  return {id:origin.id,node:origin.querySelector('[data-node-id][aria-pressed="true"]')?.dataset.nodeId||'',values:Array.from(origin.querySelectorAll('input[id],select[id]')).map(e=>({id:e.id,value:e.value,checked:e.checked,type:e.type})),scroll:[origin,...origin.querySelectorAll('[id]')].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e.id,e.scrollTop,e.scrollLeft]),focus:d.activeElement?.id||'',openDialogs:new Set(Array.from(d.querySelectorAll('dialog[open]')).map(e=>e.id))};
}
function restore(s,dest){
  active=null;dest.querySelector('.keyban-r45-return')?.remove();
  if(dest.id==='detail')$('detailClose')?.click();else if(dest.open&&dest.close)dest.close();else dest.removeAttribute('open');
  const finish=()=>{const origin=$(s.id);if(!origin?.open)return;
    for(const v of s.values){const e=$(v.id);if(!e)continue;if(e.tagName==='SELECT'&&!Array.from(e.options).some(o=>o.value===v.value))continue;if(e.type==='checkbox'||e.type==='radio')e.checked=v.checked;else e.value=v.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
    w.setTimeout(()=>{s.scroll.forEach(([id,top,left])=>{const e=$(id);if(e){e.scrollTop=top;e.scrollLeft=left}});const focus=$(s.focus);if(focus)focus.focus({preventScroll:true});refresh()},300);
  };
  if(s.id==='raspehrRelationsDialog'&&typeof w.RASPEHR_RELATIONS_OPEN_NODE==='function')Promise.resolve(w.RASPEHR_RELATIONS_OPEN_NODE(s.node)).then(finish);
  else {$(origins[s.id])?.click();w.setTimeout(finish,350)}
}
function probe(s,n=0){
  if(pending!==s)return;const origin=$(s.id);
  if(origin&&!origin.open){
    const dest=Array.from(d.querySelectorAll('dialog[open]')).find(e=>e.id!==s.id&&!s.openDialogs.has(e.id)&&e.id!=='keyban-r45-event')||d.querySelector('#detail.open');
    if(dest){pending=null;active=s;dest.querySelector('.keyban-r45-return')?.remove();const b=d.createElement('button');b.type='button';b.className='keyban-r45-return';b.textContent=tr('↶ بازگشت به پژوهش','↶ Back to research','↶ العودة إلى البحث');b.addEventListener('click',()=>restore(s,dest));const header=dest.querySelector('header')||dest.querySelector('#detailBody')||dest;b.addEventListener('keydown',e=>e.stopPropagation());header.prepend(b);return}
  }
  if(n<25)w.setTimeout(()=>probe(s,n+1),100);else pending=null;
}
function onClick(e){
  const target=e.target.closest?.('button,a,[role=button]');if(!target)return;
  if(target.id==='lnchName'||target.id==='landName'){e.preventDefault();e.stopImmediatePropagation();eventDialog(target);return}
  if(target.matches(sourceSelector)){adjustLink(target);if(!target.hasAttribute('href'))e.preventDefault();return}
  const origin=target.closest(research);if(!origin||!origin.open||target.tagName!=='BUTTON'||target.classList.contains('keyban-r45-return'))return;
  const isRelation=origin.id==='raspehrRelationsDialog'&&target.matches('.rsrel-actions button,.rsrel-edge-actions button:not(.rsrel-edge-explore)');
  const text=target.textContent.trim();
  if(isRelation||/شناسنامه|رکورد مبنا|اطلاعات مأموریت|مستندات|open (?:dossier|source record|mission)|view (?:dossier|source record|mission)|فتح (?:الملف|سجل|ملف)/i.test(text)){const s=snapshot(origin);pending=s;w.setTimeout(()=>probe(s),30)}
}
function init(){
  refresh();
  d.addEventListener('click',onClick,true);
  d.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&(e.target.id==='lnchName'||e.target.id==='landName')){e.preventDefault();e.stopImmediatePropagation();eventDialog(e.target)}},true);
  d.addEventListener('change',e=>{if(e.target.id==='rsrel-relation')help()});
  let waiting=false;const schedule=()=>{if(waiting)return;waiting=true;w.requestAnimationFrame(()=>{waiting=false;refresh()})};
  const scope=research+',#detailBody,#lnchName,#landName';
  new MutationObserver(records=>{if(records.some(r=>r.target.nodeType===1&&(r.target.closest(scope)||Array.from(r.addedNodes).some(n=>n.nodeType===1&&n.matches?.(scope)))))schedule()}).observe(d.body,{childList:true,subtree:true});
  new MutationObserver(schedule).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
