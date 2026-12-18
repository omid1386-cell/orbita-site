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
  apiKey: "AAPTaXRXDth3R7OjSLSnWQHAcGw..6Myv1DsL2zdkmXBNml2ZqBoarzc82mWpRhdezhUjLR4cllKQmMhY8qmL8iFk4W9OW55UpLju4tvjZovNbUsfBZ6JnOY_1UcYumpvqrNLCKElnWU9f22Ihbd9uYETsKMMmbwoI7d6WHwoP8Vfm6LEj0ZvkU-eLsxgioDCs1EP1POYiDPj8W4VITKwRXT2mDCgqUeSdSH9cZ27DscqNIZ42sx6GyT_mqyVnwx-DsTrKf6ll-PHS8Md0j4dGJ2TAT1_WJ1eFVCu", // Add a referrer-restricted ArcGIS Location Platform API key.
  minZoom: 5.5,
  maxZoom: 20,
  showLabels: true,
  imageryAttribution: "Esri, Maxar, Earthstar Geographics, and the GIS User Community",
  labelsAttribution: "Powered by <a href='https://www.esri.com/en-us/home' target='_blank' rel='noopener'>Esri</a> | Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors, and the GIS User Community"
}, window.RASPEHR_SATELLITE_CONFIG || {});
