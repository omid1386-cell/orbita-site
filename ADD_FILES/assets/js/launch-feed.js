/* RASPEHR launch feed v1 — same-origin, server-refreshed snapshots only.
 * One shared source for worldwide launch cards and next-launch ticker.
 * Browser visitors never call rate-limited Launch Library directly.
 */
(function (root) {
  'use strict';
  var PERIOD_MS = 5 * 60 * 1000;
  var NEAR_MAX_AGE_MS = 12 * 3600 * 1000;
  var CACHE_KEY = 'raspehr_valid_launch_feeds_v1';
  var state = { global: null, near: null, lastAttempt: 0, pending: null, errors: [] };

  function valid(doc, near) {
    if (!doc || doc.schema_version !== 1 || !Array.isArray(doc.launches) ||
        doc.count !== doc.launches.length ||
        doc.coverage_status !== 'complete_from_source_at_fetch_time') return false;
    var stamp = Date.parse(doc.updated_utc || '');
    if (!Number.isFinite(stamp) || stamp > Date.now() + 10 * 60 * 1000) return false;
    if (!near && doc.horizon_days !== 120) return false;
    if (near && doc.horizon_hours !== 72) return false;
    var ids = new Set();
    return doc.launches.every(function (launch) {
      if (!launch || typeof launch.ll2_id !== 'string' || !launch.ll2_id || ids.has(launch.ll2_id) ||
          !Number.isFinite(Date.parse(launch.net || ''))) return false;
      ids.add(launch.ll2_id);
      return true;
    });
  }
  function restore() {
    try {
      var saved = JSON.parse(root.localStorage.getItem(CACHE_KEY) || '{}');
      if (valid(saved.global, false)) state.global = saved.global;
      if (valid(saved.near, true)) state.near = saved.near;
    } catch (e) { /* privacy/storage disabled; snapshots remain available by fetch */ }
  }
  function save() {
    try {
      var data = JSON.stringify({ global: state.global, near: state.near });
      if (data.length < 1800000) root.localStorage.setItem(CACHE_KEY, data);
    } catch (e) { /* storage is best-effort */ }
  }
  function url(name) {
    var base = String(root.RASPEHR_LAUNCH_FEED_BASE_URL || 'data/');
    if (!/^(?:https:\/\/[^?#]+\/|\.?\.?\/|data\/)/i.test(base)) base = 'data/';
    return base.replace(/\/$/, '') + '/' + name + '?_rf=' + Date.now();
  }
  function pull(name, near) {
    return root.fetch(url(name), { cache: 'no-store' })
      .then(function (resp) { if (!resp.ok) throw new Error(name + ': HTTP ' + resp.status); return resp.json(); })
      .then(function (doc) {
        if (doc && doc.coverage_status === 'awaiting_first_successful_sync') return false;
        if (!valid(doc, near)) throw new Error(name + ': invalid or untrusted');
        state[near ? 'near' : 'global'] = doc;
        return true;
      }).catch(function (e) {
        state.errors.push(String(e.message || e));
        return false;
      });
  }
  function assemble() {
    var global = state.global;
    var near = state.near;
    if (!global && !near) return null;
    var now = Date.now();
    var nearUsable = !!(near && now - Date.parse(near.updated_utc) <= NEAR_MAX_AGE_MS);
    var nearNewer = nearUsable && (!global || Date.parse(near.updated_utc) >= Date.parse(global.updated_utc));
    var merged = new Map();
    if (global) global.launches.forEach(function (item) { merged.set(item.ll2_id, item); });
    if (nearNewer) {
      var liveIds = new Set(near.launches.map(function (item) { return item.ll2_id; }));
      var windowStart = Date.parse(near.window_start_utc);
      var dayStart = new Date(windowStart).setUTCHours(0, 0, 0, 0);
      var windowEnd = Date.parse(near.window_end_utc_exclusive);
      // Only suppress items verified absent from a newer complete near-term
      // window; never delete farther-out global launch plans.
      if (Number.isFinite(windowStart) && Number.isFinite(windowEnd)) {
        merged.forEach(function (item, id) {
          var t = Date.parse(item.net);
          if (t >= dayStart && t < windowEnd && !liveIds.has(id)) merged.delete(id);
        });
      }
      near.launches.forEach(function (item) { merged.set(item.ll2_id, item); });
    }
    var launches = Array.from(merged.values()).sort(function (a, b) {
      return Date.parse(a.net) - Date.parse(b.net) || a.ll2_id.localeCompare(b.ll2_id);
    });
    var partial = !global;
    return {
      schema_version: 1, horizon_days: global ? 120 : 3,
      coverage_status: partial ? 'partial_recent_only' : 'complete_from_source_at_fetch_time',
      count: launches.length, launches: launches,
      updated_utc: global ? global.updated_utc : near.updated_utc,
      near_updated_utc: nearNewer ? near.updated_utc : null,
      partial: partial, fallback: state.errors.length > 0,
      age_hours: (now - Date.parse(global ? global.updated_utc : near.updated_utc)) / 3600000
    };
  }
  function load(force) {
    if (state.pending) return state.pending;
    if (!force && state.lastAttempt && Date.now() - state.lastAttempt < PERIOD_MS) return Promise.resolve(assemble());
    state.lastAttempt = Date.now();
    state.errors = [];
    state.pending = Promise.all([pull('upcoming_global.json', false), pull('upcoming_live.json', true)])
      .then(function () { save(); return assemble(); })
      .catch(function () { return assemble(); })
      .then(function (doc) { state.pending = null; return doc; });
    return state.pending;
  }
  function precRank(value) {
    var name = String(value || '').toLowerCase();
    if (name.indexOf('second') !== -1) return 4;
    if (name.indexOf('minute') !== -1) return 3;
    if (name.indexOf('hour') !== -1) return 2;
    if (name.indexOf('day') !== -1) return 1;
    return 0;
  }
  function next(doc, at) {
    if (!doc || !Array.isArray(doc.launches)) return null;
    var now = at || Date.now();
    var matches = doc.launches.filter(function (event) {
      var net = Date.parse(event.net);
      var p = precRank(event.net_precision);
      var status = String(event.status || '').toLowerCase();
      if (/^(success|failure|partial failure|cancelled|canceled|abort|scrubbed|7|8|3|4)$/.test(status)) return false;
      // Day-only timestamps are nominal midnight; the event is still upcoming during that UTC day.
      return Number.isFinite(net) && (net > now || (p === 1 && net + 86400000 > now));
    });
    matches.sort(function (a, b) { return Date.parse(a.net) - Date.parse(b.net); });
    return matches.length ? matches[0] : null;
  }
  restore();
  root.RASPEHRLaunchFeed = { load: load, current: assemble, next: next, valid: valid, intervalMs: PERIOD_MS };
})(window);
