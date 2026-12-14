/* RASPEHR S5 - optional historical satellite imagery (2024 / 2025).
   Does not modify K4 satellite controller, primary styles, data or identifiers.
   The official Esri Wayback release catalogue supplies release URLs dynamically.
   A publication/release date is NOT the image acquisition date.
*/
(function () {
  'use strict';
  var C = window.RASPEHR_WAYBACK_STAGE5_CONFIG || {};
  if (!C.enabled || window.RASPEHR_PROFILE_EMBEDDED) return;
  var SOURCE = 'raspehr-stage5-wayback-source';
  var LAYER = 'raspehr-stage5-wayback-layer';
  var TARGET_YEARS = ['2024', '2025'];
  var state = {map: null, ui: null, mode: 'current', release: null, opacity: 1, releases: [], root: null, select: null,
    status: null, slider: null, changeEpoch: 0, loading: null, tileErrors: 0, installedReleaseNum: null, initiated: false};
  var langs = {
    fa: {toggle:'آرشیو ماهواره‌ای',title:'نسخه‌های تاریخی تصاویر ماهواره‌ای',current:'نقشه فعلی',
      releases:'نسخه انتشار نقشه',blend:'مقایسه ترکیبی با نقشه زیرین',status:'',loaded:'نسخه آرشیوی',
      hint:'سالِ انتشار نقشه الزاماً سالِ برداشت تصویر نیست. برای مقایسه با تصویر روز، ابتدا حالت ماهواره‌ای نقشه اصلی را روشن کنید.',
      no:'نسخه‌ای برای این سال در فهرست رسمی یافت نشد.',fetch:'دریافت فهرست نسخه‌های Esri…',
      failure:'دسترسی به آرشیو ممکن نیست؛ نقشه قبلی حفظ شد.', offline:'آرشیو در حالت بدون اینترنت در دسترس نیست.',
      official:'بازکردن آرشیو رسمی Esri',low:'بزرگ‌نمایی بیشتر برای نمایش آرشیو',old:'تاریخ انتشار'},
    en: {toggle:'Imagery archive',title:'Historical imagery releases',current:'Current map',
      releases:'Map release version',blend:'Blend with underlying map',status:'',loaded:'Archive release',
      hint:'Map release year is not the acquisition year. Activate the main satellite mode to compare with current imagery.',
      no:'No official release was found for this year.',fetch:'Loading Esri releases…',
      failure:'Archive unavailable; original map preserved.',offline:'Archive requires internet.',
      official:'Open official Esri archive',low:'Zoom in to see the archive',old:'Release date'},
    ar: {toggle:'أرشيف الصور',title:'إصدارات الصور التاريخية',current:'الخريطة الحالية',
      releases:'إصدار الخريطة',blend:'مزج مع الخريطة الأساسية',status:'',loaded:'إصدار أرشيفي',
      hint:'سنة إصدار الخريطة ليست بالضرورة سنة التقاط الصورة. فعّل وضع القمر الصناعي في الخريطة الأساسية للمقارنة.',
      no:'لم يُعثر على إصدار رسمي لهذا العام.',fetch:'جارٍ تحميل إصدارات Esri…',
      failure:'الأرشيف غير متاح؛ تم الحفاظ على الخريطة.',offline:'يتطلب الأرشيف اتصالاً بالإنترنت.',
      official:'فتح أرشيف Esri الرسمي',low:'كبّر الخريطة لرؤية الأرشيف',old:'تاريخ الإصدار'}
  };
  function language() {
    var l = (document.documentElement.lang || '').toLowerCase();
    try { l = (localStorage.getItem('orbita_lang') || l).toLowerCase(); } catch (_) {}
    return /^(fa|en|ar)/.test(l) ? l.slice(0, 2) : 'fa';
  }
  function txt(k) { return langs[language()][k]; }
  function usable() { return navigator.onLine !== false; }
  function html(tag, props, label) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k === 'className') el.className = props[k]; else el.setAttribute(k, props[k]); });
    if (label !== undefined) el.textContent = label;
    return el;
  }
  function status(message) { if (state.status) state.status.textContent = message || ''; }
  function dateOf(x) {
    var d = String(x.releaseDateLabel || x.date || x.itemTitle || x.title || '');
    var m = d.match(/20\d\d[-/]\d\d[-/]\d\d/);
    return m ? m[0].replace(/\//g, '-') : '';
  }
  function releaseOf(raw, key) {
    if (!raw || typeof raw !== 'object') return null;
    var date = dateOf(raw);
    if (!date || TARGET_YEARS.indexOf(date.slice(0, 4)) < 0) return null;
    var n = Number(raw.releaseNum || key);
    if (!Number.isInteger(n) || n < 1 || n > 9999999) return null;
    var url = String(raw.itemURL || '');
    try {
      var u = new URL(url);
      if (u.protocol !== 'https:' || !/^wayback(?:-[ab])?\.maptiles\.arcgis\.com$/.test(u.hostname)) return null;
      var path=decodeURIComponent(u.pathname);
      if (!/^\/arcgis\/rest\/services\/World_Imagery\/WMTS\/1\.0\.0\/default028mm\/MapServer\/tile\/\d+\/\{level\}\/\{row\}\/\{col\}$/.test(path)) return null;
      if (String(n) !== u.pathname.split('/').slice(-4)[0]) return null;
    } catch (_) { return null; }
    return {date: date, year: date.slice(0, 4), releaseNum:n,
      url: url.replace('{level}', '{z}').replace('{row}', '{y}').replace('{col}', '{x}')};
  }
  function parseCatalog(payload) {
    var entries = Array.isArray(payload) ? payload.map(function (x, i) { return [String(i),x]; }) : Object.entries(payload || {});
    var parsed = entries.map(function (kv) { return releaseOf(kv[1],kv[0]); }).filter(Boolean);
    var seen = new Set();
    return parsed.sort(function (a,b) { return b.date.localeCompare(a.date) || b.releaseNum-a.releaseNum; })
      .filter(function(x) { var k=x.releaseNum; if (seen.has(k)) return false;seen.add(k);return true; });
  }
  function hideArchiveLayer() {
    if (!state.map) return;
    try { if (state.map.getLayer(LAYER)) state.map.removeLayer(LAYER); } catch (_) {}
    try { if (state.map.getSource(SOURCE)) state.map.removeSource(SOURCE); } catch (_) {}
    state.installedReleaseNum=null;
  }
  function aboveBaseBefore() {
    var layers = state.map.getStyle().layers || [];
    var firstMarker = layers.find(function(l) {return /^orbita-data-marker-/.test(l.id) || /^raspehr-(?:cluster|marker|pin)-/.test(l.id);});
    return firstMarker ? firstMarker.id : null;
  }
  function showArchiveLayer() {
    if (!state.map || state.mode==='current' || !state.release || !usable()) return false;
    try {
      if (state.map.getLayer(LAYER)) {
        if (state.map.getSource(SOURCE) && state.installedReleaseNum === state.release.releaseNum) {
          state.map.setPaintProperty(LAYER,'raster-opacity',state.opacity);
          return true;
        }
        hideArchiveLayer();
      }
      if (state.map.getSource(SOURCE)) state.map.removeSource(SOURCE);
      state.map.addSource(SOURCE,{type:'raster',tiles:[state.release.url],tileSize:256,minzoom:0,maxzoom:20,
        attribution:'© Esri and imagery providers — World Imagery Wayback'});
      /* The marker / cluster map layers remain above imagery, as do DOM labels and pins. */
      var before = aboveBaseBefore();
      var layer={id:LAYER,type:'raster',source:SOURCE,paint:{'raster-opacity':state.opacity,'raster-fade-duration':0}};
      if (before) state.map.addLayer(layer,before); else state.map.addLayer(layer);
      state.tileErrors = 0;state.installedReleaseNum=state.release.releaseNum;
      return true;
    } catch (_) {
      hideArchiveLayer();
      status(txt('failure'));
      return false;
    }
  }
  function canDisplay() {
    return !!(state.map && state.map.getZoom && state.map.getZoom() >= (Number(C.minZoom) || 5.5));
  }
  function redraw() {
    if (!state.root) return;
    var show=canDisplay();
    state.root.hidden=!show;
    if (!show && state.mode!=='current') { // keep selection for the current session, but remove overlay at low zoom
      hideArchiveLayer();
    } else if (show && state.mode!=='current') showArchiveLayer();
    state.root.dir = language()==='en'?'ltr':'rtl';
    if (state.ui) {
      state.ui.toggle.textContent=txt('toggle');
      state.ui.title.textContent=txt('title');
      state.ui.blend.textContent=txt('blend');
      state.ui.hint.textContent=txt('hint');
      state.ui.link.textContent=txt('official');
      state.ui.releaseLabel.textContent=txt('releases');
      state.ui.buttons.forEach(function(b) {
        b.textContent=b.dataset.year==='current'?txt('current'):b.dataset.year;
        b.setAttribute('aria-pressed',String(state.mode===b.dataset.year));
      });
    }
  }
  function setMode(year) {
    if (['current','2024','2025'].indexOf(year)<0) return;
    state.changeEpoch++;
    if (year==='current') {state.mode='current';state.release=null;hideArchiveLayer();status('');redraw();updateReleaseSelector();return;}
    if (!usable()) {status(txt('offline'));return;}
    if (!canDisplay()) {status(txt('low'));return;}
    state.mode=year;
    var matches=state.releases.filter(function(r){return r.year===year;});
    state.release=matches[0] || null;
    updateReleaseSelector();
    if (!state.release) { hideArchiveLayer();status(txt('no')); }
    else {showArchiveLayer();status(txt('loaded')+' '+state.release.date);}
    redraw();
  }
  function updateReleaseSelector() {
    if (!state.select) return;
    var prior=state.release && state.release.releaseNum;
    state.select.replaceChildren();
    var list=state.mode==='current'?[]:state.releases.filter(function(r){return r.year===state.mode;});
    list.forEach(function(r){var o=html('option',{value:String(r.releaseNum)},r.date);state.select.appendChild(o);});
    state.select.disabled=!list.length || state.mode==='current';
    if (prior) state.select.value=String(prior);
    if (state.ui) state.ui.releaseRow.hidden=state.mode==='current';
  }
  function populate(releases) {
    state.releases=releases;
    if (state.mode!=='current') setMode(state.mode);
  }
  async function loadCatalog() {
    if (state.loading) return state.loading;
    status(txt('fetch'));
    state.loading=(async function(){
      var response=await fetch(String(C.catalogUrl),{mode:'cors',credentials:'omit',cache:'default'});
      if (!response.ok) throw Error('wayback catalog '+response.status);
      var payload=await response.json();
      var releases=parseCatalog(payload);
      if (!releases.length) throw Error('wayback catalog empty');
      populate(releases);status('');
      return releases;
    })().catch(function(){
      // Never show guessed year/releases and never change the original map on catalog failure.
      populate([]);status(txt('failure'));state.loading=null;return [];
    });
    return state.loading;
  }
  function renderUI(container) {
    var root=html('section',{className:'rs-wb-root',hidden:'',id:'raspehr-wayback-stage5'});
    var toggle=html('button',{type:'button',className:'rs-wb-toggle','aria-expanded':'false'},txt('toggle'));
    var panel=html('div',{className:'rs-wb-panel',hidden:'',role:'group','aria-label':'Wayback imagery release selection'});
    var heading=html('h2',{className:'rs-wb-title'},txt('title'));
    var opts=html('div',{className:'rs-wb-options'});
    var buttons=['current','2024','2025'].map(function(y){
      var b=html('button',{type:'button','data-year':y,'aria-pressed':String(y==='current')},y);
      b.addEventListener('click',async function(){
        if (y!=='current' && !state.releases.length) await loadCatalog();
        setMode(y);
      });opts.appendChild(b);return b;
    });
    var row=html('div',{className:'rs-wb-option-row',hidden:''});
    var rLabel=html('label',{className:'rs-wb-label'},txt('releases'));
    var select=html('select',{className:'rs-wb-select','aria-label':'Wayback map release'});
    var selId='raspehr-wayback-release';select.id=selId;rLabel.setAttribute('for',selId);
    select.addEventListener('change',function(){
      var n=Number(select.value), r=state.releases.find(function(x){return x.releaseNum===n;});
      if(!r || r.year!==state.mode)return;
      state.release=r;state.changeEpoch++;hideArchiveLayer();showArchiveLayer();status(txt('loaded')+' '+r.date);
    });row.append(rLabel,select);
    var cmp=html('label',{className:'rs-wb-compare'},txt('blend'));
    var pct=html('output',{},'100%');cmp.appendChild(pct);
    var slider=html('input',{type:'range',className:'rs-wb-range',min:'0',max:'100',step:'5',value:'100','aria-label':'Opacity of historical imagery'});
    slider.addEventListener('input',function(){
      state.opacity=Number(slider.value)/100;pct.textContent=Math.round(state.opacity*100)+'%';
      if (state.map && state.map.getLayer(LAYER)) state.map.setPaintProperty(LAYER,'raster-opacity',state.opacity);
    });
    var st=html('p',{className:'rs-wb-status',role:'status','aria-live':'polite'},'');
    var note=html('p',{className:'rs-wb-note'},txt('hint'));
    var link=html('a',{className:'rs-wb-link',target:'_blank',rel:'noopener noreferrer',href:C.officialAppUrl || 'https://livingatlas.arcgis.com/wayback/'},txt('official'));
    toggle.addEventListener('click',async function(){
      panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));
      if (!panel.hidden && !state.releases.length) await loadCatalog();
    });
    panel.append(heading,opts,row,cmp,slider,st,note,link);root.append(toggle,panel);container.appendChild(root);
    state.root=root;state.select=select;state.status=st;state.slider=slider;
    state.ui={toggle:toggle,title:heading,blend:cmp.firstChild,hint:note,link:link,releaseLabel:rLabel,releaseRow:row,buttons:buttons};
    redraw();
  }
  function onError(evt) {
    if (state.mode==='current' || !state.map || !state.map.getLayer(LAYER))return;
    if (!evt || evt.sourceId !== SOURCE) return;
    if (evt && evt.error && evt.error.message && /aborted|cancel/i.test(evt.error.message)) return;
    if (++state.tileErrors >= 5) {setMode('current');status(txt('failure'));}
  }
  function attach(map) {
    if (state.initiated || !map || typeof map.addSource!=='function' || typeof map.on!=='function') return;
    state.initiated=true;state.map=map;
    var el=map.getContainer && map.getContainer();if(!el)return;
    renderUI(el);
    map.on('zoom',redraw);
    map.on('style.load',function(){
      // Original map and K4 own style transitions. Reapply only our optional layer.
      if(state.mode!=='current')window.setTimeout(function(){ if(canDisplay()) showArchiveLayer(); },0);
    });
    map.on('error',onError);
    window.addEventListener('online',redraw);
    window.addEventListener('offline',function(){setMode('current');status(txt('offline'));});
    redraw();
  }
  function boot() {
    if(window.map && typeof window.map.getContainer==='function')return attach(window.map);
    var count=0;
    var timer=window.setInterval(function(){
      if (window.map && typeof window.map.getContainer==='function') {window.clearInterval(timer);attach(window.map);}
      else if (++count>180) window.clearInterval(timer);
    },350);
  }
  window.RASPEHR_WAYBACK_STAGE5={
    getState:function(){return {mode:state.mode,releaseDate:state.release&&state.release.date,enabled:!!C.enabled,releases:state.releases.length};},
    selectYear:setMode,reset:function(){setMode('current');},
    _parseCatalog:parseCatalog, _attach:attach
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
