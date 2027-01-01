/* Keyban V73: profile titles stay on ONE line — never wrapped, never cut with "…".
   The font shrinks (down to a floor) until the whole name fits its box. */
(function () {
  "use strict";
  var SEL = "#detailBody .d-title, .sp70 .sp70-title, .kb-fit-title";
  var MIN = 9.5, busy = false, pending = false;
  function fit(el) {
    if (!el || !el.isConnected) return;
    el.style.removeProperty("font-size");
    el.classList.add("kb-fit");
    var box = el.clientWidth;
    if (!box) return;
    var fs = parseFloat(getComputedStyle(el).fontSize) || 18, n = 0;
    while (el.scrollWidth > box + 0.5 && fs > MIN && n++ < 60) {
      fs -= 0.5;
      el.style.setProperty("font-size", fs + "px", "important");
    }
    if (el.scrollWidth > box + 0.5) el.setAttribute("data-kbfit", "min");
    else el.removeAttribute("data-kbfit");
  }
  function run() {
    pending = false; busy = true;
    try { document.querySelectorAll(SEL).forEach(fit); } catch (e) {}
    busy = false;
  }
  function sched() { if (pending) return; pending = true; (window.requestAnimationFrame || setTimeout)(run); }
  function init() {
    var mo = new MutationObserver(function () { if (!busy) sched(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", sched);
    window.addEventListener("orientationchange", sched);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched);
    document.addEventListener("click", function () { setTimeout(sched, 60); }, true);
    sched();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
