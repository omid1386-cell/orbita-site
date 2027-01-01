/* Keyban V73 — Space bank: overview | analysis | catalogue | missions.
 * Data: data/spacebank/* built by tools/build_spacebank.py from CelesTrak SATCAT, GCAT (J. McDowell, CC BY 4.0)
 * and the UCS Satellite Database (May 2023). Opens from the existing mission-bank button. */
(function () {
  "use strict";
  var D = document, W = window, BASE = "data/spacebank/";
  function lang() { var l = ""; try { l = localStorage.getItem("orbita_lang") || ""; } catch (e) {} l = l || D.documentElement.lang || "fa"; return /^ar/.test(l) ? "ar" : (/^en/.test(l) ? "en" : "fa"); }
  var LG = lang();
  function T(fa, en, ar) { return LG === "fa" ? fa : (LG === "ar" ? (ar || en) : en); }
  var NF; function fmt(v, d) { if (v == null || isNaN(v)) return "—"; NF = NF || {}; var k = (d || 0); NF[k] = NF[k] || new Intl.NumberFormat(LG === "fa" ? "fa-IR" : (LG === "ar" ? "ar-EG" : "en"), { maximumFractionDigits: k }); return NF[k].format(v); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(a, b, d) { return b ? fmt(a / b * 100, d == null ? 1 : d) + (LG === "en" ? "%" : "٪") : "—"; }
  var cache = {}; function J(f) { return cache[f] || (cache[f] = fetch(BASE + f).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); })); }

  /* ---------- labels ---------- */
  var ORB = {
    leo: [["مدار پایین زمین (LEO)", "Low Earth orbit (LEO)", "مدار أرضي منخفض (LEO)"], "≤ 2,000 km"],
    sso: [["مدار خورشیدآهنگ (SSO)", "Sun-synchronous (SSO)", "متزامن مع الشمس (SSO)"], "~600–800 km, 96–102°"],
    meo: [["مدار میانی (MEO)", "Medium Earth orbit (MEO)", "مدار أرضي متوسط (MEO)"], "2,000–35,000 km"],
    geo: [["مدار زمین‌ایستا (GEO)", "Geostationary (GEO)", "مدار ثابت بالنسبة للأرض (GEO)"], "≈ 35,786 km"],
    heo: [["مدار بیضوی بلند (HEO)", "Highly elliptical (HEO)", "مدار إهليلجي (HEO)"], "e > 0.25"],
    xhigh: [["فراتر از GEO / ماه و خورشید", "Beyond GEO / lunar & solar", "ما بعد GEO"], "> 36,600 km"]
  };
  var CAT = { COM: ["ارتباطات", "Communications", "اتصالات"], IMG: ["تصویربرداری نوری", "Optical imaging", "تصوير بصري"], "IMG-R": ["تصویربرداری راداری", "Radar imaging", "تصوير راداري"], NAV: ["ناوبری", "Navigation", "ملاحة"], MET: ["هواشناسی", "Meteorology", "أرصاد"], SIG: ["سیگنال‌یابی (SIGINT)", "Signals intelligence", "استخبارات إشارية"], EW: ["هشدار زودهنگام", "Early warning", "إنذار مبكر"], SCI: ["علمی", "Science", "علمي"], EOSCI: ["علوم زمین", "Earth science", "علوم الأرض"], AST: ["اخترشناسی", "Astronomy", "فلك"], TECH: ["فناوری و آزمایشی", "Technology demo", "تقنية وتجريب"], CAL: ["کالیبراسیون", "Calibration", "معايرة"], GEOD: ["ژئودزی", "Geodesy", "جيوديسيا"], BIO: ["زیست‌شناسی", "Biology", "أحياء"], MGRAV: ["ریزگرانش", "Microgravity", "جاذبية صغرى"], SS: ["ایستگاه فضایی", "Space station", "محطة فضائية"], PLAN: ["سیاره‌ای", "Planetary", "كوكبي"], WEAPON: ["آزمایش تسلیحاتی", "Weapons test", "تجارب أسلحة"], "MET-RO": ["هواشناسی (رادیو‌اکولتیشن)", "Meteorology (radio occultation)", "أرصاد (إخفاء راديوي)"] };
  var ST = { a: ["فعال", "Active", "نشط"], i: ["غیرفعال", "Inactive", "غير نشط"], u: ["ردیابی‌شده (وضعیت نامشخص)", "Tracked (status unconfirmed)", "متتبَّع (حالة غير مؤكدة)"] };
  var TYP = { pay: ["ماهواره", "Payloads", "حمولات"], rb: ["بدنهٔ موشک", "Rocket bodies", "أجسام الصواريخ"], deb: ["زباله", "Debris", "حطام"] };
  var CON = { starlink: "Starlink", oneweb: "OneWeb", iridium: "Iridium", globalstar: "Globalstar", orbcomm: "Orbcomm", amazon: "Amazon Leo (Kuiper)", qianfan: "Qianfan", guowang: "Guowang", planet: "Planet", spire: "Spire / Lemur", gps: "GPS", galileo: "Galileo", glonass: "GLONASS", beidou: "BeiDou", yaogan: "Yaogan", jilin: "Jilin", sda: "SDA Tranche", telesat: "Telesat", o3b: "O3b mPOWER", kosmos: "Kosmos", intelsat: "Intelsat", ses: "SES", meteor: "Meteor", noaa: "NOAA / GOES", fengyun: "Fengyun", sentinel: "Sentinel", landsat: "Landsat", station: T("ایستگاه‌های فضایی", "Space stations", "محطات") };
  var OWN = {};
  function catL(c) { if (!c) return T("نامشخص", "Unclassified", "غير مصنف"); var m = String(c).split("/")[0]; var x = CAT[m]; return x ? x[LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)] : c; }
  function orbL(o) { var x = ORB[o]; return x ? x[0][LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)] : "—"; }
  function stL(s) { return ST[s][LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)]; }
  function ownL(c) { var x = OWN[c]; return x ? x[LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)] || x[1] : c; }
  function mainCat(c) { return c ? String(c).split("/")[0] : ""; }
  var SITE = { AFETR: "Cape Canaveral", AFWTR: "Vandenberg", KSCUT: "Kennedy (KSC)", VAFB: "Vandenberg", TTMTR: "Baikonur", PLMSC: "Plesetsk", VOSTO: "Vostochny", FRGUI: "Kourou", JSC: "Jiuquan", TSC: "Taiyuan", XSC: "Xichang", WSC: "Wenchang", SRILR: "Sriharikota", TNSTA: "Tanegashima", KWAJ: "Kwajalein", SEAL: "Sea Launch", SMTS: "Shahroud", SEMLS: "Semnan", WLPIS: "Wallops", NSC: "Naro", YASUR: "Yasny", HGSTR: "Hammaguir", WOMRA: "Woomera", KYMSC: "Kapustin Yar", RLLC: "Mahia (Rocket Lab)", SADOL: "Sea (platform)", OREN: "Orenburg", PKMTR: "Palmachim", MARS: "Wallops (MARS)", ERAS: "Eastern Range", XICLF: "Xichang" };

  /* ---------- state ---------- */
  var S = { tab: "ov", agg: null, root: null, open: false, f: { st: "a", orb: "", typ: "pay", own: "", cat: "", con: "", q: "" }, sort: "launch", page: 1, fopen: false, data: {}, view: "auto", sel: null, ms: null, mq: "", mk: "all", mexp: null };
  var PAY_F = ["id", "name", "cospar", "st", "own", "launch", "site", "orb", "period", "inc", "apo", "per", "cat", "op", "mfr", "mass", "bus", "con", "ops", "users", "upurpose", "dest"];
  function load(type) {
    var f = { pay: "cat_pay.json", rb: "cat_rb.json", deb: "cat_deb.json" }[type];
    if (S.data[type]) return Promise.resolve(S.data[type]);
    return J(f).then(function (d) {
      var ix = {}; d.fields.forEach(function (k, i) { ix[k] = i; }); d.ix = ix; S.data[type] = d; return d;
    });
  }

  /* ---------- charts ---------- */
  function bars(rows, o) {
    o = o || {}; var mx = Math.max.apply(null, rows.map(function (r) { return r[1]; })) || 1;
    return rows.map(function (r) { return '<' + (o.act ? 'button type="button" data-' + o.act + '="' + esc(r[2] == null ? r[0] : r[2]) + '"' : 'div') + ' class="kbs-bar' + (o.act ? " kbs-click" : "") + '"><span class="kbs-bl">' + esc(r[0]) + '</span><span class="kbs-bt"><i style="width:' + Math.max(1.5, r[1] / mx * 100).toFixed(1) + "%;background:" + (r[3] || o.color || "#2fd0c0") + '"></i></span><em>' + fmt(r[1]) + "</em></" + (o.act ? "button" : "div") + ">"; }).join("");
  }
  function area(years, A, B) {
    var W_ = 320, H = 130, n = years.length, mx = 0, i; for (i = 0; i < n; i++) mx = Math.max(mx, A[i] + B[i]); mx = Math.ceil(mx / 5000) * 5000 || 1;
    var x = function (k) { return 6 + k / (n - 1) * (W_ - 12); }, y = function (v) { return H - 16 - v / mx * (H - 26); };
    var pa = "M" + x(0) + " " + y(0), pt = "M" + x(0) + " " + y(A[0] + B[0]), pb = "";
    for (i = 0; i < n; i++) { pa += " L" + x(i).toFixed(1) + " " + y(A[i]).toFixed(1); pt += " L" + x(i).toFixed(1) + " " + y(A[i] + B[i]).toFixed(1); }
    pa += " L" + x(n - 1) + " " + y(0) + "Z"; var top = pt + " L" + x(n - 1) + " " + y(0) + " L" + x(0) + " " + y(0) + "Z";
    var ax = ""; years.forEach(function (yr, k) { if (yr % 10 === 0 || k === n - 1) ax += '<text x="' + x(k).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="kbs-ax">' + (LG === "en" ? yr : fmt(yr).replace(/[٬,]/g, "")) + "</text>"; });
    var gr = ""; [0.5, 1].forEach(function (k) { gr += '<line x1="6" x2="' + (W_ - 6) + '" y1="' + y(mx * k).toFixed(1) + '" y2="' + y(mx * k).toFixed(1) + '" class="kbs-gl"/><text x="8" y="' + (y(mx * k) - 2).toFixed(1) + '" class="kbs-ax">' + fmt(mx * k) + "</text>"; });
    return '<svg viewBox="0 0 ' + W_ + " " + H + '" class="kbs-svg" data-area="1" style="direction:ltr">' + gr + '<path d="' + top + '" fill="#8e86f0" fill-opacity=".35"/><path d="' + pa + '" fill="#2fd0c0" fill-opacity=".55"/><path d="' + pt.replace(/Z$/, "") + '" fill="none" stroke="#8e86f0" stroke-width="1.5"/>' + ax + '<line class="kbs-cur" x1="0" x2="0" y1="6" y2="' + (H - 16) + '" style="display:none"/></svg>';
  }
  function colBars(vals, labels, cols, mxIn) {
    var n = vals[0].length, W_ = 320, H = 120, mx = mxIn || 0, i, j; for (i = 0; i < n; i++) { var s = 0; vals.forEach(function (v) { s += v[i]; }); mx = Math.max(mx, s); } mx = mx || 1;
    var bw = (W_ - 12) / n, out = '<svg viewBox="0 0 ' + W_ + " " + H + '" class="kbs-svg" style="direction:ltr">';
    for (i = 0; i < n; i++) { var yy = H - 16; vals.forEach(function (v, k) { var h = v[i] / mx * (H - 26); yy -= h; out += '<rect x="' + (6 + i * bw + 1).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + cols[k] + '"/>'; }); if (labels[i]) out += '<text x="' + (6 + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="kbs-ax">' + labels[i] + "</text>"; }
    return out + "</svg>";
  }
  function legend(items) { return '<div class="kbs-leg">' + items.map(function (x) { return '<span><i style="background:' + x[1] + '"></i>' + esc(x[0]) + "</span>"; }).join("") + "</div>"; }
  function card(title, note, body, insight) { return '<section class="kbs-card"><h3>' + esc(title) + "</h3>" + (note ? '<p class="kbs-n">' + esc(note) + "</p>" : "") + body + (insight ? '<p class="kbs-ins"><b>' + esc(T("چرا مهم است؟", "Why it matters", "لماذا يهم؟")) + "</b> " + esc(insight) + "</p>" : "") + "</section>"; }

  /* ---------- overview ---------- */
  function actOrb(o) { var a = S.agg.active_by_orbit; return o === "leoall" ? (a.leo || 0) + (a.sso || 0) : (a[o] || 0); }
  function kpis() {
    var t = S.agg.totals, sl = S.agg.con_active.starlink || { active: 0 };
    var k = [[T("ماهوارهٔ فعال", "Active satellites", "أقمار نشطة"), fmt(t.active), T("از ", "of ", "من ") + fmt(t.payload) + T(" ماهوارهٔ در مدار", " payloads in orbit", " حمولة في المدار")], [T("کل اشیای ردیابی‌شده", "All tracked objects", "كل الأجسام المتتبعة"), fmt(t.payload + t.rocket_bodies + t.debris), T("شامل ", "incl. ", "تشمل ") + fmt(t.debris) + T(" قطعهٔ زباله", " debris pieces", " قطعة حطام")], [T("سهم استارلینک", "Starlink share", "حصة ستارلينك"), pct(sl.active, t.active, 0), fmt(sl.active) + T(" ماهوارهٔ فعال", " active", " نشط")], [T("کشور/نهاد دارای ماهوارهٔ فعال", "Owners with active satellites", "جهات لديها أقمار نشطة"), fmt(S.agg.n_active_owners), T("بر پایهٔ ثبت مالک در SATCAT", "per SATCAT owner code", "حسب رمز المالك")]];
    return '<div class="kbs-kpi">' + k.map(function (x) { return '<div class="kbs-k"><small>' + esc(x[0]) + "</small><b>" + x[1] + "</b><i>" + esc(x[2]) + "</i></div>"; }).join("") + "</div>";
  }
  function ovHTML() {
    var A = S.agg, yrs = Object.keys(A.inorbit_by_year).map(Number), P = yrs.map(function (y) { return A.inorbit_by_year[y][0]; }), R = yrs.map(function (y) { return A.inorbit_by_year[y][1]; });
    var y2019 = A.inorbit_by_year[2019], now = yrs[yrs.length - 1], cur = A.inorbit_by_year[now], x = cur[0] / y2019[0];
    var h = kpis();
    h += '<div class="kbs-cols"><div>';
    h += card(T("ماهواره‌ها و بدنهٔ موشک در مدار، ۱۹۵۷ تا امروز", "Satellites and rocket bodies in orbit, 1957 to today", "الأقمار وأجسام الصواريخ في المدار منذ 1957"), T("آنچه در پایان هر سال هنوز در مدار بود؛ زباله حساب نشده", "Objects still in orbit at each year-end; debris excluded", "الأجسام التي بقيت في المدار نهاية كل عام، دون الحطام"),
      '<div class="kbs-rd" id="kbs-rd">&nbsp;</div>' + area(yrs, P, R) + legend([[T("ماهواره", "Payloads", "حمولات"), "#2fd0c0"], [T("بدنهٔ موشک", "Rocket bodies", "أجسام صواريخ"), "#8e86f0"]]),
      T("نسبت به پایان ۲۰۱۹، تعداد ماهواره‌های مدار " + fmt(x, 1) + " برابر شده است (" + fmt(y2019[0]) + " ← " + fmt(cur[0]) + "). بیشتر این جهش مربوط به صورت‌های فلکی مدار پایین است، نه رشد یکنواخت همهٔ مدارها.", "Satellites in orbit are " + fmt(x, 1) + "× the end-2019 level (" + fmt(y2019[0]) + " → " + fmt(cur[0]) + "). Most of the jump comes from low-orbit constellations, not uniform growth.", "عدد الأقمار في المدار أصبح " + fmt(x, 1) + " ضعف نهاية 2019. معظم القفزة من كوكبات المدار المنخفض."));
    h += card(T("ماهوارهٔ فعال به تفکیک مدار", "Active satellites by orbit", "الأقمار النشطة حسب المدار"), T("با کلیک روی هر مدار، کاتالوگ با همان فیلتر باز می‌شود", "Click an orbit to filter the catalogue", "انقر على مدار لتصفية الفهرس"), bars(["leo", "sso", "meo", "geo", "heo"].map(function (o) { return [orbL(o), actOrb(o), o]; }), { act: "orb" }),
      T(pct(actOrb("leoall"), A.totals.active, 1) + " از ماهواره‌های فعال در مدار پایین (LEO و خورشیدآهنگ) هستند؛ فقط " + fmt(actOrb("geo")) + " ماهواره در GEO و " + fmt(actOrb("meo")) + " ماهواره در MEO فعال‌اند. یعنی تراکم اصلی در ارتفاع زیر ۲۰۰۰ کیلومتر است.", pct(actOrb("leoall"), A.totals.active, 1) + " of active satellites are in low orbit (LEO + SSO); only " + fmt(actOrb("geo")) + " are in GEO and " + fmt(actOrb("meo")) + " in MEO. The mass of activity is below 2,000 km.", pct(actOrb("leoall"), A.totals.active, 1) + " من الأقمار النشطة في المدار المنخفض."));
    h += "</div><div>";
    h += card(T("ماهوارهٔ فعال به تفکیک کشور", "Active satellites by country", "الأقمار النشطة حسب الدولة"), T("۱۰ مالک اول؛ با کلیک، کاتالوگ فیلتر می‌شود", "Top 10 owners; click to filter", "أكبر 10 جهات"), bars(A.active_by_country.slice(0, 10).map(function (r) { return [ownL(r[0]), r[1], r[0]]; }), { act: "own" }),
      T("سهم آمریکا " + pct(A.active_by_country[0][1], A.totals.active, 0) + " از ماهواره‌های فعال جهان است و بیشترِ آن را استارلینک می‌سازد؛ چین با " + fmt(A.active_by_country[1][1]) + " ماهواره دوم است. ثبت مالک بر پایهٔ کشور ثبت‌کننده است، نه لزوماً کشور سازنده.", "The US holds " + pct(A.active_by_country[0][1], A.totals.active, 0) + " of active satellites, mostly Starlink; China is second with " + fmt(A.active_by_country[1][1]) + ". Ownership follows the registering state, not necessarily the builder.", "تمتلك الولايات المتحدة " + pct(A.active_by_country[0][1], A.totals.active, 0) + " من الأقمار النشطة."));
    var t = A.totals;
    h += card(T("دسته‌بندی همهٔ اشیای ردیابی‌شده", "All tracked objects by category", "كل الأجسام حسب الفئة"), T("فقط اشیای کنونی در مدار زمین", "Currently in Earth orbit only", "الأجسام الحالية في مدار الأرض فقط"), '<table class="kbs-tb"><tr><td>' + esc(T("ماهوارهٔ فعال", "Active satellites", "أقمار نشطة")) + "</td><td>" + fmt(t.active) + "</td></tr><tr><td>" + esc(T("ماهوارهٔ غیرفعال", "Inactive satellites", "أقمار غير نشطة")) + "</td><td>" + fmt(t.inactive) + "</td></tr><tr><td>" + esc(T("ردیابی‌شده، وضعیت نامشخص", "Tracked, status unconfirmed", "متتبعة، حالة غير مؤكدة")) + "</td><td>" + fmt(t.unknown) + "</td></tr><tr><td>" + esc(T("بدنهٔ موشک", "Rocket bodies", "أجسام صواريخ")) + "</td><td>" + fmt(t.rocket_bodies) + "</td></tr><tr><td>" + esc(T("زبالهٔ ردیابی‌شده", "Tracked debris", "حطام متتبع")) + "</td><td>" + fmt(t.debris) + '</td></tr><tr class="kbs-sum"><td>' + esc(T("جمع", "Total", "المجموع")) + "</td><td>" + fmt(t.payload + t.rocket_bodies + t.debris) + "</td></tr></table>",
      T("زبالهٔ ردیابی‌شده (" + pct(t.debris, t.payload + t.rocket_bodies + t.debris, 0) + " از کل) فقط قطعه‌های بزرگ‌تر از چند سانتی‌متر است؛ شمار واقعی قطعه‌های کوچک بسیار بیشتر است.", "Tracked debris (" + pct(t.debris, t.payload + t.rocket_bodies + t.debris, 0) + " of all) covers only pieces larger than a few centimetres; real small-fragment counts are far higher.", "الحطام المتتبع يشمل القطع الكبيرة فقط."));
    h += "</div></div>"; return h + src();
  }
  function src() { var m = S.agg.meta; return '<p class="kbs-src">' + esc(T("منابع: CelesTrak SATCAT (" + m.asof_satcat + ")، GCAT از جاناتان مک‌داول (CC BY 4.0، " + m.asof_gcat + ")، پایگاه ماهواره‌های UCS (مه ۲۰۲۳). «فعال» یعنی وضعیت عملیاتی/جزئی/پشتیبان در SATCAT؛ ردیابی‌شده یعنی وضعیت تأییدنشده.", "Sources: CelesTrak SATCAT (" + m.asof_satcat + "), GCAT by Jonathan McDowell (CC BY 4.0, " + m.asof_gcat + "), UCS Satellite Database (May 2023). “Active” = operational/partial/backup in SATCAT; tracked = status unconfirmed.", "المصادر: CelesTrak SATCAT وGCAT وUCS.")) + "</p>"; }

  /* ---------- analysis ---------- */
  function medv(o, f) { var s = S.agg.orbit_stats[o]; return s && s[f] ? s[f].median : null; }
  function anHTML() {
    var A = S.agg, t = A.totals, h = '<div class="kbs-cols"><div>';
    /* launches per year + starlink */
    var yrs = []; for (var y = 2005; y <= new Date().getFullYear(); y++) yrs.push(y);
    var sl = (A.con_active.starlink || {}).by_year || {}, all = yrs.map(function (y) { return A.payloads_launched_by_year[y] || 0; }), sv = yrs.map(function (y) { return sl[y] || 0; }), oth = all.map(function (v, i) { return Math.max(0, v - sv[i]); });
    var ly = yrs.length - 2, lastFull = yrs[ly];
    h += card(T("ماهوارهٔ پرتاب‌شده در هر سال", "Satellites launched per year", "الأقمار المطلقة سنويًا"), T("تعداد ماهواره‌هایی که امروز هنوز در مدارند (یا به‌تازگی مدار را ترک کرده‌اند) به تفکیک سال پرتاب؛ ۲۰۰۵ تا امروز", "Payloads launched per year that are still tracked in orbit today; 2005 to now", "الأقمار المطلقة سنويًا والتي ما زالت في المدار"), colBars([oth, sv], yrs.map(function (y) { return y % 5 === 0 ? (LG === "en" ? y : fmt(y).replace(/[٬,]/g, "")) : ""; }), ["#2fd0c0", "#f08a5d"]) + legend([[T("سایر", "Others", "أخرى"), "#2fd0c0"], [T("استارلینک", "Starlink", "ستارلينك")  , "#f08a5d"]]),
      T("در " + fmt(lastFull, 0).replace(/[٬,]/g, "") + " حدود " + pct(sv[ly], all[ly], 0) + " از ماهواره‌های پرتاب‌شده (و هنوز در مدار) استارلینک بودند. شمارش فقط ماهواره‌های باقی‌مانده در مدار است؛ ماهواره‌هایی که سقوط کرده‌اند در این نمودار نیستند، پس سال‌های قدیمی کمتر از واقعیت دیده می‌شوند.", "In " + lastFull + " about " + pct(sv[ly], all[ly], 0) + " of the launched payloads still in orbit were Starlink. Only objects still tracked are counted, so older years are under-represented.", "في " + lastFull + " كان نحو " + pct(sv[ly], all[ly], 0) + " ستارلينك."));
    /* orbit table */
    var rows = ["leo", "sso", "meo", "geo", "heo"].map(function (o) { var s = A.orbit_stats[o], n = A.active_by_orbit[o] || 0; return "<tr><td>" + esc(orbL(o)) + "</td><td>" + fmt(n) + "</td><td>" + pct(n, t.active, 1) + "</td><td>" + (s.apo ? fmt(s.apo.median) : "—") + "</td><td>" + (s.period ? fmt(s.period.median, 0) : "—") + "</td><td>" + (s.inc ? fmt(s.inc.median, 0) + "°" : "—") + "</td></tr>"; }).join("");
    var meo = A.orbit_stats.meo;
    h += card(T("مدارها در یک نگاه (ماهواره‌های فعال)", "Orbits at a glance (active satellites)", "المدارات (الأقمار النشطة)"), T("میانهٔ اوج، دورهٔ مداری و شیب هر مدار", "Median apogee, period and inclination per orbit", "الوسيط لكل مدار"), '<div class="kbs-sc"><table class="kbs-tb kbs-tb2"><tr><th>' + esc(T("مدار", "Orbit", "المدار")) + "</th><th>" + esc(T("تعداد", "Count", "العدد")) + "</th><th>" + esc(T("سهم", "Share", "الحصة")) + "</th><th>" + esc(T("اوج (km)", "Apogee (km)", "الأوج (كم)")) + "</th><th>" + esc(T("دوره (min)", "Period (min)", "الدورة (د)")) + "</th><th>" + esc(T("شیب", "Incl.", "الميل")) + "</th></tr>" + rows + "</table></div>",
      T("ماهواره‌های MEO فعال معمولاً در ارتفاع حدود " + fmt(meo.apo.median) + " کیلومتر (بازهٔ معمول " + fmt(meo.apo.p10) + " تا " + fmt(meo.apo.p90) + ") می‌چرخند و دورهٔ مداری میانه‌شان حدود " + fmt(meo.period.median / 60, 1) + " ساعت است. در GEO دورهٔ مداری با چرخش زمین برابر (حدود ۲۴ ساعت) است و ماهواره بالای یک نقطه می‌ماند.", "Active MEO satellites sit at a median apogee of about " + fmt(meo.apo.median) + " km (typical range " + fmt(meo.apo.p10) + "–" + fmt(meo.apo.p90) + "), with a median period of about " + fmt(meo.period.median / 60, 1) + " h. In GEO the period matches Earth's rotation (~24 h), so the satellite stays above one point.", "ارتفاع MEO الوسيط نحو " + fmt(meo.apo.median) + " كم."));
    /* category x orbit */
    var cats = ["COM", "IMG", "IMG-R", "NAV", "MET", "SIG", "TECH", "SCI", "EOSCI", "EW"], M = {}; Object.keys(A.cat_x_orbit_active).forEach(function (k) { var m = mainCat(k); if (!m) return; M[m] = M[m] || {}; var o = A.cat_x_orbit_active[k]; Object.keys(o).forEach(function (q) { var qq = q === "sso" ? "leo" : q; M[m][qq] = (M[m][qq] || 0) + o[q]; }); });
    var cols = ["leo", "meo", "geo", "heo"], hm = cats.filter(function (c) { return M[c]; }).map(function (c) { var tot = 0; Object.keys(M[c]).forEach(function (k) { tot += M[c][k]; }); return "<tr><td>" + esc(catL(c)) + "</td>" + cols.map(function (o) { var v = M[c][o] || 0, p = tot ? v / tot : 0; return '<td style="background:rgba(47,208,192,' + (p * .85).toFixed(2) + ')">' + (v ? fmt(p * 100, 0) + (LG === "en" ? "%" : "٪") : "·") + "</td>"; }).join("") + "<td>" + fmt(tot) + "</td></tr>"; }).join("");
    var navM = M.NAV ? (M.NAV.meo || 0) / Object.keys(M.NAV).reduce(function (a, k) { return a + M.NAV[k]; }, 0) : 0, comG = M.COM ? (M.COM.geo || 0) / Object.keys(M.COM).reduce(function (a, k) { return a + M.COM[k]; }, 0) : 0, metG = M.MET ? (M.MET.geo || 0) / Object.keys(M.MET).reduce(function (a, k) { return a + M.MET[k]; }, 0) : 0, comL = M.COM ? (M.COM.leo || 0) / Object.keys(M.COM).reduce(function (a, k) { return a + M.COM[k]; }, 0) : 0;
    h += card(T("هر نوع ماهواره در کدام مدار می‌نشیند؟", "Which orbit does each satellite type use?", "أي مدار يستخدمه كل نوع؟"), T("درصد هر ردیف؛ ماهواره‌های فعال، دستهٔ اصلی", "Row percentages; active satellites, main category", "نسب الصفوف"), '<div class="kbs-sc"><table class="kbs-tb kbs-hm"><tr><th>' + esc(T("دسته", "Type", "النوع")) + "</th><th>LEO/SSO</th><th>MEO</th><th>GEO</th><th>HEO</th><th>" + esc(T("تعداد", "Count", "العدد")) + "</th></tr>" + hm + "</table></div>",
      T("انتخاب مدار از نیاز مأموریت می‌آید: " + fmt(navM * 100, 0) + "٪ ماهواره‌های ناوبری در MEO‌اند (پوشش جهانی با چند ماهواره)، " + fmt(comG * 100, 0) + "٪ ارتباطی‌ها در GEO‌اند (آنتن ثابت زمینی) و " + fmt(comL * 100, 0) + "٪ ارتباطی‌ها در LEO‌اند که تقریباً همه‌اش صورت‌های فلکی تأخیر کم است. در هواشناسی " + fmt(metG * 100, 0) + "٪ در GEO‌اند تا یک نیمکره را پیوسته ببینند.", "Orbit choice follows the mission: " + fmt(navM * 100, 0) + "% of navigation satellites are in MEO (global coverage from few satellites), " + fmt(comG * 100, 0) + "% of communications satellites are in GEO (fixed ground antennas) while " + fmt(comL * 100, 0) + "% are in LEO, almost all low-latency constellations. " + fmt(metG * 100, 0) + "% of weather satellites are in GEO to watch a hemisphere continuously.", "اختيار المدار يتبع المهمة."));
    h += "</div><div>";
    /* constellations */
    var cons = Object.keys(A.con_active).map(function (k) { return [k, A.con_active[k]]; }).filter(function (x) { return x[1].active > 0; }).sort(function (a, b) { return b[1].active - a[1].active; }).slice(0, 12);
    h += card(T("صورت‌های فلکی بزرگ", "Largest constellations", "أكبر الكوكبات"), T("شناسایی بر پایهٔ نام و برنامهٔ ثبت‌شده در GCAT", "Identified from names and GCAT programme field", "حسب الاسم وبرنامج GCAT"), '<div class="kbs-sc"><table class="kbs-tb kbs-tb2"><tr><th>' + esc(T("صورت فلکی", "Constellation", "الكوكبة")) + "</th><th>" + esc(T("فعال", "Active", "نشط")) + "</th><th>" + esc(T("در مدار", "In orbit", "في المدار")) + "</th><th>" + esc(T("سهم از فعال‌ها", "Share of active", "الحصة")) + "</th></tr>" + cons.map(function (c) { return '<tr><td><button type="button" class="kbs-lk" data-con="' + c[0] + '">' + esc(CON[c[0]] || c[0]) + "</button></td><td>" + fmt(c[1].active) + "</td><td>" + fmt(c[1].total) + "</td><td>" + pct(c[1].active, t.active, 1) + "</td></tr>"; }).join("") + "</table></div>",
      T("استارلینک به‌تنهایی " + pct((A.con_active.starlink || {}).active, t.active, 0) + " ماهواره‌های فعال جهان است؛ بدون آن، تعداد ماهواره‌های فعال دنیا حدود " + fmt(t.active - (A.con_active.starlink || {}).active) + " می‌شد. عدد کل بدون در نظر گرفتن این صورت فلکی تصویر دیگری از صنعت می‌دهد.", "Starlink alone is " + pct((A.con_active.starlink || {}).active, t.active, 0) + " of all active satellites; without it the world would have about " + fmt(t.active - (A.con_active.starlink || {}).active) + ". Headline totals look very different excluding one constellation.", "ستارلينك وحده " + pct((A.con_active.starlink || {}).active, t.active, 0) + "."));
    /* country x category */
    var cc = A.active_by_country.slice(1, 9).map(function (r) { return r[0]; }), keyc = ["COM", "IMG", "IMG-R", "NAV", "SIG", "TECH", "SCI"], colr = ["#2fd0c0", "#8e86f0", "#f08a5d", "#e5c04b", "#5ac8fa", "#c78cf0", "#8ba3c4"], cx = A.country_x_cat_active;
    h += card(T("چه کشوری برای چه چیزی ماهواره می‌فرستد؟", "What does each country launch satellites for?", "ماذا تطلق كل دولة؟"), T("سهم دسته‌ها در ماهواره‌های فعال هر کشور (به‌جز آمریکا که ارتباطات آن را می‌پوشاند)", "Category share of each country's active satellites (US excluded: communications dominate)", "حصة الفئات"), cc.map(function (c) { var o = cx[c] || {}, mm = {}, tot = 0; Object.keys(o).forEach(function (k) { var m = mainCat(k) || "?"; mm[m] = (mm[m] || 0) + o[k]; tot += o[k]; }); if (!tot) return ""; var seg = keyc.map(function (k, i) { var w = (mm[k] || 0) / tot * 100; return w ? '<i title="' + esc(catL(k)) + " " + fmt(w, 0) + '%" style="width:' + w.toFixed(1) + "%;background:" + colr[i] + '"></i>' : ""; }).join(""); return '<div class="kbs-stk"><span>' + esc(ownL(c)) + " <small>" + fmt(tot) + '</small></span><div class="kbs-sb">' + seg + "</div></div>"; }).join("") + legend(keyc.map(function (k, i) { return [catL(k), colr[i]]; })),
      T("چین بیش از سایر کشورها در تصویربرداری و سنجش از دور، و روسیه و ژاپن در ناوبری و علمی سهم دارند؛ عدد دقیق هر بخش را با نگه‌داشتن موس یا لمس هر قطعه ببینید.", "Countries differ in portfolio: some lean on imaging and remote sensing, others on navigation or science. Hover or tap a segment for exact shares.", "تختلف المحافظ بين الدول."));
    /* age & mass */
    var ly2 = A.launch_year_active, now = new Date().getFullYear(), b = [[0, 1, "0–1"], [2, 3, "2–3"], [4, 5, "4–5"], [6, 10, "6–10"], [11, 15, "11–15"], [16, 99, "16+"]].map(function (r) { var n = 0; Object.keys(ly2).forEach(function (yk) { var age = now - +yk; if (age >= r[0] && age <= r[1]) n += ly2[yk]; }); return [r[2] + T(" سال", " yr", " سنة"), n]; });
    h += card(T("سن ماهواره‌های فعال", "Age of active satellites", "عمر الأقمار النشطة"), T("سال پرتاب تا امروز", "Years since launch", "سنوات منذ الإطلاق"), bars(b),
      T("میانهٔ سن ماهواره‌های فعال حدود " + fmt(A.active_age.median) + " سال است؛ " + pct(b[0][1] + b[1][1], t.active, 0) + " آن‌ها حداکثر دو سال دارند. این جوانی را صورت‌های فلکی مدار پایین می‌سازند که عمر طراحی کوتاه‌تر (حدود ۵ سال) دارند.", "The median active satellite is about " + fmt(A.active_age.median) + " years old; " + pct(b[0][1] + b[1][1], t.active, 0) + " are at most two years old, a youth driven by short-lived LEO constellations.", "الوسيط نحو " + fmt(A.active_age.median) + " سنوات."));
    var ir = A.iran;
    h += card(T("ایران در این تصویر", "Iran in this picture", "إيران في الصورة"), T("بر پایهٔ ثبت مالک در SATCAT", "From SATCAT ownership", "حسب سجل المالك"), '<table class="kbs-tb"><tr><td>' + esc(T("ماهوارهٔ فعال ثبت‌شده برای ایران", "Active satellites registered to Iran", "أقمار نشطة")) + "</td><td>" + fmt(ir.active) + "</td></tr><tr><td>" + esc(T("کل ماهواره‌های کنونی در مدار", "All payloads currently in orbit", "كل الحمولات")) + "</td><td>" + fmt(ir.payload) + '</td></tr></table><button type="button" class="kbs-lk" data-own="IRAN">' + esc(T("نمایش ماهواره‌های ایران در کاتالوگ", "Show Iran's satellites in the catalogue", "عرض أقمار إيران")) + "</button>",
      T("سهم ایران از ماهواره‌های فعال جهان " + pct(ir.active, t.active, 2) + " است؛ در مقایسه با " + fmt(A.active_by_country[0][1]) + " ماهوارهٔ آمریکا نشان می‌دهد برنامهٔ فضایی ایران در مقیاس نمونه‌های آزمایشی و سنجش از دور سبک است.", "Iran's share of active satellites is " + pct(ir.active, t.active, 2) + " versus " + fmt(A.active_by_country[0][1]) + " for the US, a small-scale programme.", "حصة إيران " + pct(ir.active, t.active, 2) + "."));
    return h + "</div></div>" + src();
  }

  /* ---------- catalogue ---------- */
  function sel(id, label, opts, cur) { return '<label class="kbs-fl"><span>' + esc(label) + '</span><select data-f="' + id + '"><option value="">' + esc(T("همه", "All", "الكل")) + "</option>" + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>"; }
  function filterPanel(d) {
    var F = S.f, own = (S.agg.payload_by_country || []).map(function (r) { return [r[0], ownL(r[0]) + " (" + fmt(r[1]) + ")"]; }), catsArr = (S.agg.active_by_cat || []).map(function (r) { return mainCat(r[0]); }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }), consArr = Object.keys(S.agg.con_active).sort(function (a, b) { return S.agg.con_active[b].active - S.agg.con_active[a].active; });
    return '<div class="kbs-fp">' + sel("typ", T("نوع", "Type", "النوع"), [["pay", TYP.pay[LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)]], ["rb", TYP.rb[LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)]], ["deb", TYP.deb[LG === "fa" ? 0 : (LG === "ar" ? 2 : 1)]]], F.typ).replace('<option value="">' + esc(T("همه", "All", "الكل")) + "</option>", "") +
      (F.typ === "pay" ? sel("st", T("وضعیت", "Status", "الحالة"), [["a", stL("a")], ["i", stL("i")], ["u", stL("u")]], F.st) : "") + sel("orb", T("مدار", "Orbit", "المدار"), Object.keys(ORB).map(function (o) { return [o, orbL(o)]; }), F.orb) + sel("own", T("کشور / مالک", "Country / owner", "الدولة"), own, F.own) +
      (F.typ === "pay" ? sel("cat", T("کاربرد", "Purpose", "الغرض"), catsArr.map(function (c) { return [c, catL(c)]; }), F.cat) + sel("con", T("صورت فلکی", "Constellation", "الكوكبة"), consArr.map(function (c) { return [c, CON[c] || c]; }), F.con) : "") + '<button type="button" class="kbs-lk" data-reset="1">' + esc(T("پاک‌کردن فیلترها", "Reset filters", "مسح")) + "</button></div>";
  }
  function match(d, row, F, ql) {
    var ix = d.ix;
    if (F.typ === "pay") { if (F.st && row[ix.st] !== F.st) return false; if (F.cat) { var c = row[ix.cat]; if (c < 0 || mainCat(d.dict.cat[c]) !== F.cat) return false; } if (F.con) { var k = row[ix.con]; if (k < 0 || d.dict.con[k] !== F.con) return false; } }
    if (F.orb && row[ix.orb] !== F.orb) return false;
    if (F.own && d.dict.own[row[ix.own]] !== F.own) return false;
    if (ql) { var hay = row[ix.name] + " " + row[ix.id] + " " + row[ix.cospar]; if (F.typ === "pay") { hay += " " + (row[ix.op] >= 0 ? d.dict.op[row[ix.op]] : "") + " " + (row[ix.mfr] >= 0 ? d.dict.mfr[row[ix.mfr]] : "") + " " + (row[ix.bus] >= 0 ? d.dict.bus[row[ix.bus]] : ""); } if (hay.toLowerCase().indexOf(ql) < 0) return false; }
    return true;
  }
  var CURR = null;
  function runFilter() {
    var d = S.data[S.f.typ]; if (!d) return []; var ql = S.f.q.trim().toLowerCase(), r = [], ix = d.ix;
    d.rows.forEach(function (row) { if (match(d, row, S.f, ql)) r.push(row); });
    var k = S.sort; r.sort(function (a, b) { if (k === "name") return String(a[ix.name]).localeCompare(String(b[ix.name])); if (k === "alt") return (b[ix.apo] || 0) - (a[ix.apo] || 0); if (k === "mass" && ix.mass != null) return (b[ix.mass] || 0) - (a[ix.mass] || 0); return String(b[ix.launch]).localeCompare(String(a[ix.launch])); });
    return r;
  }
  function rowInfo(d, row) {
    var ix = d.ix, o = { id: row[ix.id], name: row[ix.name], cospar: row[ix.cospar], own: ownL(d.dict.own[row[ix.own]]), launch: row[ix.launch], orb: orbL(row[ix.orb]), apo: row[ix.apo], per: row[ix.per], per_: row[ix.period], inc: row[ix.inc], site: d.dict.site[row[ix.site]] };
    if (S.f.typ === "pay") { o.st = row[ix.st]; o.cat = row[ix.cat] >= 0 ? d.dict.cat[row[ix.cat]] : ""; o.op = row[ix.op] >= 0 ? d.dict.op[row[ix.op]] : ""; o.mfr = row[ix.mfr] >= 0 ? d.dict.mfr[row[ix.mfr]] : ""; o.mass = row[ix.mass]; o.bus = row[ix.bus] >= 0 ? d.dict.bus[row[ix.bus]] : ""; o.con = row[ix.con] >= 0 ? d.dict.con[row[ix.con]] : ""; o.users = row[ix.users]; } else if (S.f.typ === "rb") { o.mfr = row[ix.mfr] >= 0 ? d.dict.mfr[row[ix.mfr]] : ""; o.mass = row[ix.mass]; }
    return o;
  }
  function pill(st) { return '<span class="kbs-pl kbs-' + st + '">' + esc(st === "a" ? T("فعال", "Active", "نشط") : (st === "i" ? T("غیرفعال", "Inactive", "غير نشط") : T("ردیابی‌شده", "Tracked", "متتبع"))) + "</span>"; }
  function catHTML() {
    var d = S.data[S.f.typ], h = "", n = 0;
    var topH = ""; topH += '<div class="kbs-top2"><input id="kbs-q" type="search" placeholder="' + esc(T("جستجو: نام، شمارهٔ NORAD، COSPAR، اپراتور، سازنده…", "Search: name, NORAD, COSPAR, operator, manufacturer…", "بحث: الاسم، NORAD، COSPAR…")) + '" value="' + esc(S.f.q) + '" autocomplete="off"><button type="button" class="kbs-fb" data-ftog="1">' + esc(T("فیلترها", "Filters", "المرشحات")) + "</button></div>";
    h += '<div class="kbs-catwrap">' + '<div class="kbs-side' + (S.fopen ? " open" : "") + '">' + filterPanel(d) + "</div><div class=\"kbs-main\">" + topH;
    if (!d) return h + '<p class="kbs-note">' + esc(T("در حال بارگذاری…", "Loading…", "جارٍ التحميل…")) + "</p></div></div>";
    var res = runFilter(), shown = res.slice(0, S.page * 50), ix = d.ix; CURR = res;
    var chips = []; ["st", "orb", "own", "cat", "con"].forEach(function (k) { if (S.f[k] && !(k === "st" && S.f.typ !== "pay")) chips.push('<button type="button" class="kbs-chip" data-clr="' + k + '">' + esc(k === "st" ? stL(S.f[k]) : (k === "orb" ? orbL(S.f[k]) : (k === "own" ? ownL(S.f[k]) : (k === "cat" ? catL(S.f[k]) : (CON[S.f[k]] || S.f[k]))))) + " ✕</button>"); });
    h += '<div class="kbs-chips">' + chips.join("") + '</div><div class="kbs-bar2"><span>' + fmt(res.length) + " " + esc(T("نتیجه", "results", "نتيجة")) + '</span><span><select id="kbs-sort"><option value="launch"' + (S.sort === "launch" ? " selected" : "") + ">" + esc(T("جدیدترین پرتاب", "Newest launch", "الأحدث")) + '</option><option value="name"' + (S.sort === "name" ? " selected" : "") + ">" + esc(T("نام", "Name", "الاسم")) + '</option><option value="alt"' + (S.sort === "alt" ? " selected" : "") + ">" + esc(T("بیشترین اوج", "Highest apogee", "أعلى أوج")) + "</option>" + (S.f.typ !== "deb" ? '<option value="mass"' + (S.sort === "mass" ? " selected" : "") + ">" + esc(T("بیشترین جرم", "Heaviest", "الأثقل")) + "</option>" : "") + "</select></span></div>";
    h += '<div class="kbs-list">' + shown.map(function (row, i) { var o = rowInfo(d, row); return '<button type="button" class="kbs-it" data-row="' + i + '"><div class="kbs-i1"><b>' + esc(o.name) + "</b>" + (o.st ? pill(o.st) : "") + '</div><div class="kbs-i2">' + esc(o.own) + " · " + esc(o.orb) + " · " + esc(String(o.launch).slice(0, 4)) + (o.cat ? " · " + esc(catL(o.cat)) : "") + (o.con ? " · " + esc(CON[o.con] || o.con) : "") + '</div><div class="kbs-i3">NORAD ' + esc(o.id) + " · " + esc(o.cospar) + (o.op ? " · " + esc(o.op) : "") + "</div></button>"; }).join("") + "</div>";
    if (shown.length < res.length) h += '<button type="button" class="kbs-more" data-more="1">' + esc(T("نمایش ۵۰ مورد بیشتر", "Show 50 more", "عرض 50 أخرى")) + " (" + fmt(res.length - shown.length) + ")</button>";
    if (!res.length) h += '<p class="kbs-note">' + esc(T("نتیجه‌ای با این فیلترها نیست.", "No results for these filters.", "لا نتائج.")) + "</p>";
    return h + "</div></div>" + src();
  }
  function detailHTML(o) {
    var rows = [[T("شمارهٔ NORAD", "NORAD ID", "NORAD"), o.id], [T("شناسهٔ بین‌المللی (COSPAR)", "COSPAR ID", "COSPAR"), o.cospar], [T("کشور / مالک", "Country / owner", "الدولة"), o.own], [T("تاریخ پرتاب", "Launch date", "تاريخ الإطلاق"), o.launch], [T("سایت پرتاب", "Launch site", "موقع الإطلاق"), (SITE[o.site] ? SITE[o.site] + " (" + o.site + ")" : o.site)], [T("اپراتور/مالک", "Operator", "المشغل"), o.op], [T("سازنده", "Manufacturer", "الصانع"), o.mfr], [T("پلتفرم", "Bus", "المنصة"), o.bus], [T("کاربرد", "Purpose", "الغرض"), o.cat ? catL(o.cat) + " (" + o.cat + ")" : ""], [T("صورت فلکی", "Constellation", "الكوكبة"), o.con ? (CON[o.con] || o.con) : ""], [T("جرم (kg)", "Mass (kg)", "الكتلة"), o.mass ? fmt(o.mass) : ""], [T("مدار", "Orbit class", "المدار"), o.orb], [T("اوج × حضیض (km)", "Apogee × perigee (km)", "الأوج × الحضيض"), (o.apo != null && o.per != null) ? fmt(o.apo) + " × " + fmt(o.per) : ""], [T("شیب", "Inclination", "الميل"), o.inc != null ? fmt(o.inc, 2) + "°" : ""], [T("دورهٔ مداری (min)", "Period (min)", "الدورة"), o.per_ != null ? fmt(o.per_, 1) : ""]];
    return '<div class="kbs-sheet" id="kbs-sheet"><div class="kbs-sh"><button type="button" class="kbs-x" data-sheetclose="1">✕</button><h3>' + esc(o.name) + "</h3>" + (o.st ? pill(o.st) : "") + "</div><dl>" + rows.filter(function (r) { return r[1] !== "" && r[1] != null && r[1] !== "-"; }).map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl><p class=\"kbs-src\">" + esc(T("منبع: CelesTrak SATCAT و GCAT" + (o.users ? " و UCS (۲۰۲۳)" : "") + ". وضعیت «فعال» برآورد SATCAT است، نه اعلام رسمی اپراتور.", "Sources: CelesTrak SATCAT and GCAT" + (o.users ? " and UCS (2023)" : "") + ". “Active” is SATCAT's estimate, not an operator declaration.", "المصادر: SATCAT وGCAT.")) + "</p></div>";
  }

  /* ---------- missions ---------- */
  function msHTML() {
    var h = '<div class="kbs-top2"><input id="kbs-mq" type="search" placeholder="' + esc(T("جستجوی مأموریت، پرتابگر، اپراتور…", "Search mission, vehicle, operator…", "بحث عن مهمة…")) + '" value="' + esc(S.mq) + '"><button type="button" class="kbs-fb" data-oldmb="1">' + esc(T("نمای کامل قبلی", "Full classic view", "العرض الكامل")) + "</button></div>";
    h += '<div class="kbs-chips2">' + [["all", T("همه", "All", "الكل")], ["mission", T("مأموریت‌ها", "Missions", "المهام")], ["historical_launch", T("پرتاب‌های تاریخی", "Historical launches", "إطلاقات تاريخية")], ["scheduled_launch", T("برنامهٔ پرتاب", "Scheduled", "مجدولة")]].map(function (k) { return '<button type="button" class="kbs-chip' + (S.mk === k[0] ? " on" : "") + '" data-mk="' + k[0] + '">' + esc(k[1]) + "</button>"; }).join("") + "</div>";
    if (!S.ms) return h + '<p class="kbs-note">' + esc(T("در حال بارگذاری…", "Loading…", "جارٍ التحميل…")) + "</p>";
    var q = S.mq.trim().toLowerCase(), pick = function (o) { return o ? (o[LG] || o.en || o.fa || "") : ""; };
    var L = S.ms.filter(function (r) { if (S.mk !== "all" && r.kind !== S.mk) return false; if (!q) return true; return (pick(r.name) + " " + (r.rocket || "") + " " + pick(r.operator) + " " + (r.country || "")).toLowerCase().indexOf(q) > -1; }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    h += '<div class="kbs-bar2"><span>' + fmt(L.length) + " " + esc(T("رکورد", "records", "سجل")) + "</span></div><div class=\"kbs-list\">";
    h += L.slice(0, S.mpage * 40 || 40).map(function (r) { var ex = S.mexp === r.id; return '<div class="kbs-it kbs-ms"><button type="button" class="kbs-i0" data-mex="' + esc(r.id) + '"><div class="kbs-i1"><b>' + esc(pick(r.name)) + '</b><span class="kbs-pl kbs-u">' + esc(String(r.date).slice(0, 10)) + '</span></div><div class="kbs-i2">' + esc([pick(r.operator), r.rocket, r.orbit].filter(Boolean).join(" · ")) + "</div></button>" + (ex ? '<div class="kbs-mx"><p>' + esc(pick(r.summary) || "") + "</p>" + (r.analysis ? "<p class=\"kbs-ins\">" + esc(pick(r.analysis)) + "</p>" : "") + '<small>' + esc([r.site, r.pad, r.country].filter(Boolean).join(" · ")) + "</small></div>" : "") + "</div>"; }).join("") + "</div>";
    if (L.length > (S.mpage || 1) * 40) h += '<button type="button" class="kbs-more" data-mmore="1">' + esc(T("نمایش بیشتر", "Show more", "عرض المزيد")) + "</button>";
    return h;
  }

  /* ---------- shell ---------- */
  function build() {
    var r = D.createElement("div"); r.id = "kbs"; r.className = "kbs"; r.hidden = true; r.setAttribute("role", "dialog"); r.setAttribute("aria-modal", "true");
    r.innerHTML = '<div class="kbs-panel"><div class="kbs-hd"><div><h2 id="kbs-t"></h2><p id="kbs-s"></p></div><button type="button" class="kbs-x" data-close="1" aria-label="close">✕</button></div><div class="kbs-tabs" id="kbs-tabs"></div><div class="kbs-body" id="kbs-body"></div></div>';
    D.body.appendChild(r); S.root = r;
    r.addEventListener("click", onClick);
    r.addEventListener("input", function (e) { if (e.target.id === "kbs-q") { S.f.q = e.target.value; S.page = 1; renderList(); } if (e.target.id === "kbs-mq") { S.mq = e.target.value; S.mpage = 1; renderMs(); } });
    r.addEventListener("change", function (e) { var t = e.target; if (t.dataset && t.dataset.f) { S.f[t.dataset.f] = t.value; S.page = 1; if (t.dataset.f === "typ") { S.f.st = t.value === "pay" ? "a" : ""; S.f.cat = ""; S.f.con = ""; ensureCat().then(paint); } else paint(); } if (t.id === "kbs-sort") { S.sort = t.value; S.page = 1; renderList(); } });
    r.addEventListener("pointermove", areaMove); r.addEventListener("pointerdown", areaMove);
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && S.open) { if (S.sel) { S.sel = null; paint(); } else close(); } });
  }
  function areaMove(e) {
    var svg = e.target.closest && e.target.closest("svg[data-area]"); if (!svg) return; var rect = svg.getBoundingClientRect(), f = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)), yrs = Object.keys(S.agg.inorbit_by_year).map(Number), i = Math.round(f * (yrs.length - 1)), v = S.agg.inorbit_by_year[yrs[i]];
    var c = svg.querySelector(".kbs-cur"), x = 6 + i / (yrs.length - 1) * 308; c.setAttribute("x1", x); c.setAttribute("x2", x); c.style.display = ""; D.getElementById("kbs-rd").textContent = (LG === "en" ? yrs[i] : fmt(yrs[i]).replace(/[٬,]/g, "")) + " — " + T("ماهواره: ", "Payloads: ", "حمولات: ") + fmt(v[0]) + " · " + T("بدنهٔ موشک: ", "Rocket bodies: ", "أجسام: ") + fmt(v[1]);
  }
  function ensureCat() { return load(S.f.typ); }
  function close() { S.root.hidden = true; S.open = false; D.documentElement.classList.remove("kbs-lock"); }
  function openUI(tab) {
    LG = lang(); NF = null; if (!S.root) build(); S.root.hidden = false; S.open = true; D.documentElement.classList.add("kbs-lock"); if (tab) S.tab = tab;
    S.root.dir = LG === "en" ? "ltr" : "rtl"; paint();
    Promise.all([J("agg.json"), J("labels_owner.json")]).then(function (r) { S.agg = r[0]; OWN = r[1]; paint(); }).catch(function () { D.getElementById("kbs-body").innerHTML = '<p class="kbs-note">' + esc(T("بارگذاری داده‌ها ناموفق بود.", "Could not load data.", "فشل التحميل.")) + "</p>"; });
  }
  function renderList() { var b = D.getElementById("kbs-body"); if (!b || S.tab !== "cat") return; var q = D.getElementById("kbs-q"), pos = q ? q.selectionStart : 0, keep = b.scrollTop; b.innerHTML = catHTML(); var q2 = D.getElementById("kbs-q"); if (q2) { q2.focus(); q2.setSelectionRange(pos, pos); } b.scrollTop = keep; }
  function renderMs() { var b = D.getElementById("kbs-body"); if (!b || S.tab !== "ms") return; var q = D.getElementById("kbs-mq"), pos = q ? q.selectionStart : 0; b.innerHTML = msHTML(); var q2 = D.getElementById("kbs-mq"); if (q2) { q2.focus(); q2.setSelectionRange(pos, pos); } }
  function paint() {
    if (!S.root) return; D.getElementById("kbs-t").textContent = T("بانک فضا", "Space bank", "بنك الفضاء"); D.getElementById("kbs-s").textContent = T("ماهواره‌ها و مأموریت‌ها؛ نمودار، تحلیل و داده‌ی منبع‌دار", "Satellites and missions with charts, analysis and sourced data", "الأقمار والمهام مع الرسوم والتحليل");
    D.getElementById("kbs-tabs").innerHTML = [["ov", T("نمای کلی", "Overview", "نظرة عامة")], ["an", T("تحلیل", "Analysis", "تحليل")], ["cat", T("کاتالوگ", "Catalogue", "الفهرس")], ["ms", T("مأموریت‌ها", "Missions", "المهام")]].map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? "on" : "") + '">' + esc(t[1]) + "</button>"; }).join("");
    var b = D.getElementById("kbs-body"), keep = b.scrollTop, h;
    if (!S.agg) h = '<p class="kbs-note">' + esc(T("در حال بارگذاری…", "Loading…", "جارٍ التحميل…")) + "</p>";
    else if (S.tab === "ov") h = ovHTML(); else if (S.tab === "an") h = anHTML();
    else if (S.tab === "cat") { h = catHTML(); if (!S.data[S.f.typ]) ensureCat().then(function () { if (S.tab === "cat") paint(); }); }
    else { h = msHTML(); if (!S.ms) J("../mission_bank_v1.json").then(function (d) { S.ms = d.records || []; if (S.tab === "ms") paint(); }).catch(function () {}); }
    b.innerHTML = h + (S.sel ? detailHTML(S.sel) : ""); b.scrollTop = keep;
    var q = D.getElementById("kbs-q"); if (q && S.tab === "cat" && S.focusQ) { q.focus(); S.focusQ = false; }
  }
  function onClick(e) {
    var t = e.target.closest("button, a"); if (!t) { if (e.target === S.root) close(); return; }
    var ds = t.dataset;
    if (ds.close) return close();
    if (ds.tab) { S.tab = ds.tab; S.sel = null; return paint(); }
    if (ds.orb || ds.own || ds.con) { S.f = { st: "a", orb: ds.orb || "", typ: "pay", own: ds.own || "", cat: "", con: ds.con || "", q: "" }; if (ds.own === "IRAN") S.f.st = ""; S.page = 1; S.tab = "cat"; return ensureCat().then(paint); }
    if (ds.ftog) { S.fopen = !S.fopen; return paint(); }
    if (ds.clr) { S.f[ds.clr] = ""; S.page = 1; return paint(); }
    if (ds.reset) { S.f = { st: S.f.typ === "pay" ? "a" : "", orb: "", typ: S.f.typ, own: "", cat: "", con: "", q: "" }; S.page = 1; return paint(); }
    if (ds.more) { S.page++; return renderList(); }
    if (ds.row != null) { var d = S.data[S.f.typ]; S.sel = rowInfo(d, CURR[+ds.row]); return paint(); }
    if (ds.sheetclose) { S.sel = null; return paint(); }
    if (ds.mk) { S.mk = ds.mk; S.mpage = 1; return paint(); }
    if (ds.mex) { S.mexp = S.mexp === ds.mex ? null : ds.mex; return renderMs(); }
    if (ds.mmore) { S.mpage = (S.mpage || 1) + 1; return renderMs(); }
    if (ds.oldmb) { W.__kbsOld = 1; var b = D.getElementById("raspehrMissionBankBtn"); close(); if (b) b.click(); W.__kbsOld = 0; return; }
  }
  W.KEYBAN_SPACEBANK = { open: openUI, state: S };
  function init() { D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#raspehrMissionBankBtn"); if (b && !W.__kbsOld) { e.preventDefault(); e.stopImmediatePropagation(); openUI(); } }, true); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
