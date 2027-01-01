/* V74: live next-launch card (read-only from data/upcoming_global.json, falls back to upcoming.json) */
(function(){
  var fa=/^fa/i.test((document.documentElement.lang||parent.document&&parent.document.documentElement.lang||'fa'));
  function L(a,b){return fa?a:b}
  var card=document.createElement('div');card.id='kbNextLaunch';card.hidden=true;
  card.innerHTML='<div class="kbnl-k"></div><div class="kbnl-n"></div><div class="kbnl-t" dir="ltr"></div>';
  document.body.appendChild(card);
  var nums=function(s){return fa?String(s).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]}):String(s)};
  var target=null;
  function pick(list){
    var now=Date.now(),best=null;
    list.forEach(function(x){
      var p=x.net_precision||x.precision; if(p&&/month|quarter|year|tbd/i.test(p))return;
      var t=Date.parse(x.net); if(!t||t<now-3600e3)return;
      if(!best||t<best.t)best={t:t,x:x};
    });return best;
  }
  function tick(){
    if(!target)return;var d=target.t-Date.now(),sign=d<0?'+':'−';d=Math.abs(d);
    var dd=Math.floor(d/864e5),h=Math.floor(d%864e5/36e5),m=Math.floor(d%36e5/6e4),s=Math.floor(d%6e4/1e3);
    var p=function(n){return n<10?'0'+n:n};
    card.querySelector('.kbnl-t').textContent=nums('T'+sign+(dd?dd+'d ':'')+p(h)+':'+p(m)+':'+p(s));
  }
  function show(b){
    target=b;var x=b.x;
    card.querySelector('.kbnl-k').textContent=L('پرتاب بعدی','Next launch');
    var nm=x.launch_name||x.mission_name||x.rocket_name||'';
    card.querySelector('.kbnl-n').textContent=nm.split('|')[0].trim();
    card.hidden=false;tick();setInterval(tick,1000);
  }
  function get(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
  get('../data/upcoming_global.json').then(function(d){return pick(d.launches||[])})
   .then(function(b){return b||get('../data/upcoming.json').then(function(d){return pick(d.launches||[])})})
   .then(function(b){if(b)show(b)}).catch(function(){});
})();
