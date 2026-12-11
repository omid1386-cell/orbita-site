/* RASPEHR Stage-03: Stage-01 globe + Stage-02 locations + Stage-03 explorer. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const error = $('errorBox');
  const loader = $('loading');
  const intro = $('sceneIntro');
  let engine;
  let markers;
  let stage3;
  let tourController=null;
  let selectedEntity;
  let country3DPrevious=null;
  let localFacility = null;
  let mapNoticeTimer = 0;
  function focusSelectedPlace() {
    if (!markers || !selectedEntity) return false;
    const focused=markers.focus(selectedEntity);
    if (focused===false) return false;
    const sheet=window.RaspehrMobileSheet;
    if(sheet&&sheet.getState&&sheet.getState().enabled){
      sheet.setSnap('collapsed');
      const notice=$('atlasMapNotice');
      if(notice){
        notice.textContent='دوربین روی «'+selectedEntity.fa+'» متمرکز شد. برای بازگشت به اطلاعات، «مکان» را بزنید.';
        notice.hidden=false;
        if(mapNoticeTimer)clearTimeout(mapNoticeTimer);
        mapNoticeTimer=setTimeout(()=>{notice.hidden=true;mapNoticeTimer=0;},4500);
      }
    }
    return true;
  }

  function showEntity(row) {
    if(tourController && tourController.active && !tourController.isNavigating && !tourController.transitioning){
      tourController.onExternalSelection(row);
    }
    if(!row){
      selectedEntity=null;
      if(localFacility)localFacility.setSelection(null);
      if(window.RaspehrSiteViews)window.RaspehrSiteViews.select(null);
      if(window.RaspehrPlaceJourney)window.RaspehrPlaceJourney.select(null);
      if(window.RaspehrExternalMaps)window.RaspehrExternalMaps.select(null);
      $('entityCard').hidden=true;
      $('selectedLocationCard').hidden=true;
      if(window.RaspehrStage4)window.RaspehrStage4.select(null);
      intro.classList.remove('is-faded');
      return;
    }
    selectedEntity = row;
    if(localFacility)localFacility.setSelection(row);
    if(window.RaspehrSiteViews)window.RaspehrSiteViews.select(row);
    const categories = window.RaspehrEntityData.CATEGORIES;
    $('entityCard').hidden = false;
    $('entityLabel').textContent = row.fa;
    $('entityEn').textContent = row.en !== row.fa ? row.en : '';
    $('entityCat').textContent = 'دسته‌ها: ' + row.categories.map(key => categories[key].fa).join('، ');
    $('entityLocation').textContent = [row.cityFa || row.city, row.countryFa || row.country].filter(Boolean).join('، ') || 'مکان اداری ثبت نشده';
    const precisionText=(row.precision||'')+' '+(row.coordinateNote||'');
    const approximate=/approx|representative|reference|city|locality|region|area|campus|district|town|تقریبی|مرجع|نماینده|ناحیه|شهر|محوطه|پردیس/i.test(precisionText);
    const coordinateDigits=approximate?2:6;
    $('entityCoord').textContent = row.lat.toFixed(coordinateDigits) + '°, ' + row.lon.toFixed(coordinateDigits) + '°' + (approximate ? ' (نقطه مرجع)' : '');
    const accuracy = row.precision || 'دقت مختصات در رکورد مشخص نشده';
    $('entityPrecision').textContent = 'دقت/یادداشت مختصات: ' + (row.coordinateNote || accuracy);
    $('entityId').textContent = row.key;
    const kindLabel=row.kind==='site'?'پایگاه پرتاب':row.kind==='recovery'?'محل فرود و بازیابی':'شرکت یا سازمان فضایی';
    $('selectedLocationCard').dataset.placeKind=row.kind||'company';
    $('selectedLocationKind').textContent=kindLabel;
    $('selectedLocationTitle').textContent=row.fa;
    $('selectedLocationEnglish').textContent=row.en!==row.fa?row.en:'';
    $('selectedLocationCategory').textContent=row.categories.map(key=>categories[key].fa).join('، ');
    $('selectedLocationPlace').textContent=[row.cityFa||row.city,row.countryFa||row.country].filter(Boolean).join('، ')||'مکان اداری ثبت نشده';
    $('selectedLocationCoordinates').textContent=$('entityCoord').textContent;
    $('selectedLocationPrecision').textContent=approximate?'نقطه مرجع تقریبی؛ برای تعیین ساختمان دقیق کافی نیست.':(row.precision?'مبنای مختصات: '+row.precision:'دقت مختصات در رکورد مشخص نشده است.');
    const facilityAccess=localFacility?localFacility.canOpen(row):{allowed:false,reason:'ماژول نمای تأسیسات بارگذاری نشده است.'};
    $('selectedLocationFacility').hidden=!facilityAccess.allowed;
    $('selectedLocationFacility').disabled=!facilityAccess.allowed;
    $('selectedLocationFacilityExit').hidden=true;
    $('selectedLocationFacilityStatus').textContent=facilityAccess.reason;
    $('selectedLocationFacility').textContent=facilityAccess.tier==='regional'?'نمای منطقه‌ای و تصاویر موجود':'نمای نزدیک تصاویر و تأسیسات';
    $('selectedLocationFacilityMeta').hidden=true;
    $('selectedLocationCard').hidden=false;
    if(window.RaspehrPlaceJourney)window.RaspehrPlaceJourney.select(row);
    if(window.RaspehrExternalMaps)window.RaspehrExternalMaps.select(row);
    intro.classList.add('is-faded');
    if (window.RaspehrStage4) window.RaspehrStage4.select(row);
  }

  function addLegend(catalog) {
    const legend = $('entityLegend');
    legend.replaceChildren();
    const defs = window.RaspehrEntityData.CATEGORIES;
    Object.keys(defs).forEach(cat => {
      const item = document.createElement('div');
      item.className = 'legend-item';
      const dot = document.createElement('span');
      dot.className = 'legend-dot';
      dot.style.setProperty('--dot', '#' + defs[cat].color.toString(16).padStart(6,'0'));
      const label = document.createElement('span');
      label.textContent = defs[cat].fa + ' (' + (catalog.roles[cat]||0).toLocaleString('fa-IR') + ')';
      item.append(dot,label);
      legend.appendChild(item);
    });
  }

  function loadEntityMarkers() {
    $('markerToggle').disabled = true;
    window.RaspehrEntityData.load().then(catalog => {
      if (engine.stopped) return;
      localFacility = new window.RaspehrLocalFacility.LocalFacilityView(engine,status=>{
      $('selectedLocationFacilityStatus').textContent=status.message||'';
      $('selectedLocationFacility').hidden=!!status.active || !selectedEntity || !localFacility.canOpen(selectedEntity).allowed;
      $('selectedLocationFacilityExit').hidden=!status.active;
      const meta=status.imagery,buildingInfo=status.buildings||{total:0,extruded:0,heightExplicit:0,heightApproximate:0,footprints:0,osmTimestamp:"نامشخص"};
      if(status.active || meta){
        const imageText=meta?('تصویر: '+meta.provider+' · '+meta.platform+' · '+meta.date+' · '+(Number.isFinite(meta.gsd)?meta.gsd+' متر/پیکسل':'وضوح این نقطه تأیید نشده')+' · '+meta.license):'تصویر زمین‌مرجع قابل نمایش برای این نقطه تأیید نشد';
        $('selectedLocationFacilityMeta').textContent=imageText+' · ساختمان‌ها: '+buildingInfo.total+' ('+buildingInfo.heightExplicit+' ارتفاع ثبت‌شده، '+buildingInfo.heightApproximate+' برآورد از طبقات، '+buildingInfo.footprints+' محدوده بدون ارتفاع) · داده نقشه: '+(buildingInfo.osmTimestamp||'نامشخص');
        $('selectedLocationFacilityMeta').hidden=false;
      }else{$('selectedLocationFacilityMeta').hidden=true;}
      $('selectedLocationFacilitySource').hidden=!meta;
      $('selectedLocationFacilitySource').href=meta?meta.url:'#';
      $('selectedLocationFacilityAttribution').textContent=meta&&meta.sourceType==='usgs'?'تصویر: USGS / USDA · نقشه: OpenStreetMap':'تصویر: OpenAerialMap / OIN · نقشه: OpenStreetMap';
    });
    window.RaspehrLocalFacilityView = localFacility;
    markers = new window.RaspehrEntityMarkers.EntityMarkers(engine,catalog,row => {
        if(row.isCluster){if(stage3)stage3.showCluster(row);}
        else{
          if(stage3){stage3.hideCluster();stage3.pinSelected(row);}
          showEntity(row);
        }
      });
      localFacility.setMarkers(markers);
      stage3 = new window.RaspehrStage3.Controller(engine,markers,catalog,showEntity);
      if(window.RaspehrGuidedTours){
        tourController=new window.RaspehrGuidedTours.GuidedTour({
          engine,stage3,markers,catalog,
          getSelection:()=>selectedEntity,
          beforeStart:()=>{if(country3DPrevious)exitCountry3DMapLens();}
        });
      }
      if(window.RaspehrPlaceJourney)window.RaspehrPlaceJourney.connect(catalog, row=>{
        if(!stage3.filtered.some(item=>item.key===row.key)){
          // A deliberate history click may require a different filter. Reuse the
          // canonical explorer controller rather than creating a parallel map.
          stage3.query='';stage3.country='';
          $('entitySearch').value='';$('entityCountry').value='';
          stage3.categories.add(row.category);
          stage3.syncCheckboxes();stage3.refreshFilters();
        }
        stage3.selectRecord(row);
      });
      if (window.RaspehrStage4) window.RaspehrStage4.setCatalog(catalog);
      if (window.RaspehrStage5Child) window.RaspehrStage5Child.mount(engine,stage3,catalog);
      markers.setVisible($('markerToggle').checked);
      $('markerToggle').disabled = false;
      $('markerStatus').textContent = catalog.counts.markers.toLocaleString('fa-IR') + ' مکان دارای مختصات، از مجموع ' + catalog.counts.total.toLocaleString('fa-IR') + ' شناسنامه. ' + catalog.counts.missing.toLocaleString('fa-IR') + ' رکورد بدون مختصات معتبر نمایش داده نمی‌شود. برای ۲۳ مورد، نقطه مرجع تقریبی استفاده شده است؛ محل دقیق آن‌ها تأیید نشده.';
      // Stage 03 owns the interactive category controls and counts.
    }).catch(err => {
      console.error('[RASPEHR Stage 02] Entity data:',err);
      $('markerStatus').textContent = 'بارگذاری مکان‌های رسپهر موفق نبود: ' + err.message;
    });
  }


  // Package A2: request a *temporary* country/category view from the
  // same-origin embedded country dossier; reuse the official Stage 3 explorer.
  function exitCountry3DMapLens(){
    const prev=country3DPrevious;country3DPrevious=null;
    const banner=document.getElementById('raspehrCountry3DLens');if(banner)banner.remove();
    if(!prev||!stage3)return;
    stage3.query=prev.query;stage3.country=prev.country;stage3.categories=new Set(prev.categories);
    stage3.countryLensCategory=null;
    const search=$('entitySearch'),countrySelect=$('entityCountry');
    if(search)search.value=prev.query;
    if(countrySelect)countrySelect.value=prev.country;
    if($('countryProfileBtn'))$('countryProfileBtn').disabled=!prev.country;
    stage3.syncCheckboxes();stage3.refreshFilters();
  }
  window.RaspehrCountryMapFocus3D=function(country,category){
    if(!stage3||!markers||!country||!category)return false;
    const picker=$('entityCountry');
    let actual=String(country);
    if(picker){
      const available=Array.from(picker.options).find(opt=>String(opt.value).toLowerCase()===actual.toLowerCase());
      if(!available)return false;
      actual=available.value;
    }
    const valid=window.RaspehrEntityData&&window.RaspehrEntityData.CATEGORIES;
    if(!valid||!Object.prototype.hasOwnProperty.call(valid,category))return false;
    if(!country3DPrevious)country3DPrevious={query:stage3.query,country:stage3.country,categories:Array.from(stage3.categories)};
    if(picker)picker.value=actual;
    if($('countryProfileBtn'))$('countryProfileBtn').disabled=false;
    $('entitySearch').value='';
    stage3.query='';stage3.country=actual;stage3.categories=new Set([category]);stage3.countryLensCategory=category;
    stage3.syncCheckboxes();stage3.refreshFilters();
    const matches=stage3.filtered||[];
    if(matches.length){
      const points=matches.filter(row=>Number.isFinite(row.lat)&&Number.isFinite(row.lon));
      if(points.length)markers.focus(points[0]);
    }
    const sheet=window.RaspehrMobileSheet;
    if(sheet&&sheet.getState&&sheet.getState().enabled)sheet.setSnap('half');
    let banner=document.getElementById('raspehrCountry3DLens');
    if(!banner){
      banner=document.createElement('div');banner.id='raspehrCountry3DLens';banner.className='raspehr-country-3d-lens';
      banner.setAttribute('role','status');
      const label=document.createElement('span');banner.appendChild(label);
      const dossier=document.createElement('button');dossier.type='button';dossier.textContent='شناسنامه کشور';
      dossier.addEventListener('click',()=>{if(window.RaspehrStage4&&window.RaspehrStage4.openCountry)window.RaspehrStage4.openCountry();});
      banner.appendChild(dossier);
      const reset=document.createElement('button');reset.type='button';reset.textContent='بازگشت به فیلترهای قبلی';
      reset.addEventListener('click',exitCountry3DMapLens);banner.appendChild(reset);
      const mount=document.querySelector('.globe-panel');if(mount)mount.appendChild(banner);
    }
    const label=banner.querySelector('span');
    if(label)label.textContent='کاوش '+actual+' · '+(valid[category].fa||category)+' · '+matches.length.toLocaleString('fa-IR')+' مکان';
    // If this exploration has no matching 3D coordinates, keep the explorer
    // filter visible rather than pretending a location was found.
    return true;
  };

  function reportFailure(err) {
    console.error('[RASPEHR / 3D]', err);
    loader.classList.add('is-hidden');
    $('errorMessage').textContent = 'نمای سه‌بعدی اجرا نشد: ' + (err && err.message ? err.message : 'خطای ناشناخته') + ' — دسترسی به WebGL و فایل‌های اصلی رسپهر را بررسی کنید.';
    if(window.RaspehrStage5Child)window.RaspehrStage5Child.fail(err);
    error.hidden = false;
    $('retryBtn').hidden = false;
    $('engineStatus').textContent = 'خطا در آماده‌سازی';
  }

  function statusChanged(status) {
    if (!status) return;
    if (status.type === 'loading') {
      $('engineStatus').textContent = status.message || 'در حال بارگذاری...';
      if (!loader.classList.contains('is-hidden')) $('loadingDetail').textContent = status.message || 'در حال آماده‌سازی';
      else $('qualityStatus').textContent = status.message || 'در حال آماده‌سازی';
    } else if (status.type === 'ready') {
      loader.classList.add('is-hidden');
      const detail = status.surfaceMode === 'multilevel'
        ? ('چندسطحی · ' + (status.imageryLevel || 'z0'))
        : (status.surfaceMode === 'single-fallback' ? 'پشتیبان تک‌تکه' : 'آماده');
      $('engineStatus').textContent = 'Three.js محلی · ' + detail + ' · ' + (status.quality === 'high' ? '۸K' : status.quality === 'low' ? '۲K' : '۴K');
      $('qualityStatus').textContent = status.errors && status.errors.length
        ? 'برخی بافت‌ها با مسیر پشتیبان یا سطح دیگر بارگذاری شدند'
        : ('هرم تصویری فعال است' + (status.pyramid ? ' — ' + status.pyramid : ''));
    } else if (status.type === 'terrain-ready' || status.type === 'terrain-loading' || status.type === 'terrain-warning' || status.type === 'terrain-off') {
      $('terrainStatus').textContent = status.message || '';
      $('terrainRetry').hidden = status.type !== 'terrain-warning';
      if (status.type === 'terrain-warning') console.warn('[RASPEHR / Terrain]', status.message);
    } else if (status.type === 'context-lost') {
      $('engineStatus').textContent = 'ارتباط گرافیکی قطع شد';
      $('qualityStatus').textContent = status.message;
    } else if (status.type === 'context-restored') {
      $('engineStatus').textContent = 'در حال بازیابی گرافیک';
      $('qualityStatus').textContent = status.message;
    } else if (status.type === 'performance') {
      $('performanceStatus').textContent = status.message;
      if ($('quality').value !== engine.options.quality) $('quality').value = engine.options.quality;
    } else if (status.type === 'warning') {
      $('qualityStatus').textContent = status.message || 'هشدار در بارگذاری';
      if (engine && $('quality').value !== engine.options.quality) $('quality').value = engine.options.quality;
      console.warn('[RASPEHR / 3D]', status.message);
    }
  }

  try {
    if (!window.THREE) throw new Error('کتابخانه Three.js در مسیر assets/vendor/three.min.js موجود نیست.');
    engine = new window.RaspehrGlobe.GlobeEngine($('globeMount'), metrics => {
      $('fps').textContent = metrics.fps.toLocaleString('fa-IR') + ' FPS';
      $('altitude').textContent = metrics.altitudeKm.toLocaleString('fa-IR') + ' km';
      $('sunPoint').textContent = metrics.lightMode==='realtime' ? (metrics.sunLat.toFixed(1) + '° / ' + metrics.sunLon.toFixed(1) + '°') : 'نمای انتخابی (غیرواقعی)';
    }, statusChanged);

    // Persist only the explicit display preference. No telemetry or remote calls.
    const lightModeKey='raspehr:3d:lighting-mode:v1';
    const lightModes={balanced:'حالت روز و شب متعادل فعال است.',day:'نمای روز کامل فعال است.',night:'نمای شب کامل فعال است.',realtime:'نورپردازی زمان واقعی خورشید فعال است.'};
    let savedLightMode='balanced';
    try{
      const remembered=window.localStorage.getItem(lightModeKey);
      if(Object.prototype.hasOwnProperty.call(lightModes,remembered))savedLightMode=remembered;
    }catch(_){/* storage may be disabled; balanced remains default */}
    function selectLightMode(mode,persist){
      const valid=Object.prototype.hasOwnProperty.call(lightModes,mode)?mode:'balanced';
      engine.setOption('lightMode',valid);
      const input=document.querySelector('input[name="earthLightingMode"][value="'+valid+'"]');
      if(input)input.checked=true;
      const status=$('atlasLightModeStatus');
      if(status)status.textContent=lightModes[valid];
      if(persist){try{window.localStorage.setItem(lightModeKey,valid);}catch(_){/* non-fatal */}}
    }
    selectLightMode(savedLightMode,false);
    document.querySelectorAll('input[name="earthLightingMode"]').forEach(input=>{
      input.addEventListener('change',()=>{if(input.checked)selectLightMode(input.value,true);});
    });
    $('quality').value = engine.options.quality;
    const policy = engine.perfPolicy;
    $('performanceStatus').textContent = 'حالت خودکار: '+(policy.mode==='economy'?'کم‌مصرف':policy.mode==='balanced'?'متعادل':'جزئیات بالا')+' · '+policy.fps+' فریم هدف';
    $('performanceMode').addEventListener('change', event => {
      engine.setPerformanceMode(event.target.value);
      $('quality').value = engine.options.quality;
    });
    $('markerToggle').addEventListener('change', event => {
      if (markers) markers.setVisible(event.target.checked);
    });
    $('markerFocusBtn').addEventListener('click', focusSelectedPlace);
    $('selectedLocationClose').addEventListener('click',()=>{if(stage3)stage3.clearSelected();else showEntity(null);});
    $('selectedLocationFocus').addEventListener('click',focusSelectedPlace);
    $('selectedLocationProfile').addEventListener('click',()=>{if(window.RaspehrStage4)window.RaspehrStage4.openSelected();});
    $('selectedLocationFacility').addEventListener('click',()=>{if(localFacility&&selectedEntity)localFacility.enter(selectedEntity);});
    $('selectedLocationFacilityExit').addEventListener('click',()=>{if(localFacility)localFacility.exit();});
    loadEntityMarkers();

    const nameFor = Object.fromEntries(Object.entries(window.RaspehrGlobe.PRESETS).map(([key, value]) => [key, value.name]));
    document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      if(localFacility)localFacility.exit({restoreCamera:false});
      engine.preset(preset);
      $('viewName').textContent = nameFor[preset] || 'جهانی';
      document.querySelectorAll('[data-preset]').forEach(other => other.classList.toggle('is-active', other === btn));
      intro.classList.add('is-faded');
    }));

    for (const option of ['lighting', 'clouds', 'rotation', 'stars', 'grid', 'relief', 'terrain']) {
      $(option).addEventListener('change', event => engine.setOption(option, event.target.checked));
    }
    $('terrainExaggeration').addEventListener('change', event => engine.setOption('terrainExaggeration', Number(event.target.value)));
    $('terrainRetry').addEventListener('click', () => {
      if (!$('terrain').checked) { $('terrain').checked = true; engine.setOption('terrain', true); }
      else engine.enableTerrain();
    });
    $('quality').addEventListener('change', event => {
      engine.setOption('quality', event.target.value);
      $('qualityStatus').textContent = 'در حال آماده‌سازی کیفیت و هرم تصویری جدید...';
    });
    $('zoomIn').addEventListener('click', () => engine.zoomBy(0.77));
    $('zoomOut').addEventListener('click', () => engine.zoomBy(1.30));
    $('resetBtn').addEventListener('click', () => {
      if(localFacility)localFacility.exit({restoreCamera:false});
      document.querySelector('[data-preset="world"]').click();
      const defaults = {lighting:true, clouds:true, rotation:false, stars:true, grid:false, relief:true, terrain:true};
      $('terrainExaggeration').value = '1';
      engine.setOption('terrainExaggeration', 1);
      Object.entries(defaults).forEach(([key, value]) => {
        $(key).checked = value;
        engine.setOption(key, value);
      });
      intro.classList.remove('is-faded');
    });
    $('retryBtn').addEventListener('click', () => globalThis.location.reload());

    window.addEventListener('keydown', event => {
      const tag = (event.target && event.target.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select', 'button', 'a'].includes(tag)) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        const step = 0.10;
        engine.turn(event.key === 'ArrowRight' ? -step : event.key === 'ArrowLeft' ? step : 0,
          event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0);
      } else if (event.key === '+' || event.key === '=') { event.preventDefault(); engine.zoomBy(0.86); }
      else if (event.key === '-') { event.preventDefault(); engine.zoomBy(1.16); }
      else if (event.key === 'Home') { event.preventDefault(); $('resetBtn').click(); }
    });
    $('globeMount').addEventListener('pointerdown', () => {
      intro.classList.add('is-faded');
      document.querySelectorAll('[data-preset]').forEach(button => button.classList.remove('is-active'));
    });

    engine.ready.then(result => {
      $('quality').disabled = false;
      loader.classList.add('is-hidden');
      if (result.errors && result.errors.length) console.warn('[RASPEHR / 3D] optional texture warnings:', result.errors);
    }).catch(reportFailure);
    window.addEventListener('pagehide', () => { if(tourController)tourController.dispose(); if(mapNoticeTimer)clearTimeout(mapNoticeTimer); if(localFacility)localFacility.dispose(); if(stage3)stage3.dispose(); if(markers)markers.dispose(); if(engine)engine.dispose(); }, {once:true});
  } catch (err) { reportFailure(err); }
})();
