/* RASPEHR S5: Historical Imagery Wayback feature gate.
   Keep disabled on public deployments until Esri licensing/entitlement and live tile QA are verified.
   No API tokens or secrets belong here. */
window.RASPEHR_WAYBACK_STAGE5_CONFIG = Object.freeze({
  enabled: false,
  minZoom: 5.5,
  catalogUrl: 'https://s3-us-west-2.amazonaws.com/config.maptiles.arcgis.com/waybackconfig.json',
  officialAppUrl: 'https://livingatlas.arcgis.com/wayback/'
});
