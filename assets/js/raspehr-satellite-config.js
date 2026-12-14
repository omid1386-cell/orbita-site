/*
 * RASPEHR satellite imagery configuration.
 *
 * The ArcGIS API key is a PUBLIC browser key, not a private server secret.
 * Before production use, create a key with the ArcGIS Location Platform
 * basemap privilege and restrict it by HTTP referrer to the RASPEHR domains.
 * Do not place an unrestricted key here.
 */
window.RASPEHR_SATELLITE_CONFIG = Object.assign({
  enabled: true,
  provider: "esri",
  apiKey: "AAPTaCW4hxeNLiPTwU7-xBaR2_Q..EnYu2RiSCRewMMqIVaw8ukkP0dz8o3-VVieZ2Oeizuw6Bu4KS4UiUapDaxBJ763iMbcUKDpLywL04T_JpysZunXa8XLsovto58VzG-VVpxyihaCtd1NWqoNORnXu2hSYv34co4e4LFEI27lbrSrc51suIWY7-VOXkHbxqSbGi40wNH_mAh-3Y-Hi32kMo1Y112uSKyS7nv_4P5gj-i6bFYT1M5RKy8UQFq6lmEwo4JhaZ5_j9f0cuZm7AU6HAT1_WJ1eFVCu", // Add a referrer-restricted ArcGIS Location Platform API key.
  minZoom: 5.5,
  maxZoom: 20,
  showLabels: true,
  imageryAttribution: "Esri, Maxar, Earthstar Geographics, and the GIS User Community",
  labelsAttribution: "Powered by <a href='https://www.esri.com/en-us/home' target='_blank' rel='noopener'>Esri</a> | Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors, and the GIS User Community"
}, window.RASPEHR_SATELLITE_CONFIG || {});
