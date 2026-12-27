/* KEYBAN v69 — Network: mobile-first relation tree, whole-industry overview and downloadable reports.
   Works on top of raspehr-relations.js (window.KEYBAN_REL). The old diagram stays available as the "Diagram" tab. */
(function (W) {
  "use strict";
  var D = W.document, dlg = D.getElementById("raspehrRelationsDialog");
  if (!dlg) return;
  var R = null, built = false, tab = "tree", lens = "rank", openAll = null;
  var PAL = ["#2fd4c8", "#f2b83a", "#9a8cf2", "#55c98f", "#f07a63", "#5b9bf0", "#d478c2", "#a9bf45", "#e0996a", "#6cc4dc"];

  function lang() { return R ? R.lang() : "fa"; }
  function L(fa, en, ar) { var l = lang(); return l === "ar" ? (ar || en) : l === "en" ? en : fa; }
  function h(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function nf(x) { try { return Number(x).toLocaleString(lang() === "en" ? "en-US" : lang() === "ar" ? "ar" : "fa-IR"); } catch (e) { return String(x); } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function graph() { return R.state.graph; }
  function edgesOf(id) { return (R.state.edgesByNode.get(id) || []).slice(); }
  function other(e, id) { return R.state.nodeById.get(e.from_id === id ? e.to_id : e.from_id); }
  function relKeys() { var c = {}; graph().edges.forEach(function (e) { c[e.relation_type] = (c[e.relation_type] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }); }
  function colorOf(type) { var k = relKeys(), i = k.indexOf(type); return PAL[(i < 0 ? 0 : i) % PAL.length]; }

  /* ---------- skeleton ---------- */
  function build() {
    if (built) return; built = true;
    var shell = dlg.querySelector(".rsrel-shell"), anchor = dlg.querySelector(".rsrel-controls");
    var root = h("div", ""); root.id = "kb69Net";
    var tabs = h("div", "kb69-tabs"); tabs.setAttribute("role", "tablist");
    [["tree", "🌳", L("درخت روابط", "Relation tree", "شجرة العلاقات")], ["overview", "🌐", L("نمای کل صنعت", "Whole industry", "الصناعة كاملة")], ["graph", "◎", L("نمودار", "Diagram", "المخطط")]].forEach(function (t) {
      var b = h("button", "kb69-tab"); b.type = "button"; b.dataset.tab = t[0]; b.setAttribute("role", "tab");
      b.appendChild(h("span", "kb69-ti", t[1])); b.appendChild(h("span", "kb69-tl", t[2]));
      b.addEventListener("click", function () { setTab(t[0]); }); tabs.appendChild(b);
    });
    root.appendChild(tabs);
    var p1 = h("section", "kb69-pane"); p1.dataset.pane = "tree";
    var p2 = h("section", "kb69-pane"); p2.dataset.pane = "overview";
    root.appendChild(p1); root.appendChild(p2);
    anchor.parentNode.insertBefore(root, anchor);
    D.addEventListener("kbrel:update", function () { if (built) { renderTabs(); if (tab === "tree") renderTree(); else if (tab === "overview") renderOverview(); } });
    setTab("tree");
  }
  function setTab(t) {
    tab = t; var root = D.getElementById("kb69Net");
    root.querySelectorAll(".kb69-pane").forEach(function (p) { p.hidden = p.dataset.pane !== t; });
    var old = dlg.querySelector(".rsrel-controls"), lay = dlg.querySelector(".rsrel-layout"), sm = dlg.querySelector(".rsrel-summary");
    if (old) old.hidden = t !== "graph"; if (lay) lay.hidden = t !== "graph"; if (sm) sm.classList.toggle("kb69-compact", t !== "graph");
    renderTabs();
    if (t === "tree") renderTree(); else if (t === "overview") renderOverview();
    var sc = dlg.querySelector(".rsrel-shell"); if (sc && sc.scrollTo) sc.scrollTo(0, 0);
  }
  function renderTabs() {
    D.querySelectorAll("#kb69Net .kb69-tab").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === tab)); });
    var lbl = { tree: L("درخت روابط", "Relation tree", "شجرة العلاقات"), overview: L("نمای کل صنعت", "Whole industry", "الصناعة كاملة"), graph: L("نمودار", "Diagram", "المخطط") };
    D.querySelectorAll("#kb69Net .kb69-tab").forEach(function (b) { b.querySelector(".kb69-tl").textContent = lbl[b.dataset.tab]; });
  }

  /* ---------- tree tab ---------- */
  function renderTree() {
    var pane = D.querySelector('#kb69Net [data-pane="tree"]'); clear(pane);
    var S = R.state, n = S.nodeById.get(S.selected); if (!n) return;
    /* picker */
    var pick = h("div", "kb69-pick"), inp = h("input"); inp.type = "search"; inp.autocomplete = "off"; inp.placeholder = "🔍 " + L("نام شرکت، سازمان، مأموریت یا پایگاه را بنویسید…", "Type a company, agency, mission or site…", "اكتب اسم جهة أو مهمة أو موقع…"); inp.setAttribute("aria-label", inp.placeholder);
    var sug = h("div", "kb69-sug"); sug.hidden = true;
    inp.addEventListener("input", function () {
      var q = R.norm(inp.value); clear(sug); if (!q) { sug.hidden = true; return; }
      var hits = graph().nodes.filter(function (x) { return R.norm([x.id, x.fa, x.en, x.ar].join(" ")).indexOf(q) >= 0; }).sort(function (a, b) { return R.nodeDegree(b.id) - R.nodeDegree(a.id); }).slice(0, 8);
      if (!hits.length) { sug.appendChild(h("div", "kb69-none", L("موردی پیدا نشد", "No match", "لا نتائج"))); }
      hits.forEach(function (x) { var b = h("button", "kb69-sg"); b.type = "button"; b.appendChild(h("b", "", R.nodeName(x))); b.appendChild(h("small", "", R.nodeKind(x) + " · " + nf(R.nodeDegree(x.id)) + " " + L("رابطه", "links", "علاقة"))); b.addEventListener("click", function () { R.selectNode(x.id); }); sug.appendChild(b); });
      sug.hidden = false;
    });
    pick.appendChild(inp); pick.appendChild(sug); pane.appendChild(pick);
    /* entity card */
    var all = edgesOf(n.id), groups = {}; all.forEach(function (e) { (groups[e.relation_type] = groups[e.relation_type] || []).push(e); });
    var types = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length; });
    var ext = all.filter(function (e) { return e.source_kind !== "catalogue_record"; }).length;
    var card = h("div", "kb69-ent");
    var top = h("div", "kb69-ent-top");
    var nm = h("div", ""); nm.appendChild(h("h3", "", R.nodeName(n))); if (n.en && n.en !== R.nodeName(n)) nm.appendChild(h("small", "kb69-en", n.en));
    top.appendChild(nm);
    var back = h("button", "kb69-back", "↩ " + L("قبلی", "Back", "رجوع")); back.type = "button"; back.disabled = !S.history.length;
    back.addEventListener("click", function () { var id = S.history.pop(); if (id) R.selectNode(id, true); }); top.appendChild(back);
    card.appendChild(top);
    var bd = h("div", "kb69-badges"); bd.appendChild(h("span", "", R.nodeKind(n))); if (n.category) bd.appendChild(h("span", "", R.categoryName(n.category))); card.appendChild(bd);
    card.appendChild(h("p", "kb69-sum", sentence(n, all, types, groups, ext)));
    var act = h("div", "kb69-actions");
    if (n.kind === "map_entity" || n.kind === "launch_site") { var o = h("button", "kb69-btn primary", "📖 " + (n.kind === "launch_site" ? L("شناسنامهٔ پایگاه", "Site profile", "ملف الموقع") : L("شناسنامه", "Profile", "الملف"))); o.type = "button"; o.addEventListener("click", function () { R.openDossier(n); }); act.appendChild(o); }
    if (n.kind === "mission" && n.catalogue_id) { var m = h("button", "kb69-btn primary", "🛰 " + L("رکورد مأموریت", "Mission record", "سجل المهمة")); m.type = "button"; m.addEventListener("click", function () { R.openMission(n.catalogue_id); }); act.appendChild(m); }
    card.appendChild(act); pane.appendChild(card);
    /* toolbar */
    var bar = h("div", "kb69-bar");
    var b1 = h("button", "kb69-btn", L("باز کردن همه", "Expand all", "فتح الكل")), b2 = h("button", "kb69-btn", L("بستن همه", "Collapse all", "إغلاق الكل")); b1.type = b2.type = "button";
    var pdf = h("button", "kb69-btn gold", "⬇ " + L("گزارش PDF", "PDF report", "تقرير PDF")), csv = h("button", "kb69-btn", "⬇ CSV"); pdf.type = csv.type = "button";
    pdf.addEventListener("click", function () { printReport(entityReport(n, groups, types, all, ext)); });
    csv.addEventListener("click", function () { saveCsv(all, "keyban-relations-" + slug(n.id)); });
    bar.appendChild(b1); bar.appendChild(b2); bar.appendChild(pdf); bar.appendChild(csv); pane.appendChild(bar);
    /* tree */
    var tree = h("div", "kb69-tree");
    if (!all.length) tree.appendChild(h("p", "kb69-empty", L("برای این مورد هنوز رابطهٔ ثبت‌شده‌ای نداریم.", "No relationships recorded for this entry yet.", "لا توجد علاقات مسجلة بعد.")));
    var dets = [];
    types.forEach(function (type, idx) {
      var col = colorOf(type), d = h("details", "kb69-br"); d.style.setProperty("--c", col); if (idx < 2 || types.length === 1) d.open = true; dets.push(d);
      var sm = h("summary", ""); sm.appendChild(h("i", "kb69-dot")); sm.appendChild(h("span", "kb69-bn", R.relationName(type))); sm.appendChild(h("span", "kb69-cnt", nf(groups[type].length))); sm.appendChild(h("span", "kb69-chev", "▾"));
      d.appendChild(sm);
      var ul = h("div", "kb69-leaves");
      groups[type].forEach(function (e) {
        var o2 = other(e, n.id); if (!o2) return;
        var row = h("div", "kb69-leaf");
        var bt = h("button", "kb69-lb"); bt.type = "button"; bt.setAttribute("aria-expanded", "false");
        bt.appendChild(h("span", "kb69-arrow", e.from_id === n.id ? "→" : "←"));
        var tx = h("span", "kb69-lt"); tx.appendChild(h("b", "", R.nodeName(o2))); tx.appendChild(h("small", "", R.nodeKind(o2) + (o2.category ? " · " + R.categoryName(o2.category) : ""))); bt.appendChild(tx);
        var deg = R.nodeDegree(o2.id) - 1; if (deg > 0) bt.appendChild(h("span", "kb69-deg", "+" + nf(deg)));
        bt.appendChild(h("span", "kb69-src" + (e.source_kind === "catalogue_record" ? " cat" : " ext"), e.source_kind === "catalogue_record" ? L("بانک کی‌بان", "KEYBAN bank", "بنك كيبان") : "✓ " + L("منبع بیرونی", "External source", "مصدر خارجي")));
        var det = h("div", "kb69-det"); det.hidden = true;
        bt.addEventListener("click", function () {
          var open = det.hidden; det.hidden = !open; bt.setAttribute("aria-expanded", String(open));
          if (open && !det.firstChild) fillDetail(det, e, o2);
        });
        row.appendChild(bt); row.appendChild(det); ul.appendChild(row);
      });
      d.appendChild(ul); tree.appendChild(d);
    });
    pane.appendChild(tree);
    b1.addEventListener("click", function () { dets.forEach(function (d) { d.open = true; }); }); b2.addEventListener("click", function () { dets.forEach(function (d) { d.open = false; }); });
    pane.appendChild(h("p", "kb69-note", L("این شبکه گزیده است، نه نقشهٔ کامل روابط صنعت فضایی. پیوندهای «بانک کی‌بان» از فیلدهای بانک مأموریت‌ها آمده‌اند و به‌تنهایی همکاری یا مالکیت را ثابت نمی‌کنند.", "This is a selected network, not a complete map. “KEYBAN bank” links come from mission-catalogue fields and do not prove collaboration or ownership by themselves.", "شبكة مختارة وليست خريطة كاملة. روابط «بنك كيبان» مأخوذة من حقول فهرس المهام ولا تثبت التعاون أو الملكية وحدها.")));
  }
  function sentence(n, all, types, groups, ext) {
    if (!all.length) return L("هنوز رابطهٔ ثبت‌شده‌ای ندارد.", "No recorded relationships yet.", "لا علاقات مسجلة بعد.");
    var parts = types.slice(0, 3).map(function (t) { return R.relationName(t) + " (" + nf(groups[t].length) + ")"; }).join(L("، ", ", ", "، "));
    return L(R.nodeName(n) + " " + nf(all.length) + " رابطه در " + nf(types.length) + " دسته دارد؛ بیشتر: " + parts + ". " + (ext ? nf(ext) + " رابطه منبع بیرونی دارد." : "هیچ‌کدام منبع بیرونی جدا ندارند و از بانک کی‌بان آمده‌اند."),
      R.nodeName(n) + " has " + nf(all.length) + " links in " + nf(types.length) + " groups; mostly: " + parts + ". " + (ext ? nf(ext) + " have an external source." : "None has a separate external source; all come from the KEYBAN bank."),
      R.nodeName(n) + " لديه " + nf(all.length) + " علاقة في " + nf(types.length) + " فئات؛ أبرزها: " + parts + ". " + (ext ? nf(ext) + " منها بمصدر خارجي." : "جميعها من بنك كيبان."));
  }
  function fillDetail(det, e, o2) {
    var d = e[lang()] || e.fa || e.en; if (d) det.appendChild(h("p", "kb69-desc", d));
    var meta = h("div", "kb69-meta"); if (e.checked_on) meta.appendChild(h("span", "", L("بررسی: ", "Checked: ", "المراجعة: ") + e.checked_on)); if (e.scope) meta.appendChild(h("span", "", R.scopeName(e.scope))); det.appendChild(meta);
    var a = h("div", "kb69-actions");
    var go = h("button", "kb69-btn", "🔎 " + L("کاوش این مورد", "Explore this", "استكشاف")); go.type = "button"; go.addEventListener("click", function () { R.selectNode(o2.id); var sc = dlg.querySelector(".rsrel-shell"); if (sc && sc.scrollTo) sc.scrollTo(0, 0); }); a.appendChild(go);
    if (o2.kind === "map_entity" || o2.kind === "launch_site") { var p = h("button", "kb69-btn primary", "📖 " + L("شناسنامه", "Profile", "الملف")); p.type = "button"; p.addEventListener("click", function () { R.openDossier(o2); }); a.appendChild(p); }
    if (o2.kind === "mission" && o2.catalogue_id) { var m = h("button", "kb69-btn primary", "🛰 " + L("رکورد مأموریت", "Mission", "المهمة")); m.type = "button"; m.addEventListener("click", function () { R.openMission(o2.catalogue_id); }); a.appendChild(m); }
    if (e.source_url) { var l = h("a", "kb69-btn", "↗ " + L("منبع", "Source", "المصدر")); l.href = e.source_url; l.target = "_blank"; l.rel = "noopener noreferrer"; a.appendChild(l); }
    det.appendChild(a);
  }

  /* ---------- overview tab ---------- */
  function stats() {
    var G = graph(), deg = {}; G.edges.forEach(function (e) { deg[e.from_id] = (deg[e.from_id] || 0) + 1; deg[e.to_id] = (deg[e.to_id] || 0) + 1; });
    var ents = G.nodes.filter(function (x) { return x.kind === "map_entity" || x.kind === "launch_site"; }).sort(function (a, b) { return (deg[b.id] || 0) - (deg[a.id] || 0); });
    var types = {}; G.edges.forEach(function (e) { types[e.relation_type] = (types[e.relation_type] || 0) + 1; });
    var tl = Object.keys(types).sort(function (a, b) { return types[b] - types[a]; });
    /* sites -> missions -> operators (two hops) */
    var sites = G.nodes.filter(function (x) { return x.kind === "launch_site"; }).map(function (s) {
      var ms = edgesOf(s.id).map(function (e) { return other(e, s.id); }).filter(function (x) { return x && x.kind === "mission"; });
      var ops = {}; ms.forEach(function (m) { edgesOf(m.id).forEach(function (e) { var o = other(e, m.id); if (o && o.kind === "map_entity") ops[o.id] = (ops[o.id] || 0) + 1; }); });
      return { node: s, missions: ms.length, ops: Object.keys(ops).sort(function (a, b) { return ops[b] - ops[a]; }).map(function (id) { return { node: R.state.nodeById.get(id), n: ops[id] }; }) };
    }).filter(function (x) { return x.missions; }).sort(function (a, b) { return b.missions - a.missions; });
    return { deg: deg, ents: ents, types: types, tl: tl, sites: sites };
  }
  function renderOverview() {
    var pane = D.querySelector('#kb69Net [data-pane="overview"]'); clear(pane);
    var G = graph(), st = stats();
    var intro = h("p", "kb69-ovintro", L("اینجا کل شبکه را یک‌جا می‌بینید. یکی از سه نگاه را انتخاب کنید و در پایان گزارش را دانلود کنید.", "See the whole network at once. Pick one of three lenses, then download the report.", "شاهد الشبكة كاملة. اختر أحد المنظورات ثم نزّل التقرير."));
    pane.appendChild(intro);
    var kp = h("div", "kb69-kpis");
    [[nf(G.nodes.length), L("موجودیت", "entities", "كيان")], [nf(G.edges.length), L("رابطه", "links", "علاقة")], [nf(st.tl.length), L("نوع رابطه", "relation types", "نوع علاقة")], [nf(st.sites.length), L("پایگاه فعال در شبکه", "sites in network", "مواقع")]].forEach(function (k) { var b = h("div", "kb69-kpi"); b.appendChild(h("b", "", k[0])); b.appendChild(h("span", "", k[1])); kp.appendChild(b); });
    pane.appendChild(kp);
    var chips = h("div", "kb69-lens"); chips.setAttribute("role", "tablist");
    [["rank", L("قدرتمندترین نهادها", "Most connected", "الأكثر ترابطاً")], ["types", L("انواع رابطه", "Relation types", "أنواع العلاقات")], ["sites", L("پایگاه‌ها و بهره‌برداران", "Sites & operators", "المواقع والمشغلون")]].forEach(function (x) {
      var b = h("button", "kb69-chip", x[1]); b.type = "button"; b.setAttribute("aria-selected", String(lens === x[0])); b.addEventListener("click", function () { lens = x[0]; renderOverview(); }); chips.appendChild(b);
    });
    pane.appendChild(chips);
    var out = h("div", "kb69-lensbody");
    if (lens === "rank") {
      var top = st.ents.slice(0, 15), mx = Math.max.apply(null, top.map(function (x) { return st.deg[x.id] || 0; })) || 1;
      out.appendChild(h("p", "kb69-hint", L("نهادهایی که بیشترین رابطهٔ ثبت‌شده را دارند. روی هر ردیف بزنید تا درخت روابطش باز شود.", "Entities with the most recorded links. Tap a row to open its tree.", "الجهات الأكثر علاقات. اضغط لفتح شجرتها.")));
      top.forEach(function (x, i) { out.appendChild(barRow(i + 1, R.nodeName(x), R.nodeKind(x), st.deg[x.id] || 0, mx, PAL[0], function () { R.selectNode(x.id); setTab("tree"); })); });
    } else if (lens === "types") {
      var mx2 = st.types[st.tl[0]] || 1;
      out.appendChild(h("p", "kb69-hint", L("هر رنگ یک نوع رابطه است؛ همان رنگ در درخت روابط هم دیده می‌شود.", "Each colour is a relation type; the same colour is used in the relation tree.", "كل لون نوع علاقة، وهو نفسه في الشجرة.")));
      st.tl.forEach(function (t, i) { out.appendChild(barRow(i + 1, R.relationName(t), "", st.types[t], mx2, colorOf(t))); });
    } else {
      out.appendChild(h("p", "kb69-hint", L("هر پایگاه چند مأموریت ثبت‌شده دارد و کدام نهادها در آن‌ها بهره‌بردار درج شده‌اند. روی نام نهاد یا پایگاه بزنید.", "Each site’s recorded missions and the operators listed on them. Tap a name to explore it.", "لكل موقع مهامه المسجلة والمشغلون. اضغط على اسم للاستكشاف.")));
      st.sites.slice(0, 14).forEach(function (s) {
        var c = h("div", "kb69-site"), hd = h("button", "kb69-sh"); hd.type = "button"; hd.appendChild(h("b", "", R.nodeName(s.node))); hd.appendChild(h("span", "kb69-cnt", nf(s.missions) + " " + L("مأموریت", "missions", "مهمة")));
        hd.addEventListener("click", function () { R.selectNode(s.node.id); setTab("tree"); }); c.appendChild(hd);
        var cc = h("div", "kb69-chips"); s.ops.slice(0, 8).forEach(function (o) { if (!o.node) return; var b = h("button", "kb69-op", R.nodeName(o.node) + " · " + nf(o.n)); b.type = "button"; b.addEventListener("click", function () { R.selectNode(o.node.id); setTab("tree"); }); cc.appendChild(b); });
        if (!s.ops.length) cc.appendChild(h("small", "", L("بهره‌بردار ثبت‌شده ندارد", "No operator recorded", "لا مشغل مسجل")));
        c.appendChild(cc); out.appendChild(c);
      });
    }
    pane.appendChild(out);
    var bar = h("div", "kb69-bar sticky");
    var pdf = h("button", "kb69-btn gold", "⬇ " + L("گزارش کل شبکه (PDF)", "Full network report (PDF)", "تقرير الشبكة (PDF)")), csv = h("button", "kb69-btn", "⬇ CSV " + L("همهٔ روابط", "all links", "كل العلاقات")); pdf.type = csv.type = "button";
    pdf.addEventListener("click", function () { printReport(overviewReport(st)); }); csv.addEventListener("click", function () { saveCsv(G.edges, "keyban-network-all"); });
    bar.appendChild(pdf); bar.appendChild(csv); pane.appendChild(bar);
  }
  function barRow(i, name, sub, v, mx, col, fn) {
    var r = h(fn ? "button" : "div", "kb69-bar-row"); if (fn) { r.type = "button"; r.addEventListener("click", fn); }
    r.appendChild(h("span", "kb69-no", nf(i)));
    var m = h("span", "kb69-bm"); m.appendChild(h("b", "", name)); if (sub) m.appendChild(h("small", "", sub));
    var tr = h("span", "kb69-tr"), f = h("i", ""); f.style.width = Math.max(4, Math.round(100 * v / mx)) + "%"; f.style.background = col; tr.appendChild(f); m.appendChild(tr);
    r.appendChild(m); r.appendChild(h("span", "kb69-v", nf(v))); return r;
  }

  /* ---------- exports ---------- */
  function slug(s) { return String(s || "x").replace(/[^a-z0-9-]+/gi, "-").slice(0, 40); }
  function dlBlob(blob, name) { var a = D.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function saveCsv(edges, name) {
    var rows = [["from", "relation", "to", "source_type", "scope", "checked_on", "source_url"]];
    edges.forEach(function (e) { var a = R.state.nodeById.get(e.from_id), b = R.state.nodeById.get(e.to_id); rows.push([R.nodeName(a), R.relationName(e.relation_type), R.nodeName(b), e.source_kind === "catalogue_record" ? "keyban_catalogue" : "external", R.scopeName(e.scope), e.checked_on || "", e.source_url || ""]); });
    dlBlob(new Blob(["\ufeff" + rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(","); }).join("\n")], { type: "text/csv" }), name + ".csv");
  }
  function stampTxt() { try { return new Date().toLocaleString(lang() === "en" ? "en-GB" : lang() === "ar" ? "ar" : "fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", dateStyle: "long", timeStyle: "short" }) + " " + L("به وقت تهران", "Tehran time", "بتوقيت طهران"); } catch (e) { return ""; } }
  function tbl(head, rows) { return "<table><thead><tr>" + head.map(function (x) { return "<th>" + esc(x) + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }
  function entityReport(n, groups, types, all, ext) {
    var b = "<h1>" + esc(R.nodeName(n)) + "</h1><p class=m>" + esc(R.nodeKind(n) + (n.category ? " · " + R.categoryName(n.category) : "")) + "</p><p class=s>" + esc(sentence(n, all, types, groups, ext)) + "</p>";
    types.forEach(function (t) {
      b += "<h2>" + esc(R.relationName(t)) + " <small>(" + nf(groups[t].length) + ")</small></h2>" + tbl([L("مورد", "Entry", "العنصر"), L("نوع", "Type", "النوع"), L("منبع", "Source", "المصدر")], groups[t].map(function (e) {
        var o = other(e, n.id); return [esc(R.nodeName(o)), esc(R.nodeKind(o)), e.source_url ? '<a href="' + esc(e.source_url) + '">' + esc(e.source_url.replace(/^https?:\/\//, "").split("/")[0]) + "</a>" : esc(L("بانک کی‌بان", "KEYBAN bank", "بنك كيبان"))];
      }));
    });
    return { title: R.nodeName(n), body: b };
  }
  function overviewReport(st) {
    var G = graph(), b = "<h1>" + esc(L("گزارش شبکهٔ ارتباطی صنعت فضایی", "Space-industry relationship network report", "تقرير شبكة علاقات صناعة الفضاء")) + "</h1><p class=s>" + esc(L(nf(G.nodes.length) + " موجودیت و " + nf(G.edges.length) + " رابطه در " + nf(st.tl.length) + " نوع.", nf(G.nodes.length) + " entities and " + nf(G.edges.length) + " links in " + nf(st.tl.length) + " types.", nf(G.nodes.length) + " كيان و " + nf(G.edges.length) + " علاقة.")) + "</p>";
    b += "<h2>" + esc(L("۱۵ نهاد با بیشترین رابطه", "Top 15 most connected entities", "أكثر ١٥ جهة ترابطاً")) + "</h2>" + tbl(["#", L("نهاد", "Entity", "الجهة"), L("نوع", "Type", "النوع"), L("رابطه", "Links", "علاقات")], st.ents.slice(0, 15).map(function (x, i) { return [nf(i + 1), esc(R.nodeName(x)), esc(R.nodeKind(x)), nf(st.deg[x.id] || 0)]; }));
    b += "<h2>" + esc(L("انواع رابطه", "Relation types", "أنواع العلاقات")) + "</h2>" + tbl([L("نوع", "Type", "النوع"), L("تعداد", "Count", "العدد")], st.tl.map(function (t) { return [esc(R.relationName(t)), nf(st.types[t])]; }));
    b += "<h2>" + esc(L("پایگاه‌ها و بهره‌برداران ثبت‌شده", "Sites and listed operators", "المواقع والمشغلون")) + "</h2>" + tbl([L("پایگاه", "Site", "الموقع"), L("مأموریت", "Missions", "المهام"), L("بهره‌برداران", "Operators", "المشغلون")], st.sites.slice(0, 20).map(function (s) { return [esc(R.nodeName(s.node)), nf(s.missions), esc(s.ops.slice(0, 6).map(function (o) { return o.node ? R.nodeName(o.node) : ""; }).join("، "))]; }));
    return { title: L("گزارش شبکهٔ صنعت فضایی", "Network report", "تقرير الشبكة"), body: b };
  }
  function printReport(rp) {
    var FONT = ""; try { FONT = new URL("assets/fonts/Vazirmatn-Regular.woff2", W.location.href).href; } catch (e) {}
    var rtl = lang() !== "en";
    var html = '<!doctype html><html lang="' + lang() + '" dir="' + (rtl ? "rtl" : "ltr") + '"><head><meta charset="utf-8"><title>' + esc(rp.title) + ' — KEYBAN</title><style>@font-face{font-family:Vz;src:url(' + FONT + ') format("woff2")}' +
      "*{box-sizing:border-box}body{font-family:Vz,Vazirmatn,Tahoma,sans-serif;color:#13232d;margin:0;padding:28px 34px;line-height:1.9;font-size:12.5px}.top{display:flex;justify-content:space-between;border-bottom:3px solid #007d91;padding-bottom:8px;margin-bottom:14px}.top b{color:#007d91;font-size:18px}.top span{color:#6b7f8b;font-size:11px}" +
      "h1{font-size:22px;color:#0b4f5c;margin:6px 0}h2{font-size:15px;color:#0b4f5c;border-inline-start:4px solid #ebb40f;padding-inline-start:8px;margin:18px 0 6px;page-break-after:avoid}h2 small{color:#6b7f8b}p.m{color:#6b7f8b;margin:0}p.s{background:#eef6f8;border-radius:8px;padding:8px 12px}" +
      "table{border-collapse:collapse;width:100%;margin:4px 0}td,th{border:1px solid #d5e2e6;padding:4px 8px;text-align:start;vertical-align:top}th{background:#eef6f8}tr{page-break-inside:avoid}a{color:#007d91}.f{margin-top:22px;border-top:1px solid #d5e2e6;padding-top:8px;color:#6b7f8b;font-size:10.5px}@page{size:A4;margin:14mm}@media print{body{padding:0}}</style></head><body>" +
      '<div class="top"><b>KEYBAN · ' + esc(L("کی‌بان", "Space industry atlas", "كيبان")) + "</b><span>" + esc(L("تاریخ تهیه: ", "Generated: ", "تاريخ الإعداد: ") + stampTxt()) + "</span></div>" + rp.body +
      '<div class="f">' + esc(L("منبع: شبکهٔ گزیدهٔ روابط اطلس کی‌بان (اسپاش). پوشش کامل صنعت را ادعا نمی‌کند؛ پیوندهای «بانک کی‌بان» به‌تنهایی همکاری یا مالکیت را ثابت نمی‌کنند.", "Source: KEYBAN selected relationship network (Espash). It does not claim full industry coverage; “KEYBAN bank” links alone do not prove collaboration or ownership.", "المصدر: شبكة علاقات كيبان المختارة (اسپاش). لا تدّعي التغطية الكاملة.")) + '</div><script>window.onload=function(){setTimeout(function(){window.print()},700)}<\/script></body></html>';
    var w = W.open("", "_blank");
    if (w) { w.document.open(); w.document.write(html); w.document.close(); } else dlBlob(new Blob([html], { type: "text/html" }), "keyban-network-report.html");
  }

  /* ---------- boot ---------- */
  function tryBuild() { if (W.KEYBAN_REL && W.KEYBAN_REL.state.graph && !built) { R = W.KEYBAN_REL; build(); } }
  D.addEventListener("kbrel:update", function () { if (!R && W.KEYBAN_REL) { R = W.KEYBAN_REL; } if (!built && R && R.state.graph) build(); }, true);
  var trg = D.getElementById("raspehrRelationsBtn");
  if (trg) trg.addEventListener("click", function () { setTimeout(tryBuild, 400); setTimeout(tryBuild, 1500); });
  W.KEYBAN_NET69 = { setTab: function (t) { tryBuild(); if (built) setTab(t); } };
})(window);
