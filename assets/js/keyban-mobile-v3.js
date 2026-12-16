/* Accessible full title and explicit navigation from result to summary. */
(function(w,d){
'use strict';if(w.KEYBAN_MOBILE_V3)return;w.KEYBAN_MOBILE_V3=true;
const mobile=()=>w.matchMedia('(max-width:760px)').matches;
const locale=()=>['fa','en','ar'].includes(d.documentElement.lang)?d.documentElement.lang:'fa';
const copy={fa:['نمایش نام کامل','نمایش کوتاه','بازگشت به نتایج'],en:['Show full name','Show shortened name','Back to results'],ar:['عرض الاسم الكامل','عرض الاسم المختصر','العودة إلى النتائج']};
function init(){
 const body=d.getElementById('detailBody'),dialog=d.getElementById('rsis-dialog');
 const title=()=>{if(!body)return;for(const h of body.querySelectorAll('.d-title')){
   if(!h.textContent.trim())continue;let b=h.nextElementSibling;
   if(!b?.classList.contains('keyban-title-action')){
     b=d.createElement('button');b.type='button';b.className='keyban-title-action keyban-full-title';b.setAttribute('aria-expanded','false');h.after(b);
     b.addEventListener('click',()=>{const show=h.classList.toggle('keyban-title-expanded');b.setAttribute('aria-expanded',String(show));b.textContent=copy[locale()][show?1:0];b.hidden=!show&&h.scrollWidth<=h.clientWidth+1});
   }
   const expanded=h.classList.contains('keyban-title-expanded'),label=copy[locale()][expanded?1:0];
   if(b.textContent!==label)b.textContent=label;
   h.setAttribute('title',h.textContent.trim());b.hidden=!mobile()||(!expanded&&h.scrollWidth<=h.clientWidth+1);
 }};
 if(body){let scheduled=false;const run=()=>{if(scheduled)return;scheduled=true;w.requestAnimationFrame(()=>{scheduled=false;title()})};new MutationObserver(run).observe(body,{childList:true,subtree:true});const detail=d.getElementById('detail');if(detail)new MutationObserver(run).observe(detail,{attributes:true,attributeFilter:['class']});if(typeof ResizeObserver==='function')new ResizeObserver(run).observe(body);w.addEventListener('resize',run);new MutationObserver(run).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});title();}
 if(dialog){let selected=null,returnTop=0;const back=d.createElement('button');back.type='button';back.className='keyban-rsis-back';back.textContent=copy[locale()][2];const pane=dialog.querySelector('.rsis-detail-pane');if(pane)pane.prepend(back);
   back.addEventListener('click',()=>{const shell=dialog.querySelector('.rsis-shell');if(shell)shell.scrollTop=returnTop;const match=[...dialog.querySelectorAll('.rsis-result')].find(x=>x.dataset.recordId===selected);match?.focus({preventScroll:true});});
   dialog.addEventListener('click',e=>{const b=e.target.closest?.('.rsis-result');if(!b||!mobile())return;selected=b.dataset.recordId;returnTop=dialog.querySelector('.rsis-shell')?.scrollTop||0;w.requestAnimationFrame(()=>{if(!dialog.open)return;pane?.scrollIntoView({block:'start',behavior:'auto'});back.focus({preventScroll:true})})},true);
   new MutationObserver(()=>{back.textContent=copy[locale()][2]}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
 }
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
