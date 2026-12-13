'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const bytes = rel => fs.readFileSync(path.join(root, rel));
const data = rel => JSON.parse(bytes(rel));
const hash = rel => crypto.createHash('sha256').update(bytes(rel)).digest('hex');

test('K5 derived comparison, search and relation indexes match their canonical inputs', () => {
  const products = data('data/industrial_search_products_v1.json');
  const relations = data('data/industrial_search_relationships_v1.json');
  const index = data('data/industrial_search_v1.json');
  assert.equal(index.records.length, 463);
  assert.equal(products.source_sha256, hash('data/industrial_search_v1.json'));
  assert.equal(relations.search_index_sha256, hash('data/industrial_search_v1.json'));
  assert.equal(relations.source_sha256, hash('data/verified_relations.json'));
  for (const rel of ['data/comparison_facets_v250.json', 'data/comparison_extended_v251.json']) {
    const d = data(rel);
    assert.equal(d.canonical_index_sha256, hash('data/industrial_search_v1.json'), rel);
    assert.equal(Object.keys(d.by_record).length, 463, rel);
    for (const [input, digest] of Object.entries(d.source_sha256)) assert.equal(digest, hash(input), `${rel}: ${input}`);
  }
});

test('K5 local media paths exist and user launch-site image coverage is retained', () => {
  const bank = data('data/media/raspehr-unified-images-by-profile-v3.json');
  const sites = data('data/sites.json');
  assert.equal(sites.length, 79);
  const images = bank.images_by_profile_key;
  const withImages = sites.filter(site => (images[`launch_site:launch_site:${site.id}`] || []).length > 0);
  assert.equal(withImages.length, 69);
  for (const rows of Object.values(images)) for (const item of rows) {
    if (typeof item.src === 'string' && item.src.startsWith('assets/')) {
      assert.ok(fs.existsSync(path.join(root, item.src)), item.src);
    }
  }
});

test('K5 namespace gating distinguishes offline style from online marker overlays', () => {
  const app = bytes('assets/js/app.js').toString('utf8');
  const satellite = bytes('assets/js/raspehr-satellite-map-v268.js').toString('utf8');
  assert.match(app, /window\.RASPEHR_BASEMAP_STATE = \{ mode: activeMapStyleMode, transitioning: false \}/);
  assert.match(satellite, /state\.mode === "online" && state\.transitioning !== true/);
  assert.match(satellite, /if \(source\.type !== "raster" && source\.type !== "vector"/);
});

test('K5 analysis tab and comparison scripts remain wired with satellite option only in 2D main bundle', () => {
  const index = bytes('index.html').toString('utf8');
  const section = index.match(/var scripts = embedded \? \[([\s\S]+?)\] : \[([\s\S]+?)\];/);
  assert.ok(section);
  assert.ok(!section[1].includes('raspehr-satellite-map-v268'));
  for (const src of ['raspehr-comparison-insights-v266.js','raspehr-dossier-analysis-v267.js', 'raspehr-satellite-map-v268.js']) {
    assert.ok(section[2].includes(src), src);
  }
  assert.equal((index.match(/id="raspehrSatelliteControl"/g) || []).length, 1);
});

test('K5 satellite config is disabled without a provider key and no vendor imagery is bundled', () => {
  const config = bytes('assets/js/raspehr-satellite-config.js').toString('utf8');
  assert.match(config, /apiKey:\s*""/);
  assert.ok(!/apiKey:\s*"[A-Za-z0-9_\-.]{16,}"/.test(config));
  const sat = bytes('assets/js/raspehr-satellite-map-v268.js').toString('utf8');
  assert.match(sat, /config\.apiKey\.trim\(\)\.length > 12/);
});
