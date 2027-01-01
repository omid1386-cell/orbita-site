/* Keyban V73: profile tab bars never scroll sideways. At most 4 tabs are shown;
   the rest sit in a "more" list. Original tab buttons keep working (we click them). */
(function () {
  "use strict";
  var MAX = 4;
  function lang() { var l = ""; try { l = localStorage.getItem("orbita_lang") || ""; } catch (e) {} l = l || document.documentElement.lang || "fa"; return /^ar/.test(l) ? "ar" : (/^en/.test(l) ? "en" : "fa"); }
  var MORE = { fa: "بیشتر", en: "More", ar: "المزيد" };
  function build(bar) {
    if (bar.__kbm) return;
    var btns = [].slice.call(bar.children).filter(function (b) { return b.classList && b.classList.contains("site-tab-btn"); });
    if (btns.length <= MAX) return;
    bar.__kbm = 1; bar.classList.add("kb-tabs4");
    var vis = btns.slice(0, MAX - 1), hid = btns.slice(MAX - 1), L = lang();
    var more = document.createElement("button"); more.type = "button"; more.className = "site-tab-btn kb-more"; more.setAttribute("aria-expanded", "false");
    var lab = document.createElement("span"); lab.textContent = MORE[L] + " ▾"; more.appendChild(lab);
    bar.insertBefore(more, hid[0]); hid.forEach(function (b) { b.classList.add("kb-hid"); });
    var list = document.createElement("div"); list.className = "kb-more-list"; list.hidden = true;
    hid.forEach(function (b) {
      var it = document.createElement("button"); it.type = "button"; it.className = "kb-more-item"; it.textContent = b.textContent.trim();
      it.onclick = function () { b.click(); list.hidden = true; more.setAttribute("aria-expanded", "false"); sync(); };
      list.appendChild(it);
    });
    bar.parentNode.insertBefore(list, bar.nextSibling);
    more.onclick = function () { list.hidden = !list.hidden; more.setAttribute("aria-expanded", String(!list.hidden)); };
    function sync() {
      var a = hid.filter(function (b) { return b.classList.contains("active"); })[0];
      more.classList.toggle("active", !!a);
      lab.textContent = (a ? a.textContent.trim() : MORE[L]) + " ▾";
    }
    var mo = new MutationObserver(sync); hid.concat(vis).forEach(function (b) { mo.observe(b, { attributes: true, attributeFilter: ["class"] }); });
    
  }
  function fit(b) {
    var t = b.firstElementChild && b.classList.contains("kb-more") ? b.firstElementChild : b; if (!t) return;
    b.style.removeProperty("font-size"); var fs = parseFloat(getComputedStyle(b).fontSize) || 12, n = 0;
    while (b.scrollWidth > b.clientWidth + 0.5 && fs > 9 && n++ < 30) { fs -= 0.5; b.style.setProperty("font-size", fs + "px", "important"); }
  }
  var pend = false;
  function scan() { pend = false; document.querySelectorAll("#detailBody .site-tabs").forEach(build); }
  function sched() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(scan); } }
  function init() { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); window.addEventListener("resize", sched); sched(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
