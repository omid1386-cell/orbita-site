/* Keyban v71 — شناسنامهٔ محل‌های فرود و بازیابی (ساختار جدید)
   داده: data/recovery_v71/landings.json (Launch Library 2، فایل ثابت) + data/recovery_sites.json (رویدادهای شاخص)
   اتصال: app.js شاخهٔ recovery → KEYBAN_RC.render(body, o, lang, fallback) */
(function () {
  "use strict";
  var VER = "20261226-v71b", LD = null, LDP = null, INF = null;
  function jget(u) { return fetch(u + "?_t=" + VER).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function load() { if (!LDP) LDP = Promise.all([jget("data/recovery_v71/landings.json"), jget("data/recovery_v71/infra.json")]).then(function (a) { LD = a[0] || { sites: {} }; INF = a[1] || {}; return LD; }); return LDP; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var PAL = ["#19b5b0", "#c9a24a", "#7a8cff", "#ff9f6b", "#9aa9b8", "#4fd69c", "#d77aff"];
  /* وضعیت بررسی‌شده در ۲۶ دسامبر ۲۰۲۶ */
  var ST = {
    "recovery-lz4": "active", "recovery-lz40": "active", "recovery-lz1": "occasional", "recovery-lz2": "occasional", "recovery-ocisly": "active", "recovery-asog": "active",
    "recovery-jrti": "retired", "recovery-jacklyn": "occasional", "recovery-starbase-catch": "active", "recovery-koonibba": "active", "recovery-dzhezkazgan": "active",
    "recovery-dongfeng": "active", "recovery-siziwang": "occasional", "recovery-dragon-pacific": "active", "recovery-dragon-gulf": "retired", "recovery-starship-indian": "occasional",
    "recovery-kennedy-runway": "occasional", "recovery-white-sands": "dormant", "recovery-utah": "dormant", "recovery-woomera": "dormant", "recovery-edwards": "retired"
  };
  var MT = { "Communications": ["ارتباطی", "Communications", "اتصالات"], "Government/Top Secret": ["دولتی/محرمانه", "Government / classified", "حكومي/سري"], "Resupply": ["تدارکات ایستگاه", "Station resupply", "إمداد"], "Dedicated Rideshare": ["هم‌پرواز", "Rideshare", "رحلة مشتركة"], "Earth Science": ["علوم زمین", "Earth science", "علوم الأرض"], "Human Exploration": ["سرنشین‌دار", "Crewed", "مأهولة"], "Test Flight": ["پرواز آزمایشی", "Test flight", "رحلة تجريبية"], "Navigation": ["ناوبری", "Navigation", "ملاحة"], "Astrophysics": ["اخترفیزیک", "Astrophysics", "فيزياء فلكية"], "Lunar Exploration": ["ماه‌پیمایی", "Lunar", "قمرية"], "Tourism": ["گردشگری", "Tourism", "سياحة"] };

  function make(lang) {
    var fa = lang === "fa", ar = lang === "ar", X = {};
    X.T = function (f, e, a) { return fa ? f : (ar ? a : e); };
    X.n = function (v) { var s = (v == null || v === "") ? "" : Number(v).toLocaleString("en-US"); return fa ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }).replace(/,/g, "٬") : s; };
    X.d = function (s) { s = String(s == null ? "" : s); return fa ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : s; };
    var MF = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"], ME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    X.dt = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ""); if (!m) return X.d(s); var mo = +m[2] - 1, d = +m[3]; return fa ? X.d(d) + " " + MF[mo] + " " + X.d(m[1]) : d + " " + ME[mo] + " " + m[1]; };
    X.mt = function (k) { var v = MT[k]; return v ? v[fa ? 0 : (ar ? 2 : 1)] : (k || X.T("سایر", "Other", "أخرى")); };
    return X;
  }
  function donut(parts, cols, size) {
    var t = parts.reduce(function (a, b) { return a + b; }, 0); if (!t) return "";
    var a = -Math.PI / 2, r = 42, o = '<svg viewBox="0 0 120 120" width="' + (size || 100) + '" height="' + (size || 100) + '" aria-hidden="true">';
    parts.forEach(function (p, i) {
      if (!p) return;
      if (p / t > 0.9999) { o += '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + cols[i] + '" stroke-width="16"/>'; return; }
      var b = a + p / t * 2 * Math.PI, x1 = 60 + r * Math.cos(a), y1 = 60 + r * Math.sin(a), x2 = 60 + r * Math.cos(b), y2 = 60 + r * Math.sin(b);
      o += '<path d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + " A" + r + " " + r + " 0 " + (p / t > .5 ? 1 : 0) + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) + '" fill="none" stroke="' + cols[i] + '" stroke-width="16"/>'; a = b;
    });
    return o + "</svg>";
  }
  function legend(items) { return '<div class="sp70-leg">' + items.map(function (i) { return '<span><i style="background:' + i[1] + '"></i>' + esc(i[0]) + "</span>"; }).join("") + "</div>"; }
  function bars(counts, X) {
    var ys = Object.keys(counts).sort(); if (!ys.length) return "";
    var y0 = +ys[0], y1 = +ys[ys.length - 1], list = []; for (var y = y0; y <= y1; y++) list.push(String(y));
    var mx = Math.max.apply(null, list.map(function (k) { return counts[k] || 0; })) || 1, W = 560, H = 150, slot = (W - 36) / list.length, bw = Math.max(6, Math.min(30, slot - 4)), step = Math.max(1, Math.ceil(list.length / 12));
    var o = '<svg viewBox="0 0 ' + W + " " + (H + 26) + '" class="sp70-svg" role="img">';
    for (var g = 0; g <= 4; g++) { var yy = H - g * H / 4; o += '<line x1="30" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="sp70-grid"/><text x="26" y="' + (yy + 3) + '" class="sp70-ax" text-anchor="end">' + X.n(Math.round(mx * g / 4)) + "</text>"; }
    list.forEach(function (k, i) {
      var v = counts[k] || 0, h = v / mx * H, x = 36 + i * slot + (slot - bw) / 2;
      if (v) o += '<rect x="' + x.toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="2" fill="var(--sp-a)"><title>' + X.d(k) + ": " + X.n(v) + "</title></rect>";
      if (i % step === 0) o += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H + 14) + '" class="sp70-ax" text-anchor="middle">' + X.d(k) + "</text>";
    });
    return o + "</svg>";
  }
  function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function top(map, n) { return Object.keys(map).map(function (k) { return [k, map[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n); }

  /* ردیف‌ها را از دادهٔ کامل می‌سازد؛ اگر نبود، از رویدادهای شاخص */
  function buildRows(o) {
    var src = LD && LD.sites && LD.sites[o.id];
    if (src && src.length) return { full: true, craft: !!(LD.sc_sites && LD.sc_sites.indexOf(o.id) >= 0), rows: src.map(function (r) { return r; }) };
    var ev = (o.events || []).map(function (e) { return { d: e.date, n: e.en, nf: e.fa, r: e.vehicle_en, rf: e.vehicle_fa, ok: e.landing_outcome === "success" ? 1 : (e.landing_outcome === "failure" ? 0 : undefined), src: e.source_url }; });
    ev.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    return { full: false, rows: ev };
  }

  function render(body, o, lang, fallback) {
    var X = make(lang), T = X.T, today = new Date().toISOString().slice(0, 10);
    body.innerHTML = '<div class="sp70"><div class="sp70-skel"></div></div>';
    load().then(function () {
      var B = buildRows(o), rows = B.rows, past = rows.filter(function (r) { return !r.u; }), up = rows.filter(function (r) { return r.u; });
      var okN = past.filter(function (r) { return r.ok === 1; }).length, known = past.filter(function (r) { return r.ok === 1 || r.ok === 0; }).length;
      var first = past.length ? past[0].d : null, last = past.length ? past[past.length - 1].d : null;
      var name = lang === "fa" ? o.fa : (lang === "ar" ? (o.ar || o.en) : o.en), sub = lang === "fa" ? o.en : (o.fa || "");
      var city = lang === "fa" ? o.city_fa : (lang === "ar" ? (o.city_ar || o.city) : o.city), country = lang === "fa" ? o.country_fa : (lang === "ar" ? (o.country_ar || o.country) : o.country);
      var st = o.rstatus || ST[o.id] || "documented", stl = { active: T("فعال", "Active", "نشط"), occasional: T("گاه‌به‌گاه", "Occasional", "متقطع"), dormant: T("خفته", "Dormant", "خامل"), retired: T("بازنشسته", "Retired", "متقاعد"), planned: T("برنامه‌ریزی‌شده", "Planned", "مخطط"), standby: T("بدون استفاده (ذخیره)", "Unused (standby)", "غير مستخدم (احتياطي)"), documented: T("ثبت‌شده", "Documented", "موثق") }[st];
      var typ = { booster: T("بوستر", "Booster", "معزز"), capsule: T("کپسول", "Capsule", "كبسولة"), runway: T("باند", "Runway", "مدرج"), droneship: T("کشتی فرود", "Drone ship", "سفينة هبوط"), tower: T("دکل گرفتن", "Tower catch", "برج الإمساك"), splashdown_zone: T("ناحیهٔ فرود دریایی", "Splashdown zone", "منطقة هبوط بحري"), mixed: T("چندمنظوره", "Mixed", "متعدد") }[o.recovery_type] || "";
      var desc = lang === "fa" ? o.fa_d : (lang === "ar" ? (o.ar_d || o.en_d) : o.en_d);
      desc = String(desc || "").split(/\n\s*منبع تکمیلی|\n\s*Additional source|\n\s*مصدر إضافي/)[0].split("\n\n")[0];
      var op = lang === "fa" ? o.op_fa : (lang === "ar" ? (o.op_ar || o.op) : o.op);
      var h = '<div class="sp70"><div class="sp70-head"><div class="sp70-crumb">' + esc([country, city].filter(Boolean).join(" › ")) + '</div><h2 class="sp70-title">' + esc(name) + '</h2><div class="sp70-en">' + esc(sub) + "</div>";
      h += '<div class="sp70-chips"><span class="sp70-chip sp70-st-' + (st === "active" ? "active" : "dormant") + '">' + stl + '</span><span class="sp70-chip">' + typ + '</span><span class="sp70-chip sp70-chip-wrap">' + esc(op || "") + '</span><span class="sp70-chip">' + X.d(o.lat.toFixed(4)) + "°, " + X.d(o.lon.toFixed(4)) + "°</span></div></div>";
      h += '<div class="sp70-kpis sp70-kpis4"><div class="sp70-k"><b>' + X.n(past.length) + "</b><span>" + T("فرود ثبت‌شده", "Recorded landings", "هبوط مسجل") + "</span></div>" +
        '<div class="sp70-k"><b>' + (known ? X.d(Math.round(okN / known * 100)) + "٪".replace("٪", lang === "fa" ? "٪" : "%") : "—") + "</b><span>" + T("نرخ موفقیت", "Success rate", "نسبة النجاح") + "</span></div>" +
        '<div class="sp70-k"><b>' + (first ? X.d(first.slice(0, 4)) : "—") + "</b><span>" + T("نخستین", "First", "الأول") + "</span></div>" +
        '<div class="sp70-k"><b>' + (last ? X.d(last.slice(0, 4)) : "—") + "</b><span>" + T("آخرین", "Latest", "الأخير") + "</span></div></div>";
      var tabs = [["ov", T("نمای کلی", "Overview", "نظرة عامة")], ["ld", T("فرودها", "Landings", "عمليات الهبوط")]];
      if (B.full && past.length >= 3) tabs.push(["st", T("آمار", "Statistics", "إحصاءات")]);
      var hasSn = B.full && past.some(function (r) { return r.sn; }); if (hasSn) tabs.push(["bs", T("بوسترها", "Boosters", "المعززات")]);
      var IF = INF && INF[o.id]; if (IF && IF.items && IF.items.length) tabs.splice(2, 0, ["if", T("زیرساخت", "Infrastructure", "البنية التحتية")]);
      tabs.push(["sr", T("منابع", "Sources", "المصادر")]);
      h += '<div class="sp70-tabs">' + tabs.map(function (t, i) { return '<button class="sp70-tab' + (i ? "" : " on") + '" data-t="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>";

      /* نمای کلی */
      var ov = '<div class="sp70-pane on" data-p="ov">';
      var an = [];
      if (first) { var f0 = past[0]; an.push(T("نخستین فرود ثبت‌شده در این محل ", "The first recorded landing here was ", "أول هبوط مسجل هنا ") + X.dt(first) + (f0.n ? " (" + esc(f0.n) + ")" : "") + T("؛ ", "; ", "؛ ")); }
      if (B.full) {
        var yc = {}; past.forEach(function (r) { yc[r.d.slice(0, 4)] = (yc[r.d.slice(0, 4)] || 0) + 1; }); var ty = top(yc, 1)[0];
        if (ty) an.push(T("پرکارترین سال ", "busiest year ", "أنشط سنة ") + X.d(ty[0]) + T(" با ", " with ", " بـ ") + X.n(ty[1]) + T(" فرود.", " landings.", " عملية هبوط."));
        var sc = {}; past.forEach(function (r) { if (r.sn) sc[r.sn] = (sc[r.sn] || 0) + 1; }); var tb = top(sc, 1)[0];
        if (tb && tb[1] > 1) an.push(" " + T("بوستر ", "Booster ", "المعزز ") + esc(tb[0]) + T(" بیشترین بازگشت به این محل را دارد (", " returned here most often (", " عاد إلى هنا أكثر من غيره (") + X.n(tb[1]) + T(" بار).", " times).", " مرة)."));
      }
      if (up.length) an.push(" " + X.n(up.length) + T(" فرود برنامه‌ریزی‌شده در دادهٔ پرتاب‌ها ثبت شده است.", " planned landings are listed in the launch data.", " عمليات هبوط مخطط لها في بيانات الإطلاق."));
      if (an.length) ov += '<div class="sp70-an"><b>' + T("تحلیل", "Analysis", "تحليل") + "</b>" + an.join("") + "</div>";
      if (desc) ov += '<div class="sp70-card"><h3>' + T("دربارهٔ این محل", "About this site", "عن هذا الموقع") + "</h3><p>" + esc(desc) + "</p></div>";
      var km = B.full ? median(past.filter(function (r) { return r.km != null; }).map(function (r) { return r.km; })) : null;
      var prec = { representative: T("نقطهٔ مرجع (نه مرکز دقیق سکو)", "Reference point (not the exact pad centre)", "نقطة مرجعية (ليست مركز المنصة بدقة)") }[o.coordinate_precision] || T("نقطهٔ مرجع", "Reference point", "نقطة مرجعية");
      ov += '<div class="sp70-card"><h3>' + T("مشخصات", "Facts", "معلومات") + '</h3><div class="sp70-facts">' +
        '<div class="sp70-f"><small>' + T("نوع", "Type", "النوع") + "</small>" + typ + "</div>" +
        '<div class="sp70-f"><small>' + T("روش", "Method", "الطريقة") + "</small>" + esc(lang === "fa" ? o.method_fa : (lang === "ar" ? (o.method_ar || o.method_en) : o.method_en)) + "</div>" +
        '<div class="sp70-f"><small>' + T("متصدی", "Operator", "المشغّل") + "</small>" + esc(op || "") + "</div>" +
        '<div class="sp70-f"><small>' + T("دقت مختصات", "Coordinate precision", "دقة الإحداثيات") + "</small>" + prec + "</div>" +
        (km != null ? '<div class="sp70-f"><small>' + T("فاصلهٔ میانه تا پرتاب‌گاه", "Median distance to launch pad", "متوسط المسافة إلى منصة الإطلاق") + "</small>" + X.d(km.toFixed(1)) + " km</div>" : "") +
        '<div class="sp70-f"><small>' + T("منبع فهرست فرودها", "Landing list source", "مصدر قائمة الهبوط") + "</small>" + (B.full ? "Launch Library 2" : T("رویدادهای شاخص (ثبت جزئی)", "Highlighted events (partial)", "أحداث بارزة (جزئي)")) + "</div></div></div>";
      /* رویدادهای شاخص */
      if (o.events && o.events.length) {
        ov += '<div class="sp70-card"><h3>' + T("رویدادهای شاخص", "Highlighted events", "أحداث بارزة") + "<small>" + X.n(o.events.length) + "</small></h3>" +
          o.events.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).map(function (e) {
            return '<div class="sp70-row"><div class="a"><b>' + esc(lang === "fa" ? e.fa : e.en) + '</b><span class="sp70-res ' + (e.landing_outcome === "success" ? "g" : e.landing_outcome === "failure" ? "r" : "w") + '">' + (e.landing_outcome === "success" ? T("موفق", "Success", "ناجح") : e.landing_outcome === "failure" ? T("ناموفق", "Failed", "فشل") : T("نامشخص", "Unknown", "غير معروف")) + '</span></div><div class="b">' + X.dt(e.date) + (e.source_url ? ' · <a class="sp70-link" target="_blank" rel="noopener noreferrer" href="' + esc(e.source_url) + '">' + T("منبع", "source", "المصدر") + "</a>" : "") + "</div></div>";
          }).join("") + "</div>";
      }
      ov += "</div>";

      /* فرودها */
      var ld = '<div class="sp70-pane" data-p="ld">';
      if (B.full) {
        var yrs = {}, sns = {}, mts = {}; rows.forEach(function (r) { yrs[r.d.slice(0, 4)] = 1; if (r.sn) sns[r.sn] = 1; if (r.m) mts[r.m] = 1; });
        ld += '<div class="sp70-filters"><select data-f="y"><option value="">' + T("همهٔ سال‌ها", "All years", "كل السنوات") + "</option>" + Object.keys(yrs).sort().reverse().map(function (y) { return '<option value="' + y + '">' + X.d(y) + "</option>"; }).join("") + "</select>" +
          '<select data-f="m"><option value="">' + T("همهٔ مأموریت‌ها", "All missions", "كل المهام") + "</option>" + Object.keys(mts).sort().map(function (m) { return '<option value="' + esc(m) + '">' + esc(X.mt(m)) + "</option>"; }).join("") + "</select>" +
          (Object.keys(sns).length ? '<select data-f="s"><option value="">' + T("همهٔ بوسترها", "All boosters", "كل المعززات") + "</option>" + Object.keys(sns).sort().map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("") + "</select>" : "") +
          '<select data-f="r"><option value="">' + T("همهٔ نتایج", "All results", "كل النتائج") + '</option><option value="1">' + T("موفق", "Success", "ناجح") + '</option><option value="0">' + T("ناموفق", "Failed", "فشل") + '</option><option value="u">' + T("برنامه‌ریزی‌شده", "Planned", "مخطط") + "</option></select></div>";
      }
      ld += '<div class="sp70-card"><h3>' + T("فرودهای ثبت‌شده", "Recorded landings", "عمليات الهبوط المسجلة") + '<small data-cnt></small></h3><div data-list></div><button class="sp70-btn" data-more style="display:none">' + T("نمایش بیشتر", "Show more", "عرض المزيد") + "</button>" +
        (B.full ? "" : '<p class="sp70-note">' + T("فهرست کامل فرودهای این محل از منبع ثابت در دسترس نیست؛ فقط رویدادهای شاخص و منبع‌دار نمایش داده می‌شود.", "A complete landing list is not available for this site; only sourced highlights are shown.", "قائمة الهبوط الكاملة غير متاحة لهذا الموقع؛ تُعرض الأحداث البارزة الموثقة فقط.") + "</p>") + "</div></div>";

      /* آمار */
      var stp = "";
      if (B.full && past.length >= 3) {
        var yc2 = {}; past.forEach(function (r) { yc2[r.d.slice(0, 4)] = (yc2[r.d.slice(0, 4)] || 0) + 1; });
        var mc = {}; past.forEach(function (r) { var k = r.n && /starlink/i.test(r.n) ? "Starlink" : r.m || "—"; mc[k] = (mc[k] || 0) + 1; });
        var mtop = top(mc, 6), mrest = past.length - mtop.reduce(function (a, b) { return a + b[1]; }, 0), mparts = mtop.map(function (x) { return x[1]; }), mleg = mtop.map(function (x, i) { return [(x[0] === "Starlink" ? "Starlink" : X.mt(x[0])) + " — " + X.n(x[1]), PAL[i]]; });
        if (mrest > 0) { mparts.push(mrest); mleg.push([T("سایر", "Other", "أخرى") + " — " + X.n(mrest), PAL[6]]); }
        var fl = past.filter(function (r) { return r.fn; }), buckets = [[1, 1], [2, 2], [3, 5], [6, 10], [11, 20], [21, 999]], bn = buckets.map(function (b) { return fl.filter(function (r) { return r.fn >= b[0] && r.fn <= b[1]; }).length; });
        var bl = buckets.map(function (b, i) { return [(b[0] === b[1] ? X.n(b[0]) : b[1] === 999 ? X.n(b[0]) + "+" : X.n(b[0]) + "–" + X.n(b[1])) + " — " + X.n(bn[i]), PAL[i]]; });
        stp = '<div class="sp70-pane" data-p="st"><div class="sp70-card"><h3>' + T("فرود در هر سال", "Landings per year", "الهبوط في كل سنة") + "</h3>" + bars(yc2, X) + "</div>" +
          '<div class="sp70-grid2"><div class="sp70-card"><h3>' + T("سهم مأموریت‌ها", "Mission mix", "توزيع المهام") + '</h3><div class="sp70-dn">' + donut(mparts, PAL) + legend(mleg) + "</div></div>" +
          (fl.length ? '<div class="sp70-card"><h3>' + T("پروازِ چندم بوستر؟", "Which flight of the booster?", "الرحلة رقم كم للمعزز؟") + '</h3><div class="sp70-dn">' + donut(bn, PAL) + legend(bl) + '</div><p class="sp70-note">' + T("هر برش نشان می‌دهد بوستر هنگام این فرود چندمین پروازش بوده است.", "Each slice shows how many flights the booster had flown at that landing.", "تبيّن كل شريحة عدد رحلات المعزز عند هذا الهبوط.") + "</p></div></div>"  : "")+
          '<div class="sp70-card"><h3>' + T("نتیجهٔ فرودها", "Outcome", "النتيجة") + '</h3><div class="sp70-dn">' + donut([okN, known - okN], ["#4fd69c", "#ff7b7b"]) + legend([[T("موفق", "Success", "ناجح") + " — " + X.n(okN), "#4fd69c"], [T("ناموفق", "Failed", "فشل") + " — " + X.n(known - okN), "#ff7b7b"]]) + "</div></div></div>";
      }
      /* بوسترها */
      var bsp = "";
      if (hasSn) {
        var agg = {}; past.forEach(function (r) { if (!r.sn) return; var a = agg[r.sn] || (agg[r.sn] = { n: 0, mx: 0, ok: 0, first: r.d, last: r.d }); a.n++; a.mx = Math.max(a.mx, r.fn || 0); if (r.ok === 1) a.ok++; a.last = r.d; });
        var list = Object.keys(agg).map(function (k) { return [k, agg[k]]; }).sort(function (a, b) { return b[1].n - a[1].n || b[1].mx - a[1].mx; }).slice(0, 15);
        bsp = '<div class="sp70-pane" data-p="bs"><div class="sp70-card"><h3>' + T("بوسترهایی که بیشتر به اینجا بازگشته‌اند", "Boosters that returned here most", "المعززات الأكثر عودة إلى هنا") + "<small>" + X.n(Object.keys(agg).length) + " " + T("بوستر", "boosters", "معزز") + "</small></h3>" +
          list.map(function (x) { return '<div class="sp70-pad"><div><b>' + esc(x[0]) + "</b><small>" + T("از ", "from ", "من ") + X.dt(x[1].first) + T(" تا ", " to ", " إلى ") + X.dt(x[1].last) + " · " + T("بیشینهٔ پرواز: ", "max flight: ", "أقصى رحلة: ") + X.n(x[1].mx) + '</small></div><span class="sp70-num">' + X.n(x[1].n) + "</span></div>"; }).join("") + "</div></div>";
      }
      var ifp = "";
      if (IF && IF.items && IF.items.length) {
        var ix = lang === "fa" ? 0 : (lang === "ar" ? 2 : 1);
        ifp = '<div class="sp70-pane" data-p="if"><div class="sp70-card"><h3>' + T("زیرساخت و مشخصات فنی", "Infrastructure and specifications", "البنية التحتية والمواصفات") + '</h3><div class="sp70-facts sp70-facts1">' +
          IF.items.map(function (it) { return '<div class="sp70-f"><small>' + esc(it.k[ix]) + "</small>" + esc(it.v[ix]) + "</div>"; }).join("") + "</div>" +
          (IF.src && IF.src.length ? '<p class="sp70-note">' + T("منبع: ", "Source: ", "المصدر: ") + IF.src.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u.replace(/^https:\/\//, "").split("/")[0]) + "</a>"; }).join(" · ") + "</p>" : "") + "</div></div>";
      }
      /* منابع */
      var srcs = {}; (o.events || []).forEach(function (e) { if (e.source_url) srcs[e.source_url] = e.source_publisher || e.source_url; }); if (o.coordinate_source_url) srcs[o.coordinate_source_url] = T("منبع مختصات", "Coordinate source", "مصدر الإحداثيات");
      var sr = '<div class="sp70-pane" data-p="sr"><div class="sp70-card"><h3>' + T("منابع", "Sources", "المصادر") + "</h3><ul class=\"sp70-ul\">" + (B.full ? "<li>Launch Library 2 — " + (B.craft ? T("فهرست فرود فضاپیماها از ۲۰۱۵ به بعد؛ ممکن است ناقص باشد (به‌روزرسانی ", "spacecraft landing records from 2015 on; may be incomplete (as of ", "سجلات هبوط المركبات من 2015؛ قد تكون ناقصة (حتى ") : T("فهرست فرودهای مرحله‌های اول (به‌روزرسانی ", "first-stage landing records (as of ", "سجلات هبوط المراحل الأولى (حتى ")) + X.d(LD.as_of || "") + ")</li>" : "") + Object.keys(srcs).map(function (u) { return '<li><a class="sp70-link" target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + esc(srcs[u]) + "</a></li>"; }).join("") + "</ul></div></div>";

      body.innerHTML = h + ov + ld + ifp + stp + bsp + sr + "</div>";
      var root = body.querySelector(".sp70");
      root.querySelectorAll(".sp70-tab").forEach(function (b) { b.addEventListener("click", function () { root.querySelectorAll(".sp70-tab").forEach(function (x) { x.classList.toggle("on", x === b); }); root.querySelectorAll(".sp70-pane").forEach(function (p) { p.classList.toggle("on", p.getAttribute("data-p") === b.getAttribute("data-t")); }); }); });
      /* فهرست فرودها */
      var shown = 25, flt = {};
      function rowHtml(r) {
        var res = r.u ? '<span class="sp70-res w">' + T("برنامه‌ریزی‌شده", "Planned", "مخطط") + "</span>" : r.ok === 1 ? '<span class="sp70-res g">' + T("موفق", "Success", "ناجح") + "</span>" : r.ok === 0 ? '<span class="sp70-res r">' + T("ناموفق", "Failed", "فشل") + "</span>" : '<span class="sp70-res w">' + T("نامشخص", "Unknown", "غير معروف") + "</span>";
        var meta = [X.dt(r.d)]; if (r.r || r.rf) meta.push(esc(lang === "fa" && r.rf ? r.rf : r.r)); if (r.sn) meta.push("<span class=\"sp70-tag\">" + esc(r.sn) + (r.fn ? " · " + T("پرواز ", "flight ", "رحلة ") + X.n(r.fn) : "") + "</span>"); if (r.m) meta.push(esc(X.mt(r.m))); if (r.km != null) meta.push(X.d(r.km.toFixed(1)) + " km"); if (r.src) meta.push('<a class="sp70-link" target="_blank" rel="noopener noreferrer" href="' + esc(r.src) + '">' + T("منبع", "source", "المصدر") + "</a>");
        return '<div class="sp70-row"><div class="a"><b>' + esc((lang === "fa" && r.nf) || r.n || "") + "</b>" + res + '</div><div class="b">' + meta.join(" · ") + "</div></div>";
      }
      function paint() {
        var L = rows.slice().reverse().filter(function (r) {
          if (flt.y && r.d.slice(0, 4) !== flt.y) return false; if (flt.m && r.m !== flt.m) return false; if (flt.s && r.sn !== flt.s) return false;
          if (flt.r === "u") return !!r.u; if (flt.r === "1") return r.ok === 1; if (flt.r === "0") return r.ok === 0; return true;
        });
        root.querySelector("[data-cnt]").textContent = X.n(L.length);
        root.querySelector("[data-list]").innerHTML = L.length ? L.slice(0, shown).map(rowHtml).join("") : '<div class="sp70-empty">' + T("موردی یافت نشد", "Nothing found", "لا توجد نتائج") + "</div>";
        var mb = root.querySelector("[data-more]"); mb.style.display = L.length > shown ? "" : "none";
      }
      root.querySelectorAll("[data-f]").forEach(function (s) { s.addEventListener("change", function () { flt[s.getAttribute("data-f")] = s.value; shown = 25; paint(); }); });
      root.querySelector("[data-more]").addEventListener("click", function () { shown += 25; paint(); });
      paint();
    }).catch(function () { if (fallback) fallback(); });
  }
  window.KEYBAN_RC = { render: render, load: load };
})();
