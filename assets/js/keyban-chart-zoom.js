/* Keyban chart zoom (v73): tap / click any chart inside a profile -> full-screen viewer with zoom in/out, drag-to-pan, pinch, wheel.
   Works for: SVG charts (.sp70-svg), donuts (.sp70-dn), HTML bar charts (.site-chart-box). Phone + desktop. */
(function () {
  'use strict';
  if (window.KEYBAN_CHART_ZOOM) return;
  var D = document, SEL = 'svg.sp70-svg, .sp70-dn, .site-chart-box';
  function lang() { var l = ''; try { l = localStorage.getItem('orbita_lang') || ''; } catch (e) {} l = l || D.documentElement.lang || 'fa'; return ['fa', 'en', 'ar'].indexOf(l) > -1 ? l : 'fa'; }
  function T(fa, en, ar) { var l = lang(); return l === 'fa' ? fa : l === 'ar' ? ar : en; }
  var css = '.kbz-w{position:relative;display:block}.kbz-w.kbz-flex{display:block}' +
    '.kbz-b{position:absolute;top:4px;inset-inline-end:4px;z-index:2;width:30px;height:30px;border-radius:8px;border:1px solid var(--line,#456);background:color-mix(in srgb,var(--bg2,#0b1d2d) 88%,transparent);color:var(--accent-tx,#7dd3fc);font-size:16px;line-height:1;cursor:zoom-in;display:flex;align-items:center;justify-content:center;opacity:.75;padding:0}' +
    '.kbz-w:hover>.kbz-b,.kbz-b:focus-visible{opacity:1}.kbz-w>svg,.kbz-w>.sp70-dn,.kbz-w>.site-chart-box{cursor:zoom-in}' +
    '@media(hover:none){.kbz-b{opacity:.95;width:34px;height:34px}}' +
    '#kbzModal{position:fixed;inset:0;z-index:2147483000;background:rgba(3,10,18,.985);display:none;flex-direction:column;-webkit-user-select:none;user-select:none}#kbzModal.open{display:flex}' +
    '.kbz-bar{display:flex;align-items:center;gap:8px;padding:10px 12px;color:#e6f1fa;font:600 13px/1.3 system-ui,sans-serif;flex:none}.kbz-ttl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.kbz-bar button{min-width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer;padding:0 10px;touch-action:manipulation}.kbz-bar button:hover{background:rgba(255,255,255,.18)}' +
    '.kbz-pct{min-width:48px;text-align:center;font-size:12px;opacity:.85}' +
    '.kbz-view{flex:1;min-height:0;overflow:hidden;position:relative;touch-action:none;cursor:grab}.kbz-view.drag{cursor:grabbing}' +
    '.kbz-stage{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;background:#0b1d2d;border-radius:12px;padding:14px;color:#dbe8f4;direction:ltr}' +
    '.kbz-stage svg{display:block;width:100%;height:auto}.kbz-stage .site-chart-bars{min-height:260px}.kbz-hint{position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#9fb6c9;font:12px system-ui,sans-serif;pointer-events:none}';
  var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);

  var M, view, stage, pctEl, ttl, S = 1, X = 0, Y = 0, BASE = 1, fitW = 0, fitH = 0, ptrs = {}, last = null;
  function build() {
    if (M) return;
    M = D.createElement('div'); M.id = 'kbzModal'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
    M.innerHTML = '<div class="kbz-bar"><span class="kbz-ttl"></span><button type="button" data-z="out" aria-label="−">−</button><span class="kbz-pct">100%</span><button type="button" data-z="in" aria-label="+">+</button><button type="button" data-z="fit" aria-label="reset">⟲</button><button type="button" data-z="x" aria-label="close">✕</button></div><div class="kbz-view"><div class="kbz-stage"></div><div class="kbz-hint"></div></div>';
    D.body.appendChild(M);
    view = M.querySelector('.kbz-view'); stage = M.querySelector('.kbz-stage'); pctEl = M.querySelector('.kbz-pct'); ttl = M.querySelector('.kbz-ttl');
    M.querySelector('.kbz-hint').textContent = T('با دو انگشت یا چرخ ماوس بزرگ/کوچک کنید؛ برای جابه‌جایی بکشید', 'Pinch or scroll to zoom, drag to pan', 'قرّب بإصبعين أو بعجلة الفأرة، واسحب للتحريك');
    M.addEventListener('click', function (e) {
      var z = e.target.closest && e.target.closest('[data-z]'); if (!z) return;
      var k = z.getAttribute('data-z'); if (k === 'x') close(); else if (k === 'fit') fit(); else zoomAt(view.clientWidth / 2, view.clientHeight / 2, k === 'in' ? 1.35 : 1 / 1.35);
    });
    view.addEventListener('wheel', function (e) { e.preventDefault(); var r = view.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    view.addEventListener('dblclick', function (e) { var r = view.getBoundingClientRect(); if (S > BASE * 1.05) fit(); else zoomAt(e.clientX - r.left, e.clientY - r.top, 2.2); });
    view.addEventListener('pointerdown', function (e) { view.setPointerCapture && view.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; last = null; view.classList.add('drag'); });
    view.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId]; if (!p) return;
      var ids = Object.keys(ptrs);
      if (ids.length === 2) {
        var o = ptrs[ids[0] === String(e.pointerId) ? ids[1] : ids[0]], d0 = Math.hypot(p.x - o.x, p.y - o.y);
        p.x = e.clientX; p.y = e.clientY;
        var d1 = Math.hypot(p.x - o.x, p.y - o.y), r = view.getBoundingClientRect();
        if (d0 > 0) zoomAt((p.x + o.x) / 2 - r.left, (p.y + o.y) / 2 - r.top, d1 / d0);
      } else { X += e.clientX - p.x; Y += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; clamp(); apply(); }
    });
    var up = function (e) { delete ptrs[e.pointerId]; if (!Object.keys(ptrs).length) view.classList.remove('drag'); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    D.addEventListener('keydown', function (e) { if (!M.classList.contains('open')) return; if (e.key === 'Escape') close(); else if (e.key === '+' || e.key === '=') zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1.2); else if (e.key === '-') zoomAt(view.clientWidth / 2, view.clientHeight / 2, 1 / 1.2); else if (e.key === '0') fit(); });
    window.addEventListener('resize', function () { if (M.classList.contains('open')) fit(); });
  }
  function apply() { stage.style.transform = 'translate(' + X + 'px,' + Y + 'px) scale(' + S + ')'; pctEl.textContent = Math.round(S / BASE * 100) + '%'; }
  function clamp() {
    var w = fitW * S, h = fitH * S, vw = view.clientWidth, vh = view.clientHeight;
    X = w <= vw ? (vw - w) / 2 : Math.min(40, Math.max(vw - w - 40, X));
    Y = h <= vh ? (vh - h) / 2 : Math.min(40, Math.max(vh - h - 40, Y));
  }
  function zoomAt(cx, cy, f) {
    var ns = Math.min(BASE * 12, Math.max(BASE * 0.6, S * f)); f = ns / S;
    X = cx - (cx - X) * f; Y = cy - (cy - Y) * f; S = ns; clamp(); apply();
  }
  function fit() {
    var vw = view.clientWidth, vh = view.clientHeight;
    stage.style.width = 'auto'; stage.style.width = Math.max(320, Math.min(vw - 16, 1400)) + 'px';
    fitW = stage.offsetWidth; fitH = stage.offsetHeight;
    var k = Math.min((vw - 16) / fitW, (vh - 16) / fitH); if (!isFinite(k) || k <= 0) k = 1;
    BASE = S = Math.min(k, 1.0) < k ? Math.min(k, 3) : Math.min(k, 3);
    if (BASE < 0.3) BASE = S = 0.3;
    clamp(); apply();
    if (vw < 600 && fitW / fitH > 1.8) { S = BASE * 2.3; X = vw - fitW * S - 8; clamp(); apply(); }  /* phones: start enlarged on the newest data, pan back for older years */
  }
  function open(el) {
    build();
    var card = el.closest('.sp70-card, .site-chart-box, section') || el, h = card.querySelector && card.querySelector('h3, .site-chart-head span');
    ttl.textContent = h ? h.textContent.trim() : T('نمودار', 'Chart', 'مخطط');
    var c = el.cloneNode(true); c.classList.remove('kbz-src');
    c.querySelectorAll('.kbz-b').forEach(function (b) { b.remove(); });
    stage.innerHTML = ''; stage.appendChild(c);
    if (c.tagName && c.tagName.toLowerCase() !== 'svg' && !c.querySelector('svg')) stage.style.minWidth = '560px'; else stage.style.minWidth = '';
    M.classList.add('open'); D.documentElement.style.overflow = 'hidden';
    var sv = c.tagName.toLowerCase() === 'svg' ? c : c.querySelector('svg');
    if (c.classList && c.classList.contains('sp70-dn') && sv) { sv.style.width = '240px'; sv.style.height = '240px'; }
    requestAnimationFrame(fit);
  }
  function close() { hideTip(); if (M) { M.classList.remove('open'); stage.innerHTML = ''; D.documentElement.style.overflow = ''; } }
  function decorate(root) {
    (root || D).querySelectorAll(SEL).forEach(function (el) {
      if (el.closest('#kbzModal') || el.__kbz) return; el.__kbz = 1;
      var w = el.parentNode;
      if (!(w && w.classList && w.classList.contains('kbz-w'))) {
        w = D.createElement('span'); w.className = 'kbz-w'; el.parentNode.insertBefore(w, el); w.appendChild(el);
        if (el.classList.contains('sp70-dn')) w.style.display = 'block';
      }
      var b = D.createElement('button'); b.type = 'button'; b.className = 'kbz-b'; b.textContent = '⤢'; b.setAttribute('aria-label', T('بزرگ‌نمایی نمودار', 'Enlarge chart', 'تكبير المخطط'));
      w.appendChild(b);
      var go = function (e) { e.preventDefault(); e.stopPropagation(); open(el); };
      b.addEventListener('click', go); el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a,button')) return; go(e); });
    });
  }

  /* ---------- hover / tap value tooltip (v73) ---------- */
  var TIPSEL = 'svg.sp70-svg rect, svg.sp70-svg circle, .sp70-dn svg path, .sp70-dn svg circle, .site-bar-col', tip, hl = null;
  var tcss = '#kbzTip{position:fixed;z-index:2147483600;pointer-events:none;display:none;max-width:260px;padding:6px 10px;border-radius:8px;background:#06121d;color:#f2f8fd;border:1px solid rgba(125,211,252,.55);font:600 12.5px/1.45 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);direction:auto;white-space:pre-line}' +
    '.kbz-hl{filter:brightness(1.4) drop-shadow(0 0 3px rgba(255,255,255,.65))}.site-bar-col.kbz-hl{filter:none}.site-bar-col.kbz-hl .site-bar-fill{filter:brightness(1.4) drop-shadow(0 0 3px rgba(255,255,255,.6))}' +
    'svg.sp70-svg rect,.sp70-dn svg path,.sp70-dn svg circle,.site-bar-col{cursor:crosshair}';
  var ts = D.createElement('style'); ts.textContent = tcss; D.head.appendChild(ts);
  function tipText(el) {
    if (el.getAttribute('data-tip')) return el.getAttribute('data-tip');
    var t = el.tagName.toLowerCase() === 'rect' || el.tagName.toLowerCase() === 'circle' || el.tagName.toLowerCase() === 'path' ? el.querySelector(':scope > title') : null, txt = '';
    if (t) { txt = t.textContent.trim(); t.remove(); }
    else if (el.classList.contains('site-bar-col')) {
      var v = el.querySelector('.site-bar-val'), l = el.querySelector('.site-bar-lbl'); txt = ((l ? l.textContent : '') + (v ? ' · ' + v.textContent : '')).trim();
    } else if (el.closest('.sp70-dn')) {
      var col = (el.getAttribute('stroke') || '').toLowerCase(), box = el.closest('.sp70-dn'), r = '';
      box.querySelectorAll('.sp70-leg span').forEach(function (sp) { var i = sp.querySelector('i'); if (i && (i.style.background || '').replace(/\s/g, '').toLowerCase().indexOf(col.replace(/\s/g, '')) > -1 || (i && rgbHex(i.style.backgroundColor) === col)) r = sp.textContent.trim(); });
      txt = r;
    }
    if (txt) el.setAttribute('data-tip', txt);
    return txt;
  }
  function rgbHex(c) { var m = /rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + [1, 2, 3].map(function (i) { return ('0' + (+m[i]).toString(16)).slice(-2); }).join('') : ''; }
  function hideTip() { if (tip) tip.style.display = 'none'; if (hl) { hl.classList.remove('kbz-hl'); hl = null; } }
  function showTip(el, x, y) {
    var txt = tipText(el); if (!txt) return hideTip();
    if (!tip) { tip = D.createElement('div'); tip.id = 'kbzTip'; D.body.appendChild(tip); }
    if (hl !== el) { if (hl) hl.classList.remove('kbz-hl'); hl = el; el.classList.add('kbz-hl'); }
    tip.textContent = txt; tip.dir = lang() === 'en' ? 'ltr' : 'rtl'; tip.style.display = 'block';
    var w = tip.offsetWidth, h = tip.offsetHeight, nx = x + 14, ny = y - h - 12;
    if (nx + w > innerWidth - 6) nx = x - w - 14; if (nx < 6) nx = 6; if (ny < 6) ny = y + 18;
    tip.style.left = nx + 'px'; tip.style.top = ny + 'px';
  }
  function targetAt(x, y) { var e = D.elementFromPoint(x, y); return e && e.closest ? e.closest(TIPSEL) : null; }
  D.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (e.buttons) return hideTip();
    var t = targetAt(e.clientX, e.clientY); if (t) showTip(t, e.clientX, e.clientY); else hideTip();
  }, true);
  var tdn = null;
  D.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') tdn = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  D.addEventListener('pointerup', function (e) {
    if (e.pointerType !== 'touch' || !tdn) return;
    var moved = Math.hypot(e.clientX - tdn.x, e.clientY - tdn.y) > 8; tdn = null; if (moved) return;
    if (!(M && M.classList.contains('open'))) return;   /* on phones a tap on the inline chart opens the viewer; inside the viewer a tap reads a value */
    var t = targetAt(e.clientX, e.clientY); if (t) showTip(t, e.clientX, e.clientY); else hideTip();
  }, true);
  D.addEventListener('scroll', hideTip, true);
  D.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.pointerType !== 'touch') hideTip(); });
  var pend = 0;
  new MutationObserver(function () { if (pend) return; pend = setTimeout(function () { pend = 0; decorate(D); }, 120); }).observe(D.documentElement, { childList: true, subtree: true });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { decorate(D); }); else decorate(D);
  window.KEYBAN_CHART_ZOOM = { open: open, close: close, decorate: decorate };
})();
