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
  var statusTimer = 0;
  var styleGeneration = 0;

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
    return config.enabled !== false && config.provider === "esri" &&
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
    var observer = new MutationObserver(function () { updateUI(); });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir", "data-theme"] });
    var sidebar = document.getElementById("sidebar");
    if (sidebar) {
      var sideObserver = new MutationObserver(function () { root.classList.toggle("is-sidebar-open", sidebar.classList.contains("open")); });
      sideObserver.observe(sidebar, { attributes: true, attributeFilter: ["class"] });
    }
  }

  function updateUI() {
    ensureUI();
    if (!ui || !map) return;
    var zoom = map.getZoom ? map.getZoom() : 0;
    var enoughZoom = zoom >= MIN_ZOOM;
    var show = enoughZoom || active;
    ui.root.hidden = !show;
    if (!show) return;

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

  function tileUrl(path) {
    return path + "?token=" + encodeURIComponent(config.apiKey.trim());
  }

  function snapshotAndToneDownBaseStyle() {
    if (!map || !map.getStyle) return;
    var layers = (map.getStyle() || {}).layers || [];
    originalVisibility = Object.create(null);
    layers.forEach(function (layer) {
      if (!layer || !layer.id || isAppLayer(layer.id)) return;
      var type = layer.type;
      var hideBaseSymbol = type === "symbol" && config.showLabels !== false;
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

      map.addSource(SOURCE_ID, {
        type: "raster",
        tiles: [tileUrl("https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}")],
        tileSize: 256,
        minzoom: 0,
        maxzoom: Number(config.maxZoom) || 20,
        attribution: "Powered by Esri | Sources: " + (config.imageryAttribution || "Esri and its imagery providers")
      });
      var bottomLayer = firstLayerId(function (layer) { return layer.type !== "background"; });
      map.addLayer({
        id: LAYER_ID,
        type: "raster",
        source: SOURCE_ID,
        minzoom: 0,
        maxzoom: Number(config.maxZoom) || 20,
        paint: { "raster-opacity": 1, "raster-fade-duration": 0 }
      }, bottomLayer);

      if (config.showLabels !== false) {
        map.addSource(LABEL_SOURCE_ID, {
          type: "raster",
          tiles: [tileUrl("https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/labels/static/tile/{z}/{y}/{x}")],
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
    active = true;
    tileErrors = 0;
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

  function handleMapError(event) {
    if (!active || !event) return;
    var sourceId = event.sourceId || (event.source && event.source.id) || "";
    if (sourceId !== SOURCE_ID && sourceId !== LABEL_SOURCE_ID) return;
    tileErrors++;
    if (tileErrors >= 5) {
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
    map.on("zoom", updateUI);
    map.on("zoomend", updateUI);
    map.on("style.load", handleStyleLoad);
    map.on("error", handleMapError);
    map.on("sourcedata", function (event) {
      if (event && (event.sourceId === SOURCE_ID || event.sourceId === LABEL_SOURCE_ID) && event.isSourceLoaded) tileErrors = 0;
    });
    updateUI();
    return true;
  }

  window.RASPEHR_SATELLITE_MAP = {
    enable: enableSatellite,
    disable: disableSatellite,
    state: function () {
      return { active: active, configured: configured(), provider: config.provider || "esri", minZoom: MIN_ZOOM,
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
