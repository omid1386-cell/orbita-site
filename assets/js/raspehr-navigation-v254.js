/* RASPEHR UX V2.5.4 — navigation only. Original modal action buttons are reused. */
(function () {
  'use strict';
  if (window.RASPEHR_PROFILE_EMBEDDED) return;
  var doc = document;
  var groups = {
    map: { button: doc.getElementById('rsnavMapToggle'), menu: doc.getElementById('rsnavMapMenu') },
    missions: { button: doc.getElementById('rsnavMissionsToggle'), menu: doc.getElementById('rsnavMissionsMenu') },
    research: { button: doc.getElementById('rsnavResearchToggle'), menu: doc.getElementById('rsnavResearchMenu') },
    more: { button: null, menu: doc.getElementById('rsnavMoreMenu') }
  };
  var bottom = doc.getElementById('rsnavMobile');
  var searchButton = doc.getElementById('rsnavGlobalSearch');
  var backdrop = doc.createElement('div');
  backdrop.className = 'rsnav-backdrop';
  backdrop.id = 'rsnavBackdrop';
  backdrop.hidden = true;
  doc.body.appendChild(backdrop);
  var openGroup = null;
  function smallScreen() { return window.matchMedia('(max-width: 820px)').matches; }
  function mobileTrigger(name) {
    return bottom && bottom.querySelector('[data-rsnav-action="' + name + '"]');
  }
  function setLabels() {
    var code = (doc.documentElement.lang || 'fa').split('-')[0];
    if (['fa','en','ar'].indexOf(code) < 0) code = 'en';
    doc.querySelectorAll('[data-rsnav-' + code + ']').forEach(function (element) {
      element.textContent = element.getAttribute('data-rsnav-' + code);
    });
    if (searchButton) {
      var label = searchButton.querySelector('span');
      if (label) label.textContent = code === 'fa' ? 'جست‌وجو در اطلس...' : code === 'ar' ? 'البحث في الأطلس...' : 'Search the atlas...';
      searchButton.setAttribute('aria-label', code === 'fa' ? 'جست‌وجوی سراسری در رسپهر' : code === 'ar' ? 'بحث شامل في راسبهر' : 'Global atlas search');
    }
  }
  function closeMenus(restoreFocus) {
    var focus = openGroup && (smallScreen() ? mobileTrigger(openGroup) : groups[openGroup].button);
    Object.keys(groups).forEach(function (key) {
      var g = groups[key];
      if (g.menu) g.menu.hidden = true;
      if (g.button) g.button.setAttribute('aria-expanded', 'false');
      var mb = mobileTrigger(key);
      if (mb) mb.setAttribute('aria-expanded', 'false');
    });
    openGroup = null;
    backdrop.hidden = true;
    doc.body.classList.remove('rsnav-menu-open');
    if (restoreFocus && focus) focus.focus();
  }
  function toggleMenu(name) {
    if (openGroup === name) { closeMenus(true); return; }
    closeMenus(false);
    var g = groups[name];
    if (!g || !g.menu) return;
    openGroup = name;
    g.menu.hidden = false;
    if (g.button) g.button.setAttribute('aria-expanded', 'true');
    var mb = mobileTrigger(name);
    if (mb) mb.setAttribute('aria-expanded', 'true');
    if (smallScreen()) backdrop.hidden = false;
    doc.body.classList.add('rsnav-menu-open');
    var first = g.menu.querySelector('button:not([disabled])');
    if (first) first.focus({ preventScroll: true });
  }
  ['map','missions','research'].forEach(function (name) {
    var g = groups[name];
    if (g.button) g.button.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu(name); });
    if (g.menu) g.menu.addEventListener('click', function (e) {
      if (e.target.closest('button')) closeMenus(false);
    });
  });
  // The map dropdown calls the original synchronized 2D/3D switch.
  var map2d=doc.getElementById('rsnavMap2d'), map3d=doc.getElementById('rsnavMap3d');
  function switchMap(to3d){
    var engine=window.RaspehrStage5Switch;
    if (!engine) return;
    if (to3d && !engine.isActive()) engine.activate();
    if (!to3d && engine.isActive()) engine.deactivate();
  }
  if(map2d) map2d.addEventListener('click',function(){switchMap(false);});
  if(map3d) map3d.addEventListener('click',function(){switchMap(true);});
  // The legacy launch console remains in the DOM with its original ID and listener.
  // Forward to that existing action rather than creating a second launcher.
  var launchProxy = doc.getElementById('rsnavUpcomingLaunches');
  if (launchProxy) launchProxy.addEventListener('click', function () {
    var original = doc.getElementById('upcomingLaunchesBtn');
    if (original) original.click();
  });
  // UX hotfix: the legacy upcoming-launch module used to inject an extra
  // desktop button into the top tabs. In the redesigned navigation this
  // action must live only inside the Missions menu, while the existing
  // mission dock stays untouched. Remove any runtime-inserted duplicate.
  var legacyDesktopLaunchButton = doc.getElementById('upcomingLaunchesDesktopBtn');
  if (legacyDesktopLaunchButton) legacyDesktopLaunchButton.remove();
  function search() {
    closeMenus();
    if (window.RASPEHR_GLOBAL_SEARCH && typeof window.RASPEHR_GLOBAL_SEARCH.open === 'function') {
      window.RASPEHR_GLOBAL_SEARCH.open();
    } else {
      var fallback = doc.getElementById('sideOpen');
      if (fallback) fallback.click();
    }
  }
  if (searchButton) searchButton.addEventListener('click', search);
  if (bottom) bottom.querySelectorAll('[data-rsnav-action]').forEach(function (button) {
    button.addEventListener('click', function () {
      var action = button.getAttribute('data-rsnav-action');
      toggleMenu(action);
    });
  });
  var more = groups.more.menu;
  if (more) more.querySelectorAll('[data-rsnav-forward]').forEach(function (button) {
    button.addEventListener('click', function () {
      var destination = doc.getElementById(button.getAttribute('data-rsnav-forward'));
      closeMenus();
      if (destination) destination.click();
    });
  });
  backdrop.addEventListener('click', function () { closeMenus(); });
  doc.addEventListener('pointerdown', function (e) {
    if (!openGroup) return;
    if (e.target.closest('.rsnav-dropdown,.rsnav-group,.rsnav-mobile,.rsnav-more-menu')) return;
    closeMenus();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openGroup) { e.preventDefault(); closeMenus(true); }
  });
  window.addEventListener('resize', function () {
    if (openGroup) closeMenus();
  }, { passive: true });
  // Existing language control changes <html lang>. Keep all new labels in sync.
  new MutationObserver(setLabels).observe(doc.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setLabels();
})();
