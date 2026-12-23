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
      setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash);},500);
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

/* Splash sky: static starfield, drawn once (no animation loop, so it never competes with the app boot). */
(function(){
  'use strict';
  var splash=document.getElementById('raspehrSplash'),cv=document.getElementById('kbSplashSky');
  if(!splash||!cv||!cv.getContext)return;
  var ctx=cv.getContext('2d'),W=0,H=0,stars=[],streaks=[],last=0,nextStreak=900,t0=performance.now();
  var still=false;try{still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  function size(){
    W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;cv.width=W;cv.height=H;
    var n=Math.min(90,Math.round(W*H/16000));stars=[];
    for(var i=0;i<n;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.1+.25,p:Math.random()*6.28,s:.6+Math.random()*1.6,v:2+Math.random()*7});
  }
  function addStreak(){
    var x=W*(.12+Math.random()*.76),ang=-Math.PI/2+(Math.random()-.5)*.5;
    streaks.push({x:x,y:H+10,a:ang,v:H*(.55+Math.random()*.25),life:0,max:1.5+Math.random()*.4,len:70+Math.random()*60});
  }
  function draw(){
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#0d5a70';
    for(var i=0;i<stars.length;i++){var st=stars[i];ctx.globalAlpha=.12+.3*Math.random();ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,6.283);ctx.fill();}
    ctx.globalAlpha=1;
  }
  function relayout(){size();draw();}
  relayout();addEventListener('resize',relayout);
})();

/* Splash globe + credit year */
(function(){
  'use strict';
  var yr=document.getElementById('kbCreditYear');if(yr)yr.textContent='KEYBAN \u00b7 '+new Date().getFullYear();
})();
