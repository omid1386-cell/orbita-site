/* KEYBAN features v67
 * 1) Tehran clock (Jalali date for Persian)   2) PDF download for every profile
 * 3) Table view beside the map (+CSV)         4) Weekly newsletter (auto-built, copy/HTML/PDF)
 * 5) Persian space glossary                   Menu entries are added to the existing top navigation. */
(function () {
  'use strict';
  if (window.__KEYBAN_F67__) return; window.__KEYBAN_F67__ = 1;
  var D = document, W = window;
  function lang() { var l = ''; try { l = localStorage.getItem('orbita_lang') || ''; } catch (e) {} l = l || D.documentElement.lang || 'fa'; return ['fa', 'en', 'ar'].indexOf(l) > -1 ? l : 'fa'; }
  function li() { return { fa: 0, en: 1, ar: 2 }[lang()]; }
  function tr(fa, en, ar) { var l = lang(); return l === 'fa' ? fa : l === 'ar' ? (ar || en) : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function faNum(s) { return lang() === 'fa' ? String(s).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) : String(s); }
  function dir() { return lang() === 'en' ? 'ltr' : 'rtl'; }
  function fmt(ms, o, loc) { try { return new Intl.DateTimeFormat(loc || (lang() === 'fa' ? 'fa-IR-u-ca-persian' : lang() === 'ar' ? 'ar-u-nu-latn' : 'en-GB'), Object.assign({ timeZone: 'Asia/Tehran' }, o)).format(new Date(ms)); } catch (e) { return new Date(ms).toISOString().slice(0, 16); } }
  function getJSON(u) { var f = W.KEYBAN_freshJSON && /upcoming|launch_schedule/.test(u) ? W.KEYBAN_freshJSON(u) : fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); return Promise.resolve(f); }
  function dl(blob, name) { var a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
  var FONT = (function () { try { return new URL('assets/fonts/Vazirmatn-Regular.woff2', location.href).href; } catch (e) { return ''; } })();
  var ICO = {
    clock: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    table: '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 9h18M3 14h18M9 9v11" stroke="currentColor" stroke-width="1.6"/></svg>',
    news: '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><rect x="3" y="4" width="15" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M18 8h3v10a2 2 0 0 1-2 2M6 8h9M6 12h9M6 16h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 19V5M8 7h7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M14 2v6h6 M12 11v6m-3-3l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- generic sheet (dialog) ---------- */
  function sheet(id, title, sub) {
    var d = D.getElementById(id);
    if (!d) {
      d = D.createElement('dialog'); d.id = id; d.className = 'kb67-sheet';
      d.innerHTML = '<div class="kb67-shell"><header class="kb67-head"><div><h2></h2><p></p></div><button type="button" class="kb67-close"></button></header><div class="kb67-body"></div></div>';
      d.querySelector('.kb67-close').addEventListener('click', function () { d.close(); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      D.body.appendChild(d);
    }
    d.dir = dir(); d.querySelector('h2').textContent = title; d.querySelector('.kb67-head p').textContent = sub || '';
    d.querySelector('.kb67-close').textContent = tr('بستن', 'Close', 'إغلاق');
    return d;
  }
  function openSheet(d) { if (d.open) return; var dock = d.classList.contains('kb67-docked') && W.matchMedia('(min-width: 901px)').matches; try { dock ? d.show() : d.showModal(); } catch (e) { d.setAttribute('open', ''); } }

  /* ---------- 1) Tehran clock ---------- */
  function clock() {
    var anchor = D.getElementById('rsnavGlobalSearch'); if (!anchor) return;
    var c = D.getElementById('kb67Clock');
    if (!c) { c = D.createElement('div'); c.id = 'kb67Clock'; c.className = 'kb67-clock'; c.setAttribute('role', 'timer'); anchor.parentNode.insertBefore(c, anchor); }
    var now = Date.now(), t = fmt(now, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), dt = fmt(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    c.innerHTML = ICO.clock + '<span class="kb67-clock-d">' + esc(dt) + '</span><b>' + esc(t) + '</b><small>' + esc(tr('تهران', 'Tehran', 'طهران')) + '</small>';
    c.title = tr('ساعت و تاریخ به وقت تهران', 'Tehran time', 'توقيت طهران') + ' · UTC ' + new Date(now).toISOString().slice(11, 16);
  }

  /* ---------- 2) PDF for every profile ---------- */
  function pdfButton() {
    var body = D.getElementById('detailBody'); if (!body || !body.firstElementChild || body.querySelector('.kb67-pdf')) return;
    var b = D.createElement('button'); b.type = 'button'; b.className = 'kb67-pdf';
    b.innerHTML = ICO.pdf + '<span>' + esc(tr('دانلود PDF شناسنامه', 'Download profile PDF', 'تنزيل الملف PDF')) + '</span>';
    b.addEventListener('click', profilePDF);
    var head = body.querySelector('.d-head'); if (head && head.parentNode) head.insertAdjacentElement('afterend', b); else body.insertBefore(b, body.firstChild);
  }
  function profilePDF() {
    var body = D.getElementById('detailBody'); if (!body) return;
    var c = body.cloneNode(true);
    // reveal every tab / pill so the PDF contains the full profile, with a heading per section
    function head(p, txt, cls) { if (!p || !txt || (p.firstElementChild && p.firstElementChild.classList.contains('kb67-print-h'))) return; var h = D.createElement(cls === 'big' ? 'h2' : 'h3'); h.className = 'kb67-print-h' + (cls === 'big' ? ' big' : ''); h.textContent = txt.replace(/[0-9۰-۹]+$/, '').trim(); p.insertBefore(h, p.firstChild); }
    var oA = body.querySelectorAll('.agp'), cA = c.querySelectorAll('.agp');
    oA.forEach(function (o, k) { var tabs = o.querySelectorAll('.agp-tab'), pans = cA[k] ? cA[k].querySelectorAll(':scope > .agp-panel') : []; pans.forEach(function (p, j) { head(p, tabs[j] && tabs[j].textContent); }); });
    var sb = [].filter.call(body.querySelectorAll('.site-tab-btn'), function (x) { return !x.hasAttribute('aria-controls'); }), sc = [].filter.call(c.querySelectorAll('.site-tab-content'), function (x) { return !x.classList.contains('orbita-media-section'); });
    if (sb.length === sc.length) sc.forEach(function (p, j) { head(p, sb[j].textContent, 'big'); });
    c.querySelectorAll('[role=tabpanel],.site-tab-content,.agp-panel,.mp-pane,[hidden],details').forEach(function (p) { p.removeAttribute('hidden'); p.style.display = ''; if (p.tagName === 'DETAILS') p.setAttribute('open', ''); });
    c.querySelectorAll('button,input,select,textarea,iframe,canvas,video,audio,dialog,[role=tablist],.site-tabs,.agp-tabs,.orbita-media-section,.orbita-media-tab-label,.kb67-pdf,script,style,[data-mprofile-tabs]').forEach(function (x) { x.remove(); });
    c.querySelectorAll('[role=tabpanel]').forEach(function (p) { if (!p.textContent.trim()) p.remove(); });
    c.querySelectorAll('a[href]').forEach(function (a) { try { a.href = new URL(a.getAttribute('href'), location.href).href; } catch (e) {} });
    c.querySelectorAll('img').forEach(function (i) { try { i.src = new URL(i.getAttribute('src'), location.href).href; } catch (e) {} });
    var title = (body.querySelector('.d-title,h1,h2,h3') || {}).textContent || 'KEYBAN';
    var stamp = fmt(Date.now(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    var html = '<!doctype html><html lang="' + lang() + '" dir="' + dir() + '"><head><meta charset="utf-8"><title>' + esc(title.trim()) + ' — KEYBAN</title><style>' +
      '@font-face{font-family:Vz;src:url(' + FONT + ') format("woff2")}*{box-sizing:border-box}body{font-family:Vz,Vazirmatn,Tahoma,sans-serif;color:#13232d;margin:0;padding:28px 34px;line-height:1.9;font-size:12.5px}' +
      '.kb67-top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #007d91;padding-bottom:10px;margin-bottom:16px}.kb67-top b{color:#007d91;font-size:18px;letter-spacing:.04em}.kb67-top span{color:#6b7f8b;font-size:11px}' +
      'h1,h2,h3,h4{color:#0b4f5c;line-height:1.5;margin:14px 0 6px;page-break-after:avoid}.d-title{font-size:22px}.kb67-print-h.big{font-size:18px;background:#eef6f8;border-inline-start-color:#007d91;padding:4px 10px;border-radius:6px}.kb67-print-h{font-size:15px;border-inline-start:4px solid #ebb40f;padding-inline-start:8px;margin-top:22px;page-break-after:avoid}' +
      'table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border:1px solid #d5e2e6;padding:4px 7px;vertical-align:top;text-align:start}th{background:#eef6f8}' +
      '.cell,.agp-card,.agp-sec,.lp-ev,.mp-card,[class*=card]{border:1px solid #dde8ec;border-radius:8px;padding:6px 10px;margin:5px 0;page-break-inside:avoid}.grid2,[class*=grid]{display:grid;grid-template-columns:1fr 1fr;gap:6px}' +
      'img{max-width:100%;max-height:220px;object-fit:contain}svg{max-width:22px;max-height:22px}a{color:#007d91;word-break:break-all}ul,ol{padding-inline-start:20px}span+span,b+span,span+b,small+b,small+span{margin-inline-start:.4em}.cell>*{display:block}.agp-badges>*,[class*=badges]>*,[class*=chips]>*,[class*=tags]>*{display:inline-block;margin:2px 3px;padding:0 8px;border:1px solid #cfe0e5;border-radius:999px}summary{font-weight:600}' +
      '.kb67-foot{margin-top:24px;border-top:1px solid #d5e2e6;padding-top:8px;color:#6b7f8b;font-size:10.5px}@page{size:A4;margin:14mm}@media print{body{padding:0}}</style></head><body>' +
      '<div class="kb67-top"><b>KEYBAN · ' + esc(tr('کی‌بان', 'Space industry atlas', 'كيبان')) + '</b><span>' + esc(tr('تاریخ تهیه: ', 'Generated: ', 'تاريخ الإعداد: ') + stamp) + '</span></div>' + c.innerHTML +
      '<div class="kb67-foot">' + esc(tr('منبع: اطلس صنعت فضایی کی‌بان (اسپاش). اطلاعات بر پایهٔ منابع درج‌شده در شناسنامه است و ممکن است تغییر کند.', 'Source: KEYBAN space-industry atlas (Espash). Based on the sources cited in the profile; may change.', 'المصدر: أطلس كيبان لصناعة الفضاء. يعتمد على المصادر المذكورة وقد يتغير.')) + ' ' + esc(location.href.split('#')[0]) + '</div>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},700)}<\/script></body></html>';
    var w = W.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    else dl(new Blob([html], { type: 'text/html' }), 'keyban-profile.html');
  }

  /* ---------- 3) Table view ---------- */
  var CAT = {
    agency: ['سازمان فضایی', 'Space agency', 'وكالة فضاء'], launch: ['شرکت پرتاب', 'Launch provider', 'شركة إطلاق'], propulsion: ['پیشرانش', 'Propulsion', 'الدفع'],
    satmaker: ['سازندهٔ ماهواره', 'Satellite maker', 'مصنع أقمار'], components: ['قطعات و زیرسامانه', 'Components', 'المكوّنات'], ground_station: ['ایستگاه زمینی', 'Ground station', 'محطة أرضية'],
    mission_control: ['مرکز کنترل', 'Mission control', 'مركز تحكم'], ground_services: ['خدمات زمینی', 'Ground services', 'خدمات أرضية'], university_space: ['دانشگاه و پژوهش', 'University', 'جامعة'],
    inspace_services: ['خدمات درمدار', 'In-space services', 'خدمات مدارية'], test_facility: ['تأسیسات آزمون', 'Test facility', 'منشأة اختبار'], payloads: ['محموله', 'Payloads', 'الحمولات'],
    site: ['پایگاه پرتاب', 'Launch site', 'موقع إطلاق']
  };
  var TB = { rows: null, sort: 'n', asc: true, q: '', cat: '', co: '', page: 1 };
  function catName(c) { return (CAT[c] || [c, c, c])[li()]; }
  function tableView() {
    var d = sheet('kb67Table', tr('نمای جدولی بازیگران فضایی', 'Table of space actors', 'عرض جدولي للجهات الفضائية'), tr('همهٔ شرکت‌ها، سازمان‌ها و پایگاه‌های روی نقشه؛ مرتب‌سازی با کلیک روی سرستون، کلیک روی هر ردیف برای دیدن آن روی نقشه.', 'All companies, agencies and sites on the map. Click a header to sort, a row to show it on the map.', 'جميع الشركات والوكالات والمواقع؛ اضغط العنوان للترتيب والصف للعرض على الخريطة.'));
    d.classList.add('kb67-docked');
    var b = d.querySelector('.kb67-body');
    if (!TB.rows) {
      b.innerHTML = '<p class="kb67-muted">' + esc(tr('در حال بارگذاری…', 'Loading…', 'جارٍ التحميل…')) + '</p>';
      getJSON('data/table_index_v1.json').then(function (j) { TB.rows = j.rows || []; renderTable(d); }).catch(function () { b.innerHTML = '<p class="kb67-muted">' + esc(tr('بارگذاری جدول ممکن نشد.', 'Could not load the table.', 'تعذر تحميل الجدول.')) + '</p>'; });
    } else renderTable(d);
    openSheet(d);
  }
  function tFiltered() {
    var i = li(), q = TB.q.toLowerCase().trim();
    var r = TB.rows.filter(function (x) {
      if (TB.cat && x.c !== TB.cat) return false;
      if (TB.co && x.co[1] !== TB.co) return false;
      if (q && (x.n.join(' ') + ' ' + x.co.join(' ') + ' ' + x.ci.join(' ')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var k = TB.sort, s = TB.asc ? 1 : -1;
    r.sort(function (a, b) {
      var va = k === 'n' ? a.n[i] : k === 'co' ? a.co[i] : k === 'c' ? catName(a.c) : k === 'f' ? (a.f || 99999) : a.ci[i];
      var vb = k === 'n' ? b.n[i] : k === 'co' ? b.co[i] : k === 'c' ? catName(b.c) : k === 'f' ? (b.f || 99999) : b.ci[i];
      return (typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), lang())) * s;
    });
    return r;
  }
  function renderTable(d) {
    var b = d.querySelector('.kb67-body'), i = li();
    var cats = {}, cos = {}; TB.rows.forEach(function (x) { cats[x.c] = 1; if (x.co[1]) cos[x.co[1]] = x.co[i]; });
    if (!b.querySelector('.kb67-tools')) {
      b.innerHTML = '<div class="kb67-tools"><input type="search" class="kb67-q" placeholder="' + esc(tr('جست‌وجوی نام، کشور یا شهر…', 'Search name, country or city…', 'ابحث بالاسم أو الدولة أو المدينة…')) + '">' +
        '<select class="kb67-cat"></select><select class="kb67-co"></select><button type="button" class="kb67-btn kb67-csv">CSV</button></div><div class="kb67-count"></div><div class="kb67-tw"><table class="kb67-t"><thead></thead><tbody></tbody></table></div><div class="kb67-more"></div>';
      b.querySelector('.kb67-q').addEventListener('input', function (e) { TB.q = e.target.value; TB.page = 1; renderTable(d); });
      b.querySelector('.kb67-cat').addEventListener('change', function (e) { TB.cat = e.target.value; TB.page = 1; renderTable(d); });
      b.querySelector('.kb67-co').addEventListener('change', function (e) { TB.co = e.target.value; TB.page = 1; renderTable(d); });
      b.querySelector('.kb67-csv').addEventListener('click', function () {
        var rows = [[tr('نام', 'Name', 'الاسم'), tr('نوع', 'Type', 'النوع'), tr('کشور', 'Country', 'الدولة'), tr('شهر', 'City', 'المدينة'), tr('تأسیس / نخستین پرتاب', 'Founded / first launch', 'التأسيس'), tr('وب‌سایت', 'Website', 'الموقع'), 'id']];
        tFiltered().forEach(function (x) { rows.push([x.n[i], catName(x.c), x.co[i], x.ci[i], x.f || '', x.w, x.id]); });
        dl(new Blob(['\ufeff' + rows.map(function (r) { return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv' }), 'keyban-table.csv');
      });
      b.querySelector('thead').addEventListener('click', function (e) { var th = e.target.closest('th[data-k]'); if (!th) return; var k = th.getAttribute('data-k'); TB.asc = TB.sort === k ? !TB.asc : true; TB.sort = k; renderTable(d); });
      b.querySelector('tbody').addEventListener('click', function (e) {
        var tr0 = e.target.closest('tr[data-id]'); if (!tr0 || e.target.closest('a')) return;
        if (typeof W.openDetailById === 'function') W.openDetailById(tr0.getAttribute('data-id'), tr0.getAttribute('data-k'));
        if (W.matchMedia('(max-width: 900px)').matches) d.close();
      });
      b.querySelector('.kb67-more').addEventListener('click', function (e) { if (e.target.closest('button')) { TB.page++; renderTable(d); } });
    }
    var sc = b.querySelector('.kb67-cat'), so = b.querySelector('.kb67-co');
    sc.innerHTML = '<option value="">' + esc(tr('همهٔ انواع', 'All types', 'كل الأنواع')) + '</option>' + Object.keys(cats).sort(function (a, c) { return catName(a).localeCompare(catName(c), lang()); }).map(function (c) { return '<option value="' + esc(c) + '"' + (c === TB.cat ? ' selected' : '') + '>' + esc(catName(c)) + '</option>'; }).join('');
    so.innerHTML = '<option value="">' + esc(tr('همهٔ کشورها', 'All countries', 'كل الدول')) + '</option>' + Object.keys(cos).sort(function (a, c) { return String(cos[a]).localeCompare(String(cos[c]), lang()); }).map(function (c) { return '<option value="' + esc(c) + '"' + (c === TB.co ? ' selected' : '') + '>' + esc(cos[c]) + '</option>'; }).join('');
    var H = [['n', tr('نام', 'Name', 'الاسم')], ['c', tr('نوع', 'Type', 'النوع')], ['co', tr('کشور', 'Country', 'الدولة')], ['ci', tr('شهر', 'City', 'المدينة')], ['f', tr('تأسیس', 'Founded', 'التأسيس')]];
    b.querySelector('thead').innerHTML = '<tr>' + H.map(function (h) { return '<th data-k="' + h[0] + '" aria-sort="' + (TB.sort === h[0] ? (TB.asc ? 'ascending' : 'descending') : 'none') + '">' + esc(h[1]) + (TB.sort === h[0] ? (TB.asc ? ' ▲' : ' ▼') : '') + '</th>'; }).join('') + '<th>' + esc(tr('وب‌سایت', 'Website', 'الموقع')) + '</th></tr>';
    var list = tFiltered(), show = list.slice(0, TB.page * 120);
    b.querySelector('.kb67-count').textContent = faNum(list.length) + ' ' + tr('مورد', 'items', 'عنصر');
    b.querySelector('tbody').innerHTML = show.map(function (x) {
      var host = x.w ? x.w.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '') : '';
      return '<tr data-id="' + esc(x.id) + '" data-k="' + esc(x.k) + '" tabindex="0"><td class="kb67-n"><span class="kb67-dot kb67-c-' + esc(x.c) + '"></span>' + esc(x.n[i]) + '</td><td>' + esc(catName(x.c)) + '</td><td>' + esc(x.co[i]) + '</td><td>' + esc(x.ci[i]) + '</td><td>' + (x.f ? faNum(x.f) : '—') + '</td><td>' + (host ? '<a href="' + esc(x.w) + '" target="_blank" rel="noopener">' + esc(host) + '</a>' : '') + '</td></tr>';
    }).join('');
    b.querySelector('.kb67-more').innerHTML = list.length > show.length ? '<button type="button" class="kb67-btn">' + esc(tr('نمایش بیشتر', 'Show more', 'عرض المزيد')) + ' (' + faNum(show.length) + ' / ' + faNum(list.length) + ')</button>' : '';
  }

  /* ---------- 4) Weekly newsletter ---------- */
  var NL = null;
  function newsletter() {
    var d = sheet('kb67News', tr('خبرنامهٔ هفتگی کی‌بان', 'KEYBAN weekly newsletter', 'نشرة كيبان الأسبوعية'), tr('هر بار با تازه‌ترین داده ساخته می‌شود: پرتاب‌ها و فرودهای ۷ روز آینده، تغییرات زمان‌بندی هفتهٔ گذشته و تازه‌های کی‌بان.', 'Built from the latest data each time: launches and landings in the next 7 days, last week’s schedule changes and KEYBAN updates.', 'تُبنى من أحدث البيانات: عمليات الإطلاق والهبوط خلال 7 أيام وتغييرات الجدول وتحديثات كيبان.'));
    var b = d.querySelector('.kb67-body'); b.innerHTML = '<p class="kb67-muted">' + esc(tr('در حال ساخت خبرنامه…', 'Building newsletter…', 'جارٍ إعداد النشرة…')) + '</p>'; openSheet(d);
    Promise.all(['data/upcoming.json', 'data/upcoming_landings.json', 'data/launch_schedule_history_v1.json', 'data/newsletter_editorial_v1.json', 'data/table_index_v1.json'].map(function (u) { return getJSON(u).catch(function () { return null; }); }))
      .then(function (r) { NL = buildNL(r); b.innerHTML = '<div class="kb67-nl-actions"><button type="button" class="kb67-btn" data-nl="copy">' + esc(tr('کپی متن (برای تلگرام/ایتا)', 'Copy text', 'نسخ النص')) + '</button><button type="button" class="kb67-btn" data-nl="html">' + esc(tr('دانلود HTML (برای ایمیل)', 'Download HTML (email)', 'تنزيل HTML')) + '</button><button type="button" class="kb67-btn" data-nl="pdf">PDF</button><button type="button" class="kb67-btn" data-nl="share">' + esc(tr('اشتراک‌گذاری', 'Share', 'مشاركة')) + '</button><span class="kb67-nl-st" role="status"></span></div><article class="kb67-nl">' + NL.html + '</article>';
        b.querySelector('.kb67-nl-actions').addEventListener('click', nlAction); });
  }
  function buildNL(r) {
    var up = r[0] || {}, ld = r[1] || {}, hist = r[2] || {}, ed = r[3] || {}, idx = r[4] || {}, i = li(), now = Date.now(), WK = 7 * 864e5;
    var site = {}; (idx.rows || []).forEach(function (x) { if (x.k === 'site') site[x.id] = x; });
    var L = (up.launches || []).filter(function (x) { var t = Date.parse(x.net); return x.precision !== 'month' && x.precision !== 'quarter' && t >= now - 36e5 && t <= now + WK; }).sort(function (a, b) { return Date.parse(a.net) - Date.parse(b.net); });
    var Ld = (ld.landings || []).filter(function (x) { var t = Date.parse((x.net || x.date) + (x.net ? '' : 'T12:00:00Z')); return t >= now - 864e5 && t <= now + WK; });
    var ch = (hist.events || []).filter(function (e) { return now - Date.parse(e.detected_utc) <= WK; });
    var later = ch.filter(function (e) { return e.direction === 'later'; }).length, earlier = ch.filter(function (e) { return e.direction === 'earlier'; }).length;
    var notes = (ed.items || []).filter(function (x) { return now - Date.parse(x.date + 'T00:00:00Z') <= WK + 864e5; });
    var byCo = {}; L.forEach(function (x) { var s = site[x.site], c = s ? s.co[i] : '—'; byCo[c] = (byCo[c] || 0) + 1; });
    var wk = fmt(now, { day: 'numeric', month: 'long' }) + ' – ' + fmt(now + 6 * 864e5, { day: 'numeric', month: 'long', year: 'numeric' });
    var txt = [], h = [];
    var head = tr('خبرنامهٔ هفتگی کی‌بان', 'KEYBAN weekly', 'نشرة كيبان الأسبوعية') + ' · ' + wk;
    txt.push('🛰 ' + head, ''); h.push('<h3 class="kb67-nl-h">' + esc(head) + '</h3>');
    var sum = tr(faNum(L.length) + ' پرتاب و ' + faNum(Ld.length) + ' فرود و بازیابی در ۷ روز آینده برنامه‌ریزی شده است.', L.length + ' launches and ' + Ld.length + ' landings/recoveries are scheduled in the next 7 days.', 'من المقرر ' + L.length + ' عملية إطلاق و' + Ld.length + ' عملية هبوط خلال 7 أيام.');
    var co = Object.keys(byCo).sort(function (a, b) { return byCo[b] - byCo[a]; }).map(function (c) { return c + ' ' + faNum(byCo[c]); }).join(tr('، ', ', ', '، '));
    txt.push(sum + (co ? ' ' + tr('سهم کشورها: ', 'By country: ', 'حسب الدولة: ') + co : ''), ''); h.push('<p class="kb67-nl-sum">' + esc(sum) + (co ? '<br><small>' + esc(tr('سهم کشورها: ', 'By country: ', 'حسب الدولة: ') + co) + '</small>' : '') + '</p>');
    function sec(title, items) { if (!items.length) return; txt.push('■ ' + title); h.push('<h4>' + esc(title) + '</h4><ul>'); items.forEach(function (x) { txt.push('• ' + x); h.push('<li>' + esc(x) + '</li>'); }); h.push('</ul>'); txt.push(''); }
    sec(tr('پرتاب‌های هفتهٔ پیش رو', 'Launches this week', 'إطلاقات هذا الأسبوع'), L.slice(0, 14).map(function (x) { var s = site[x.site]; var timed = x.precision !== 'day' && !/T00:00:00(\.000)?Z$/.test(x.net); return fmt(Date.parse(x.net), timed ? { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { weekday: 'short', day: 'numeric', month: 'short' }) + (timed ? '' : tr(' (ساعت نامشخص)', ' (time TBD)', ' (الوقت غير محدد)')) + ' — ' + (lang() === 'fa' ? x.rocket_fa : x.rocket_en) + ' · ' + (lang() === 'fa' ? x.payload_fa : x.payload_en) + (s ? ' (' + s.n[i] + ')' : ''); }).concat(L.length > 14 ? [tr('و ' + faNum(L.length - 14) + ' پرتاب دیگر', 'and ' + (L.length - 14) + ' more', 'و' + (L.length - 14) + ' أخرى')] : []));
    sec(tr('فرود و بازیابی', 'Landings & recoveries', 'الهبوط والاسترجاع'), Ld.map(function (x) { return (x.date ? fmt(Date.parse(x.date + 'T12:00:00Z'), { day: 'numeric', month: 'short' }) : '') + ' — ' + (lang() === 'fa' ? x.vehicle_fa : x.vehicle_en) + ' · ' + (lang() === 'fa' ? x.mission_fa : x.mission) + ' (' + (lang() === 'fa' ? x.operator_fa : x.operator_en) + ')'; }));
    if (ch.length) sec(tr('تغییرات زمان‌بندی هفتهٔ گذشته', 'Schedule changes last week', 'تغييرات الجدول الأسبوع الماضي'), [tr(faNum(ch.length) + ' تغییر ثبت شد: ' + faNum(later) + ' مورد تأخیر و ' + faNum(earlier) + ' مورد جلو افتادن.', ch.length + ' changes: ' + later + ' delays, ' + earlier + ' moved earlier.', ch.length + ' تغييراً: ' + later + ' تأجيل و' + earlier + ' تقديم.')]);
    sec(tr('تازه‌های کی‌بان', 'New in KEYBAN', 'جديد كيبان'), notes.map(function (x) { return x[lang()] || x.en; }));
    var foot = tr('زمان‌ها به وقت تهران است. منبع: Launch Library 2 و اطلس کی‌بان (اسپاش).', 'Times are Tehran time. Source: Launch Library 2 and the KEYBAN atlas.', 'الأوقات بتوقيت طهران. المصدر: Launch Library 2 وأطلس كيبان.');
    txt.push(foot, location.href.split('#')[0]); h.push('<p class="kb67-muted">' + esc(foot) + '</p>');
    return { text: txt.join('\n'), html: h.join(''), title: head };
  }
  function nlAction(e) {
    var b = e.target.closest('[data-nl]'); if (!b || !NL) return; var k = b.getAttribute('data-nl'), st = e.currentTarget.querySelector('.kb67-nl-st');
    var doc = '<!doctype html><html lang="' + lang() + '" dir="' + dir() + '"><head><meta charset="utf-8"><title>' + esc(NL.title) + '</title><style>@font-face{font-family:Vz;src:url(' + FONT + ')}body{font-family:Vz,Vazirmatn,Tahoma,sans-serif;max-width:680px;margin:24px auto;padding:0 18px;line-height:2;color:#13232d}h3{color:#007d91;border-bottom:3px solid #ebb40f;padding-bottom:6px}h4{color:#0b4f5c;margin-bottom:2px}.kb67-nl-sum{background:#eef6f8;border-radius:10px;padding:10px 14px}.kb67-muted{color:#6b7f8b;font-size:12px}</style></head><body>' + NL.html + '</body></html>';
    if (k === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(NL.text) : Promise.reject()).then(function () { st.textContent = tr('کپی شد.', 'Copied.', 'تم النسخ.'); }, function () { st.textContent = tr('کپی ممکن نشد.', 'Copy failed.', 'فشل النسخ.'); }); }
    if (k === 'html') dl(new Blob([doc], { type: 'text/html' }), 'keyban-weekly.html');
    if (k === 'pdf') { var w = W.open('', '_blank'); if (w) { w.document.write(doc.replace('</body>', '<script>onload=function(){setTimeout(print,600)}<\/script></body>')); w.document.close(); } else dl(new Blob([doc], { type: 'text/html' }), 'keyban-weekly.html'); }
    if (k === 'share') { if (navigator.share) navigator.share({ title: NL.title, text: NL.text }).catch(function () {}); else { b.parentNode.querySelector('[data-nl=copy]').click(); } }
  }

  /* ---------- 5) Glossary ---------- */
  var GL = null, GG = { 'مدار': ['Orbits', 'المدارات'], 'پرتاب': ['Launch', 'الإطلاق'], 'پیشرانش': ['Propulsion', 'الدفع'], 'ماهواره': ['Spacecraft', 'المركبات'], 'مخابرات': ['Communications', 'الاتصالات'], 'زمینی': ['Ground segment', 'القطاع الأرضي'], 'کاربرد': ['Applications', 'التطبيقات'], 'صنعت': ['Industry', 'الصناعة'] };
  function gName(g) { return lang() === 'fa' ? g : (GG[g] || [g, g])[lang() === 'en' ? 0 : 1]; }
  function glossary() {
    var d = sheet('kb67Gloss', tr('واژه‌نامهٔ اصطلاحات فضایی', 'Space glossary', 'مسرد المصطلحات الفضائية'), tr('معادل فارسی، انگلیسی و عربی اصطلاحات رایج صنعت فضا با توضیح کوتاه.', 'Common space-industry terms in Persian, English and Arabic with short definitions.', 'مصطلحات صناعة الفضاء بالفارسية والإنجليزية والعربية مع شرح موجز.'));
    var b = d.querySelector('.kb67-body'); openSheet(d);
    function draw() {
      var q = (b.querySelector('.kb67-q') || {}).value || '', g = (b.querySelector('.kb67-g') || {}).value || '';
      var groups = []; GL.forEach(function (t) { if (groups.indexOf(t.g) < 0) groups.push(t.g); });
      if (!b.querySelector('.kb67-tools')) {
        b.innerHTML = '<div class="kb67-tools"><input type="search" class="kb67-q" placeholder="' + esc(tr('جست‌وجوی اصطلاح…', 'Search a term…', 'ابحث عن مصطلح…')) + '"><select class="kb67-g"><option value="">' + esc(tr('همهٔ موضوع‌ها', 'All topics', 'كل المواضيع')) + '</option>' + groups.map(function (x) { return '<option value="' + esc(x) + '">' + esc(gName(x)) + '</option>'; }).join('') + '</select></div><div class="kb67-count"></div><dl class="kb67-gl"></dl>';
        b.querySelector('.kb67-q').addEventListener('input', draw); b.querySelector('.kb67-g').addEventListener('change', draw); return draw();
      }
      var ql = q.toLowerCase().trim(), list = GL.filter(function (t) { return (!g || t.g === g) && (!ql || (t.fa + ' ' + t.en + ' ' + t.ar + ' ' + t.d_fa + ' ' + t.d_en).toLowerCase().indexOf(ql) > -1); });
      b.querySelector('.kb67-count').textContent = faNum(list.length) + ' ' + tr('اصطلاح', 'terms', 'مصطلح');
      b.querySelector('.kb67-gl').innerHTML = list.map(function (t) {
        var main = lang() === 'en' ? t.en : lang() === 'ar' ? t.ar : t.fa, alt = lang() === 'en' ? [t.fa, t.ar] : lang() === 'ar' ? [t.en, t.fa] : [t.en, t.ar];
        return '<div class="kb67-gt"><dt><b>' + esc(main) + '</b><span><bdi>' + esc(alt[0]) + '</bdi> · <bdi>' + esc(alt[1]) + '</bdi></span><em>' + esc(gName(t.g)) + '</em></dt><dd>' + esc(lang() === 'fa' ? t.d_fa : t.d_en) + '</dd></div>';
      }).join('') || '<p class="kb67-muted">' + esc(tr('اصطلاحی پیدا نشد.', 'No term found.', 'لا توجد نتائج.')) + '</p>';
    }
    if (GL) return draw();
    b.innerHTML = '<p class="kb67-muted">…</p>';
    getJSON('data/glossary_fa_v1.json').then(function (j) { GL = j.terms || []; draw(); }).catch(function () { b.innerHTML = '<p class="kb67-muted">' + esc(tr('بارگذاری واژه‌نامه ممکن نشد.', 'Could not load glossary.', 'تعذر التحميل.')) + '</p>'; });
  }

  /* ---------- menu entries ---------- */
  function item(menuId, id, icon, fa, en, ar, fn) {
    var menu = D.getElementById(menuId); if (!menu || D.getElementById(id)) return;
    var b = D.createElement('button'); b.type = 'button'; b.id = id; b.className = 'tab rsnav-item kb67-nav';
    b.innerHTML = '<span aria-hidden="true" class="kb-chip">' + icon + '</span><span data-rsnav-fa="' + fa + '" data-rsnav-en="' + en + '" data-rsnav-ar="' + ar + '">' + tr(fa, en, ar) + '</span>';
    b.addEventListener('click', function () {
      menu.hidden = true; var tg = D.querySelector('[aria-controls="' + menuId + '"]'); if (tg) tg.setAttribute('aria-expanded', 'false');
      fn();
    });
    menu.appendChild(b);
  }
  function labels() { D.querySelectorAll('.kb67-nav [data-rsnav-fa]').forEach(function (s) { s.textContent = s.getAttribute('data-rsnav-' + lang()) || s.getAttribute('data-rsnav-fa'); }); }
  function init() {
    item('rsnavMapMenu', 'kb67TableBtn', ICO.table, 'نمای جدولی', 'Table view', 'عرض جدولي', tableView);
    item('rsnavMissionsMenu', 'kb67NewsBtn', ICO.news, 'خبرنامهٔ هفتگی', 'Weekly newsletter', 'النشرة الأسبوعية', newsletter);
    item('rsnavResearchMenu', 'kb67GlossBtn', ICO.book, 'واژه‌نامهٔ فضایی', 'Space glossary', 'مسرد الفضاء', glossary);
    clock(); setInterval(clock, 30000);
    var body = D.getElementById('detailBody');
    if (body) { new MutationObserver(function () { pdfButton(); }).observe(body, { childList: true }); pdfButton(); }
    new MutationObserver(function () { clock(); labels(); var p = D.querySelector('.kb67-pdf span'); if (p) p.textContent = tr('دانلود PDF شناسنامه', 'Download profile PDF', 'تنزيل الملف PDF'); }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });
    W.KEYBAN_F67 = { table: tableView, newsletter: newsletter, glossary: glossary, pdf: profilePDF };
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
