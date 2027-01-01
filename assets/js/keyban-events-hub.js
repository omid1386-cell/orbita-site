/* KEYBAN events hub (v41)
   One floating "next event" pill + a drawer that replaces the two old top tickers.
   - Upcoming calendar: launches + landings merged, filters, watchlist, .ics export
   - Live countdowns (exact only when the source time is minute-precise)
   - Active launch-site markers (pulse stages by time-to-launch)
   - Symbolic launch -> landing arcs on the 2D map
   - Daily space summary with a shareable image
   - Statistics, rankings and a two-country comparison
   - Launch-site weather from Open-Meteo (indicative go / marginal / no-go)
   Data: local snapshots (data/upcoming*.json) + optional live Launch Library 2 refresh. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.RASPEHR_PROFILE_EMBEDDED || W.KEYBAN_EVENTS_HUB_READY) return;
  W.KEYBAN_EVENTS_HUB_READY = true;

  var V = W.ORBITA_V || '1';
  var LL2 = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=40&mode=normal&hide_recent_previous=true';
  var OPEN_METEO = 'https://api.open-meteo.com/v1/forecast';
  var REDUCED = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MIN = 60000, HOUR = 3600000, DAY = 86400000;

  /* ---------- small helpers ---------- */
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lang() { var l = ''; try { l = localStorage.getItem('orbita_lang') || ''; } catch (e) {} l = l || D.documentElement.lang || 'fa'; return ['fa', 'en', 'ar'].indexOf(l) > -1 ? l : 'fa'; }
  function tr(fa, en, ar) { var l = lang(); return l === 'fa' ? fa : l === 'ar' ? (ar || en) : en; }
  function num(n) { var s = String(n); return lang() === 'fa' ? s.replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) : s; }
  function two(n) { return num(String(n).padStart(2, '0')); }
  function locale() { var l = lang(); return l === 'fa' ? 'fa-IR' : l === 'ar' ? 'ar-u-nu-latn' : 'en-GB'; }
  function fmt(ms, o) { try { return new Intl.DateTimeFormat(locale(), o).format(new Date(ms)); } catch (e) { return new Date(ms).toISOString().slice(0, 16).replace('T', ' '); } }
  function dayKey(ms) { var d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fetchJSON(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function ensureMap() { return W.map && W.map.getCanvas ? W.map : null; }

  /* ---------- reference data ---------- */
  var CC = { byCode: {}, alias: {}, byName: {} };
  function countryName(code) {
    var c = CC.byCode[code]; if (!c) return code || tr('نامشخص', 'Unknown', 'غير معروف');
    return lang() === 'fa' ? c.fa : lang() === 'ar' ? (c.ar || c.en) : c.en;
  }
  function codeFromName(n) {
    if (!n) return '';
    var k = String(n).toLowerCase().trim();
    return CC.byName[k] || '';
  }

  var REC_ALIAS = { OCISLY: 'recovery-ocisly', ASOG: 'recovery-asog', JRTI: 'recovery-jrti', 'LZ-1': 'recovery-lz1', 'LZ-4': 'recovery-lz4', 'LZ-40': 'recovery-lz40', WSMR: 'recovery-white-sands', LPV1: 'recovery-jacklyn', JACKLYN: 'recovery-jacklyn' };
  var BOOSTER = { ASDS: 1, RTLS: 1, VL: 1, asds: 1, rtls: 1, catch: 1, booster: 1, tower_catch: 1 };

  /* ---------- state ---------- */
  var S = {
    local: null, global: null, landLocal: null, landGlobal: null, history: null,
    live: null, events: [], byId: {},
    watch: ls('kbx_watch', []), fired: ls('kbx_fired', {}),
    ui: ls('kbx_ui', { min: false, tab: 'up', kind: 'all', country: '', prov: '', star: false, vague: false, q: '', arcs: true, horizon: 120 }),
    wx: {}, open: false, rot: 0
  };
  function saveUi() { lss('kbx_ui', S.ui); }
  function isWatched(id) { return S.watch.indexOf(id) > -1; }

  /* ---------- precision ---------- */
  function precFromLL2(p) {
    var n = String((p && (p.name || p.abbrev)) || p || '').toLowerCase();
    if (/second|minute/.test(n)) return 'exact';
    if (/hour/.test(n)) return 'hour';
    if (/day/.test(n)) return 'day';
    if (/month|week/.test(n)) return 'month';
    return 'tbd';
  }
  function precFromLocal(l) {
    var p = String(l.precision || '').toLowerCase();
    if (p === 'day' && /\d{1,2}:\d{2}/.test(l.time_en || '')) return 'exact';
    if (p === 'day') return 'day';
    if (p === 'month' || p === 'quarter') return 'month';
    return 'tbd';
  }
  function statusOf(code, name) {
    var c = String(code || name || '').toLowerCase();
    if (/^go|go for/.test(c)) return 'go';
    if (/hold|hld/.test(c)) return 'hold';
    if (/success|launched/.test(c)) return 'done';
    if (/fail/.test(c)) return 'fail';
    if (/tbc|to be confirmed|planned/.test(c)) return 'tbc';
    return 'tbd';
  }
  function statusLabel(s) {
    return {
      go: tr('آمادهٔ پرتاب', 'Go', 'جاهز'), hold: tr('توقف موقت', 'Hold', 'توقف مؤقت'), done: tr('انجام شد', 'Done', 'تم'),
      fail: tr('ناموفق', 'Failed', 'فشل'), tbc: tr('در انتظار تأیید', 'To be confirmed', 'بانتظار التأكيد'), tbd: tr('تعیین‌نشده', 'To be determined', 'غير محدد')
    }[s] || s;
  }

  /* ---------- site matching ---------- */
  function sites() { return (W.DATA && Array.isArray(W.DATA.sites)) ? W.DATA.sites : []; }
  function recoveries() { return (W.DATA && Array.isArray(W.DATA.recoveries)) ? W.DATA.recoveries : []; }
  function siteById(id) { if (W.keybanCanonSite) id = W.keybanCanonSite(id); var a = sites(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function recById(id) { var a = recoveries(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function nm(o) { if (!o) return ''; var l = lang(); return l === 'fa' ? (o.fa || o.en) : l === 'ar' ? (o.ar || o.en || o.fa) : (o.en || o.fa); }
  function siteFromLocation(loc, lat, lon) {
    var a = sites();
    if (lat != null && lon != null) {
      var best = null, bd = 1e9;
      a.forEach(function (s) { var dx = s.lon - lon, dy = s.lat - lat, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = s; } });
      if (best && bd < 0.05) return best;
    }
    var first = String(loc || '').split(',')[0].toLowerCase();
    var tok = first.split(/\s+/).filter(function (w) { return w.length > 3 && ['space', 'launch', 'center', 'centre', 'site', 'satellite', 'flight', 'facility', 'cosmodrome', 'spaceport', 'station'].indexOf(w) < 0; })[0];
    if (!tok) return null;
    if (tok === 'cape') tok = 'canaveral';
    for (var i = 0; i < a.length; i++) if (String(a[i].en || '').toLowerCase().indexOf(tok) > -1) return a[i];
    return null;
  }

  /* ---------- build events ---------- */
  function build() {
    var now = Date.now(), ev = [], byLaunch = {};
    var loc = (S.local && S.local.launches) || [], glob = (S.global && S.global.launches) || [];
    var localById = {}; loc.forEach(function (l) { if (l.ll2_id) localById[l.ll2_id] = l; });
    var liveById = {}; (S.live || []).forEach(function (l) { liveById[l.id] = l; });
    var seen = {};
    function push(e) { if (seen[e.id]) return; seen[e.id] = 1; ev.push(e); if (e.ll2) byLaunch[e.ll2] = e; }

    /* v73: a stream link is only a "live stream" when it is a specific video/live URL (from Launch Library 2 live data); channel/home pages are labelled as such */
  function isVideoUrl(u) { return /youtube\.com\/(watch|live\/)|youtu\.be\/|\/live\b|twitch\.tv\/|vimeo\.com\/\d|nasa\.gov\/(live|nasa-live)|plus\.nasa\.gov\/scheduled-video/i.test(u || ''); }
  function streamOf(l, lv) {
    var v = lv && (lv.vid_urls || []).filter(function (x) { return x && isVideoUrl(x.url); })[0];
    return v ? v.url : ((l && l.stream_url) || '');
  }
  function streamKindOf(l, lv) { var u = streamOf(l, lv); return !u ? '' : (isVideoUrl(u) ? 'video' : 'channel'); }
  function fromParts(id, g, l, lv) {
      var site = null, net = 0, prec = 'tbd', st = 'tbd', pad = null;
      if (g) { net = Date.parse(g.net); prec = precFromLL2(g.net_precision); st = statusOf(g.status, g.status_name); }
      if (l && !g) { net = Date.parse(l.net); prec = precFromLocal(l); st = statusOf(l.status); }
      if (lv) {
        net = Date.parse(lv.net) || net; prec = precFromLL2(lv.net_precision); st = statusOf(lv.status && lv.status.abbrev, lv.status && lv.status.name);
        if (lv.pad && lv.pad.latitude != null) pad = { lat: +lv.pad.latitude, lon: +lv.pad.longitude, name: lv.pad.name || '' };
      }
      if (l && l.site) site = siteById(l.site);
      if (!site) site = siteFromLocation((g && g.location_name) || (lv && lv.pad && lv.pad.location && lv.pad.location.name), pad && pad.lat, pad && pad.lon);
      var name = (g && g.launch_name) || (lv && lv.name) || ((l && (l.rocket_en || '') + ' | ' + (l.payload_en || '')) || '');
      var rocketEn = (g && g.rocket_name) || (l && l.rocket_en) || (lv && lv.rocket && lv.rocket.configuration && lv.rocket.configuration.name) || '';
      var cc = (g && (g.launch_country_code || g.operator_country_code)) || (lv && lv.pad && lv.pad.location && lv.pad.location.country_code) || (site && codeFromName(site.country)) || '';
      if (cc && cc.length === 2) cc = CC.alias[cc] || cc;
      return {
        id: 'L:' + id, ll2: (g && g.ll2_id) || (l && l.ll2_id) || (lv && lv.id) || '', kind: 'launch', net: net, prec: prec, status: st,
        name: name, payload: l ? (lang() === 'fa' ? l.payload_fa : l.payload_en) || '' : ((g && g.mission_name) || ''),
        payloadFa: l && l.payload_fa, payloadEn: (l && l.payload_en) || (g && g.mission_name) || '',
        rocketFa: l && l.rocket_fa, rocketEn: rocketEn,
        prov: (g && g.operator_name) || (lv && lv.launch_service_provider && lv.launch_service_provider.name) || (l && l.customer_en) || '',
        country: cc, site: site, pad: pad || (site ? { lat: site.lat, lon: site.lon, name: (g && g.pad_name) || '' } : null),
        padName: (g && g.pad_name) || (lv && lv.pad && lv.pad.name) || '', locName: (g && g.location_name) || '',
        stream: streamOf(l, lv), streamKind: streamKindOf(l, lv), source: (l && l.calendar_url) || '',
        mtype: (g && g.mission_type) || (l && l.mtype_en) || '', mtypeFa: l && l.mtype_fa, orbitFa: l && l.orbit_fa, orbitEn: l && l.orbit_en
      };
    }
    glob.forEach(function (g) { push(fromParts(g.ll2_id, g, localById[g.ll2_id], liveById[g.ll2_id])); });
    loc.forEach(function (l, i) { var id = l.ll2_id || ('local-' + l.site + '-' + i); if (seen['L:' + id]) return; push(fromParts(id, null, l, liveById[l.ll2_id])); });
    (S.live || []).forEach(function (lv) { if (!seen['L:' + lv.id]) push(fromParts(lv.id, null, null, lv)); });

    /* landings */
    var lands = [], lseen = {};
    function addLanding(o) {
      var key = (o.launchId || o.name) + '|' + (o.recId || o.abbrev || '');
      if (lseen[key]) return; lseen[key] = 1; lands.push(o);
    }
    ((S.landLocal && S.landLocal.landings) || []).forEach(function (r) {
      addLanding({ src: 'curated', launchId: r.ll2_id || '', recId: r.site_id || '', type: r.ltype || '', date: r.date ? Date.parse(r.date + 'T12:00:00Z') : 0,
        nameFa: r.mission_fa || r.mission, nameEn: r.mission || r.mission_en, vehFa: r.vehicle_fa, vehEn: r.vehicle_en, status: r.status, stream: r.stream_url || '', source: r.calendar_url || '', prov: r.operator_en || '' });
    });
    ((S.landGlobal && S.landGlobal.landings) || []).forEach(function (r) {
      var rec = REC_ALIAS[String(r.landing_location_abbrev || '').toUpperCase()] || '';
      addLanding({ src: 'll2', launchId: r.related_launch_id || '', recId: rec, abbrev: r.landing_location_abbrev, recName: r.recovery_location_name, type: r.landing_type_code || '',
        date: r.date_utc ? Date.parse(r.date_utc + 'T12:00:00Z') : 0, nameEn: r.mission_name, vehEn: r.vehicle_name, status: r.status, prov: r.operator_name || '', country: r.recovery_country_code || r.operator_country_code || '' });
    });
    lands.forEach(function (o, i) {
      var L = byLaunch[o.launchId] || null, rec = o.recId ? recById(o.recId) : null;
      var booster = !!BOOSTER[o.type] || /asds|rtls|catch/i.test(o.type);
      var net = o.date, prec = o.date ? 'day' : 'tbd', est = '';
      if (L && L.net) {
        if (booster && (L.prec === 'exact' || L.prec === 'hour')) { net = L.net + 8.5 * MIN; prec = L.prec === 'exact' ? 'est' : 'hour'; est = 'booster'; }
        else if (booster) { net = L.net; prec = L.prec === 'day' ? 'day' : L.prec; est = 'booster'; }
        else { net = L.net; prec = 'after'; est = 'capsule'; }
      }
      var cc = o.country || (L && L.country) || (rec && codeFromName(rec.country)) || '';
      if (cc && cc.length === 2) cc = CC.alias[cc] || cc;
      var e = {
        id: 'R:' + (o.launchId || 'x') + ':' + (o.recId || o.abbrev || i), kind: 'landing', net: net, prec: prec, est: est,
        status: statusOf(o.status), launch: L, rec: rec, recName: rec ? nm(rec) : (o.recName || o.abbrev || ''),
        name: o.nameEn || (L && L.name) || '', nameFa: o.nameFa, vehFa: o.vehFa, vehEn: o.vehEn || '', prov: o.prov || (L && L.prov) || '',
        country: cc, pad: rec ? { lat: rec.lat, lon: rec.lon, name: nm(rec) } : null, stream: o.stream || (L && L.stream) || '', streamKind: (L && L.streamKind) || (o.stream ? (isVideoUrl(o.stream) ? 'video' : 'channel') : ''), source: o.source || '', type: o.type
      };
      if (!e.net && !L) e.prec = 'tbd';
      ev.push(e);
    });

    ev = ev.filter(function (e) { return e.net && e.net > now - 3 * HOUR; });
    ev.sort(function (a, b) { return a.net - b.net; });
    S.events = ev; S.byId = {}; ev.forEach(function (e) { S.byId[e.id] = e; });
  }

  /* ---------- labels ---------- */
  function evTitle(e) {
    if (e.kind === 'landing') {
      var m = lang() === 'fa' ? (e.nameFa || e.name) : e.name;
      return m || tr('فرود برنامه‌ریزی‌شده', 'Planned landing', 'هبوط مخطط');
    }
    var p = lang() === 'fa' ? (e.payloadFa || e.payloadEn) : e.payloadEn;
    var r = lang() === 'fa' ? (e.rocketFa || e.rocketEn) : e.rocketEn;
    if (p && r) return locName(r + ' | ' + p);
    return locName(e.name || r || '');
  }
  function locName(n) {
    if (lang() === 'en') return n;
    return String(n).replace(/Unknown Payload/g, tr('محمولهٔ نامعلوم', 'Unknown Payload', 'حمولة غير معروفة')).replace(/\bTBD\b/g, tr('نامشخص', 'TBD', 'غير محدد'));
  }
  var PROV = { 'China Aerospace Science and Technology Corporation': ['ساسک چین', 'CASC', 'CASC'], 'National Aeronautics and Space Administration': ['ناسا', 'NASA', 'ناسا'],
    'Indian Space Research Organization': ['ایسرو', 'ISRO', 'إسرو'], 'Japan Aerospace Exploration Agency': ['جاکسا', 'JAXA', 'جاكسا'], 'European Space Agency': ['سازمان فضایی اروپا', 'ESA', 'وكالة الفضاء الأوروبية'],
    'Russian Federal Space Agency (ROSCOSMOS)': ['روس‌کاسموس', 'Roscosmos', 'روسكوسموس'], 'United Launch Alliance': ['یونایتد لانچ الاینس', 'ULA', 'ULA'], 'China Aerospace Science and Industry Corporation': ['کاسیک چین', 'CASIC', 'CASIC'],
    'Mitsubishi Heavy Industries': ['میتسوبیشی', 'MHI', 'ميتسوبيشي'], 'Rocket Lab': ['راکت لب', 'Rocket Lab', 'روكت لاب'], 'Arianespace': ['آریان‌اسپیس', 'Arianespace', 'أريان سبيس'], 'Blue Origin': ['بلو اوریجین', 'Blue Origin', 'بلو أوريجن'], 'Avio': ['آویو', 'Avio', 'أفيو'] };
  function provLabel(n) { var x = PROV[n]; if (x) return tr(x[0], x[1], x[2]); return n && n.length > 34 ? n.slice(0, 32) + '…' : (n || ''); }
  function evPlace(e) {
    if (e.kind === 'landing') return e.recName || '';
    if (e.site) return nm(e.site);
    return e.locName ? e.locName.split(',')[0] : '';
  }
  function evVehicle(e) { return e.kind === 'landing' ? (lang() === 'fa' ? (e.vehFa || e.vehEn) : e.vehEn) : (lang() === 'fa' ? (e.rocketFa || e.rocketEn) : e.rocketEn); }
  function precLabel(e) {
    return {
      exact: tr('زمان دقیق', 'Exact time', 'وقت دقيق'), hour: tr('در حد ساعت', 'Within the hour', 'ضمن الساعة'), day: tr('فقط تاریخ', 'Date only', 'التاريخ فقط'),
      month: tr('تقریبی (ماه)', 'Approx. (month)', 'تقريبي (شهر)'), tbd: tr('نامشخص', 'Not set', 'غير محدد'),
      est: tr('برآورد: حدود ۸ تا ۱۰ دقیقه پس از پرتاب', 'Estimate: ~8–10 min after launch', 'تقدير: نحو 8–10 دقائق بعد الإطلاق'),
      after: tr('پس از پرتاب؛ زمان فرود اعلام نشده', 'After launch; landing time not published', 'بعد الإطلاق؛ لم يُعلن وقت الهبوط')
    }[e.prec] || '';
  }
  function exactish(e) { return e.prec === 'exact' || e.prec === 'est'; }
  function cdText(e, now) {
    var left = e.net - now;
    if (e.prec === 'after') return tr('پس از پرتاب', 'after launch', 'بعد الإطلاق');
    if (left <= 0) {
      if (left > -2 * HOUR) return e.kind === 'launch' ? tr('زمان پرتاب رسید', 'T-0 reached', 'حان وقت الإطلاق') : tr('زمان برآوردی رسید', 'estimated time reached', 'حان الوقت المقدر');
      return tr('گذشته', 'past', 'مضى');
    }
    var s = Math.floor(left / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    if (e.prec === 'exact' || e.prec === 'est') {
      var p = e.prec === 'est' ? '≈ ' : '';
      if (d > 0) return p + num(d) + tr(' روز ', 'd ', ' يوم ') + two(h) + ':' + two(m) + ':' + two(sec);
      return p + two(h) + ':' + two(m) + ':' + two(sec);
    }
    if (e.prec === 'hour') return d > 0 ? tr('حدود ' + num(d) + ' روز و ' + num(h) + ' ساعت', '~' + d + 'd ' + h + 'h', 'نحو ' + d + ' يوم و' + h + ' ساعة') : tr('حدود ' + num(h) + ' ساعت', '~' + h + 'h', 'نحو ' + h + ' ساعة');
    if (e.prec === 'day') return d > 0 ? tr('حدود ' + num(d) + ' روز', '~' + d + ' days', 'نحو ' + d + ' أيام') : tr('امروز یا فردا', 'today or tomorrow', 'اليوم أو غدًا');
    if (e.prec === 'month') return tr('در ماه اعلام‌شده', 'within the stated month', 'خلال الشهر المعلن');
    return tr('زمان نامشخص', 'time not set', 'الوقت غير محدد');
  }
  function fmtZ(ms, o, loc) { try { return new Intl.DateTimeFormat(loc || locale(), o).format(new Date(ms)); } catch (e) { return fmt(ms, o); } }
  function tehran(ms, o) { o = Object.assign({ timeZone: 'Asia/Tehran' }, o); return lang() === 'fa' ? fmtZ(ms, o, 'fa-IR-u-ca-persian') : fmtZ(ms, o); }
  function timeLine(e) {
    if (e.prec === 'after' || e.prec === 'tbd') return e.launch && e.launch.net ? tr('پرتاب مرتبط: ', 'Linked launch: ', 'الإطلاق المرتبط: ') + tehran(e.launch.net, { dateStyle: 'medium' }) : '';
    if (e.prec === 'month') return tehran(e.net, { year: 'numeric', month: 'long' });
    if (e.prec === 'day') return tehran(e.net, { day: 'numeric', month: 'long', year: 'numeric' });
    var teh = tehran(e.net, { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    var utc = fmt(e.net, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hourCycle: 'h23' });
    return tr(teh + ' به وقت تهران · ' + utc + ' به وقت جهانی', teh + ' Tehran · ' + utc + ' UTC', teh + ' بتوقيت طهران · ' + utc + ' UTC');
  }
  function gcalUrl(e) {
    var st = exactish(e) || e.prec === 'hour' ? icsDate(e.net) : icsDay(e.net), en = exactish(e) || e.prec === 'hour' ? icsDate(e.net + (e.kind === 'launch' ? HOUR : 20 * MIN)) : icsDay(e.net + DAY);
    var t = (e.kind === 'launch' ? tr('پرتاب: ', 'Launch: ', 'إطلاق: ') : tr('فرود: ', 'Landing: ', 'هبوط: ')) + evTitle(e);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t) + '&dates=' + st + '/' + en + '&details=' + encodeURIComponent([evVehicle(e), e.prov, 'KEYBAN'].filter(Boolean).join(' · ')) + '&location=' + encodeURIComponent(evPlace(e) || '');
  }

  /* ---------- filters ---------- */
  function filtered() {
    var u = S.ui, q = (u.q || '').toLowerCase().trim();
    return S.events.filter(function (e) {
      if (u.kind !== 'all' && e.kind !== u.kind) return false;
      if (u.country && e.country !== u.country) return false;
      if (u.prov && e.prov !== u.prov) return false;
      if (u.star && !isWatched(e.id)) return false;
      if (!u.vague && (e.prec === 'month' || e.prec === 'tbd')) return false;
      if (q) { var h = [evTitle(e), e.name, evPlace(e), e.prov, evVehicle(e), countryName(e.country)].join(' ').toLowerCase(); if (h.indexOf(q) < 0) return false; }
      return true;
    });
  }
  function nextOf(kind) {
    var now = Date.now(), a = S.events.filter(function (e) { return e.kind === kind && e.net > now - 20 * MIN && e.prec !== 'month' && e.prec !== 'tbd' && e.prec !== 'after'; });
    var exact = a.filter(function (e) { return e.prec === 'exact' || e.prec === 'est' || e.prec === 'hour'; });
    return (exact.length && (!a.length || exact[0].net - a[0].net < 2 * DAY)) ? exact[0] : a[0] || null;
  }

  /* ---------- DOM: pill + drawer ---------- */
  var pill, drawer, back;
  var ICON = {
    rocket: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9A2.1 2.1 0 0 0 5 15Z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2Z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/></svg>',
    land: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m8 10 4 4 4-4"/><path d="M4 20h16"/><path d="M7 17h10"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    map: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    arc: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2.5 2.5"><path d="M4 18C6 8 18 8 20 18"/></svg>',
    wx: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H8a5 5 0 1 1 1.1-9.9A6 6 0 0 1 20.5 12 3.5 3.5 0 0 1 17.5 19Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    min: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h12"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>'
  };

  function mount() {
    pill = D.createElement('div');
    pill.id = 'kbxPill'; pill.className = 'kbx-pill'; pill.hidden = true;
    pill.innerHTML = '<button type="button" class="kbx-pill-main" id="kbxPillMain"></button>' +
      '<button type="button" class="kbx-pill-btn kbx-pill-list" id="kbxPillList">' + ICON.list + '</button>' +
      '<button type="button" class="kbx-pill-btn kbx-pill-min" id="kbxPillMin">' + ICON.min + '</button>';
    back = D.createElement('div'); back.className = 'kbx-back'; back.hidden = true;
    drawer = D.createElement('aside');
    drawer.id = 'kbxDrawer'; drawer.className = 'kbx-drawer'; drawer.hidden = true;
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'false');
    var host = $('#view-map') || D.body;
    host.appendChild(pill); D.body.appendChild(back); D.body.appendChild(drawer);
    $('#kbxPillMain').addEventListener('click', function () { if (S.ui.min) { S.ui.min = false; saveUi(); paintPill(); return; } openDrawer('up'); });
    $('#kbxPillList').addEventListener('click', function () { openDrawer('up'); });
    $('#kbxPillMin').addEventListener('click', function (ev) { ev.stopPropagation(); S.ui.min = !S.ui.min; saveUi(); paintPill(); });
    back.addEventListener('click', closeDrawer);
    D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.open) closeDrawer(); });
    drawer.addEventListener('click', onDrawerClick);
    drawer.addEventListener('input', onDrawerInput);
    drawer.addEventListener('change', onDrawerInput);
  }

  function pillItems() { var a = [], l = nextOf('launch'), r = nextOf('landing'); if (l) a.push(l); if (r) a.push(r); return a; }
  function paintPill() {
    if (!pill) return;
    var items = pillItems();
    pill.hidden = !items.length;
    D.body.classList.toggle('kbx-has-pill', !!items.length);
    D.body.classList.toggle('kbx-pill-min', !!S.ui.min);
    if (!items.length) return;
    pill.classList.toggle('is-min', !!S.ui.min);
    var hot = items[0] && items[0].kind === 'launch' && items[0].net - Date.now() < 2 * HOUR;
    var e = hot ? items[0] : items[S.rot % items.length];
    var now = Date.now();
    var lbl = e.kind === 'launch' ? tr('پرتاب بعدی', 'Next launch', 'الإطلاق القادم') : tr('فرود بعدی', 'Next landing', 'الهبوط القادم');
    var main = $('#kbxPillMain');
    main.className = 'kbx-pill-main k-' + e.kind + ' s-' + e.status;
    main.setAttribute('aria-label', lbl + ': ' + evTitle(e) + ' — ' + cdText(e, now));
    if (S.ui.min) {
      main.innerHTML = '<span class="kbx-ic">' + (e.kind === 'launch' ? ICON.rocket : ICON.land) + '</span><span class="kbx-cd" data-kbx-cd="' + esc(e.id) + '">' + esc(cdText(e, now)) + '</span>';
    } else {
      main.innerHTML = '<span class="kbx-dot"></span><span class="kbx-ic">' + (e.kind === 'launch' ? ICON.rocket : ICON.land) + '</span>' +
        '<span class="kbx-pill-txt"><small>' + esc(lbl) + (items.length > 1 ? ' <i>' + num((S.rot % items.length) + 1) + '/' + num(items.length) + '</i>' : '') + '</small><b><bdi>' + esc(evTitle(e)) + '</bdi></b></span>' +
        '<span class="kbx-cd' + (exactish(e) ? '' : ' approx') + '" data-kbx-cd="' + esc(e.id) + '">' + esc(cdText(e, now)) + '</span>';
    }
    $('#kbxPillList').title = tr('تقویم پرتاب و فرود', 'Launch & landing calendar', 'تقويم الإطلاق والهبوط');
    $('#kbxPillList').setAttribute('aria-label', $('#kbxPillList').title);
    $('#kbxPillMin').title = S.ui.min ? tr('بازکردن', 'Expand', 'توسيع') : tr('کوچک‌کردن', 'Minimise', 'تصغير');
    $('#kbxPillMin').setAttribute('aria-label', $('#kbxPillMin').title);
    $('#kbxPillMin').innerHTML = S.ui.min ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg>' : ICON.min;
    W.KEYBAN_EVENT_DETAILS = W.KEYBAN_EVENT_DETAILS || {};
    items.forEach(function (x) { W.KEYBAN_EVENT_DETAILS[x.kind] = { name: evTitle(x), provider: x.prov, epoch: x.net, exact: exactish(x), status: statusLabel(x.status), source: x.source, video: x.stream }; });
  }

  /* ---------- drawer ---------- */
  function openDrawer(tab) {
    try { if (W.KBX_RESNAP) W.KBX_RESNAP(); } catch (e) {}
    if (tab) S.ui.tab = tab; saveUi();
    S.open = true; drawer.hidden = false; back.hidden = false;
    D.body.classList.add('kbx-open');
    requestAnimationFrame(function () { drawer.classList.add('on'); back.classList.add('on'); });
    renderDrawer();
    var f = $('.kbx-close', drawer); if (f) f.focus({ preventScroll: true });
  }
  function closeDrawer() {
    S.open = false; drawer.classList.remove('on'); back.classList.remove('on'); D.body.classList.remove('kbx-open');
    setTimeout(function () { if (!S.open) { drawer.hidden = true; back.hidden = true; } }, 260);
  }
  function renderDrawer() {
    if (!S.open) return;
    drawer.dir = lang() === 'en' ? 'ltr' : 'rtl';
    drawer.setAttribute('aria-label', tr('مرکز رویدادهای فضایی', 'Space events centre', 'مركز الأحداث الفضائية'));
    var tabs = [['up', tr('پیش رو', 'Upcoming', 'القادمة')], ['today', tr('خلاصهٔ امروز', 'Today', 'ملخص اليوم')], ['stats', tr('آمار و مقایسه', 'Stats', 'الإحصاءات')]];
    var h = '<header class="kbx-head"><div class="kbx-grab" aria-hidden="true"></div><h2>' + esc(tr('مرکز رویدادهای فضایی', 'Space events centre', 'مركز الأحداث الفضائية')) + '</h2>' +
      '<button type="button" class="kbx-close" data-act="close" aria-label="' + esc(tr('بستن', 'Close', 'إغلاق')) + '">' + ICON.x + '</button></header>' +
      '<nav class="kbx-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (S.ui.tab === t[0]) + '" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</nav>' +
      '<div class="kbx-body" id="kbxBody"></div>';
    drawer.innerHTML = h;
    var b = $('#kbxBody');
    if (S.ui.tab === 'today') b.innerHTML = renderToday();
    else if (S.ui.tab === 'stats') b.innerHTML = renderStats();
    else b.innerHTML = renderUpcoming();
    if (S.ui.tab === 'today') autoWeatherToday();
  }

  function opts(list, cur, all) {
    return '<option value="">' + esc(all) + '</option>' + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function renderUpcoming() {
    var u = S.ui, cs = {}, ps = {};
    S.events.forEach(function (e) { if (e.country) cs[e.country] = 1; if (e.prov) ps[e.prov] = 1; });
    var cl = Object.keys(cs).map(function (c) { return [c, countryName(c)]; }).sort(function (a, b) { return a[1].localeCompare(b[1], locale()); });
    var pl = Object.keys(ps).sort().map(function (p) { return [p, provLabel(p)]; });
    var list = filtered();
    var h = '<div class="kbx-filters">' +
      '<div class="kbx-seg" role="group">' + [['all', tr('همه', 'All', 'الكل')], ['launch', tr('پرتاب', 'Launches', 'إطلاق')], ['landing', tr('فرود', 'Landings', 'هبوط')]].map(function (k) {
        return '<button type="button" data-kind="' + k[0] + '" aria-pressed="' + (u.kind === k[0]) + '">' + esc(k[1]) + '</button>'; }).join('') + '</div>' +
      '<input type="search" class="kbx-q" data-f="q" value="' + esc(u.q || '') + '" placeholder="' + esc(tr('جست‌وجوی مأموریت، موشک، پایگاه…', 'Search mission, rocket, site…', 'ابحث عن مهمة أو صاروخ أو موقع…')) + '">' +
      '<div class="kbx-row2"><select data-f="country" aria-label="' + esc(tr('کشور', 'Country', 'الدولة')) + '">' + opts(cl, u.country, tr('همهٔ کشورها', 'All countries', 'كل الدول')) + '</select>' +
      '<select data-f="prov" aria-label="' + esc(tr('ارائه‌دهنده', 'Provider', 'المزود')) + '">' + opts(pl, u.prov, tr('همهٔ ارائه‌دهنده‌ها', 'All providers', 'كل المزودين')) + '</select></div>' +
      '<div class="kbx-chips">' +
      '<label class="kbx-chip"><input type="checkbox" data-f="star"' + (u.star ? ' checked' : '') + '>' + ICON.star + esc(tr('پیگیری‌شده‌ها', 'Watchlist', 'المتابَعة')) + '</label>' +
      '<label class="kbx-chip"><input type="checkbox" data-f="vague"' + (u.vague ? ' checked' : '') + '>' + esc(tr('زمان‌های تقریبی', 'Approximate dates', 'مواعيد تقريبية')) + '</label>' +
      '<label class="kbx-chip"><input type="checkbox" data-f="arcs"' + (u.arcs ? ' checked' : '') + '>' + ICON.arc + esc(tr('مسیر روی نقشه', 'Arcs on map', 'المسارات على الخريطة')) + '</label>' +
      '</div>' +
      '<div class="kbx-tools"><button type="button" data-act="ics-all">' + ICON.cal + esc(tr('افزودن فهرست به تقویم', 'Add list to calendar', 'أضف القائمة إلى التقويم')) + ' <small>(' + num(list.filter(function (e) { return e.prec !== 'tbd' && e.prec !== 'after'; }).length) + ')</small></button>' +
      '<button type="button" data-act="notify">' + ICON.bell + esc(notifyLabel()) + '</button></div></div>';
    if (!list.length) return h + '<p class="kbx-empty">' + esc(tr('رویدادی با این فیلترها نیست.', 'No events match these filters.', 'لا توجد أحداث بهذه المرشحات.')) + '</p>' + footNote();
    var last = '', out = '';
    list.slice(0, 160).forEach(function (e) {
      var k = (e.prec === 'month' || e.prec === 'tbd') ? 'vague' : e.prec === 'after' && e.launch ? dayKey(e.launch.net) : dayKey(e.net);
      if (k !== last) {
        last = k;
        var label = k === 'vague' ? tr('زمان تقریبی', 'Approximate', 'موعد تقريبي') : fmt(e.prec === 'after' && e.launch ? e.launch.net : e.net, { weekday: 'long', day: 'numeric', month: 'long' });
        if (k === dayKey(Date.now())) label = tr('امروز', 'Today', 'اليوم') + ' · ' + label;
        else if (k === dayKey(Date.now() + DAY)) label = tr('فردا', 'Tomorrow', 'غدًا') + ' · ' + label;
        out += '<h3 class="kbx-day">' + esc(label) + '</h3>';
      }
      out += card(e);
    });
    return h + '<div class="kbx-list">' + out + '</div>' + footNote();
  }
  function footNote() {
    var up = S.global && S.global.updated_utc ? fmt(Date.parse(S.global.updated_utc), { dateStyle: 'medium', timeStyle: 'short' }) : '';
    return '<p class="kbx-foot">' + esc(tr(
      'منبع: Launch Library 2 (The Space Devs) و دادهٔ بازبینی‌شدهٔ کیبان' + (up ? '؛ به‌روزرسانی محلی ' + up : '') + (S.liveOk ? '؛ همگام با دادهٔ زنده' : '') + '. زمان‌ها به ساعت دستگاه شما و UTC است. زمان‌بندی تضمین انجام رویداد نیست. زمان فرود بوسترها برآورد است.',
      'Source: Launch Library 2 (The Space Devs) and reviewed KEYBAN data' + (up ? '; local update ' + up : '') + (S.liveOk ? '; synced with live data' : '') + '. Times are in your device time and UTC. Schedules are not guarantees. Booster landing times are estimates.',
      'المصدر: Launch Library 2 (The Space Devs) وبيانات كيبان المراجعة' + (up ? '؛ تحديث محلي ' + up : '') + (S.liveOk ? '؛ متزامن مع البيانات الحية' : '') + '. الأوقات بتوقيت جهازك وUTC. الجدول ليس ضمانًا. أوقات هبوط المعززات تقديرية.')) + '</p>';
  }
  function card(e) {
    var now = Date.now(), w = isWatched(e.id), hasArc = arcPair(e);
    var sub = [evVehicle(e), provLabel(e.prov), evPlace(e), e.country ? countryName(e.country) : ''].filter(Boolean);
    var weatherable = e.pad && e.kind === 'launch' && e.prec !== 'month' && e.prec !== 'tbd';
    return '<article class="kbx-card k-' + e.kind + ' s-' + e.status + '" data-id="' + esc(e.id) + '">' +
      '<div class="kbx-card-top"><span class="kbx-kind">' + (e.kind === 'launch' ? ICON.rocket : ICON.land) + esc(e.kind === 'launch' ? tr('پرتاب', 'Launch', 'إطلاق') : tr('فرود', 'Landing', 'هبوط')) + '</span>' +
      '<span class="kbx-st">' + esc(statusLabel(e.status)) + '</span>' +
      '<span class="kbx-cd' + (exactish(e) ? '' : ' approx') + '" data-kbx-cd="' + esc(e.id) + '">' + esc(cdText(e, now)) + '</span></div>' +
      '<h4><bdi>' + esc(evTitle(e)) + '</bdi></h4>' +
      '<p class="kbx-sub"><bdi>' + esc(sub.join(' · ')) + '</bdi></p>' +
      '<p class="kbx-time">' + esc(timeLine(e)) + ' <span class="kbx-prec">' + esc(precLabel(e)) + '</span></p>' +
      (e.kind === 'landing' && e.launch ? '<p class="kbx-link-l">' + esc(tr('پرتاب مرتبط: ', 'Linked launch: ', 'الإطلاق المرتبط: ')) + '<bdi>' + esc(evTitle(e.launch)) + '</bdi></p>' : '') +
      '<div class="kbx-acts">' +
      btn('star', ICON.star, w ? tr('حذف از پیگیری', 'Unwatch', 'إلغاء المتابعة') : tr('پیگیری', 'Watch', 'متابعة'), w ? ' on' : '') +
      (e.prec !== 'tbd' && e.prec !== 'after' ? btn('ics', ICON.cal, tr('تقویم (ics)', 'Calendar (ics)', 'التقويم (ics)')) + btn('gcal', ICON.cal, tr('گوگل‌کلندر', 'Google Calendar', 'تقويم Google')) : '') +
      (e.pad ? btn('go', ICON.map, tr('روی نقشه', 'On map', 'على الخريطة')) : '') +
      (hasArc ? btn('arc', ICON.arc, tr('مسیر', 'Arc', 'المسار')) : '') +
      (weatherable ? btn('wx', ICON.wx, tr('هوای پایگاه', 'Site weather', 'طقس الموقع')) : '') +
      (/^https?:\/\//.test(e.stream) ? '<a class="kbx-act" href="' + esc(e.stream) + '" target="_blank" rel="noopener noreferrer">' + ICON.play + '<span>' + esc(e.streamKind === 'channel' ? tr('کانال رسمی', 'Official channel', 'القناة الرسمية') : tr('پخش', 'Watch', 'بث')) + '</span></a>' : '') +
      '</div><div class="kbx-wx" data-wx-for="' + esc(e.id) + '">' + (S.wx[wxKey(e)] && S.wx[wxKey(e)].shown ? wxHtml(e) : '') + '</div></article>';
  }
  function btn(act, ic, label, cls) { return '<button type="button" class="kbx-act' + (cls || '') + '" data-act="' + act + '" aria-label="' + esc(label) + '">' + ic + '<span>' + esc(label) + '</span></button>'; }

  function onDrawerInput(ev) {
    var f = ev.target.getAttribute && ev.target.getAttribute('data-f');
    if (f) {
      if (ev.target.type === 'checkbox') S.ui[f] = ev.target.checked; else S.ui[f] = ev.target.value;
      saveUi();
      if (f === 'arcs') { drawArcs(); }
      if (f === 'q') { clearTimeout(S.qT); S.qT = setTimeout(function () { var p = ev.target.selectionStart; renderDrawer(); var q = $('.kbx-q', drawer); if (q) { q.focus(); try { q.setSelectionRange(p, p); } catch (e) {} } }, 220); return; }
      renderDrawer();
    }
    var sv = ev.target.getAttribute && ev.target.getAttribute('data-sf');
    if (sv) { S.ui[sv] = ev.target.value; if (sv === 'horizon') S.ui.horizon = +ev.target.value; saveUi(); renderDrawer(); }
  }
  function onDrawerClick(ev) {
    var t = ev.target.closest('[data-tab],[data-act],[data-kind],[data-pick]');
    if (!t) return;
    if (t.hasAttribute('data-tab')) { S.ui.tab = t.getAttribute('data-tab'); saveUi(); renderDrawer(); return; }
    if (t.hasAttribute('data-kind')) { S.ui.kind = t.getAttribute('data-kind'); saveUi(); renderDrawer(); return; }
    if (t.hasAttribute('data-pick')) { var p = t.getAttribute('data-pick').split(':'); S.ui.tab = 'up'; S.ui.country = ''; S.ui.prov = ''; S.ui[p[0]] = p.slice(1).join(':'); S.ui.vague = true; saveUi(); renderDrawer(); return; }
    var act = t.getAttribute('data-act'), cardEl = t.closest('.kbx-card'), e = cardEl ? S.byId[cardEl.getAttribute('data-id')] : null;
    if (act === 'close') return closeDrawer();
    if (act === 'ics-all') return downloadIcs(filtered().filter(function (x) { return x.prec !== 'tbd' && x.prec !== 'after'; }), 'keyban-events.ics');
    if (act === 'notify') return askNotify();
    if (act === 'png') return makeImage(false);
    if (act === 'share') return makeImage(true);
    if (act === 'copy') return copySummary(t);
    if (!e) return;
    if (act === 'star') { var i = S.watch.indexOf(e.id); if (i > -1) S.watch.splice(i, 1); else S.watch.push(e.id); lss('kbx_watch', S.watch); renderDrawer(); toast(i > -1 ? tr('از فهرست پیگیری حذف شد', 'Removed from watchlist', 'أزيل من المتابعة') : tr('به فهرست پیگیری افزوده شد', 'Added to watchlist', 'أضيف إلى المتابعة')); return; }
    if (act === 'ics') return downloadIcs([e], 'keyban-' + (e.kind) + '.ics');
    if (act === 'gcal') { W.open(gcalUrl(e), '_blank', 'noopener'); return; }
    if (act === 'go') return goTo(e);
    if (act === 'arc') return focusArc(e);
    if (act === 'wx') return toggleWeather(e);
  }

  function goTo(e) {
    var m = ensureMap(); if (!m || !e.pad) return;
    if (W.matchMedia('(max-width:760px)').matches) closeDrawer();
    if (e.kind === 'launch' && e.site && typeof W.openDetailById === 'function') { try { W.openDetailById(e.site.id, 'site'); } catch (x) {} }
    else if (e.kind === 'landing' && e.rec && typeof W.openDetail === 'function') { try { W.openDetail({ kind: 'recovery', cat: 'recovery', o: e.rec }); } catch (x) {} }
    m.flyTo({ center: [e.pad.lon, e.pad.lat], zoom: Math.max(m.getZoom(), 6), duration: 1100 });
  }

  /* ---------- ICS ---------- */
  function icsEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
  function icsDate(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsDay(ms) { return new Date(ms).toISOString().slice(0, 10).replace(/-/g, ''); }
  function fold(line) {
    var out = [], cur = '', n = 0, enc = W.TextEncoder ? new TextEncoder() : null;
    Array.from(line).forEach(function (ch) {
      var b = enc ? enc.encode(ch).length : (ch.charCodeAt(0) > 127 ? 3 : 1);
      if (n + b > 73) { out.push(cur); cur = ' '; n = 1; }
      cur += ch; n += b;
    });
    out.push(cur); return out.join('\r\n');
  }
  function downloadIcs(list, file) {
    if (!list.length) { toast(tr('رویدادی برای افزودن نیست', 'Nothing to add', 'لا شيء لإضافته')); return; }
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KEYBAN//Space events//FA', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(tr('رویدادهای فضایی کیبان', 'KEYBAN space events', 'أحداث كيبان الفضائية'))];
    var stamp = icsDate(Date.now());
    list.forEach(function (e) {
      L.push('BEGIN:VEVENT', 'UID:' + icsEsc(e.id.replace(/[^\w:-]/g, '')) + '@keyban', 'DTSTAMP:' + stamp);
      if (exactish(e) || e.prec === 'hour') { L.push('DTSTART:' + icsDate(e.net), 'DTEND:' + icsDate(e.net + (e.kind === 'launch' ? HOUR : 20 * MIN))); }
      else { L.push('DTSTART;VALUE=DATE:' + icsDay(e.net), 'DTEND;VALUE=DATE:' + icsDay(e.net + DAY)); }
      L.push('SUMMARY:' + icsEsc((e.kind === 'launch' ? tr('پرتاب: ', 'Launch: ', 'إطلاق: ') : tr('فرود: ', 'Landing: ', 'هبوط: ')) + evTitle(e)));
      if (evPlace(e)) L.push('LOCATION:' + icsEsc(evPlace(e)));
      L.push('DESCRIPTION:' + icsEsc([evVehicle(e), e.prov, precLabel(e), statusLabel(e.status), tr('منبع: Launch Library 2 / کیبان. زمان ممکن است تغییر کند.', 'Source: Launch Library 2 / KEYBAN. Times may change.', 'المصدر: Launch Library 2 / كيبان. قد تتغير الأوقات.')].filter(Boolean).join('\n')));
      if (/^https?:\/\//.test(e.stream)) L.push('URL:' + e.stream);
      if (exactish(e)) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(evTitle(e)), 'TRIGGER:-PT30M', 'END:VALARM');
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    var blob = new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    saveBlob(blob, file);
  }
  function saveBlob(blob, file) {
    var a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; D.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- notifications & toast ---------- */
  function notifyLabel() {
    if (!('Notification' in W)) return tr('اعلان در این مرورگر پشتیبانی نمی‌شود', 'Notifications unsupported', 'الإشعارات غير مدعومة');
    if (Notification.permission === 'granted') return tr('یادآوری پیگیری‌شده‌ها فعال است', 'Watchlist reminders on', 'تذكيرات المتابعة مفعّلة');
    if (Notification.permission === 'denied') return tr('اعلان مرورگر مسدود است', 'Notifications blocked', 'الإشعارات محظورة');
    return tr('فعال‌سازی یادآوری (۶۰ و ۱۰ دقیقه پیش)', 'Enable reminders (60 & 10 min)', 'تفعيل التذكير (60 و10 دقائق)');
  }
  function askNotify() {
    if (!('Notification' in W)) return toast(notifyLabel());
    if (Notification.permission === 'default') Notification.requestPermission().then(function () { renderDrawer(); toast(notifyLabel()); });
    else toast(notifyLabel() + ' — ' + tr('یادآوری فقط وقتی این صفحه باز است کار می‌کند.', 'Reminders work while this page is open.', 'تعمل التذكيرات أثناء فتح هذه الصفحة.'));
  }
  function checkReminders() {
    var now = Date.now(), changed = false;
    S.watch.forEach(function (id) {
      var e = S.byId[id]; if (!e || !exactish(e)) return;
      [60, 10].forEach(function (mins) {
        var left = e.net - now, k = id + '|' + mins + '|' + e.net;
        if (left > 0 && left <= mins * MIN && !S.fired[k]) {
          S.fired[k] = now; changed = true;
          var msg = evTitle(e) + ' — ' + tr('حدود ' + num(Math.ceil(left / MIN)) + ' دقیقه دیگر', 'in ~' + Math.ceil(left / MIN) + ' min', 'خلال ~' + Math.ceil(left / MIN) + ' دقيقة');
          toast(msg, 9000);
          try { if ('Notification' in W && Notification.permission === 'granted') new Notification(e.kind === 'launch' ? tr('پرتاب نزدیک است', 'Launch soon', 'إطلاق قريب') : tr('فرود نزدیک است', 'Landing soon', 'هبوط قريب'), { body: msg, tag: k }); } catch (x) {}
        }
      });
    });
    if (changed) lss('kbx_fired', S.fired);
  }
  var toastEl, toastT;
  function toast(msg, ms) {
    if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'kbx-toast'; toastEl.setAttribute('role', 'status'); D.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.dir = lang() === 'en' ? 'ltr' : 'rtl'; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 3200);
  }

  /* ---------- active site markers ----------
     v51: a ring is drawn only for a launch whose KEYBAN site is known, ACTIVE, and whose site layer is
     switched on, so it always surrounds a visible base pin. Placed on the site's own coordinates (the pin),
     not the LL2 pad. One thin compositor-only ripple (transform/opacity), no static "3-day" circle, and the
     element is only touched when its stage really changes (rewriting className restarted the animation). */
  var pulses = {};
  function stageOf(e, now) {
    var left = e.net - now;
    if (left <= 0) return left > -30 * MIN ? 's0' : '';
    if (left <= HOUR && exactish(e)) return 's1';
    if (left <= DAY) return 's24';
    return '';
  }
  function siteLayerOn() {
    var f = W.KEYBAN_MAP_FILTERS;
    if (f && typeof f === 'object') return !!f.site;
    try { var j = JSON.parse(localStorage.getItem('orbita_map_filters_v2') || 'null'); if (j && typeof j === 'object') return !!j.site; } catch (x) {}
    return true;
  }
  function pulseSite(e) {
    var s = e.site;
    if (!s || s.status !== 'active') return null;
    var lat = +s.lat, lon = +s.lon;
    if (!isFinite(lat) || !isFinite(lon)) return null;
    return { lat: lat, lon: lon, id: s.id || (lat.toFixed(3) + ',' + lon.toFixed(3)) };
  }
  function updatePulses() {
    var m = ensureMap(); if (!m || !W.maplibregl) return;
    var now = Date.now(), want = {};
    if (siteLayerOn()) S.events.filter(function (e) { return e.kind === 'launch' && (exactish(e) || e.prec === 'hour' || e.prec === 'day') && stageOf(e, now); })
      .slice(0, 8).forEach(function (e) {
        var ps = pulseSite(e); if (!ps || want[ps.id]) return;
        want[ps.id] = { e: e, ps: ps };
      });
    Object.keys(pulses).forEach(function (k) { if (!want[k]) { pulses[k].m.remove(); delete pulses[k]; } });
    Object.keys(want).forEach(function (k) {
      var e = want[k].e, ps = want[k].ps, st = stageOf(e, now), p = pulses[k];
      if (!p) {
        var host = D.createElement('div'); host.className = 'kbx-pulse-host'; host.setAttribute('aria-hidden', 'true');
        var el = D.createElement('div'); el.className = 'kbx-pulse'; el.innerHTML = '<i></i><i></i><b></b>'; host.appendChild(el);
        p = pulses[k] = { el: el, lab: el.querySelector('b'), cls: '', m: new W.maplibregl.Marker({ element: host, anchor: 'center' }).setLngLat([ps.lon, ps.lat]).addTo(m) };
      }
      var cls = 'kbx-pulse ' + st + ' s-' + e.status + (REDUCED ? ' still' : '');
      if (cls !== p.cls) { p.el.className = cls; p.cls = cls; }
      var txt = st === 's1' || st === 's0' ? cdText(e, now) : '';
      if (p.lab.textContent !== txt) p.lab.textContent = txt;
      p.e = e;
    });
  }

  /* ---------- launch -> landing arcs ---------- */
  var ARC_SRC = 'kbx-arcs', DOT_SRC = 'kbx-arc-dots', arcTimer = 0, arcFocus = '';
  function arcPair(e) {
    var land = e.kind === 'landing' ? e : null, L = e.kind === 'landing' ? e.launch : e;
    if (!land) { land = S.events.filter(function (x) { return x.kind === 'landing' && x.launch === e && x.pad; })[0]; }
    if (!land || !L || !land.pad || !L.pad) return null;
    var d = Math.abs(land.pad.lat - L.pad.lat) + Math.abs(land.pad.lon - L.pad.lon);
    if (d < 0.02) return null;
    return { L: L, R: land };
  }
  function gc(a, b, n) {
    var r = Math.PI / 180, la1 = a[1] * r, lo1 = a[0] * r, la2 = b[1] * r, lo2 = b[0] * r;
    var dd = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la2 - la1) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo2 - lo1) / 2), 2)));
    if (!dd) return [a, b];
    var pts = [], prev = null;
    for (var i = 0; i <= n; i++) {
      var f = i / n, A = Math.sin((1 - f) * dd) / Math.sin(dd), B = Math.sin(f * dd) / Math.sin(dd);
      var x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2), y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2), z = A * Math.sin(la1) + B * Math.sin(la2);
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / r, lon = Math.atan2(y, x) / r;
      if (prev != null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; }
      prev = lon; pts.push([lon, lat]);
    }
    return pts;
  }
  function arcFeatures() {
    if (!S.ui.arcs && !arcFocus) return [];
    var now = Date.now(), out = [], seen = {};
    S.events.forEach(function (e) {
      if (e.kind !== 'landing') return;
      var p = arcPair(e); if (!p) return;
      var within = p.L.net - now < 7 * DAY && p.L.net > now - 3 * HOUR;
      if (!(arcFocus === e.id || (S.ui.arcs && within))) return;
      var k = p.L.id + '>' + p.R.recName; if (seen[k]) return; seen[k] = 1;
      out.push({ type: 'Feature', properties: { id: e.id, cap: p.R.est === 'capsule' ? 1 : 0, focus: arcFocus === e.id ? 1 : 0 }, geometry: { type: 'LineString', coordinates: gc([p.L.pad.lon, p.L.pad.lat], [p.R.pad.lon, p.R.pad.lat], 64) } });
    });
    return out.slice(0, 8);
  }
  function ensureArcLayers(m) {
    if (!m.isStyleLoaded || !m.getStyle()) return false;
    if (!m.getSource(ARC_SRC)) {
      m.addSource(ARC_SRC, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addSource(DOT_SRC, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      var before = m.getLayer('orbita-data-cluster-shadow') ? 'orbita-data-cluster-shadow' : (m.getLayer('orbita-data-marker-icons') ? 'orbita-data-marker-icons' : undefined);
      m.addLayer({ id: 'kbx-arc-glow', type: 'line', source: ARC_SRC, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['==', ['get', 'cap'], 1], '#a78bfa', '#f2c649'], 'line-width': ['case', ['==', ['get', 'focus'], 1], 9, 6], 'line-opacity': 0.18, 'line-blur': 2 } }, before);
      m.addLayer({ id: 'kbx-arc', type: 'line', source: ARC_SRC, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['==', ['get', 'cap'], 1], '#c4b5fd', '#f6d78f'], 'line-width': ['case', ['==', ['get', 'focus'], 1], 2.6, 1.8], 'line-dasharray': [2, 2.2], 'line-opacity': 0.92 } }, before);
      m.addLayer({ id: 'kbx-arc-dot', type: 'circle', source: DOT_SRC, paint: { 'circle-radius': 4, 'circle-color': '#fff6d8', 'circle-stroke-color': '#f2c649', 'circle-stroke-width': 2, 'circle-opacity': 0.95 } }, before);
    }
    return true;
  }
  /* v51: the moving dot re-published GeoJSON every 90 ms, forcing a full map redraw ~11x/s even when the
     map was idle (worst with all layers on). Arcs are now static; only an arc the user focused gets a short
     animated dot (max 12 s, ~20 fps, paused while the camera moves), then it rests at the landing point. */
  var arcFeats = [], arcRaf = 0, arcUntil = 0, arcLastStep = 0, arcT0 = 0;
  function stopArcAnim() { if (arcRaf) cancelAnimationFrame(arcRaf); arcRaf = 0; }
  function setArcDots(f) {
    var mm = ensureMap(), src = mm && mm.getSource(DOT_SRC); if (!src) return;
    var focused = arcFeats.filter(function (a) { return a.properties.focus; });
    src.setData({ type: 'FeatureCollection', features: focused.map(function (a) { var c = a.geometry.coordinates, i = Math.min(c.length - 1, Math.round(f * (c.length - 1))); return { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: c[i] } }; }) });
  }
  function drawArcs() {
    var m = ensureMap(); if (!m) return;
    try { if (!ensureArcLayers(m)) return; } catch (x) { return; }
    arcFeats = arcFeatures();
    m.getSource(ARC_SRC).setData({ type: 'FeatureCollection', features: arcFeats });
    stopArcAnim(); clearInterval(arcTimer);
    var hasFocus = arcFeats.some(function (a) { return a.properties.focus; });
    if (!hasFocus || REDUCED) { setArcDots(1); return; }
    arcT0 = performance.now(); arcUntil = arcT0 + 12000; arcLastStep = 0;
    function step(now) {
      arcRaf = 0;
      if (D.hidden || now > arcUntil) { setArcDots(1); return; }
      var mm = ensureMap();
      if (mm && !(mm.isMoving && mm.isMoving()) && now - arcLastStep >= 50) { arcLastStep = now; setArcDots(((now - arcT0) / 4200) % 1); }
      arcRaf = requestAnimationFrame(step);
    }
    arcRaf = requestAnimationFrame(step);
  }
  function focusArc(e) {
    var p = arcPair(e); if (!p) return;
    arcFocus = p.R.id; drawArcs();
    var m = ensureMap(); if (!m) return;
    if (W.matchMedia('(max-width:760px)').matches) closeDrawer();
    var c = gc([p.L.pad.lon, p.L.pad.lat], [p.R.pad.lon, p.R.pad.lat], 32), mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
    c.forEach(function (q) { mnx = Math.min(mnx, q[0]); mny = Math.min(mny, q[1]); mxx = Math.max(mxx, q[0]); mxy = Math.max(mxy, q[1]); });
    var wide = !W.matchMedia('(max-width:760px)').matches && S.open;
    m.fitBounds([[mnx, mny], [mxx, mxy]], { padding: { top: 90, bottom: 110, left: 60, right: wide ? 470 : 60 }, maxZoom: 7, duration: 1200 });
    toast(tr('مسیر نمادین پرتاب تا فرود؛ مسیر واقعی پرواز نیست.', 'Symbolic launch-to-landing arc, not the real flight path.', 'مسار رمزي من الإطلاق إلى الهبوط، وليس مسار الطيران الفعلي.'), 4500);
  }

  /* ---------- weather (Open-Meteo) ---------- */
  var WX_VARS = 'temperature_2m,precipitation_probability,precipitation,cloud_cover,cloud_cover_low,wind_speed_10m,wind_gusts_10m,wind_direction_10m,weather_code,cape,visibility';
  function wxKey(e) { return e.pad ? e.pad.lat.toFixed(2) + ',' + e.pad.lon.toFixed(2) : ''; }
  function loadWx(e) {
    var k = wxKey(e), c = S.wx[k];
    if (c && (c.data || c.loading) && Date.now() - c.t < 45 * MIN) return c.loading || Promise.resolve(c);
    var cached = ls('kbx_wx_' + k, null);
    if (cached && Date.now() - cached.t < 45 * MIN) { S.wx[k] = { t: cached.t, data: cached.data, shown: c && c.shown }; return Promise.resolve(S.wx[k]); }
    var base = OPEN_METEO + '?latitude=' + e.pad.lat.toFixed(4) + '&longitude=' + e.pad.lon.toFixed(4) + '&wind_speed_unit=kmh&timezone=UTC&forecast_days=16';
    var entry = S.wx[k] = { t: Date.now(), shown: c && c.shown };
    entry.loading = fetchJSON(base + '&hourly=' + WX_VARS + ',wind_speed_250hPa&current=temperature_2m,wind_speed_10m,wind_gusts_10m,cloud_cover,weather_code,precipitation')
      .catch(function () { return fetchJSON(base + '&hourly=' + WX_VARS + '&current=temperature_2m,wind_speed_10m,wind_gusts_10m,cloud_cover,weather_code,precipitation'); })
      .then(function (j) { entry.data = j; entry.loading = null; entry.t = Date.now(); lss('kbx_wx_' + k, { t: entry.t, data: j }); return entry; })
      .catch(function () { entry.err = true; entry.loading = null; return entry; });
    return entry.loading;
  }
  function wxAt(e) {
    var c = S.wx[wxKey(e)]; if (!c || !c.data || !c.data.hourly) return null;
    var H = c.data.hourly, times = H.time.map(function (s) { return Date.parse(s + 'Z'); });
    var target = e.net, idx = -1, best = 1e15;
    times.forEach(function (tm, i) { var d = Math.abs(tm - target); if (d < best) { best = d; idx = i; } });
    if (idx < 0 || best > 90 * MIN) return { outOfRange: true };
    function v(name, i) { return H[name] ? H[name][i] : null; }
    var rng = e.prec === 'exact' ? [idx - 1, idx + 1] : e.prec === 'hour' ? [idx - 2, idx + 2] : [idx - 11, idx + 12];
    rng[0] = Math.max(0, rng[0]); rng[1] = Math.min(times.length - 1, rng[1]);
    function mx(name) { var m = null; for (var i = rng[0]; i <= rng[1]; i++) { var x = v(name, i); if (x != null && (m == null || x > m)) m = x; } return m; }
    function mn(name) { var m = null; for (var i = rng[0]; i <= rng[1]; i++) { var x = v(name, i); if (x != null && (m == null || x < m)) m = x; } return m; }
    var codes = []; for (var i = rng[0]; i <= rng[1]; i++) codes.push(v('weather_code', i));
    return {
      hour: times[idx], wide: e.prec !== 'exact' && e.prec !== 'hour', temp: v('temperature_2m', idx), wind: mx('wind_speed_10m'), gust: mx('wind_gusts_10m'), dir: v('wind_direction_10m', idx),
      pop: mx('precipitation_probability'), rain: mx('precipitation'), cloud: mx('cloud_cover'), low: mx('cloud_cover_low'), cape: mx('cape'), vis: mn('visibility'), upper: mx('wind_speed_250hPa'),
      storm: codes.some(function (c) { return c >= 95; }), code: v('weather_code', idx)
    };
  }
  function wxVerdict(x) {
    var red = [], amb = [];
    function R(c, m) { if (c) red.push(m); } function A(c, m) { if (c) amb.push(m); }
    R(x.storm, tr('احتمال رعدوبرق', 'Thunderstorm risk', 'احتمال عاصفة رعدية'));
    R(x.cape != null && x.cape >= 1000, tr('ناپایداری شدید جو (CAPE بالا)', 'Strong instability (high CAPE)', 'عدم استقرار قوي (CAPE مرتفع)'));
    R(x.gust != null && x.gust >= 55, tr('تندباد سطح زمین', 'Strong surface gusts', 'هبات أرضية قوية'));
    R(x.wind != null && x.wind >= 45, tr('باد پایدار شدید', 'Strong sustained wind', 'رياح قوية مستمرة'));
    A(x.gust != null && x.gust >= 40 && x.gust < 55, tr('تندباد مرزی', 'Marginal gusts', 'هبات حدّية'));
    A(x.cape != null && x.cape >= 300 && x.cape < 1000, tr('ناپایداری متوسط جو', 'Moderate instability', 'عدم استقرار متوسط'));
    A(x.pop != null && x.pop >= 50, tr('احتمال بارش', 'Precipitation likely', 'هطول محتمل'));
    A(x.rain != null && x.rain >= 0.5, tr('بارش در بازه', 'Rain in window', 'أمطار ضمن النافذة'));
    A(x.cloud != null && x.cloud >= 85, tr('ابر ضخیم', 'Thick cloud', 'غيوم كثيفة'));
    A(x.upper != null && x.upper >= 150, tr('باد شدید ارتفاع بالا (۲۵۰ هکتوپاسکال)', 'Strong upper-level wind (250 hPa)', 'رياح علوية قوية (250 هكتوباسكال)'));
    A(x.vis != null && x.vis < 3000, tr('دید کم', 'Low visibility', 'رؤية منخفضة'));
    return { level: red.length ? 'red' : amb.length ? 'amber' : 'green', reasons: red.concat(amb) };
  }
  function windDir(d) { if (d == null) return ''; var fa = ['شمال', 'شمال‌شرق', 'شرق', 'جنوب‌شرق', 'جنوب', 'جنوب‌غرب', 'غرب', 'شمال‌غرب'], en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], ar = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب']; var i = Math.round(d / 45) % 8; return tr(fa[i], en[i], ar[i]); }
  function wxHtml(e) {
    var c = S.wx[wxKey(e)];
    if (!c || c.loading) return '<p class="kbx-wx-load">' + esc(tr('در حال دریافت پیش‌بینی…', 'Loading forecast…', 'جارٍ تحميل التوقعات…')) + '</p>';
    if (c.err || !c.data) return '<p class="kbx-wx-err">' + esc(tr('پیش‌بینی هوا اکنون در دسترس نیست.', 'Forecast unavailable right now.', 'التوقعات غير متاحة الآن.')) + '</p>';
    var cur = c.data.current || {}, h = '';
    if (cur.temperature_2m != null) h += '<p class="kbx-wx-now"><b>' + esc(tr('اکنون:', 'Now:', 'الآن:')) + '</b> ' + num(Math.round(cur.temperature_2m)) + '°C · ' + esc(tr('باد ', 'wind ', 'رياح ')) + num(Math.round(cur.wind_speed_10m)) + ' km/h · ' + esc(tr('ابر ', 'cloud ', 'غيوم ')) + num(Math.round(cur.cloud_cover)) + '%</p>';
    var x = wxAt(e);
    if (!x || x.outOfRange) {
      h += '<p class="kbx-wx-note">' + esc(e.net - Date.now() > 15 * DAY ? tr('پیش‌بینی برای زمان پرتاب هنوز در دسترس نیست (بیش از ۱۶ روز).', 'Launch-time forecast not available yet (beyond 16 days).', 'لا تتوفر توقعات وقت الإطلاق بعد (أكثر من 16 يومًا).') : tr('پیش‌بینی برای این ساعت در دسترس نیست.', 'No forecast for this hour.', 'لا توجد توقعات لهذه الساعة.')) + '</p>';
    } else {
      var v = wxVerdict(x), lv = { green: tr('مناسب', 'Favourable', 'مناسب'), amber: tr('مرزی', 'Marginal', 'حدّي'), red: tr('نامناسب', 'Unfavourable', 'غير مناسب') }[v.level];
      h += '<div class="kbx-wx-grid"><div class="kbx-wx-v ' + v.level + '"><b>' + esc(lv) + '</b><small>' + esc(x.wide ? tr('بازهٔ روز پرتاب', 'Launch-day range', 'نطاق يوم الإطلاق') : tr('حوالی زمان پرتاب', 'Around launch time', 'حول وقت الإطلاق')) + '</small></div>' +
        '<dl>' + cell(tr('دما', 'Temp', 'الحرارة'), x.temp != null ? num(Math.round(x.temp)) + '°C' : '—') +
        cell(tr('باد / تندباد', 'Wind / gust', 'رياح / هبات'), (x.wind != null ? num(Math.round(x.wind)) : '—') + ' / ' + (x.gust != null ? num(Math.round(x.gust)) : '—') + ' km/h' + (x.dir != null ? ' ' + windDir(x.dir) : '')) +
        cell(tr('احتمال بارش', 'Precip. chance', 'احتمال الهطول'), x.pop != null ? num(x.pop) + '%' : '—') +
        cell(tr('پوشش ابر', 'Cloud cover', 'الغطاء السحابي'), x.cloud != null ? num(Math.round(x.cloud)) + '%' : '—') +
        cell(tr('ناپایداری (CAPE)', 'Instability (CAPE)', 'عدم الاستقرار (CAPE)'), x.cape != null ? num(Math.round(x.cape)) + ' J/kg' : '—') +
        (x.upper != null ? cell(tr('باد ۲۵۰ هکتوپاسکال', 'Wind 250 hPa', 'رياح 250 هكتوباسكال'), num(Math.round(x.upper)) + ' km/h') : '') + '</dl></div>' +
        (v.reasons.length ? '<p class="kbx-wx-why">' + esc(v.reasons.join(' · ')) + '</p>' : '');
    }
    h += '<p class="kbx-wx-src">' + esc(tr('پیش‌بینی عمومی مدل‌های جهانی از Open-Meteo برای مختصات پایگاه؛ شاخص بالا تقریبی است و جای گزارش رسمی هواشناسی پرتاب را نمی‌گیرد. هر پرتابگر معیارهای خودش را دارد.',
      'General global-model forecast from Open-Meteo for the site coordinates. The rating is indicative and does not replace the official launch weather forecast; each vehicle has its own criteria.',
      'توقعات عامة من نماذج عالمية عبر Open-Meteo لإحداثيات الموقع. التقييم تقريبي ولا يغني عن توقعات الطقس الرسمية للإطلاق؛ لكل صاروخ معاييره.')) + '</p>';
    return h;
  }
  function cell(k, v) { return '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>'; }
  function toggleWeather(e) {
    var k = wxKey(e); S.wx[k] = S.wx[k] || { t: 0 };
    var box = $('[data-wx-for="' + CSS.escape(e.id) + '"]', drawer);
    S.wx[k].shown = !S.wx[k].shown;
    if (!S.wx[k].shown) { if (box) box.innerHTML = ''; return; }
    if (box) box.innerHTML = wxHtml(e);
    loadWx(e).then(function () { var b = $('[data-wx-for="' + CSS.escape(e.id) + '"]', drawer); if (b && S.wx[k].shown) b.innerHTML = wxHtml(e); });
  }
  function autoWeatherToday() {
    todayEvents().filter(function (e) { return e.kind === 'launch' && e.pad && e.prec !== 'month' && e.prec !== 'tbd'; }).slice(0, 4).forEach(function (e) {
      var k = wxKey(e); S.wx[k] = S.wx[k] || { t: 0 }; S.wx[k].shown = true;
      loadWx(e).then(function () { var b = $('[data-wx-for="' + CSS.escape(e.id) + '"]', drawer); if (b) b.innerHTML = wxHtml(e); });
    });
  }

  /* ---------- daily summary ---------- */
  function todayEvents() {
    var now = Date.now(), end = now + 36 * HOUR;
    return S.events.filter(function (e) { return e.prec !== 'month' && e.prec !== 'tbd' && e.prec !== 'after' && e.net > now - 6 * HOUR && e.net < end; });
  }
  function recentChanges() {
    var ev = (S.history && S.history.events) || [], now = Date.now();
    var names = {}; S.events.forEach(function (e) { if (e.ll2) names[e.ll2] = e; });
    return ev.filter(function (x) { return x.detected_utc && now - Date.parse(x.detected_utc) < 3 * DAY && names[x.ll2_id] && (x.old_net || x.new_net); })
      .slice(-6).reverse().map(function (x) { return { e: names[x.ll2_id], dir: x.direction, oldN: Date.parse(x.old_net), newN: Date.parse(x.new_net) }; });
  }
  function renderToday() {
    var now = Date.now(), list = todayEvents(), wk = S.events.filter(function (e) { return e.net > now && e.net < now + 7 * DAY && e.prec !== 'month' && e.prec !== 'tbd' && e.prec !== 'after'; });
    var nL = wk.filter(function (e) { return e.kind === 'launch'; }).length, nR = wk.filter(function (e) { return e.kind === 'landing'; }).length;
    var countries = {}; wk.forEach(function (e) { if (e.kind === 'launch' && e.country) countries[e.country] = 1; });
    var h = '<section class="kbx-today"><p class="kbx-date">' + esc(fmt(now, { weekday: 'long' }) + ' · ' + fmt(now, { day: 'numeric', month: 'long', year: 'numeric' })) + '</p>' +
      '<div class="kbx-kpis">' + kpi(num(list.filter(function (e) { return e.kind === 'launch'; }).length), tr('پرتاب تا ۳۶ ساعت آینده', 'launches next 36 h', 'إطلاقات خلال 36 ساعة')) +
      kpi(num(nL), tr('پرتاب در ۷ روز آینده', 'launches in 7 days', 'إطلاقات خلال 7 أيام')) + kpi(num(nR), tr('فرود در ۷ روز آینده', 'landings in 7 days', 'هبوط خلال 7 أيام')) +
      kpi(num(Object.keys(countries).length), tr('کشور پرتاب‌کننده در هفته', 'launch countries this week', 'دول الإطلاق هذا الأسبوع')) + '</div>' +
      '<div class="kbx-tools"><button type="button" data-act="png">' + esc(tr('ساخت تصویر خلاصه', 'Create summary image', 'إنشاء صورة الملخص')) + '</button>' +
      '<button type="button" data-act="share">' + esc(tr('اشتراک‌گذاری', 'Share', 'مشاركة')) + '</button>' +
      '<button type="button" data-act="copy">' + esc(tr('کپی متن خلاصه', 'Copy text', 'نسخ النص')) + '</button></div>';
    h += '<h3 class="kbx-day">' + esc(tr('امروز و ۳۶ ساعت آینده', 'Today and the next 36 hours', 'اليوم والـ36 ساعة القادمة')) + '</h3>';
    h += list.length ? '<div class="kbx-list">' + list.map(card).join('') + '</div>' : '<p class="kbx-empty">' + esc(tr('در ۳۶ ساعت آینده رویداد زمان‌دار ثبت نشده است.', 'No timed events in the next 36 hours.', 'لا أحداث مؤقتة خلال 36 ساعة.')) + '</p>';
    var ch = recentChanges();
    if (ch.length) {
      h += '<h3 class="kbx-day">' + esc(tr('تغییرهای زمان‌بندی در ۷۲ ساعت گذشته', 'Schedule changes in the last 72 h', 'تغييرات الجدول خلال 72 ساعة')) + '</h3><ul class="kbx-changes">' +
        ch.map(function (c) { return '<li><bdi>' + esc(evTitle(c.e)) + '</bdi>: ' + esc(c.oldN ? fmt(c.oldN, { day: 'numeric', month: 'short' }) : '—') + ' ← ' + esc(c.newN ? fmt(c.newN, { day: 'numeric', month: 'short' }) : '—') + ' <small>' + esc(c.dir === 'later' ? tr('تأخیر', 'later', 'تأخير') : c.dir === 'earlier' ? tr('جلوتر', 'earlier', 'أبكر') : '') + '</small></li>'; }).join('') + '</ul>';
    }
    return h + footNote() + '</section>';
  }
  function kpi(v, l) { return '<div class="kbx-kpi"><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>'; }
  function summaryText() {
    var list = todayEvents(), lines = [tr('🚀 خلاصهٔ روزانهٔ فضایی کیبان', '🚀 KEYBAN daily space summary', '🚀 ملخص كيبان الفضائي اليومي') + ' — ' + fmt(Date.now(), { dateStyle: 'long' })];
    if (!list.length) lines.push(tr('در ۳۶ ساعت آینده رویداد زمان‌دار ثبت نشده است.', 'No timed events in the next 36 hours.', 'لا أحداث مؤقتة خلال 36 ساعة.'));
    list.slice(0, 10).forEach(function (e) { lines.push((e.kind === 'launch' ? '• ' + tr('پرتاب', 'Launch', 'إطلاق') : '• ' + tr('فرود', 'Landing', 'هبوط')) + ': ' + evTitle(e) + ' — ' + timeLine(e) + (evPlace(e) ? ' — ' + evPlace(e) : '')); });
    lines.push(tr('منبع: Launch Library 2 و کیبان؛ زمان‌ها ممکن است تغییر کند.', 'Source: Launch Library 2 & KEYBAN; times may change.', 'المصدر: Launch Library 2 وكيبان؛ قد تتغير الأوقات.'));
    lines.push(location.origin + location.pathname);
    return lines.join('\n');
  }
  function copySummary(btnEl) {
    var t = summaryText();
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(tr('متن خلاصه کپی شد', 'Summary copied', 'تم نسخ الملخص')); })
      .catch(function () { var ta = D.createElement('textarea'); ta.value = t; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); toast(tr('متن خلاصه کپی شد', 'Summary copied', 'تم نسخ الملخص')); } catch (x) {} ta.remove(); });
  }
  function wrapText(ctx, text, maxW) {
    var words = String(text).split(' '), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function makeImage(share) {
    var Wd = 1080, Ht = 1350, cv = D.createElement('canvas'); cv.width = Wd; cv.height = Ht;
    var ctx = cv.getContext('2d'), rtl = lang() !== 'en', font = '"Dana","Vazirmatn",Tahoma,sans-serif';
    var ready = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('800 60px Dana'), D.fonts.load('500 30px Dana')]).catch(function () {}) : Promise.resolve();
    ready.then(function () {
      var g = ctx.createLinearGradient(0, 0, Wd, Ht); g.addColorStop(0, '#0b1524'); g.addColorStop(1, '#123049');
      ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Ht);
      var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (var i = 0; i < 170; i++) { ctx.globalAlpha = .25 + rnd() * .6; ctx.fillStyle = i % 11 ? '#cfe3fb' : '#f2c649'; ctx.beginPath(); ctx.arc(rnd() * Wd, rnd() * 560, rnd() * 1.8 + .4, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      ctx.direction = rtl ? 'rtl' : 'ltr'; ctx.textAlign = rtl ? 'right' : 'left';
      var X = rtl ? Wd - 72 : 72, maxW = Wd - 144;
      ctx.fillStyle = '#4ec9d8'; ctx.font = '800 34px ' + font; ctx.fillText(tr('کیبان · دیده‌بان کیهان', 'KEYBAN', 'كيبان'), X, 110);
      ctx.fillStyle = '#e7f0fb'; ctx.font = '800 64px ' + font; ctx.fillText(tr('خلاصهٔ روزانهٔ فضایی', 'Daily space summary', 'الملخص الفضائي اليومي'), X, 200);
      ctx.fillStyle = '#8ba3c4'; ctx.font = '500 32px ' + font; ctx.fillText(fmt(Date.now(), { weekday: 'long' }) + ' · ' + fmt(Date.now(), { day: 'numeric', month: 'long', year: 'numeric' }), X, 255);
      var now0 = Date.now(), wk = S.events.filter(function (e) { return e.net > now0 && e.net < now0 + 7 * DAY && e.prec !== 'month' && e.prec !== 'tbd' && e.prec !== 'after'; });
      var kp = [[num(wk.filter(function (e) { return e.kind === 'launch'; }).length), tr('پرتاب در ۷ روز', 'launches · 7 days', 'إطلاق · 7 أيام')], [num(wk.filter(function (e) { return e.kind === 'landing'; }).length), tr('فرود در ۷ روز', 'landings · 7 days', 'هبوط · 7 أيام')],
        [num(countBy(wk, function (e) { return e.kind === 'launch' ? e.country : ''; }).length), tr('کشور پرتاب‌کننده', 'launch countries', 'دول الإطلاق')]];
      kp.forEach(function (k, i) { var bw = (Wd - 112 - 32) / 3, bx = rtl ? Wd - 56 - bw - i * (bw + 16) : 56 + i * (bw + 16); ctx.fillStyle = 'rgba(78,201,216,.10)'; roundRect(ctx, bx, 300, bw, 120, 22); ctx.fill();
        var cx = rtl ? bx + bw - 26 : bx + 26; ctx.fillStyle = '#4ec9d8'; ctx.font = '900 50px ' + font; ctx.fillText(k[0], cx, 362); ctx.fillStyle = '#9fb8d6'; ctx.font = '500 24px ' + font; ctx.fillText(k[1], cx, 400); });
      var list = todayEvents(), y = 470;
      if (list.length < 6) { var ids = {}; list.forEach(function (e) { ids[e.id] = 1; }); list = list.concat(wk.filter(function (e) { return !ids[e.id]; })); }
      list = list.slice(0, 5);
      if (!list.length) { ctx.fillStyle = '#e7f0fb'; ctx.font = '500 36px ' + font; ctx.fillText(tr('در ۳۶ ساعت آینده رویداد زمان‌دار ثبت نشده است.', 'No timed events in the next 36 hours.', 'لا أحداث مؤقتة خلال 36 ساعة.'), X, y + 40); }
      list.forEach(function (e) {
        ctx.fillStyle = 'rgba(255,255,255,.06)'; roundRect(ctx, 56, y, Wd - 112, 140, 24); ctx.fill();
        ctx.fillStyle = e.kind === 'launch' ? '#f2c649' : '#a78bfa'; roundRect(ctx, rtl ? Wd - 68 : 56, y, 12, 140, 6); ctx.fill();
        ctx.fillStyle = e.kind === 'launch' ? '#f2c649' : '#c4b5fd'; ctx.font = '700 26px ' + font;
        ctx.fillText((e.kind === 'launch' ? tr('پرتاب', 'Launch', 'إطلاق') : tr('فرود', 'Landing', 'هبوط')) + ' · ' + statusLabel(e.status), X - (rtl ? 24 : -24), y + 42);
        ctx.fillStyle = '#ffffff'; ctx.font = '800 36px ' + font;
        var t1 = wrapText(ctx, evTitle(e), maxW - 60)[0]; ctx.fillText(t1, X - (rtl ? 24 : -24), y + 86);
        ctx.fillStyle = '#9fb8d6'; ctx.font = '500 26px ' + font;
        ctx.fillText(wrapText(ctx, timeLine(e) + (evPlace(e) ? ' · ' + evPlace(e) : ''), maxW - 60)[0], X - (rtl ? 24 : -24), y + 122);
        y += 150;
      });
      ctx.fillStyle = '#8ba3c4'; ctx.font = '500 24px ' + font;
      ctx.fillText(tr('منبع: Launch Library 2 و کیبان · زمان‌ها ممکن است تغییر کند', 'Source: Launch Library 2 & KEYBAN · times may change', 'المصدر: Launch Library 2 وكيبان · قد تتغير الأوقات'), X, Ht - 90);
      ctx.fillStyle = '#4ec9d8'; ctx.fillText(location.host || 'espash.ir', X, Ht - 50);
      cv.toBlob(function (blob) {
        if (!blob) return;
        var file = 'keyban-daily-' + new Date().toISOString().slice(0, 10) + '.png';
        if (share && navigator.canShare && W.File) {
          var f = new File([blob], file, { type: 'image/png' });
          if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: tr('خلاصهٔ روزانهٔ فضایی', 'Daily space summary', 'الملخص الفضائي اليومي'), text: summaryText() }).catch(function () {}); return; }
        }
        if (share && navigator.share) { navigator.share({ title: tr('خلاصهٔ روزانهٔ فضایی', 'Daily space summary', 'الملخص الفضائي اليومي'), text: summaryText() }).catch(function () {}); return; }
        saveBlob(blob, file); toast(tr('تصویر خلاصه ذخیره شد', 'Summary image saved', 'تم حفظ صورة الملخص'));
      }, 'image/png');
    });
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /* ---------- statistics ---------- */
  function countBy(arr, f) { var m = {}; arr.forEach(function (x) { var k = f(x); if (k) m[k] = (m[k] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function bars(title, rows, label, pick, max) {
    rows = rows.slice(0, max || 10); if (!rows.length) return '';
    var top = rows[0][1];
    return '<section class="kbx-stat"><h3>' + esc(title) + '</h3><ol>' + rows.map(function (r) {
      return '<li' + (pick ? ' data-pick="' + esc(pick + ':' + r[0]) + '" role="button" tabindex="0"' : '') + '><span class="kbx-bl"><bdi>' + esc(label(r[0])) + '</bdi></span><span class="kbx-bar"><i style="width:' + Math.max(4, Math.round(r[1] / top * 100)) + '%"></i></span><b>' + num(r[1]) + '</b></li>';
    }).join('') + '</ol></section>';
  }
  function catName(c) {
    var m = { launch: ['پرتاب', 'Launch', 'الإطلاق'], propulsion: ['پیشران', 'Propulsion', 'الدفع'], agency: ['سازمان فضایی', 'Agency', 'وكالة'], satmaker: ['سازندهٔ ماهواره', 'Satellite makers', 'صنّاع الأقمار'], components: ['قطعات', 'Components', 'المكونات'], payloads: ['محموله', 'Payloads', 'الحمولات'], ground_services: ['خدمات زمینی', 'Ground services', 'خدمات أرضية'], inspace_services: ['خدمات در مدار', 'In-space services', 'خدمات مدارية'], university_space: ['دانشگاه', 'Universities', 'جامعات'], test_facility: ['آزمون', 'Test facilities', 'مرافق اختبار'], ground_station: ['ایستگاه زمینی', 'Ground stations', 'محطات أرضية'], mission_control: ['کنترل مأموریت', 'Mission control', 'التحكم بالمهام'] }[c];
    return m ? tr(m[0], m[1], m[2]) : c;
  }
  function companies() { return (W.DATA && Array.isArray(W.DATA.companies)) ? W.DATA.companies : []; }
  function compCountry(c) { return codeFromName(c.country) || ''; }
  function renderStats() {
    var hz = +S.ui.horizon || 120, now = Date.now();
    var L = S.events.filter(function (e) { return e.kind === 'launch' && e.net > now && e.net < now + hz * DAY; });
    var comp = companies(), cat = S.ui.scat || '';
    var C = cat ? comp.filter(function (c) { return c.cat === cat; }) : comp;
    var cats = countBy(comp, function (c) { return c.cat; });
    var h = '<div class="kbx-filters"><div class="kbx-row2"><label class="kbx-lab">' + esc(tr('بازهٔ پرتاب‌ها', 'Launch window', 'نافذة الإطلاق')) +
      '<select data-sf="horizon">' + [[7, tr('۷ روز', '7 days', '7 أيام')], [30, tr('۳۰ روز', '30 days', '30 يومًا')], [120, tr('۱۲۰ روز', '120 days', '120 يومًا')]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === hz ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="kbx-lab">' + esc(tr('دستهٔ نهادها', 'Entity category', 'فئة الجهات')) + '<select data-sf="scat"><option value="">' + esc(tr('همه', 'All', 'الكل')) + '</option>' + cats.map(function (c) { return '<option value="' + esc(c[0]) + '"' + (c[0] === cat ? ' selected' : '') + '>' + esc(catName(c[0])) + '</option>'; }).join('') + '</select></label></div></div>';
    h += '<div class="kbx-kpis">' + kpi(num(L.length), tr('پرتاب در بازه', 'launches in window', 'إطلاقات في النافذة')) + kpi(num(countBy(L, function (e) { return e.country; }).length), tr('کشور', 'countries', 'دول')) +
      kpi(num(countBy(L, function (e) { return e.prov; }).length), tr('ارائه‌دهنده', 'providers', 'مزودون')) + kpi(num(comp.length), tr('نهاد در کیبان', 'entities in KEYBAN', 'جهة في كيبان')) + '</div>';
    h += bars(tr('پرتاب‌های پیش رو به تفکیک کشور', 'Upcoming launches by country', 'الإطلاقات القادمة حسب الدولة'), countBy(L, function (e) { return e.country; }), countryName, 'country');
    h += bars(tr('ارائه‌دهنده‌های پرکار', 'Busiest providers', 'أكثر المزودين نشاطًا'), countBy(L, function (e) { return e.prov; }), provLabel, 'prov');
    h += bars(tr('موشک‌های پرکار', 'Busiest rockets', 'أكثر الصواريخ نشاطًا'), countBy(L, function (e) { return e.rocketEn; }), function (x) { return x; });
    h += bars(tr('پایگاه‌های پرکار', 'Busiest launch sites', 'أكثر مواقع الإطلاق نشاطًا'), countBy(L, function (e) { return e.site ? e.site.id : ''; }), function (id) { return nm(siteById(id)) || id; });
    h += bars(tr('کشورها بر پایهٔ تعداد نهاد ثبت‌شده در کیبان', 'Countries by KEYBAN records', 'الدول حسب سجلات كيبان') + (cat ? ' — ' + catName(cat) : ''), countBy(C, compCountry), countryName, null, 15);
    h += bars(tr('کشورها بر پایهٔ پایگاه پرتاب ثبت‌شده', 'Countries by recorded launch sites', 'الدول حسب مواقع الإطلاق المسجلة'), countBy(sites(), function (s) { return codeFromName(s.country); }), countryName, null, 12);
    h += compareHtml();
    h += '<p class="kbx-foot">' + esc(tr('شمارش‌ها فقط رکوردهای کیبان و دادهٔ Launch Library 2 در بازهٔ انتخابی است و سرشماری کامل صنعت نیست. با انتخاب کشور یا ارائه‌دهنده، تقویم فیلتر می‌شود.',
      'Counts cover only KEYBAN records and Launch Library 2 data in the chosen window; not a full census. Selecting a country or provider filters the calendar.',
      'الأعداد تشمل سجلات كيبان وبيانات Launch Library 2 في النافذة المختارة فقط؛ وليست إحصاءً كاملًا. اختيار دولة أو مزود يصفي التقويم.')) + '</p>';
    return h;
  }
  function compareHtml() {
    var comp = companies(), codes = countBy(comp, compCountry).map(function (r) { return r[0]; });
    var a = S.ui.ca || 'IRN', b = S.ui.cb || 'USA';
    if (codes.indexOf(a) < 0) a = codes[0] || ''; if (codes.indexOf(b) < 0) b = codes[1] || '';
    var list = codes.map(function (c) { return [c, countryName(c)]; }).sort(function (x, y) { return x[1].localeCompare(y[1], locale()); });
    function sel(k, v) { return '<select data-sf="' + k + '">' + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
    var now = Date.now(), rows = [];
    function cnt(code, f) { return comp.filter(function (c) { return compCountry(c) === code && f(c); }).length; }
    rows.push([tr('کل نهادهای ثبت‌شده', 'All recorded entities', 'كل الجهات المسجلة'), cnt(a, function () { return true; }), cnt(b, function () { return true; })]);
    ['agency', 'launch', 'satmaker', 'propulsion', 'components', 'ground_station', 'university_space'].forEach(function (k) { rows.push([catName(k), cnt(a, function (c) { return c.cat === k; }), cnt(b, function (c) { return c.cat === k; })]); });
    function sc(code) { return sites().filter(function (s) { return codeFromName(s.country) === code; }).length; }
    rows.push([tr('پایگاه پرتاب', 'Launch sites', 'مواقع الإطلاق'), sc(a), sc(b)]);
    function up(code, kind) { return S.events.filter(function (e) { return e.kind === kind && e.country === code && e.net > now && e.net < now + 120 * DAY; }).length; }
    rows.push([tr('پرتاب در ۱۲۰ روز آینده', 'Launches next 120 days', 'إطلاقات خلال 120 يومًا'), up(a, 'launch'), up(b, 'launch')]);
    rows.push([tr('فرود ثبت‌شده در ۱۲۰ روز آینده', 'Recorded landings next 120 days', 'هبوط مسجل خلال 120 يومًا'), up(a, 'landing'), up(b, 'landing')]);
    return '<section class="kbx-stat kbx-compare"><h3>' + esc(tr('مقایسهٔ دو کشور', 'Compare two countries', 'مقارنة دولتين')) + '</h3><div class="kbx-row2">' + sel('ca', a) + sel('cb', b) + '</div>' +
      '<table><thead><tr><th></th><th>' + esc(countryName(a)) + '</th><th>' + esc(countryName(b)) + '</th></tr></thead><tbody>' +
      rows.map(function (r) { var w = r[1] > r[2] ? 1 : r[2] > r[1] ? 2 : 0; return '<tr><th>' + esc(r[0]) + '</th><td' + (w === 1 ? ' class="win"' : '') + '>' + num(r[1]) + '</td><td' + (w === 2 ? ' class="win"' : '') + '>' + num(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></section>';
  }

  /* ---------- tick ---------- */
  var tickN = 0;
  function tick() {
    if (D.hidden) return;
    var now = Date.now();
    $$('[data-kbx-cd]').forEach(function (el) { var e = S.byId[el.getAttribute('data-kbx-cd')]; if (e) el.textContent = cdText(e, now); });
    tickN++;
    if (tickN % 7 === 0 && !S.ui.min) { S.rot++; paintPill(); }
    if (tickN % 5 === 0) updatePulses();
    if (tickN % 5 !== 0) Object.keys(pulses).forEach(function (k) { var p = pulses[k]; if (p.e && /s1|s0/.test(p.cls)) { var t = cdText(p.e, now); if (p.lab.textContent !== t) p.lab.textContent = t; } });
    if (tickN % 30 === 0) checkReminders();
    if (tickN % 600 === 0) { build(); paintPill(); drawArcs(); }
  }

  /* ---------- live refresh ---------- */
  function loadLive() {
    var c = ls('kbx_ll2', null);
    if (c && Date.now() - c.t < 20 * MIN && Array.isArray(c.r)) { S.live = c.r; S.liveOk = true; return Promise.resolve(); }
    return fetchJSON(LL2).then(function (j) {
      var r = (j.results || []).map(function (l) { return { id: l.id, name: l.name, net: l.net, net_precision: l.net_precision, status: l.status, pad: l.pad ? { latitude: l.pad.latitude, longitude: l.pad.longitude, name: l.pad.name, location: l.pad.location ? { name: l.pad.location.name, country_code: l.pad.location.country_code } : null } : null, launch_service_provider: l.launch_service_provider ? { name: l.launch_service_provider.name } : null, rocket: l.rocket ? { configuration: { name: l.rocket.configuration && l.rocket.configuration.name } } : null, vid_urls: (l.vid_urls || []).slice(0, 4).map(function (v) { return { url: v.url, title: v.title }; }) }; });
      S.live = r; S.liveOk = true; lss('kbx_ll2', { t: Date.now(), r: r });
    }).catch(function () { S.liveOk = false; });
  }

  /* ---------- boot ---------- */
  function whenData(cb) {
    var n = 0; (function w() { if ((W.DATA && W.DATA.sites && W.DATA.sites.length) || n > 60) return cb(); n++; setTimeout(w, 250); })();
  }
  function hookMap() {
    var n = 0; (function w() {
      var m = ensureMap();
      if (!m) { if (n++ < 120) setTimeout(w, 500); return; }
      var go = function () { updatePulses(); drawArcs(); };
      if (m.loaded()) go(); else m.once('load', go);
      m.on('styledata', function () { if (!m.getSource(ARC_SRC)) setTimeout(drawArcs, 60); });
      W.addEventListener('keyban:filters', updatePulses);
    })();
  }

  function siteHTML(id) {
    var L = forSite(id), now = Date.now();
    var src = tr('منبع: همان دادهٔ «مرکز رویدادهای فضایی» (فایل‌های محلی بازبینی‌شده + Launch Library 2).', 'Source: the same data as the Space Events Centre (reviewed local files + Launch Library 2).', 'المصدر: نفس بيانات «مركز الأحداث الفضائية» (ملفات محلية مراجعة + Launch Library 2).');
    if (!L.length) return '<div class="sp70-card"><p class="sp70-note">' + esc(tr('در حال حاضر پرتاب برنامه‌ریزی‌شده‌ای برای این پایگاه در دادهٔ اعلام‌شده نیست.', 'No scheduled launch is currently published for this site.', 'لا يوجد إطلاق مجدول حالياً لهذا الموقع.')) + '</p><p class="sp70-note">' + esc(src) + '</p></div>';
    var h = '<div class="sp70-card"><h3>' + esc(tr('پرتاب‌های پیش‌رو', 'Upcoming launches', 'الإطلاقات القادمة')) + '<small>' + num(L.length) + '</small></h3>';
    L.forEach(function (e) {
      var pl = lang() === 'fa' ? (e.payloadFa || e.payloadEn) : e.payloadEn, veh = evVehicle(e), orb = lang() === 'fa' ? (e.orbitFa || e.orbitEn) : e.orbitEn, mt = lang() === 'fa' ? (e.mtypeFa || e.mtype) : e.mtype;
      h += '<div class="sp70-row"><div class="a"><b dir="auto">' + esc(evTitle(e)) + '</b><span class="sp70-res ' + (e.status === 'go' ? 'g' : (e.status === 'fail' ? 'r' : 'w')) + '">' + esc(statusLabel(e.status)) + '</span></div>' +
        '<div class="b">' + esc(timeLine(e)) + ' · ' + esc(cdText(e, now)) + '</div>' +
        '<div class="b">' + [veh, e.prov && provLabel(e.prov), e.padName, mt, orb].filter(Boolean).map(esc).join(' · ') + '</div>' +
        '<div class="b">' + esc(precLabel(e)) + (e.stream ? ' · <a href="' + esc(e.stream) + '" target="_blank" rel="noopener noreferrer">' + esc(e.streamKind === 'channel' ? tr('کانال رسمی (پخش این پرتاب هنوز اعلام نشده)', 'Official channel (this launch’s stream not announced yet)', 'القناة الرسمية (لم يُعلن بث هذا الإطلاق بعد)') : tr('پخش زنده', 'Live stream', 'بث مباشر')) + '</a>' : '') + (e.source ? ' · <a href="' + esc(e.source) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('منبع', 'Source', 'المصدر')) + '</a>' : '') + '</div></div>';
    });
    return h + '<p class="sp70-note">' + esc(src) + '</p></div>';
  }
  function refreshAll() { build(); paintPill(); updatePulses(); drawArcs(); if (S.open) renderDrawer(); try { W.dispatchEvent(new CustomEvent('keyban:events')); } catch (e) {} }
  /* v73: upcoming launches of one launch site, from the same merged source as the events centre (local + global + live) */
  function forSite(id) { var c = W.keybanCanonSite ? W.keybanCanonSite(id) : id; return S.events.filter(function (e) { return e.kind === 'launch' && e.site && (W.keybanCanonSite ? W.keybanCanonSite(e.site.id) : e.site.id) === c; }); }

  function boot() {
    mount();
    var q = '?v=' + V;
    var loadSnaps = function () { return Promise.all([
      fetchJSON('data/country_codes.json' + q).catch(function () { return null; }),
      fetchJSON('data/upcoming.json' + q).catch(function () { return null; }),
      fetchJSON('data/upcoming_global.json' + q).catch(function () { return null; }),
      fetchJSON('data/upcoming_landings.json' + q).catch(function () { return null; }),
      fetchJSON('data/upcoming_global_landings.json' + q).catch(function () { return null; }),
      fetchJSON('data/launch_schedule_history_v1.json' + q).catch(function () { return null; })
    ]); };
    W.KBX_SNAP_T = Date.now();
    loadSnaps().then(function (r) {
      if (r[0]) {
        (r[0].countries || []).forEach(function (c) { CC.byCode[c.code] = c; [c.en, c.fa, c.ar].forEach(function (n) { if (n) CC.byName[String(n).toLowerCase()] = c.code; }); });
        CC.alias = r[0].aliases || {};
        Object.keys(CC.alias).forEach(function (k) { if (k.length > 3) CC.byName[k.toLowerCase()] = CC.alias[k]; });
        ['united states', 'usa', 'us'].forEach(function (k) { CC.byName[k] = 'USA'; });
        CC.byName['russia'] = 'RUS'; CC.byName['china'] = 'CHN'; CC.byName['iran'] = 'IRN'; CC.byName['south korea'] = 'KOR'; CC.byName['north korea'] = 'PRK'; CC.byName['united kingdom'] = 'GBR'; CC.byName['uk'] = 'GBR'; CC.byName['french guiana'] = 'GUF'; CC.byName['kazakhstan'] = 'KAZ'; CC.byName['new zealand'] = 'NZL';
      }
      S.local = r[1]; S.global = r[2]; S.landLocal = r[3]; S.landGlobal = r[4]; S.history = r[5];
      whenData(function () { refreshAll(); hookMap(); });
      loadLive().then(function () { whenData(refreshAll); });
    });
    setInterval(tick, 1000);
    /* v73: a long-open desktop tab never re-read the snapshots (phones reload often) -> re-fetch when stale (>10 min) */
    var resnap = function () {
      if (Date.now() - (W.KBX_SNAP_T || 0) < 10 * MIN) return;
      W.KBX_SNAP_T = Date.now();
      loadSnaps().then(function (r) {
        if (r[1]) S.local = r[1]; if (r[2]) S.global = r[2]; if (r[3]) S.landLocal = r[3]; if (r[4]) S.landGlobal = r[4]; if (r[5]) S.history = r[5];
        try { S.live = null; localStorage.removeItem('kbx_ll2'); } catch (e) {}
        refreshAll(); loadLive().then(refreshAll);
      });
    };
    W.KBX_RESNAP = resnap;
    setInterval(resnap, 5 * MIN);
    D.addEventListener('visibilitychange', function () { if (!D.hidden) { tick(); drawArcs(); resnap(); } });
    new MutationObserver(function () { paintPill(); if (S.open) renderDrawer(); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });
    W.KEYBAN_EVENTS = { forSite: forSite, siteHTML: siteHTML, ready: function () { return !!(S.local || S.global); }, open: openDrawer, close: closeDrawer, refresh: refreshAll, state: S, _wxAt: wxAt, _verdict: wxVerdict };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
