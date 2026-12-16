/* RASPEHR: Step 2 fixes existing Step 1 desktop dossier expansion without changing entity data. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;

  function boot() {
    var panel = document.getElementById('detail');
    var body = document.getElementById('detailBody');
    var close = document.getElementById('detailClose');
    if (!panel || !body || !close || panel.querySelector('.rs-dossier-controls')) return;

    // The controls MUST NOT float over the logo or live in a scrolling content card.
    // Re-parent the existing close button; its ID and event listeners are preserved.
    var toolbar = document.createElement('div');
    toolbar.className = 'rs-dossier-controls';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Dossier controls');
    panel.insertBefore(toolbar, body);

    var button = panel.querySelector('.rs-dossier-expand-btn');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'rs-dossier-expand-btn';
      button.setAttribute('aria-controls', 'detailBody');
    }
    toolbar.appendChild(button);
    toolbar.appendChild(close);
    var mq = window.matchMedia('(min-width: 761px)');

    function currentLang() {
      var lang = null;
      try { lang = window.localStorage.getItem('orbita_lang'); } catch (_) {}
      return lang || document.documentElement.lang || 'fa';
    }
    function label() {
      var lang = currentLang();
      var expanded = panel.classList.contains('rs-dossier-expanded');
      var title = lang === 'en' ? (expanded ? 'Restore dossier size' : 'Expand dossier') :
        lang === 'ar' ? (expanded ? 'استعادة حجم الملف' : 'تكبير الملف') :
        (expanded ? 'بازگشت به اندازه عادی' : 'نمایش تمام‌صفحه شناسنامه');
      button.title = title;
      button.setAttribute('aria-label', title);
      button.textContent = expanded ? '↙' : '⛶';
      button.setAttribute('aria-expanded', String(expanded));
      toolbar.setAttribute('aria-label', lang === 'en' ? 'Dossier controls' :
        lang === 'ar' ? 'أزرار الملف' : 'کنترل‌های شناسنامه');
    }
    function setExpanded(value) {
      if (value && (!mq.matches || !panel.classList.contains('open'))) return;
      var desired = !!value;
      if (panel.classList.contains('rs-dossier-expanded') === desired) return;
      var previousScroll = panel.scrollTop;
      panel.classList.toggle('rs-dossier-expanded', desired);
      panel.scrollTop = previousScroll;
      label();
      window.dispatchEvent(new Event('resize'));
    }
    button.addEventListener('click', function () {
      setExpanded(!panel.classList.contains('rs-dossier-expanded'));
    });
    // Preserve regular close behavior and normalize the expansion state.
    close.addEventListener('click', function () { setExpanded(false); });
    var observer = new MutationObserver(function () {
      if (!panel.classList.contains('open')) setExpanded(false);
      label();
    });
    observer.observe(panel, {attributes: true, attributeFilter: ['class']});
    function onMQ(e) { if (!e.matches) setExpanded(false); }
    if (mq.addEventListener) mq.addEventListener('change', onMQ);
    else if (mq.addListener) mq.addListener(onMQ);
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !panel.classList.contains('rs-dossier-expanded')) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault(); event.stopImmediatePropagation();
      setExpanded(false); button.focus();
    }, true);
    label();
    window.RASPEHR_DOSSIER_EXPAND = {
      setExpanded: setExpanded,
      isExpanded: function () { return panel.classList.contains('rs-dossier-expanded'); }
    };
    window.RASPEHR_STEP2_DOSSIER_CONTROLS = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once: true});
  else boot();
})();
