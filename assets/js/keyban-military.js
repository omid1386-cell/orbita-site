/* Keyban — لایهٔ «نظامی فضایی»: شناسنامهٔ سازمان‌های نظامی فضایی (۵ تب).
   اتصال: app.js → KEYBAN_MIL.render(record, lang). داده: data/companies_military.json */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var ME = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    MF = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"],
    MA = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MIS = {
    comms: ["ارتباطات امن", "Secure communications", "اتصالات آمنة"], nav: ["ناوبری", "Navigation", "الملاحة"],
    missile_warning: ["هشدار موشکی", "Missile warning", "الإنذار بالصواريخ"], ssa: ["آگاهی از وضعیت فضا", "Space domain awareness", "الوعي بالمجال الفضائي"],
    isr: ["شناسایی و تصویربرداری", "Intelligence & imaging", "الاستطلاع والتصوير"], launch: ["پرتاب", "Launch", "الإطلاق"],
    counterspace: ["توان ضدفضایی", "Counterspace", "القدرات المضادة للفضاء"], c2: ["فرماندهی و کنترل", "Command & control", "القيادة والسيطرة"], weather: ["هواشناسی", "Weather", "الأرصاد"]
  };
  var KIND = {
    nav: ["ناوبری", "Navigation", "ملاحة"], comms: ["ارتباطات", "Communications", "اتصالات"], missile_warning: ["هشدار موشکی", "Missile warning", "إنذار صاروخي"],
    isr: ["شناسایی", "ISR", "استطلاع"], ssa: ["رصد فضا", "Space surveillance", "رصد الفضاء"], launch: ["پرتاب", "Launch", "إطلاق"], test: ["آزمایشی", "Experimental", "تجريبي"], counterspace: ["ضدفضایی", "Counterspace", "مضاد للفضاء"]
  };
  var ST = { operational: ["فعال", "Operational", "عامل"], development: ["در حال توسعه", "In development", "قيد التطوير"], retired: ["بازنشسته", "Retired", "متقاعد"], classified: ["محرمانه", "Classified", "سري"] };
  function mk(lang) {
    var fa = lang === "fa", ar = lang === "ar", X = {};
    X.T = function (f, e, a) { return fa ? f : (ar ? a : e); };
    X.L = function (o) { return o ? (o[lang] || o.en || o.fa || "") : ""; };
    X.P = function (d, i) { return d ? d[fa ? 0 : (ar ? 2 : 1)] : (i || ""); };
    X.en = function (s) { return '<span class="mil-en">' + esc(s) + "</span>"; };
    X.dt = function (s) {
      var m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(s || ""); if (!m) return X.en(s || "—");
      var M = fa ? MF : (ar ? MA : ME);
      if (!m[2]) return X.en(m[1]);
      if (!fa && !ar) return X.en((m[3] ? +m[3] + " " : "") + M[+m[2] - 1] + " " + m[1]);
      return (m[3] ? X.en(+m[3]) + " " : "") + M[+m[2] - 1] + " " + X.en(m[1]);
    };
    X.basis = function (b) { return b === "estimate" ? '<span class="mil-tag mil-t2">' + X.T("برآورد", "Estimate", "تقدير") + "</span>" : '<span class="mil-tag mil-t1">' + X.T("علنی", "Official", "رسمي") + "</span>"; };
    X.src = function (u) { return u ? ' <a class="mil-src" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="source">↗</a>' : ""; };
    X.lk = function (nm, id, cat) {
      if (id) return '<a class="mil-lk" href="#" data-open="' + esc(id) + '" data-cat="' + esc(cat || "launch") + '">' + X.en(nm) + "</a>";
      return '<span class="mil-chip">' + X.en(nm) + "</span>";
    };
    return X;
  }
  function cellH(l, v) { return '<div class="pr72-cell"><small>' + l + "</small><b>" + v + "</b></div>"; }
  function tab(id, on, inner) { return '<div id="compTabMil' + id + '" class="site-tab-content' + (on ? " active" : "") + '" style="display:' + (on ? "block" : "none") + ';"><div class="pr72">' + inner + "</div></div>"; }
  var STYPE = { launch: ["پرتاب", "Launch", "إطلاق"], c2: ["فرماندهی و کنترل", "Command & control", "قيادة وسيطرة"], ground_station: ["ایستگاه زمینی", "Ground station", "محطة أرضية"], radar: ["رادار و رصد", "Radar & surveillance", "رادار ورصد"], training: ["آموزش", "Training", "تدريب"], hq: ["مقر فرماندهی", "Headquarters", "مقر القيادة"], test: ["آزمون", "Test", "اختبار"], data_processing: ["پردازش داده", "Data processing", "معالجة البيانات"] };
  var PREC = { site: ["مختصات در سطح سایت", "Site-level coordinates", "إحداثيات على مستوى الموقع"], base: ["مختصات در سطح پایگاه", "Base-level coordinates", "إحداثيات على مستوى القاعدة"], city: ["مختصات در سطح شهر", "City-level coordinates", "إحداثيات على مستوى المدينة"] };
  function renderBase(o, lang) {
    var X = mk(lang), fa = lang === "fa", h = "";
    var nm = fa ? (o.name_fa || o.name_en) : (lang === "ar" ? (o.name_ar || o.name_en) : o.name_en);
    var sub = fa ? o.name_en : (o.name_fa || o.name_en);
    var cty = fa ? (o.country_fa || o.country) : (lang === "ar" ? (o.country_ar || o.country) : o.country);
    var city = fa ? (o.city_fa || o.city) : (lang === "ar" ? (o.city_ar || o.city) : o.city);
    var rs = o.role_systems || [], un = o.units_hosted || [], ow = o.owners_linked || [];
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;"><div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div class="mil-ic" aria-hidden="true">📍</div><div><div class="d-kicker">' + X.T("پایگاه و سایت نظامی فضایی", "Military space base / site", "قاعدة وموقع عسكري فضائي") + "</div>";
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(nm) + '">' + esc(nm) + "</h2></div></div>";
    h += '<span class="badge-private" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + (o.site_types || []).slice(0, 2).map(function (t) { return esc(X.P(STYPE[t], t)); }).join(" · ") + "</span></div>";
    h += '<div class="d-sub" style="margin-top:4px;">' + esc(sub || "") + (o.abbr ? ' · <span class="mil-en">' + esc(o.abbr) + "</span>" : "") + "</div>";
    h += '<div class="pr72-head" style="margin-top:6px;"><span class="pr72-badge" style="--c:' + (o.status === "inactive" ? "#c9a24a" : "#19b58a") + '">' + X.P(o.status === "inactive" ? ["غیرفعال", "Inactive", "غير نشط"] : ["فعال", "Active", "نشط"]) + '</span><span class="pr72-chip">' + esc(cty || "") + '</span><span class="pr72-tier pr72-t' + esc(o.tier || "B") + '">' + X.T("اعتماد ", "Trust ", "الثقة ") + esc(o.tier || "B") + "</span></div>";
    var names = [X.T("نمای کلی", "Overview", "نظرة عامة"), X.T("نقش و سامانه‌ها", "Role & systems", "الدور والأنظمة"), X.T("یگان‌ها و ارتباطات", "Units & links", "الوحدات والروابط"), X.T("خط زمانی", "Timeline", "الجدول الزمني")];
    h += '<div class="site-tabs" style="margin-top:10px;">';
    names.forEach(function (n, i) { h += '<button class="site-tab-btn' + (i ? "" : " active") + '" onclick="switchCompTab(\'mil' + i + "', this)\">" + n + "</button>"; });
    h += "</div>";
    var t0 = '<div class="pr72-card pr72-insight"><b>💡 ' + X.T("در یک نگاه", "At a glance", "نظرة سريعة") + "</b><p>" + esc(X.L(o.summary)) + "</p></div>";
    t0 += '<div class="pr72-grid mil-cnt">' + cellH(X.T("آغاز به کار", "Established", "التأسيس"), X.dt(String(o.founded || "").slice(0, 4))) + cellH(X.T("متولیان", "Owners", "الجهات المالكة"), X.en((o.owners || []).length || "—")) + cellH(X.T("یگان‌ها", "Units", "الوحدات"), X.en(un.length || "—")) + cellH(X.T("سامانه‌ها", "Systems", "الأنظمة"), X.en(rs.length || "—")) + "</div>";
    if (X.L(o.why_here)) t0 += '<div class="pr72-card"><b>🧭 ' + X.T("چرا اینجا؟", "Why here?", "لماذا هنا؟") + "</b><p style=\"margin:2px 0 0;line-height:1.8\">" + esc(X.L(o.why_here)) + "</p></div>";
    if ((o.key_facts || []).length) {
      t0 += '<div class="pr72-card"><b>📊 ' + X.T("اعداد کلیدی", "Key figures", "أرقام رئيسية") + '</b><div class="pr72-rows">';
      o.key_facts.forEach(function (k) { t0 += '<div class="pr72-row"><span class="mil-k">' + esc(X.L(k.label)) + "</span><span>" + esc(X.L(k.value)) + " " + X.basis(k.basis) + X.src(k.src) + "</span></div>"; });
      t0 += "</div></div>";
    }
    t0 += '<div class="pr72-foot"><a class="mil-lk" href="#" data-mil-compare="1">' + X.T("مقایسهٔ کشورها", "Country comparison", "مقارنة الدول") + "</a></div>";
    t0 += '<div class="pr72-foot">📌 ' + esc(city || "") + " · " + X.en(Number(o.lat).toFixed(4) + ", " + Number(o.lon).toFixed(4)) + " · " + esc(X.P(PREC[o.coord_precision], "")) + X.src(o.coord_src) + "</div>";
    var t1 = '<div class="pr72-card"><b>🎯 ' + X.T("نوع کارکرد", "Function", "الوظيفة") + '</b><div class="pr72-chips">' + (o.site_types || []).map(function (t) { return '<span class="pr72-chip">' + esc(X.P(STYPE[t], t)) + "</span>"; }).join("") + "</div></div>";
    t1 += rs.length ? '<div class="pr72-note">' + X.T("روی هر مورد بزنید.", "Tap an item.", "اضغط على أي عنصر.") + "</div>" : "";
    rs.forEach(function (r, i) { t1 += '<details class="pr72-gl-box mil-sys"' + (i === 0 ? " open" : "") + '><summary><b>' + esc(r.name) + '</b></summary><div class="pr72-gi"><p>' + esc(X.L(r.why)) + "</p></div></details>"; });
    var t2 = '<div class="pr72-card"><b>🏛️ ' + X.T("سازمان‌های متولی", "Owning organizations", "الجهات المسؤولة") + '</b><div class="pr72-chips">' + (ow.length ? ow.map(function (x) { return X.lk(x.name, x.id, "military"); }).join(" ") : "—") + "</div></div>";
    if (un.length) t2 += '<div class="pr72-card"><b>🪖 ' + X.T("یگان‌های مستقر", "Hosted units", "الوحدات المستضافة") + '</b><div class="pr72-rows">' + un.map(function (u) { return '<div class="pr72-row"><span><b>' + esc(X.L(u.name)) + "</b>" + (X.L(u.note) ? '<br><small class="pr72-pending">' + esc(X.L(u.note)) + "</small>" : "") + "</span></div>"; }).join("") + "</div></div>";
    if (o.site_id) t2 += '<div class="pr72-card"><b>🚀 ' + X.T("پایگاه پرتاب هم‌مکان", "Co-located launch site", "موقع الإطلاق المجاور") + '</b><div class="pr72-chips"><a class="mil-lk" href="#" data-open="' + esc(o.site_id) + '" data-cat="site">' + esc(o.site_name || o.site_id) + "</a></div></div>";
    var tl = (o.timeline || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var t3 = '<div class="pr72-card"><ul class="pr72-tl" style="--c:#c9a24a">' + tl.map(function (e) { return '<li><span class="pr72-dt">' + X.dt(e.date) + "</span><span>" + esc(X.L(e)) + X.src(e.src) + "</span></li>"; }).join("") + "</ul></div>";
    h += tab(0, true, t0) + tab(1, false, t1) + tab(2, false, t2) + tab(3, false, t3);
    return h;
  }
  function renderContractor(o, lang) {
    var X = mk(lang), fa = lang === "fa", h = "";
    var nm = fa ? (o.name_fa || o.name_en) : (lang === "ar" ? (o.name_ar || o.name_en) : o.name_en);
    var sub = fa ? o.name_en : (o.name_fa || o.name_en);
    var cty = fa ? (o.country_fa || o.country) : (lang === "ar" ? (o.country_ar || o.country) : o.country);
    var city = fa ? (o.city_fa || o.city) : (lang === "ar" ? (o.city_ar || o.city) : o.city);
    var pg = o.programs || [], cu = o.customers_linked || [], rl = o.military_roles || [];
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;"><div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div class="mil-ic" aria-hidden="true">🏭</div><div><div class="d-kicker">' + X.T("پیمانکار دفاعی فضایی", "Defense space contractor", "مقاول دفاع فضائي") + "</div>";
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(nm) + '">' + esc(nm) + "</h2></div></div>";
    h += '<span class="badge-private" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(X.L(o.org_type)) + "</span></div>";
    h += '<div class="d-sub" style="margin-top:4px;">' + esc(sub || "") + (o.abbr ? ' · <span class="mil-en">' + esc(o.abbr) + "</span>" : "") + "</div>";
    h += '<div class="pr72-head" style="margin-top:6px;"><span class="pr72-chip">' + esc(cty || "") + '</span><span class="pr72-tier pr72-t' + esc(o.tier || "B") + '">' + X.T("اعتماد ", "Trust ", "الثقة ") + esc(o.tier || "B") + "</span></div>";
    var names = [X.T("نمای کلی", "Overview", "نظرة عامة"), X.T("نقش و برنامه‌ها", "Roles & programs", "الأدوار والبرامج"), X.T("مشتریان و ارتباط", "Customers & links", "العملاء والروابط"), X.T("خط زمانی", "Timeline", "الجدول الزمني")];
    h += '<div class="site-tabs" style="margin-top:10px;">';
    names.forEach(function (n, i) { h += '<button class="site-tab-btn' + (i ? "" : " active") + '" onclick="switchCompTab(\'mil' + i + "', this)\">" + n + "</button>"; });
    h += "</div>";
    var t0 = '<div class="pr72-card pr72-insight"><b>💡 ' + X.T("در یک نگاه", "At a glance", "نظرة سريعة") + "</b><p>" + esc(X.L(o.summary)) + "</p></div>";
    t0 += '<div class="pr72-grid mil-cnt">' + cellH(X.T("تأسیس", "Founded", "التأسيس"), X.dt(String(o.founded || "").slice(0, 4))) + cellH(X.T("برنامه‌ها", "Programs", "البرامج"), X.en(pg.length || "—")) + cellH(X.T("مشتریان", "Customers", "العملاء"), X.en(cu.length || "—")) + cellH(X.T("مقر", "HQ", "المقر"), esc(city || "—")) + "</div>";
    if ((o.key_facts || []).length) {
      t0 += '<div class="pr72-card"><b>📊 ' + X.T("اعداد کلیدی", "Key figures", "أرقام رئيسية") + '</b><div class="pr72-rows">';
      o.key_facts.forEach(function (k) { t0 += '<div class="pr72-row"><span class="mil-k">' + esc(X.L(k.label)) + "</span><span>" + esc(X.L(k.value)) + " " + X.basis(k.basis) + X.src(k.src) + "</span></div>"; });
      t0 += "</div></div>";
    }
    t0 += '<div class="pr72-foot"><a class="mil-lk" href="#" data-mil-compare="1">' + X.T("مقایسهٔ کشورها", "Country comparison", "مقارنة الدول") + "</a></div>";
    t0 += '<div class="pr72-foot">📌 ' + esc(city || "") + " · " + X.en(Number(o.lat).toFixed(4) + ", " + Number(o.lon).toFixed(4)) + (o.parent ? " · " + X.T("زیر نظر ", "Parent: ", "تابعة لـ ") + esc(o.parent) : "") + "</div>";
    var t1 = '<div class="pr72-card"><b>🎯 ' + X.T("نقش در فضای نظامی", "Military-space roles", "الدور في الفضاء العسكري") + '</b><div class="pr72-chips">' + rl.map(function (r) { return '<span class="pr72-chip">' + esc(X.L(r)) + "</span>"; }).join("") + "</div></div>";
    pg.forEach(function (p, i) {
      var cl = p.customer_linked ? X.lk(p.customer_linked.name, p.customer_linked.id, "military") : esc(p.customer || "");
      t1 += '<details class="pr72-gl-box mil-sys"' + (i === 0 ? " open" : "") + "><summary><b>" + esc(p.name) + '</b></summary><div class="pr72-gi"><div class="pr72-chips"><span class="pr72-chip">' + esc(X.L(p.kind)) + "</span>" + (cl ? " " + cl : "") + "</div><p>" + esc(X.L(p.why)) + X.src(p.src) + "</p></div></details>";
    });
    var t2 = '<div class="pr72-card"><b>🏛️ ' + X.T("سازمان‌های مشتری", "Customer organizations", "الجهات العميلة") + '</b><div class="pr72-chips">' + (cu.length ? cu.map(function (x) { return X.lk(x.name, x.id, "military"); }).join(" ") : "—") + "</div></div>";
    if (o.atlas_link) t2 += '<div class="pr72-card"><b>🛰️ ' + X.T("در اطلس صنعت فضایی", "In the space-industry atlas", "في أطلس الصناعة الفضائية") + '</b><div class="pr72-chips">' + X.lk(o.atlas_link.name, o.atlas_link.id, o.atlas_link.cat) + "</div></div>";
    if (o.site) t2 += '<div class="pr72-foot"><a class="mil-lk" href="' + esc(o.site) + '" target="_blank" rel="noopener noreferrer">' + X.T("وب‌سایت رسمی", "Official site", "الموقع الرسمي") + "</a></div>";
    var tl = (o.timeline || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var t3 = '<div class="pr72-card"><ul class="pr72-tl" style="--c:#c9a24a">' + tl.map(function (e) { return '<li><span class="pr72-dt">' + X.dt(e.date) + "</span><span>" + esc(X.L(e)) + X.src(e.src) + "</span></li>"; }).join("") + "</ul></div>";
    h += tab(0, true, t0) + tab(1, false, t1) + tab(2, false, t2) + tab(3, false, t3);
    return h;
  }
  var CMP = null;
  function flag(c) { return String(c || "").toUpperCase().replace(/./g, function (ch) { return String.fromCodePoint(127397 + ch.charCodeAt(0)); }); }
  function renderCompare(d, lang) {
    var X = mk(lang), fa = lang === "fa", h = "";
    var cs = (d.countries || []).slice();
    var CAP = { tested: ["آزمایش‌شده", "Tested", "جُرّب", "#d9534f"], developing: ["در حال توسعه", "Developing", "قيد التطوير", "#c9a24a"], documented: ["مستند", "Documented", "موثّق", "#d9534f"], none: ["ندارد", "None", "لا يوجد", "#5b6b7a"], unknown: ["نامشخص", "Unknown", "غير معروف", "#5b6b7a"] };
    function cap(v) { var c = CAP[v] || CAP.unknown; return '<span class="pr72-chip" style="border-color:' + c[3] + ';color:' + c[3] + '">' + esc(X.P(c)) + "</span>"; }
    function nm(c) { return flag(c.iso) + " " + esc(X.L(c.name)); }
    h += '<div class="d-head" style="display:flex; align-items:center; gap:10px; margin-inline-end: 35px;"><div class="mil-ic" aria-hidden="true">⚖️</div><div><div class="d-kicker">' + X.T("لایهٔ نظامی فضایی", "Military space layer", "طبقة الفضاء العسكري") + '</div><h2 class="d-title d-title-company" style="margin:0;">' + X.T("مقایسهٔ کشورها", "Country comparison", "مقارنة الدول") + "</h2></div></div>";
    var names = [X.T("نمای کلی", "Overview", "نظرة عامة"), X.T("نمودار", "Charts", "مخططات"), X.T("ضدماهواره", "Counterspace", "مكافحة الفضاء")];
    h += '<div class="site-tabs" style="margin-top:10px;">';
    names.forEach(function (n, i) { h += '<button class="site-tab-btn' + (i ? "" : " active") + '" onclick="switchCompTab(\'mil' + i + "', this)\">" + n + "</button>"; });
    h += "</div>";
    var t0 = '<div class="pr72-card pr72-insight"><b>💡 ' + X.T("در یک نگاه", "At a glance", "نظرة سريعة") + "</b><p>" + X.T("۱۴ کشور در یک جدول: چه کسی نیروی فضایی مستقل دارد، چه کسی پرتاب مستقل، و چه کسی توان ضدماهواره. اعداد با برچسب علنی یا برآورد مشخص شده‌اند.", "14 countries side by side: who has an independent space service, independent launch and counterspace capability. Numbers are tagged official or estimate.", "١٤ دولة جنباً إلى جنب: من لديه قوة فضائية مستقلة وإطلاق مستقل وقدرة على مكافحة الفضاء. الأرقام موسومة رسمي أو تقدير.") + "</p></div>";
    cs.forEach(function (c) {
      var ms = c.mil_sats || {};
      t0 += '<div class="pr72-card"><b>' + nm(c) + "</b>";
      if (X.L(c.headline)) t0 += '<p style="margin:4px 0 6px;line-height:1.8">' + esc(X.L(c.headline)) + "</p>";
      t0 += '<div class="pr72-chips">';
      if (c.space_force_year) t0 += '<span class="pr72-chip">' + X.T("نیروی فضایی ", "Space service ", "قوة فضائية ") + X.en(c.space_force_year) + "</span>";
      t0 += '<span class="pr72-chip">' + (c.independent_launch ? X.T("پرتاب مستقل", "Independent launch", "إطلاق مستقل") : X.T("بدون پرتاب مستقل", "No independent launch", "بلا إطلاق مستقل")) + "</span>";
      if (c.asat && c.asat.destructive_test) t0 += '<span class="pr72-chip mil-red">' + X.T("آزمایش مخرب ", "Destructive test ", "اختبار تدميري ") + X.en(c.asat.destructive_test) + "</span>";
      t0 += "</div>";
      t0 += '<div class="pr72-rows" style="margin-top:6px"><div class="pr72-row"><span class="mil-k">' + X.T("ماهواره‌های نظامی", "Military satellites", "الأقمار العسكرية") + "</span><span>" + (ms.n != null ? X.en(ms.n) + (ms.asof ? " " + X.en("(" + ms.asof + ")") : "") + " " + X.basis(ms.basis) + X.src(ms.src) : "—") + "</span></div>";
      var a = c.atlas || {};
      t0 += '<div class="pr72-row"><span class="mil-k">' + X.T("در اطلس", "In atlas", "في الأطلس") + "</span><span>" + X.T("سازمان ", "Orgs ", "جهات ") + X.en(a.orgs || 0) + " · " + X.T("پایگاه ", "Bases ", "قواعد ") + X.en(a.bases || 0) + " · " + X.T("پیمانکار ", "Contractors ", "مقاولون ") + X.en(a.contractors || 0) + "</span></div></div></div>";
    });
    var mx = 1; cs.forEach(function (c) { if (c.mil_sats && c.mil_sats.n > mx) mx = c.mil_sats.n; });
    var sorted = cs.filter(function (c) { return c.mil_sats && c.mil_sats.n != null; }).sort(function (a, b) { return b.mil_sats.n - a.mil_sats.n; });
    var t1 = '<div class="pr72-card"><b>🛰️ ' + X.T("ماهواره‌های نظامی (بر پایهٔ پایگاه‌دادهٔ منتشرشده)", "Military satellites (published database)", "الأقمار العسكرية (قاعدة بيانات منشورة)") + "</b>";
    sorted.forEach(function (c) { var w = Math.max(2, Math.round(100 * c.mil_sats.n / mx)); t1 += '<div style="margin:7px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><span>' + nm(c) + "</span>" + X.en(c.mil_sats.n) + '</div><div style="height:8px;border-radius:5px;background:rgba(128,150,170,.2)"><div style="width:' + w + '%;height:8px;border-radius:5px;background:linear-gradient(90deg,#84a03a,#c9a24a)"></div></div></div>'; });
    t1 += '<div class="pr72-foot">' + X.T("عددها برآورد یا پایگاه‌دادهٔ عمومی است و شامل ماهواره‌های دوکاربردی هم می‌شود؛ رسمی نیست مگر برچسب «علنی» داشته باشد.", "Counts come from public databases/estimates and may include dual-use satellites; not official unless tagged.", "الأعداد من قواعد بيانات عامة/تقديرات وقد تشمل الأقمار مزدوجة الاستخدام؛ ليست رسمية ما لم تُوسم.") + "</div></div>";
    var fy = cs.filter(function (c) { return c.space_force_year; }).sort(function (a, b) { return a.space_force_year - b.space_force_year; });
    t1 += '<div class="pr72-card"><b>📅 ' + X.T("سال تأسیس نیروی یا فرماندهی فضایی", "Year the space service/command was created", "سنة إنشاء القوة/القيادة الفضائية") + '</b><ul class="pr72-tl" style="--c:#c9a24a">' + fy.map(function (c) { return '<li><span class="pr72-dt">' + X.en(c.space_force_year) + "</span><span>" + nm(c) + "</span></li>"; }).join("") + "</ul></div>";
    var t2 = '<div class="pr72-card"><div class="pr72-chips">' + ["tested", "developing", "none", "unknown"].map(function (k) { return cap(k); }).join(" ") + "</div></div>";
    var COLS = [["kinetic_ground_based", "پرتاب زمینی", "Ground-based kinetic", "حركي أرضي"], ["coorbital", "هم‌مداری", "Co-orbital", "مشترك المدار"], ["directed_energy", "انرژی هدایت‌شده", "Directed energy", "طاقة موجهة"], ["jamming_cyber", "پارازیت و سایبری", "Jamming / cyber", "تشويش/سيبراني"]];
    cs.forEach(function (c) {
      var a = c.asat || {};
      t2 += '<div class="pr72-card"><b>' + nm(c) + X.src(a.src) + '</b><div class="pr72-rows" style="margin-top:6px">' + COLS.map(function (k) { return '<div class="pr72-row"><span class="mil-k">' + X.T(k[1], k[2], k[3]) + "</span><span>" + cap(a[k[0]] || "unknown") + "</span></div>"; }).join("") + "</div></div>";
    });
    t2 += '<div class="pr72-foot">' + X.T("منبع اصلی: گزارش‌های منتشرشدهٔ پژوهشی (مثل SWF و CSIS)؛ فقط توانایی‌های علنی و مستند ثبت شده است.", "Based on published research (e.g., SWF, CSIS); only public, documented capabilities are listed.", "المصدر: تقارير بحثية منشورة (مثل SWF وCSIS)؛ تُسجَّل القدرات العلنية الموثّقة فقط.") + "</div>";
    h += tab(0, true, t0) + tab(1, false, t1) + tab(2, false, t2);
    return h;
  }
  function openCompare() {
    var lang = "fa"; try { lang = localStorage.getItem("orbita_lang") || "fa"; } catch (e) {}
    if (["fa", "en", "ar"].indexOf(lang) < 0) lang = "fa";
    var go = function (d) { var el = document.getElementById("detailBody"), dt = document.getElementById("detail"); if (!el || !dt) return; el.innerHTML = renderCompare(d, lang); dt.classList.add("open"); dt.scrollTop = 0; };
    if (CMP) return go(CMP);
    fetch("data/military_compare.json").then(function (r) { return r.json(); }).then(function (d) { CMP = d; go(d); });
  }
  function render(o, lang) {
    if (o.mil_kind === "base") return renderBase(o, lang);
    if (o.mil_kind === "contractor") return renderContractor(o, lang);
    var X = mk(lang), fa = lang === "fa", h = "";
    var nm = fa ? (o.name_fa || o.name_en) : (lang === "ar" ? (o.name_ar || o.name_en) : o.name_en);
    var sub = fa ? o.name_en : (o.name_fa || o.name_en);
    var cty = fa ? (o.country_fa || o.country) : (lang === "ar" ? (o.country_ar || o.country) : o.country);
    var city = fa ? (o.city_fa || o.city) : (lang === "ar" ? (o.city_ar || o.city) : o.city);
    var sy = o.systems || [], st = o.structure || [], bs = o.bases || [], cm = (o.commercial || []).slice();
    var have = {}; cm.forEach(function (c) { have[c.name] = 1; });
    sy.forEach(function (s) { (s.builders || []).forEach(function (b) { if (b.name && !have[b.name]) { have[b.name] = 1; cm.push({ name: b.name, id: b.id, cat: b.cat, role: { fa: "سازندهٔ " + s.name, en: "Builder of " + s.name, ar: "مصنّع " + s.name } }); } }); });
    h += '<div class="d-head" style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-inline-end: 35px;"><div style="display:flex; gap:10px; align-items:center; flex:1;">';
    h += '<div class="mil-ic" aria-hidden="true">🛡️</div><div><div class="d-kicker">' + X.T("سازمان نظامی فضایی", "Military space organization", "جهة عسكرية فضائية") + "</div>";
    h += '<h2 class="d-title d-title-company" style="margin:0;" title="' + esc(nm) + '">' + esc(nm) + "</h2></div></div>";
    h += '<span class="badge-private" style="padding:3px 10px; border-radius:12px; font-size:10.5px; font-weight:bold; white-space:nowrap;">' + esc(X.L(o.org_type)) + "</span></div>";
    h += '<div class="d-sub" style="margin-top:4px;">' + esc(sub || "") + (o.abbr ? ' · <span class="mil-en">' + esc(o.abbr) + "</span>" : "") + "</div>";
    h += '<div class="pr72-head" style="margin-top:6px;"><span class="pr72-badge" style="--c:' + (o.status === "active" ? "#19b58a" : "#c9a24a") + '">' + X.P(o.status === "active" ? ["فعال", "Active", "نشط"] : (o.status === "reorganized" ? ["بازسازمان‌دهی‌شده", "Reorganized", "أعيدت هيكلته"] : ["منحل‌شده", "Dissolved", "منحلة"])) + '</span><span class="pr72-chip">' + esc(cty || "") + '</span><span class="pr72-tier pr72-t' + esc(o.tier || "B") + '">' + X.T("اعتماد ", "Trust ", "الثقة ") + esc(o.tier || "B") + "</span></div>";
    var names = [X.T("نمای کلی", "Overview", "نظرة عامة"), X.T("ساختار و مأموریت", "Structure & missions", "الهيكل والمهام"), X.T("سامانه‌ها", "Systems", "الأنظمة") + (sy.length ? " " + X.en(sy.length) : ""), X.T("پایگاه و تجارت", "Bases & industry", "القواعد والصناعة"), X.T("خط زمانی", "Timeline", "الجدول الزمني")];
    h += '<div class="site-tabs" style="margin-top:10px;">';
    names.forEach(function (n, i) { h += '<button class="site-tab-btn' + (i ? "" : " active") + '" onclick="switchCompTab(\'mil' + i + "', this)\">" + n + "</button>"; });
    h += "</div>";
    // 0 overview
    var t0 = '<div class="pr72-card pr72-insight"><b>💡 ' + X.T("در یک نگاه", "At a glance", "نظرة سريعة") + "</b><p>" + esc(X.L(o.summary)) + "</p></div>";
    t0 += '<div class="pr72-grid mil-cnt">' + cellH(X.T("تأسیس", "Founded", "التأسيس"), X.dt(String(o.founded || "").slice(0, 4))) + cellH(X.T("یگان‌ها", "Units", "الوحدات"), X.en(st.length || "—")) + cellH(X.T("پایگاه‌ها", "Bases", "القواعد"), X.en(bs.length || "—")) + cellH(X.T("سامانه‌ها", "Systems", "الأنظمة"), X.en(sy.length || "—")) + cellH(X.T("پیمانکاران", "Contractors", "المتعاقدون"), X.en(cm.length || "—")) + "</div>";
    if ((o.key_facts || []).length) {
      t0 += '<div class="pr72-card"><b>📊 ' + X.T("اعداد کلیدی", "Key figures", "أرقام رئيسية") + '</b><div class="pr72-rows">';
      o.key_facts.forEach(function (k) { t0 += '<div class="pr72-row"><span class="mil-k">' + esc(X.L(k.label)) + '</span><span>' + esc(X.L(k.value)) + " " + X.basis(k.basis) + X.src(k.src) + "</span></div>"; });
      t0 += "</div></div>";
    }
    t0 += '<div class="pr72-foot"><a class="mil-lk" href="#" data-mil-compare="1">' + X.T("مقایسهٔ کشورها", "Country comparison", "مقارنة الدول") + "</a></div>";
    t0 += '<div class="pr72-foot">' + X.basis("official") + " " + X.T("رسمی یا منتشرشده", "official or published", "رسمي أو منشور") + " &nbsp; " + X.basis("estimate") + " " + X.T("گزارش پژوهشی یا تحلیلی؛ رسمی نیست", "research or analyst estimate; not official", "تقرير بحثي أو تحليلي؛ غير رسمي") + "</div>";
    // 1 structure
    var t1 = '<div class="pr72-grid">' + cellH(X.T("جایگاه", "Status", "الوضع"), esc(X.L(o.org_type))) + cellH(X.T("زیر نظر", "Parent", "تابعة لـ"), esc(X.L(o.parent) || "—")) + cellH(X.T("مقر", "HQ", "المقر"), esc(city || "—")) + "</div>";
    if (st.length) {
      t1 += '<div class="pr72-card"><b>🏛️ ' + X.T("ساختار", "Structure", "الهيكل") + '</b><div class="pr72-rows">';
      st.forEach(function (u) { t1 += '<div class="pr72-row mil-l' + (u.level || 1) + '"><span><b>' + esc(X.L(u.name)) + "</b>" + (u.abbr ? " " + X.en("(" + u.abbr + ")") : "") + (X.L(u.role) ? '<br><small class="pr72-pending">' + esc(X.L(u.role)) + "</small>" : "") + "</span></div>"; });
      t1 += "</div>" + ((o.former_names || []).length ? '<div class="pr72-foot">' + X.T("نام‌های پیشین: ", "Former names: ", "الأسماء السابقة: ") + o.former_names.map(function (f) { return esc(f.name) + " " + X.en((f.from || "") + "–" + (f.to || "")); }).join("، ") + "</div>" : "") + "</div>";
    }
    if ((o.missions || []).length) t1 += '<div class="pr72-card"><b>🎯 ' + X.T("مأموریت‌ها", "Missions", "المهام") + '</b><div class="pr72-chips">' + o.missions.map(function (m) { return '<span class="pr72-chip' + (m === "counterspace" ? " mil-red" : "") + '">' + esc(X.P(MIS[m], m)) + "</span>"; }).join("") + "</div></div>";
    // 2 systems
    var t2 = sy.length ? '<div class="pr72-note">' + X.T("روی هر سامانه بزنید تا داده‌هایش را ببینید.", "Tap a system to see its data.", "اضغط على أي نظام لعرض بياناته.") + "</div>" : '<div class="pr72-card"><p style="margin:0;line-height:1.8">' + X.T("برای این سازمان هنوز سامانهٔ فضایی علنی و مستندی ثبت نشده است؛ داده‌ها با منابع بیشتر تکمیل می‌شود.", "No publicly documented space system is recorded for this organization yet; it will be filled in as sources allow.", "لا يوجد نظام فضائي علني موثّق مسجّل لهذه الجهة بعد؛ ستُستكمل البيانات عند توفر المصادر.") + "</p></div>";
    sy.forEach(function (s, i) {
      var b = (s.builders || []).map(function (x) { return X.lk(x.name, x.id, x.cat); }).join(" ");
      t2 += '<details class="pr72-gl-box mil-sys"' + (i === 0 ? " open" : "") + "><summary><b class=\"mil-en\">" + esc(s.name) + '</b> <span class="pr72-en">' + esc(X.P(KIND[s.kind], s.kind || "")) + " · " + esc(X.P(ST[s.status], s.status || "")) + '</span></summary><div class="pr72-gi">';
      t2 += '<div class="pr72-grid">' + cellH(X.T("مدار", "Orbit", "المدار"), X.en(s.orbit || "—")) + (s.first_launch ? cellH(X.T("نخستین پرتاب", "First launch", "أول إطلاق"), X.dt(s.first_launch)) : "") + (s.count ? cellH(X.T("تعداد", "Count", "العدد"), X.en("~" + s.count.n) + " " + X.basis(s.count.basis)) : "") + "</div>";
      if (X.L(s.why)) t2 += '<div class="pr72-card pr72-insight" style="margin-top:6px"><b>' + X.T("چرا مهم است؟", "Why it matters", "لماذا هو مهم؟") + "</b><p>" + esc(X.L(s.why)) + "</p></div>";
      if ((s.specs || []).length) t2 += '<div class="pr72-rows" style="margin-top:6px">' + s.specs.map(function (p) { return '<div class="pr72-row"><span class="mil-k">' + esc(X.L(p.label)) + "</span><span>" + X.en(p.value) + "</span></div>"; }).join("") + "</div>";
      if (b) t2 += '<div class="pr72-chips" style="margin-top:6px">' + b + X.src(s.src) + "</div>";
      t2 += "</div></details>";
    });
    // 3 bases & industry
    var t3 = '<div class="pr72-card"><b>📍 ' + X.T("پایگاه‌های اصلی", "Main bases", "القواعد الرئيسية") + '</b><div class="pr72-chips">' + (bs.length ? bs.map(function (b) { var id = b.id ? b : { name: b }; return X.lk(id.name, id.id, id.cat || "military"); }).join("") : "—") + "</div></div>";
    t3 += '<div class="pr72-card"><b>🤝 ' + X.T("شرکت‌های تجاری مرتبط", "Related companies", "الشركات ذات الصلة") + '</b><div class="pr72-rows">' + (cm.length ? cm.map(function (c) { return '<div class="pr72-row">' + X.lk(c.name, c.id, c.cat) + "<span>" + esc(X.L(c.role)) + "</span></div>"; }).join("") : "—") + "</div></div>";
    // 4 timeline
    var tl = (o.timeline || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var t4 = '<div class="pr72-card"><ul class="pr72-tl" style="--c:#c9a24a">' + tl.map(function (e) { return '<li><span class="pr72-dt">' + X.dt(e.date) + "</span><span>" + esc(X.L(e)) + X.src(e.src) + "</span></li>"; }).join("") + "</ul></div>";
    if (o.site) t4 += '<div class="pr72-foot"><a class="mil-lk" href="' + esc(o.site) + '" target="_blank" rel="noopener noreferrer">' + X.T("وب‌سایت رسمی", "Official site", "الموقع الرسمي") + "</a></div>";
    h += tab(0, true, t0) + tab(1, false, t1) + tab(2, false, t2) + tab(3, false, t3) + tab(4, false, t4);
    return h;
  }
  document.addEventListener("click", function (ev) {
    var cp = ev.target && ev.target.closest ? ev.target.closest("[data-mil-compare]") : null;
    if (cp) { ev.preventDefault(); openCompare(); return; }
    var a = ev.target && ev.target.closest ? ev.target.closest(".mil-lk[data-open]") : null;
    if (a) { ev.preventDefault(); if (window.openDetailById) window.openDetailById(a.getAttribute("data-open"), a.getAttribute("data-cat") || "launch"); }
  });

  /* v73: military base co-located with a launch site -> extra tab + label inside the launch-site profile */
  var MILDATA = null;
  function milData() {
    if (MILDATA) return Promise.resolve(MILDATA);
    return fetch("data/companies_military.json").then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (d) { MILDATA = d || []; return MILDATA; });
  }
  function sitePane(o, lang) {
    var X = mk(lang), tmp = document.createElement("div");
    tmp.innerHTML = renderBase(o, lang);
    tmp.querySelectorAll(".pr72-card").forEach(function (c) { var b = c.querySelector(":scope > b"); if (b && b.textContent.indexOf("🚀") === 0) c.remove(); });
    var bodies = []; tmp.querySelectorAll(".site-tab-content .pr72").forEach(function (n) { bodies.push(n.innerHTML); });
    var ttl = [X.T("نقش و سامانه‌ها", "Role & systems", "الدور والأنظمة"), X.T("یگان‌ها و ارتباطات", "Units & links", "الوحدات والروابط"), X.T("گاه‌شمار", "Timeline", "الخط الزمني")];
    var h = '<div class="pr72"><div class="pr72-head" style="margin:0 0 8px"><span class="pr72-badge" style="--c:#84a03a">🛡️ ' + X.T("بخش نظامی این پایگاه", "Military side of this site", "الجانب العسكري للموقع") + "</span>" +
      (o.abbr ? '<span class="pr72-chip">' + esc(o.abbr) + "</span>" : "") + "</div>" + (bodies[0] || "");
    for (var i = 1; i < bodies.length; i++) h += '<details class="pr72-gl-box mil-sys"' + (i === 1 ? " open" : "") + "><summary><b>" + esc(ttl[i - 1]) + '</b></summary><div class="pr72-gi">' + bodies[i] + "</div></details>";
    return h + "</div>";
  }
  function attachToSite(root, siteId, lang) {
    if (!root || root.__milDone === siteId) return;
    var cached = window.KEYBAN_MIL_BASE_BY_SITE && window.KEYBAN_MIL_BASE_BY_SITE[siteId];
    var get = cached ? Promise.resolve(cached) : milData().then(function (rows) { var f = null; rows.forEach(function (r) { if (r.mil_kind === "base" && r.site_id === siteId) f = r; }); return f; });
    get.then(function (b) {
      if (!b || root.__milDone === siteId || !root.isConnected) return;
      root.__milDone = siteId;
      var X = mk(lang), tabs = root.querySelector(".sp70-tabs"); if (!tabs) return;
      var pane = document.createElement("section"); pane.className = "sp70-pane"; pane.setAttribute("data-p", "mil"); pane.innerHTML = sitePane(b, lang);
      var last = root.querySelectorAll(".sp70-pane"); last[last.length - 1].parentNode.appendChild(pane);
      var btn = document.createElement("button"); btn.type = "button"; btn.setAttribute("role", "tab"); btn.className = "sp70-tab sp70-tab-mil"; btn.setAttribute("data-t", "mil"); btn.textContent = "🛡️ " + X.T("نظامی", "Military", "عسكري");
      var src = tabs.querySelector('[data-t="sr"]'); tabs.insertBefore(btn, src || null);
      var go = function () {
        root.querySelectorAll(".sp70-tab").forEach(function (x) { x.classList.toggle("on", x === btn); });
        root.querySelectorAll(".sp70-pane").forEach(function (p) { p.classList.toggle("on", p === pane); });
        try { btn.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {}
      };
      btn.addEventListener("click", go);
      var chips = root.querySelector(".sp70-chips");
      if (chips) { var c = document.createElement("button"); c.type = "button"; c.className = "sp70-chip sp70-chip-mil"; c.textContent = "🛡️ " + X.T("نظامی", "Military", "عسكري"); c.addEventListener("click", function () { go(); try { tabs.scrollIntoView({ block: "start" }); } catch (e) {} }); chips.insertBefore(c, chips.firstChild.nextSibling); }
    });
  }
  document.addEventListener("kbsp70:rendered", function (ev) {
    var id = ev.detail && ev.detail.id, root = document.querySelector("#detailBody .sp70[data-sp70]"); if (!id || !root) return;
    var lang = "fa"; try { lang = localStorage.getItem("orbita_lang") || "fa"; } catch (e) {} if (["fa", "en", "ar"].indexOf(lang) < 0) lang = "fa";
    attachToSite(root, id, lang);
  });
  window.KEYBAN_MIL = { render: render, openCompare: openCompare };
})();
