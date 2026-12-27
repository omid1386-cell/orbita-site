/* Keyban — شناسنامهٔ سازندگان ماهواره و قطعات (schema maker-profile-v1)
   داده: data/maker_profiles_v1.json — قالب بصری همان قالب شرکت‌های پرتاب (agp/lp) */
(function () {
  "use strict";
  var CACHE = null;
  var VER = "20261224-v66";
  function load() {
    if (!CACHE) CACHE = fetch("data/maker_profiles_v1.json?_t=" + VER, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return CACHE;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function html(pid, pr, meta, lang, all) {
    var isFa = lang === "fa";
    function T3(fa, en, ar) { return isFa ? fa : lang === "ar" ? ar : en; }
    function pick(o) { return o == null ? "" : (typeof o === "string" ? o : (o[lang] || o.en || o.fa || "")); }
    function fd(x) { x = String(x == null ? "" : x); return isFa ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(d); }) : x; }
    function tx(s) { return fd(esc(s)); }
    var unk = T3("منتشرنشده", "Not published", "غير منشور");
    var SM = {}; (pr.sources || []).forEach(function (s, i) { SM[s.id] = i + 1; });
    function cite(ids) {
      if (!ids || !ids.length) return "";
      return '<sup class="lp-cite">' + ids.map(function (i) { return SM[i] ? '<a href="#" onclick="KEYBAN_MP.goSrc(this,' + SM[i] + ');return false">' + fd(SM[i]) + "</a>" : ""; }).join("") + "</sup>";
    }
    function box(title, inner) { return inner ? '<section class="agp-sec"><h4>' + esc(title) + "</h4>" + inner + "</section>" : ""; }
    function head(title, sec) {
      var dt = (pr.section_dates || {})[sec] || pr.verified_on;
      return '<div class="lp-h"><b>' + esc(title) + "</b>" + (dt ? '<span class="lp-fresh">' + esc(T3("بررسی‌شده", "Verified", "تم التحقق")) + " · <bdi>" + esc(fd(dt)) + "</bdi></span>" : "") + "</div>";
    }
    function cell(a, b) { return '<div class="cell"><small>' + esc(a) + "</small><b>" + b + "</b></div>"; }
    function mm(k) { return (meta[k] || {}); }
    function lab(map, key) { var m = mm(map)[key]; return m ? pick(m) : key; }
    function stBadge(key) { var m = mm("statuses")[key]; return m ? '<span class="lp-st lp-st-' + esc(key) + '">' + esc(pick(m)) + "</span>" : ""; }
    function vstat(v) { var m = mm("validity")[v]; return m ? ' <small class="lp-cat">' + esc(pick(m)) + "</small>" : ""; }
    function entLink(id, name) {
      var inMap = (typeof DATA !== "undefined" && (DATA.companies || []).some(function (c) { return c.id === id; }));
      if (inMap || (all.profiles[id])) return '<a href="#" onclick="KEYBAN_MP.open(\'' + esc(id) + "');return false\">" + esc(name) + "</a>";
      return esc(name);
    }
    function canOpen(id) { return !!all.profiles[id] || (typeof DATA !== "undefined" && (DATA.companies || []).some(function (c) { return c.id === id; })); }
    function nameOf(id, fb) { var p = all.profiles[id]; return p ? pick(p.names) : (fb ? pick(fb) : id); }
    var id = pr.identity || {}, P = [], s;

    // ---- 0 Summary ----
    var badges = [lab("roles", pr.role), lab("maker_kinds", pr.maker_kind), lab("operator_status", pr.operator_status), pr.tier ? T3("سطح ", "Tier ", "المستوى ") + (pr.tier === "A" ? T3("الف", "A", "أ") : T3("ب", "B", "ب")) : "", pr.map_marker ? T3("روی نقشه", "On map", "على الخريطة") : T3("بدون نشانگر روی نقشه", "No map marker", "بلا علامة على الخريطة")].filter(Boolean);
    s = '<div class="agp-badges">' + badges.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</div>";
    s += head(T3("شناسنامه", "Identity", "الهوية"), "identity");
    s += '<div class="grid2">';
    s += cell(T3("سال تأسیس", "Founded", "سنة التأسيس"), id.founded ? tx(id.founded) : unk);
    s += cell(T3("مقر", "Headquarters", "المقر"), pick(id.hq) ? tx(pick(id.hq)) : unk);
    s += cell(T3("مالکیت", "Ownership", "الملكية"), pick(id.ownership) ? tx(pick(id.ownership)) : unk);
    if (id.employees) s += cell(T3("کارکنان", "Employees", "الموظفون"), "<bdi>" + (id.employees.approx ? "≈ " : "") + Number(id.employees.value).toLocaleString("en-US") + "</bdi>" + (id.employees.as_of ? " <small>(<bdi>" + esc(String(id.employees.as_of)) + "</bdi>)</small>" : ""));
    else s += cell(T3("کارکنان", "Employees", "الموظفون"), unk);
    if (id.website) s += cell(T3("وب‌سایت", "Website", "الموقع"), '<a href="' + esc(id.website) + '" target="_blank" rel="noopener noreferrer"><bdi>' + esc(id.website.replace(/^https?:\/\//, "").replace(/\/$/, "")) + "</bdi></a>");
    s += "</div>";
    s += '<p class="agp-intro">' + tx(pick(pr.intro)) + "</p>";
    if (pr.chain) {
      var L = mm("chain");
      s += box(T3("جایگاه در زنجیرهٔ ارزش", "Value-chain position", "الموقع في سلسلة القيمة"), '<div class="agp-badges">' + Object.keys(L).filter(function (k) { return pr.chain.indexOf(k) >= 0; }).map(function (k) { return "<span>" + esc(pick(L[k])) + "</span>"; }).join("") + "</div>");
    }
    var grp = pr.group || {};
    if (grp.parent) s += box(T3("زیرمجموعهٔ", "Part of", "تابعة لـ"), canOpen(grp.parent.id) ? '<div class="agp-links"><button type="button" onclick="KEYBAN_MP.open(\'' + esc(grp.parent.id) + "')\">↩ " + esc(nameOf(grp.parent.id, grp.parent.name)) + "</button></div>" : "<p><b>" + esc(pick(grp.parent.name)) + "</b></p>");
    if (grp.subs && grp.subs.some(function (x) { return x.id && canOpen(x.id); })) {
      s += box(T3("زیرمجموعه‌ها و واحدها", "Subsidiaries and units", "الشركات التابعة والوحدات"), '<div class="agp-links">' + grp.subs.filter(function (x) { return x.id && canOpen(x.id); }).map(function (x) { return '<button type="button" onclick="KEYBAN_MP.open(\'' + esc(x.id) + "')\">🏢 " + esc(nameOf(x.id, x.name)) + "</button>"; }).join("") + '</div><div class="agp-note">' + esc(T3("فقط مقر مادر روی نقشه می‌آید؛ زیرمجموعه‌ها شناسنامهٔ مستقل دارند.", "Only the parent's HQ is shown on the map; subsidiaries keep their own profiles.", "تظهر الشركة الأم فقط على الخريطة؛ وللشركات التابعة ملفاتها الخاصة.")) + "</div>");
    }
    if (pr.sites && pr.sites.length) s += box(T3("تأسیسات روی نقشه", "Facilities on the map", "المنشآت على الخريطة"), '<div class="agp-links">' + pr.sites.map(function (x) { return '<button type="button" onclick="openDetailById(\'' + esc(x.id) + "','site')\">📍 " + esc(pick(x.name)) + "</button>"; }).join("") + "</div>");
    P.push([T3("خلاصه", "Summary", "ملخص"), s]);

    // ---- 1 Products ----
    s = head(T3("محصولات و خانوادهٔ پلتفرم‌ها", "Products and platform families", "المنتجات وعائلات المنصات"), "products");
    (pr.products || []).forEach(function (p) {
      s += '<div class="lp-veh"><div class="lp-vh"><b><bdi>' + esc(pick(p.name)) + "</bdi></b>" + stBadge(p.status) + "</div>";
      if (p.kind) s += '<div class="lp-vs">' + tx(pick(p.kind)) + (p.first ? " · " + esc(T3("نخستین پرواز/عرضه: ", "First flight/release: ", "أول رحلة/إطلاق: ")) + "<bdi>" + esc(fd(p.first)) + "</bdi>" : "") + "</div>";
      s += "<p>" + tx(pick(p.desc)) + cite(p.src) + "</p>";
      if (p.specs && p.specs.length) s += '<details class="lp-det"><summary>' + esc(T3("جدول مشخصات فنی", "Technical specifications", "المواصفات الفنية")) + '</summary><table class="lp-spec"><tbody>' +
        p.specs.map(function (x) { return "<tr><th>" + esc(pick(x.k)) + "</th><td>" + (x.v == null ? '<i class="lp-na">' + esc(unk) + "</i>" : tx(pick(x.v)) + cite(x.src)) + "</td></tr>"; }).join("") + "</tbody></table></details>";
      s += "</div>";
    });
    if (!(pr.products || []).length) s += '<p class="lp-na">' + esc(unk) + "</p>";
    if (pr.technologies && pr.technologies.length) s += box(T3("فناوری‌های کلیدی", "Key technologies", "التقنيات الرئيسية"), pr.technologies.map(function (t) { return "<p><b>" + esc(pick(t.name)) + "</b> " + stBadge(t.own) + " — " + tx(pick(t.desc)) + cite(t.src) + "</p>"; }).join(""));
    P.push([T3("محصولات", "Products", "المنتجات"), s]);

    // ---- 2 Capacity ----
    var cp = pr.capacity || {};
    s = head(T3("ظرفیت، زیرساخت و گواهینامه", "Capacity, infrastructure and certificates", "القدرة والبنية التحتية والشهادات"), "capacity");
    if (cp.items && cp.items.length) s += '<div class="grid2">' + cp.items.map(function (x) { return cell(pick(x.k), (x.v == null ? '<i class="lp-na">' + esc(unk) + "</i>" : tx(pick(x.v))) + cite(x.src)); }).join("") + "</div>";
    if (cp.note) s += '<div class="agp-note">' + tx(pick(cp.note)) + "</div>";
    if (cp.certs && cp.certs.length) s += box(T3("گواهینامه‌ها", "Certificates", "الشهادات"), "<ul>" + cp.certs.map(function (c) { return "<li>" + tx(pick(c.name)) + (c.valid_until ? " · " + esc(T3("اعتبار تا ", "valid until ", "صالحة حتى ")) + "<bdi>" + esc(fd(c.valid_until)) + "</bdi>" : "") + vstat(c.validity) + cite(c.src) + "</li>"; }).join("") + "</ul>");
    else s += box(T3("گواهینامه‌ها", "Certificates", "الشهادات"), '<p class="lp-na">' + esc(T3("گواهینامهٔ مستند و تاریخ‌دار هنوز ثبت نشده است.", "No dated, documented certificate recorded yet.", "لم تُسجَّل بعد شهادة موثقة ومؤرخة.")) + "</p>");
    if (!(cp.items && cp.items.length)) s += '<p class="lp-na">' + esc(unk) + "</p>";
    P.push([T3("ظرفیت و گواهی", "Capacity", "القدرة"), s]);

    // ---- 3 Timeline ----
    s = head(T3("خط زمانی", "Timeline", "الخط الزمني"), "timeline");
    var tlh = (pr.timeline || []).slice().sort(function (a, b) { return (a.year * 100 + (a.month || 0)) - (b.year * 100 + (b.month || 0)); }).map(function (e) {
      var d = fd(e.year) + (e.month ? "/" + fd(e.month) : "");
      return '<div class="agp-tl"><b><bdi>' + esc(d) + "</bdi></b> " + (e.first ? '<span class="lp-first">★</span> ' : "") + "<b>" + esc(pick(e.title)) + "</b>" + (function () { var dd = String(pick(e.desc) || "").trim(); return dd && dd !== "—" && dd !== "-" ? " — " + tx(dd) : ""; })() + cite(e.src) + "</div>";
    }).join("");
    s += tlh || '<p class="lp-na">' + esc(unk) + "</p>";
    P.push([T3("تاریخچه", "History", "التاريخ"), s]);

    // ---- 4 Group & relations ----
    s = head(T3("گروه، مالکیت و روابط", "Group, ownership and relations", "المجموعة والملكية والعلاقات"), "group");
    var own = "";
    if (grp.parent) own += '<div class="grid2">' + cell(T3("مادر اصلی", "Parent", "الشركة الأم"), entLink(grp.parent.id, nameOf(grp.parent.id, grp.parent.name))) +
      cell(T3("نوع رابطه", "Relation", "نوع العلاقة"), esc(lab("relations", grp.parent.type)) + (grp.parent.pct != null ? " · " + tx(grp.parent.pct) + "٪" : "")) +
      (grp.parent.since ? cell(T3("از", "Since", "منذ"), "<bdi>" + esc(fd(grp.parent.since)) + "</bdi>") : "") + "</div>" + cite(grp.parent.src);
    (grp.owners || []).forEach(function (o) { own += '<div class="lp-rel"><b>' + esc(pick(o.name)) + "</b> <small class=\"lp-cat\">" + esc(lab("relations", o.type)) + (o.pct != null ? " · " + tx(o.pct) + "٪" : "") + "</small>" + (o.note ? "<div><small>" + tx(pick(o.note)) + "</small></div>" : "") + cite(o.src) + "</div>"; });
    if (!own) own = '<p>' + esc(pick(id.ownership) || unk) + "</p>";
    s += box(T3("مالکیت", "Ownership", "الملكية"), own + '<div class="agp-note">' + esc(T3("هر رابطه نوع، درصد، تاریخ و منبع دارد.", "Each relation carries a type, share, date and source.", "لكل علاقة نوع ونسبة وتاريخ ومصدر.")) + "</div>");
    if (grp.subs && grp.subs.length) s += box(T3("زیرمجموعه‌ها", "Subsidiaries", "الشركات التابعة"), grp.subs.map(function (x) { return '<div class="lp-rel"><b>' + entLink(x.id, nameOf(x.id, x.name)) + '</b> <small class="lp-cat">' + esc(lab("relations", x.type)) + (x.pct != null ? " · " + tx(x.pct) + "٪" : "") + "</small>" + (x.note ? "<div><small>" + tx(pick(x.note)) + "</small></div>" : "") + cite(x.src) + "</div>"; }).join(""));
    var rr = pr.relations || {};
    ["employers", "customers", "partners"].forEach(function (k) {
      var ttl = { employers: T3("کارفرما", "Employer / contracting body", "الجهة المتعاقدة"), customers: T3("مشتری", "Customers", "العملاء"), partners: T3("شریک صنعتی", "Industrial partners", "الشركاء الصناعيون") }[k];
      var arr = rr[k] || [];
      s += box(ttl, arr.length ? arr.map(function (x) { return '<div class="lp-rel"><b>' + (x.id ? entLink(x.id, pick(x.name)) : esc(pick(x.name))) + "</b>" + (x.note ? "<div><small>" + tx(pick(x.note)) + "</small></div>" : "") + cite(x.src) + "</div>"; }).join("") : '<p class="lp-na">' + esc(T3("ثبت نشده", "Not recorded", "غير مسجّل")) + "</p>");
    });
    s += '<div class="agp-note">' + esc(T3("حضور دو شرکت در یک مأموریت به‌تنهایی رابطهٔ تجاری ثبت نمی‌شود.", "Co-presence in a mission alone is not recorded as a commercial relation.", "مجرد الوجود في بعثة واحدة لا يُسجَّل علاقة تجارية.")) + "</div>";
    P.push([T3("گروه و روابط", "Group", "المجموعة"), s]);

    // ---- 5 Projects & future ----
    s = head(T3("پروژه‌های کلیدی", "Key projects", "المشاريع الرئيسية"), "projects");
    s += (pr.projects || []).map(function (p) {
      return '<div class="lp-veh"><div class="lp-vh"><b>' + esc(pick(p.name)) + "</b>" + stBadge(p.status) + "</div>" +
        '<div class="lp-vs">' + [p.employer ? esc(T3("کارفرما: ", "Employer: ", "الجهة المتعاقدة: ")) + esc(pick(p.employer)) : "", p.years ? "<bdi>" + esc(fd(p.years)) + "</bdi>" : "", p.role ? esc(T3("نقش: ", "Role: ", "الدور: ")) + esc(pick(p.role)) : ""].filter(Boolean).join(" · ") + "</div><p>" + tx(pick(p.desc)) + cite(p.src) + "</p></div>";
    }).join("") || '<p class="lp-na">' + esc(unk) + "</p>";
    if (pr.future && pr.future.length) s += box(T3("چشم‌انداز آینده (جدا از عملکرد فعلی)", "Outlook (separate from current performance)", "التوقعات (منفصلة عن الأداء الحالي)"), pr.future.map(function (f) { return "<p><b>" + esc(pick(f.title)) + "</b> " + stBadge(f.status) + " — " + tx(pick(f.desc)) + cite(f.src) + "</p>"; }).join(""));
    P.push([T3("پروژه‌ها", "Projects", "المشاريع"), s]);

    // ---- 6 FAQ & sources ----
    s = "";
    if (pr.faq && pr.faq.length) s += box(T3("پرسش‌های پرتکرار", "FAQ", "أسئلة شائعة"), pr.faq.map(function (q) { return "<details><summary>" + esc(pick(q.q)) + "</summary><p>" + tx(pick(q.a)) + cite(q.src) + "</p></details>"; }).join(""));
    s += box(T3("منابع", "Sources", "المصادر"), '<ol class="agp-src lp-src">' + (pr.sources || []).map(function (x) {
      var lv = mm("source_levels")[x.level];
      return '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.title) + "</a>" + (lv ? " <em>" + esc(pick(lv)) + "</em>" : "") + (x.accessed ? " <small>" + esc(fd(x.accessed)) + "</small>" : "") + "</li>";
    }).join("") + "</ol>");
    if (pr.conflicts && pr.conflicts.length) s += box(T3("اختلاف منابع", "Source conflicts", "تضارب المصادر"), "<ul>" + pr.conflicts.map(function (c) { return "<li>" + tx(pick(c)) + "</li>"; }).join("") + "</ul>");
    s += '<div class="agp-note">' + esc(T3("آخرین بررسی: ", "Last verified: ", "آخر تحقق: ")) + "<bdi>" + esc(fd(pr.verified_on || "")) + "</bdi></div>";
    P.push([T3("پرسش و منابع", "FAQ & sources", "أسئلة ومصادر"), s]);

    var h = '<div class="agp lp mp" data-mpid="' + esc(pid) + '"><div class="agp-tabs" role="tablist">' +
      P.map(function (x, i) { return '<button type="button" role="tab" class="agp-tab' + (i ? "" : " on") + '" aria-selected="' + (i ? "false" : "true") + '" onclick="agpTab(this,' + i + ')">' + esc(x[0]) + "</button>"; }).join("") + "</div>";
    h += P.map(function (x, i) { return '<div class="agp-panel' + (i ? "" : " on") + '" role="tabpanel">' + x[1] + "</div>"; }).join("");
    return h + "</div>";
  }

  function mount(id, lang, tries) {
    load().then(function (data) {
      if (!data || !data.profiles || !data.profiles[id]) return;
      var slot = document.querySelector('[data-mprofile="' + id + '"]');
      if (!slot) { if ((tries || 0) < 20) setTimeout(function () { mount(id, lang, (tries || 0) + 1); }, 60); return; }
      var par = slot.parentNode;
      Array.prototype.forEach.call(par.querySelectorAll(".d-desc"), function (n) { n.style.display = "none"; });
      var ov = par.querySelector("#compTabOverview");
      if (ov) {
        Array.prototype.forEach.call(ov.children, function (n) { if (n !== slot) n.style.display = "none"; });
        ov.appendChild(slot); ov.style.display = "block"; ov.classList.add("active");
      }
      Array.prototype.forEach.call(par.querySelectorAll(".site-tabs .site-tab-btn"), function (b) {
        var oc = b.getAttribute("onclick") || "";
        if (/'(vehicles|timeline|products|projects|achievements|customers)'/.test(oc)) b.style.display = "none";
        else if (/'overview'/.test(oc)) b.textContent = lang === "fa" ? "شناسنامه و نقش محوری" : lang === "ar" ? "الملف التعريفي والدور الرئيس" : "Overview & Core Role";
      });
      var kk = par.querySelector(".d-kicker");
      var pr = data.profiles[id], meta = data.meta || {};
      if (kk) { var rk = meta.roles && meta.roles[pr.role]; kk.textContent = (lang === "fa" ? "ماهواره‌سازان و قطعات" : lang === "ar" ? "صانعو الأقمار والمكوّنات" : "Satellite makers & components") + (rk ? " · " + (rk[lang] || rk.en) : ""); }
      slot.innerHTML = html(id, pr, meta, lang, data);
    });
  }

  function synth(id, pr, lang) {
    return { id: id, cat: "satmaker", fa: pr.names.fa, en: pr.names.en, ar: pr.names.ar || pr.names.en,
      country: (pr.identity && pr.identity.country_en) || "", country_fa: (pr.identity && pr.identity.country_fa) || "", country_ar: (pr.identity && pr.identity.country_ar) || "",
      fa_d: "", en_d: "", ar_d: "", __mp_sub: true };
  }
  function open(id) {
    load().then(function (data) {
      if (!data || !data.profiles[id]) return;
      var inMap = typeof DATA !== "undefined" && (DATA.companies || []).some(function (c) { return c.id === id; });
      if (inMap && typeof window.openDetailById === "function") { window.openDetailById(id, "company"); return; }
      if (typeof window.KEYBAN_OPEN_DETAIL === "function") {
        var lang = localStorage.getItem("orbita_lang") || "fa";
        window.KEYBAN_OPEN_DETAIL({ kind: "satmaker", cat: "satmaker", o: synth(id, data.profiles[id], lang) });
      }
    });
  }
  function goSrc(a, n) {
    var root = a.closest(".agp"); if (!root) return;
    var tabs = root.querySelectorAll(".agp-tab"); if (tabs.length && window.agpTab) window.agpTab(tabs[tabs.length - 1], tabs.length - 1);
    var li = root.querySelectorAll(".lp-src li")[n - 1]; if (li) { li.scrollIntoView({ block: "center" }); li.classList.add("lp-hl"); setTimeout(function () { li.classList.remove("lp-hl"); }, 1800); }
  }
  window.KEYBAN_MP = { mount: mount, open: open, goSrc: goSrc, load: load, html: html };

  // Safety net: attach the profile slot after any render path (satmaker / components / async re-renders).
  var MPX = { enpulsion: 1, exotrail: 1, paleblue: 1, thrustme: 1, busek: 1, sitael: 1 };
  window.KEYBAN_MP_EXTRA = MPX;
  function watch() {
    var body = document.getElementById("detailBody");
    if (!body || body.__mpWatch) return;
    body.__mpWatch = true;
    var busy = false;
    new MutationObserver(function () {
      if (busy) return;
      busy = true;
      Promise.resolve().then(function () {
        busy = false;
        var p = window.__KEYBAN_LAST_DETAIL, o = p && (p.o || p);
        if (!o || !o.id || body.querySelector("[data-mprofile]")) return;
        if (!(o.__mp_sub || o.cat === "satmaker" || o.cat === "components" || (p && (p.cat === "satmaker" || p.cat === "components")) || MPX[o.id])) return;
        if (!body.firstChild) return;
        var d = document.createElement("div");
        d.setAttribute("data-mprofile", o.id);
        body.appendChild(d);
        KEYBAN_MP.mount(o.id, localStorage.orbita_lang || "fa", 0);
      });
    }).observe(body, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
