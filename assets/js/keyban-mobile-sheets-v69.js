/* KEYBAN v69: phone layout for the industrial search and infrastructure bank —
   keyword always visible, extra filters behind one button, results as a full list, details as a bottom sheet. */
(function (W) {
  "use strict";
  var D = W.document, mq = W.matchMedia("(max-width:700px)");
  function lang() { return (D.documentElement.lang || "fa").slice(0, 2); }
  function L(fa, en, ar) { var l = lang(); return l === "ar" ? ar : l === "en" ? en : fa; }
  function setup(cfg) {
    var dlg = D.getElementById(cfg.dialog); if (!dlg) return;
    var filters = dlg.querySelector(cfg.filters); if (!filters) return;
    dlg.classList.add("kb69-m");
    /* mark the controls that fold away on phones */
    var main = filters.querySelector(cfg.main);
    filters.querySelectorAll(".rsis-control,.rsif-control").forEach(function (c) { if (c !== main) c.classList.add("kb69-fx"); });
    if (cfg.extra) dlg.querySelectorAll(cfg.extra).forEach(function (c) { c.classList.add("kb69-fx"); });
    var tg = D.createElement("button"); tg.type = "button"; tg.className = "kb69-ftoggle"; tg.setAttribute("aria-expanded", "false");
    var lab = D.createElement("span"), badge = D.createElement("b"); badge.className = "kb69-fbadge"; badge.hidden = true;
    tg.appendChild(D.createTextNode("⚙ ")); tg.appendChild(lab); tg.appendChild(badge);
    filters.insertAdjacentElement("afterend", tg);
    function paint() {
      lab.textContent = L("فیلترهای بیشتر", "More filters", "مزيد من المرشحات");
      var n = 0; dlg.querySelectorAll(".kb69-fx select").forEach(function (s) { if (s.value && s.value !== "all" && s.value !== "relevance" && s.value !== "broad") n++; });
      dlg.querySelectorAll(".kb69-fx input").forEach(function (i) { if (i.value.trim()) n++; });
      badge.hidden = !n; badge.textContent = String(n);
    }
    tg.addEventListener("click", function () { var o = dlg.classList.toggle("kb69-fopen"); tg.setAttribute("aria-expanded", String(o)); });
    dlg.addEventListener("change", paint); dlg.addEventListener("input", paint); paint();
    new MutationObserver(paint).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });
    /* detail bottom sheet */
    var pane = dlg.querySelector(cfg.detailPane), results = dlg.querySelector(cfg.results);
    var bk = D.createElement("button"); bk.type = "button"; bk.className = "kb69-sheet-back";
    function back() { dlg.classList.remove("kb69-sheet"); }
    bk.addEventListener("click", back); pane.insertBefore(bk, pane.firstChild);
    function bkPaint() { bk.textContent = "← " + L("بازگشت به نتایج", "Back to results", "العودة إلى النتائج"); }
    bkPaint(); new MutationObserver(bkPaint).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });
    results.addEventListener("click", function (e) { if (mq.matches && e.target.closest(cfg.item)) { dlg.classList.add("kb69-sheet"); var d = pane.querySelector(cfg.detail); setTimeout(function () { if (d) d.scrollTop = 0; }, 30); } });
    dlg.addEventListener("close", function () { dlg.classList.remove("kb69-sheet", "kb69-fopen"); tg.setAttribute("aria-expanded", "false"); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && dlg.classList.contains("kb69-sheet") && dlg.open) { e.preventDefault(); back(); } }, true);
  }
  function boot() {
    setup({ dialog: "rsis-dialog", filters: ".rsis-filters", main: ".rsis-keyword", extra: ".rsis-secondary-filters .rsis-control,#rsis-product-suggest", detailPane: ".rsis-detail-pane", results: "#rsis-results", item: ".rsis-result", detail: ".rsis-detail" });
    setup({ dialog: "rsif-dialog", filters: ".rsif-filters", main: ".rsif-search", extra: "", detailPane: ".rsif-detail-pane", results: "#rsif-list", item: ".rsif-result", detail: ".rsif-detail" });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
