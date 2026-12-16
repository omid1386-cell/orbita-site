/* RASPEHR Stage 2: accessible 3D desktop dossier expansion, nonintrusive to mobile sheet. */
(function () {
  'use strict';
  function boot() {
    var overlay = document.getElementById('dossierOverlay');
    var head = overlay && overlay.querySelector('.stage4-dossier-head');
    var close = document.getElementById('dossierClose');
    if (!overlay || !head || !close || document.getElementById('rs3dDossierExpand')) return;
    var button = document.createElement('button');
    button.id = 'rs3dDossierExpand';
    button.type = 'button';
    button.setAttribute('aria-controls', 'dossierFrame');
    head.insertBefore(button, close);
    var mq = window.matchMedia('(min-width: 761px)');
    function lang() { var x = document.documentElement.lang || 'fa'; try {x = localStorage.getItem('orbita_lang') || x;} catch (_) {} return x; }
    function label() {
      var expanded = overlay.classList.contains('rs-dossier-expanded');
      button.textContent = expanded ? '↙' : '⛶';
      button.setAttribute('aria-expanded', String(expanded));
      var l = lang();
      var title = l === 'en' ? (expanded ? 'Restore dossier size' : 'Expand dossier') :
        l === 'ar' ? (expanded ? 'استعادة حجم الملف' : 'تكبير الملف') :
        (expanded ? 'بازگشت به اندازه عادی شناسنامه' : 'نمایش تمام‌صفحه شناسنامه');
      button.setAttribute('aria-label', title); button.title = title;
    }
    function resizeFrame() {
      var frame = document.getElementById('dossierFrame');
      try {
        var body = frame && frame.contentDocument && frame.contentDocument.getElementById('detailBody');
        if (body) body.style.maxWidth = overlay.classList.contains('rs-dossier-expanded') ? '1440px' : '';
      } catch (_) { /* Cross-origin frames must remain unmodified. */ }
      window.dispatchEvent(new Event('resize'));
    }
    var frame = document.getElementById('dossierFrame');
    if (frame) frame.addEventListener('load', resizeFrame);
    function setExpanded(value) {
      if (value && (!mq.matches || overlay.hidden || overlay.classList.contains('stage4-dossier-prewarm'))) return;
      if (overlay.classList.contains('rs-dossier-expanded') === !!value) return;
      overlay.classList.toggle('rs-dossier-expanded', !!value);
      label(); resizeFrame();
    }
    button.addEventListener('click', function () { setExpanded(!overlay.classList.contains('rs-dossier-expanded')); });
    close.addEventListener('click', function () { setExpanded(false); });
    new MutationObserver(function () {
      if (overlay.hidden || overlay.classList.contains('stage4-dossier-prewarm')) setExpanded(false);
      label();
    }).observe(overlay, {attributes: true, attributeFilter: ['hidden', 'class']});
    function onMQ(e) { if (!e.matches) setExpanded(false); }
    if (mq.addEventListener) mq.addEventListener('change', onMQ);
    else if (mq.addListener) mq.addListener(onMQ);
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !overlay.classList.contains('rs-dossier-expanded')) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault(); event.stopImmediatePropagation();
      setExpanded(false); button.focus();
    }, true);
    label();
    window.RASPEHR_3D_DOSSIER_EXPAND = {setExpanded: setExpanded, isExpanded: function () {return overlay.classList.contains('rs-dossier-expanded');}};
    window.RASPEHR_STEP2_3D_CONTROLS = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once: true});
  else boot();
})();
