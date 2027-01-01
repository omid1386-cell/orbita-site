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
    tabs.push(["up", T("پرتاب‌های پیش‌رو", "Upcoming", "القادمة")]);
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
    function F(a, b) { if (b) facts.push('<div class="sp70-d1"><small>' + esc(a) + "</small><b>" + b + "</b></div>"); }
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
    h += '<section class="sp70-pane" data-p="up" data-site="' + esc(E.id) + '"><div class="sp70-card"><p class="sp70-note">' + esc(T("در حال دریافت…", "Loading…", "جارٍ التحميل…")) + "</p></div></section>";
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

  function wire(root, rows, lang, prof) {
    var X = make(lang), T = X.T;
    root.querySelectorAll(".sp70-tab").forEach(function (b) { b.addEventListener("click", function () {
      root.querySelectorAll(".sp70-tab").forEach(function (x) { x.classList.toggle("on", x === b); });
      root.querySelectorAll(".sp70-pane").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-p") === b.getAttribute("data-t")); });
      try { b.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
    }); });
    var fold = root.querySelector("[data-fold]"); if (fold) fold.addEventListener("click", function () { var p = root.querySelector(".sp70-fold"); var o = p.classList.toggle("open"); fold.textContent = o ? T("کمتر", "Less", "أقل") : T("بیشتر", "More", "المزيد"); });
    function rowHTML(r) {
      var res = r.s === "s" ? ["g", T("موفق", "Success", "ناجح")] : (r.s === "f" ? ["r", T("ناموفق", "Failed", "فاشل")] : ["w", T("جزئی", "Partial", "جزئي")]);
      return '<div class="sp70-row' + (r.g ? " grp" : "") + '" data-i="' + r.__i + '" tabindex="0" role="button" aria-expanded="false"><div class="a"><b dir="auto">' + esc(r.n) + '</b><span class="sp70-res ' + res[0] + '">' + esc(res[1]) + '</span></div><div class="b">' + X.d(r.d) + (r.t ? " " + X.d(r.t) + " UTC" : "") + " · " + esc(r.r || "") + (r.o ? " · " + esc(r.o) : "") + (r.pad ? " · " + esc(r.pad) : "") + (r.g ? ' <span class="sp70-tag">' + esc(r.g) + "</span>" : "") + "</div></div>" + '<div class="sp70-dr" hidden></div>';
    }
    function list(sel, moreSel, getRows, countSel) {
      var box = root.querySelector(sel), more = root.querySelector(moreSel); if (!box) return;
      var shown = 0, cur = [];
      function paint(reset) { if (reset) { box.innerHTML = ""; shown = 0; } var next = cur.slice(shown, shown + 25); box.insertAdjacentHTML("beforeend", next.map(rowHTML).join("")); shown += next.length; if (more) more.style.display = shown < cur.length ? "" : "none"; if (countSel) { var c = root.querySelector(countSel); if (c) c.textContent = X.n(cur.length) + " " + T("مورد", "items", "عنصر"); } if (!cur.length) box.innerHTML = '<div class="sp70-empty">' + esc(T("موردی یافت نشد", "No launches match", "لا توجد نتائج")) + "</div>"; }
      function refresh() { cur = getRows().slice().reverse(); paint(true); }
      if (more) more.addEventListener("click", function () { paint(false); });
      refresh(); return refresh;
    }

    /* ---------- v73: launch detail drawer + upcoming tab ---------- */
    rows.forEach(function (r, i) { r.__i = i; });
    var fa = lang === "fa", ar = lang === "ar";
    function ord(n) { return fa ? X.n(n) + "‌امین" : (ar ? "رقم " + X.n(n) : n + (n % 100 > 10 && n % 100 < 14 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"))); }
    function days(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
    function derived(r) {
      var fam = r.rf || r.r, out = [], sorted = rows;                     /* rows are chronological */
      var same = rows.filter(function (x) { return (x.rf || x.r) === fam; }), ni = same.indexOf(r) + 1;
      var sok = same.filter(function (x) { return x.s === "s"; }).length, sf = same.filter(function (x) { return x.s === "f"; }).length;
      if (ni === 1) out.push(T("نخستین پرتاب " + fam + " از این پایگاه بود.", "This was the first " + fam + " launch from this site.", "كان أول إطلاق لـ " + fam + " من هذا الموقع."));
      else out.push(T("این " + ord(ni) + " پرتاب " + fam + " از این پایگاه است؛ تا امروز " + X.n(same.length) + " پرتاب با " + X.n(sok) + " موفق و " + X.n(sf) + " ناموفق ثبت شده.", "This is the " + ord(ni) + " " + fam + " launch from this site; " + same.length + " are recorded so far (" + sok + " successful, " + sf + " failed).", "هذا الإطلاق " + ord(ni) + " لـ " + fam + " من الموقع؛ سُجّل " + X.n(same.length) + " إطلاقاً (" + X.n(sok) + " ناجحاً، " + X.n(sf) + " فاشلاً)."));
      if (r.pad) { var pp = rows.filter(function (x) { return x.pad === r.pad; }); out.push(T("سکوی " + r.pad + ": " + ord(pp.indexOf(r) + 1) + " پرتاب از مجموع " + X.n(pp.length) + " پرتاب این سکو.", "Pad " + r.pad + ": launch " + ord(pp.indexOf(r) + 1) + " of " + pp.length + " from this pad.", "المنصة " + r.pad + ": الإطلاق " + ord(pp.indexOf(r) + 1) + " من " + X.n(pp.length) + ".")); }
      var yr = rows.filter(function (x) { return x.d.slice(0, 4) === r.d.slice(0, 4); });
      out.push(T("در " + X.d(r.d.slice(0, 4)) + " این پایگاه " + X.n(yr.length) + " پرتاب ثبت کرده؛ این مورد " + ord(yr.indexOf(r) + 1) + " بود.", "In " + r.d.slice(0, 4) + " the site recorded " + yr.length + " launches; this was number " + (yr.indexOf(r) + 1) + ".", "في " + r.d.slice(0, 4) + " سجّل الموقع " + X.n(yr.length) + " إطلاقاً؛ وكان هذا رقم " + X.n(yr.indexOf(r) + 1) + "."));
      var same_day = rows.filter(function (x) { return x.d === r.d && x !== r; }).length; if (same_day) out.push(T("در همان روز " + X.n(same_day) + " پرتاب دیگر هم از این پایگاه انجام شد.", same_day + " other launch(es) left this site on the same day.", "أُجري " + X.n(same_day) + " إطلاق آخر في اليوم نفسه."));
      if (r.s === "f" || r.s === "p") {
        var nxt = same.slice(ni).filter(function (x) { return x.s === "s"; })[0], prevOk = 0; for (var k = ni - 2; k >= 0 && same[k].s === "s"; k--) prevOk++;
        out.push(T("نتیجهٔ ثبت‌شده: " + (r.s === "f" ? "شکست" : "شکست جزئی") + "؛ علت فنی در داده‌های ما ثبت نشده است." + (prevOk ? " پیش از آن " + X.n(prevOk) + " پرتاب پیاپی همین موشک موفق بود." : "") + (nxt ? " نخستین پرواز موفق بعدی " + X.n(days(r.d, nxt.d)) + " روز بعد (" + X.dt(nxt.d) + ") انجام شد." : " پرواز موفق بعدی از این پایگاه با این موشک ثبت نشده."), "Recorded outcome: " + (r.s === "f" ? "failure" : "partial failure") + "; the technical cause is not stored in our data." + (prevOk ? " It followed " + prevOk + " consecutive successes of the same vehicle." : "") + (nxt ? " The next successful flight came " + days(r.d, nxt.d) + " days later (" + nxt.d + ")." : " No later successful flight of this vehicle from this site is recorded."), "النتيجة المسجلة: " + (r.s === "f" ? "فشل" : "فشل جزئي") + "؛ السبب الفني غير مسجل في بياناتنا." + (nxt ? " أول رحلة ناجحة تالية بعد " + X.n(days(r.d, nxt.d)) + " يوماً." : "")));
      }
      return out;
    }
    function curatedFor(r) {
      var L = (prof && Array.isArray(prof.launches)) ? prof.launches : []; var f = null;
      L.forEach(function (l) { if (!f && l.date === r.d && (!l.rocket || !r.r || String(l.rocket).toLowerCase().indexOf(String(r.rf || r.r).toLowerCase().split(" ")[0]) > -1 || String(r.r).toLowerCase().indexOf(String(l.rocket).toLowerCase().split(" ")[0]) > -1)) f = l; });
      return f;
    }
    var DUR = { "در حال مأموریت": ["Active in orbit", "قيد المهمة"], "چند دقیقه": ["A few minutes", "بضع دقائق"], "پرواز کوتاه مداری": ["Short orbital flight", "رحلة مدارية قصيرة"], "۳ روز": ["3 days", "3 أيام"] };
    function cl(c, f) {
      if (f === "mass") { var v = fa ? (c.mass_fa || c.mass) : (ar ? (c.mass_ar || c.mass_en || c.mass) : (c.mass_en || c.mass)); return /[\u0600-\u06ff]/.test(v || "") && !fa ? "" : v; }
      if (f === "inc") { var i = fa ? (c.inclination_fa || c.inclination || c.inc) : (c.inclination_en || c.inclination || c.inc); i = String(i || ""); return fa ? i : i.replace(/[\u06f0-\u06f9]/g, function (d) { return d.charCodeAt(0) - 0x6f0; }).replace(/درجه/g, "°"); }
      var d = c.duration; if (!d || d === "—") return ""; if (fa) return d; if (DUR[d]) return ar ? DUR[d][1] : DUR[d][0];
      var t = String(d).replace(/[\u06f0-\u06f9]/g, function (x) { return x.charCodeAt(0) - 0x6f0; }); if (/[\u0600-\u06ff]/.test(t)) { t = t.replace(/دقیقه/, ar ? "دقيقة" : "min").replace(/ساعت/, ar ? "ساعة" : "h").replace(/تا مدار/, ar ? "إلى المدار" : "to orbit").replace(/روز/, ar ? "يوم" : "days"); } return /[\u0600-\u06ff]/.test(t) && !ar ? "" : t;
    }
    function detailHTML(r) {
      var res = r.s === "s" ? T("موفق", "Success", "ناجح") : (r.s === "f" ? T("ناموفق", "Failed", "فاشل") : T("جزئی", "Partial", "جزئي"));
      var kv = function (k, v) { return v ? '<div class="sp70-d1"><span class="sp70-k2">' + esc(k) + "</span><b dir=\"auto\">" + esc(v) + "</b></div>" : ""; };
      var c = curatedFor(r), h = '<div class="sp70-dgrid">' + kv(T("تاریخ و زمان (UTC)", "Date & time (UTC)", "التاريخ والوقت (UTC)"), X.dt(r.d) + (r.t ? " · " + r.t : "")) + kv(T("موشک", "Vehicle", "المركبة"), r.r + (r.rf && r.rf !== r.r ? " (" + r.rf + ")" : "")) + kv(T("شرکت پرتاب", "Provider", "الجهة"), r.p) + kv(T("نوع مأموریت", "Mission type", "نوع المهمة"), r.mt) + kv(T("مدار", "Orbit", "المدار"), r.o) + kv(T("سکو", "Pad", "المنصة"), r.pad) + kv(T("نتیجه", "Outcome", "النتيجة"), res) + kv(T("گروه", "Group", "المجموعة"), r.g) + "</div>";
      if (c) {
        h += '<div class="sp70-dgrid">' + kv(T("جرم محموله", "Payload mass", "كتلة الحمولة"), cl(c, "mass")) + kv(T("شیب مداری", "Inclination", "الميل"), cl(c, "inc")) + kv(T("مدت مأموریت", "Duration", "المدة"), cl(c, "duration")) + "</div>";
        var an = fa ? (c.analysis_fa || c.analysis) : (ar ? c.analysis_ar : (c.analysis_en || c.analysis)); if (an) h += '<div class="sp70-an"><b>' + esc(T("تحلیل این پرتاب", "Launch analysis", "تحليل الإطلاق")) + "</b><p>" + String(an).replace(/<(?!\/?b>)[^>]*>/g, "") + "</p></div>";
      }
      h += '<div class="sp70-an"><b>' + esc(T("تحلیل برپایهٔ داده‌های ثبت‌شده", "Analysis from recorded data", "تحليل من البيانات المسجلة")) + "</b>" + derived(r).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>";
      h += '<div class="sp70-ll" data-ll="' + esc(r.ll || "") + '"><p class="sp70-note">' + esc(T("در حال دریافت توضیح مأموریت…", "Fetching mission description…", "جارٍ جلب وصف المهمة…")) + "</p></div>";
      return h;
    }
    function slimLL(j) {
      var m = j.mission || {}, rk = (j.rocket && j.rocket.configuration) || {}, pd = j.pad || {}, mf = rk.manufacturer || {};
      var nm = function (a) { return (a || []).map(function (x) { return x && (x.name || x.abbrev); }).filter(Boolean); };
      return { name: j.name, status: j.status && j.status.name, failreason: j.failreason, net: j.net, image: j.image && (j.image.image_url || j.image.thumbnail_url || (typeof j.image === "string" ? j.image : "")),
        lsp: j.launch_service_provider && j.launch_service_provider.name,
        mission: { name: m.name, type: m.type, description: m.description, orbit: m.orbit && m.orbit.name, agencies: nm(m.agencies), info: (m.info_urls || []).map(function (u) { return { t: u.title || u.url, u: u.url }; }).slice(0, 6) },
        rocket: { name: rk.full_name || rk.name, mfr: mf.name, maiden: rk.maiden_flight, total: rk.total_launch_count, ok: rk.successful_launches, fail: rk.failed_launches, leo: rk.leo_capacity, gto: rk.gto_capacity, thrust: rk.to_thrust, len: rk.length, dia: rk.diameter, reuse: rk.reusable, wiki: rk.wiki_url, info: rk.info_url },
        pad: { name: pd.name, loc: pd.location && pd.location.name, total: pd.total_launch_count, lat: pd.latitude, lon: pd.longitude, map: pd.map_url, wiki: pd.wiki_url },
        counts: { orb: j.orbital_launch_attempt_count, orbY: j.orbital_launch_attempt_count_year, padN: j.pad_launch_attempt_count, agN: j.agency_launch_attempt_count },
        program: nm(j.program), info: (j.info_urls || []).map(function (u) { return { t: u.title || u.url, u: u.url }; }).slice(0, 8),
        vid: (j.vid_urls || []).map(function (u) { return { t: u.title || u.url, u: u.url }; }).slice(0, 4), patches: (j.mission_patches || []).map(function (x) { return x.image_url; }).filter(Boolean).slice(0, 2) };
    }
    function llInfo(id) {
      var key = "kb_ll2s_" + id, c = null; try { c = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
      if (c && Date.now() - c.t < 30 * 864e5) return Promise.resolve(c.j);
      var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { ac && ac.abort(); }, 9000);
      return fetch("https://ll.thespacedevs.com/2.3.0/launches/" + encodeURIComponent(id) + "/?mode=detailed", ac ? { signal: ac.signal } : {}).then(function (x) { clearTimeout(tm); if (!x.ok) throw 0; return x.json(); }).then(function (j) { var sl = slimLL(j); try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), j: sl })); } catch (e) {} return sl; });
    }
    function fillLL(box) {
      var id = box.getAttribute("data-ll"); if (!id) { box.remove(); return; }
      llInfo(id).then(function (j) {
        var m = j.mission || {}, rk = j.rocket || {}, pd = j.pad || {}, ct = j.counts || {}, h = "";
        var kvv = function (k, v) { return (v !== undefined && v !== null && v !== "") ? '<div class="sp70-d1"><span class="sp70-k2">' + esc(k) + "</span><b dir=\"auto\">" + esc(String(v)) + "</b></div>" : ""; };
        var num = function (v, u) { return (v || v === 0) ? X.n(v) + (u ? " " + u : "") : ""; };
        var link = function (o) { return '<a class="sp70-lk" href="' + esc(o.u) + '" target="_blank" rel="noopener noreferrer">' + esc(o.t) + "</a>"; };
        if (j.image) h += '<img class="sp70-dimg" loading="lazy" referrerpolicy="no-referrer" src="' + esc(j.image) + '" alt="" onerror="this.remove()">';
        h += '<div class="sp70-dgrid">' + kvv(T("مأموریت", "Mission", "المهمة"), m.name) + kvv(T("نوع", "Type", "النوع"), m.type) + kvv(T("مدار", "Orbit", "المدار"), m.orbit) + kvv(T("وضعیت", "Status", "الحالة"), j.status) + kvv(T("ارائه‌دهندهٔ پرتاب", "Launch provider", "مزوّد الإطلاق"), j.lsp) + kvv(T("برنامه", "Program", "البرنامج"), (j.program || []).join("، ")) + kvv(T("نهادهای مأموریت", "Mission agencies", "جهات المهمة"), (m.agencies || []).join("، ")) + "</div>";
        if (j.failreason) h += '<div class="sp70-an"><b>' + esc(T("علت شکست (گزارش‌شده)", "Failure reason (reported)", "سبب الفشل (مُبلَّغ)")) + "</b><p>" + esc(j.failreason) + "</p></div>";
        if (m.description) h += '<div class="sp70-an"><b>' + esc(T("دربارهٔ مأموریت (متن انگلیسی منبع)", "About the mission", "عن المهمة (النص الإنجليزي للمصدر)")) + '</b><p dir="ltr">' + esc(m.description) + "</p></div>";
        if (rk.name) h += '<div class="sp70-an"><b>' + esc(T("موشک: ", "Vehicle: ", "المركبة: ") + rk.name) + '</b><div class="sp70-dgrid">' + kvv(T("سازنده", "Manufacturer", "المصنّع"), rk.mfr) + kvv(T("نخستین پرواز", "Maiden flight", "الرحلة الأولى"), rk.maiden && X.dt(rk.maiden)) + kvv(T("پرتاب‌ها (موفق/ناموفق)", "Launches (ok/failed)", "الإطلاقات (ناجح/فاشل)"), rk.total != null ? X.n(rk.total) + " (" + X.n(rk.ok || 0) + " / " + X.n(rk.fail || 0) + ")" : "") + kvv(T("ظرفیت LEO", "LEO capacity", "سعة LEO"), num(rk.leo, "kg")) + kvv(T("ظرفیت GTO", "GTO capacity", "سعة GTO"), num(rk.gto, "kg")) + kvv(T("تراست برخاست", "Liftoff thrust", "قوة الدفع"), num(rk.thrust, "kN")) + kvv(T("طول", "Length", "الطول"), num(rk.len, "m")) + kvv(T("قطر", "Diameter", "القطر"), num(rk.dia, "m")) + kvv(T("بازاستفاده", "Reusable", "قابلة لإعادة الاستخدام"), rk.reuse === true ? T("بله", "Yes", "نعم") : (rk.reuse === false ? T("خیر", "No", "لا") : "")) + "</div></div>";
        if (pd.name) h += '<div class="sp70-an"><b>' + esc(T("سکو: ", "Pad: ", "المنصة: ") + pd.name) + '</b><div class="sp70-dgrid">' + kvv(T("محل", "Location", "الموقع"), pd.loc) + kvv(T("پرتاب‌های این سکو", "Pad launches", "إطلاقات المنصة"), num(pd.total)) + kvv(T("مختصات", "Coordinates", "الإحداثيات"), (pd.lat != null && pd.lon != null) ? Number(pd.lat).toFixed(5) + ", " + Number(pd.lon).toFixed(5) : "") + "</div></div>";
        if (ct.orb) h += '<div class="sp70-an"><b>' + esc(T("جایگاه در تاریخ پرتاب‌های مداری", "Place in orbital launch history", "الموقع في تاريخ الإطلاقات المدارية")) + "</b><p>" + esc(T("این پرتاب، پرتاب مداری شمارهٔ " + X.n(ct.orb) + " در تاریخ بوده" + (ct.orbY ? "؛ و " + X.n(ct.orbY) + "امین پرتاب مداری همان سال" : "") + (ct.agN ? "؛ و " + X.n(ct.agN) + "امین پرتاب شرکت/سازمان پرتاب‌کننده." : "."), "This was orbital launch attempt #" + ct.orb + " worldwide" + (ct.orbY ? ", #" + ct.orbY + " of its year" : "") + (ct.agN ? ", and #" + ct.agN + " for its launch provider." : "."), "كان هذا الإطلاق المداري رقم " + ct.orb + " عالميًا" + (ct.orbY ? "، ورقم " + ct.orbY + " في عامه" : "") + (ct.agN ? "، ورقم " + ct.agN + " لمزوّد الإطلاق." : "."))) + "</p></div>";
        var L = [].concat(j.vid || [], m.info || [], j.info || []); if (rk.wiki) L.push({ t: T("ویکی‌پدیای موشک", "Vehicle on Wikipedia", "المركبة في ويكيبيديا"), u: rk.wiki }); if (pd.map) L.push({ t: T("نقشهٔ سکو", "Pad map", "خريطة المنصة"), u: pd.map });
        var seen = {}; L = L.filter(function (o) { if (!o || !o.u || seen[o.u]) return false; seen[o.u] = 1; return /^https?:/.test(o.u); });
        if (L.length) h += '<div class="sp70-an"><b>' + esc(T("پیوندهای دقیق این پرتاب", "Exact links for this launch", "روابط دقيقة لهذا الإطلاق")) + '</b><div class="sp70-lks">' + L.map(link).join("") + "</div></div>";
        h += '<p class="sp70-note">' + esc(T("منبع: Launch Library 2", "Source: Launch Library 2", "المصدر: Launch Library 2")) + "</p>";
        box.innerHTML = h;
      }).catch(function () { box.innerHTML = '<p class="sp70-note">' + esc(T("توضیح تکمیلی مأموریت اکنون در دسترس نیست؛ تحلیل بالا از داده‌های ثبت‌شده است.", "Extra mission text is unavailable right now; the analysis above comes from recorded data.", "نص المهمة الإضافي غير متاح الآن؛ التحليل أعلاه من البيانات المسجلة.")) + "</p>"; });
    }
    function toggleRow(row) {
      var dr = row.nextElementSibling; if (!dr || !dr.classList.contains("sp70-dr")) return;
      var open = dr.hasAttribute("hidden");
      if (open && !dr.__f) { dr.innerHTML = detailHTML(rows[+row.getAttribute("data-i")]); dr.__f = 1; var ll = dr.querySelector(".sp70-ll"); if (ll) fillLL(ll); }
      if (open) dr.removeAttribute("hidden"); else dr.setAttribute("hidden", "");
      row.setAttribute("aria-expanded", String(open)); row.classList.toggle("open", open);
    }
    root.addEventListener("click", function (e) { var row = e.target.closest && e.target.closest(".sp70-row[data-i]"); if (row && !e.target.closest("a")) toggleRow(row); });
    root.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".sp70-row[data-i]")) { e.preventDefault(); toggleRow(e.target); } });
    var upPane = root.querySelector('[data-p="up"]'), upBtn = root.querySelector('.sp70-tab[data-t="up"]');
    function fillUp() {
      var K = window.KEYBAN_EVENTS; if (!upPane || !K || !K.ready || !K.ready()) return false;
      var id = upPane.getAttribute("data-site"); upPane.innerHTML = K.siteHTML(id);
      if (upBtn) upBtn.textContent = T("پرتاب‌های پیش‌رو", "Upcoming", "القادمة") + " (" + X.n(K.forSite(id).length) + ")";
      return true;
    }
    if (!fillUp()) { var tries = 0, iv = setInterval(function () { if (fillUp() || ++tries > 20 || !root.isConnected) clearInterval(iv); }, 700); }
    window.addEventListener("keyban:events", function h() { if (!root.isConnected) return window.removeEventListener("keyban:events", h); fillUp(); });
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
        wire(body.querySelector(".sp70"), rows, lang, mergeProf(o));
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
