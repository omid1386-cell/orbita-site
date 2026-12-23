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
      setTimeout(function(){if(splash.parentNode)splash.parentNode.removeChild(splash);},800);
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

/* Splash sky: light starfield + occasional rocket streak. Canvas 2D, <=30 fps, stops when the splash is gone. */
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
  function frame(now){
    if(!splash.isConnected)return;
    requestAnimationFrame(frame);
    if(document.hidden||now-last<33)return;
    var dt=Math.min(.1,(now-last)/1000);last=now;
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<stars.length;i++){
      var st=stars[i];if(!still){st.y-=st.v*dt*.35;if(st.y<-2){st.y=H+2;st.x=Math.random()*W;}}
      var tw=.45+.55*Math.sin(now/1000*st.s+st.p);
      ctx.globalAlpha=.25+.6*tw;ctx.fillStyle='#e9f3f7';ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,6.283);ctx.fill();
    }
    if(!still){
      nextStreak-=dt*1000;if(nextStreak<=0&&streaks.length<2){addStreak();nextStreak=3200+Math.random()*2600;}
      for(var j=streaks.length-1;j>=0;j--){
        var k=streaks[j];k.life+=dt;k.x+=Math.cos(k.a)*k.v*dt;k.y+=Math.sin(k.a)*k.v*dt;
        var f=1-k.life/k.max;if(f<=0){streaks.splice(j,1);continue;}
        var tx=k.x-Math.cos(k.a)*k.len,ty=k.y-Math.sin(k.a)*k.len;
        var g=ctx.createLinearGradient(k.x,k.y,tx,ty);g.addColorStop(0,'rgba(255,214,120,'+(.9*f)+')');g.addColorStop(.35,'rgba(79,195,212,'+(.38*f)+')');g.addColorStop(1,'rgba(79,195,212,0)');
        ctx.globalAlpha=1;ctx.strokeStyle=g;ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(k.x,k.y);ctx.lineTo(tx,ty);ctx.stroke();
        ctx.fillStyle='rgba(255,236,190,'+f+')';ctx.beginPath();ctx.arc(k.x,k.y,2.2,0,6.283);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }
  size();addEventListener('resize',size);requestAnimationFrame(frame);
})();

/* Splash globe + credit year */
(function(){
  'use strict';
  var yr=document.getElementById('kbCreditYear');if(yr)yr.textContent='KEYBAN \u00b7 '+new Date().getFullYear();
  var cv=document.getElementById('kbSplashEarth');if(!cv||!window.KeybanEarth)return;
  var small=Math.min(innerWidth,innerHeight)<500,weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
  try{KeybanEarth.mount(cv,{variant:'tactical',base:'assets/brand/',width:cv.clientWidth||260,height:cv.clientHeight||260,lowPower:weak,frameMs:weak?40:33});}catch(e){}
})();
