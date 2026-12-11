/* Entry-only bridge; the canonical catalogue lives in the 2D parent shell. */
(function () {
  'use strict';
  const button=document.getElementById('rsMissionBankEntry3D');
  if(!button)return;
  button.addEventListener('click',()=>{
    if(window.parent!==window){
      window.parent.postMessage({channel:'RASPEHR_MISSION_BANK_C',action:'open'},window.location.origin);
      return;
    }
    window.location.href='../index.html?raspehr_missions=open';
  });
})();
