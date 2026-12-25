/* KEYBAN live-data shim v1
 * Problem fixed: the site host (espash.ir) is not auto-deployed from GitHub, so the
 * bot-refreshed schedule files (upcoming*.json, launch history) froze at the date of the
 * last manual upload. This shim transparently races the local copy against the copy the
 * GitHub refresh workflows keep current, and returns whichever is newest.
 * Local copy is always the fallback, so nothing breaks offline or if GitHub is filtered. */
(function () {
  'use strict';
  if (window.__KEYBAN_LIVE_DATA__) return; window.__KEYBAN_LIVE_DATA__ = 1;
  var REPO = 'omid1386-cell/orbita-site', BR = 'main';
  var LIVE = /(^|\/)data\/(upcoming(_landings|_global|_global_landings)?|launch_schedule_history_v1)\.json/;
  var REMOTES = [
    function (p) { return 'https://raw.githubusercontent.com/' + REPO + '/' + BR + '/' + p; },
    function (p) { return 'https://cdn.jsdelivr.net/gh/' + REPO + '@' + BR + '/' + p; }
  ];
  var TIMEOUT = 4500, CACHE = {};
  var nativeFetch = window.fetch.bind(window);
  function stamp(j) {
    if (!j || typeof j !== 'object') return 0;
    var s = j.updated_utc || j.generated_utc || j.updated || j.generated || '';
    var t = Date.parse(s.length === 10 ? s + 'T00:00:00Z' : s); return isNaN(t) ? 0 : t;
  }
  function getJSON(url, ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, ms);
    return nativeFetch(url, ctl ? { signal: ctl.signal, cache: 'no-cache' } : {}).then(function (r) {
      clearTimeout(to); if (!r.ok) throw new Error(r.status); return r.json();
    }).catch(function () { clearTimeout(to); return null; });
  }
  function freshest(path, localUrl) {
    if (CACHE[path]) return CACHE[path];
    var bust = '?t=' + Math.floor(Date.now() / 300000);
    var all = [getJSON(localUrl, 15000)].concat(REMOTES.map(function (f) { return getJSON(f(path) + bust, TIMEOUT); }));
    CACHE[path] = Promise.all(all).then(function (rs) {
      var best = null, bt = -1;
      rs.forEach(function (j, i) { var t = stamp(j); if (j && (t > bt || (t === bt && i === 0 && !best))) { best = j; bt = t; } });
      if (best) { (window.KEYBAN_LIVE_STAMPS = window.KEYBAN_LIVE_STAMPS || {})[path] = bt; }
      return best;
    });
    return CACHE[path];
  }
  window.KEYBAN_freshJSON = function (path) { return freshest(path, path); };
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var m = url.match(LIVE);
    if (!m || /^https?:\/\/(raw\.githubusercontent|cdn\.jsdelivr)/.test(url)) return nativeFetch(input, init);
    var path = 'data/' + m[2] + '.json';
    return freshest(path, url).then(function (j) {
      if (!j) return nativeFetch(input, init);
      return new Response(JSON.stringify(j), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
  };
})();
