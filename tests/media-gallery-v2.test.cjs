'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const mediaBank = require('../assets/js/media-bank.js');
const gallery = require('../assets/js/media-gallery.js');

test('media registry resolves all 14 primary dossier layers', () => {
  const cases = [
    ['agency', 'esa', 'company_or_organization:agency:esa'],
    ['launch', 'spacex', 'company_or_organization:launch:spacex'],
    ['propulsion', 'spacex', 'company_or_organization:propulsion:spacex'],
    ['satmaker', 'planet', 'company_or_organization:satmaker:planet'],
    ['components', 'dhv-technology', 'company_or_organization:components:dhv-technology'],
    ['ground_station', 'ssc-irbene', 'company_or_organization:ground_station:ssc-irbene'],
    ['university_space', 'sample', 'company_or_organization:university_space:sample'],
    ['inspace_services', 'sample', 'company_or_organization:inspace_services:sample'],
    ['test_facility', 'sample', 'company_or_organization:test_facility:sample'],
    ['mission_control', 'sample', 'company_or_organization:mission_control:sample'],
    ['ground_services', 'sample', 'company_or_organization:ground_services:sample'],
    ['payloads', 'sample', 'company_or_organization:payloads:sample'],
    ['site', 'sutherland', 'launch_site:launch_site:sutherland'],
    ['recovery', 'recovery-lz4', 'recovery_site:recovery_site:recovery-lz4']
  ];
  for (const [category, id, expected] of cases) {
    assert.equal(mediaBank.keyFor(category, id), expected, category);
  }
});

test('military dossier key mapping remains supported', () => {
  assert.equal(mediaBank.keyFor('military', 'space-command'), 'military:space-command');
  assert.equal(mediaBank.keyFor('military-facility', 'tracking-site-1'), 'military:tracking-site-1');
});

test('long captions are split into concise card title and summary', () => {
  const asset = {
    kind: 'video', role: 'launch',
    caption: {fa: 'ویدئوی خلاصه نخستین پرواز آریان ۶؛ مروری کوتاه بر آماده‌سازی و اجرای مأموریت در مرکز فضایی اروپا'}
  };
  assert.equal(gallery.cardHeading(asset), 'ویدئوی خلاصه نخستین پرواز آریان ۶');
  assert.equal(gallery.cardSummary(asset), 'مروری کوتاه بر آماده‌سازی و اجرای مأموریت در مرکز فضایی اروپا');
});

test('parenthetical notes become the short card summary', () => {
  const asset = {
    kind: 'video', role: 'launch',
    caption: {fa: 'ویدئوی خلاصه نخستین پرواز آریان ۶ (داخل صفحه رسمی مأموریت)'}
  };
  assert.equal(gallery.cardHeading(asset), 'ویدئوی خلاصه نخستین پرواز آریان ۶');
  assert.equal(gallery.cardSummary(asset), 'داخل صفحه رسمی مأموریت');
});

test('all catalogue captions produce bounded card text', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const catalogPath = path.join(__dirname, '..', 'data', 'media', 'catalog.v1.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  let checked = 0;
  for (const entity of catalog.entities || []) {
    for (const asset of entity.media || []) {
      const heading = gallery.cardHeading(asset);
      const summary = gallery.cardSummary(asset);
      assert.ok(heading.length <= 68, asset.media_id + ' title too long');
      assert.ok(summary.length <= 112, asset.media_id + ' summary too long');
      assert.ok(heading.length > 0, asset.media_id + ' title missing');
      checked++;
    }
  }
  assert.ok(checked >= 400, 'Expected to validate the current media catalogue');
});
