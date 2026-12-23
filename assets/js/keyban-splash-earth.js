/* KEYBAN splash Earth: lightweight canvas-2D globe from real textures (1024x512). No WebGL, no dependencies.
   Variants: 'real' (day/night + clouds + satellites), 'network' (night lights + launch-site arcs), 'horizon' (large rising limb + rocket). */
(function(global){
  'use strict';
  var D=Math.PI/180;
  function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src;});}
  function pixels(img,gray){var c=document.createElement('canvas');c.width=img.width;c.height=img.height;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);return x.getImageData(0,0,c.width,c.height).data;}
  var texCache=null;
  function loadTex(base){
    if(texCache)return texCache;
    texCache=Promise.all([loadImg(base+'splash-earth-day.jpg'),loadImg(base+'splash-earth-night.jpg'),loadImg(base+'splash-earth-clouds.jpg')]).then(function(a){
      return {w:a[0].width,h:a[0].height,day:pixels(a[0]),night:pixels(a[1]),cloud:pixels(a[2])};});
    return texCache;
  }
  var SITES=[ // lat, lon
    [28.5,-80.6],[45.9,63.3],[5.2,-52.8],[41.0,100.3],[13.7,80.2],[25.4,60.4],[-45.0,170.0],[19.6,110.9],[35.7,51.4],[51.4,12.2]];

  /* ---- 'holo': stylised dot-matrix globe (not photographic) ---- */
  function mountHolo(canvas,opts){
    var still=false;try{still=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
    var cssW=opts.width||canvas.clientWidth||240,cssH=opts.height||canvas.clientHeight||240;
    var q=Math.min(devicePixelRatio||1,2);if(opts.lowPower)q=1;
    var W=Math.round(cssW*q),H=Math.round(cssH*q);canvas.width=W;canvas.height=H;
    var ctx=canvas.getContext('2d'),R=Math.min(W,H)*.35,cx=W/2,cy=H/2,stopped=false,last=0,rot=-30*D,tilt=20*D,T=null;
    var pal=opts.palette==='gold'?{land:[240,190,70],land2:[255,225,150],city:[255,255,255],grid:'255,214,120',glow:'240,180,60',arc:'255,214,120',node:'79,195,212'}
      :{land:[56,196,214],land2:[140,240,226],city:[255,214,120],grid:'79,195,212',glow:'40,150,200',arc:'79,195,212',node:'255,214,120'};
    var cT=Math.cos(tilt),sT=Math.sin(tilt),pts=[],N=opts.lowPower?1900:3000;
    var sun=[-.55,.35,.76],sl=Math.hypot(sun[0],sun[1],sun[2]);sun=[sun[0]/sl,sun[1]/sl,sun[2]/sl];
    var sats=[{a:0,sp:1.0,inc:64*D,node:15*D,r:1.42},{a:3,sp:-.7,inc:25*D,node:-55*D,r:1.62}],trails=[[],[]];
    function proj(lat,lon,h){var la=lat*D,lo=lon*D-rot,c=Math.cos(la),x=c*Math.sin(lo),y1=Math.sin(la),z1=c*Math.cos(lo);
      var y=y1*cT+z1*sT,z=-y1*sT+z1*cT,m=1+(h||0);return [x*m,y*m,z*m];}
    function build(){
      var ga=Math.PI*(3-Math.sqrt(5));
      for(var i=0;i<N;i++){
        var y=1-2*(i+.5)/N,rr=Math.sqrt(1-y*y),th=ga*i,lat=Math.asin(y)/D,lon=Math.atan2(Math.sin(th)*rr,Math.cos(th)*rr)/D;
        var u=(lon+180)/360,v=(90-lat)/180,tx=Math.min(T.w-1,(u*T.w)|0),ty=Math.min(T.h-1,(v*T.h)|0),ti=(ty*T.w+tx)*4;
        var r_=T.day[ti],g_=T.day[ti+1],b_=T.day[ti+2];
        var land=!(b_>r_+14&&b_>=g_-6);
        var nl=(T.night[ti]+T.night[ti+1]+T.night[ti+2])/3;
        pts.push({lat:lat,lon:lon,land:land,city:land&&nl>120,ph:Math.random()*6.28});
      }
    }
    function orbitPoint(s,a){var ca=Math.cos(a),sa=Math.sin(a),x=ca,y=sa*Math.cos(s.inc),z=sa*Math.sin(s.inc),cn=Math.cos(s.node),sn=Math.sin(s.node);return [(x*cn+z*sn)*s.r,y*s.r,(-x*sn+z*cn)*s.r];}
    var SITES2=SITES;
    function rgb(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
    function frame(now){
      if(stopped)return;requestAnimationFrame(frame);
      if(document.hidden||!T||now-last<(opts.frameMs||33))return;
      var dt=Math.min(.1,(now-last)/1000);last=now;var t=now/1000;
      if(!still){rot+=dt*.2;for(var k=0;k<sats.length;k++)sats[k].a+=dt*sats[k].sp;}
      ctx.clearRect(0,0,W,H);
      // outer glow + sphere body
      var g=ctx.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.42);g.addColorStop(0,'rgba('+pal.glow+',.26)');g.addColorStop(1,'rgba('+pal.glow+',0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      var b=ctx.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);b.addColorStop(0,'rgba(24,72,104,.92)');b.addColorStop(.7,'rgba(9,32,52,.94)');b.addColorStop(1,'rgba(5,16,30,.96)');
      ctx.fillStyle=b;ctx.beginPath();ctx.arc(cx,cy,R,0,6.283);ctx.fill();
      // back orbit parts
      var tr;for(var k2=0;k2<sats.length;k2++){tr=trails[k2];var p=orbitPoint(sats[k2],sats[k2].a);tr.push(p);if(tr.length>30)tr.shift();}
      drawSats(false);
      // graticule
      ctx.lineWidth=Math.max(1,q*.6);
      for(var lo=-180;lo<180;lo+=30)line(function(f){return proj(-90+180*f,lo,0);},.16);
      for(var la=-60;la<=60;la+=30)line(function(f){return proj(la,-180+360*f,0);},.16);
      // dots
      for(var i=0;i<pts.length;i++){
        var P=pts[i],v=proj(P.lat,P.lon,0);
        if(v[2]<=0){ if(P.land&&(v[0]*v[0]+v[1]*v[1])<.97&&(i&1)){ctx.fillStyle='rgba('+pal.grid+',.10)';ctx.fillRect(cx+v[0]*R,cy-v[1]*R,q,q);} continue;}
        var lit=Math.max(0,v[0]*sun[0]+v[1]*sun[1]+v[2]*sun[2]);
        var sx=cx+v[0]*R,sy=cy-v[1]*R,edge=Math.pow(v[2],.6);
        if(P.land){
          var m=.28+.72*lit,col=lit>.72?pal.land2:pal.land;
          ctx.fillStyle=rgb(col,Math.min(1,(.35+.65*m)*edge));
          var sz=(1.25+1.15*v[2])*q*.9;ctx.fillRect(sx-sz/2,sy-sz/2,sz,sz);
          if(P.city){var tw=.55+.45*Math.sin(t*2+P.ph);ctx.fillStyle=rgb(pal.city,.55*tw*(1-lit*.5)*edge);ctx.fillRect(sx-1.2*q,sy-1.2*q,2.4*q,2.4*q);}
        }else if((i%3)===0){
          ctx.fillStyle='rgba('+pal.grid+','+(.10+.07*v[2])+')';ctx.fillRect(sx-.5*q,sy-.5*q,q,q);
        }
      }
      // rim light
      var rim=ctx.createRadialGradient(cx,cy,R*.86,cx,cy,R*1.015);rim.addColorStop(0,'rgba('+pal.grid+',0)');rim.addColorStop(.9,'rgba('+pal.grid+',.22)');rim.addColorStop(1,'rgba('+pal.grid+',.7)');
      ctx.fillStyle=rim;ctx.beginPath();ctx.arc(cx,cy,R*1.015,0,6.283);ctx.fill();
      // arcs + nodes
      drawNet(t);
      drawSats(true);
    }
    function line(fn,al){var prev=null;ctx.strokeStyle='rgba('+pal.grid+','+al+')';ctx.beginPath();for(var s=0;s<=60;s++){var p=fn(s/60),ok=p[2]>0;if(ok&&prev)ctx.lineTo(cx+p[0]*R,cy-p[1]*R);else if(ok)ctx.moveTo(cx+p[0]*R,cy-p[1]*R);prev=ok?p:null;}ctx.stroke();}
    function drawNet(t){
      var pairs=[[0,1],[8,3],[2,9],[4,7],[5,0],[8,9],[6,3]];
      ctx.lineWidth=1.4*q;
      for(var k=0;k<pairs.length;k++){
        var A=SITES2[pairs[k][0]],B=SITES2[pairs[k][1]],a1=A[0]*D,o1=A[1]*D,a2=B[0]*D,o2=B[1]*D;
        var v1=[Math.cos(a1)*Math.cos(o1),Math.cos(a1)*Math.sin(o1),Math.sin(a1)],v2=[Math.cos(a2)*Math.cos(o2),Math.cos(a2)*Math.sin(o2),Math.sin(a2)];
        var dot=Math.max(-1,Math.min(1,v1[0]*v2[0]+v1[1]*v2[1]+v1[2]*v2[2])),om=Math.acos(dot),so=Math.sin(om)||1,prog=(t*.2+k*.16)%1,prev=null;
        for(var s=0;s<=36;s++){
          var f=s/36,c1=Math.sin((1-f)*om)/so,c2=Math.sin(f*om)/so,X=c1*v1[0]+c2*v2[0],Y=c1*v1[1]+c2*v2[1],Z=c1*v1[2]+c2*v2[2];
          var pt=proj(Math.asin(Z)/D,Math.atan2(Y,X)/D,.2*Math.sin(Math.PI*f)*Math.min(1,om*1.1)),ok=pt[2]>0||(pt[0]*pt[0]+pt[1]*pt[1])>1;
          if(prev&&ok){var gl=Math.max(0,1-Math.abs(f-prog)*6);ctx.strokeStyle='rgba('+pal.arc+','+(.14+.8*gl)+')';ctx.beginPath();ctx.moveTo(cx+prev[0]*R,cy-prev[1]*R);ctx.lineTo(cx+pt[0]*R,cy-pt[1]*R);ctx.stroke();
            if(gl>.92){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx+pt[0]*R,cy-pt[1]*R,1.7*q,0,6.283);ctx.fill();}}
          prev=ok?pt:null;
        }
      }
      for(var i=0;i<SITES2.length;i++){
        var p=proj(SITES2[i][0],SITES2[i][1],.003);if(p[2]<=0)continue;
        var sx=cx+p[0]*R,sy=cy-p[1]*R,pu=.5+.5*Math.sin(t*2.2+i*1.7),n=pal.node.split(',');
        ctx.fillStyle='rgba('+pal.node+','+(.6+.4*pu)+')';ctx.beginPath();ctx.arc(sx,sy,2.3*q,0,6.283);ctx.fill();
        ctx.strokeStyle='rgba('+pal.node+','+(.55*(1-pu))+')';ctx.lineWidth=1.1*q;ctx.beginPath();ctx.arc(sx,sy,(3+9*pu)*q,0,6.283);ctx.stroke();
      }
    }
    function drawSats(front){
      for(var k=0;k<sats.length;k++){
        var s=sats[k],p=orbitPoint(s,s.a),behind=p[2]<0&&(p[0]*p[0]+p[1]*p[1])<1;if(behind===front)continue;
        var col=k?'143,232,214':'255,205,90',tr=trails[k];
        for(var j=0;j<tr.length;j++){var qq=tr[j];ctx.fillStyle='rgba('+col+','+(j/tr.length*.5)+')';ctx.beginPath();ctx.arc(cx+qq[0]*R,cy-qq[1]*R,1*q,0,6.283);ctx.fill();}
        var sx=cx+p[0]*R,sy=cy-p[1]*R,gr=ctx.createRadialGradient(sx,sy,0,sx,sy,10*q);gr.addColorStop(0,'rgba('+col+',.95)');gr.addColorStop(1,'rgba('+col+',0)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx,sy,10*q,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(sx-1.5*q,sy-1.5*q,3*q,3*q);
        ctx.fillStyle='rgba('+col+',.95)';ctx.fillRect(sx-7*q,sy-.8*q,4*q,1.6*q);ctx.fillRect(sx+3*q,sy-.8*q,4*q,1.6*q);
      }
    }
    loadTex(opts.base||'').then(function(tx){T=tx;build();requestAnimationFrame(frame);});
    return {stop:function(){stopped=true;},setPalette:function(n){pal=n==='gold'?{land:[240,190,70],land2:[255,225,150],city:[255,255,255],grid:'255,214,120',glow:'240,180,60',arc:'255,214,120',node:'79,195,212'}:{land:[56,196,214],land2:[140,240,226],city:[255,214,120],grid:'79,195,212',glow:'40,150,200',arc:'79,195,212',node:'255,214,120'};}};
  }

  /* ---- 'tactical': flat-colour, grid-and-node globe matching the Keyban atlas map language ---- */
  function mountTactical(canvas,opts){
    var still=false;try{still=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
    var cssW=opts.width||canvas.clientWidth||240,cssH=opts.height||canvas.clientHeight||240;
    var q=Math.min(devicePixelRatio||1,1.5);if(opts.lowPower)q=1;
    var W=Math.round(cssW*q),H=Math.round(cssH*q);canvas.width=W;canvas.height=H;
    var ctx=canvas.getContext('2d'),off=document.createElement('canvas');off.width=W;off.height=H;var octx=off.getContext('2d'),img=octx.createImageData(W,H),out=img.data;
    var R=Math.min(W,H)*.36,cx=W/2,cy=H/2,stopped=false,last=0,rot=-35*D,tilt=16*D,T=null,mask=null,mw=512,mh=256;
    var cT=Math.cos(tilt),sT=Math.sin(tilt),nodes=[];
    var LAND=[33,100,118],SEA=[8,34,48],COAST=[110,214,228];
    function proj(lat,lon,h){var la=lat*D,lo=lon*D-rot,c=Math.cos(la),x=c*Math.sin(lo),y1=Math.sin(la),z1=c*Math.cos(lo);var y=y1*cT+z1*sT,z=-y1*sT+z1*cT,m=1+(h||0);return [x*m,y*m,z*m];}
    function prng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    function build(){
      mw=T.w;mh=T.h;mask=new Uint8Array(mw*mh);
      for(var y=0;y<mh;y++)for(var x=0;x<mw;x++){var ti=((y*T.w)+x)*4,r=T.day[ti],g=T.day[ti+1],b=T.day[ti+2];mask[y*mw+x]=(b>r+14&&b>=g-6)?0:255;}
      var rnd=prng(7),tries=0;
      while(nodes.length<78&&tries<9000){tries++;var lat=Math.asin(2*rnd()-1)/D,lon=rnd()*360-180;
        if(Math.abs(lat)>68)continue;var mx=((lon+180)/360*mw)|0,my=((90-lat)/180*mh)|0;if(!mask[my*mw+mx])continue;
        var k=rnd();nodes.push({lat:lat,lon:lon,c:k<.62?0:k<.86?1:2,pulse:rnd()<.12,ph:rnd()*6.28});}
      // Iran + a few key hubs in gold
      [[35.7,51.4],[25.4,60.4],[28.5,-80.6],[45.9,63.3],[5.2,-52.8]].forEach(function(p,i){nodes.push({lat:p[0],lon:p[1],c:2,pulse:true,ph:i*1.3});});
    }
    var COL=['63,201,217','122,138,146','240,187,23'];
    function renderBody(){
      var x0=Math.max(0,Math.floor(cx-R-2)),x1=Math.min(W-1,Math.ceil(cx+R+2)),y0=Math.max(0,Math.floor(cy-R-2)),y1=Math.min(H-1,Math.ceil(cy+R+2));
      for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){
        var nx=(x-cx)/R,ny=-(y-cy)/R,r2=nx*nx+ny*ny,i=(y*W+x)*4;
        if(r2>1){out[i+3]=0;continue;}
        var nz=Math.sqrt(1-r2),y2=ny*cT-nz*sT,z2=ny*sT+nz*cT,lon=Math.atan2(nx,z2)+rot,lat=Math.asin(y2);
        var u=lon/(2*Math.PI)+.5;u-=Math.floor(u);var v=.5-lat/Math.PI;
        var fx=u*mw-.5,fy=Math.max(0,Math.min(mh-1.001,v*mh-.5)),ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy;
        var x0_=(ix+mw)%mw,x1_=(ix+1+mw)%mw,r0=iy*mw,r1=(iy+1)*mw;
        var m=((mask[r0+x0_]*(1-ax)+mask[r0+x1_]*ax)*(1-ay)+(mask[r1+x0_]*(1-ax)+mask[r1+x1_]*ax)*ay)/255;
        var s_=m<.4?0:m>.6?1:(m-.4)/.2;
        var sh=.62+.38*nz+.16*(nx*-.4+ny*.5);
        var rr=(SEA[0]+(LAND[0]-SEA[0])*s_)*sh,gg=(SEA[1]+(LAND[1]-SEA[1])*s_)*sh,bb=(SEA[2]+(LAND[2]-SEA[2])*s_)*sh;
        var edge=1-Math.min(1,Math.abs(m-.5)*3.2);
        if(edge>0){var k=edge*.8*sh*(.45+.55*nz);rr+=(COAST[0]-rr)*k;gg+=(COAST[1]-gg)*k;bb+=(COAST[2]-bb)*k;}
        var rim=Math.pow(1-nz,3);rr+=rim*40;gg+=rim*150;bb+=rim*180;
        out[i]=rr>255?255:rr;out[i+1]=gg>255?255:gg;out[i+2]=bb>255?255:bb;out[i+3]=255;
      }
      octx.putImageData(img,0,0);
    }
    function gline(fn,al){var prev=false;ctx.strokeStyle='rgba(79,195,212,'+al+')';ctx.beginPath();for(var s=0;s<=72;s++){var p=fn(s/72),ok=p[2]>0;if(ok)(prev?ctx.lineTo:ctx.moveTo).call(ctx,cx+p[0]*R,cy-p[1]*R);prev=ok;}ctx.stroke();}
    function frame(now){
      if(stopped)return;requestAnimationFrame(frame);
      if(document.hidden||!T||now-last<(opts.frameMs||33))return;
      var dt=Math.min(.1,(now-last)/1000);last=now;var t=now/1000;if(!still)rot+=dt*.13;
      ctx.clearRect(0,0,W,H);
      var g=ctx.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.4);g.addColorStop(0,'rgba(40,160,190,.22)');g.addColorStop(1,'rgba(40,160,190,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      renderBody();ctx.drawImage(off,0,0);
      ctx.lineWidth=Math.max(1,q*.7);
      for(var lo=-180;lo<180;lo+=15)gline(function(f){return proj(-90+180*f,lo,0.001);},.10);
      for(var la=-75;la<=75;la+=15)gline(function(f){return proj(la,-180+360*f,0.001);},.10);
      // outline
      ctx.strokeStyle='rgba(111,211,226,.55)';ctx.lineWidth=1.3*q;ctx.beginPath();ctx.arc(cx,cy,R,0,6.283);ctx.stroke();
      for(var i=0;i<nodes.length;i++){
        var n=nodes[i],p=proj(n.lat,n.lon,.004);if(p[2]<=.04)continue;
        var sx=cx+p[0]*R,sy=cy-p[1]*R,e=Math.pow(p[2],.5),col=COL[n.c],r=(n.c===2?2.6:2.1)*q;
        if(n.pulse){var ph=((t*.55+n.ph)%1);ctx.strokeStyle='rgba('+col+','+(.55*(1-ph)*e)+')';ctx.lineWidth=1.2*q;ctx.beginPath();ctx.arc(sx,sy,(r+1+ph*11*q),0,6.283);ctx.stroke();
          ctx.strokeStyle='rgba('+col+','+(.22*e)+')';ctx.beginPath();ctx.arc(sx,sy,r+5*q,0,6.283);ctx.stroke();}
        ctx.fillStyle='rgba('+col+','+(.5+.5*e)+')';ctx.beginPath();ctx.arc(sx,sy,r*(.7+.3*p[2]),0,6.283);ctx.fill();
        if(n.c===2){ctx.fillStyle='rgba(240,187,23,'+(.18*e)+')';ctx.beginPath();ctx.arc(sx,sy,r*3.2,0,6.283);ctx.fill();}
      }
    }
    loadTex(opts.base||'').then(function(tx){T=tx;build();requestAnimationFrame(frame);});
    return {stop:function(){stopped=true;}};
  }
  function mount(canvas,opts){
    opts=opts||{};var variant=opts.variant||'real';
    if(variant==='holo')return mountHolo(canvas,opts);
    if(variant==='tactical')return mountTactical(canvas,opts);
    var still=false;try{still=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
    var cssW=opts.width||canvas.clientWidth||220,cssH=opts.height||canvas.clientHeight||220;
    var q=Math.min(devicePixelRatio||1,1.5);if(opts.lowPower)q=1;
    var W=Math.round(cssW*q),H=Math.round(cssH*q);canvas.width=W;canvas.height=H;
    var ctx=canvas.getContext('2d');
    var off=document.createElement('canvas');off.width=W;off.height=H;var octx=off.getContext('2d');var img=octx.createImageData(W,H);var out=img.data;
    var T=null,stopped=false,rot=-20*D,tilt=18*D,last=0,t0=0;
    var R,cx,cy,hz=variant==='horizon';
    if(hz){R=W*1.05;cx=W*.5;cy=H*.42+R;}else{R=Math.min(W,H)*.34;cx=W/2;cy=H/2;}
    var sun=hz?[0.55,0.55,0.62]:variant==='network'?[-0.88,0.15,0.2]:[-0.55,0.3,0.78];
    var sl=Math.hypot(sun[0],sun[1],sun[2]);sun=[sun[0]/sl,sun[1]/sl,sun[2]/sl];
    var cT=Math.cos(tilt),sT=Math.sin(tilt);
    var trails=[[],[]],sats=[{a:0,sp:1.15,inc:62*D,node:20*D,r:1.36,col:'255,205,90'},{a:2,sp:-.62,inc:28*D,node:-50*D,r:1.58,col:'143,232,214'}];
    var rocket={y:0,t:-1,x:0};
    function px(x,y,z){ // view-space unit vector -> texture lookup
      var y2=y*cT-z*sT,z2=y*sT+z*cT;
      var lon=Math.atan2(x,z2)+rot,lat=Math.asin(Math.max(-1,Math.min(1,y2)));
      var u=lon/(2*Math.PI)+.5;u-=Math.floor(u);return [u,.5-lat/Math.PI];
    }
    function renderGlobe(now){
      var d=out,day=T.day,night=T.night,cl=T.cloud,tw=T.w,th=T.h;
      var cr=hz?cy-R:cy-R,x0=Math.max(0,Math.floor(cx-R-2)),x1=Math.min(W-1,Math.ceil(cx+R+2));
      var y0=Math.max(0,Math.floor(cy-R-2)),y1=Math.min(H-1,Math.ceil(cy+R+2));
      var cloudShift=(now/1000)*.012;
      for(var y=y0;y<=y1;y++){
        for(var x=x0;x<=x1;x++){
          var nx=(x-cx)/R,ny=-(y-cy)/R,r2=nx*nx+ny*ny,i=(y*W+x)*4;
          if(r2>1.045){d[i+3]=0;continue;}
          if(r2>1){ // thin atmosphere halo outside the limb
            var h=1-(Math.sqrt(r2)-1)/.045;var a=h*h*h;var li=Math.max(0,nx*sun[0]+ny*sun[1]+.35);
            d[i]=70+90*li;d[i+1]=160+60*li;d[i+2]=255;d[i+3]=Math.min(255,a*210*(.35+.65*li));continue;}
          var nz=Math.sqrt(1-r2);
          var uv=px(nx,ny,nz),tx=(uv[0]*tw)|0,ty=Math.min(th-1,(uv[1]*th)|0),ti=(ty*tw+tx)*4;
          var lit=nx*sun[0]+ny*sun[1]+nz*sun[2];
          var day01=lit<-.08?0:lit>.18?1:(lit+.08)/.26;day01=day01*day01*(3-2*day01);
          var dr=day[ti],dg=day[ti+1],db=day[ti+2],nr=night[ti],ng=night[ti+1],nb=night[ti+2];
          var shade=.35+.65*Math.max(0,lit);
          var R_=dr*shade,G_=dg*shade,B_=db*shade;
          // cloud layer drifts independently
          var cu=uv[0]+cloudShift;cu-=Math.floor(cu);var ci=(ty*tw+((cu*tw)|0))*4;var c=cl[ci]/255;c=c<.35?0:(c-.35)/.65;
          R_+=(235*shade-R_)*c*.82;G_+=(240*shade-G_)*c*.82;B_+=(248*shade-B_)*c*.82;
          // night side: dim ocean + city lights (suppressed under cloud)
          var boost=variant==='network'?1.7:1.25;
          var NR=(nr*boost+6),NG=(ng*boost+9),NB=(nb*boost+18)*(1);
          var k=1-day01;
          var fr=R_*day01+NR*k*(1-c*.6),fg=G_*day01+NG*k*(1-c*.6),fb=B_*day01+NB*k*(1-c*.6);
          // warm terminator
          var tm=Math.exp(-Math.pow((lit-.02)/.11,2))*.28;fr+=tm*110;fg+=tm*48;fb-=tm*20;
          // limb: atmosphere scatter
          var rim=Math.pow(1-nz,2.6);var rl=.25+.75*Math.max(0,lit+.2);
          fr+=rim*70*rl;fg+=rim*140*rl;fb+=rim*230*rl;
          // ocean sun-glint
          if(lit>0&&db>dr*1.25&&c<.2){var g=Math.pow(lit,38)*90;fr+=g;fg+=g;fb+=g*.9;}
          d[i]=fr>255?255:fr<0?0:fr;d[i+1]=fg>255?255:fg<0?0:fg;d[i+2]=fb>255?255:fb<0?0:fb;d[i+3]=255;
        }
      }
      octx.putImageData(img,0,0);
    }
    function orbitPoint(s,a){ // point on inclined circular orbit in view space
      var ca=Math.cos(a),sa=Math.sin(a);
      var x=ca,y=sa*Math.cos(s.inc),z=sa*Math.sin(s.inc);
      var cn=Math.cos(s.node),sn=Math.sin(s.node);
      var x2=x*cn+z*sn,z2=-x*sn+z*cn;return [x2*s.r,y,z2*s.r];
    }
    function drawSats(front,now,dt){
      for(var k=0;k<sats.length;k++){
        var s=sats[k];var p=orbitPoint(s,s.a);
        var behind=p[2]<0&&(p[0]*p[0]+p[1]*p[1])<1;
        if(behind===front)continue;
        var tr=trails[k];
        for(var j=0;j<tr.length;j++){var q=tr[j];var al=(j/tr.length)*.55;ctx.fillStyle='rgba('+s.col+','+al+')';ctx.beginPath();ctx.arc(cx+q[0]*R,cy-q[1]*R,.9*q_,0,6.283);ctx.fill();}
        var sx=cx+p[0]*R,sy=cy-p[1]*R;
        var gr=ctx.createRadialGradient(sx,sy,0,sx,sy,9*q_);gr.addColorStop(0,'rgba('+s.col+',.9)');gr.addColorStop(1,'rgba('+s.col+',0)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(sx,sy,9*q_,0,6.283);ctx.fill();
        ctx.fillStyle='#fff';ctx.fillRect(sx-1.4*q_,sy-1.4*q_,2.8*q_,2.8*q_);
        // solar panels
        ctx.fillStyle='rgba('+s.col+',.95)';ctx.fillRect(sx-6*q_,sy-.7*q_,3.6*q_,1.4*q_);ctx.fillRect(sx+2.4*q_,sy-.7*q_,3.6*q_,1.4*q_);
      }
    }
    var q_=q;
    function project(lat,lon,h){ // geo -> view
      var la=lat*D,lo=lon*D-rot;var cy_=Math.cos(la);
      var x=cy_*Math.sin(lo),y1=Math.sin(la),z1=cy_*Math.cos(lo);
      // inverse of tilt used in px()
      var y=y1*cT+z1*sT,z=-y1*sT+z1*cT;var m=1+(h||0);return [x*m,y*m,z*m];
    }
    function drawNetwork(now){
      var t=now/1000;
      var vis=function(p){return p[2]>0||(p[0]*p[0]+p[1]*p[1])>1.0;};
      for(var i=0;i<SITES.length;i++){
        var p=project(SITES[i][0],SITES[i][1],0.004);if(p[2]<=0)continue;
        var sx=cx+p[0]*R,sy=cy-p[1]*R,pu=.5+.5*Math.sin(t*2.2+i*1.7);
        ctx.fillStyle='rgba(255,214,120,'+(.55+.45*pu)+')';ctx.beginPath();ctx.arc(sx,sy,2.1*q_,0,6.283);ctx.fill();
        ctx.strokeStyle='rgba(255,214,120,'+(.5*(1-pu))+')';ctx.lineWidth=1*q_;ctx.beginPath();ctx.arc(sx,sy,(3+7*pu)*q_,0,6.283);ctx.stroke();
      }
      var pairs=[[0,1],[8,3],[2,9],[4,7],[5,0],[8,9]];
      for(var k=0;k<pairs.length;k++){
        var A=SITES[pairs[k][0]],B=SITES[pairs[k][1]];
        var a1=A[0]*D,o1=A[1]*D,a2=B[0]*D,o2=B[1]*D;
        var v1=[Math.cos(a1)*Math.cos(o1),Math.cos(a1)*Math.sin(o1),Math.sin(a1)],v2=[Math.cos(a2)*Math.cos(o2),Math.cos(a2)*Math.sin(o2),Math.sin(a2)];
        var dot=Math.max(-1,Math.min(1,v1[0]*v2[0]+v1[1]*v2[1]+v1[2]*v2[2])),om=Math.acos(dot),so=Math.sin(om)||1;
        var prog=((t*.22+k*.17)%1);
        ctx.lineWidth=1.2*q_;
        var prev=null;
        for(var s=0;s<=34;s++){
          var f=s/34,c1=Math.sin((1-f)*om)/so,c2=Math.sin(f*om)/so;
          var X=c1*v1[0]+c2*v2[0],Y=c1*v1[1]+c2*v2[1],Z=c1*v1[2]+c2*v2[2];
          var lat=Math.asin(Z)/D,lon=Math.atan2(Y,X)/D;
          var pt=project(lat,lon,.16*Math.sin(Math.PI*f)*Math.min(1,om*1.2));
          var ok=pt[2]>0||(pt[0]*pt[0]+pt[1]*pt[1])>1.0;
          if(prev&&ok){var near=Math.abs(f-prog);var glow=Math.max(0,1-near*7);
            ctx.strokeStyle='rgba(79,195,212,'+(.16+.7*glow)+')';ctx.beginPath();ctx.moveTo(cx+prev[0]*R,cy-prev[1]*R);ctx.lineTo(cx+pt[0]*R,cy-pt[1]*R);ctx.stroke();}
          prev=ok?pt:null;
        }
      }
    }
    function drawRocket(now,dt){
      if(rocket.t<0){ if(Math.random()<dt*.35){rocket.t=0;rocket.x=W*(.3+Math.random()*.4);} return; }
      rocket.t+=dt*.42;if(rocket.t>1.15){rocket.t=-1;return;}
      var f=rocket.t,ease=f*f; var y=H*.98-ease*H*1.05, x=rocket.x+Math.sin(f*2.4)*W*.04*f;
      var tail=ctx.createLinearGradient(x,y,x,y+H*.5*Math.min(1,f*3));tail.addColorStop(0,'rgba(255,220,150,.9)');tail.addColorStop(.25,'rgba(255,150,60,.5)');tail.addColorStop(1,'rgba(255,120,40,0)');
      ctx.strokeStyle=tail;ctx.lineWidth=3.2*q_;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y+4*q_);ctx.lineTo(x-Math.sin(f*2.4)*3,y+H*.5*Math.min(1,f*3));ctx.stroke();
      ctx.fillStyle='#f4f7fa';ctx.beginPath();ctx.moveTo(x,y-9*q_);ctx.lineTo(x+3*q_,y+3*q_);ctx.lineTo(x-3*q_,y+3*q_);ctx.closePath();ctx.fill();
      ctx.fillStyle='#f0bb17';ctx.fillRect(x-3*q_,y+3*q_,6*q_,1.6*q_);
    }
    function frame(now){
      if(stopped)return;
      requestAnimationFrame(frame);
      if(document.hidden||!T||now-last<(opts.frameMs||33))return;
      var dt=Math.min(.1,(now-last)/1000);if(!t0)t0=now;last=now;
      if(!still){rot+=dt*(hz?.045:.16);for(var k=0;k<sats.length;k++)sats[k].a+=dt*sats[k].sp;}
      ctx.clearRect(0,0,W,H);
      if(variant!=='horizon'){
        // faint glow behind
        var g=ctx.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.48);g.addColorStop(0,'rgba(60,150,230,.20)');g.addColorStop(1,'rgba(60,150,230,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      }else{
        var gh=ctx.createRadialGradient(cx+W*.28,cy-R,0,cx+W*.28,cy-R,Math.min(W*.5,H*.4));gh.addColorStop(0,'rgba(255,190,110,.20)');gh.addColorStop(1,'rgba(255,190,110,0)');ctx.fillStyle=gh;ctx.fillRect(0,0,W,H);
      }
      if(variant!=='horizon'){
        for(var k2=0;k2<sats.length;k2++){var tr=trails[k2],p=orbitPoint(sats[k2],sats[k2].a);tr.push(p);if(tr.length>26)tr.shift();}
        if(variant==='real')drawSats(false,now,dt);
      }
      renderGlobe(now);ctx.drawImage(off,0,0);
      if(variant==='real')drawSats(true,now,dt);
      if(variant==='network'){drawNetwork(now);}
      if(hz){drawRocket(now,dt);}
    }
    loadTex(opts.base||'').then(function(t){T=t;requestAnimationFrame(frame);canvas.dispatchEvent(new Event('keyban-earth-ready'));});
    return {stop:function(){stopped=true;}};
  }
  global.KeybanEarth={mount:mount};
})(window);
