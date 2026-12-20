/*
 * RASPEHR satellite-imagery proxy.
 *
 * Purpose: hide the Copernicus Data Space Ecosystem (CDSE) / Sentinel Hub
 * OAuth client secret (must never reach the browser), and cache rendered
 * tiles so repeated visits do not re-spend processing-unit quota.
 *
 * Deploy this as its own small Render service (same pattern as your
 * existing orbita-report-api.onrender.com), or as an extra route on that
 * same service if you prefer one fewer deployment to manage.
 *
 * Required environment variables (set these in Render's dashboard, never
 * commit them to the repo):
 *   CDSE_CLIENT_ID       - OAuth client id from the Sentinel Hub dashboard
 *   CDSE_CLIENT_SECRET   - OAuth client secret (shown ONCE at creation time)
 *   CDSE_INSTANCE_ID     - "Configuration instance" id (Configuration Utility)
 *   PORT                 - optional, Render sets this automatically
 */

const express = require("express");
const NodeCache = require("node-cache");

const app = express();

// CORS: the browser loads these tiles from a different origin than the
// page itself (e.g. page on orbita-site.onrender.com / espash.ir, tiles
// from orbita-satellite-proxy.onrender.com). MapLibre GL draws raster
// tiles into a WebGL texture, which requires the response to carry an
// Access-Control-Allow-Origin header -- without it the browser silently
// blocks the image and MapLibre reports a source "error" event, which is
// exactly the "دریافت تصاویر ماهواره‌ای ناموفق بود" failure users saw.
// These are public, non-personalized map tiles (no cookies/credentials
// involved), so allowing any origin is safe here.
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const CLIENT_ID = process.env.CDSE_CLIENT_ID;
const CLIENT_SECRET = process.env.CDSE_CLIENT_SECRET;
const INSTANCE_ID = process.env.CDSE_INSTANCE_ID;

if (!CLIENT_ID || !CLIENT_SECRET || !INSTANCE_ID) {
  console.warn(
    "[satellite-proxy] Missing CDSE_CLIENT_ID / CDSE_CLIENT_SECRET / CDSE_INSTANCE_ID. " +
    "Tile requests will fail until these are set as environment variables."
  );
}

const TOKEN_URL = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token";
const WMTS_BASE = (id) => `https://sh.dataspace.copernicus.eu/ogc/wmts/${id}`;

// One shared token for the whole process; refreshed a minute before expiry.
let tokenState = { token: null, expiresAt: 0 };

// Tile bytes cache. A full-year mosaic barely changes day to day, so a long
// TTL is safe and is what actually keeps you inside the free monthly quota.
// NodeCache keeps this in memory; swap for Redis if you run multiple
// instances/replicas and want the cache to be shared between them.
const tileCache = new NodeCache({
  stdTTL: 60 * 60 * 24 * 14, // 14 days for year mosaics
  checkperiod: 3600,
  maxKeys: 200000
});

// "current" intentionally has no TIME filter beyond a rolling recent window,
// so it behaves like a normal "latest cloud-free" satellite basemap.
// 2024 / 2025 are fixed full-calendar-year windows.
const LAYER_TIME_RANGES = {
  current: null,
  "2025": "2025-01-01T00:00:00Z/2025-12-31T23:59:59Z",
  "2024": "2024-01-01T00:00:00Z/2024-12-31T23:59:59Z"
};

// Cache TTL for the "current" layer is shorter, since it should visibly
// refresh as new cloud-free scenes come in.
const CURRENT_LAYER_TTL = 60 * 60 * 24; // 1 day

async function getToken() {
  if (tokenState.token && Date.now() < tokenState.expiresAt) return tokenState.token;
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body
  });
  if (!res.ok) throw new Error("CDSE token request failed: " + res.status);
  const data = await res.json();
  tokenState.token = data.access_token;
  tokenState.expiresAt = Date.now() + Math.max(30, (data.expires_in || 3600) - 60) * 1000;
  return tokenState.token;
}

function buildTileUrl({ layer, z, x, y }) {
  const timeRange = LAYER_TIME_RANGES[layer];
  const params = new URLSearchParams({
    SERVICE: "WMTS",
    REQUEST: "GetTile",
    VERSION: "1.0.0",
    LAYER: "TRUE_COLOR", // matches "Natural color (true color)" layer Id in the Configuration Utility
    FORMAT: "image/png",
    TILEMATRIXSET: "PopularWebMercator256",
    TILEMATRIX: String(z),
    TILEROW: String(y),
    TILECOL: String(x),
    MAXCC: "20", // ignore scenes with more than 20% cloud cover when compositing
    PRIORITY: timeRange ? "leastCC" : "mostRecent"
  });
  if (timeRange) params.set("TIME", timeRange);
  return `${WMTS_BASE(INSTANCE_ID)}?${params.toString()}`;
}

app.get("/api/satellite/:layer/:z/:x/:y.png", async (req, res) => {
  const { layer, z, x, y } = req.params;
  if (!(layer in LAYER_TIME_RANGES)) {
    return res.status(404).json({ error: "unknown layer, expected one of: " + Object.keys(LAYER_TIME_RANGES).join(", ") });
  }

  const cacheKey = `${layer}/${z}/${x}/${y}`;
  const cached = tileCache.get(cacheKey);
  if (cached) {
    res.set("Content-Type", "image/png");
    res.set("Cache-Control", "public, max-age=86400");
    res.set("X-Tile-Cache", "hit");
    return res.send(cached);
  }

  try {
    const token = await getToken();
    const url = buildTileUrl({ layer, z, x, y });
    const tileRes = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!tileRes.ok) {
      const text = await tileRes.text().catch(() => "");
      // Pull out the actual <ows:ExceptionText>...</ows:ExceptionText> if present,
      // since the fixed XML boilerplate around it is ~250 chars on its own and was
      // previously pushing the useful part out of a short slice().
      var reasonMatch = /<ows:ExceptionText>([\s\S]*?)<\/ows:ExceptionText>/i.exec(text);
      var reason = reasonMatch ? reasonMatch[1].trim() : text.slice(0, 500);
      console.warn("[satellite-proxy] upstream error", tileRes.status, "url:", url, "reason:", reason);
      return res.status(502).json({ error: "upstream tile request failed", status: tileRes.status, reason: reason, requestedUrl: url });
    }
    const buf = Buffer.from(await tileRes.arrayBuffer());
    tileCache.set(cacheKey, buf, layer === "current" ? CURRENT_LAYER_TTL : undefined);
    res.set("Content-Type", "image/png");
    res.set("Cache-Control", "public, max-age=86400");
    res.set("X-Tile-Cache", "miss");
    res.send(buf);
  } catch (err) {
    console.error("[satellite-proxy] error", err);
    res.status(500).json({ error: "internal error" });
  }
});

app.get("/healthz", (req, res) => {
  res.json({
    ok: true,
    configured: Boolean(CLIENT_ID && CLIENT_SECRET && INSTANCE_ID),
    cacheKeys: tileCache.keys().length
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`[satellite-proxy] listening on ${port}`));
