/* RASPEHR K4 — optional satellite basemap for the existing MapLibre 2D map.
 * Satellite tiles are requested only after an explicit user choice.
 * The normal map, 14 data layers, DOM markers and dossier interactions remain intact.
 */
(function () {
  "use strict";

  var config = window.RASPEHR_SATELLITE_CONFIG || {};
  var map = window.map;
  var SOURCE_ID = "raspehr-satellite-imagery-source";
  var LAYER_ID = "raspehr-satellite-imagery-layer";
  var LABEL_SOURCE_ID = "raspehr-satellite-labels-source";
  var LABEL_LAYER_ID = "raspehr-satellite-labels-layer";
  var MIN_ZOOM = Number(config.minZoom);
  if (!Number.isFinite(MIN_ZOOM) || MIN_ZOOM < 3 || MIN_ZOOM > 12) MIN_ZOOM = 5.5;

  var active = false;
  var originalVisibility = null;
  var tileErrors = 0;
  var ui = null;
  var yearButtons = null;
  var statusTimer = 0;
  var styleGeneration = 0;

  var YEARS = Array.isArray(config.years) && config.years.length
    ? config.years
    : [{ key: "current", label: { fa: "اخیر", en: "Recent", ar: "الأحدث" } }];
  var currentYear = YEARS.some(function (y) { return y.key === config.defaultYear; })
    ? config.defaultYear
    : YEARS[0].key;

  function language() {
    var lang = (document.documentElement && document.documentElement.lang || "fa").toLowerCase();
    return lang.indexOf("ar") === 0 ? "ar" : lang.indexOf("en") === 0 ? "en" : "fa";
  }

  var COPY = {
    fa: {
      title: "نمای نقشه",
      normal: "نقشه عادی",
      satellite: "ماهواره‌ای",
      needZoom: "برای دسترسی به نمای ماهواره‌ای، نقشه را بیشتر بزرگ‌نمایی کنید.",
      needKey: "برای فعال‌سازی، کلید محدودشده Esri باید در فایل تنظیمات ثبت شود.",
      offline: "نمای ماهواره‌ای در حالت نقشه محلی در دسترس نیست.",
      active: "تصاویر از سرویس Esri دریافت می‌شوند؛ تاریخ تصویر در مناطق مختلف متفاوت است.",
      failed: "دریافت تصاویر ماهواره‌ای ناموفق بود؛ نقشه عادی بازگردانده شد.",
      loading: "در حال آماده‌سازی نمای ماهواره‌ای…"
    },
    en: {
      title: "Map view",
      normal: "Standard",
      satellite: "Satellite",
      needZoom: "Zoom in further to enable satellite imagery.",
      needKey: "Add a referrer-restricted Esri API key in the satellite config file.",
      offline: "Satellite imagery is unavailable while the local fallback map is active.",
      active: "Imagery is provided by Esri; image dates vary by location.",
      failed: "Satellite imagery could not be loaded. The standard map was restored.",
      loading: "Preparing satellite imagery…"
    },
    ar: {
      title: "عرض الخريطة",
      normal: "الخريطة العادية",
      satellite: "القمر الصناعي",
      needZoom: "قم بالتكبير أكثر لإتاحة صور الأقمار الصناعية.",
      needKey: "أضف مفتاح Esri مقيّداً بنطاق الإحالة في ملف الإعدادات.",
      offline: "صور الأقمار الصناعية غير متاحة أثناء استخدام الخريطة المحلية.",
      active: "تُعرض الصور من Esri؛ وتختلف تواريخ الصور حسب الموقع.",
      failed: "تعذّر تحميل صور الأقمار الصناعية. تمت استعادة الخريطة العادية.",
      loading: "جارٍ إعداد صور الأقمار الصناعية…"
    }
  };

  function copy(key) {
    var lang = language();
    return (COPY[lang] && COPY[lang][key]) || COPY.fa[key] || "";
  }

  function configured() {
    if (config.enabled === false) return false;
    if (config.provider === "sentinel") {
      return typeof config.tileProxyBase === "string" && /^https?:\/\//.test(config.tileProxyBase);
    }
    // Back-compat path, kept only in case a deployment still points this at Esri.
    return config.provider === "esri" &&
      typeof config.apiKey === "string" && config.apiKey.trim().length > 12;
  }

  function isOnlineBasemap() {
    if (!map || !map.getStyle) return false;
    // The application's offline style gains marker/city GeoJSON sources at runtime;
    // do NOT mistake those overlays for an online basemap. The state below is
    // maintained by app.js at each style installation and style.load.
    var state = window.RASPEHR_BASEMAP_STATE;
    if (state && (state.mode === "online" || state.mode === "offline")) {
      return state.mode === "online" && state.transitioning !== true;
    }
    // Standalone/embedded test fallback: require a genuine remote tile source.
    try {
      var sources = (map.getStyle() || {}).sources || {};
      return Object.keys(sources).some(function (id) {
        if (id === SOURCE_ID || id === LABEL_SOURCE_ID) return false;
        var source = sources[id] || {};
        if (source.type !== "raster" && source.type !== "vector" && source.type !== "raster-dem") return false;
        var url = String(source.url || "");
        return /^https:\/\//.test(url) || (Array.isArray(source.tiles) && source.tiles.some(function (tile) {
          return /^https:\/\//.test(String(tile || ""));
        }));
      });
    } catch (e) { return false; }
  }

  function isAppLayer(id) {
    id = String(id || "");
    return id.indexOf("orbita-") === 0 || id.indexOf("raspehr-") === 0 ||
      id.indexOf("country-hover") >= 0 || id.indexOf("country-select") >= 0 ||
      id.indexOf("country-hit") >= 0;
  }

  function setStatus(message, isError) {
    if (!ui) return;
    if (statusTimer) { clearTimeout(statusTimer); statusTimer = 0; }
    ui.status.textContent = message || "";
    ui.status.classList.toggle("is-error", !!isError);
    ui.status.classList.remove("is-note");
    ui.status.hidden = !message;
    if (message) {
      statusTimer = setTimeout(function () {
        if (ui && !active) {
          ui.status.hidden = true;
          ui.status.classList.remove("is-error", "is-note");
        }
      }, isError ? 8000 : 5200);
    }
  }

  function ensureUI() {
    if (ui) return;
    var root = document.getElementById("raspehrSatelliteControl");
    if (!root) return;
    ui = {
      root: root,
      title: root.querySelector("[data-sat-title]"),
      normal: root.querySelector("[data-sat-mode='normal']"),
      satellite: root.querySelector("[data-sat-mode='satellite']"),
      status: root.querySelector("[data-sat-status]")
    };
    if (!ui.normal || !ui.satellite || !ui.status) { ui = null; return; }
    ui.normal.addEventListener("click", function () { disableSatellite(false); });
    ui.satellite.addEventListener("click", function () { enableSatellite(); });
    ensureYearButtons(root);
    // whoever reveals the switch (this file, the Wayback years or a style change), place it then
    new MutationObserver(function () { if (!root.hidden) placeSoon(); }).observe(root, { attributes: true, attributeFilter: ["hidden"] });
    var observer = new MutationObserver(function () { updateUI(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir", "data-theme"] });
    var sidebar = document.getElementById("sidebar");
    if (sidebar) {
      var sideObserver = new MutationObserver(function () { root.classList.toggle("is-sidebar-open", sidebar.classList.contains("open")); });
      sideObserver.observe(sidebar, { attributes: true, attributeFilter: ["class"] });
    }
  }

  // The year row is only meaningful for the Sentinel/CDSE path (Esri never
  // had this concept), and only once satellite mode is actually on.
  // Minimal inline styling so the year row looks reasonable even if
  // raspehr-satellite-map-v268.css (not shipped with this patch) hasn't
  // been updated yet with matching .raspehr-satellite-year rules.
  function ensureYearStyles() {
    if (document.getElementById("raspehrSatelliteYearStyles")) return;
    var style = document.createElement("style");
    style.id = "raspehrSatelliteYearStyles";
    style.textContent =
      ".raspehr-satellite-years{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}" +
      ".raspehr-satellite-year{flex:1;min-width:44px;padding:5px 8px;font-size:11.5px;border-radius:6px;" +
      "border:1px solid var(--line,#2b3a4d);background:transparent;color:inherit;cursor:pointer}" +
      ".raspehr-satellite-year.active{background:var(--accent,#2f7dd1);color:#fff;border-color:transparent}" +
      ".raspehr-satellite-years[hidden]{display:none}";
    document.head.appendChild(style);
  }

  function ensureYearButtons(root) {
    if (yearButtons || config.provider !== "sentinel" || YEARS.length < 2) return;
    ensureYearStyles();
    var row = document.createElement("div");
    row.className = "raspehr-satellite-years";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Imagery year");
    yearButtons = YEARS.map(function (year) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "raspehr-satellite-year";
      btn.setAttribute("data-sat-year", year.key);
      btn.addEventListener("click", function () { setYear(year.key); });
      row.appendChild(btn);
      return { key: year.key, label: year.label, el: btn };
    });
    root.appendChild(row);
    yearButtons.row = row;
  }

  function updateYearButtons() {
    if (!yearButtons) return;
    var lang = language();
    yearButtons.forEach(function (entry) {
      entry.el.textContent = (entry.label && (entry.label[lang] || entry.label.fa)) || entry.key;
      var isCurrent = entry.key === currentYear;
      entry.el.classList.toggle("active", isCurrent);
      entry.el.setAttribute("aria-pressed", String(isCurrent));
    });
    yearButtons.row.hidden = !active;
  }

  function setYear(key) {
    if (!YEARS.some(function (y) { return y.key === key; }) || key === currentYear) return;
    currentYear = key;
    updateYearButtons();
    if (active && map && map.getSource && map.getSource(SOURCE_ID)) {
      // setTiles() swaps the tile URL template in place: no source/layer
      // teardown, so the switch is instant and does not flicker the view.
      try { map.getSource(SOURCE_ID).setTiles([tileUrl()]); } catch (e) {}
      setStatus(copy("loading"), false);
    }
  }


  // v51: the map-view switch used a fixed `top`, while the bars above it (layer button, next-event card,
  // launch/landing tickers) change height and position with language, screen and content. On phones
  // it therefore landed on top of the layer button once zoom revealed it. Stack it just below whatever
  // actually occupies its column, re-measured whenever one of those boxes changes.
  var TOP_STACK = ["#layerbar", "#kbxPill", "#lnchBar", "#landBar"], placeFrame = 0, placeBound = false;
  function boxVisible(el) {
    if (!el || el.hidden) return null;
    var cs = getComputedStyle(el);
    if (cs.display === "none") return null;   // faded/hidden-for-a-moment boxes still keep their place
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }
  function placeControl() {
    placeFrame = 0;
    if (!ui || !ui.root || ui.root.hidden) return;
    var root = ui.root, host = root.offsetParent || document.getElementById("view-map");
    if (!host) return;
    root.style.top = "";
    var me = root.getBoundingClientRect(), hostTop = host.getBoundingClientRect().top, need = 0;
    if (!me.width) return;
    TOP_STACK.forEach(function (sel) {
      var r = boxVisible(document.querySelector(sel));
      if (!r || r.bottom <= hostTop) return;
      if (r.left < me.right - 2 && r.right > me.left + 2 && r.top < me.bottom) need = Math.max(need, r.bottom - hostTop + 8);
    });
    if (need > me.top - hostTop) root.style.top = Math.round(need) + "px";
  }
  function placeSoon() { schedulePlace(); setTimeout(schedulePlace, 260); setTimeout(schedulePlace, 900); }
  function schedulePlace() {
    if (!placeFrame) placeFrame = requestAnimationFrame(placeControl);
    if (placeBound) return;
    placeBound = true;
    window.addEventListener("resize", schedulePlace, { passive: true });
    var ro = typeof ResizeObserver === "function" ? new ResizeObserver(schedulePlace) : null;
    var mo = new MutationObserver(schedulePlace);
    function watch() {
      TOP_STACK.forEach(function (sel) {
        var el = document.querySelector(sel); if (!el || el.__kbPlaceWatched) return;
        el.__kbPlaceWatched = true;
        if (ro) ro.observe(el);
        mo.observe(el, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
      });
    }
    watch(); setTimeout(watch, 3000); setTimeout(watch, 9000);   // the event card is mounted late
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("transitionend", function (e) {
      var t = e.target;
      if (t && t.id && TOP_STACK.indexOf("#" + t.id) !== -1) schedulePlace();
      else if (t && t.id === "layerPanel") schedulePlace();
    }, true);
    if (map && map.on) map.on("moveend", function () { if (ui && ui.root && !ui.root.hidden) schedulePlace(); });
    var lp = document.getElementById("layerPanel");
    if (lp) mo.observe(lp, { attributes: true, attributeFilter: ["hidden"] });
  }
  function updateUI() {
    ensureUI();
    if (!ui || !map) return;
    var zoom = map.getZoom ? map.getZoom() : 0;
    var enoughZoom = zoom >= MIN_ZOOM;
    var show = enoughZoom || active;
    var wasHidden = ui.root.hidden;
    ui.root.hidden = !show;
    updateYearButtons();
    if (!show) return;
    if (wasHidden || !placeBound) placeSoon();

    var canUseProvider = configured();
    var online = isOnlineBasemap();
    var available = enoughZoom && canUseProvider && online;
    ui.title.textContent = copy("title");
    ui.normal.textContent = copy("normal");
    ui.satellite.textContent = copy("satellite");
    ui.normal.setAttribute("aria-pressed", String(!active));
    ui.satellite.setAttribute("aria-pressed", String(active));
    ui.normal.classList.toggle("active", !active);
    ui.satellite.classList.toggle("active", active);
    ui.satellite.disabled = !active && !available;
    // Keep the selected normal-map button visually selected, not disabled.
    ui.normal.disabled = false;
    ui.satellite.title = !enoughZoom ? copy("needZoom") : !canUseProvider ? copy("needKey") : !online ? copy("offline") : copy("satellite");

    if (!active && !ui.status.hidden && ui.status.classList.contains("is-error") && ui.status.textContent) {
      // Preserve a provider-failure message long enough for the user to read it.
      return;
    }
    if (active) {
      ui.status.textContent = copy("active");
      ui.status.hidden = false;
      ui.status.classList.remove("is-error", "is-note");
    } else if (!enoughZoom) {
      ui.status.textContent = copy("needZoom");
      ui.status.hidden = false;
      ui.status.classList.remove("is-error", "is-note");
    } else if (!canUseProvider) {
      ui.status.textContent = copy("needKey");
      ui.status.hidden = false;
      ui.status.classList.add("is-note");
      ui.status.classList.remove("is-error");
    } else if (!online) {
      ui.status.textContent = copy("offline");
      ui.status.hidden = false;
      ui.status.classList.add("is-note");
      ui.status.classList.remove("is-error");
    } else {
      ui.status.hidden = true;
      ui.status.classList.remove("is-error", "is-note");
    }
  }

  // Sentinel/CDSE path: our own proxy serves {base}/{year}/{z}/{x}/{y}.png,
  // so the year selection just changes which path segment is requested.
  // Esri path (kept only for rollback) still needs the ?token= query form.
  // ---- multi-route tile base (v3) ---------------------------------------------------------
  // From Iran the direct route to onrender.com / workers.dev is often throttled (tiles arrive
  // truncated or after 30 s+ without a VPN). config.tileProxyBases lists equivalent LIVE proxy bases.
  // The first one that returns a COMPLETE tile (valid PNG, ends with IEND) wins for the session.
  // If none does within 9 s, config.fallbackStaticBases (pre-built tile folders served as static files,
  // limited to a bounding box and max zoom) are tried; they are lower detail (the last zoom is
  // up-scaled) and only the "current" mosaic, so they are strictly a fallback.
  var chosenBase = "", chosenStatic = null, baseProbe = null, baseProbeTried = false;
  function tileBases() {
    var list = [];
    (Array.isArray(config.tileProxyBases) ? config.tileProxyBases : []).concat([config.tileProxyBase]).forEach(function (b) {
      b = String(b || "").replace(/\/+$/, "");
      if (/^https?:\/\//.test(b) && list.indexOf(b) < 0) list.push(b);
    });
    return list;
  }
  function staticFallbacks() {
    function abs(u) { try { return new URL(String(u || ""), typeof document !== "undefined" ? document.baseURI : undefined).href; } catch (e) { return ""; } }
    return (Array.isArray(config.fallbackStaticBases) ? config.fallbackStaticBases : []).filter(function (e) {
      return e && /^https?:\/\//.test(abs(e.url));
    }).map(function (e) {
      // relative urls (e.g. "assets/sat") resolve against the app page, so the same config works on every domain
      return { url: abs(e.url).replace(/\/+$/, ""), bounds: Array.isArray(e.bounds) && e.bounds.length === 4 ? e.bounds : null,
               maxZoom: Number(e.maxZoom) || 9 };
    });
  }
  function currentBase() {
    if (!chosenBase) {
      try {
        chosenBase = sessionStorage.getItem("keyban-sat-base") || "";
        if (chosenBase) chosenStatic = staticFallbacks().filter(function (e) { return e.url === chosenBase; })[0] || null;
      } catch (e) {}
    }
    var list = tileBases();
    if (chosenBase && (list.indexOf(chosenBase) >= 0 || chosenStatic)) return chosenBase;
    return list[0] || "";
  }
  function isCompletePng(buf) {
    var u = new Uint8Array(buf), n = u.length;
    if (n < 100 || u[0] !== 0x89 || u[1] !== 0x50 || u[2] !== 0x4E || u[3] !== 0x47) return false;
    // a complete PNG ends with the IEND chunk: 00 00 00 00 49 45 4E 44 AE 42 60 82
    var t = [0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82];
    for (var i = 0; i < 8; i++) if (u[n - 8 + i] !== t[i]) return false;
    return true;
  }
  function raceProbe(urls, timeoutMs) {
    // resolves with the index of the first url that returns a complete PNG, or -1
    return new Promise(function (resolve) {
      var done = false, pending = urls.length, ctls = [];
      if (!pending) return resolve(-1);
      function finish(i) {
        if (done) return; done = true; clearTimeout(timer);
        ctls.forEach(function (c) { try { c.abort(); } catch (e) {} });
        resolve(i);
      }
      var timer = setTimeout(function () { finish(-1); }, timeoutMs);
      urls.forEach(function (u, i) {
        var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
        if (ctl) ctls.push(ctl);
        fetch(u, { mode: "cors", cache: "default", signal: ctl ? ctl.signal : undefined })
          .then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(new Error("http " + r.status)); })
          .then(function (buf) { if (isCompletePng(buf)) finish(i); else throw new Error("incomplete"); })
          .catch(function () { if (--pending === 0) finish(-1); });
      });
    });
  }
  function probeTileBases() {
    var live = tileBases(), stat = staticFallbacks();
    if (live.length + stat.length < 2 || (chosenBase && (live.indexOf(chosenBase) >= 0 || chosenStatic))) return Promise.resolve(currentBase());
    if (baseProbe) return baseProbe;
    // Tehran-area zoom-7 tile (inside every supported range): small and always present.
    baseProbe = raceProbe(live.map(function (b) { return b + "/current/7/82/50.png"; }), 9000).then(function (i) {
      if (i >= 0) { chosenBase = live[i]; chosenStatic = null; return true; }
      return raceProbe(stat.map(function (e) { return e.url + "/current/7/82/50.png"; }), 6000).then(function (j) {
        if (j >= 0) { chosenBase = stat[j].url; chosenStatic = stat[j]; return true; }
        return false;
      });
    }).then(function (ok) {
      baseProbeTried = true; baseProbe = null;
      if (ok) { try { sessionStorage.setItem("keyban-sat-base", chosenBase); } catch (e) {} }
      return currentBase();
    });
    return baseProbe;
  }

  function tileUrl() {
    if (config.provider === "sentinel") {
      return currentBase() + "/" + (chosenStatic ? "current" : encodeURIComponent(currentYear)) + "/{z}/{x}/{y}.png";
    }
    return "https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" +
      "?token=" + encodeURIComponent((config.apiKey || "").trim());
  }

  function snapshotAndToneDownBaseStyle() {
    if (!map || !map.getStyle) return;
    var layers = (map.getStyle() || {}).layers || [];
    originalVisibility = Object.create(null);
    // Esri shipped its own place-name raster overlay (LABEL_LAYER_ID below),
    // so it hid the app's own vector labels to avoid doubling them up.
    // Sentinel/CDSE has no equivalent labels tile service, so for that
    // provider we keep the app's own (already localized fa/en/ar) vector
    // labels visible on top of the imagery instead of going label-less.
    var hidesOwnSymbols = config.provider !== "sentinel" && config.showLabels !== false;
    layers.forEach(function (layer) {
      if (!layer || !layer.id || isAppLayer(layer.id)) return;
      var type = layer.type;
      var hideBaseSymbol = type === "symbol" && hidesOwnSymbols;
      if (["background", "fill", "fill-extrusion", "raster", "hillshade"].indexOf(type) < 0 && !hideBaseSymbol) return;
      var visibility = "visible";
      try { visibility = map.getLayoutProperty(layer.id, "visibility") || "visible"; } catch (e) {}
      originalVisibility[layer.id] = visibility;
      try { map.setLayoutProperty(layer.id, "visibility", "none"); } catch (e) {}
    });
  }

  function firstLayerId(predicate) {
    var layers = (map.getStyle() || {}).layers || [];
    for (var i = 0; i < layers.length; i++) if (predicate(layers[i])) return layers[i].id;
    return undefined;
  }

  function addSatelliteLayers() {
    if (!map || !active || !configured() || !isOnlineBasemap()) return false;
    try {
      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID);
      if (map.getLayer(LABEL_LAYER_ID)) map.removeLayer(LABEL_LAYER_ID);
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID);
      if (map.getSource(LABEL_SOURCE_ID)) map.removeSource(LABEL_SOURCE_ID);

      snapshotAndToneDownBaseStyle();

      var sentinelSource = {
        type: "raster",
        tiles: [tileUrl()],
        tileSize: 256,
        // Below MIN_ZOOM the CDSE S2L2A collection itself rejects the
        // request (pixel size over its 1500 m/px cap) and returns a
        // rendered red-text error image instead of a normal HTTP error,
        // so it must never be requested, not just hidden visually.
        minzoom: Math.floor(MIN_ZOOM),
        maxzoom: chosenStatic ? Math.min(chosenStatic.maxZoom, Number(config.maxZoom) || 16) : (Number(config.maxZoom) || 16),
        attribution: config.imageryAttribution || "Copernicus Sentinel data"
      };
      if (chosenStatic && chosenStatic.bounds) sentinelSource.bounds = chosenStatic.bounds;
      map.addSource(SOURCE_ID, sentinelSource);
      var bottomLayer = firstLayerId(function (layer) { return layer.type !== "background"; });
      map.addLayer({
        id: LAYER_ID,
        type: "raster",
        source: SOURCE_ID,
        // Paint-level cutoff: hides the layer (falls back to the normal
        // basemap underneath) whenever the view zoom drops below
        // MIN_ZOOM, so the raster source above never has a reason to
        // fetch a below-floor tile in the first place.
        //
        // Deliberately NOT setting a layer-level maxzoom here (unlike the
        // old Esri path): the base map layers underneath are hidden while
        // satellite mode is active (see snapshotAndToneDownBaseStyle), so
        // if this raster layer also cut off visibility past the source's
        // maxzoom, zooming in past native Sentinel-2 resolution produced a
        // fully black screen (neither layer was rendering). The source's
        // own maxzoom (set below) still caps which tiles get fetched from
        // the proxy; MapLibre's standard behaviour beyond that is to
        // overzoom -- reuse and upscale the last real tile -- which is
        // blurrier but always shows *something*, matching how every other
        // slippy-map provider (Google, Bing, etc.) handles this.
        minzoom: MIN_ZOOM,
        paint: { "raster-opacity": 1, "raster-fade-duration": 0 }
      }, bottomLayer);

      // Esri-only: a separate place-name raster overlay. Sentinel/CDSE has
      // no equivalent bundled service, so this path only ever runs for the
      // legacy Esri provider (see snapshotAndToneDownBaseStyle for how
      // Sentinel keeps the app's own vector labels visible instead).
      if (config.provider !== "sentinel" && config.showLabels !== false) {
        map.addSource(LABEL_SOURCE_ID, {
          type: "raster",
          tiles: ["https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/labels/static/tile/{z}/{y}/{x}" +
            "?token=" + encodeURIComponent((config.apiKey || "").trim())],
          tileSize: 512,
          minzoom: 0,
          maxzoom: Number(config.maxZoom) || 20,
          attribution: config.labelsAttribution || "Powered by Esri; Sources: Esri and its data providers"
        });
        var firstSymbol = firstLayerId(function (layer) { return layer.type === "symbol"; });
        map.addLayer({
          id: LABEL_LAYER_ID,
          type: "raster",
          source: LABEL_SOURCE_ID,
          minzoom: 0,
          maxzoom: Number(config.maxZoom) || 20,
          paint: { "raster-opacity": 1, "raster-fade-duration": 0 }
        }, firstSymbol);
      }
      tileErrors = 0;
      return true;
    } catch (error) {
      console.warn("[RASPEHR K4] satellite layer installation failed:", error && error.message || error);
      restoreNormalLayers();
      return false;
    }
  }

  function restoreNormalLayers() {
    if (!map) return;
    try { if (map.getLayer(LABEL_LAYER_ID)) map.removeLayer(LABEL_LAYER_ID); } catch (e) {}
    try { if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID); } catch (e) {}
    try { if (map.getSource(LABEL_SOURCE_ID)) map.removeSource(LABEL_SOURCE_ID); } catch (e) {}
    try { if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID); } catch (e) {}
    if (originalVisibility) {
      Object.keys(originalVisibility).forEach(function (id) {
        try { if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", originalVisibility[id]); } catch (e) {}
      });
    }
    originalVisibility = null;
    try { map.triggerRepaint(); } catch (e) {}
  }

  function enableSatellite() {
    if (!map || !configured() || map.getZoom() < MIN_ZOOM || !isOnlineBasemap()) {
      updateUI();
      return false;
    }
    if (active) return true;
    if ((tileBases().length + staticFallbacks().length) > 1 && !chosenBase && !baseProbeTried) {
      // Pick the fastest reachable route first (<= 9 s), then install the layers.
      if (!baseProbe) { setStatus(copy("loading"), false); probeTileBases().then(function () { if (!active) enableSatellite(); }); }
      return true;
    }
    wakeTileProxy();
    active = true;
    tileErrors = 0;
    satelliteRetries = 0;
    if (!addSatelliteLayers()) {
      active = false;
      setStatus(copy("failed"), true);
      updateUI();
      return false;
    }
    setStatus(copy("loading"), false);
    updateUI();
    return true;
  }

  function disableSatellite(silent) {
    if (!active) { if (!silent) setStatus("", false); updateUI(); return true; }
    active = false;
    restoreNormalLayers();
    if (!silent) setStatus("", false);
    updateUI();
    return true;
  }

  // The tile proxy is a free-tier service that sleeps when idle; its first requests fail while it
  // wakes up (often 30-60 s). Wake it early, and survive that window with a few delayed re-installs
  // of the layer instead of giving up after five failed tiles.
  var proxyWakeSent = 0, satelliteRetries = 0, satelliteRetryTimer = 0;
  function wakeTileProxy() {
    try {
      if (Date.now() - proxyWakeSent < 120000 || !configured()) return;
      proxyWakeSent = Date.now();
      var base = String(currentBase() || config.tileProxyBase || "").replace(/\/api\/satellite\/?$/, "");
      fetch(base + "/healthz", { mode: "no-cors", cache: "no-store", priority: "low" }).catch(function () {});
    } catch (e) {}
  }
  function handleMapError(event) {
    if (!active || !event) return;
    var sourceId = event.sourceId || (event.source && event.source.id) || "";
    if (sourceId !== SOURCE_ID && sourceId !== LABEL_SOURCE_ID) return;
    tileErrors++;
    if (tileErrors >= 8) {
      if (satelliteRetries < 3 && !satelliteRetryTimer) {
        var delay = [4000, 10000, 20000][satelliteRetries++];
        wakeTileProxy();
        satelliteRetryTimer = setTimeout(function () {
          satelliteRetryTimer = 0;
          if (!active || !map) return;
          tileErrors = 0;
          try { restoreNormalLayers(); } catch (e) {}
          if (!addSatelliteLayers()) { active = false; setStatus(copy("failed"), true); updateUI(); }
        }, delay);
        return;
      }
      if (satelliteRetryTimer) return;
      active = false;
      restoreNormalLayers();
      setStatus(copy("failed"), true);
      updateUI();
    }
  }

  function handleStyleLoad() {
    styleGeneration++;
    if (active) {
      // setStyle() clears custom sources/layers. Rebuild against the newly loaded style.
      originalVisibility = null;
      if (!isOnlineBasemap() || !configured()) {
        active = false;
        restoreNormalLayers();
        setStatus(copy("offline"), true);
      } else if (!addSatelliteLayers()) {
        active = false;
        restoreNormalLayers();
        setStatus(copy("failed"), true);
      }
    }
    updateUI();
  }

  function init() {
    ensureUI();
    if (!map || !ui) return false;
    map.on("load", updateUI);
    // v51: per-frame zoom only needs to know when the switch crosses its zoom threshold;
    // the full refresh (texts, titles, buttons) runs on zoomend.
    var lastZoomGate = null;
    map.on("zoom", function () {
      var gate = (map.getZoom() >= MIN_ZOOM) || active;
      if (gate !== lastZoomGate) { lastZoomGate = gate; updateUI(); }
    });
    map.on("zoomend", updateUI);
    map.on("style.load", handleStyleLoad);
    map.on("error", handleMapError);
    // Wake the proxy as soon as the visitor shows interest in the satellite control.
    try { ui.root && ui.root.addEventListener("pointerenter", wakeTileProxy, { passive: true }); } catch (e) {}
    // No automatic wake-up at page load: it competed with the basemap tiles on slow routes. Wake only on interest/enable.
    map.on("sourcedata", function (event) {
      if (event && (event.sourceId === SOURCE_ID || event.sourceId === LABEL_SOURCE_ID) && (event.isSourceLoaded || event.tile)) { tileErrors = 0; if (event.tile) satelliteRetries = 0; }
    });
    updateUI();
    return true;
  }

  window.RASPEHR_SATELLITE_MAP = {
    enable: enableSatellite,
    disable: disableSatellite,
    setYear: setYear,
    state: function () {
      return { active: active, configured: configured(), provider: config.provider || "esri", minZoom: MIN_ZOOM,
        year: currentYear, years: YEARS.map(function (y) { return y.key; }),
        zoom: map && map.getZoom ? map.getZoom() : null, online: isOnlineBasemap(), tileErrors: tileErrors, styleGeneration: styleGeneration };
    }
  };

  if (!init()) {
    var attempts = 0;
    var retry = setInterval(function () {
      attempts++;
      if (init() || attempts >= 30) clearInterval(retry);
    }, 250);
  }
})();
