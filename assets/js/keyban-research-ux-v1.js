/* KEYBAN research tools UX v1: a short "what is this / how to use it" guide at the top of each tool */
(function(){'use strict';
var G={
 'rsis-dialog':{fa:['<b>جست‌وجوی صنعتی</b> برای پیدا کردن هر شرکت، پایگاه یا محصول در کل اطلس.','یک نام، محصول یا فناوری بنویسید (مثلاً Falcon 9 یا ستاره‌یاب).','در صورت نیاز کشور یا حوزهٔ فعالیت را محدود کنید.','روی هر نتیجه بزنید تا خلاصهٔ آن و دکمهٔ «شناسنامه» را ببینید.'],
  en:['<b>Industrial search</b> finds any company, site or product across the atlas.','Type a name, product or technology (e.g. Falcon 9 or star tracker).','Optionally narrow by country or sector.','Tap a result to see its summary and open its profile.'],
  ar:['<b>البحث الصناعي</b> للعثور على أي شركة أو موقع أو منتج في الأطلس.','اكتب اسماً أو منتجاً أو تقنية.','حدّد الدولة أو القطاع عند الحاجة.','اضغط على النتيجة لرؤية الملخص وفتح الملف.']},
 'rsif-dialog':{fa:['<b>بانک زیرساخت‌ها</b> فهرست ایستگاه‌های زمینی، مراکز کنترل و تأسیسات آزمون است.','نوع زیرساخت یا کشور را انتخاب کنید یا نام را جست‌وجو کنید.','از فهرست سمت راست یک مورد را انتخاب کنید.','جزئیات، منبع و دکمهٔ «بازکردن شناسنامهٔ اصلی» در سمت چپ می‌آید.'],
  en:['<b>Infrastructure bank</b> lists ground stations, control centres and test facilities.','Pick a type or country, or search by name.','Select an item from the list.','Details, sources and the “open profile” button appear beside it.'],
  ar:['<b>بنك البنى التحتية</b> يضم المحطات الأرضية ومراكز التحكم ومنشآت الاختبار.','اختر النوع أو الدولة أو ابحث بالاسم.','اختر عنصراً من القائمة.','تظهر التفاصيل والمصادر وزر فتح الملف بجانبه.']},
 'raspehrRelationsDialog':{fa:['<b>شبکهٔ ارتباطات</b> نشان می‌دهد هر بازیگر با چه کسانی و از چه نوعی رابطه دارد.','یک شرکت یا سازمان را جست‌وجو یا از فهرست انتخاب کنید.','در نمودار، رنگ هر بخش یک نوع رابطه است؛ عدد طلایی یعنی آن طرف ارتباط‌های بیشتری دارد. روی هر کارت بزنید تا مرکز شبکه شود.','نمودار را با کشیدن جابه‌جا کنید و با PNG، SVG یا CSV دانلود کنید.'],
  en:['<b>Relationship network</b> shows who each actor is linked to, and how.','Search for or pick a company or organisation.','Each coloured sector is one relationship type; the gold number means that node has more links. Tap a card to recentre on it.','Drag to pan; download as PNG, SVG or CSV.'],
  ar:['<b>شبكة العلاقات</b> تبيّن ارتباطات كل جهة ونوعها.','ابحث عن شركة أو منظمة أو اخترها.','كل قطاع ملوّن نوع علاقة؛ الرقم الذهبي يعني روابط إضافية. اضغط البطاقة لجعلها المركز.','اسحب للتحريك ونزّل بصيغة PNG أو SVG أو CSV.']},
 'rsc-dialog':{fa:['<b>مقایسه</b> دو تا چهار شرکت یا پایگاه را کنار هم می‌گذارد و تحلیل مستند ارائه می‌دهد.','نام مورد اول را بنویسید و از گزینه‌ها «افزودن» را بزنید؛ تا ۴ مورد.','دکمهٔ «مقایسهٔ انتخاب‌ها» را بزنید.','جدول و بخش «تحلیل» فقط بر پایهٔ دادهٔ ثبت‌شده است و منبع هر نکته کنارش آمده.'],
  en:['<b>Compare</b> puts 2–4 companies or sites side by side with an evidence-based analysis.','Search and add up to four items.','Press “Compare selection”.','The table and analysis use recorded data only, each point with its source.'],
  ar:['<b>المقارنة</b> تضع ٢–٤ شركات أو مواقع جنباً إلى جنب مع تحليل موثق.','ابحث وأضف حتى أربعة عناصر.','اضغط «قارن المختار».','الجدول والتحليل مبنيان على البيانات المسجلة مع مصدر كل نقطة.']}};
function lang(){var l=(document.documentElement.lang||'fa').slice(0,2);return G['rsc-dialog'][l]?l:'fa';}
function paint(id){var d=document.getElementById(id);if(!d)return;var box=d.querySelector('.kb-rx-intro');var L=lang(),g=G[id][L];
 if(!box){box=document.createElement('details');box.className='kb-rx-intro';box.open=!localStorage.getItem('kbRxSeen_'+id);var h=d.querySelector('header');(h||d.firstElementChild).insertAdjacentElement('afterend',box);box.addEventListener('toggle',function(){try{localStorage.setItem('kbRxSeen_'+id,'1')}catch(e){}});}
 box.innerHTML='<summary>'+g[0]+'</summary><ol><li>'+g.slice(1).join('</li><li>')+'</li></ol>';}
function all(){Object.keys(G).forEach(paint);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',all);else all();
new MutationObserver(all).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
