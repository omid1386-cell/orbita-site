/* Keyban V73 — "Complementary data" block appended to company / infrastructure profiles.
 * Data: data/profile_extra_v73.json (research sheets normalized by tools/build_profile_extra_normalize.py).
 * Empty values are shown as «تأییدنشده» (never zero). Long texts are Persian; labels and structured values follow the UI language. */
(function () {
  "use strict";
  var D = document, W = window, DATA = null, LOADING = null;
  function lang() { var l = ""; try { l = localStorage.getItem("orbita_lang") || ""; } catch (e) {} l = l || D.documentElement.lang || "fa"; return /^ar/.test(l) ? "ar" : (/^en/.test(l) ? "en" : "fa"); }
  function T(fa, en, ar) { var L = lang(); return L === "fa" ? fa : (L === "ar" ? (ar || en) : en); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nf(n) { try { return new Intl.NumberFormat(lang() === "fa" ? "fa-IR" : (lang() === "ar" ? "ar-EG" : "en")).format(n); } catch (e) { return n; } }
  function bd(s) {
    s = String(s == null ? "" : s);
    if (lang() === "en") return esc(s);
    var re = /[A-Za-z0-9][A-Za-z0-9.&+\-\/']*(?:[ ]+[A-Za-z0-9][A-Za-z0-9.&+\-\/']*)*/g, out = "", i = 0, m;
    while ((m = re.exec(s))) { out += esc(s.slice(i, m.index)) + '<bdi dir="ltr">' + esc(m[0]) + "</bdi>"; i = m.index + m[0].length; }
    return out + esc(s.slice(i));
  }
  var UNK = function () { return '<span class="kpx-unk">' + esc(T("تأییدنشده", "Unverified", "غير موثّق")) + "</span>"; };
  var COMMON = ["org_type", "head", "status", "parent_or_owner", "employees", "funding"];
  var CAT = { ground_station: ["operator", "antennas_bands", "networks_served"], mission_control: ["operator", "spacecraft_operated"], satmaker: ["satellites_built", "flagship_product"], components: ["component_class", "flagship_product"], ground_services: ["services_offered"], inspace_services: [], launch: [], university_space: [], test_facility: [], payloads: [] };
  var TAIL = ["products", "missions_customers", "partners", "history"];
  var LABEL = {
    org_type: ["نوع سازمان", "Organisation type", "نوع الجهة"], head: ["مدیر / مؤسس", "Leader / founder", "المدير / المؤسس"], status: ["وضعیت", "Status", "الحالة"], parent_or_owner: ["مالک / شرکت مادر", "Owner / parent", "المالك / الشركة الأم"],
    employees: ["کارکنان", "Employees", "الموظفون"], funding: ["سرمایه و بودجه", "Funding", "التمويل"], operator: ["اپراتور", "Operator", "المشغّل"],
    antennas_bands: ["آنتن‌ها و باندها", "Antennas & bands", "الهوائيات والنطاقات"], networks_served: ["شبکه‌های خدمت‌رسان", "Networks served", "الشبكات"], spacecraft_operated: ["فضاپیماهای تحت عملیات", "Spacecraft operated", "المركبات المُشغَّلة"],
    satellites_built: ["ماهواره‌های ساخته‌شده", "Satellites built", "الأقمار المصنّعة"], flagship_product: ["محصول شاخص", "Flagship product", "المنتج الرئيس"], component_class: ["رده‌ی قطعه", "Component class", "فئة المكوّن"],
    services_offered: ["خدمات", "Services", "الخدمات"], products: ["محصولات و برنامه‌ها", "Products & programmes", "المنتجات والبرامج"], missions_customers: ["مأموریت‌ها و مشتریان", "Missions & customers", "المهام والعملاء"],
    partners: ["شرکا", "Partners", "الشركاء"], history: ["تاریخچه", "History", "التاريخ"]
  };
  var LISTY = { products: 1, missions_customers: 1, partners: 1, antennas_bands: 1, networks_served: 1, spacecraft_operated: 1, satellites_built: 1, services_offered: 1, history: 1 };
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return LOADING || (LOADING = fetch("data/profile_extra_v73.json").then(function (r) { return r.json(); }).then(function (d) { DATA = d.records || {}; return DATA; }).catch(function () { DATA = {}; return DATA; }));
  }
  function val(k, v) {
    if (v == null || v === "") return UNK();
    if (k === "employees") {
      var txt = v.text || ""; var fa = /[\u0600-\u06FF]/.test(txt);
      if (lang() === "fa" || !v.year) return bd(txt);
      return bd((v.max ? nf(v.count) + "–" + nf(v.max) : "≈ " + nf(v.count)) + " (" + v.year + ")");
    }
    var s = String(v);
    if (LISTY[k]) {
      var parts = s.split(/\s*[؛;]\s*/).filter(Boolean);
      if (parts.length > 1) return '<ul class="kpx-ul">' + parts.map(function (p) { return "<li>" + bd(p) + "</li>"; }).join("") + "</ul>";
    }
    return bd(s);
  }
  function srcLinks(arr) {
    if (!arr || !arr.length) return "";
    return '<div class="kpx-src">' + esc(T("منابع: ", "Sources: ", "المصادر: ")) + arr.slice(0, 3).map(function (u) { var h = u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]; return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(h) + "</a>"; }).join(" · ") + "</div>";
  }
  function build(id, cat, rec) {
    var keys = COMMON.concat(CAT[cat] || [], TAIL), f = rec.f, rows = "";
    keys.forEach(function (k) {
      var wide = !!LISTY[k] || k === "funding" || k === "parent_or_owner";
      rows += '<div class="kpx-r' + (wide ? " w" : "") + '"><b>' + esc(LABEL[k][lang() === "fa" ? 0 : (lang() === "ar" ? 2 : 1)]) + "</b><div>" + val(k, f[k]) + "</div></div>";
    });
    var fo = f.founded && f.founded.note && f.founded.note.length > 6 ? '<div class="kpx-n">' + esc(T("سال تأسیس: ", "Founded: ", "سنة التأسيس: ") + f.founded.note) + "</div>" : "";
    var lowNote = (rec.low && rec.low.length) ? '<div class="kpx-n">' + esc(T("برخی مقادیر اطمینان کمتری دارند و در حال بازبینی‌اند.", "Some values have lower confidence and are being re-checked.", "بعض القيم أقل موثوقية وتجري مراجعتها.")) + "</div>" : "";
    return '<section class="kpx" data-kpx="' + esc(id) + '"><h4>' + esc(T("اطلاعات تکمیلی", "Complementary data", "بيانات تكميلية")) + "</h4>" + fo + '<div class="kpx-g">' + rows + "</div>" + lowNote + srcLinks(rec.src) +
      (lang() !== "fa" ? '<div class="kpx-n">' + esc(T("", "Long text fields are currently in Persian.", "الحقول النصية الطويلة متوفرة بالفارسية حاليًا.")) + "</div>" : "") + "</section>";
  }
  function mount(body) {
    var p = W.__KEYBAN_LAST_DETAIL, o = p && (p.o || p); if (!o || !o.id || !body.firstChild) return;
    var cur = body.querySelector("[data-kpx]");
    if (cur && cur.getAttribute("data-kpx") === o.id && cur.__lg === lang()) return;
    load().then(function (db) {
      var rec = db[o.id]; if (cur) cur.remove(); if (!rec) return;
      var cat = o.cat || (p && p.cat) || "";
      var h = D.createElement("div"); h.innerHTML = build(o.id, cat, rec); var el = h.firstChild; el.__lg = lang(); body.appendChild(el);
    });
  }
  function watch() {
    var body = D.getElementById("detailBody"); if (!body || body.__kpxWatch) return; body.__kpxWatch = true; var busy = false;
    new MutationObserver(function () { if (busy) return; busy = true; Promise.resolve().then(function () { busy = false; mount(body); }); }).observe(body, { childList: true });
    D.documentElement.addEventListener && new MutationObserver(function () { mount(body); }).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  W.KEYBAN_PROFILE_EXTRA = { build: build, load: load };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", watch); else watch();
})();
