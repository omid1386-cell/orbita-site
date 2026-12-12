'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'assets/js/upcoming-landing-browser.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/raspehr-landing-display-v25.css'), 'utf8');
const launchCss = fs.readFileSync(path.join(root, 'assets/css/launch-mission-ui.css'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/upcoming_global_landings.json'), 'utf8'));

assert.match(html, /raspehr-landing-display-v25\.css\?v=20261128-landing-display-v25/,
  'V25 landing stylesheet must be linked with a cache-busting version');
assert.match(html, /upcoming-landing-browser\.js\?v=[0-9a-z-]+/,
  'landing renderer must have a nonempty cache-busting revision');
assert.match(html, /ORBITA_UPCOMING_LANDINGS_V\s*=\s*"20261128-landing-display-v25"/,
  'landing snapshot request version must be bumped');

assert.match(css, /#globalLandingDialog\s+\.global-launch-results\s*>\s*\.global-launch-card\s*\{[^}]*flex\s*:\s*0\s+0\s+auto/s,
  'landing cards must retain intrinsic height and not shrink');
assert.match(css, /@media\s*\(min-width:\s*761px\)\s*and\s*\(max-height:\s*650px\)/,
  'short laptop viewport needs a dedicated layout');
assert.match(css, /#globalLandingDialog\.global-launch-dialog\s*\{[^}]*height:\s*calc\(100dvh\s*-\s*12px\)/s,
  'short laptop dialog must use available viewport height');
assert.match(css, /#globalLandingDialog\s+\.global-launch-results\s*\{[^}]*overflow-y:\s*auto/s,
  'landing feed must remain scrollable');
assert.match(css, /\.global-landing-card-details\s*>\s*summary/,
  'landing details must have an explicit accessible disclosure control');
assert.match(js, /<details class="global-landing-card-details">/,
  'renderer must generate expandable details');
assert.match(js, /event\.description/,
  'expandable details must expose the source description when available');
assert.match(js, /event\.source/,
  'expandable details must expose the source provenance when available');
for (const key of ['details','description','recordSource','datePrecision']) {
  assert.match(js, new RegExp(key + ':\\s*\"'), `translation ${key} is required`);
}

assert.match(launchCss, /#globalLaunchDialog\s+\.global-launch-results\s*>\s*\.global-launch-card\s*\{\s*flex:0\s+0\s+auto/s,
  'existing V23 launch-card fix must remain intact');
assert.equal(data.count, data.landings.length, 'landing snapshot count must match records');
assert.ok(data.landings.length > 0, 'landing snapshot must contain records for QA');
assert.equal(new Set(data.landings.map(x => x.event_id)).size, data.landings.length,
  'landing event identifiers must remain unique');
assert.ok(data.landings.every(x => x.mission_name || x.operator_name || x.vehicle_name),
  'each landing record must have a displayable identifying field');

console.log(`PASS V25 landing display: ${data.landings.length} source records, non-shrinking cards, expandable details, responsive short-laptop layout, cache busting, V23 launch fix preserved.`);
