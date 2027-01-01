/* KEYBAN / 3D — shareable links (F07, v74). Keeps ?k3=<mode>[:<id>] in the parent page URL (same origin).
   mode = places | launches | sats ; id = place key (places) or NORAD/sat id (sats). Restores it on load. */
(function(global){
'use strict';
var doc=document,P;try{P=global.parent&&global.parent!==global&&global.parent.location.origin===location.origin?global.parent:null}catch(e){P=null}
if(!P)return;
var last='',busy=false;
function cur(){var m='places';if(doc.body.classList.contains('kb-sats'))m='sats';else if(doc.body.classList.contains('kb-launch'))m='launches';
 var id='';if(m==='places'){var r=global.__kbGetSelected&&global.__kbGetSelected();if(r)id=r.key||''}
 else if(m==='sats'&&global.KeybanSats&&global.KeybanSats._state){var s=global.KeybanSats._state;if(s.station)id='gs~'+s.station.id;else if(s.sel>=0&&s.sats&&s.sats[s.sel])id=String(s.sats[s.sel].id)}
 return m==='places'&&!id?'':m+(id?':'+id:'')}
function write(){
 if(busy)return;var v=cur();if(v===last)return;last=v;
 try{var u=new URL(P.location.href);if(v)u.searchParams.set('k3',v);else u.searchParams.delete('k3');P.history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}
}
function restore(){
 var v;try{v=new URL(P.location.href).searchParams.get('k3')}catch(e){}
 if(!v)return;var a=v.split(':'),m=a[0],id=a.slice(1).join(':');last=v;busy=true;setTimeout(function(){busy=false},45000);
 var n=0,iv=setInterval(function(){
  var seg=doc.querySelector('.kbs-seg [data-m="'+m+'"]');
  if(++n>80){clearInterval(iv);busy=false;return}
  if(m==='places'){
   var c=global.__kbCatalog,s3=global.__kbStage3;if(!c||!s3||!id)return;
   var row=c.markers.find(function(r){return r.key===id});clearInterval(iv);console.log('[k3] place',id,!!row);if(row)s3.selectRecord(row);busy=false;return}
  if(!seg)return;
  if(m==='launches'){clearInterval(iv);seg.click();return}
  if(m==='sats'){
   if(!global.KeybanSats)return;clearInterval(iv);
   if(id.indexOf('gs~')===0){var c2=global.__kbCatalog;var row=c2&&c2.markers.find(function(r){return r.id===id.slice(3)});if(row)global.KeybanSats.showStation({id:row.id,name:row.fa,lat:row.lat,lon:row.lon});else seg.click();return}
   seg.click();
   if(id){var k=0,w=setInterval(function(){var s=global.KeybanSats._state;if(s&&s.sats&&s.sats.length&&global.KeybanSats.select){clearInterval(w);var ix=s.sats.findIndex(function(x){return String(x.id)===id});busy=false;if(ix>=0)global.KeybanSats.select(ix)}else if(++k>60)clearInterval(w)},500)}
  }
 },400);
 /* make sure the parent shows the 3D view */
 try{var b=P.document.querySelector('#kbModeSwitch [data-mode="3d"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}catch(e){}
}
setInterval(write,1200);
restore();
})(window);
