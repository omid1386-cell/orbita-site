/* RASPEHR S4 2026-12-14 — historical World Imagery release selection.
 * Public imagery use is subject to Esri and image-provider rights. Keep original
 * service attributions visible; do not mirror/cache/export historical tiles.
 * Users should confirm public-website entitlement before release. */
window.RASPEHR_WAYBACK_STAGE5_CONFIG = Object.freeze({
  enabled: true,
  minZoom: 5.5,
  catalogUrl: 'https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json',
  officialAppUrl: 'https://livingatlas.arcgis.com/wayback/',
  archivalAttribution: '© Esri, World Imagery Wayback and imagery providers',
  maxTileErrors: 5
});
