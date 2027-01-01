/* Keyban V73 — Compare (rockets, engines, launch sites, companies & organisations, countries).
 * Principles: missing data is "unverified", never zero; no winner/score; analysis only from real values.
 * Opens from the header compare button (#rsc-open) and replaces the old dialog. */
(function () {
  "use strict";
  var D = document, W = window, MAXN = 4, MINN = 2;
  var COLORS = ["#8e86f0", "#2fd0a0", "#f08a5d", "#e5c04b"];

  /* ---------- language / formatting ---------- */
  function lang() { var l = ""; try { l = localStorage.getItem("orbita_lang") || ""; } catch (e) {} l = l || D.documentElement.lang || "fa"; return /^ar/.test(l) ? "ar" : (/^en/.test(l) ? "en" : "fa"); }
  var LG = lang();
  function T(fa, en, ar) { return LG === "fa" ? fa : (LG === "ar" ? (ar || en) : en); }
  var NF = null;
  function nf() { return NF || (NF = new Intl.NumberFormat(LG === "fa" ? "fa-IR" : (LG === "ar" ? "ar-EG" : "en"), { maximumFractionDigits: 2 })); }
  function fmt(v) { return v == null ? "" : nf().format(v); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(o) { if (o == null) return ""; if (typeof o === "string" || typeof o === "number") return String(o); return o[LG] || o.en || o.fa || ""; }

  /* ---------- data ---------- */
  var cache = {};
  function J(u) { return cache[u] || (cache[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); })); }
  function arr(d, k) { return Array.isArray(d) ? d : (d && d[k]) || []; }
  function pn(s, mode) { // first number in a string with unit awareness
    if (s == null) return null; s = String(s);
    var m = s.match(/(\d[\d,]*(?:\.\d+)?)\s*(kN|MN|kg|tonnes?|tons?|t\b|m\b|km)?/i); if (!m) return null;
    var v = parseFloat(m[1].replace(/,/g, "")); if (!isFinite(v)) return null; var u = (m[2] || "").toLowerCase();
    if (mode === "kg" && /^(t|tonne|tonnes|ton|tons)$/.test(u)) v *= 1000;
    if (mode === "kN" && u === "mn") v *= 1000;
    return v;
  }
  function approx(s) { return /~|≈|approx|estimate|GCAT/i.test(String(s || "")); }
  function qual(s) { var m = String(s || "").match(/\(([^)]{3,60})\)/); return m ? m[1] : ""; }
  function M(v, s, src, note) { return { v: v, s: s || null, src: src || null, note: note || null }; }
  function numM(v, unit, src, rawApprox, note) { return v == null ? null : { v: v, u: unit, ap: !!rawApprox, src: src || null, note: note || null }; }
  function txtM(o, src) { var t = pick(o); return t ? { s: o, src: src || null } : null; }
  function normC(c) { c = String(c || "").split("/")[0].trim(); return c === "French Guiana" ? "France" : (c === "Türkiye" ? "Türkiye" : c); }

  var CC = null;
  function cname(en) { if (!CC) return { en: en, fa: en, ar: en }; var r = CC[en]; return r ? { en: en, fa: r.fa, ar: r.ar } : { en: en, fa: en, ar: en }; }
  function loadCC() { return J("data/country_codes.json").then(function (d) { CC = {}; (d.countries || []).forEach(function (c) { CC[c.en] = c; }); CC["Türkiye"] = CC["Turkey"]; CC["United States"] = CC["United States of America"]; CC["USA"] = CC["United States of America"]; CC["UK"] = CC["United Kingdom"]; CC["Republic of Korea"] = CC["South Korea"]; CC["Korea"] = CC["South Korea"]; }).catch(function () { CC = {}; }); }

  /* ---------- metric catalogues ---------- */
  var G = {
    id: { fa: "هویت", en: "Identity", ar: "الهوية" }, dim: { fa: "ابعاد", en: "Dimensions", ar: "الأبعاد" }, perf: { fa: "عملکرد", en: "Performance", ar: "الأداء" },
    prop: { fa: "پیشران و بازاستفاده", en: "Propulsion & reuse", ar: "الدفع وإعادة الاستخدام" }, rec: { fa: "سابقهٔ پرواز", en: "Flight record", ar: "سجل الرحلات" },
    geo: { fa: "جغرافیا", en: "Geography", ar: "الجغرافيا" }, act: { fa: "فعالیت", en: "Activity", ar: "النشاط" }, cap: { fa: "توان صنعتی", en: "Industrial base", ar: "القاعدة الصناعية" },
    mil: { fa: "بخش نظامی", en: "Military", ar: "القطاع العسكري" }
  };
  function mdef(g, id, fa, en, ar, unit, type) { return { g: g, id: id, l: { fa: fa, en: en, ar: ar }, unit: unit || "", type: type || "num" }; }

  var KINDS = {
    rocket: {
      label: { fa: "موشک", en: "Rockets", ar: "صواريخ" }, ph: { fa: "جستجوی موشک…", en: "Search rockets…", ar: "ابحث عن صاروخ…" },
      defs: [mdef("id", "operator", "اپراتور", "Operator", "المشغّل", "", "text"), mdef("id", "country", "کشور", "Country", "الدولة", "", "text"), mdef("id", "status", "وضعیت", "Status", "الحالة", "", "text"), mdef("id", "maiden", "نخستین پرواز", "Maiden flight", "الرحلة الأولى", "", "year"), mdef("id", "stages", "تعداد مرحله", "Stages", "المراحل", ""),
        mdef("dim", "height", "ارتفاع", "Height", "الارتفاع", "m"), mdef("dim", "diameter", "قطر", "Diameter", "القطر", "m"), mdef("dim", "mass", "جرم برخاست", "Liftoff mass", "كتلة الإقلاع", "kg"), mdef("dim", "thrust", "تراست برخاست", "Liftoff thrust", "قوة الدفع", "kN"),
        mdef("perf", "leo", "ظرفیت LEO", "LEO capacity", "حمولة LEO", "kg"), mdef("perf", "gto", "ظرفیت GTO", "GTO capacity", "حمولة GTO", "kg"), mdef("perf", "sso", "ظرفیت SSO", "SSO capacity", "حمولة SSO", "kg"), mdef("perf", "leoRatio", "نسبت ظرفیت LEO به جرم (محاسبه‌شده)", "LEO payload ÷ liftoff mass (derived)", "نسبة حمولة LEO إلى الكتلة (محسوبة)", "%"),
        mdef("prop", "propellant", "سوخت", "Propellant", "الوقود", "", "text"), mdef("prop", "engine", "نوع موتور", "Engine type", "نوع المحرك", "", "text"), mdef("prop", "reuse", "بازاستفاده", "Reusability", "إعادة الاستخدام", "", "text"),
        mdef("rec", "launches", "تعداد پرتاب", "Total launches", "عدد الإطلاقات", ""), mdef("rec", "ok", "موفق", "Successful", "ناجحة", ""), mdef("rec", "fail", "ناموفق", "Failed", "فاشلة", "")],
      load: function () {
        return J("data/companies_launch.json").then(function (d) {
          var out = []; arr(d, "companies").forEach(function (c) {
            (c.rockets_fleet || []).forEach(function (r) {
              var src = r.technical_source_url || r.source_url || null, f = function (k) { return r[k + "_" + LG] || r[k + "_en"] || r[k + "_fa"] || ""; }, raw = function (k) { return r[k + "_en"] || ""; };
              var m = {};
              m.operator = txtM({ fa: c.fa || c.en, en: c.en, ar: c.ar || c.en }, null); m.country = txtM({ fa: c.country_fa || c.country, en: c.country, ar: c.country_ar || c.country }, null);
              m.status = txtM({ fa: r.status_fa || r.status_en, en: r.status_en, ar: r.status_ar || r.status_en }, src);
              if (r.maiden_flight) m.maiden = { v: +r.maiden_flight, y: 1, src: src }; if (r.stages != null) m.stages = numM(+r.stages, "", src);
              var hv = pn(raw("height"), "m"), dv = pn(raw("diameter"), "m"), mv = pn(raw("mass"), "kg"), tv = pn(raw("thrust"), "kN"), lv = pn(raw("payload_leo"), "kg"), gv = pn(raw("payload_gto"), "kg"), sv = pn(raw("payload_sso"), "kg");
              var fsrc = function (k) { var t = r.technical_field_sources; var u = t && (t[k + "_en"] || t[k]); return (u && (u.url || u.source_url || (typeof u === "string" ? u : null))) || src; };
              m.height = numM(hv, "m", fsrc("height"), approx(raw("height")), qual(raw("height"))); m.diameter = numM(dv, "m", fsrc("diameter"), approx(raw("diameter")), qual(raw("diameter"))); m.mass = numM(mv, "kg", fsrc("mass"), approx(raw("mass")), qual(raw("mass"))); m.thrust = numM(tv, "kN", fsrc("thrust"), approx(raw("thrust")), qual(raw("thrust")));
              m.leo = numM(lv, "kg", fsrc("payload_leo"), approx(raw("payload_leo")), qual(raw("payload_leo"))); m.gto = numM(gv, "kg", fsrc("payload_gto"), approx(raw("payload_gto")), qual(raw("payload_gto"))); m.sso = numM(sv, "kg", fsrc("payload_sso"), approx(raw("payload_sso")), qual(raw("payload_sso")));
              if (lv && mv) m.leoRatio = numM(Math.round(lv / mv * 10000) / 100, "%", null, true, T("محاسبه از دو مقدار بالا", "computed from the two values above", "محسوبة من القيمتين أعلاه"));
              if (f("propellant")) m.propellant = txtM({ fa: r.propellant_fa || r.propellant_en, en: r.propellant_en, ar: r.propellant_ar || r.propellant_en }, src);
              if (f("engine_type")) m.engine = txtM({ fa: r.engine_type_fa || r.engine_type_en, en: r.engine_type_en, ar: r.engine_type_ar || r.engine_type_en }, src);
              if (f("reusability")) m.reuse = txtM({ fa: r.reusability_fa || r.reusability_en, en: r.reusability_en, ar: r.reusability_ar || r.reusability_en }, src);
              if (r.total_launches != null) { m.launches = numM(+r.total_launches, "", r.flight_count_source_url || src); if (r.success_launches != null) m.ok = numM(+r.success_launches, "", r.flight_count_source_url || src); if (r.failed_launches != null) m.fail = numM(+r.failed_launches, "", r.flight_count_source_url || src); }
              out.push({ kind: "rocket", id: c.id + "|" + r.name, name: { fa: r.name, en: r.name, ar: r.name }, sub: { fa: c.fa || c.en, en: c.en, ar: c.ar || c.en }, open: [c.id, "launch"], m: m });
            });
          }); return out;
        });
      }
    },
    engine: {
      label: { fa: "موتور", en: "Engines", ar: "محركات" }, ph: { fa: "جستجوی موتور…", en: "Search engines…", ar: "ابحث عن محرك…" },
      defs: [mdef("id", "maker", "سازنده", "Maker", "الشركة", "", "text"), mdef("id", "country", "کشور", "Country", "الدولة", "", "text"), mdef("id", "cls", "رده", "Class", "الفئة", "", "text"), mdef("perf", "thrust", "تراست", "Thrust", "قوة الدفع", "kN"), mdef("perf", "thrustPer", "تراست در برابر میانگین رده (محاسبه‌شده)", "Thrust vs class median (derived)", "الدفع مقابل وسيط الفئة (محسوب)", "×")],
      load: function () {
        return Promise.all([J("data/propulsion_v72/engine_index.json"), J("data/companies_propulsion.json").catch(function () { return []; }), J("data/companies_launch.json").catch(function () { return []; })]).then(function (r) {
          var co = {}; arr(r[1], "companies").concat(arr(r[2], "companies")).forEach(function (c) { co[c.id] = c; });
          var CL = { liquid: { fa: "مایع", en: "Liquid", ar: "سائل" }, solid: { fa: "جامد", en: "Solid", ar: "صلب" }, hybrid: { fa: "هیبرید", en: "Hybrid", ar: "هجين" }, electric: { fa: "الکتریکی", en: "Electric", ar: "كهربائي" }, coldgas: { fa: "گاز سرد", en: "Cold gas", ar: "غاز بارد" }, facility: { fa: "تأسیسات آزمون", en: "Test facility", ar: "منشأة اختبار" } };
          var by = {}; r[0].engines.forEach(function (e) { if (e.kn) (by[e.cls] = by[e.cls] || []).push(e.kn); });
          var med = {}; Object.keys(by).forEach(function (k) { var a = by[k].sort(function (x, y) { return x - y; }); med[k] = a[Math.floor(a.length / 2)]; });
          return r[0].engines.map(function (e) {
            var c = co[e.co] || {}, m = {}, src = null;
            m.maker = txtM({ fa: c.fa || c.en || e.co, en: c.en || e.co, ar: c.ar || c.en || e.co }); m.country = c.country ? txtM({ fa: c.country_fa || c.country, en: c.country, ar: c.country_ar || c.country }) : null; m.cls = txtM(CL[e.cls] || { fa: e.cls, en: e.cls, ar: e.cls });
            if (e.kn) { m.thrust = numM(Math.round(e.kn * 10) / 10, "kN", null, false, ""); if (med[e.cls]) m.thrustPer = numM(Math.round(e.kn / med[e.cls] * 100) / 100, "×", null, true, T("نسبت به میانهٔ همین رده در فهرست ما", "relative to the median of this class in our list", "نسبة إلى وسيط هذه الفئة لدينا")); }
            return { kind: "engine", id: e.co + "|" + e.i, name: { fa: e.fa, en: e.en, ar: e.ar || e.en }, sub: m.maker ? m.maker.s : null, open: [e.co, c.cat || "propulsion"], m: m };
          });
        });
      }
    },
    site: {
      label: { fa: "پایگاه پرتاب", en: "Launch sites", ar: "مواقع الإطلاق" }, ph: { fa: "جستجوی پایگاه…", en: "Search launch sites…", ar: "ابحث عن موقع…" },
      defs: [mdef("id", "country", "کشور", "Country", "الدولة", "", "text"), mdef("id", "op", "بهره‌بردار", "Operator", "المشغّل", "", "text"), mdef("id", "status", "وضعیت", "Status", "الحالة", "", "text"), mdef("id", "first", "نخستین پرتاب", "First launch", "أول إطلاق", "", "year"),
        mdef("geo", "lat", "عرض جغرافیایی (قدر مطلق)", "Latitude (absolute)", "خط العرض (مطلق)", "°"), mdef("geo", "alt", "ارتفاع از دریا", "Elevation", "الارتفاع", "m"), mdef("geo", "azimuth", "گسترهٔ آزیموت", "Launch azimuth", "السمت", "", "text"), mdef("geo", "orbits", "مدارهای هدف", "Target orbits", "المدارات المستهدفة", "", "text"),
        mdef("act", "total", "کل پرتاب‌های ثبت‌شده", "Recorded launches", "الإطلاقات المسجلة", ""), mdef("act", "ok", "موفق", "Successful", "ناجحة", ""), mdef("act", "fail", "ناموفق", "Failed", "فاشلة", ""), mdef("act", "rate", "نرخ موفقیت (محاسبه‌شده)", "Success rate (derived)", "نسبة النجاح (محسوبة)", "%"), mdef("act", "pads", "تعداد سکو", "Pads", "المنصات", ""), mdef("act", "rockets", "تعداد موشک‌های سازگار", "Compatible rockets", "الصواريخ", "")],
      load: function () {
        return J("data/sites.json").then(function (d) {
          return arr(d, "sites").map(function (s) {
            var m = {}, nm = function (o, f) { return { fa: o[f + "_fa"] || o[f], en: o[f], ar: o[f + "_ar"] || o[f] }; };
            m.country = txtM({ fa: s.country_fa || s.country, en: s.country, ar: s.country_ar || s.country }); if (s.op) m.op = txtM({ fa: s.op, en: s.op, ar: s.op }); if (s.status) m.status = txtM({ fa: { active: "فعال", inactive: "غیرفعال", planned: "برنامه‌ریزی‌شده" }[s.status] || s.status, en: s.status, ar: s.status });
            if (s.first) m.first = { v: +s.first, y: 1 }; if (s.lat != null) m.lat = numM(Math.round(Math.abs(s.lat) * 100) / 100, "°"); var a = pn(s.alt, ""); if (a != null) m.alt = numM(a, "m");
            if (s.azimuth) m.azimuth = txtM({ fa: s.azimuth, en: s.azimuth, ar: s.azimuth }); if (s.target_orbits) m.orbits = txtM({ fa: s.target_orbits, en: s.target_orbits, ar: s.target_orbits });
            if (s.stats_total != null) { m.total = numM(s.stats_total, "", null, false, s.stats_asof ? T("تا " + s.stats_asof, "as of " + s.stats_asof, "حتى " + s.stats_asof) : ""); if (s.stats_success != null) m.ok = numM(s.stats_success, ""); if (s.stats_fail != null) m.fail = numM(s.stats_fail, ""); if (s.stats_total && s.stats_success != null) m.rate = numM(Math.round(s.stats_success / s.stats_total * 1000) / 10, "%", null, true); }
            if (s.pads) m.pads = numM(String(s.pads).split(",").filter(function (x) { return x.trim(); }).length, ""); if (Array.isArray(s.rockets)) m.rockets = numM(s.rockets.length, "");
            return { kind: "site", id: s.id, name: { fa: s.fa, en: s.en, ar: s.ar || s.en }, sub: { fa: s.country_fa || s.country, en: s.country, ar: s.country_ar || s.country }, open: [s.id, "site"], m: m };
          });
        });
      }
    },
    company: {
      label: { fa: "شرکت و سازمان", en: "Companies & orgs", ar: "شركات ومنظمات" }, ph: { fa: "جستجوی شرکت یا سازمان…", en: "Search companies or organisations…", ar: "ابحث عن شركة أو منظمة…" },
      defs: [mdef("id", "cat", "دسته", "Category", "الفئة", "", "text"), mdef("id", "country", "کشور", "Country", "الدولة", "", "text"), mdef("id", "city", "شهر", "City", "المدينة", "", "text"), mdef("id", "orgtype", "نوع نهاد", "Organisation type", "نوع الجهة", "", "text"), mdef("id", "founded", "سال تأسیس", "Founded", "سنة التأسيس", "", "year"),
        mdef("act", "products", "تعداد محصولات ثبت‌شده", "Recorded products", "المنتجات المسجلة", ""), mdef("act", "programs", "تعداد برنامه‌ها", "Recorded programmes", "البرامج المسجلة", ""), mdef("act", "timeline", "رویدادهای خط زمانی", "Timeline entries", "أحداث الخط الزمني", ""), mdef("act", "rockets", "موشک‌های ثبت‌شده", "Rockets on record", "الصواريخ", ""), mdef("act", "launches", "پرتاب‌های ثبت‌شده", "Recorded launches", "الإطلاقات", ""),
        mdef("mil", "systems", "سامانه‌های ثبت‌شده (نظامی)", "Systems on record (military)", "الأنظمة (عسكري)", ""), mdef("mil", "bases", "پایگاه‌های وابسته", "Linked bases", "القواعد", ""), mdef("mil", "facts", "واقعیت‌های منبع‌دار", "Sourced facts", "حقائق موثقة", "")],
      load: function () {
        var CATL = { agency: { fa: "سازمان فضایی", en: "Space agency", ar: "وكالة فضاء" }, launch: { fa: "پرتاب", en: "Launch", ar: "إطلاق" }, propulsion: { fa: "پیشرانش", en: "Propulsion", ar: "دفع" }, satmaker: { fa: "ماهواره‌ساز", en: "Satellite maker", ar: "مصنّع أقمار" }, components: { fa: "قطعات و زیرسامانه", en: "Components", ar: "مكونات" }, ground_station: { fa: "ایستگاه زمینی", en: "Ground station", ar: "محطة أرضية" }, mission_control: { fa: "کنترل مأموریت", en: "Mission control", ar: "التحكم" }, ground_services: { fa: "خدمات زمینی", en: "Ground services", ar: "خدمات أرضية" }, university_space: { fa: "دانشگاه فضایی", en: "University", ar: "جامعة" }, inspace_services: { fa: "خدمات درفضا", en: "In-space services", ar: "خدمات فضائية" }, test_facility: { fa: "آزمایشگاه آزمون", en: "Test facility", ar: "منشأة اختبار" }, payloads: { fa: "محموله", en: "Payloads", ar: "حمولات" }, military: { fa: "نظامی فضایی", en: "Military space", ar: "عسكري فضائي" } };
        return Promise.all([J("data/companies.json"), J("data/companies_launch.json").catch(function () { return []; }), J("data/companies_military.json").catch(function () { return []; })]).then(function (r) {
          var launch = {}; arr(r[1], "companies").forEach(function (c) { launch[c.id] = c; }); var out = [], seen = {};
          arr(r[0], "companies").forEach(function (c) {
            var m = {}, l = launch[c.id], len = function (a) { return Array.isArray(a) ? a.length : null; };
            m.cat = txtM(CATL[c.cat] || { fa: c.cat, en: c.cat, ar: c.cat }); m.country = txtM({ fa: c.country_fa || c.country, en: c.country, ar: c.country_ar || c.country }); if (c.city) m.city = txtM({ fa: c.city_fa || c.city, en: c.city, ar: c.city_ar || c.city });
            if (c.org_type_en || c.org_type_fa) m.orgtype = txtM({ fa: c.org_type_fa || c.org_type_en, en: c.org_type_en || c.org_type_fa, ar: c.org_type_ar || c.org_type_en }); if (c.founded) m.founded = { v: +c.founded, y: 1 };
            var pl = len(c.products_list_bilingual), pg = len(c.programs_list_bilingual), tl = len(c.timeline_en || c.timeline_fa); if (pl) m.products = numM(pl, ""); if (pg) m.programs = numM(pg, ""); if (tl) m.timeline = numM(tl, "");
            if (l) { if (len(l.rockets_fleet)) m.rockets = numM(l.rockets_fleet.length, ""); if (l.stats && l.stats.total_launches) m.launches = numM(l.stats.total_launches, "", null, false, T("فهرست Launch Library 2", "Launch Library 2 index", "فهرس Launch Library 2")); }
            seen[c.id] = 1; out.push({ kind: "company", id: c.id, name: { fa: c.fa || c.en, en: c.en, ar: c.ar || c.en }, sub: m.cat.s, open: [c.id, c.cat], m: m });
          });
          arr(r[2], "records").concat(Array.isArray(r[2]) ? r[2] : []).forEach(function (c) {
            if (!c.id || seen[c.id]) return; var m = {}, len = function (a) { return Array.isArray(a) ? a.length : null; };
            m.cat = txtM(CATL.military); m.country = txtM({ fa: c.country_fa || c.country, en: c.country, ar: c.country_ar || c.country }); if (c.city) m.city = txtM({ fa: c.city_fa || c.city, en: c.city, ar: c.city_ar || c.city }); if (c.founded) m.founded = { v: +c.founded, y: 1 };
            var o = c.org_type; if (o) m.orgtype = txtM(o); if (len(c.systems)) m.systems = numM(c.systems.length, ""); if (len(c.bases)) m.bases = numM(c.bases.length, ""); if (len(c.key_facts)) m.facts = numM(c.key_facts.length, ""); if (len(c.timeline)) m.timeline = numM(c.timeline.length, "");
            if (len(c.programs)) m.programs = numM(c.programs.length, "");
            out.push({ kind: "company", id: c.id, name: { fa: c.name_fa || c.name_en, en: c.name_en, ar: c.name_ar || c.name_en }, sub: CATL.military, open: [c.id, "military"], m: m });
          });
          return out;
        });
      }
    },
    country: {
      label: { fa: "کشور", en: "Countries", ar: "دول" }, ph: { fa: "جستجوی کشور…", en: "Search countries…", ar: "ابحث عن دولة…" },
      defs: [mdef("cap", "sites", "پایگاه‌های پرتاب", "Launch sites", "مواقع الإطلاق", ""), mdef("cap", "launches", "پرتاب‌های ثبت‌شده از خاک کشور", "Launches recorded from its sites", "إطلاقات من مواقعها", ""), mdef("cap", "rate", "نرخ موفقیت پرتاب (محاسبه‌شده)", "Launch success rate (derived)", "نسبة نجاح الإطلاق (محسوبة)", "%"), mdef("cap", "rockets", "موشک‌های ثبت‌شده", "Rockets on record", "الصواريخ", ""), mdef("cap", "engines", "موتورهای ثبت‌شده", "Engines on record", "المحركات", ""),
        mdef("cap", "orgs", "شرکت‌ها و سازمان‌ها (کل)", "Companies & organisations", "الشركات والمنظمات", ""), mdef("cap", "launchCo", "شرکت‌های پرتاب", "Launch providers", "مزوّدو الإطلاق", ""), mdef("cap", "propCo", "شرکت‌های پیشرانش", "Propulsion companies", "شركات الدفع", ""), mdef("cap", "satCo", "ماهواره‌سازان", "Satellite makers", "مصنّعو الأقمار", ""), mdef("cap", "gsCo", "ایستگاه‌های زمینی", "Ground stations", "المحطات الأرضية", ""), mdef("cap", "agencies", "سازمان‌های فضایی", "Space agencies", "وكالات الفضاء", ""),
        mdef("mil", "milOrgs", "سازمان‌های نظامی فضایی", "Military space organisations", "الجهات العسكرية", ""), mdef("mil", "milBases", "پایگاه‌های نظامی فضایی", "Military space bases", "القواعد العسكرية", ""), mdef("mil", "milCon", "پیمانکاران دفاعی", "Defence contractors", "المقاولون", ""),
        mdef("id", "oldest", "قدیمی‌ترین شرکت ثبت‌شده (سال تأسیس)", "Oldest company on record (founded)", "أقدم شركة مسجلة", "", "year")],
      load: function () {
        return Promise.all([loadCC(), J("data/sites.json"), J("data/companies.json"), J("data/companies_launch.json").catch(function () { return []; }), J("data/propulsion_v72/engine_index.json").catch(function () { return { engines: [] }; }), J("data/companies_military.json").catch(function () { return []; })]).then(function (r) {
          var C = {}, g = function (k) { return C[k] || (C[k] = { sites: 0, launches: 0, ok: 0, rockets: 0, engines: 0, orgs: 0, launchCo: 0, propCo: 0, satCo: 0, gsCo: 0, agencies: 0, milOrgs: 0, milBases: 0, milCon: 0, oldest: null }); };
          arr(r[1], "sites").forEach(function (s) { var x = g(normC(s.country)); x.sites++; x.launches += s.stats_total || 0; x.ok += s.stats_success || 0; });
          var coC = {}; arr(r[2], "companies").forEach(function (c) { var k = normC(c.country); coC[c.id] = k; var x = g(k); x.orgs++; if (c.cat === "launch") x.launchCo++; if (c.cat === "propulsion") x.propCo++; if (c.cat === "satmaker") x.satCo++; if (c.cat === "ground_station") x.gsCo++; if (c.cat === "agency") x.agencies++; if (c.founded && (!x.oldest || +c.founded < x.oldest)) x.oldest = +c.founded; });
          arr(r[3], "companies").forEach(function (c) { var k = normC(c.country); coC[c.id] = coC[c.id] || k; g(k).rockets += (c.rockets_fleet || []).length; });
          r[4].engines.forEach(function (e) { var k = coC[e.co]; if (k) g(k).engines++; });
          (Array.isArray(r[5]) ? r[5] : arr(r[5], "records")).forEach(function (c) { var k = normC(c.country); var x = g(k); if (c.mil_kind === "org") x.milOrgs++; else if (c.mil_kind === "base") x.milBases++; else if (c.mil_kind === "contractor") x.milCon++; });
          return Object.keys(C).filter(function (k) { return k && (C[k].sites || C[k].orgs || C[k].milOrgs); }).map(function (k) {
            var x = C[k], m = {}, nm = cname(k), n = function (id, v) { if (v) m[id] = numM(v, ""); };
            n("sites", x.sites); n("launches", x.launches); if (x.launches) m.rate = numM(Math.round(x.ok / x.launches * 1000) / 10, "%", null, true); n("rockets", x.rockets); n("engines", x.engines); n("orgs", x.orgs); n("launchCo", x.launchCo); n("propCo", x.propCo); n("satCo", x.satCo); n("gsCo", x.gsCo); n("agencies", x.agencies); n("milOrgs", x.milOrgs); n("milBases", x.milBases); n("milCon", x.milCon);
            if (x.oldest) m.oldest = { v: x.oldest, y: 1 };
            return { kind: "country", id: k, name: nm, sub: null, open: null, m: m };
          });
        });
      }
    }
  };
  var PRESETS = {
    rocket: [["Falcon 9", "Falcon Heavy", "Starship"], ["Ariane 6", "Vulcan", "Atlas V"], ["Electron", "Firefly Alpha"]],
    site: [["ccsfs", "vandenberg"], ["jiuquan", "baikonur"], ["kourou", "tanegashima"]],
    company: [["spacex", "blueorigin"], ["nasa", "esa"], ["rocketlab", "firefly"]],
    country: [["United States", "China"], ["Iran", "Israel"], ["India", "Japan"]],
    engine: [["Merlin", "Raptor"], ["RS-25", "BE-4"]]
  };

  /* ---------- state ---------- */
  var S = { kind: "rocket", picks: [], tab: "table", diff: false, q: "", recs: {}, open: false };
  var root = null;
  function recsFor(k) { return S.recs[k] ? Promise.resolve(S.recs[k]) : KINDS[k].load().then(function (a) { S.recs[k] = a; return a; }); }
  function recById(k, id) { return (S.recs[k] || []).filter(function (r) { return r.id === id; })[0]; }
  function sel() { return S.picks.map(function (id) { return recById(S.kind, id); }).filter(Boolean); }
  function defsOf() { return KINDS[S.kind].defs; }

  /* ---------- value display ---------- */
  function cell(mt, def) {
    if (!mt) return { html: '<i class="kbc-na">' + esc(T("تأییدنشده", "Unverified", "غير مؤكد")) + "</i>", has: false, key: "∅" };
    var html, key;
    if (mt.s !== undefined && mt.v === undefined && !mt.u && def.type !== "year") { var t = pick(mt.s); html = esc(t); key = t; }
    else if (mt.y || def.type === "year") { html = esc(String(mt.v).replace(/\d/g, function (d) { return LG === "en" ? d : fmt(+d); })); key = String(mt.v); }
    else { html = (mt.ap ? "≈ " : "") + esc(fmt(mt.v)) + (mt.u ? ' <span class="kbc-u">' + esc(mt.u) + "</span>" : ""); key = String(mt.v); }
    if (mt.note) html += '<span class="kbc-qn">' + esc(mt.note) + "</span>";
    if (mt.src) html += '<a class="kbc-src" href="' + esc(mt.src) + '" target="_blank" rel="noopener noreferrer">' + esc(T("منبع", "Source", "المصدر")) + "</a>";
    return { html: html, has: true, key: key };
  }
  function isNum(def) { return def.type === "num"; }
  function vals(def, recs) { return recs.map(function (r) { var m = r.m[def.id]; return m && typeof m.v === "number" ? m.v : null; }); }

  /* ---------- renderers ---------- */
  function nm(r) { return pick(r.name); }
  function head(recs) {
    return '<div class="kbc-heads" style="--n:' + recs.length + '">' + recs.map(function (r, i) { return '<div class="kbc-h"><span class="kbc-dot" style="background:' + COLORS[i] + '"></span><b>' + esc(nm(r)) + "</b>" + (r.sub ? "<small>" + esc(pick(r.sub)) + "</small>" : "") + (r.open ? '<button type="button" class="kbc-lnk" data-open="' + i + '">' + esc(T("شناسنامه", "Profile", "الملف")) + "</button>" : "") + "</div>"; }).join("") + "</div>";
  }
  function tableHTML(recs) {
    var defs = defsOf(), h = head(recs), cur = "", rows = 0;
    defs.forEach(function (d) {
      var cs = recs.map(function (r) { return cell(r.m[d.id], d); }); if (!cs.some(function (c) { return c.has; })) return;
      var present = cs.filter(function (c) { return c.has; }), same = present.length === recs.length && present.every(function (c) { return c.key === present[0].key; });
      if (S.diff && same) return;
      if (cur !== d.g) { cur = d.g; h += '<div class="kbc-g">' + esc(pick(G[d.g])) + "</div>"; }
      h += '<div class="kbc-row' + (same ? " kbc-same" : "") + '"><b>' + esc(pick(d.l)) + (d.unit && d.type === "num" && d.unit.length > 1 ? "" : "") + '</b><div class="kbc-vals" style="--n:' + recs.length + '">' + cs.map(function (c) { return "<span>" + c.html + "</span>"; }).join("") + "</div></div>"; rows++;
    });
    if (!rows) h += '<p class="kbc-note">' + esc(S.diff ? T("همهٔ مقدارهای موجود یکسان‌اند.", "All available values are identical.", "كل القيم المتاحة متطابقة.") : T("برای این موردها دادهٔ قابل مقایسه نداریم.", "No comparable data for these items.", "لا توجد بيانات قابلة للمقارنة.")) + "</p>";
    return '<label class="kbc-tg"><input type="checkbox" id="kbc-diff"' + (S.diff ? " checked" : "") + "><span class='kbc-sw'></span>" + esc(T("فقط تفاوت‌ها", "Differences only", "الفروق فقط")) + "</label>" + h;
  }
  function numDefs(recs) { return defsOf().filter(isNum).filter(function (d) { return vals(d, recs).some(function (v) { return v != null; }); }); }
  function radarSVG(recs, ds) {
    var n = ds.length, cx = 100, cy = 100, R = 66, pts = function (f) { return ds.map(function (d, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, r = R * f(d); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }); }, s = '<svg viewBox="0 0 200 200" class="kbc-radar" role="img" aria-label="' + esc(T("نمودار رادار", "Radar chart", "مخطط راداري")) + '"><g class="kbc-grid">';
    [1, .66, .33].forEach(function (k) { s += '<polygon points="' + pts(function () { return k; }).map(function (p) { return p.join(","); }).join(" ") + '"/>'; });
    pts(function () { return 1; }).forEach(function (p) { s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; }); s += "</g>";
    var mx = ds.map(function (d) { return Math.max.apply(null, vals(d, recs)); });
    recs.forEach(function (r, i) { var p = pts(function (d) { var k = ds.indexOf(d); return mx[k] ? (r.m[d.id].v / mx[k]) : 0; }); s += '<polygon points="' + p.map(function (q) { return q.map(function (z) { return z.toFixed(1); }).join(","); }).join(" ") + '" fill="' + COLORS[i] + '" fill-opacity=".16" stroke="' + COLORS[i] + '" stroke-width="2"/>'; });
    ds.forEach(function (d, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + (R + 16) * Math.cos(a), y = cy + (R + 14) * Math.sin(a); var t = pick(d.l).replace(/\s*\(.*\)/, ""); s += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (Math.abs(x - cx) < 8 ? "middle" : (x > cx ? "start" : "end")) + '" class="kbc-rl">' + esc(t) + "</text>"; });
    return s + "</svg>";
  }
  function chartsHTML(recs) {
    var nd = numDefs(recs), all = nd.filter(function (d) { return vals(d, recs).every(function (v) { return v != null && v >= 0; }); }), h = "";
    var need = S.kind === "company" ? 3 : 3;
    if (all.length >= need) { var ds = all.slice(0, 6); h += '<div class="kbc-card">' + radarSVG(recs, ds) + '<p class="kbc-note" style="text-align:center">' + esc(T("هر محور بر پایهٔ بیشترین مقدار میان همین موردها. فقط معیارهای مشترکِ موجود.", "Each axis is scaled to the largest value among these items. Common metrics only.", "كل محور مقيّس إلى أكبر قيمة بين هذه العناصر. المقاييس المشتركة فقط.")) + "</p></div>"; }
    else h += '<p class="kbc-note kbc-card">' + esc(T("برای نمودار رادار دست‌کم سه معیار عددی مشترک میان همهٔ موردها لازم است؛ فعلاً " + fmt(all.length) + " معیار داریم. نمودارهای میله‌ای هر معیار در ادامه است.", "A radar chart needs at least three numeric metrics shared by all items; we have " + all.length + ". Per-metric bars follow.", "يلزم ثلاثة مقاييس رقمية مشتركة على الأقل؛ لدينا " + all.length + ". الأعمدة لكل مقياس أدناه.")) + "</p>";
    nd.forEach(function (d) {
      var v = vals(d, recs), mx = Math.max.apply(null, v.filter(function (x) { return x != null; })); if (!(mx > 0)) return;
      h += '<div class="kbc-card"><div class="kbc-g" style="margin-top:0">' + esc(pick(d.l)) + (d.unit ? " (" + esc(d.unit) + ")" : "") + "</div>" + recs.map(function (r, i) { return '<div class="kbc-bl"><span><span class="kbc-dot" style="background:' + COLORS[i] + '"></span>' + esc(nm(r)) + "</span>" + (v[i] == null ? '<i class="kbc-na">' + esc(T("تأییدنشده", "Unverified", "غير مؤكد")) + "</i>" : '<div class="kbc-bar"><div style="width:' + Math.max(2, v[i] / mx * 100).toFixed(1) + "%;background:" + COLORS[i] + '"></div></div><em>' + esc(fmt(v[i])) + "</em>") + "</div>"; }).join("") + "</div>";
    });
    return h || '<p class="kbc-note">' + esc(T("معیار عددی مشترکی برای نمودار نداریم.", "No numeric metrics available for charts.", "لا توجد مقاييس رقمية.")) + "</p>";
  }
  function ratioTxt(r) { return r >= 10 ? fmt(Math.round(r)) : fmt(Math.round(r * 10) / 10); }
  function analysisBlocks(recs) {
    var out = { diff: [], same: [], unk: [], ctx: [] }, nd = numDefs(recs);
    var cand = [];
    nd.forEach(function (d) {
      var v = vals(d, recs), ix = v.map(function (x, i) { return x != null ? i : -1; }).filter(function (i) { return i >= 0; }); if (ix.length < 2) return;
      var hi = ix.reduce(function (a, b) { return v[b] > v[a] ? b : a; }), lo = ix.reduce(function (a, b) { return v[b] < v[a] ? b : a; });
      if (v[hi] === v[lo]) { if (ix.length === recs.length) out.same.push(T(pick(d.l) + " در همه یکسان است (" + fmt(v[hi]) + (d.unit ? " " + d.unit : "") + ").", pick(d.l) + " is the same for all (" + fmt(v[hi]) + (d.unit ? " " + d.unit : "") + ").", pick(d.l) + " متطابق (" + fmt(v[hi]) + ").")); return; }
      if (v[lo] <= 0 || d.id === "alt" || d.id === "lat" || d.id === "stages") return; cand.push({ d: d, hi: hi, lo: lo, r: v[hi] / v[lo], a: v[hi], b: v[lo] });
    });
    cand.sort(function (x, y) { return y.r - x.r; });
    cand.slice(0, 3).forEach(function (c) {
      var hn = nm(recs[c.hi]), ln = nm(recs[c.lo]), u = c.d.unit ? " " + c.d.unit : "", l = pick(c.d.l);
      if (c.r < 1.15) out.diff.push(T(l + " در " + hn + " کمی بیشتر از " + ln + " است (" + fmt(c.a) + " در برابر " + fmt(c.b) + u + ").", l + " is slightly higher for " + hn + " than " + ln + " (" + fmt(c.a) + " vs " + fmt(c.b) + u + ").", l + " أعلى قليلًا في " + hn + " منه في " + ln + " (" + fmt(c.a) + " مقابل " + fmt(c.b) + ")."));
      else out.diff.push(T(l + " در " + hn + " حدود " + ratioTxt(c.r) + " برابر " + ln + " است (" + fmt(c.a) + " در برابر " + fmt(c.b) + u + ").", l + " for " + hn + " is about " + ratioTxt(c.r) + "× that of " + ln + " (" + fmt(c.a) + " vs " + fmt(c.b) + u + ").", l + " في " + hn + " نحو " + ratioTxt(c.r) + " أضعاف " + ln + " (" + fmt(c.a) + " مقابل " + fmt(c.b) + ")."));
    });
    /* kind-specific context from real values */
    var by = function (id) { return recs.map(function (r) { return r.m[id] && typeof r.m[id].v === "number" ? r.m[id].v : null; }); };
    if (S.kind === "rocket") {
      var h = by("height"), dm = by("diameter"), l = by("leo"), mz = by("mass");
      recs.forEach(function (r, i) { if (h[i] && dm[i]) { var sl = h[i] / dm[i]; if (!r._sl) r._sl = sl; } });
      var sl = recs.map(function (r, i) { return h[i] && dm[i] ? h[i] / dm[i] : null; }), ok = sl.filter(function (x) { return x; }).length;
      if (ok >= 2) { var mi = sl.indexOf(Math.max.apply(null, sl.filter(function (x) { return x; }))), mn = sl.indexOf(Math.min.apply(null, sl.filter(function (x) { return x; }))); if (mi !== mn) out.ctx.push(T(nm(recs[mi]) + " باریک‌تر و کشیده‌تر است: نسبت ارتفاع به قطر آن حدود " + fmt(Math.round(sl[mi])) + " در برابر " + fmt(Math.round(sl[mn])) + " برای " + nm(recs[mn]) + " است.", nm(recs[mi]) + " is the more slender design: height-to-diameter ≈ " + Math.round(sl[mi]) + " vs " + Math.round(sl[mn]) + " for " + nm(recs[mn]) + ".", nm(recs[mi]) + " أكثر نحافة: نسبة الارتفاع إلى القطر ≈ " + Math.round(sl[mi]) + " مقابل " + Math.round(sl[mn]) + ".")); }
      var lr = recs.map(function (r) { return r.m.leoRatio ? r.m.leoRatio.v : null; }); if (lr.filter(function (x) { return x != null; }).length >= 2) { var a = lr.indexOf(Math.max.apply(null, lr.filter(function (x) { return x != null; }))); out.ctx.push(T("بازدهی حمل (ظرفیت LEO نسبت به جرم برخاست) در " + nm(recs[a]) + " بالاتر است: " + fmt(lr[a]) + "٪. این رقم به معنای برتری کلی نیست؛ موشک‌های بازمصرف و بدون بازیابی سازش‌های متفاوتی دارند.", "Payload efficiency (LEO capacity ÷ liftoff mass) is higher for " + nm(recs[a]) + ": " + lr[a] + "%. That is not an overall verdict; reusable and expendable designs trade differently.", "كفاءة الحمولة أعلى في " + nm(recs[a]) + ": " + lr[a] + "٪. هذا ليس حكمًا عامًا.")); }
    }
    if (S.kind === "site") {
      var la = by("lat"), rt = by("rate"), tt = by("total");
      if (la.filter(function (x) { return x != null; }).length >= 2) { var mi2 = la.indexOf(Math.min.apply(null, la.filter(function (x) { return x != null; }))); out.ctx.push(T(nm(recs[mi2]) + " به استوا نزدیک‌تر است (عرض " + fmt(la[mi2]) + "°)؛ هرچه عرض کمتر باشد، چرخش زمین سرعت اولیهٔ بیشتری برای پرتاب شرقی می‌دهد و برای مدار زمین‌ایستا مناسب‌تر است.", nm(recs[mi2]) + " is closest to the equator (latitude " + la[mi2] + "°): lower latitude gives eastbound launches more free speed from Earth's rotation and suits geostationary transfers.", nm(recs[mi2]) + " الأقرب إلى خط الاستواء (" + la[mi2] + "°): يمنح دوران الأرض سرعة أكبر للإطلاق شرقًا.")); }
      if (tt.filter(function (x) { return x; }).length >= 2 && rt.filter(function (x) { return x != null; }).length >= 2) out.ctx.push(T("حجم سابقه و نرخ موفقیت را با هم بخوانید: پایگاهی با پرتاب بسیار کم و نرخ بالا، یا با پرتاب بسیار زیاد و نرخ کمی پایین‌تر، لزوماً قابل‌اعتمادتر نیست.", "Read launch volume together with success rate: a site with few launches and a high rate is not automatically more reliable than a busy one with a slightly lower rate.", "اقرأ حجم الإطلاقات مع نسبة النجاح معًا."));
    }
    if (S.kind === "country") {
      var lc = by("launches"), sI = by("sites"); recs.forEach(function (r, i) { if (lc[i] && sI[i]) out.ctx.push(T("میانگین پرتاب ثبت‌شده برای هر پایگاه در " + nm(r) + " حدود " + fmt(Math.round(lc[i] / sI[i])) + " است.", "Average recorded launches per site in " + nm(r) + ": about " + Math.round(lc[i] / sI[i]) + ".", "متوسط الإطلاقات لكل موقع في " + nm(r) + ": نحو " + Math.round(lc[i] / sI[i]) + ".")); });
    }
    if (S.kind === "engine") { var th = by("thrust"); if (th.filter(function (x) { return x != null; }).length >= 2) out.ctx.push(T("تراست به‌تنهایی کارایی را نشان نمی‌دهد؛ برای مقایسهٔ واقعی ضربهٔ ویژه، جرم و چرخهٔ کاری هم لازم است که در همه‌ی موتورها تأییدشده نیست.", "Thrust alone does not show efficiency; a fair comparison also needs specific impulse, mass and cycle — not verified for every engine.", "الدفع وحده لا يدل على الكفاءة؛ المقارنة العادلة تحتاج الدفع النوعي والكتلة.")); }
    /* unknowns */
    defsOf().forEach(function (d) { var miss = recs.filter(function (r) { return !r.m[d.id]; }); if (miss.length && miss.length < recs.length && (isNum(d))) out.unk.push(T(pick(d.l) + ": برای " + miss.map(nm).join("، ") + " تأییدشده نداریم و در تحلیل مقایسه نشده است.", pick(d.l) + ": unverified for " + miss.map(nm).join(", ") + ", so it is left out of the analysis.", pick(d.l) + ": غير مؤكد لـ " + miss.map(nm).join("، ") + ".")); });
    out.unk = out.unk.slice(0, 6); return out;
  }
  function analysisHTML(recs) {
    var a = analysisBlocks(recs), sec = function (t, arrv) { return arrv.length ? '<h3>' + esc(t) + "</h3>" + arrv.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") : ""; };
    var h = sec(T("مهم‌ترین تفاوت‌ها", "Biggest differences", "أبرز الفروق"), a.diff) + sec(T("برداشت از ساختار داده", "What the data structure suggests", "قراءة من البيانات"), a.ctx) + sec(T("چه چیزی فرق ندارد", "What does not differ", "ما لا يختلف"), a.same) + sec(T("چه چیزی نمی‌دانیم", "What we do not know", "ما لا نعرفه"), a.unk);
    return '<div class="kbc-card kbc-an">' + (h || "<p>" + esc(T("برای تحلیل، دادهٔ عددی مشترک کافی نداریم.", "Not enough shared numeric data for an analysis.", "لا توجد بيانات رقمية مشتركة كافية.")) + "</p>") + '<p class="kbc-note">' + esc(T("این تحلیل فقط از مقدارهای ثبت‌شدهٔ جدول ساخته شده و برنده یا امتیاز اعلام نمی‌کند.", "This analysis is built only from the recorded values in the table and declares no winner or score.", "هذا التحليل مبني على القيم المسجلة فقط ولا يعلن فائزًا.")) + "</p></div>";
  }

  /* ---------- shell ---------- */
  function build() {
    root = D.createElement("div"); root.id = "kbc"; root.className = "kbc"; root.hidden = true; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "compare");
    root.innerHTML = '<div class="kbc-panel"><div class="kbc-top"><h2 id="kbc-title"></h2><button type="button" class="kbc-x" id="kbc-close" aria-label="close">✕</button></div><div class="kbc-body" id="kbc-body"></div></div>';
    D.body.appendChild(root);
    root.addEventListener("click", onClick); root.addEventListener("change", function (e) { if (e.target.id === "kbc-diff") { S.diff = e.target.checked; paint(); } });
    root.addEventListener("input", function (e) { if (e.target.id === "kbc-q") { S.q = e.target.value; list(); } });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && S.open) close(); });
  }
  function close() { root.hidden = true; S.open = false; D.documentElement.classList.remove("kbc-lock"); }
  function openUI() { LG = lang(); NF = null; if (!root) build(); root.hidden = false; S.open = true; D.documentElement.classList.add("kbc-lock"); paint(); recsFor(S.kind).then(function () { return S.kind === "country" ? null : loadCC(); }).then(paint); }
  function setKind(k) { S.kind = k; S.picks = []; S.q = ""; S.picker = false; recsFor(k).then(paint); paint(); }
  function toggleHash() { try { var u = new URL(location.href); if (S.picks.length) u.searchParams.set("cmp", S.kind + ":" + S.picks.map(encodeURIComponent).join(",")); else u.searchParams.delete("cmp"); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (e) {} }
  function addPick(id) { if (S.picks.indexOf(id) < 0 && S.picks.length < MAXN) S.picks.push(id); S.picker = S.picks.length < MINN; S.q = ""; toggleHash(); paint(); }
  function resolvePreset(p) { var recs = S.recs[S.kind] || [], ids = []; p.forEach(function (key) { var k = String(key).toLowerCase(), r = recs.filter(function (x) { return x.id.toLowerCase() === k || x.id.toLowerCase().split("|")[0] === k && S.kind === "company" || (x.name.en || "").toLowerCase().indexOf(k) === 0 || (x.name.en || "").toLowerCase() === k; })[0]; if (r && ids.indexOf(r.id) < 0) ids.push(r.id); }); return ids.length >= 2 ? ids : null; }
  function list() {
    var box = D.getElementById("kbc-list"); if (!box) return; var recs = S.recs[S.kind] || [], q = S.q.trim().toLowerCase();
    var f = recs.filter(function (r) { return S.picks.indexOf(r.id) < 0 && (!q || (r.name.en + " " + r.name.fa + " " + (r.name.ar || "") + " " + (r.sub ? r.sub.en + " " + r.sub.fa : "")).toLowerCase().indexOf(q) > -1); }).slice(0, 60);
    box.innerHTML = f.map(function (r) { return '<button type="button" class="kbc-opt" data-add="' + esc(r.id) + '"><b>' + esc(nm(r)) + "</b>" + (r.sub ? "<small>" + esc(pick(r.sub)) + "</small>" : "") + "</button>"; }).join("") || '<p class="kbc-note">' + esc(T("موردی پیدا نشد.", "Nothing found.", "لا نتائج.")) + "</p>";
  }
  function paint() {
    if (!root) return; var K = KINDS[S.kind], recs = sel(), b = D.getElementById("kbc-body"), loaded = !!S.recs[S.kind];
    D.getElementById("kbc-title").textContent = T("مقایسه", "Compare", "مقارنة"); root.dir = LG === "en" ? "ltr" : "rtl";
    var h = '<p class="kbc-sub">' + esc(T("دو تا چهار مورد از یک نوع را کنار هم بگذارید و تفاوت‌ها را ببینید. دادهٔ نبوده «تأییدنشده» است، نه صفر.", "Put two to four items of one type side by side and see how they differ. Missing data is shown as “unverified”, never as zero.", "ضع من عنصرين إلى أربعة من نوع واحد جنبًا إلى جنب. البيانات الناقصة تظهر «غير مؤكدة» لا صفرًا.")) + "</p>";
    h += '<div class="kbc-kinds">' + Object.keys(KINDS).map(function (k) { return '<button type="button" data-kind="' + k + '" class="' + (k === S.kind ? "on" : "") + '">' + esc(pick(KINDS[k].label)) + "</button>"; }).join("") + "</div>";
    h += '<div class="kbc-slots">' + recs.map(function (r, i) { return '<span class="kbc-chip" style="border-color:' + COLORS[i] + '">' + esc(nm(r)) + ' <button type="button" data-rm="' + esc(r.id) + '" aria-label="remove">✕</button></span>'; }).join("") + (S.picks.length < MAXN ? '<button type="button" class="kbc-add" data-pick="1">+ ' + esc(T("افزودن", "Add", "إضافة")) + "</button>" : "") + "</div>";
    if (!loaded) h += '<p class="kbc-note">' + esc(T("در حال بارگذاری داده‌ها…", "Loading data…", "جارٍ التحميل…")) + "</p>";
    else {
      if (S.picker || (!S.picks.length)) { h += '<div class="kbc-picker"><input id="kbc-q" type="search" placeholder="' + esc(pick(K.ph)) + '" value="' + esc(S.q) + '" autocomplete="off"><div id="kbc-list" class="kbc-list"></div></div>'; }
      if (!S.picks.length) {
        var ps = (PRESETS[S.kind] || []).map(resolvePreset).filter(Boolean);
        if (ps.length) h += '<div class="kbc-g">' + esc(T("مقایسه‌های آماده", "Ready-made head-to-heads", "مقارنات جاهزة")) + '</div><div class="kbc-presets">' + ps.map(function (p, i) { return '<button type="button" class="kbc-pre" data-preset="' + i + '">' + p.map(function (id) { return esc(nm(recById(S.kind, id))); }).join(" <em>" + esc(T("در برابر", "vs", "مقابل")) + "</em> ") + "</button>"; }).join("") + "</div>";
      } else if (recs.length < MINN) h += '<p class="kbc-note">' + esc(T("یک مورد دیگر هم انتخاب کنید.", "Pick at least one more item.", "اختر عنصرًا آخر.")) + "</p>";
      else {
        h += '<div class="kbc-tabs"><button type="button" data-tab="table" class="' + (S.tab === "table" ? "on" : "") + '">' + esc(T("جدول", "Table", "جدول")) + '</button><button type="button" data-tab="charts" class="' + (S.tab === "charts" ? "on" : "") + '">' + esc(T("نمودار", "Charts", "مخططات")) + '</button><button type="button" data-tab="an" class="' + (S.tab === "an" ? "on" : "") + '">' + esc(T("تحلیل", "Analysis", "تحليل")) + "</button></div>";
        h += '<div class="kbc-view kbc-v-table">' + tableHTML(recs) + '</div><div class="kbc-view kbc-v-charts">' + chartsHTML(recs) + '</div><div class="kbc-view kbc-v-an">' + analysisHTML(recs) + "</div>";
        h += '<div class="kbc-acts"><button type="button" data-act="share">' + esc(T("اشتراک لینک", "Share link", "مشاركة الرابط")) + '</button><button type="button" data-act="csv">CSV</button><button type="button" data-act="pdf">PDF</button></div><p class="kbc-toast" id="kbc-toast" aria-live="polite"></p>';
      }
    }
    var keepQ = D.getElementById("kbc-q") && D.activeElement === D.getElementById("kbc-q"); b.innerHTML = h; root.setAttribute("data-tab", S.tab); list(); if (keepQ) { var q = D.getElementById("kbc-q"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }
  function toast(t) { var e = D.getElementById("kbc-toast"); if (e) { e.textContent = t; setTimeout(function () { if (e) e.textContent = ""; }, 2500); } }
  function onClick(e) {
    var t = e.target.closest("button, a"); if (!t) { if (e.target === root) close(); return; }
    if (t.id === "kbc-close") return close();
    if (t.dataset.kind) return setKind(t.dataset.kind);
    if (t.dataset.rm) { S.picks = S.picks.filter(function (x) { return x !== t.dataset.rm; }); toggleHash(); return paint(); }
    if (t.dataset.pick) { S.picker = true; paint(); var q = D.getElementById("kbc-q"); if (q) q.focus(); return; }
    if (t.dataset.add) return addPick(t.dataset.add);
    if (t.dataset.preset != null) { var ps = (PRESETS[S.kind] || []).map(resolvePreset).filter(Boolean); S.picks = ps[+t.dataset.preset].slice(0, MAXN); toggleHash(); return paint(); }
    if (t.dataset.tab) { S.tab = t.dataset.tab; return paint(); }
    if (t.dataset.open != null) { var r = sel()[+t.dataset.open]; if (r && r.open && typeof W.openDetailById === "function") { close(); W.openDetailById(r.open[0], r.open[1]); } return; }
    if (t.dataset.act === "share") { var u = location.href; if (!/[?&]cmp=/.test(u)) toggleHash(), u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(T("لینک کپی شد.", "Link copied.", "تم نسخ الرابط.")); }, function () { toast(u); }); return; }
    if (t.dataset.act === "csv") return W.KEYBAN_COMPARE_EXPORT && W.KEYBAN_COMPARE_EXPORT.csv();
    if (t.dataset.act === "pdf") return W.KEYBAN_COMPARE_EXPORT && W.KEYBAN_COMPARE_EXPORT.pdf();
  }


  /* ---------- export: CSV + PDF (print-to-PDF of a branded report) ---------- */
  function plain(mt, d) { if (!mt) return T("تأییدنشده", "Unverified", "غير مؤكد"); if (mt.v === undefined && mt.s !== undefined) return pick(mt.s); return (mt.ap ? "≈ " : "") + (d.type === "year" ? String(mt.v) : String(mt.v)) + (mt.u ? " " + mt.u : ""); }
  function rowsData(recs) { var out = []; defsOf().forEach(function (d) { if (!recs.some(function (r) { return r.m[d.id]; })) return; out.push({ d: d, cells: recs.map(function (r) { return { t: plain(r.m[d.id], d), src: r.m[d.id] && r.m[d.id].src || "" }; }) }); }); return out; }
  function download(name, text, mime) { var b = new Blob(["\ufeff" + text], { type: mime }), a = D.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function csv() {
    var recs = sel(); if (recs.length < MINN) return; var q = function (x) { return '"' + String(x == null ? "" : x).replace(/"/g, '""') + '"'; }, L = [];
    L.push([T("گروه", "Group", "المجموعة"), T("معیار", "Metric", "المقياس")].concat(recs.reduce(function (a, r) { return a.concat([nm(r), nm(r) + " – " + T("منبع", "source", "المصدر")]); }, [])).map(q).join(","));
    rowsData(recs).forEach(function (r) { L.push([pick(G[r.d.g]), pick(r.d.l)].concat(r.cells.reduce(function (a, c) { return a.concat([c.t, c.src]); }, [])).map(q).join(",")); });
    L.push(""); L.push(q(T("کی‌بان | اسپاش — دادهٔ تأییدنشده صفر محسوب نمی‌شود.", "Keyban | Espash — unverified data is never counted as zero.", "كيبان | إسباش")));
    download("keyban-compare-" + S.kind + ".csv", L.join("\r\n"), "text/csv;charset=utf-8");
  }
  function pdf() {
    var recs = sel(); if (recs.length < MINN) return; var base = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, ""), rows = rowsData(recs), a = analysisBlocks(recs), dir = LG === "en" ? "ltr" : "rtl";
    var nd = numDefs(recs), all = nd.filter(function (d) { return vals(d, recs).every(function (v) { return v != null && v >= 0; }); });
    var date = new Date().toISOString().slice(0, 10), link = location.href;
    var css = "@font-face{font-family:Dana;src:url(" + base + "assets/fonts/Dana-Bold.woff2);font-weight:700}@font-face{font-family:Dana;src:url(" + base + "assets/fonts/Dana-Regular.woff2);font-weight:400}@page{size:A4;margin:14mm 12mm 16mm}*{box-sizing:border-box}body{margin:0;font-family:Dana,Tahoma,sans-serif;color:#0b1524;font-size:11.5px;line-height:1.9;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #2fd0c0;padding-bottom:8px;margin-bottom:14px}.hd b{font-size:19px}.hd small{color:#516987;display:block;font-size:10.5px}.hd img{height:34px}h1{font-size:17px;margin:0 0 4px}h2{font-size:13px;color:#0a8f84;margin:18px 0 6px;border-inline-start:4px solid #2fd0c0;padding-inline-start:8px;break-after:avoid}table{width:100%;border-collapse:collapse;table-layout:fixed}th,td{border:1px solid #cdd9e8;padding:5px 7px;text-align:start;vertical-align:top;overflow-wrap:anywhere}th{background:#eaf1f9}tr{break-inside:avoid}td.l{background:#f5f8fc;color:#33475f;width:24%}tr.g td{background:#0b1524;color:#2fd0c0;font-weight:700}.na{color:#8a9bb2}.sw{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px}.an p{margin:0 0 5px}.bar{display:grid;grid-template-columns:26% 1fr 14%;gap:8px;align-items:center;margin:3px 0;break-inside:avoid}.bar i{display:block;height:8px;border-radius:4px}.ft{margin-top:18px;border-top:1px solid #cdd9e8;padding-top:6px;color:#516987;font-size:10px}.cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;break-inside:avoid}svg{max-width:100%}.rl{font-size:8px;fill:#33475f}.gr{stroke:#c3d0e0;fill:none}";
    var h = '<!doctype html><html lang="' + LG + '" dir="' + dir + '"><head><meta charset="utf-8"><title>Keyban compare</title><style>' + css + "</style></head><body>";
    h += '<div class="hd"><div><b>' + esc(T("کی‌بان — گزارش مقایسه", "Keyban — Comparison report", "كيبان — تقرير المقارنة")) + "</b><small>" + esc(T("نقشهٔ جهانی صنعت فضایی | اسپاش", "Global space-industry map | Espash", "خريطة صناعة الفضاء | إسباش")) + " · " + date + '</small></div><img src="' + base + 'assets/brand/espash-full.png" alt="Espash"></div>';
    h += "<h1>" + esc(pick(KINDS[S.kind].label)) + ": " + recs.map(function (r, i) { return '<span class="sw" style="background:' + COLORS[i] + '"></span>' + esc(nm(r)); }).join(" / ") + "</h1>";
    h += "<table><tr><th>" + esc(T("معیار", "Metric", "المقياس")) + "</th>" + recs.map(function (r, i) { return "<th><span class='sw' style='background:" + COLORS[i] + "'></span>" + esc(nm(r)) + "</th>"; }).join("") + "</tr>";
    var cur = ""; rows.forEach(function (r) { if (cur !== r.d.g) { cur = r.d.g; h += '<tr class="g"><td colspan="' + (recs.length + 1) + '">' + esc(pick(G[r.d.g])) + "</td></tr>"; } h += '<tr><td class="l">' + esc(pick(r.d.l)) + "</td>" + r.cells.map(function (c) { var un = c.t === T("تأییدنشده", "Unverified", "غير مؤكد"); return "<td" + (un ? ' class="na"' : "") + ">" + esc(c.t) + (c.src ? "<br><small>" + esc(c.src.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]) + "</small>" : "") + "</td>"; }).join("") + "</tr>"; }); h += "</table>";
    if (all.length >= 3) h += "<h2>" + esc(T("نمودار رادار", "Radar chart", "المخطط الراداري")) + "</h2>" + radarSVG(recs, all.slice(0, 6)).replace('class="kbc-radar"', 'width="250" height="250"').replace(/class="kbc-grid"/, 'class="gr"').replace(/class="kbc-rl"/g, 'class="rl"').replace(/fill="none"/g, "");
    h += "<h2>" + esc(T("نمودار میله‌ای", "Bar charts", "الأعمدة")) + "</h2>";
    nd.slice(0, 8).forEach(function (d) { var v = vals(d, recs), mx = Math.max.apply(null, v.filter(function (x) { return x != null; })); if (!(mx > 0)) return; h += "<b>" + esc(pick(d.l)) + "</b>" + recs.map(function (r, i) { return '<div class="bar"><span>' + esc(nm(r)) + "</span>" + (v[i] == null ? '<span class="na">' + esc(T("تأییدنشده", "Unverified", "غير مؤكد")) + "</span><span></span>" : '<i style="width:' + Math.max(2, v[i] / mx * 100) + "%;background:" + COLORS[i] + '"></i><span>' + esc(fmt(v[i])) + "</span>") + "</div>"; }).join(""); });
    var sec = function (t, x) { return x.length ? "<h2>" + esc(t) + "</h2><div class='an'>" + x.map(function (y) { return "<p>" + esc(y) + "</p>"; }).join("") + "</div>" : ""; };
    h += sec(T("مهم‌ترین تفاوت‌ها", "Biggest differences", "أبرز الفروق"), a.diff) + sec(T("برداشت از ساختار داده", "What the data suggests", "قراءة من البيانات"), a.ctx) + sec(T("چه چیزی فرق ندارد", "What does not differ", "ما لا يختلف"), a.same) + sec(T("چه چیزی نمی‌دانیم", "What we do not know", "ما لا نعرفه"), a.unk);
    h += '<div class="ft">' + esc(T("این گزارش فقط از مقدارهای ثبت‌شده در کی‌بان ساخته شده؛ برنده یا امتیاز اعلام نمی‌کند و دادهٔ تأییدنشده صفر حساب نشده است. تحلیل‌ها محاسبه‌شده‌اند، نه نظر شخصی.", "Built only from values recorded in Keyban. No winner or score is declared; unverified data is never counted as zero.", "مبني على القيم المسجلة فقط، دون فائز أو درجات.")) + "<br>" + esc(link) + "</div></body></html>";
    W.KEYBAN_COMPARE_EXPORT.lastHtml = h;
    var f = D.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; D.body.appendChild(f);
    var doc = f.contentWindow.document; doc.open(); doc.write(h); doc.close();
    var go = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 60000); };
    (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(function () { setTimeout(go, 400); });
  }
  W.KEYBAN_COMPARE_EXPORT = { csv: csv, pdf: pdf, html: null };

  /* ---------- public + wiring ---------- */
  W.KEYBAN_COMPARE = { open: openUI, state: S, sel: sel, defs: defsOf, cell: cell, analysis: analysisBlocks, kinds: KINDS, colors: COLORS, T: T, nm: nm, pick: pick, fmt: fmt, esc: esc, radar: radarSVG, numDefs: numDefs, vals: vals, G: G, lang: function () { return LG; } };
  function init() {
    D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#rsc-open"); if (b) { e.preventDefault(); e.stopImmediatePropagation(); openUI(); } }, true);
    var m = /[?&]cmp=([a-z]+):([^&#]+)/.exec(location.search || "");
    if (m && KINDS[m[1]]) { S.kind = m[1]; S.picks = decodeURIComponent(m[2]).split(",").map(decodeURIComponent).slice(0, MAXN); recsFor(S.kind).then(function () { S.picks = S.picks.filter(function (id) { return recById(S.kind, id); }); openUI(); }); }
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();
