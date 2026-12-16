/* RASPEHR Stage 1 i18n bridge — parent to embedded 3D; no dependencies. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;
  var frame=document.getElementById('raspehrStage5Frame');
  var nav=document.getElementById('rsnavResearchMenu');
  var origin=window.location.origin;
  var valid={fa:true,en:true,ar:true};
  function language(){
    var raw=(document.documentElement.getAttribute('lang')||'fa').split('-')[0];
    return valid[raw]?raw:'fa';
  }
  var labels={
    fa:{industrial:'جست‌وجوی ترکیبی صنعتی',infrastructure:'بانک زیرساخت‌های فضایی',compare:'مقایسه شرکت‌ها و پایگاه‌ها'},
    en:{industrial:'Industrial and company search',infrastructure:'Space infrastructure database',compare:'Compare companies and sites'},
    ar:{industrial:'البحث الصناعي والشركات',infrastructure:'قاعدة بيانات البنية التحتية الفضائية',compare:'مقارنة الشركات والمواقع'}
  };
  function syncParent(){
    var l=language(),v=labels[l],research=document.getElementById('rsnavResearchMenu');
    if(research){
      var a=research.querySelector('#rsis-open'),b=research.querySelector('#rsif-open'),c=research.querySelector('#rsc-open');
      if(a)a.title=v.industrial;if(b)b.title=v.infrastructure;if(c)c.title=v.compare;
    }
    if(frame&&frame.contentWindow){
      frame.contentWindow.postMessage({channel:'RASPEHR_I18N',type:'set-language',lang:l},origin);
    }
  }
  var langBtn=document.getElementById('langBtn');
  if(frame)frame.addEventListener('load',syncParent);
  new MutationObserver(syncParent).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if(langBtn)langBtn.addEventListener('click',function(){setTimeout(syncParent,0);});
  window.addEventListener('message',function(event){
    if(!frame||event.origin!==origin||event.source!==frame.contentWindow)return;
    var d=event.data;
    if(!d||d.channel!=='RASPEHR_I18N')return;
    if(d.type==='ready'){syncParent();return;}
    if(d.type==='request-language'&&valid[d.lang]&&langBtn){
      var attempts=0;
      while(language()!==d.lang&&attempts++<2)langBtn.click();
      syncParent();
    }
  });
  syncParent();
})();
