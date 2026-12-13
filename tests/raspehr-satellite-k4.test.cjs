const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const moduleJs = fs.readFileSync(path.join(root, 'assets/js/raspehr-satellite-map-v268.js'), 'utf8');
const configJs = fs.readFileSync(path.join(root, 'assets/js/raspehr-satellite-config.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/raspehr-satellite-map-v268.css'), 'utf8');

test('K4 scripts are loaded only in the main 2D bundle, not the embedded dossier bundle', () => {
  const start = index.indexOf('var scripts = embedded ? [');
  const split = index.indexOf('] : [', start);
  const end = index.indexOf('];', split);
  assert.ok(start >= 0 && split > start && end > split);
  const embedded = index.slice(start, split);
  const main = index.slice(split, end);
  assert.doesNotMatch(embedded, /raspehr-satellite-(config|map-v268)/);
  assert.match(main, /raspehr-satellite-config\.js/);
  assert.match(main, /raspehr-satellite-map-v268\.js/);
  const appAt = main.indexOf("assets/js/app.js");
  const configAt = main.indexOf("assets/js/raspehr-satellite-config.js");
  const moduleAt = main.indexOf("assets/js/raspehr-satellite-map-v268.js");
  const dossierAt = main.indexOf("assets/js/raspehr-dossier-analysis-v267.js");
  assert.ok(appAt < configAt && configAt < moduleAt && moduleAt < dossierAt);
});

test('K4 control is present exactly once and styles are limited to main app styles', () => {
  assert.equal((index.match(/id="raspehrSatelliteControl"/g) || []).length, 1);
  const start = index.indexOf('var styles = embedded ? [');
  const split = index.indexOf('] : [', start);
  const end = index.indexOf('];', split);
  const embedded = index.slice(start, split);
  const main = index.slice(split, end);
  assert.doesNotMatch(embedded, /raspehr-satellite-map-v268\.css/);
  assert.match(main, /raspehr-satellite-map-v268\.css/);
  assert.match(css, /\.raspehr-satellite-switch/);
});

test('Esri configuration ships without a key and only uses the selected Esri provider', () => {
  assert.match(configJs, /provider:\s*"esri"/);
  assert.match(configJs, /apiKey:\s*""/);
  assert.match(moduleJs, /premium:user|ibasemaps-api\.arcgis\.com/);
  assert.match(moduleJs, /static-map-tiles-api\.arcgis\.com/);
  assert.match(moduleJs, /MIN_ZOOM/);
  assert.match(moduleJs, /tileErrors >= 5/);
});

test('normal map is default and satellite is opt-in; 14 layer/app overlays are not deleted', () => {
  assert.match(moduleJs, /var active = false/);
  assert.match(moduleJs, /ui\.satellite\.addEventListener\("click", function \(\) \{ enableSatellite\(\); \}\)/);
  assert.match(moduleJs, /originalVisibility/);
  assert.match(moduleJs, /orbita-/);
  assert.match(moduleJs, /restoreNormalLayers/);
});


test('K5 online/offline basemap state is explicit and offline overlays do not unlock satellite', () => {
  const appJs = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
  assert.match(appJs, /window\.RASPEHR_BASEMAP_STATE = \{ mode: "", transitioning: true \}/);
  assert.match(appJs, /window\.RASPEHR_BASEMAP_STATE = \{ mode: activeMapStyleMode, transitioning: false \}/);
  assert.match(moduleJs, /state\.mode === "online" && state\.transitioning !== true/);
  assert.match(moduleJs, /source\.type !== "raster" && source\.type !== "vector"/);
});
