/* KEYBAN interaction polish: adds a short press-ring to any pressed control. No layout work, no timers. */
(function(){
  'use strict';
  var SEL='button,[role="button"],summary,.tab,.rsnav-item,.atlas-globe-tool,a.btn,.cluster-bubble';
  try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;}catch(e){}
  function fire(e){
    var t=e.target;if(!t||!t.closest)return;
    var el=t.closest(SEL);
    if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;
    el.classList.remove('kb-press-ring');
    void el.offsetWidth; // restart the animation on rapid taps
    el.classList.add('kb-press-ring');
    el.addEventListener('animationend',function done(ev){
      if(ev.target!==el)return;el.classList.remove('kb-press-ring');el.removeEventListener('animationend',done);
    });
  }
  document.addEventListener('pointerdown',fire,{capture:true,passive:true});
})();
