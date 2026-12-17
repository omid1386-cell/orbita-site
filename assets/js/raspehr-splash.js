/* KEYBAN ready gate: minimum brand reading time, never an automatic blank reveal. */
(function(){
  'use strict';
  var splash=document.getElementById('raspehrSplash');if(!splash)return;
  var start=performance.now(),finished=false,ready=false,failed=false,notice=document.getElementById('raspehrLongLoad'),skip=document.getElementById('raspehrSkip');
  var logo=splash.querySelector('.raspehr-espash[data-raspehr-src]');if(logo)logo.src=logo.getAttribute('data-raspehr-src');
  var minVisible=1650;
  window.RASPEHR_READY=function(reason){
    if(finished||ready||reason!=='map-usable')return;
    ready=true;
    setTimeout(function(){
      if(finished)return;finished=true;
      performance.mark('raspehr-map-visible');
      splash.classList.add('raspehr-complete');splash.setAttribute('aria-hidden','true');
      setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash);},450);
      window.dispatchEvent(new Event('keyban-map-visible'));
    },Math.max(0,minVisible-(performance.now()-start)));
  };
  window.KEYBAN_SPLASH_ERROR=function(){
    if(finished||ready)return;
    failed=true;
    if(notice){notice.hidden=false;notice.textContent='نقشه آماده نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.';}
    if(skip){skip.hidden=false;skip.disabled=false;skip.textContent='تلاش دوباره';skip.onclick=function(){location.reload();};}
  };
  if(skip)skip.addEventListener('click',function(){
    if(ready||finished||skip.textContent==='تلاش دوباره')return;
    if(window.KEYBAN_REQUEST_LOCAL_MAP){skip.disabled=true;skip.textContent='در حال آماده‌سازی نقشه محلی…';window.KEYBAN_REQUEST_LOCAL_MAP();}
  });
  setTimeout(function(){
    if(finished||ready||failed)return;
    if(notice){notice.hidden=false;notice.textContent='در حال دریافت کاشی‌های نقشه؛ در صورت کندی اتصال، می‌توانید نقشه محلی را بارگذاری کنید.';}
    if(skip){skip.hidden=false;skip.textContent='بارگذاری نقشه محلی';}
  },4500);
})();
