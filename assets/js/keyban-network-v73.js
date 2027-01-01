/* KEYBAN v73 — Network: visual value-chain browser + focus graph with evidence tiers.
   Sits inside #raspehrRelationsDialog. Legacy views stay reachable via the "previous view" switch. */
(function (W) {
  "use strict";
  var D = W.document, dlg = D.getElementById("raspehrRelationsDialog");
  if (!dlg) return;
  var shell = dlg.querySelector(".rsrel-shell");
  if (!shell) return;
  var DATA = null, byId = {}, adj = {}, root = null, st = { view: "home", cat: "", q: "", focus: "", sel: null, type: "", page: 1, hist: [], all: false };
  var CATS = [
    ["agency", ["agency", "military"], "#a78bfa", "سازمان‌های فضایی", "Space agencies", "الوكالات الفضائية"],
    ["propulsion", ["propulsion"], "#ff8a3d", "پیشرانش", "Propulsion", "الدفع"],
    ["components", ["components", "payloads"], "#22d3ee", "قطعات و زیرسامانه", "Components", "المكونات"],
    ["satmaker", ["satmaker"], "#4ade80", "سازندگان ماهواره", "Satellite makers", "مصنّعو الأقمار"],
    ["launch", ["launch"], "#ffc83d", "پرتاب", "Launch", "الإطلاق"],
    ["ground", ["ground_station", "ground_services"], "#f472b6", "زمینی", "Ground", "الأرضي"],
    ["mission_control", ["mission_control"], "#38bdf8", "کنترل مأموریت", "Mission control", "التحكم بالمهمة"],
    ["other", ["inspace_services", "university_space", "test_facility", "owner"], "#c084fc", "خدمات در فضا و سایر", "In-space & other", "خدمات الفضاء وأخرى"]
  ];
  var CAT_OF = {}; CATS.forEach(function (c) { c[1].forEach(function (k) { CAT_OF[k] = c[0]; }); });
  var COL = {}; CATS.forEach(function (c) { COL[c[0]] = c[2]; });
  var TYPES = {
    launch: ["پرتاب", "Launch services", "الإطلاق"], supply: ["تأمین و خرید", "Supply & purchase", "التوريد والشراء"],
    partner: ["شراکت و همکاری", "Partnership", "شراكة"], owner: ["مالکیت", "Ownership", "ملكية"]
  };
  var S = {
    title: ["چه کسی با چه کسی <em>کار می‌کند؟</em>", "Who works <em>with whom?</em>", "من يعمل <em>مع من؟</em>"],
    lead: ["هر کارت یک شرکت یا سازمان است و هر خط یک رابطه: پرتاب، تأمین، شراکت یا مالکیت. روی یک کارت بزنید تا شبکهٔ خودش باز شود.", "Every card is a company or agency and every line is a relationship: launch, supply, partnership or ownership. Tap a card to open its network.", "كل بطاقة شركة أو جهة وكل خط علاقة: إطلاق أو توريد أو شراكة أو ملكية. اضغط على بطاقة لفتح شبكتها."],
    s1: ["یک شرکت را انتخاب کنید", "Pick a company", "اختر شركة"], s2: ["همکاران مستقیمش را ببینید", "See its direct partners", "شاهد شركاءها المباشرين"], s3: ["اعتبار هر خط را بخوانید", "Read how solid each line is", "اقرأ موثوقية كل خط"],
    search: ["جستجوی شرکت یا سازمان…", "Search a company or agency…", "ابحث عن شركة أو جهة…"], all: ["همه", "All", "الكل"],
    verified: ["تأییدشده", "Verified", "مؤكّد"], cand: ["نامزد", "Candidate", "مرشّح"],
    legV: ["خط پر = تأییدشده با منبع رسمی یا داده باز", "Solid = verified (official source or open data)", "خط كامل = مؤكّد"], legC: ["خط‌چین = نامزد، منبع ثالث، هنوز تأییدنشده", "Dashed = candidate (third-party, not yet verified)", "خط متقطع = مرشّح غير مؤكد"],
    cos: ["شرکت و سازمان", "entities", "جهة"], vrel: ["رابطهٔ تأییدشده", "verified links", "علاقة مؤكدة"], crel: ["رابطهٔ نامزد", "candidate links", "علاقة مرشحة"],
    more: ["نمایش بیشتر", "Show more", "عرض المزيد"], of: ["از", "of", "من"], back: ["بازگشت", "Back", "رجوع"], home: ["همهٔ شرکت‌ها", "All companies", "كل الشركات"],
    legacy: ["نمای قبلی", "Previous view", "العرض السابق"], profile: ["شناسنامه", "Profile", "الملف"], explore: ["کاوش این شرکت", "Explore this company", "استكشف هذه الشركة"],
    partners: ["همکار مستقیم", "direct partners", "شريك مباشر"], none: ["برای این شرکت هنوز رابطه‌ای ثبت نشده است.", "No relationships recorded yet for this entity.", "لا توجد علاقات مسجلة بعد."],
    type: ["نوع", "Type", "النوع"], source: ["منبع", "Source", "المصدر"], status: ["وضعیت", "Status", "الحالة"], checked: ["بررسی", "Checked", "تاريخ التحقق"],
    waitV: ["در انتظار تأیید منبع رسمی", "Awaiting official-source confirmation", "بانتظار تأكيد مصدر رسمي"], okV: ["تأییدشده با منبع", "Verified with a source", "مؤكّد بمصدر"],
    note3: ["این خط تا وقتی منبع رسمی شرکت یا داده باز (مثل Wikidata) آن را تأیید نکند «تأییدشده» حساب نمی‌شود. جهت رابطه در این منبع قطعی نیست.", "This line is not counted as verified until an official company source or open data (e.g. Wikidata) confirms it. Direction is not asserted by this source.", "لا يُعدّ الخط مؤكداً حتى يؤكده مصدر رسمي أو بيانات مفتوحة. اتجاه العلاقة غير محدد."],
    credit: ["دادهٔ نامزد: Astro Stack (CC BY 4.0)", "Candidate data: Astro Stack (CC BY 4.0)", "بيانات مرشحة: Astro Stack (CC BY 4.0)"],
    srcOpen: ["بازکردن منبع", "Open source", "فتح المصدر"], missions: ["مأموریت‌های ثبت‌شده در بانک مأموریت‌ها (تأییدنشده)", "Missions listed in the mission bank (unconfirmed)", "مهمات في بنك المهمات (غير مؤكدة)"],
    orig: ["شرح منبع (به زبان اصلی)", "Source note (original language)", "شرح المصدر (اللغة الأصلية)"], pct: ["سهم مالکیت", "Ownership share", "نسبة الملكية"],
    loading: ["در حال بارگذاری شبکه…", "Loading network…", "جارٍ تحميل الشبكة…"], err: ["بارگذاری شبکه ممکن نشد.", "Could not load the network.", "تعذر تحميل الشبكة."],
    noRes: ["نتیجه‌ای پیدا نشد.", "No results.", "لا نتائج."], showAll: ["نمایش همهٔ همکاران", "Show all partners", "عرض كل الشركاء"], fewer: ["نمایش کمتر", "Show fewer", "عرض أقل"]
  };
  function lang() { var l = (D.documentElement.lang || "fa").toLowerCase(); return l.indexOf("ar") === 0 ? 2 : l.indexOf("en") === 0 ? 1 : 0; }
  function T(k) { return S[k][lang()]; }
  function nm(n) { return n ? (lang() === 2 ? n.ar : lang() === 1 ? n.en : n.fa) || n.en : ""; }
  function catOf(n) { return CAT_OF[n.c] || "other"; }
  function catName(k) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === k) return CATS[i][3 + lang()]; return k; }
  function nf(x) { try { return Number(x).toLocaleString(lang() === 1 ? "en-US" : lang() === 2 ? "ar" : "fa-IR"); } catch (e) { return String(x); } }
  function h(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function svg(tag, a, text) { var e = D.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in a) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; return e; }
  function short(s, n) { s = String(s || "").replace(/\s*[\(（].*$/, ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function phone() { return W.innerWidth < 760; }
  function edgesOf(id) { return adj[id] || []; }
  function other(e, id) { return byId[e.a === id ? e.b : e.a]; }

  function load() {
    if (DATA) return Promise.resolve(DATA);
    return W.fetch("data/network_v73.json?v=" + encodeURIComponent(W.ORBITA_APP_V || "v73"), { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function (d) {
      DATA = d; d.nodes.forEach(function (n) { byId[n.id] = n; adj[n.id] = []; });
      d.edges.forEach(function (e) { if (adj[e.a] && adj[e.b]) { adj[e.a].push(e); adj[e.b].push(e); } });
      return d;
    });
  }

  function mount() {
    if (root) return;
    root = h("section", "kb73"); root.id = "kb73"; root.setAttribute("aria-label", "network");
    shell.insertBefore(root, shell.children[1] || null);
    dlg.classList.add("kb73-on");
    var hd = dlg.querySelector(".rsrel-head"); if (hd && !D.getElementById("kb73-new")) { var nb = h("button", "kb73-newbtn"); nb.type = "button"; nb.id = "kb73-new"; nb.textContent = "✦ " + (lang() === 0 ? "نمای جدید" : lang() === 1 ? "New view" : "العرض الجديد"); nb.addEventListener("click", function () { setLegacy(false); }); hd.insertBefore(nb, hd.firstChild); }
    root.appendChild(h("div", "kb73-load", T("loading")));
    load().then(function () { render(); }, function () { clear(root); root.appendChild(h("div", "kb73-load", T("err"))); });
  }
  function setLegacy(on) { dlg.classList.toggle("kb73-on", !on); if (root) root.hidden = on; var b = D.getElementById("kb73-switch"); if (b) b.textContent = on ? "↩ " + (lang() === 0 ? "نمای جدید" : lang() === 1 ? "New view" : "العرض الجديد") : "↺ " + T("legacy"); }

  function badge(kind) { var b = h("span", "kb73-badge " + (kind === 1 ? "v" : "c"), kind === 1 ? T("verified") : T("cand")); return b; }
  function logoEl(n, size) {
    var w = h("span", "kb73-o"); w.style.setProperty("--c", COL[catOf(n)]); if (n.lg) w.style.background = n.lb ? "#fff" : "#0b1220"; if (size) { w.style.height = size + "px"; w.style.width = Math.round(size * 1.6) + "px"; }
    if (n.lg) { var i = D.createElement("img"); i.src = n.lg; i.alt = ""; i.loading = "lazy"; i.onerror = function () { w.removeChild(i); w.appendChild(h("b", "", (n.en || "?")[0])); }; w.appendChild(i); } else w.appendChild(h("b", "", (n.en || "?")[0]));
    return w;
  }

  function header() {
    var top = h("div", "kb73-top");
    var sw = h("button", "kb73-sw"); sw.type = "button"; sw.id = "kb73-switch"; sw.textContent = "↺ " + T("legacy"); sw.addEventListener("click", function () { setLegacy(true); }); top.appendChild(sw);
    return top;
  }

  function render() {
    clear(root); root.appendChild(header());
    if (st.view === "home") renderHome(); else renderFocus();
  }

  /* ---------- HOME ---------- */
  function renderHome() {
    var hero = h("div", "kb73-hero"), l = h("div"); var t = h("h1"); t.innerHTML = T("title"); l.appendChild(t); hero.appendChild(l);
    var r = h("div"); r.appendChild(h("p", "", T("lead")));
    var steps = h("div", "kb73-steps"); ["s1", "s2", "s3"].forEach(function (k, i) { var s = h("div", "kb73-st"); s.appendChild(h("b", "", nf(i + 1))); s.appendChild(D.createTextNode(T(k))); steps.appendChild(s); }); r.appendChild(steps);
    hero.appendChild(r); root.appendChild(hero);
    var stt = DATA.stats, stats = h("div", "kb73-stats");
    [[nf(DATA.nodes.filter(function (n) { return n.c !== "owner"; }).length), T("cos")], [nf(stt.tier1 + (stt.tier2 || 0)), T("vrel")], [nf(stt.tier3), T("crel")]].forEach(function (x, i) { var s = h("div", "kb73-stat" + (i === 1 ? " v" : i === 2 ? " c" : "")); s.appendChild(h("strong", "", x[0])); s.appendChild(h("span", "", x[1])); stats.appendChild(s); });
    root.appendChild(stats);
    var bar = h("div", "kb73-bar"); var inp = h("input"); inp.type = "search"; inp.placeholder = T("search"); inp.value = st.q; inp.setAttribute("aria-label", T("search")); bar.appendChild(inp); root.appendChild(bar);
    var chips = h("div", "kb73-chips"); function chip(k, label, color, n) { var b = h("button", "kb73-chip" + (st.cat === k ? " on" : "")); b.type = "button"; if (color) { var d = h("i", "kb73-dot"); d.style.background = color; b.appendChild(d); } b.appendChild(D.createTextNode(label)); if (n != null) b.appendChild(h("small", "", nf(n))); b.addEventListener("click", function () { st.cat = k; st.page = 1; renderGrid(); chips.querySelectorAll(".kb73-chip").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); }); chips.appendChild(b); }
    chip("", T("all"), null, DATA.nodes.length - 8);
    CATS.forEach(function (c) { chip(c[0], c[3 + lang()], c[2], DATA.nodes.filter(function (n) { return catOf(n) === c[0] && n.c !== "owner"; }).length); });
    root.appendChild(chips);
    var leg = h("div", "kb73-leg"); leg.innerHTML = '<span><i class="ln v"></i>' + T("legV") + '</span><span><i class="ln c"></i>' + T("legC") + "</span>"; root.appendChild(leg);
    var grid = h("div", "kb73-grid"); grid.id = "kb73-grid"; root.appendChild(grid);
    var more = h("button", "kb73-more"); more.type = "button"; more.id = "kb73-more"; root.appendChild(more);
    inp.addEventListener("input", function () { st.q = inp.value; st.page = 1; renderGrid(); });
    renderGrid();
    root.appendChild(h("p", "kb73-credit", T("credit")));
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\s_-]+/g, " ").trim(); }
  function list() {
    var q = norm(st.q);
    return DATA.nodes.filter(function (n) { return n.c !== "owner" && (!st.cat || catOf(n) === st.cat) && (!q || norm(n.fa).indexOf(q) >= 0 || norm(n.en).indexOf(q) >= 0 || norm(n.ar).indexOf(q) >= 0); }).sort(function (a, b) { return (b.d - a.d) || (!!b.lg - !!a.lg) || a.en.localeCompare(b.en); });
  }
  function renderGrid() {
    var g = D.getElementById("kb73-grid"), m = D.getElementById("kb73-more"); if (!g) return; clear(g);
    var L = list(), per = (phone() ? 12 : 24) * st.page, shown = L.slice(0, per);
    if (!L.length) g.appendChild(h("div", "kb73-load", T("noRes")));
    shown.forEach(function (n) {
      var c = h("button", "kb73-bub"); c.type = "button"; c.title = nm(n); c.appendChild(logoEl(n)); c.appendChild(h("span", "kb73-nm", short(nm(n), 18)));
      if (n.d) { var k = h("span", "kb73-deg", nf(n.d)); c.appendChild(k); }
      c.addEventListener("click", function () { focus(n.id); }); g.appendChild(c);
    });
    m.hidden = L.length <= per; m.textContent = T("more") + " (" + nf(Math.min(per, L.length)) + " " + T("of") + " " + nf(L.length) + ")";
    m.onclick = function () { st.page++; renderGrid(); };
  }

  /* ---------- FOCUS ---------- */
  function focus(id, back) {
    if (!byId[id]) return; if (!back && st.focus && st.focus !== id) st.hist.push(st.focus);
    st.focus = id; st.view = "focus"; st.sel = null; st.type = ""; st.all = false; render();
    var sc = dlg.querySelector(".rsrel-shell"); if (sc && sc.scrollTo) sc.scrollTo(0, 0);
  }
  function goBack() { var p = st.hist.pop(); if (p) focus(p, true); else { st.view = "home"; st.focus = ""; render(); } }
  function openProfile(n) { try { if (W.KEYBAN_REL && W.KEYBAN_REL.close) W.KEYBAN_REL.close(); else dlg.close(); } catch (e) { } if (typeof W.openDetailById === "function") { var cat = n.c; W.setTimeout(function () { W.openDetailById(n.id, cat); }, 60); } }

  function renderFocus() {
    var n = byId[st.focus], all = edgesOf(n.id);
    var nav = h("div", "kb73-nav"); var b = h("button", "kb73-btn"); b.type = "button"; b.textContent = "← " + (st.hist.length ? T("back") : T("home")); b.addEventListener("click", goBack); nav.appendChild(b); root.appendChild(nav);
    var hd = h("div", "kb73-fhead"); hd.appendChild(logoEl(n, 64)); var tx = h("div", "kb73-ftx"); tx.appendChild(h("h2", "", nm(n)));
    tx.appendChild(h("div", "kb73-sub", catName(catOf(n)) + (n.co ? " · " + (lang() === 0 ? n.co : n.coe || n.co) : ""))); hd.appendChild(tx);
    if (n.c !== "owner") { var p = h("button", "kb73-btn pri", "📖 " + T("profile")); p.type = "button"; p.addEventListener("click", function () { openProfile(n); }); hd.appendChild(p); }
    root.appendChild(hd);
    var nv = all.filter(function (e) { return e.r <= 2; }).length, nc = all.length - nv;
    var bs = h("div", "kb73-badges"); var v = badge(1); v.textContent = nf(nv) + " " + T("verified"); var c = badge(3); c.textContent = nf(nc) + " " + T("cand"); bs.appendChild(v); bs.appendChild(c);
    var partners = {}; all.forEach(function (e) { partners[e.a === n.id ? e.b : e.a] = 1; }); bs.appendChild(h("span", "kb73-sub", nf(Object.keys(partners).length) + " " + T("partners"))); root.appendChild(bs);
    if (!all.length) { root.appendChild(h("div", "kb73-load", T("none"))); renderMissions(n); return; }
    var tabs = h("div", "kb73-chips"); function tab(k, label, cnt) { var x = h("button", "kb73-chip" + (st.type === k ? " on" : "")); x.type = "button"; x.appendChild(D.createTextNode(label)); x.appendChild(h("small", "", nf(cnt))); x.addEventListener("click", function () { st.type = k; st.sel = null; st.all = false; reRenderFocusBody(); tabs.querySelectorAll(".kb73-chip").forEach(function (y) { y.classList.remove("on"); }); x.classList.add("on"); }); tabs.appendChild(x); }
    tab("", T("all"), all.length); Object.keys(TYPES).forEach(function (k) { var cnt = all.filter(function (e) { return e.t === k; }).length; if (cnt) tab(k, TYPES[k][lang()], cnt); }); root.appendChild(tabs);
    var leg = h("div", "kb73-leg"); leg.innerHTML = '<span><i class="ln v"></i>' + T("legV") + '</span><span><i class="ln c"></i>' + T("legC") + "</span>"; root.appendChild(leg);
    var body = h("div", "kb73-body"); body.id = "kb73-body"; root.appendChild(body); reRenderFocusBody(); renderMissions(n);
    root.appendChild(h("p", "kb73-credit", T("credit")));
  }
  function filtered(n) { return edgesOf(n.id).filter(function (e) { return !st.type || e.t === st.type; }).sort(function (a, b) { return (a.r - b.r) || (byId[(b.a === n.id ? b.b : b.a)].d - byId[(a.a === n.id ? a.b : a.a)].d); }); }
  function reRenderFocusBody() {
    var n = byId[st.focus], body = D.getElementById("kb73-body"); if (!body) return; clear(body);
    var E = filtered(n), seen = {}, U = []; E.forEach(function (e) { var o = e.a === n.id ? e.b : e.a; if (!seen[o]) { seen[o] = e; U.push(e); } else if (e.r < seen[o].r) { seen[o] = e; } });
    var graphWrap = h("div", "kb73-graph"); graphWrap.appendChild(drawGraph(n, U)); body.appendChild(graphWrap);
    var side = h("div", "kb73-side"); side.id = "kb73-side"; body.appendChild(side);
    renderList(n, E, side);
    if (!st.sel && U.length) st.sel = U[0];
    renderCard();
  }
  function drawGraph(n, U) {
    var ph = phone(), W0 = ph ? 360 : 780, H0 = ph ? 330 : 470, cx = W0 / 2, cy = H0 / 2, max = ph ? 12 : 22;
    var rings = ph ? [[96, 78], [146, 120]] : [[170, 120], [300, 205]];
    var s = svg("svg", { viewBox: "0 0 " + W0 + " " + H0, class: "kb73-svg", role: "img", "aria-label": nm(n) });
    var df = svg("defs", {}); var f = svg("filter", { id: "kb73-glow", x: "-60%", y: "-60%", width: "220%", height: "220%" }); f.appendChild(svg("feGaussianBlur", { stdDeviation: "4", result: "b" })); var mg = svg("feMerge", {}); mg.appendChild(svg("feMergeNode", { in: "b" })); mg.appendChild(svg("feMergeNode", { in: "SourceGraphic" })); f.appendChild(mg); df.appendChild(f); s.appendChild(df);
    var show = U.slice(0, st.all ? U.length : max), per = show.length > 8 ? [Math.ceil(show.length * 0.42), show.length - Math.ceil(show.length * 0.42)] : [show.length, 0];
    rings.forEach(function (r) { s.appendChild(svg("ellipse", { cx: cx, cy: cy, rx: r[0], ry: r[1], class: "kb73-ring" })); });
    var lines = svg("g", {}), nodes = svg("g", {}), idx = 0;
    [0, 1].forEach(function (ri) {
      var m = per[ri]; for (var i = 0; i < m && idx < show.length; i++, idx++) {
        var e = show[idx], o = other(e, n.id), a = 2 * Math.PI * (i + (ri ? 0.5 : 0)) / m - Math.PI / 2, r = rings[ri], x = cx + r[0] * Math.cos(a), y = cy + r[1] * Math.sin(a), c = COL[catOf(o)];
        var ln = svg("line", { x1: cx, y1: cy, x2: x, y2: y, class: "kb73-edge " + (e.r <= 2 ? "v" : "c") }); lines.appendChild(ln);
        var pw = ri ? 56 : 66, ph2 = ri ? 34 : 40, bgc = o.lg ? (o.lb ? "#fff" : "#0b1220") : "#fff";
        var g = svg("g", { class: "kb73-node" + (st.sel === e ? " sel" : ""), tabindex: "0", role: "button", "aria-label": nm(o) });
        g.appendChild(svg("rect", { x: x - pw / 2, y: y - ph2 / 2, width: pw, height: ph2, rx: 9, fill: bgc, stroke: "rgba(140,160,200,.45)", "stroke-width": 1, class: "kb73-plate" }));
        g.appendChild(svg("rect", { x: x - pw / 2 + 8, y: y + ph2 / 2 - 3, width: pw - 16, height: 3, rx: 1.5, fill: c }));
        if (o.lg) g.appendChild(svg("image", { href: o.lg, x: x - pw / 2 + 6, y: y - ph2 / 2 + 4, width: pw - 12, height: ph2 - 11, preserveAspectRatio: "xMidYMid meet" })); else g.appendChild(svg("text", { x: x, y: y + 4, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: c }, (o.en || "?")[0]));
        g.appendChild(svg("text", { x: x, y: y + ph2 / 2 + 13, "text-anchor": "middle", class: "kb73-lbl" }, short(nm(o), ph ? 11 : 14)));
        (function (e2) { var pick = function () { st.sel = e2; reRenderFocusBodyKeep(); }; g.addEventListener("click", pick); g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(); } }); })(e);
        nodes.appendChild(g);
      }
    });
    s.appendChild(lines); s.appendChild(nodes);
    var cg = svg("g", { class: "kb73-center" }), cbg = n.lg ? (n.lb ? "#fff" : "#0b1220") : "#fff";
    cg.appendChild(svg("rect", { x: cx - 54, y: cy - 32, width: 108, height: 64, rx: 14, fill: cbg, stroke: "#36e0ff", "stroke-width": 2.5 }));
    cg.appendChild(svg("rect", { x: cx - 40, y: cy + 29, width: 80, height: 3.5, rx: 1.7, fill: COL[catOf(n)] }));
    if (n.lg) cg.appendChild(svg("image", { href: n.lg, x: cx - 46, y: cy - 25, width: 92, height: 50, preserveAspectRatio: "xMidYMid meet" })); else cg.appendChild(svg("text", { x: cx, y: cy + 9, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: COL[catOf(n)] }, (n.en || "?")[0]));
    cg.appendChild(svg("text", { x: cx, y: cy + 50, "text-anchor": "middle", class: "kb73-ctr" }, short(nm(n), 24))); s.appendChild(cg);
    return s;
  }
  function reRenderFocusBodyKeep() { var n = byId[st.focus]; var old = root.querySelector(".kb73-graph"); if (old) { clear(old); var E = filtered(n), seen = {}, U = []; E.forEach(function (e) { var o = e.a === n.id ? e.b : e.a; if (!seen[o]) { seen[o] = 1; U.push(e); } }); old.appendChild(drawGraph(n, U)); } renderCard(); }
  function renderList(n, E, side) {
    var list = h("div", "kb73-list"); var groups = {}; E.forEach(function (e) { (groups[e.t] = groups[e.t] || []).push(e); });
    var seen = {}; Object.keys(TYPES).forEach(function (k) {
      if (!groups[k]) return; var g = h("div", "kb73-grp"); var rows = [];
      groups[k].forEach(function (e) { var o = e.a === n.id ? e.b : e.a; if (seen[k + o]) return; seen[k + o] = 1; rows.push(e); });
      g.appendChild(h("h4", "", TYPES[k][lang()] + " · " + nf(rows.length)));
      rows.slice(0, st.all ? 999 : 8).forEach(function (e) {
        var o = other(e, n.id), r = h("button", "kb73-row" + (st.sel === e ? " on" : "")); r.type = "button"; r.appendChild(logoEl(o, 26)); r.appendChild(h("span", "kb73-rn", nm(o))); r.appendChild(badge(e.r <= 2 ? 1 : 3));
        r.addEventListener("click", function () { st.sel = e; reRenderFocusBodyKeep(); list.querySelectorAll(".kb73-row").forEach(function (x) { x.classList.remove("on"); }); r.classList.add("on"); var cd = D.getElementById("kb73-card"); if (cd && phone() && cd.scrollIntoView) cd.scrollIntoView({ block: "nearest", behavior: "smooth" }); }); g.appendChild(r);
      });
      if (rows.length > 8 && !st.all) { var mb = h("button", "kb73-link", T("showAll") + " (" + nf(rows.length) + ")"); mb.type = "button"; mb.addEventListener("click", function () { st.all = true; reRenderFocusBody(); }); g.appendChild(mb); }
      list.appendChild(g);
    });
    side.appendChild(list); var cd = h("div", "kb73-card"); cd.id = "kb73-card"; side.insertBefore(cd, side.firstChild);
  }
  function renderCard() {
    var cd = D.getElementById("kb73-card"); if (!cd) return; clear(cd); var e = st.sel; if (!e) return; var n = byId[st.focus], o = other(e, n.id);
    var hd = h("div", "kb73-chd"); hd.appendChild(h("b", "", nm(n) + (e.t === "owner" ? (e.a === n.id ? " → " : " ← ") : " ↔ ") + nm(o))); hd.appendChild(badge(e.r <= 2 ? 1 : 3)); cd.appendChild(hd);
    function row(k, v) { var r = h("div", "kb73-crow"); r.appendChild(h("span", "", T(k))); var x = h("span"); if (typeof v === "string") x.textContent = v; else x.appendChild(v); r.appendChild(x); cd.appendChild(r); }
    row("type", TYPES[e.t][lang()]);
    if (e.pct) row("pct", nf(e.pct) + (lang() === 1 ? "%" : "٪"));
    row("status", e.r <= 2 ? T("okV") : T("waitV"));
    if (e.r <= 2) { var tx = lang() === 2 ? e.ar : lang() === 1 ? e.en : e.fa; if (tx) cd.appendChild(h("p", "kb73-ctx", tx)); if (e.ck) row("checked", e.ck); }
    else { cd.appendChild(h("p", "kb73-ctx note", T("note3"))); if (e.note) { var q = h("p", "kb73-ctx en"); q.setAttribute("dir", "ltr"); q.appendChild(h("small", "", T("orig") + ": ")); q.appendChild(D.createTextNode(e.note)); cd.appendChild(q); } }
    if (e.u) { var a = h("a", "kb73-link", T("srcOpen") + " ↗"); a.href = e.u; a.target = "_blank"; a.rel = "noopener noreferrer"; row("source", a); } else row("source", e.r <= 2 ? "—" : "Astro Stack · CC BY 4.0");
    var ex = h("button", "kb73-btn pri", "🔎 " + T("explore")); ex.type = "button"; ex.addEventListener("click", function () { focus(o.id); }); cd.appendChild(ex);
  }
  function renderMissions(n) {
    var ms = (DATA.missions || {})[n.id]; if (!ms || !ms.length) return;
    var box = h("div", "kb73-ms"); box.appendChild(h("h4", "", T("missions") + " · " + nf(ms.length)));
    var wrap = h("div", "kb73-mchips"); ms.slice(0, 16).forEach(function (m) { var b = h("button", "kb73-mchip", short(lang() === 2 ? m.ar : lang() === 1 ? m.en : m.fa, 26)); b.type = "button"; b.addEventListener("click", function () { try { if (W.KEYBAN_REL) W.KEYBAN_REL.openMission(m.cid || m.id.replace(/^mission:/, "")); } catch (e) { } }); wrap.appendChild(b); });
    box.appendChild(wrap); root.appendChild(box);
  }

  /* ---------- hooks ---------- */
  function onOpen() { if (!root) mount(); else if (!root.hidden && dlg.classList.contains("kb73-on")) { /* keep state */ } }
  var tr = D.getElementById("raspehrRelationsBtn"); if (tr) tr.addEventListener("click", function () { W.setTimeout(onOpen, 0); });
  new W.MutationObserver(function () { if (dlg.hasAttribute("open")) onOpen(); }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
  if (dlg.hasAttribute("open")) onOpen();
  W.addEventListener("resize", function () { if (root && st.view === "focus") reRenderFocusBody(); else if (root && st.view === "home") renderGrid(); });
  new W.MutationObserver(function () { if (root && !root.hidden) render(); }).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });
  W.KEYBAN_NET73 = { focus: focus, state: st };
})(window);
