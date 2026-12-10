/* RASPEHR P0/P1 v1.0.0 - standalone static regression guard.
 * node raspehr-3d/tests/atlas_controls_p0p1.test.cjs
 * Browser geometry/visual QA is reported separately.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/atlas-controls-20261210.css'), 'utf8');
const previous = 'atlas-discovery-v24.css';
const newest = 'atlas-controls-20261210.css';
assert(html.indexOf(previous) >= 0, 'V24 stylesheet missing');
assert(html.indexOf(newest) > html.indexOf(previous), 'Final control stylesheet must load last');
assert.equal((html.match(/atlas-controls-20261210\.css/g) || []).length, 1, 'Duplicate control stylesheet');
for (const id of [
 'mobileMainSheet','mobileSheetHeader','mobileMapShortcuts',
 'mobileMapPlace','zoomIn','zoomOut','resetBtn','stage5BackToMap',
 'atlasPanelOpen','globeMount','selectedLocationCard','dossierOverlay'
]) assert.equal((html.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, 'Lost/duplicate id: ' + id);
for (const id of ['resetBtn','stage5BackToMap','mobileMapPlace']) {
  const el = html.match(new RegExp('<button[^>]*id="' + id + '"[^>]*>[\\s\\S]*?<\\/button>'));
  assert(el && el[0].includes('<svg') && (el[0].includes('aria-label') || el[0].includes('<span>مکان</span>')), 'Accessible native button missing: ' + id);
}
for (const marker of ['@media(max-width:700px)', '@media(max-width:360px)', 'max-height:520px', 'data-mobile-snap="half"', 'prefers-reduced-motion', 'min-height:44px']) {
 assert(css.includes(marker), 'Missing mobile/accessibility constraint: ' + marker);
}
assert(!css.includes('@import'), 'No external CSS dependencies allowed');
assert(!css.includes('http://') && !css.includes('https://'), 'No external resources allowed');
console.log('PASS: 12 IDs preserved, ordered override, SVG labels, responsive and offline CSS');
