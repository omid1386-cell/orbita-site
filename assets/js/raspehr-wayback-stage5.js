/* RASPEHR S4 — Esri Wayback year choice + side-by-side geographic swipe.
 * 2024/2025 refer to Esri BASEMAP RELEASES, not local image acquisition dates.
 * Main map K4 remains the owner of current satellite imagery and all user pins.
 * Historical single-screen: raster UNDER app markers in the existing map style.
 * Swipe: an independent read-only MapLibre raster canvas clipped to the left side;
 * camera follows main map. Never modifies app data, coordinate handling or K4.
 */
(function (global) {
  'use strict';
  var C = global.RASPEHR_WAYBACK_STAGE5_CONFIG || {};
  if (C.enabled !== true || global.RASPEHR_PROFILE_EMBEDDED) return;
  var SID = 'rs-wayback-archive-source';
  var LID = 'rs-wayback-archive-layer';
  var YRS = ['2024', '2025'];
  var state = {
    map:null, root:null, panel:null, controls:{}, catalogue:[], loading:null,
    mode:'current', compare:false, left:'2024', right:'current',
    dateOverrides:{}, split:50, mainInstalled:null, splitInstalled:null,
    overlay:null, overlayMap:null, tileErrors:0, waitID:0, initiated:false,
    uiError:'', lang:'fa', syncQueued:false, events:[], enabled:true
  };
  var words = {
    fa:{toggle:'تصاویر تاریخی',title:'مقایسه تصاویر ماهواره‌ای',full:'نمای اصلی',swipe:'مقایسه با خط جداکننده',
      current:'جدیدترین تصویر',year:'نسخه انتشار',left:'سمت چپ',right:'سمت راست',
      release:'تاریخ انتشار نسخه',loading:'دریافت نسخه‌های رسمی Esri…',
      no:'نسخه معتبری برای این سال دریافت نشد.',offline:'اتصال اینترنت قطع است.',
      error:'بارگذاری آرشیو ناموفق بود؛ نقشه فعلی حفظ شد.',note:'سال ۲۰۲۴ و ۲۰۲۵، سال انتشار نسخه نقشه است، نه لزوماً تاریخ ثبت تصویر این نقطه.',
      official:'آرشیو رسمی Esri',rights:'© Esri و تأمین‌کنندگان تصاویر؛ مشروط به شرایط استفاده',
      tip:'برای دسترسی، حالت ماهواره‌ای فعلی را روشن کنید و نقشه را بزرگ‌نمایی کنید.',
      acquire:'دریافت اطلاعات زمان برداشت نیازمند فراداده اختصاصی همان موقعیت است.',
      split:'مرز مقایسه',yearOnly:'سال انتشار'},
    en:{toggle:'Imagery history',title:'Compare satellite imagery',full:'Single view',swipe:'Swipe comparison',
      current:'Latest imagery',year:'Release year',left:'Left side',right:'Right side',
      release:'Basemap release date',loading:'Loading official Esri releases…',
      no:'No validated release available for that year.',offline:'Internet connection unavailable.',
      error:'Wayback imagery failed; your current map is preserved.',
      note:'2024 and 2025 are basemap RELEASE years, not necessarily local image acquisition dates.',
      official:'Official Esri archive',rights:'© Esri and imagery providers; subject to terms of use',
      tip:'Turn on current satellite mode and zoom in to view archived imagery.',
      acquire:'Acquisition dates require location-specific imagery metadata.',split:'Swipe boundary',yearOnly:'Release year'},
    ar:{toggle:'صور تاريخية',title:'مقارنة صور الأقمار الصناعية',full:'عرض مفرد',swipe:'مقارنة بالسحب',
      current:'أحدث الصور',year:'سنة الإصدار',left:'الجانب الأيسر',right:'الجانب الأيمن',
      release:'تاريخ إصدار الخريطة',loading:'جارٍ تحميل إصدارات Esri الرسمية…',
      no:'لا يوجد إصدار موثوق لتلك السنة.',offline:'لا يوجد اتصال بالإنترنت.',
      error:'تعذّر تحميل الأرشيف؛ تم الاحتفاظ بالخريطة الحالية.',
      note:'عاما 2024 و2025 يشيران إلى تاريخ نشر إصدار الخريطة، وليس بالضرورة تاريخ التقاط صور الموقع.',
      official:'أرشيف Esri الرسمي',rights:'© Esri ومزوّدو الصور؛ تخضع لشروط الاستخدام',
      tip:'فعّل العرض الفضائي الحالي ثم كبّر الخريطة لرؤية الصور التاريخية.',
      acquire:'يتطلب تاريخ الالتقاط بيانات وصفية خاصة بالموقع.',split:'خط المقارنة',yearOnly:'سنة الإصدار'}
  };
  function lang(){
    var l=String(document.documentElement.lang||'fa').toLowerCase();
    try{l=String(localStorage.getItem('orbita_lang')||l).toLowerCase();}catch(_){}
    return /^en/.test(l)?'en':/^ar/.test(l)?'ar':'fa';
  }
  function t(k){return (words[lang()]||words.fa)[k]||'';}
  function el(name,attributes,text){
    var n=document.createElement(name);
    Object.keys(attributes||{}).forEach(function(k){if(k==='class') n.className=attributes[k];else n.setAttribute(k,attributes[k]);});
    if(text!==undefined)n.textContent=text;
    return n;
  }
  function satelliteOn(){
    try{var a=global.RASPEHR_SATELLITE_MAP;
      return !!(a && typeof a.state==='function' && a.state().active === true && a.state().online !== false);
    }catch(_){return false;}
  }
  function online(){return navigator.onLine!==false;}
  function allowed(){return !!(state.map && satelliteOn() && online() && state.map.getZoom() >= (Number(C.minZoom)||5.5));}
  function esc(s){return String(s||'').replace(/[\"<>]/g,'');}
  function setStatus(msg){state.uiError=msg||'';if(state.controls.status)state.controls.status.textContent=state.uiError;}
  function parseDate(raw){
    var label=String(raw.releaseDateLabel||raw.itemTitle||raw.title||'');
    var m=label.match(/20(?:24|25)-\d\d-\d\d/);
    if(!m)return null;
    var p=m[0].split('-').map(Number);
    var d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
    return d.getUTCFullYear()===p[0] && d.getUTCMonth()===p[1]-1 && d.getUTCDate()===p[2]?m[0]:null;
  }
  function validRelease(raw,key){
    if(!raw||typeof raw!=='object')return null;
    var date=parseDate(raw); if(!date)return null;
    var n=Number(raw.releaseNum || key);
    if(!Number.isSafeInteger(n)||n<1||n>9999999)return null;
    try{
      var u=new URL(String(raw.itemURL||''));
      if(u.protocol!=='https:' || !/^wayback(?:-[ab])?\.maptiles\.arcgis\.com$/.test(u.hostname))return null;
      var p=decodeURIComponent(u.pathname);
      var m=p.match(/^\/arcgis\/rest\/services\/World_Imagery\/WMTS\/1\.0\.0\/default028mm\/MapServer\/tile\/(\d+)\/\{level\}\/\{row\}\/\{col\}$/);
      if(!m||Number(m[1])!==n)return null;
      return {year:date.slice(0,4),date:date,releaseNum:n,url:u.origin+p.replace('{level}','{z}').replace('{row}','{y}').replace('{col}','{x}')};
    }catch(_){return null;}
  }
  function parseCatalogue(c){
    var rows=Array.isArray(c)?c.map(function(r,i){return [String(i),r];}):Object.entries(c||{});
    var seen=new Set();return rows.map(function(x){return validRelease(x[1],x[0]);}).filter(Boolean)
      .sort(function(a,b){return b.date.localeCompare(a.date)||b.releaseNum-a.releaseNum;})
      .filter(function(r){if(seen.has(r.releaseNum))return false;seen.add(r.releaseNum);return true;});
  }
  function releases(year){return state.catalogue.filter(function(x){return x.year===year;});}
  function selected(year){
    var list=releases(year), chosen=state.dateOverrides[year];
    return list.find(function(x){return x.releaseNum===chosen;})||list[0]||null;
  }
  function ensureCatalog(){
    if(state.catalogue.length)return Promise.resolve(state.catalogue);
    if(state.loading)return state.loading;
    if(!online()){setStatus(t('offline'));return Promise.resolve([]);}
    setStatus(t('loading'));
    state.loading=fetch(C.catalogUrl,{mode:'cors',credentials:'omit',cache:'default'}).then(function(r){
      if(!r.ok)throw Error('catalog '+r.status);return r.json();
    }).then(function(json){
      state.catalogue=parseCatalogue(json);
      if(!state.catalogue.length)throw Error('empty official catalogue');
      setStatus('');renderSelections();return state.catalogue;
    }).catch(function(_){setStatus(t('error'));return [];}).finally(function(){state.loading=null;});
    return state.loading;
  }
  function rmBase(){
    if(!state.map)return;
    try{if(state.map.getLayer(LID))state.map.removeLayer(LID);}catch(_){}
    try{if(state.map.getSource(SID))state.map.removeSource(SID);}catch(_){}
    state.mainInstalled=null;
  }
  function markerBoundary(){
    var ls=(state.map.getStyle()||{}).layers||[];
    // Never insert UNDER K4's current satellite imagery. Its layer ID starts
    // with 'raspehr-' but is a BASE layer, not a map pin or data overlay.
    var lyr=ls.find(function(l){
      var id=String(l.id||'');
      if(id===LID||id==='raspehr-satellite-imagery-layer'||id==='raspehr-satellite-labels-layer')return false;
      return /^(orbita-|raspehr-|country-hover|country-select|country-hit)/.test(id);
    });
    return lyr ? lyr.id : undefined;
  }
  function ensureBase(r){
    if(!state.map||!r)return false;
    try{
      if(state.mainInstalled===r.releaseNum && state.map.getLayer(LID))return true;
      rmBase();
      state.map.addSource(SID,{type:'raster',tiles:[r.url],tileSize:256,minzoom:0,maxzoom:20,
        attribution:C.archivalAttribution||'© Esri and imagery providers'});
      state.map.addLayer({id:LID,type:'raster',source:SID,paint:{'raster-opacity':1,'raster-fade-duration':0}},markerBoundary());
      state.mainInstalled=r.releaseNum;state.tileErrors=0;return true;
    }catch(_){rmBase();setStatus(t('error'));return false;}
  }
  function removeSwipe(){
    var old=state.overlayMap;state.overlayMap=null;state.splitInstalled=null;
    if(old){try{old.remove();}catch(_){}}
    if(state.overlay){state.overlay.remove();state.overlay=null;}
    if(state.controls.line)state.controls.line.hidden=true;
  }
  function applySplit(){
    if(!state.overlay)return;
    var p=Number(state.split);state.overlay.style.clipPath='inset(0 '+(100-p)+'% 0 0)';
    var line=state.controls.line;
    if(line){line.hidden=false;line.style.left=p+'%';line.setAttribute('aria-label',t('split'));}
    if(state.controls.range){state.controls.range.value=String(p);state.controls.percentage.textContent=p+'%';}
  }
  function syncCamera(){
    if(!state.overlayMap||!state.map)return;
    if(state.syncQueued)return;
    state.syncQueued=true;
    requestAnimationFrame(function(){
      state.syncQueued=false;if(!state.overlayMap||!state.map)return;
      try{
        var m=state.map,s=state.overlayMap;
        s.jumpTo({center:m.getCenter(),zoom:m.getZoom(),bearing:m.getBearing(),pitch:m.getPitch()});
      }catch(_){}
    });
  }
  function createSwipe(r){
    if(!state.map||!r||!global.maplibregl||typeof global.maplibregl.Map!=='function')return false;
    if(state.overlayMap&&state.splitInstalled===r.releaseNum){applySplit();syncCamera();return true;}
    removeSwipe();
    var host=state.map.getContainer();
    if(!host)return false;
    var overlay=el('div',{class:'rs-wb-swipe-overlay','aria-hidden':'true'});
    // Keep existing DOM markers and map controls above the imagery canvas.
    var marker=host.querySelector('.maplibregl-marker,.mapboxgl-marker,.maplibregl-control-container');
    if(marker)host.insertBefore(overlay,marker);else host.appendChild(overlay);
    state.overlay=overlay;
    try{
      var m=state.map;
      var s=new global.maplibregl.Map({container:overlay,interactive:false,attributionControl:false,
        center:m.getCenter(),zoom:m.getZoom(),bearing:m.getBearing(),pitch:m.getPitch(),
        fadeDuration:0,preserveDrawingBuffer:false,
        style:{version:8,sources:{archival:{type:'raster',tiles:[r.url],tileSize:256,minzoom:0,maxzoom:20,
          attribution:C.archivalAttribution||'© Esri and imagery providers'}},
          layers:[{id:'rs-wb-swipe-imagery',type:'raster',source:'archival',paint:{'raster-fade-duration':0}}]}});
      state.overlayMap=s;state.splitInstalled=r.releaseNum;
      s.on('error',function(ev){
        if(!state.compare)return;
        var sourceId=ev&&(ev.sourceId||(ev.source&&ev.source.id));
        if(sourceId && sourceId!=='archival')return;
        if(++state.tileErrors >= (C.maxTileErrors||5)){endCompare();setStatus(t('error'));}
      });
      applySplit();syncCamera();return true;
    }catch(_){removeSwipe();setStatus(t('error'));return false;}
  }
  function paint(){
    if(!state.map)return;
    if(!allowed()){
      rmBase();removeSwipe();if(!online())setStatus(t('offline'));
      refreshUI();return;
    }
    var under=state.compare?state.right:state.mode;
    var over=state.compare?state.left:null;
    if(under==='current')rmBase();
    else {
      var base=selected(under);
      if(!base){rmBase();setStatus(t('no'));}
      else ensureBase(base);
    }
    if(state.compare){
      var top=selected(over);
      if(!top){removeSwipe();setStatus(t('no'));}
      else if(!createSwipe(top)){setStatus(t('error'));}
    }else removeSwipe();
    refreshUI();
  }
  function endCompare(){state.compare=false;state.mode='current';rmBase();removeSwipe();refreshUI();}
  function refreshUI(){
    if(!state.root)return;
    state.lang=lang();state.root.dir=state.lang==='en'?'ltr':'rtl';
    state.root.hidden=!allowed();
    var c=state.controls;
    Object.keys(c.labels||{}).forEach(function(k){c.labels[k].textContent=t(k);});
    if(c.link)c.link.textContent=t('official');
    if(c.note)c.note.textContent=t('note');
    if(c.rights)c.rights.textContent=t('rights');
    if(c.status && state.uiError && !state.loading)c.status.textContent=state.uiError;
    if(c.single)c.single.setAttribute('aria-pressed',String(!state.compare));
    if(c.comparison)c.comparison.setAttribute('aria-pressed',String(state.compare));
    if(c.fullRow)c.fullRow.hidden=state.compare;
    if(c.compareRow)c.compareRow.hidden=!state.compare;
    if(c.rangeRow)c.rangeRow.hidden=!state.compare;
    if(c.year)c.year.value=state.mode;
    if(c.left)c.left.value=state.left;
    if(c.right)c.right.value=state.right;
    renderReleaseSelect();
    if(state.compare)applySplit();
  }
  function renderReleaseSelect(){
    var c=state.controls;if(!c.release)return;
    var year=state.compare?state.left:state.mode;
    c.release.parentElement.hidden=year==='current';
    var oldYear=c.release.dataset.year;
    if(oldYear===year && c.release.options.length)return;
    c.release.dataset.year=year;c.release.replaceChildren();
    releases(year).forEach(function(r){c.release.appendChild(el('option',{value:String(r.releaseNum)},r.date));});
    c.release.disabled=c.release.options.length===0;
    var choose=selected(year);if(choose)c.release.value=String(choose.releaseNum);
  }
  function renderSelections(){
    if(state.controls.release){state.controls.release.dataset.year='';state.controls.release.replaceChildren();}
    refreshUI();
  }
  function chooseMode(mode){
    state.compare=false;state.mode=mode;
    if(mode==='current'){rmBase();removeSwipe();setStatus('');refreshUI();return Promise.resolve();}
    return ensureCatalog().then(function(){paint();});
  }
  function chooseComparison(left,right){
    state.compare=true;state.left=left||state.left;state.right=right||state.right;
    return ensureCatalog().then(function(){paint();});
  }
  function setSplit(p){state.split=Math.max(5,Math.min(95,Math.round(Number(p)||50)));applySplit();}
  function uiMount(){
    if(state.root)return;
    var container=document.getElementById('raspehrSatelliteControl');
    if(!container)return;
    var root=el('section',{id:'raspehr-wayback-stage5',class:'rs-wb-root'});
    var toggle=el('button',{type:'button',class:'rs-wb-toggle','aria-expanded':'false'},t('toggle'));
    var panel=el('div',{class:'rs-wb-panel',hidden:'',role:'group','aria-label':'Historical imagery'});
    var title=el('h3',{class:'rs-wb-title'},t('title'));
    var tabs=el('div',{class:'rs-wb-mode'});
    var single=el('button',{type:'button','aria-pressed':'true'},t('full'));
    var comparison=el('button',{type:'button','aria-pressed':'false'},t('swipe'));
    tabs.append(single,comparison);
    var fullRow=el('div',{class:'rs-wb-year-row'});
    var yearLabel=el('label',{},t('year'));
    var year=el('select',{'aria-label':'Imagery release year'});
    [{v:'current',l:'current'},{v:'2024',l:'2024'},{v:'2025',l:'2025'}].forEach(function(v){year.appendChild(el('option',{value:v.v},v.l==='current'?t('current'):v.l));});
    fullRow.append(yearLabel,year);
    var compareRow=el('div',{class:'rs-wb-year-row rs-wb-two',hidden:''});
    var leftLabel=el('label',{},t('left'));var left=el('select',{'aria-label':'Left imagery release year'});
    var rightLabel=el('label',{},t('right'));var right=el('select',{'aria-label':'Right imagery release year'});
    YRS.forEach(function(x){left.appendChild(el('option',{value:x},x));});
    ['current'].concat(YRS).forEach(function(x){right.appendChild(el('option',{value:x},x==='current'?t('current'):x));});
    left.value='2024';right.value='current';compareRow.append(leftLabel,left,rightLabel,right);
    var releaseRow=el('div',{class:'rs-wb-release-row'});
    var rLabel=el('label',{},t('release'));
    var release=el('select',{'aria-label':'Wayback release date'});
    releaseRow.append(rLabel,release);
    var rangeRow=el('div',{class:'rs-wb-range-row',hidden:''});
    var rangeLabel=el('label',{},t('split'));
    var range=el('input',{type:'range',min:'5',max:'95',step:'1',value:'50','aria-label':'Image swipe split'});
    var percent=el('output',{},'50%');rangeRow.append(rangeLabel,range,percent);
    var status=el('p',{class:'rs-wb-status',role:'status','aria-live':'polite'},'');
    var note=el('p',{class:'rs-wb-note'},t('note'));
    var rights=el('p',{class:'rs-wb-rights'},t('rights'));
    var link=el('a',{href:C.officialAppUrl||'https://livingatlas.arcgis.com/wayback/',target:'_blank',rel:'noopener noreferrer'},t('official'));
    panel.append(title,tabs,fullRow,compareRow,releaseRow,rangeRow,status,note,rights,link);
    root.append(toggle,panel);container.appendChild(root);
    var line=el('div',{class:'rs-wb-divider',hidden:'','aria-hidden':'true'});
    var grip=el('button',{type:'button',class:'rs-wb-handle',tabindex:'0','aria-label':t('split')},'↔');
    line.appendChild(grip);state.map.getContainer().appendChild(line);
    state.root=root;state.panel=panel;
    state.controls={toggle:toggle,single:single,comparison:comparison,fullRow:fullRow,compareRow:compareRow,
      year:year,left:left,right:right,release:release,range:range,rangeRow:rangeRow,
      percentage:percent,status:status,note:note,rights:rights,link:link,line:line,
      labels:{toggle:toggle,title:title,full:single,swipe:comparison,year:yearLabel,left:leftLabel,right:rightLabel,release:rLabel,split:rangeLabel}};
    toggle.addEventListener('click',function(){panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)ensureCatalog();});
    // K4 remains source of truth; remove overlays immediately when switching to normal.
    var normalButton=container.querySelector('[data-sat-mode="normal"]');
    if(normalButton)normalButton.addEventListener('click',function(){global.setTimeout(deactivate,0);});
    year.addEventListener('change',function(){chooseMode(year.value);});
    single.addEventListener('click',function(){chooseMode(state.mode);});
    comparison.addEventListener('click',function(){chooseComparison(state.left,state.right);});
    left.addEventListener('change',function(){chooseComparison(left.value,state.right);});
    right.addEventListener('change',function(){chooseComparison(state.left,right.value);});
    release.addEventListener('change',function(){var y=state.compare?state.left:state.mode;state.dateOverrides[y]=Number(release.value);paint();});
    range.addEventListener('input',function(){setSplit(range.value);});
    grip.addEventListener('keydown',function(ev){if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
      ev.preventDefault();setSplit(state.split+(ev.key==='ArrowRight'?5:-5));}});
    grip.addEventListener('pointerdown',function(ev){ev.preventDefault();ev.stopPropagation();grip.setPointerCapture(ev.pointerId);});
    grip.addEventListener('pointermove',function(ev){if(!grip.hasPointerCapture(ev.pointerId))return;
      var b=state.map.getContainer().getBoundingClientRect();setSplit((ev.clientX-b.left)/Math.max(1,b.width)*100);});
    grip.addEventListener('pointerup',function(ev){if(grip.hasPointerCapture(ev.pointerId))grip.releasePointerCapture(ev.pointerId);});
    refreshUI();
    if(typeof MutationObserver!=='undefined'){
      new MutationObserver(function(){refreshUI();}).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
    }
  }
  function deactivate(){state.compare=false;state.mode='current';rmBase();removeSwipe();refreshUI();}
  function init(){
    if(state.initiated)return true;
    var m=global.map;
    if(!m||typeof m.addSource!=='function'||!document.getElementById('raspehrSatelliteControl'))return false;
    state.map=m;state.initiated=true;uiMount();
    m.on('move',syncCamera);
    m.on('resize',function(){if(state.overlayMap){state.overlayMap.resize();syncCamera();}refreshUI();});
    m.on('zoom',function(){
      if(!allowed()){rmBase();removeSwipe();}
      else if(state.compare||state.mode!=='current')paint();
      else refreshUI();
    });
    m.on('style.load',function(){state.mainInstalled=null;
      global.setTimeout(function(){if(state.compare||state.mode!=='current')paint();else refreshUI();},130);});
    m.on('error',function(ev){
      if(!ev||ev.sourceId!==SID)return;
      if(++state.tileErrors>=(C.maxTileErrors||5)){deactivate();setStatus(t('error'));}
    });
    global.addEventListener('offline',function(){deactivate();setStatus(t('offline'));});
    // K4 satellite mode uses its own state, not a DOM event. Detect safe changes.
    state.waitID=global.setInterval(function(){
      if(!satelliteOn()&&(state.compare||state.mode!=='current'))deactivate();
      else refreshUI();
    },1300);
    refreshUI();return true;
  }
  var tries=0;
  function boot(){if(init())return;if(++tries<90)global.setTimeout(boot,350);}
  global.RASPEHR_WAYBACK_STAGE5={
    getState:function(){return {mode:state.mode,compare:state.compare,left:state.left,right:state.right,split:state.split,
      loadedReleases:state.catalogue.length,installedMain:state.mainInstalled,installedSwipe:state.splitInstalled,enabled:true};},
    selectYear:chooseMode,compareYears:chooseComparison,setSplit:setSplit,reset:deactivate,
    _parseCatalog:parseCatalogue,_attach:init
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);
