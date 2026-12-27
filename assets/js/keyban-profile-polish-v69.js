/* KEYBAN v69: adds a readable host chip to every source row; nothing else touches profile data. */
(function(){
  "use strict";
  var body=document.getElementById("detailBody"); if(!body) return;
  var busy=false;
  function decorate(){
    if(busy) return; busy=true;
    try{
      body.querySelectorAll("ol.agp-src>li").forEach(function(li){
        if(li.querySelector(".kb69-host")) return;
        var a=li.querySelector("a[href]"); if(!a) return;
        var h=""; try{h=new URL(a.href).hostname.replace(/^www\./,"");}catch(e){}
        if(!h) return;
        var s=document.createElement("span"); s.className="kb69-host"; s.textContent=h; li.appendChild(s);
      });
    }finally{busy=false;}
  }
  new MutationObserver(function(){ decorate(); }).observe(body,{childList:true,subtree:true});
  decorate();
})();
