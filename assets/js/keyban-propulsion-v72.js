/* Keyban v72 — لایهٔ تکمیلی شناسنامهٔ شرکت‌های پیشران (کنار ساختار فعلی، نه جای آن)
   داده: data/propulsion_v72/ext.json (منبع‌دار)، engine_index.json (فهرست ۱۳۵ موتور برای نمودار مقایسه)
   اتصال: app.js → KEYBAN_PR.panel(kind, o, lang) / engineExtra / timeline / glossary */
(function () {
  "use strict";
  var VER = "20261226-v72a", EXT = null, IDX = null, CO = null, LP = null;
  function jget(u) { return fetch(u + "?_t=" + VER).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function load() {
    if (!LP) LP = Promise.all([jget("data/propulsion_v72/ext.json"), jget("data/propulsion_v72/engine_index.json"), jget("data/companies_propulsion.json")]).then(function (a) {
      EXT = a[0] || { companies: {}, glossary: [] }; IDX = (a[1] && a[1].engines) || [];
      CO = {}; (a[2] && (a[2].companies || a[2]) || []).forEach(function (c) { if (c && c.id) CO[c.id] = c; });
      refresh();
    });
    return LP;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var MF = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
    ME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    MA = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  function mk(lang) {
    var fa = lang === "fa", ar = lang === "ar", X = {};
    X.T = function (f, e, a) { return fa ? f : (ar ? a : e); };
    X.L = function (o) { return o ? (o[lang] || o.en || o.fa || "") : ""; };
    X.d = function (s) { s = String(s == null ? "" : s); return fa ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : s; };
    X.n = function (v, dp) { if (v == null || isNaN(v)) return "—"; var s = Number(v).toLocaleString("en-US", { maximumFractionDigits: dp == null ? 1 : dp }); return fa ? X.d(s).replace(/,/g, "٬") : s; };
    X.dt = function (s) {
      var m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(s || ""); if (!m) return X.d(s);
      var M = fa ? MF : (ar ? MA : ME);
      if (!m[2]) return X.d(m[1]);
      if (!m[3]) return (fa || ar ? M[+m[2] - 1] + " " + X.d(m[1]) : M[+m[2] - 1] + " " + m[1]);
      return fa ? X.d(+m[3]) + " " + M[+m[2] - 1] + " " + X.d(m[1]) : (ar ? m[3] * 1 + " " + M[+m[2] - 1] + " " + m[1] : (+m[3]) + " " + M[+m[2] - 1] + " " + m[1]);
    };
    X.thr = function (kn) {
      if (kn == null) return "—";
      if (kn >= 1000) return X.n(kn / 1000, 2) + (fa ? " مگانیوتن" : (ar ? " ميغا نيوتن" : " MN"));
      if (kn >= 1) return X.n(kn, kn < 10 ? 1 : 0) + (fa ? " کیلونیوتن" : (ar ? " كيلو نيوتن" : " kN"));
      if (kn >= 0.001) return X.n(kn * 1000, 1) + (fa ? " نیوتن" : (ar ? " نيوتن" : " N"));
      return X.n(kn * 1e6, 1) + (fa ? " میلی‌نیوتن" : (ar ? " ميلي نيوتن" : " mN"));
    };
    return X;
  }
  var ST = {
    active: ["فعال", "Active", "نشطة", "#4fd69c"], acquired: ["تملک‌شده", "Acquired", "مُستحوَذ عليها", "#7a8cff"],
    dormant: ["خفته", "Dormant", "خاملة", "#c9a24a"], shutdown: ["تعطیل‌شده", "Shut down", "مُغلقة", "#ff7a7a"], facility: ["مرکز آزمون", "Test facility", "منشأة اختبار", "#19b5b0"]
  };
  var ES = { operational: ["عملیاتی", "Operational", "عملياتي"], development: ["در توسعه", "In development", "قيد التطوير"], demonstrated: ["نمایش پروازی", "Flight-demonstrated", "عُرض في الطيران"], retired: ["بازنشسته", "Retired", "متقاعد"] };
  var CY = { ORSC: ["احتراق مرحله‌ای اکسیژن‌غنی", "Oxygen-rich staged combustion", "احتراق مرحلي غني بالأكسجين"], FFSC: ["احتراق مرحله‌ای جریان کامل", "Full-flow staged combustion", "احتراق مرحلي كامل التدفق"], CATALYST: ["چرخهٔ کاتالیستی بسته", "Closed catalyst cycle", "دورة محفز مغلقة"] };
  var TY = { milestone: ["🏁", "#c9a24a"], funding: ["💰", "#7a8cff"], contract: ["📝", "#19b5b0"], flight: ["🚀", "#4fd69c"], hotfire: ["🔥", "#ff9f6b"], qualification: ["✅", "#4fd69c"], failure: ["⚠️", "#ff7a7a"] };
  var CL = { electric: ["الکتریکی", "Electric", "كهربائي", "#d77aff"], coldgas: ["گاز سرد", "Cold gas", "غاز بارد", "#9aa9b8"], liquid: ["مایع", "Liquid", "سائل", "#19b5b0"], hybrid: ["هیبریدی", "Hybrid", "هجين", "#ff9f6b"], solid: ["جامد", "Solid", "صلب", "#c9a24a"] };
  function tx(arr, lang) { return arr ? arr[lang === "fa" ? 0 : (lang === "ar" ? 2 : 1)] : ""; }
  function tier(t, X) {
    var d = EXT && EXT.trust_levels && EXT.trust_levels[t]; if (!t || !d) return "";
    return '<span class="pr72-tier pr72-t' + esc(t) + '" title="' + esc(X.L(d)) + '">' + X.T("اعتماد", "Trust", "الثقة") + " " + esc(t) + "</span>";
  }
  function srcLink(u, X) { return u ? ' <a class="pr72-src" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + X.T("منبع", "Source", "المصدر") + '">↗</a>' : ""; }

  /* ───────── تب «وضعیت و زنجیرهٔ تأمین» ───────── */
  function supply(o, lang) {
    var X = mk(lang), e = EXT.companies[o.id], c = CO[o.id] || o, h = '<div class="pr72">';
    if (!e) {
      return h + '<div class="pr72-card pr72-pending">' + X.T("وضعیت، تأمین‌کنندگان و مشتریان این شرکت هنوز با منبع مستقل راستی‌آزمایی نشده است؛ به‌محض تأیید، در همین تب اضافه می‌شود.",
        "Status, customers and suppliers for this company are still being verified against independent sources and will appear here once confirmed.",
        "لم يُتحقق بعد من حالة هذه الشركة وعملائها وموردها عبر مصادر مستقلة، وستظهر هنا فور التأكد.") + "</div></div>";
    }
    var s = ST[e.status] || ST.active;
    h += '<div class="pr72-head"><span class="pr72-badge" style="--c:' + s[3] + '">' + esc(tx(s, lang)) + "</span>" + tier(e.tier, X) +
      '<span class="pr72-asof">' + X.T("بررسی‌شده در", "Checked", "التحقق في") + " " + esc(X.dt(EXT.checked)) + "</span></div>";
    h += '<div class="pr72-grid">';
    h += cell(X.T("مرحلهٔ شرکت", "Company stage", "مرحلة الشركة"), X.L(e.stage));
    if (e.employees) h += cell(X.T("نیروی انسانی", "Employees", "الموظفون"), "≈ " + X.n(e.employees.n, 0) + " (" + X.dt(e.employees.asof) + ")" + srcLink(e.employees.src, X));
    if (e.ownership) h += cell(X.T("مالکیت", "Ownership", "الملكية"), esc(X.L(e.ownership)));
    if (c.founded) h += cell(X.T("سال تأسیس", "Founded", "سنة التأسيس"), X.d(c.founded));
    h += "</div>";
    if (e.certifications && e.certifications.length) h += '<div class="pr72-card"><b>🛡️ ' + X.T("گواهی‌ها و ثبت‌ها", "Certifications and registrations", "الشهادات والتسجيلات") + '</b><div class="pr72-chips">' + e.certifications.map(function (z) { return '<span class="pr72-chip">' + esc(z.id) + srcLink(z.src, X) + "</span>"; }).join("") + "</div></div>";
    if (e.insight) h += '<div class="pr72-card pr72-insight"><b>💡 ' + X.T("چرا مهم است؟", "Why it matters", "لماذا يهم؟") + "</b><p>" + esc(X.L(e.insight)) + "</p></div>";
    if (e.funding && e.funding.length) {
      var tot = e.funding.reduce(function (a, f) { return a + (f.usd_m || 0); }, 0), hasUsd = e.funding.some(function (f) { return f.usd_m; });
      h += '<div class="pr72-card"><b>💰 ' + X.T("سرمایه‌گذاری تأییدشده", "Confirmed funding", "التمويل المؤكد") + '</b><div class="pr72-rows">';
      e.funding.forEach(function (f) {
        var amt = f.usd_m ? X.n(f.usd_m, 1) + " " + X.T("میلیون دلار", "US$ M", "مليون دولار") : (f.eur_m ? X.n(f.eur_m, 1) + " " + X.T("میلیون یورو", "€ M", "مليون يورو") : (f.jpy_m ? X.n(f.jpy_m, 0) + " " + X.T("میلیون ین", "JPY M", "مليون ين") : (f.inr_cr ? X.n(f.inr_cr, 1) + " " + X.T("کرور روپیه", "INR crore", "كرور روبية") : "")));
        h += '<div class="pr72-row"><span class="pr72-dt">' + esc(X.dt(f.date)) + "</span><span><b><bdi>" + esc(X.L(f.round)) + "</bdi></b>" + (amt ? " — <bdi>" + amt + "</bdi>" : "") + (f.note ? " · " + esc(X.L(f.note)) : "") + srcLink(f.src, X) + "</span></div>";
      });
      h += "</div><div class=\"pr72-foot\">" + (hasUsd ? X.T("جمع دورهای دلاری فهرست‌شده: ", "Sum of listed US$ rounds: ", "مجموع الجولات بالدولار المدرجة: ") + X.n(tot, 1) + " " + X.T("میلیون دلار؛ ", "US$ M; ", "مليون دولار؛ ") : "") + X.T("ممکن است دورهای دیگری هم بوده باشد.", "other rounds may exist.", "وقد توجد جولات أخرى.") + "</div></div>";
    }
    if (e.customers && e.customers.length) {
      h += '<div class="pr72-card"><b>🔗 ' + X.T("مشتریان و شرکای تأمین", "Customers and supply links", "العملاء وروابط التوريد") + '</b><div class="pr72-rows">';
      e.customers.forEach(function (k) {
        var nm = k.id ? '<a href="#" class="pr72-lnk" data-open="' + esc(k.id) + '" data-cat="' + esc(k.cat || "launch") + '">' + esc(k.name) + "</a>" : esc(k.name);
        h += '<div class="pr72-row"><span class="pr72-kind pr72-k-' + esc(k.kind || "x") + '"></span><span><b>' + nm + "</b> — " + esc(X.L(k.role)) + srcLink(k.src, X) + "</span></div>";
      });
      h += "</div></div>";
    }
    if (e.facilities && e.facilities.length) {
      h += '<div class="pr72-card"><b>🏭 ' + X.T("تأسیسات و آزمون", "Facilities and testing", "المنشآت والاختبار") + '</b><div class="pr72-rows">';
      e.facilities.forEach(function (f) { h += '<div class="pr72-row"><span>' + esc(X.L(f)) + srcLink(f.src, X) + "</span></div>"; });
      h += "</div></div>";
    }
    return h + "</div>";
  }
  function cell(k, v) { return '<div class="pr72-cell"><small>' + esc(k) + "</small><div>" + v + "</div></div>"; }

  /* ───────── تب «مقایسهٔ فنی»: نردبان رانش لگاریتمی + جدول ───────── */
  function ladder(o, lang, X) {
    var lanes = ["electric", "coldgas", "liquid", "hybrid", "solid"], W = 560, LH = 36, PT = 10, PL = 8, H = PT + lanes.length * LH + 34;
    var lo = -6.2, hi = 4.2, sx = function (kn) { return PL + (Math.log10(kn) - lo) / (hi - lo) * (W - PL - 6); };
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" class="pr72-svg" role="img" aria-label="' + X.T("نمودار رانش موتورها (مقیاس لگاریتمی)", "Engine thrust chart (log scale)", "مخطط دفع المحركات (مقياس لوغاريتمي)") + '">';
    lanes.forEach(function (k, i) { var y = PT + i * LH; s += '<line x1="0" x2="' + W + '" y1="' + (y + LH / 2) + '" y2="' + (y + LH / 2) + '" class="pr72-lane"/>'; });
    [[-6, "1 mN"], [-3, "1 N"], [0, "1 kN"], [3, "1 MN"]].forEach(function (t) {
      var x = sx(Math.pow(10, t[0])); s += '<line x1="' + x + '" x2="' + x + '" y1="' + PT + '" y2="' + (H - 26) + '" class="pr72-gl"/><text x="' + x + '" y="' + (H - 8) + '" class="pr72-ax" text-anchor="middle">' + X.d(t[1]) + "</text>";
    });
    var seed = {}, mine = [], rest = [];
    IDX.forEach(function (g, gi) { if (!g.kn || g.cls === "facility" || lanes.indexOf(g.cls) < 0) return; (g.co === o.id ? mine : rest).push([g, gi]); });
    function dot(p, big) {
      var g = p[0], li = lanes.indexOf(g.cls), key = li + ":" + Math.round(Math.log10(g.kn) * 6); seed[key] = (seed[key] || 0) + 1;
      var jy = ((seed[key] % 5) - 2) * 5.2, cx = sx(g.kn), cy = PT + li * LH + LH / 2 + jy, col = CL[g.cls][3];
      var nm = lang === "fa" ? g.fa : (lang === "ar" ? g.ar : g.en), co = CO[g.co] ? (lang === "fa" ? CO[g.co].fa : (lang === "ar" ? (CO[g.co].ar || CO[g.co].en) : CO[g.co].en)) : g.co;
      return '<circle class="pr72-dot' + (big ? " pr72-me" : "") + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (big ? 8.5 : 4.6) + '" fill="' + col + '" data-t="' + esc(nm + " — " + co + " — " + X.thr(g.kn)) + '" tabindex="0"><title>' + esc(nm + " — " + co + " — " + X.thr(g.kn)) + "</title></circle>";
    }
    rest.forEach(function (p) { s += dot(p, false); }); mine.forEach(function (p) { s += dot(p, true); });
    s += "</svg>";
    var lab = '<div class="pr72-lanes">' + lanes.map(function (k) { return '<span><i style="background:' + CL[k][3] + '"></i>' + esc(tx(CL[k], lang)) + "</span>"; }).join("") + "</div>";
    return { svg: s, labels: lab, n: mine.length, total: rest.length + mine.length };
  }
  function specTable(o, lang, X) {
    var e = EXT.companies[o.id], engs = (CO[o.id] && CO[o.id].engine_products_bilingual) || [];
    if (!engs.length) return "";
    var h = '<div class="pr72-card"><b>⚙️ ' + X.T("مشخصات موتورهای این شرکت", "Engine specifications", "مواصفات محركات الشركة") + '</b><div class="pr72-scroll"><table class="pr72-tbl"><thead><tr><th>' + X.T("موتور", "Engine", "المحرك") + "</th><th>" + X.T("رانش", "Thrust", "الدفع") + "</th><th>" + X.T("وضعیت", "Status", "الحالة") + "</th><th>" + X.T("نخستین پرواز", "First flight", "أول طيران") + "</th><th>" + X.T("پروازها", "Flights", "الرحلات") + "</th></tr></thead><tbody>";
    engs.forEach(function (g, i) {
      var ix = IDX.filter(function (z) { return z.co === o.id && z.i === i; })[0], x = e && e.engines && e.engines[g.name_en] || {};
      var st = x.state ? tx(ES[x.state], lang) : (lang === "fa" ? (g.status_fa || "—") : (g.status_en || "—"));
      var kn = x.kn || (ix && ix.kn);
      h += "<tr><td><b>" + esc(lang === "fa" ? (g.name_fa || g.name_en) : (lang === "ar" ? (g.name_ar || g.name_en) : g.name_en)) + "</b></td><td>" + (kn ? esc(X.thr(kn)) : "—") + srcLink(x.src, X) + "</td><td>" + esc(st) + "</td><td>" + (x.first_flight ? esc(X.dt(x.first_flight)) : "—") + "</td><td>" + (x.flights ? X.n(x.flights, 0) + '<small class="pr72-asof"> (' + esc(X.dt(x.flights_asof)) + ")</small>" : "—") + "</td></tr>";
    });
    return h + "</tbody></table></div></div>";
  }
  function compareBox(o, lang, X) {
    var ids = {}; IDX.forEach(function (g) { if (g.kn && g.cls !== "facility") ids[g.co] = 1; });
    var list = Object.keys(ids).filter(function (k) { return k !== o.id && CO[k]; }).sort(function (a, b) { return nm(a, lang).localeCompare(nm(b, lang)); });
    var opt = '<option value="">' + X.T("— یک شرکت انتخاب کنید —", "— choose a company —", "— اختر شركة —") + "</option>" + list.map(function (k) { return '<option value="' + esc(k) + '">' + esc(nm(k, lang)) + "</option>"; }).join("");
    return '<div class="pr72-card"><b>⚖️ ' + X.T("مقایسه با شرکت دیگر", "Compare with another company", "قارن مع شركة أخرى") + '</b><select class="pr72-sel" data-me="' + esc(o.id) + '" aria-label="' + X.T("شرکت مقایسه", "Company to compare", "الشركة للمقارنة") + '">' + opt + '</select><div class="pr72-cmp"></div></div>';
  }
  function nm(id, lang) { var c = CO[id]; return c ? (lang === "fa" ? c.fa : (lang === "ar" ? (c.ar || c.en) : c.en)) : id; }
  function cmpTable(a, b, lang) {
    var X = mk(lang);
    function facts(id) {
      var c = CO[id] || {}, es = IDX.filter(function (g) { return g.co === id && g.cls !== "facility"; }), kn = es.map(function (g) { return g.kn; }).filter(Boolean), cl = {};
      es.forEach(function (g) { cl[g.cls] = 1; });
      var ex = EXT.companies[id], s = ST[(ex && ex.status) || ""];
      return [lang === "fa" ? (c.country_fa || c.country) : (lang === "ar" ? (c.country_ar || c.country) : c.country), c.founded ? X.d(c.founded) : "—", X.n(es.length, 0),
        kn.length ? X.thr(Math.max.apply(null, kn)) : "—", kn.length ? X.thr(Math.min.apply(null, kn)) : "—", Object.keys(cl).map(function (k) { return tx(CL[k], lang); }).join(lang === "fa" || lang === "ar" ? "، " : ", ") || "—", s ? tx(s, lang) : "—"];
    }
    var A = facts(a), B = facts(b), rows = [X.T("کشور", "Country", "الدولة"), X.T("سال تأسیس", "Founded", "التأسيس"), X.T("تعداد موتور ثبت‌شده", "Engines listed", "عدد المحركات"), X.T("بیشترین رانش", "Max thrust", "أعلى دفع"), X.T("کمترین رانش", "Min thrust", "أدنى دفع"), X.T("خانوادهٔ فناوری", "Technology classes", "فئات التقنية"), X.T("وضعیت شرکت", "Company status", "حالة الشركة")];
    var h = '<div class="pr72-scroll"><table class="pr72-tbl"><thead><tr><th></th><th>' + esc(nm(a, lang)) + "</th><th>" + esc(nm(b, lang)) + "</th></tr></thead><tbody>";
    rows.forEach(function (r, i) { h += "<tr><td>" + esc(r) + "</td><td>" + esc(A[i]) + "</td><td>" + esc(B[i]) + "</td></tr>"; });
    return h + "</tbody></table></div>";
  }
  function compare(o, lang) {
    var X = mk(lang), L = ladder(o, lang, X), h = '<div class="pr72">';
    h += '<div class="pr72-card"><b>📊 ' + X.T("نردبان رانش: جایگاه موتورهای این شرکت میان همهٔ موتورهای اطلس", "Thrust ladder: where this company's engines sit among every engine in the atlas", "سلّم الدفع: موقع محركات الشركة بين كل محركات الأطلس") + "</b>";
    h += '<div class="pr72-note">' + X.T("هر نقطه یک موتور است؛ محور افقی لگاریتمی است، یعنی هر گام ۱۰ برابر قبلی. نقطه‌های درشت از این شرکت‌اند. روی نقطه بزنید.", "Each dot is one engine; the axis is logarithmic, each step ten times the last. Large dots belong to this company. Tap a dot.", "كل نقطة محرك؛ المحور لوغاريتمي، كل خطوة عشرة أضعاف سابقتها. النقاط الكبيرة لهذه الشركة. المس نقطة.") + "</div>";
    h += L.svg + '<div class="pr72-cap" aria-live="polite">' + (L.n ? "" : X.T("برای موتورهای این شرکت رانش عددی هنوز ثبت نشده است.", "No numeric thrust is recorded yet for this company's engines.", "لا يوجد دفع رقمي مسجل لمحركات هذه الشركة بعد.")) + "</div>" + L.labels;
    h += '<div class="pr72-foot">' + X.T("موتورهای دارای رانش عددی در نمودار: ", "Engines with numeric thrust plotted: ", "محركات بدفع رقمي في المخطط: ") + X.n(L.total, 0) + " " + X.T("از " + X.n(IDX.length, 0) + " موتور ثبت‌شده؛ مراکز آزمون نمایش داده نمی‌شوند.", "of " + IDX.length + " recorded; test facilities are not shown.", "من " + IDX.length + " مسجّلًا؛ لا تُعرض منشآت الاختبار.") + "</div></div>";
    return h + specTable(o, lang, X) + compareBox(o, lang, X) + "</div>";
  }

  /* ───────── افزودنی‌های تب موتورها و تست‌ها ───────── */
  function engineExtra(o, eng, lang) {
    if (!EXT) return "";
    var X = mk(lang), e = EXT.companies[o.id], x = e && e.engines && e.engines[eng.name_en]; if (!x) return "";
    var g = "";
    function m(k, v) { if (v) g += '<div class="pr72-cell"><small>' + esc(k) + "</small><div>" + v + "</div></div>"; }
    m(X.T("رانش (تراز دریا)", "Thrust (sea level)", "الدفع (مستوى البحر)"), x.kn ? esc(X.thr(x.kn)) + srcLink(x.src, X) : "");
    m(X.T("چرخهٔ کار", "Cycle", "الدورة"), x.cycle_text ? esc(X.L(x.cycle_text)) : (x.cycle && CY[x.cycle] ? esc(tx(CY[x.cycle], lang)) : ""));
    m(X.T("تکانهٔ ویژه", "Specific impulse", "الدفع النوعي"), x.isp_s ? X.n(x.isp_s, 0) + " " + X.T("ثانیه", "s", "ث") : "");
    m(X.T("پیشران", "Propellant", "الدافع"), x.propellant ? "<bdi>" + esc(x.propellant) + "</bdi>" : "");
    m(X.T("نخستین پرواز", "First flight", "أول طيران"), x.first_flight ? esc(X.dt(x.first_flight)) : "");
    m(X.T("پروازهای موفق", "Successful flights", "الرحلات الناجحة"), x.flights ? X.n(x.flights, 0) + " (" + esc(X.dt(x.flights_asof)) + ")" : "");
    m(X.T("قابل‌استفادهٔ مجدد", "Reusable", "قابل لإعادة الاستخدام"), x.reusable == null ? "" : (x.reusable ? X.T("بله", "Yes", "نعم") : X.T("خیر", "No", "لا")));
    return g ? '<div class="pr72 pr72-eng"><div class="pr72-grid">' + g + "</div></div>" : "";
  }
  function timeline(o, lang) {
    if (!EXT) return "";
    var X = mk(lang), e = EXT.companies[o.id]; if (!e || !e.timeline || !e.timeline.length) return "";
    var h = '<div class="pr72"><div class="pr72-card"><b>🧭 ' + X.T("خط زمانی تأییدشده (با منبع)", "Verified timeline (sourced)", "خط زمني مؤكد (بمصادر)") + '</b><ol class="pr72-tl">';
    e.timeline.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (t) {
      var ty = TY[t.type] || TY.milestone;
      h += '<li style="--c:' + ty[1] + '"><span class="pr72-dt">' + ty[0] + " " + esc(X.dt(t.date)) + "</span><span>" + esc(t[lang] || t.en) + (t.tier ? " " + tier(t.tier, X) : "") + srcLink(t.src, X) + "</span></li>";
    });
    return h + "</ol></div></div>";
  }
  function glossary(lang) {
    if (!EXT || !EXT.glossary) return "";
    var X = mk(lang), h = '<details class="pr72 pr72-gl-box"><summary>📖 ' + X.T("اصطلاح‌نامهٔ پیشران (برای خواننده‌های غیرمتخصص)", "Propulsion glossary (for non-specialists)", "قاموس الدفع (لغير المتخصصين)") + "</summary>";
    EXT.glossary.forEach(function (g) { h += '<div class="pr72-gi"><b>' + esc(g[lang] || g.en) + (lang !== "en" ? ' <bdi class="pr72-en">' + esc(g.k) + "</bdi>" : "") + "</b><p>" + esc(g["d_" + lang] || g.d_en) + "</p></div>"; });
    return h + "</details>";
  }

  /* ───────── اتصال به app.js ───────── */
  function panel(kind, o, lang) {
    var body = "";
    if (EXT) body = kind === "supply" ? supply(o, lang) : compare(o, lang);
    else { load(); body = '<div class="pr72"><div class="pr72-card">…</div></div>'; }
    return '<div class="pr72-host" data-kind="' + kind + '" data-co="' + esc(o.id) + '" data-lang="' + lang + '">' + body + "</div>";
  }
  function refresh() {
    var hs = document.querySelectorAll(".pr72-host"); Array.prototype.forEach.call(hs, function (el) {
      var o = CO[el.getAttribute("data-co")]; if (!o) return; var k = el.getAttribute("data-kind"), l = el.getAttribute("data-lang");
      el.innerHTML = k === "supply" ? supply(o, l) : compare(o, l);
    });
  }
  document.addEventListener("click", function (ev) {
    var d = ev.target.closest && ev.target.closest(".pr72-dot");
    if (d) { var cap = d.closest(".pr72-card").querySelector(".pr72-cap"); if (cap) cap.textContent = d.getAttribute("data-t"); return; }
    var a = ev.target.closest && ev.target.closest(".pr72-lnk");
    if (a) { ev.preventDefault(); if (window.openDetailById) window.openDetailById(a.getAttribute("data-open"), a.getAttribute("data-cat") || "launch"); }
  });
  document.addEventListener("keydown", function (ev) {
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("pr72-dot")) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  document.addEventListener("change", function (ev) {
    var s = ev.target; if (!s.classList || !s.classList.contains("pr72-sel")) return;
    var host = s.closest(".pr72-host"), lang = host ? host.getAttribute("data-lang") : "fa", box = s.parentNode.querySelector(".pr72-cmp");
    box.innerHTML = s.value ? cmpTable(s.getAttribute("data-me"), s.value, lang) : "";
  });
  window.KEYBAN_PR = { panel: panel, engineExtra: engineExtra, timeline: timeline, glossary: glossary, ready: load, ext: function () { return EXT; } };
  if (document.readyState !== "loading") load(); else document.addEventListener("DOMContentLoaded", load);
})();
