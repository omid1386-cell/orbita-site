/* Keyban v70 — شناسنامهٔ پایگاه‌های پرتاب (ساختار جدید)
   داده: data/spaceports_v2/index.json + launches/<id>.json (Launch Library 2، فایل ثابت — بدون وابستگی به سرویس بیرونی)
   اتصال: app.js شاخهٔ site → KEYBAN_SP.render(body, o, lang, fallback) */
(function () {
  "use strict";
  var BASE = "data/spaceports_v2/", VER = "20261225-v70";
  var CUR_LANG = "fa", CUR_CO = null, IDX = null, IDXP = null, RC = {}, PROF = {}, CO = {};
  function jget(u) { return fetch(u + "?_t=" + VER).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    if (!IDXP) IDXP = Promise.all([jget(BASE + "index.json"), jget(BASE + "profiles.json"), jget(BASE + "coords.json")]).then(function (r) { IDX = {}; (r[0] || []).forEach(function (s) { IDX[s.id] = s; }); PROF = r[1] || {}; CO = r[2] || {}; return IDX; });
    return IDXP;
  }
  function loadRows(id) { if (!RC[id]) RC[id] = jget(BASE + "launches/" + id + ".json").then(function (j) { return j || []; }); return RC[id]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var PAL = ["#19b5b0", "#c9a24a", "#7a8cff", "#ff9f6b", "#9aa9b8"];

  function make(lang) {
    var fa = lang === "fa", ar = lang === "ar";
    var X = {};
    X.T = function (f, e, a) { return fa ? f : (ar ? a : e); };
    X.n = function (v) { var s = (v == null || v === "") ? "" : Number(v).toLocaleString("en-US"); return fa ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }).replace(/,/g, "٬") : s; };
    X.d = function (s) { s = String(s == null ? "" : s); return fa ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : s; };
    var MF = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"], ME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    X.dt = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (!m) return X.d(s); var mo = +m[2] - 1, d = +m[3]; return fa ? X.d(d) + " " + MF[mo] + " " + X.d(m[1]) : d + " " + ME[mo] + " " + m[1]; };
    return X;
  }

  function donut(parts, cols, size) {
    var t = parts.reduce(function (a, b) { return a + b; }, 0); if (!t) return "";
    var a = -Math.PI / 2, r = 42, o = '<svg viewBox="0 0 120 120" width="' + (size || 110) + '" height="' + (size || 110) + '" aria-hidden="true">';
    parts.forEach(function (p, i) {
      if (!p) return;
      if (p / t > 0.9999) { o += '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + cols[i] + '" stroke-width="16"/>'; return; }
      var b = a + p / t * 2 * Math.PI, x1 = 60 + r * Math.cos(a), y1 = 60 + r * Math.sin(a), x2 = 60 + r * Math.cos(b), y2 = 60 + r * Math.sin(b);
      o += '<path d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + " A" + r + " " + r + " 0 " + (p / t > .5 ? 1 : 0) + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) + '" fill="none" stroke="' + cols[i] + '" stroke-width="16"/>'; a = b;
    });
    return o + "</svg>";
  }
  function legend(items) { return '<div class="sp70-leg">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + "</span>"; }).join("") + "</div>"; }

  /* stacked bars: cats = [{k,label,color}], data = {year:{k:n}} */
  function stacked(data, keys, cols, X) {
    var years = Object.keys(data).sort(); if (!years.length) return "";
    var mx = Math.max.apply(null, years.map(function (y) { return keys.reduce(function (a, k) { return a + (data[y][k] || 0); }, 0); })) || 1;
    var step = Math.max(1, Math.ceil(years.length / 14)), W = 560, H = 170, bw = Math.max(6, Math.min(30, (W - 40) / years.length - 4));
    var o = '<svg viewBox="0 0 ' + W + " " + (H + 26) + '" class="sp70-svg" role="img">';
    for (var g = 0; g <= 4; g++) { var y = H - g * H / 4; o += '<line x1="30" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="sp70-grid"/><text x="26" y="' + (y + 3) + '" class="sp70-ax" text-anchor="end">' + X.n(Math.round(mx * g / 4)) + "</text>"; }
    var slot = (W - 36) / years.length;
    years.forEach(function (yr, i) {
      var x = 36 + i * slot + (slot - bw) / 2, base = H;
      keys.forEach(function (k, j) { var v = data[yr][k] || 0; if (!v) return; var h = v / mx * H; base -= h; o += '<rect x="' + x.toFixed(1) + '" y="' + base.toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="2" fill="' + cols[j] + '"><title>' + X.d(yr) + " · " + esc(k) + ": " + X.n(v) + "</title></rect>"; });
      if (i % step === 0) o += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H + 14) + '" class="sp70-ax" text-anchor="middle">' + X.d(yr) + "</text>";
    });
    return o + "</svg>";
  }
  /* grouped monthly cumulative bars for last 3 years */
  function monthly(rows, X) {
    var cy = new Date().getUTCFullYear(), ys = [cy - 2, cy - 1, cy], M = {};
    ys.forEach(function (y) { M[y] = new Array(12).fill(0); });
    rows.forEach(function (r) { var y = +r.d.slice(0, 4), m = +r.d.slice(5, 7) - 1; if (M[y]) M[y][m]++; });
    var now = new Date(), cm = now.getUTCMonth();
    ys.forEach(function (y) { var c = 0; M[y] = M[y].map(function (v, i) { c += v; return (y === cy && i > cm) ? null : c; }); });
    var mx = Math.max.apply(null, ys.map(function (y) { return Math.max.apply(null, M[y].filter(function (v) { return v != null; }).concat([0])); })) || 1;
    var W = 560, H = 150, o = '<svg viewBox="0 0 ' + W + " " + (H + 24) + '" class="sp70-svg" role="img">', cols = ["#ff9f6b", "#19b5b0", "#7a8cff"], sl = (W - 36) / 12, bw = (sl - 6) / 3;
    for (var g = 0; g <= 4; g++) { var yy = H - g * H / 4; o += '<line x1="30" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="sp70-grid"/><text x="26" y="' + (yy + 3) + '" class="sp70-ax" text-anchor="end">' + X.n(Math.round(mx * g / 4)) + "</text>"; }
    for (var m = 0; m < 12; m++) {
      ys.forEach(function (y, j) { var v = M[y][m]; if (v == null || !v) return; var h = v / mx * H; o += '<rect x="' + (36 + m * sl + j * bw).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + (bw - 1).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="1.5" fill="' + cols[j] + '"><title>' + X.d(y) + "/" + X.d(m + 1) + ": " + X.n(v) + "</title></rect>"; });
      o += '<text x="' + (36 + m * sl + sl / 2).toFixed(1) + '" y="' + (H + 14) + '" class="sp70-ax" text-anchor="middle">' + X.d(m + 1) + "</text>";
    }
    return { svg: o + "</svg>", leg: ys.map(function (y, j) { return [X.d(y), cols[j]]; }) };
  }

  function padCoord(name) {
    var c = CUR_CO && CUR_CO.pads.filter(function (p) { return p.name === name; })[0]; if (!c) return "";
    var fa = CUR_LANG === "fa", lab = (fa ? { verified: "دو منبع", manual: "ویکی‌پدیا", single: "یک منبع", complex: "مجتمع" } : { verified: "2 sources", manual: "Wikipedia", single: "1 source", complex: "complex" })[c.prec] || "";
    return '<small dir="ltr" class="sp70-co"><a href="https://www.openstreetmap.org/?mlat=' + c.lat + "&mlon=" + c.lon + '#map=17/' + c.lat + "/" + c.lon + '" target="_blank" rel="noopener">' + c.lat.toFixed(5) + ", " + c.lon.toFixed(5) + "</a> · " + lab + "</small>";
  }
  function stat(rows) {
    var orb = rows.filter(function (r) { return r.orb; });
    var c = { s: 0, f: 0, p: 0 }; orb.forEach(function (r) { c[r.s]++; });
    return { orb: orb, n: orb.length, ok: c.s, fail: c.f, part: c.p, rate: orb.length ? (c.s / orb.length * 100) : null };
  }
  function topBy(rows, key, k) {
    var m = {}; rows.forEach(function (r) { var v = r[key]; if (v) m[v] = (m[v] || 0) + 1; });
    return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, k).map(function (x) { return [x, m[x]]; });
  }

  function buildHTML(o, E, rows, IDXALL, lang) {
    var X = make(lang), T = X.T, fa = lang === "fa";
    var S = stat(rows), orb = S.orb, thisY = new Date().getUTCFullYear();
    var name = fa ? (o.fa || E.name_fa || E.name_en) : (lang === "ar" ? (o.ar || o.en || E.name_en) : (o.en || E.name_en));
    var sub = fa ? (o.en || E.name_en) : (o.fa || "");
    var st = o.status || "active";
    var stLab = { active: T("فعال", "Active", "نشط"), inactive: T("غیرفعال", "Inactive", "غير نشط"), dormant: T("خاموش", "Dormant", "خامل"), under_construction: T("در دست ساخت", "Under construction", "قيد الإنشاء"), planned: T("برنامه‌ریزی‌شده", "Planned", "مخطط"), unknown: T("نامشخص", "Unknown", "غير معروف") }[st] || st;
    var provs = topBy(orb, "p", 5);
    var yearsCnt = {}; orb.forEach(function (r) { yearsCnt[r.d.slice(0, 4)] = (yearsCnt[r.d.slice(0, 4)] || 0) + 1; });
    var peakY = Object.keys(yearsCnt).sort(function (a, b) { return yearsCnt[b] - yearsCnt[a]; })[0];
    var cur = yearsCnt[thisY] || 0, prev = yearsCnt[thisY - 1] || 0;
    var pads = {}; rows.forEach(function (r) { var p = pads[r.pad] = pads[r.pad] || { n: 0, o: 0, f: "9", l: "0", pr: {} }; p.n++; if (r.orb) p.o++; if (r.d < p.f) p.f = r.d; if (r.d > p.l) p.l = r.d; if (r.p) p.pr[r.p] = (p.pr[r.p] || 0) + 1; });
    var padKeys = Object.keys(pads).sort(function (a, b) { return pads[b].n - pads[a].n; });
    var hasSL = rows.some(function (r) { return r.g === "Starlink"; });
    var groups = topBy(rows, "g", 9);
    var ref = E.ref || {};
    /* auto sentences — only from data */
    var A = [];
    if (S.n) {
      A.push(T("از " + X.dt(orb[0].d) + " تا " + X.dt(orb[orb.length - 1].d) + " مجموعاً " + X.n(S.n) + " پرتاب مداری ثبت شده؛ " + X.n(S.ok) + " موفق، " + X.n(S.fail) + " ناموفق" + (S.part ? " و " + X.n(S.part) + " شکست جزئی" : "") + " (نرخ موفقیت " + X.n(S.rate.toFixed(1)) + "٪).",
        "Between " + X.dt(orb[0].d) + " and " + X.dt(orb[orb.length - 1].d) + ", " + X.n(S.n) + " orbital launches are recorded: " + S.ok + " successful, " + S.fail + " failed" + (S.part ? ", " + S.part + " partial" : "") + " (" + S.rate.toFixed(1) + "% success).",
        "منذ " + orb[0].d + " حتى " + orb[orb.length - 1].d + " سُجّل " + X.n(S.n) + " إطلاقاً مدارياً: " + X.n(S.ok) + " ناجحاً و" + X.n(S.fail) + " فاشلاً."));
      if (peakY) A.push(T("پرکارترین سال " + X.d(peakY) + " با " + X.n(yearsCnt[peakY]) + " پرتاب مداری بوده است.", "The busiest year was " + peakY + " with " + yearsCnt[peakY] + " orbital launches.", "أكثر الأعوام نشاطاً " + X.d(peakY) + " بـ" + X.n(yearsCnt[peakY]) + " إطلاقاً."));
      if (cur || prev) A.push(T("در " + X.d(thisY) + " تاکنون " + X.n(cur) + " پرتاب مداری و در " + X.d(thisY - 1) + " " + X.n(prev) + " پرتاب انجام شده است.", thisY + " so far: " + cur + " orbital launches; " + (thisY - 1) + ": " + prev + ".", "حتى الآن في " + X.d(thisY) + ": " + X.n(cur) + " إطلاقاً؛ وفي " + X.d(thisY - 1) + ": " + X.n(prev) + "."));
      if (provs[0]) A.push(T("بیشترین پرتاب را «" + provs[0][0] + "» انجام داده است (" + X.n(provs[0][1]) + " مورد، " + X.n(Math.round(provs[0][1] / S.n * 100)) + "٪).", "The most launches were by " + provs[0][0] + " (" + provs[0][1] + ", " + Math.round(provs[0][1] / S.n * 100) + "%).", "أكثر الإطلاقات لـ" + provs[0][0] + " (" + X.n(provs[0][1]) + ")."));
    }
    var peers = Object.keys(IDXALL).map(function (k) { return IDXALL[k]; }).filter(function (s) { return s.orbital > 0; }).sort(function (a, b) { return b.orbital - a.orbital; });
    var rank = peers.findIndex(function (s) { return s.id === E.id; }) + 1;
    var ctry = peers.filter(function (s) { return s.country === E.country; });
    var ctot = ctry.reduce(function (a, s) { return a + s.orbital; }, 0);
    var sentRank = (rank && S.n) ? T("از میان " + X.n(peers.length) + " پایگاهِ دارای پرتاب مداری، رتبهٔ " + X.n(rank) + " را دارد" + (ctry.length > 1 ? " و " + (E.orbital / ctot < 0.01 ? "کمتر از ۱" : X.n(Math.round(E.orbital / ctot * 100))) + "٪ از پرتاب‌های مداریِ پایگاه‌های این کشور در اطلس را به خود اختصاص داده است." : "."), "Ranked " + rank + " of " + peers.length + " launch sites with orbital launches" + (ctry.length > 1 ? ", with " + Math.round(E.orbital / ctot * 100) + "% of the orbital launches from this country's sites in the atlas." : "."), "المرتبة " + X.n(rank) + " من " + X.n(peers.length) + " موقعاً.") : "";

    var tabs = [["ov", T("نمای کلی", "Overview", "نظرة عامة")], ["ln", T("رد پای پرتاب‌ها", "Launches", "الإطلاقات") + " (" + X.n(rows.length) + ")"]];
    if (hasSL) tabs.push(["sl", T("استارلینک", "Starlink", "ستارلينك")]);
    if (padKeys.length > 1 || (E.pads_merged || []).length) tabs.push(["pd", T("سکوها", "Pads", "المنصات")]);
    var infra = realInfra(o);
    if (infra.length) tabs.push(["in", T("زیرساخت", "Infrastructure", "البنية التحتية")]);
    if (S.n) tabs.push(["cp", T("مقایسه", "Compare", "مقارنة")]);
    tabs.push(["sr", T("منابع", "Sources", "المصادر")]);

    var kp = [[X.n(S.n), T("پرتاب مداری", "Orbital launches", "إطلاق مداري")], [S.rate != null ? X.n(S.rate.toFixed(1)) + "٪" : "—", T("نرخ موفقیت", "Success rate", "نسبة النجاح")], [orb.length ? X.d(orb[0].d.slice(0, 4)) : "—", T("نخستین پرتاب", "First launch", "أول إطلاق")], [orb.length ? X.dt(orb[orb.length - 1].d) : "—", T("آخرین پرتاب", "Last launch", "آخر إطلاق")], [X.n(cur), T("پرتاب امسال", "This year", "هذا العام")], [X.n(padKeys.length), T("سکو", "Pads", "منصات")]];
    if (!S.n) kp = [[X.n(rows.length), T("پرتاب ثبت‌شده", "Recorded launches", "إطلاقات مسجلة")], [E.first ? X.d(E.first.slice(0, 4)) : (o.first ? X.d(o.first) : "—"), T("آغاز فعالیت", "Since", "منذ")]];

    var h = '<div class="sp70" data-sp70="' + esc(E.id) + '">';
    h += '<div class="d-head sp70-head"><div class="sp70-crumb">' + esc(T("اطلس › پایگاه‌های پرتاب › ", "Atlas › Launch sites › ", "الأطلس › مواقع الإطلاق › ")) + esc(fa ? (o.country_fa || E.country) : E.country) + '</div><h2 class="sp70-title">' + esc(name) + "</h2>" + (sub ? '<div class="sp70-en" dir="auto">' + esc(sub) + "</div>" : "") +
      '<div class="sp70-chips"><span class="sp70-chip sp70-st-' + esc(st) + '">' + esc(stLab) + "</span>" + provs.slice(0, 3).map(function (p) { return '<span class="sp70-chip">' + esc(p[0]) + "</span>"; }).join("") +
      (provs.length > 3 ? '<span class="sp70-chip sp70-more">+' + X.n(provs.length - 3) + "</span>" : "") + '<span class="sp70-chip" dir="ltr">' + esc(Number(o.lat != null ? o.lat : E.lat).toFixed(5)) + "°, " + esc(Number(o.lon != null ? o.lon : E.lon).toFixed(5)) + "°</span></div></div>";
    h += '<div class="sp70-kpis">' + kp.map(function (k) { return '<div class="sp70-k"><b>' + k[0] + "</b><span>" + esc(k[1]) + "</span></div>"; }).join("") + "</div>";
    h += '<div class="sp70-tabs" role="tablist">' + tabs.map(function (t, i) { return '<button type="button" role="tab" class="sp70-tab' + (i ? "" : " on") + '" data-t="' + t[0] + '">' + esc(t[1]) + "</button>"; }).join("") + "</div>";

    /* ---- overview ---- */
    var desc = fa ? o.fa_d : (lang === "ar" ? (o.ar_d || o.en_d) : o.en_d);
    var d1 = String(desc || "").split(/\n\n+/)[0];
    h += '<section class="sp70-pane on" data-p="ov">';
    if (A.length) h += '<div class="sp70-card"><h3>' + esc(T("خلاصهٔ اجرایی", "Executive summary", "ملخص تنفيذي")) + "</h3><p>" + esc(A[0]) + (sentRank ? " " + esc(sentRank) : "") + "</p></div>";
    if (d1) h += '<div class="sp70-card"><h3>' + esc(T("دربارهٔ این پایگاه", "About", "نبذة")) + '</h3><p class="sp70-fold">' + esc(d1) + '</p><button type="button" class="sp70-link" data-fold>' + esc(T("بیشتر", "More", "المزيد")) + "</button></div>";
    if (S.n > 3) {
      var ys = {}, pk = provs.slice(0, 4).map(function (p) { return p[0]; }); orb.forEach(function (r) { var y = r.d.slice(0, 4); ys[y] = ys[y] || {}; var k = pk.indexOf(r.p) >= 0 ? r.p : T("سایر", "Other", "أخرى"); ys[y][k] = (ys[y][k] || 0) + 1; });
      var keys = pk.concat([T("سایر", "Other", "أخرى")]);
      h += '<div class="sp70-grid2"><div class="sp70-card"><h3>' + esc(T("پرتاب مداری در سال به تفکیک شرکت", "Orbital launches per year by provider", "الإطلاقات المدارية سنوياً حسب الجهة")) + "</h3>" + stacked(ys, keys, PAL, X) + legend(keys.map(function (k, i) { return [k, PAL[i]]; })) + '</div><div class="sp70-card"><h3>' + esc(T("نتیجه و مدار", "Outcome & orbit", "النتيجة والمدار")) + '</h3><div class="sp70-dn">' + donut([S.ok, S.fail, S.part], ["#19b5b0", "#ff7b7b", "#c9a24a"]) + legend([[T("موفق", "Success", "ناجح") + " " + X.n(S.ok), "#19b5b0"], [T("ناموفق", "Failed", "فاشل") + " " + X.n(S.fail), "#ff7b7b"]].concat(S.part ? [[T("جزئی", "Partial", "جزئي") + " " + X.n(S.part), "#c9a24a"]] : [])) + "</div>";
      var oc = topBy(orb, "o", 4); if (oc.length) h += '<div class="sp70-dn">' + donut(oc.map(function (x) { return x[1]; }), PAL) + legend(oc.map(function (x, i) { return [x[0] + " " + X.n(x[1]), PAL[i]]; })) + "</div>";
      h += "</div></div>";
      h += '<div class="sp70-an"><b>' + esc(T("تحلیل این بخش", "Analysis", "تحليل")) + "</b>" + A.slice(1).map(function (a) { return "<p>" + esc(a) + "</p>"; }).join("") + (sentRank ? "<p>" + esc(sentRank) + "</p>" : "") + "</div>";
    } else if (A.length) h += '<div class="sp70-an"><b>' + esc(T("تحلیل این بخش", "Analysis", "تحليل")) + "</b>" + A.map(function (a) { return "<p>" + esc(a) + "</p>"; }).join("") + "</div>";
    var facts = [];
    function F(a, b) { if (b) facts.push('<div class="sp70-f"><small>' + esc(a) + "</small><b>" + b + "</b></div>"); }
    F(T("کشور", "Country", "الدولة"), esc(fa ? (o.country_fa || E.country) : E.country));
    F(T("بهره‌بردار", "Operator", "المشغل"), esc(o.op || ""));
    F(T("جهت پرتاب", "Launch azimuth", "اتجاه الإطلاق"), esc(o.azimuth || ""));
    F(T("مدارهای هدف", "Target orbits", "المدارات"), esc(o.target_orbits || ""));
    F(T("ارتفاع", "Elevation", "الارتفاع"), esc(o.alt || ""));
    var cp = o.coordinates_precision, pn = o.coordinate_pad_name ? "«" + o.coordinate_pad_name + "»" : "", cpl = {
      operator_published_pad_coordinates: T("مختصات منتشرشدهٔ بهره‌بردار برای سکو", "Operator-published pad coordinates", "إحداثيات المنصة المنشورة"),
      pad_verified: T("سکوی اصلی " + pn + "؛ تطبیق‌شده با دو منبع (Launch Library 2 و ویکی‌پدیا) در ۵۰۰ متر", "Main pad " + pn + "; matched by two sources (Launch Library 2 and Wikipedia) within 500 m", "المنصة الرئيسية؛ مطابقة بين مصدرين ضمن 500 م"),
      pad_manual: T("سکوی اصلی " + pn + "؛ از ویکی‌پدیا، تطبیق‌شده", "Main pad " + pn + "; from Wikipedia, cross-checked", "المنصة الرئيسية؛ من ويكيبيديا"),
      pad_single: T("سکوی اصلی " + pn + "؛ از Launch Library 2 (منبع دوم موجود نبود)", "Main pad " + pn + "; from Launch Library 2 (no second source available)", "المنصة الرئيسية؛ من Launch Library 2"),
      pad_complex: T("مجتمع پرتاب " + pn + "؛ سکوهای مجتمع در یک نقطه ثبت شده‌اند", "Launch complex " + pn + "; pads of the complex share one recorded point", "مجمع الإطلاق؛ نقطة واحدة"),
      reference_location: T("نقطهٔ مرجع از منبع داده (Launch Library 2)", "Reference point from the dataset (Launch Library 2)", "نقطة مرجعية من البيانات"), approximate_pad_center: T("مرکز تقریبی سکو", "Approximate pad centre", "مركز المنصة التقريبي") };
    F(T("دقت مختصات", "Coordinate precision", "دقة الإحداثيات"), esc(cpl[cp] || (cp ? T("نقطهٔ تقریبی ناحیه", "Approximate area pin", "نقطة تقريبية") : T("مرکز تقریبی پایگاه؛ سکوی دقیق در منابع موجود نبود", "Approximate site centre; no pad-level point in the sources", "مركز تقريبي"))));
    F(T("فاصله از استوا", "Distance from equator", "البعد عن خط الاستواء"), esc(o.equator_dist || ""));
    if (facts.length) h += '<div class="sp70-card"><h3>' + esc(T("مشخصات و موقعیت", "Facts & location", "المعطيات والموقع")) + '</h3><div class="sp70-facts">' + facts.join("") + "</div></div>";
    if (o.photo_url) h += '<figure class="sp70-fig"><img src="' + esc(o.photo_url) + '" alt="" loading="lazy" onerror="this.parentNode.remove()"><figcaption>' + esc(fa ? (o.photo_caption_fa || "") : (o.photo_caption_en || "")) + (o.photo_credit ? " · " + esc(o.photo_credit) : "") + (o.photo_license ? " · " + esc(o.photo_license) : "") + "</figcaption></figure>";
    h += "</section>";

    /* ---- launches ---- */
    var yrs = Object.keys(rows.reduce(function (m, r) { m[r.d.slice(0, 4)] = 1; return m; }, {})).sort().reverse();
    function opts(vals, all) { return '<option value="">' + esc(all) + "</option>" + vals.map(function (v) { return '<option value="' + esc(v) + '">' + esc(X.d(v)) + "</option>"; }).join(""); }
    h += '<section class="sp70-pane" data-p="ln"><div class="sp70-card"><h3>' + esc(T("فهرست کامل پرتاب‌ها", "All launches", "كل الإطلاقات")) + '<small data-count></small></h3><div class="sp70-filters">' +
      '<select data-f="y">' + opts(yrs, T("سال", "Year", "السنة")) + '</select><select data-f="rf">' + opts(topBy(rows, "rf", 30).map(function (x) { return x[0]; }), T("موشک", "Rocket", "الصاروخ")) + '</select><select data-f="pad">' + opts(padKeys, T("سکو", "Pad", "المنصة")) + '</select>' +
      '<select data-f="s"><option value="">' + esc(T("نتیجه", "Result", "النتيجة")) + '</option><option value="s">' + esc(T("موفق", "Success", "ناجح")) + '</option><option value="f">' + esc(T("ناموفق", "Failed", "فاشل")) + '</option><option value="p">' + esc(T("جزئی", "Partial", "جزئي")) + "</option></select>" +
      (groups.length ? '<select data-f="g">' + opts(groups.map(function (x) { return x[0]; }), T("گروه محموله", "Group", "المجموعة")) + "</select>" : "") +
      '<label class="sp70-chk"><input type="checkbox" data-f="orb" checked> ' + esc(T("فقط مداری", "Orbital only", "المداري فقط")) + '</label></div><div class="sp70-list" data-list></div><button type="button" class="sp70-btn" data-more>' + esc(T("نمایش بیشتر", "Show more", "عرض المزيد")) + "</button></div></section>";

    /* ---- starlink ---- */
    if (hasSL) {
      var sl = rows.filter(function (r) { return r.g === "Starlink"; }), ms = monthly(sl, X), sls = stat(sl);
      var sy = {}; sl.forEach(function (r) { var y = r.d.slice(0, 4); sy[y] = sy[y] || {}; sy[y].n = (sy[y].n || 0) + 1; });
      var syk = Object.keys(sy).sort(), peakS = syk.sort(function (a, b) { return sy[b].n - sy[a].n; })[0];
      h += '<section class="sp70-pane" data-p="sl"><div class="sp70-kpis sp70-kpis4"><div class="sp70-k"><b>' + X.n(sl.length) + "</b><span>" + esc(T("پرتاب استارلینک", "Starlink launches", "إطلاقات ستارلينك")) + '</span></div><div class="sp70-k"><b>' + X.n(Math.round(sl.length / Math.max(1, S.n) * 100)) + "٪</b><span>" + esc(T("سهم از پرتاب‌های مداری پایگاه", "Share of orbital launches", "الحصة")) + '</span></div><div class="sp70-k"><b>' + X.n(sy[String(thisY)] ? sy[String(thisY)].n : 0) + "</b><span>" + esc(T("امسال", "This year", "هذا العام")) + '</span></div><div class="sp70-k"><b>' + (sls.rate != null ? X.n(sls.rate.toFixed(1)) + "٪" : "—") + "</b><span>" + esc(T("نرخ موفقیت", "Success rate", "نسبة النجاح")) + "</span></div></div>" +
        '<div class="sp70-card"><h3>' + esc(T("پرتاب تجمعی ماهانه (۳ سال اخیر)", "Cumulative monthly launches (last 3 years)", "التراكمي الشهري (آخر 3 سنوات)")) + "</h3>" + ms.svg + legend(ms.leg) + "</div>" +
        '<div class="sp70-an"><b>' + esc(T("تحلیل این بخش", "Analysis", "تحليل")) + "</b><p>" + esc(T("از این پایگاه تاکنون " + X.n(sl.length) + " پرتاب استارلینک انجام شده که " + X.n(Math.round(sl.length / Math.max(1, S.n) * 100)) + "٪ از پرتاب‌های مداری آن است؛ پرکارترین سال " + X.d(peakS) + " با " + X.n(sy[peakS].n) + " پرتاب بوده است.", sl.length + " Starlink launches so far, " + Math.round(sl.length / Math.max(1, S.n) * 100) + "% of this site's orbital launches; the busiest year was " + peakS + " (" + sy[peakS].n + ").", "")) + '</p></div>' +
        '<div class="sp70-card"><h3>' + esc(T("پرتاب‌های استارلینک", "Starlink launches", "إطلاقات ستارلينك")) + '</h3><div class="sp70-list" data-list-sl></div><button type="button" class="sp70-btn" data-more-sl>' + esc(T("نمایش بیشتر", "Show more", "عرض المزيد")) + "</button></div></section>";
    }
    /* ---- pads ---- */
    if (padKeys.length) {
      var pr = {}; rows.forEach(function (r) { var q = pr[r.pad] = pr[r.pad] || {}; var k = r.rf || r.r; if (k) q[k] = (q[k] || 0) + 1; });
      h += '<section class="sp70-pane" data-p="pd"><div class="sp70-card"><h3>' + esc(T("سکوها (از روی پرتاب‌های ثبت‌شده)", "Launch pads (from recorded launches)", "المنصات (من الإطلاقات المسجلة)")) + "</h3>" + padKeys.map(function (k) { var p = pads[k], rk = Object.keys(pr[k] || {}).sort(function (a, b) { return pr[k][b] - pr[k][a]; }).slice(0, 3).join("، "),
        act = +p.l.slice(0, 4) >= thisY - 1;
        return '<div class="sp70-pad"><div><b>' + esc(k) + '</b> <span class="sp70-chip ' + (act ? "sp70-st-active" : "") + '">' + esc(act ? T("فعال", "Active", "نشط") : T("بدون پرتاب اخیر", "No recent launch", "بلا إطلاق حديث")) + "</span><small>" + esc(rk) + "</small>" + padCoord(k) + "<small>" + X.d(p.f.slice(0, 4)) + "–" + X.d(p.l.slice(0, 4)) + " · " + X.n(p.o) + " " + esc(T("مداری", "orbital", "مداري")) + '</small></div><span class="sp70-num">' + X.n(p.n) + "</span></div>"; }).join("") + "</div></section>";
    }
    if (infra.length) h += '<section class="sp70-pane" data-p="in"><div class="sp70-card"><h3>' + esc(T("زیرساخت‌ها", "Infrastructure", "البنية التحتية")) + '</h3><ul class="sp70-ul">' + infra.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div></section>";
    /* ---- compare ---- */
    if (S.n) {
      var cm = (ctry.length > 1 ? ctry : peers.slice(0, 8)).slice(0, 8); if (!cm.some(function (s) { return s.id === E.id; })) cm.push(E);
      var mxx = Math.max.apply(null, cm.map(function (s) { return s.orbital; }));
      h += '<section class="sp70-pane" data-p="cp"><div class="sp70-card"><h3>' + esc(ctry.length > 1 ? T("مقایسه با پایگاه‌های همین کشور", "Compared with sites in the same country", "مقارنة مع مواقع الدولة") : T("مقایسه با پرکارترین پایگاه‌ها", "Compared with the busiest sites", "مقارنة مع أنشط المواقع")) + "</h3>" + cm.map(function (s) { var nm = fa ? (s.name_fa || s.name_en) : s.name_en; return '<div class="sp70-cmp' + (s.id === E.id ? " me" : "") + '"><div><span>' + esc(nm) + "</span><b>" + X.n(s.orbital) + '</b></div><div class="sp70-bar"><i style="width:' + Math.max(1, Math.round(s.orbital / mxx * 100)) + '%"></i></div></div>'; }).join("") + '</div><div class="sp70-an"><b>' + esc(T("تحلیل این بخش", "Analysis", "تحليل")) + "</b><p>" + esc(sentRank) + "</p></div></section>";
    }
    /* ---- sources ---- */
    var src = ['<li>' + esc(T("پرتاب‌ها: Launch Library 2 (The Space Devs) — پرتاب‌های مداری و زیرمداری انجام‌شده تا ", "Launches: Launch Library 2 (The Space Devs) — completed launches up to ", "الإطلاقات: Launch Library 2 — حتى ")) + X.d(E.as_of) + "</li>"];
    if (ref.space_stats) src.push("<li>Space Stats — " + esc(T("شمار پرتاب مداری برای تطبیق: ", "orbital count used for cross-check: ", "للمقارنة: ")) + X.n(ref.space_stats.orbital) + "</li>");
    if (ref.wikipedia) src.push("<li>Wikipedia — " + esc(ref.wikipedia.dates) + "</li>");
    if (o.coordinate_source_url) src.push('<li><a href="' + esc(o.coordinate_source_url) + '" target="_blank" rel="noopener">' + esc(T("منبع مختصات", "Coordinates source", "مصدر الإحداثيات")) + "</a></li>");
    if (o.photo_source_url) src.push('<li><a href="' + esc(o.photo_source_url) + '" target="_blank" rel="noopener">' + esc(T("منبع عکس", "Photo source", "مصدر الصورة")) + "</a></li>");
    h += '<section class="sp70-pane" data-p="sr"><div class="sp70-card"><h3>' + esc(T("منابع و معیار شمارش", "Sources & counting basis", "المصادر ومعيار العد")) + '</h3><ul class="sp70-ul">' + src.join("") + "</ul><p class=\"sp70-note\">" + esc(T("«پرتاب مداری» یعنی پرتابی که محموله را به مدار می‌رساند؛ پرتاب‌های زیرمداری جدا و در عدد اصلی نیستند. پرتاب‌های هوایی به پایگاهی نسبت داده می‌شوند که هواپیمای حامل از آن برخاسته.", "“Orbital launch” means an attempt to reach orbit; suborbital flights are listed separately and not counted in the headline number.", "الإطلاق المداري هو محاولة للوصول إلى المدار؛ الرحلات دون المدارية تُعرض منفصلة.")) + "</p></div></section>";
    return h + "</div>";
  }
  function realInfra(o) {
    var nm = function (i) { return typeof i === "string" ? i : (i && i.active !== false ? i.name : null); };
    var a = (o.infra || []).map(nm).filter(Boolean);
    if (!a.length || o.curated) return a;
    var sig = a.join("|"), cnt = 0, all = (typeof DATA !== "undefined" && DATA.sites) ? DATA.sites : [];
    all.forEach(function (s) { if (s.infra && s.infra.map(nm).filter(Boolean).join("|") === sig) cnt++; });
    return cnt >= 4 ? [] : a; /* identical lists across ≥4 sites = template copy → hidden */
  }

  function wire(root, rows, lang) {
    var X = make(lang), T = X.T;
    root.querySelectorAll(".sp70-tab").forEach(function (b) { b.addEventListener("click", function () {
      root.querySelectorAll(".sp70-tab").forEach(function (x) { x.classList.toggle("on", x === b); });
      root.querySelectorAll(".sp70-pane").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-p") === b.getAttribute("data-t")); });
      try { b.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
    }); });
    var fold = root.querySelector("[data-fold]"); if (fold) fold.addEventListener("click", function () { var p = root.querySelector(".sp70-fold"); var o = p.classList.toggle("open"); fold.textContent = o ? T("کمتر", "Less", "أقل") : T("بیشتر", "More", "المزيد"); });
    function rowHTML(r) {
      var res = r.s === "s" ? ["g", T("موفق", "Success", "ناجح")] : (r.s === "f" ? ["r", T("ناموفق", "Failed", "فاشل")] : ["w", T("جزئی", "Partial", "جزئي")]);
      return '<div class="sp70-row' + (r.g ? " grp" : "") + '"><div class="a"><b dir="auto">' + esc(r.n) + '</b><span class="sp70-res ' + res[0] + '">' + esc(res[1]) + '</span></div><div class="b">' + X.d(r.d) + (r.t ? " " + X.d(r.t) + " UTC" : "") + " · " + esc(r.r || "") + (r.o ? " · " + esc(r.o) : "") + (r.pad ? " · " + esc(r.pad) : "") + (r.g ? ' <span class="sp70-tag">' + esc(r.g) + "</span>" : "") + "</div></div>";
    }
    function list(sel, moreSel, getRows, countSel) {
      var box = root.querySelector(sel), more = root.querySelector(moreSel); if (!box) return;
      var shown = 0, cur = [];
      function paint(reset) { if (reset) { box.innerHTML = ""; shown = 0; } var next = cur.slice(shown, shown + 25); box.insertAdjacentHTML("beforeend", next.map(rowHTML).join("")); shown += next.length; if (more) more.style.display = shown < cur.length ? "" : "none"; if (countSel) { var c = root.querySelector(countSel); if (c) c.textContent = X.n(cur.length) + " " + T("مورد", "items", "عنصر"); } if (!cur.length) box.innerHTML = '<div class="sp70-empty">' + esc(T("موردی یافت نشد", "No launches match", "لا توجد نتائج")) + "</div>"; }
      function refresh() { cur = getRows().slice().reverse(); paint(true); }
      if (more) more.addEventListener("click", function () { paint(false); });
      refresh(); return refresh;
    }
    var F = {}; root.querySelectorAll("[data-f]").forEach(function (e) { F[e.getAttribute("data-f")] = e; });
    var rf = list("[data-list]", "[data-more]", function () {
      return rows.filter(function (r) { return (!F.y || !F.y.value || r.d.slice(0, 4) === F.y.value) && (!F.rf || !F.rf.value || (r.rf || r.r) === F.rf.value) && (!F.pad || !F.pad.value || r.pad === F.pad.value) && (!F.s || !F.s.value || r.s === F.s.value) && (!F.g || !F.g.value || r.g === F.g.value) && (!F.orb || !F.orb.checked || r.orb); });
    }, "[data-count]");
    Object.keys(F).forEach(function (k) { F[k].addEventListener("change", function () { if (rf) rf(); }); });
    list("[data-list-sl]", "[data-more-sl]", function () { return rows.filter(function (r) { return r.g === "Starlink"; }); });
  }

  function templated(k, v) {
    if (!v) return false; var n = 0, all = (typeof DATA !== "undefined" && DATA.sites) ? DATA.sites : [];
    all.forEach(function (x) { if (x[k] === v) n++; }); return n >= 4;
  }
  function mergeProf(o) {
    var p = PROF[o.id] || {}, m = Object.assign({}, o, p);
    if (!p.curated) { ["azimuth", "target_orbits"].forEach(function (k) { if (templated(k, m[k])) m[k] = ""; }); }
    return m;
  }
  function render(body, o, lang, fallback) {
    if (!body || !o || !o.id) return fallback && fallback();
    var token = (body.__sp70 = (body.__sp70 || 0) + 1);
    function go() {
      var E = IDX && IDX[o.id];
      if (!E) return fallback && fallback();
      loadRows(o.id).then(function (rows) {
        if (body.__sp70 !== token) return;
        CUR_CO = CO[o.id] || null; CUR_LANG = lang;
        body.innerHTML = buildHTML(mergeProf(o), E, rows, IDX, lang);
        wire(body.querySelector(".sp70"), rows, lang);
        try { var d = document.getElementById("detail"); if (d) d.classList.add("open"); } catch (e) {}
        try { document.dispatchEvent(new CustomEvent("kbsp70:rendered", { detail: { id: o.id } })); } catch (e) {}
      });
    }
    if (IDX) go();
    else { body.innerHTML = '<div class="sp70-skel"></div>'; loadIndex().then(function () { if (body.__sp70 === token) go(); }); }
  }
  window.KEYBAN_SP = { render: render, load: loadIndex, has: function (id) { return !!(IDX && IDX[id]); } };
  if (document.readyState !== "loading") setTimeout(loadIndex, 800); else document.addEventListener("DOMContentLoaded", function () { setTimeout(loadIndex, 800); });
})();
