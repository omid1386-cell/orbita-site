/*
 * RASPEHR satellite imagery configuration.
 *
 * The ArcGIS API key is a PUBLIC browser key, not a private server secret.
 * Before production use, create a key with the ArcGIS Location Platform
 * basemap privilege and restrict it by HTTP referrer to the RASPEHR domains.
 * Do not place an unrestricted key here.
 */
/*
 * Esri/Maxar imagery is blocked for requests originating from Iran under
 * Esri's own export-compliance terms (ArcGIS Location Platform Agreement,
 * section 11.4) -- this is enforced by Esri based on the end user's IP
 * address and cannot be fixed by API-key/referrer configuration. Switched
 * to Copernicus Data Space Ecosystem (Sentinel-2), an EU/ESA public service
 * with no equivalent country restriction, served through our own tile
 * proxy (see /satellite_proxy) so the OAuth client secret never reaches
 * the browser and tiles get cached server-side.
 */
window.RASPEHR_SATELLITE_CONFIG = Object.assign({
  enabled: true,
  provider: "sentinel",
  // Base URL of the small proxy service that holds the CDSE OAuth
  // credentials and serves tiles at {tileProxyBase}/{layer}/{z}/{x}/{y}.png
  tileProxyBase: "https://orbita-satellite-proxy.onrender.com/api/satellite",
  // Optional extra routes to the same tiles (first one that answers a test tile within 9 s wins; the
  // choice is remembered per session). Example once the alternatives are deployed:
  //   "https://tiles.YOUR-DOMAIN.com/api/satellite"               (Cloudflare Worker on a custom domain)
  //   "https://www.new.espash.ir/satproxy/api/satellite"          (PHP proxy on the espash.ir host)
  tileProxyBases: ["https://keyban-sat.omid1386oms.workers.dev/api/satellite"],
  // Pre-built static tile folders (made with prefetch_sat_tiles_v1.py). Used ONLY when no live base above
  // returns a complete tile within 9 s. Lower detail (last zoom is up-scaled), "current" mosaic, region only.
  // Relative urls resolve against the app page; add absolute urls (e.g. GitHub Pages) as extra routes.
  //   { url: "assets/sat", bounds: [43.5, 24.5, 63.5, 40.0], maxZoom: 9 }
  fallbackStaticBases: [{ url: "assets/sat", bounds: [43.5, 24.5, 63.5, 40.0], maxZoom: 9 }],
  // Sentinel-2 is ~10m/px, so native data runs out of real detail well
  // before Esri's sub-meter imagery would. Zooming further just upscales
  // blur, so the practical ceiling is lower than the old maxZoom: 20.
  //
  // Lower bound verified against the live proxy: CDSE's S2L2A collection
  // enforces a hard max pixel-size of 1500 m/px. Tile zoom 5 (~2979 m/px)
  // and zoom 6 (~2020 m/px) both exceed that and come back as a rendered
  // red-text error image (HTTP 200, so it looks like a normal tile and
  // would otherwise silently show garbage to users instead of imagery).
  // Zoom 7 (~1050 m/px) is the first level confirmed to return real
  // imagery, so minZoom is set to keep the lowest requested tile at 7.
  minZoom: 6.9,
  maxZoom: 16,
  showLabels: true,
  // Which year layers to offer, in display order. "current" is a rolling
  // least-cloud-cover mosaic of the last ~60 days; the others are fixed
  // full-calendar-year mosaics. The proxy must define a matching TIME
  // range for each key (see satellite_proxy/server.js LAYER_TIME_RANGES).
  years: [
    { key: "current", label: { fa: "اخیر", en: "Recent", ar: "الأحدث" } },
    { key: "2025", label: { fa: "۲۰۲۵", en: "2025", ar: "2025" } },
    { key: "2024", label: { fa: "۲۰۲۴", en: "2024", ar: "2024" } }
  ],
  defaultYear: "current",
  imageryAttribution: "Contains modified Copernicus Sentinel data, processed by Sentinel Hub / Copernicus Data Space Ecosystem"
}, window.RASPEHR_SATELLITE_CONFIG || {});
