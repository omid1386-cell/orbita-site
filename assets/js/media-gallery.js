/* RASPEHR Media Gallery v2.0 — profile-tab integration + two-step media viewing.
   Stage A: mount as the final tab in supported dossiers (all 14 map layers).
   Stage B: concise cards open a media-details view before the actual image/video.
   Existing catalog, rights checks, source records and media files remain read-only. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ORBITA_MEDIA_GALLERY = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var translations = {
    fa: {
      eyebrow:'آرشیو رسانه‌ای کی‌بان', title:'تصاویر و ویدئوهای این شناسنامه', tab:'رسانه‌ها', ready:'رسانهٔ تأییدشده',
      all:'همه', images:'تصاویر', videos:'ویدئوها', emptyTitle:'رسانه‌ای برای این شناسنامه ثبت نشده است',
      emptyText:'با تأیید هویت، منبع و حقوق استفاده، تصاویر و ویدئوهای این مجموعه در این بخش نمایش داده می‌شوند.',
      none:'در این دسته رسانه‌ای ثبت نشده است.', loading:'در حال دریافت اطلاعات رسانه‌ها…', offline:'دریافت بانک رسانه انجام نشد.', retry:'تلاش دوباره',
      source:'مشاهده منبع', details:'جزئیات رسانه', open:'جزئیات', viewImage:'مشاهده تصویر', playVideo:'پخش ویدئو',
      externalVideo:'مشاهده ویدئو در منبع', previous:'قبلی', next:'بعدی', close:'بستن', back:'بازگشت به جزئیات',
      publisher:'ناشر / منتشرکننده', captured:'تاریخ ثبت تصویر یا ویدئو', reviewed:'تاریخ بررسی منبع', rightsChecked:'تاریخ بررسی حقوق', rights:'وضعیت حقوق استفاده',
      credit:'اعتباردهی', license:'مجوز', publicDomain:'مالکیت عمومی', permitted:'استفاده با مجوز', attribution:'با ذکر منبع',
      linkOnly:'فقط پیوند به منبع', roleLaunch:'پرتاب و مأموریت', roleOperations:'عملیات و کنترل مأموریت',
      roleFacility:'تأسیسات و زیرساخت', roleProduct:'محصول و تجهیزات', roleHistory:'تاریخچه و رویداد', roleGallery:'رسانه مرتبط با این مجموعه',
      image:'تصویر', video:'ویدئو', navigation:'مرور رسانه‌ها', noPreview:'پیش‌نمایش در دسترس نیست',
      detailsHint:'برای مشاهده نسخه کامل، دکمه زیر را انتخاب کنید.'
    },
    en: {
      eyebrow:'RASPEHR MEDIA ARCHIVE', title:'Photos and videos for this profile', tab:'Media', ready:'verified media',
      all:'All', images:'Images', videos:'Videos', emptyTitle:'No media registered for this profile',
      emptyText:'Images and videos will appear here after identity, source and usage rights are verified.',
      none:'No media in this category.', loading:'Loading media registry…', offline:'Media registry could not be loaded.', retry:'Retry',
      source:'View source', details:'Media details', open:'Details', viewImage:'View image', playVideo:'Play video',
      externalVideo:'Watch at source', previous:'Previous', next:'Next', close:'Close', back:'Back to details',
      publisher:'Publisher', captured:'Capture date', reviewed:'Source reviewed', rightsChecked:'Rights checked', rights:'Usage rights',
      credit:'Credit', license:'License', publicDomain:'Public domain', permitted:'Permission granted', attribution:'Attribution required',
      linkOnly:'Source link only', roleLaunch:'Launch and mission', roleOperations:'Operations and mission control',
      roleFacility:'Facilities and infrastructure', roleProduct:'Product and hardware', roleHistory:'History and events', roleGallery:'Related media',
      image:'Image', video:'Video', navigation:'Browse media', noPreview:'Preview unavailable',
      detailsHint:'Select the button below to open the full media.'
    },
    ar: {
      eyebrow:'أرشيف کی‌بان الإعلامي', title:'الصور والفيديوهات لهذا الملف', tab:'الوسائط', ready:'وسائط موثقة',
      all:'الكل', images:'الصور', videos:'الفيديو', emptyTitle:'لا توجد وسائط مسجلة لهذا الملف',
      emptyText:'ستظهر الصور والفيديوهات هنا بعد التحقق من الهوية والمصدر وحقوق الاستخدام.',
      none:'لا توجد وسائط في هذه الفئة.', loading:'جارٍ تحميل سجل الوسائط…', offline:'تعذر تحميل سجل الوسائط.', retry:'إعادة المحاولة',
      source:'عرض المصدر', details:'تفاصيل الوسائط', open:'التفاصيل', viewImage:'عرض الصورة', playVideo:'تشغيل الفيديو',
      externalVideo:'مشاهدة لدى المصدر', previous:'السابق', next:'التالي', close:'إغلاق', back:'العودة إلى التفاصيل',
      publisher:'الناشر', captured:'تاريخ الالتقاط', reviewed:'مراجعة المصدر', rightsChecked:'مراجعة الحقوق', rights:'حقوق الاستخدام',
      credit:'الإسناد', license:'الترخيص', publicDomain:'ملك عام', permitted:'بإذن', attribution:'مع ذكر المصدر',
      linkOnly:'رابط المصدر فقط', roleLaunch:'الإطلاق والمهمة', roleOperations:'العمليات والتحكم بالمهمة',
      roleFacility:'المنشآت والبنية التحتية', roleProduct:'المنتج والمعدات', roleHistory:'التاريخ والأحداث', roleGallery:'وسائط مرتبطة',
      image:'صورة', video:'فيديو', navigation:'تصفح الوسائط', noPreview:'المعاينة غير متاحة',
      detailsHint:'اختر الزر أدناه لفتح الوسائط كاملة.'
    }
  };
  var state = {
    key:null, name:'', lang:'fa', request:0, filter:'all', items:[], status:'idle', selected:0,
    lastFocus:null, catalog:null, viewMode:'details', tabMode:null, tabNav:null, tabParent:null,
    tabButton:null, tabLabel:null, createdNav:false
  };
  var observer = null, dialog = null, rootPanel = null, scheduled = false, observedBody = null;
  var dataUrl = 'data/media/catalog.v1.json?v=20261212-v256-gallery';

  function tr(k) {return (translations[state.lang] || translations.fa)[k] || k;}
  function langValid(lang) {return lang === 'en' || lang === 'ar' ? lang : 'fa';}
  function text(tag, cls, value) {var e=document.createElement(tag); if (cls) e.className=cls; if (value !== undefined && value !== null) e.textContent=String(value); return e;}
  function localized(obj) {
    if (!obj || typeof obj !== 'object') return '';
    return String(obj[state.lang] || obj.en || obj.fa || obj.ar || '');
  }
  function localPath(p) {
    return typeof p === 'string' && /^assets\/media\/[\w./-]+$/i.test(p) && !/(?:^|\/)\.\.?\//.test(p) && !p.includes('//') ? p : null;
  }
  function httpsUrl(u) {
    if (typeof u !== 'string') return null;
    try {var x=new URL(u); return x.protocol === 'https:' && x.hostname ? x.href : null;} catch (e) {return null;}
  }
  function mediaUrl(media) {return localPath(media.file_path) || httpsUrl(media.external_url);}
  function imageThumbnail(media) {return localPath(media.thumbnail_path) || (media.kind === 'image' ? mediaUrl(media) : null);}
  function embeddableVideo(media) {
    if (!media || media.kind !== 'video' || !media.rights || media.rights.usage === 'link_only') return false;
    var u=mediaUrl(media);
    if (!u) return false;
    return /\.(?:mp4|webm|ogg)(?:\?.*)?$/i.test(u);
  }
  function sortedAssets(list) {
    return list.slice().sort(function(a,b){return (a.sort_order||0)-(b.sort_order||0) || String(a.media_id||'').localeCompare(String(b.media_id||''));});
  }
  function isSupported(cat,id,registry) {return registry && registry.keyFor && registry.keyFor(cat,id);}
  function title(asset){return localized(asset.caption) || (asset.kind === 'video' ? tr('video') : tr('image'));}
  function splitCaption(value) {
    var s=String(value||'').trim();
    var match=s.match(/^(.{18,}?)\s*[؛;]\s*(.+)$/);
    if(match)return {heading:match[1].trim(),summary:match[2].trim()};
    // Parenthetical editorial notes (e.g. where a video is hosted) become
    // the short card summary instead of making the title unnecessarily long.
    match=s.match(/^(.{22,}?)\s*[（(]([^()（）]{5,})[）)]$/);
    if(match)return {heading:match[1].trim(),summary:match[2].trim()};
    return {heading:s,summary:''};
  }
  function shortText(value,max) {
    var chars=Array.from(String(value||''));
    if(chars.length<=max)return chars.join('');
    return chars.slice(0,Math.max(1,max-1)).join('').replace(/[\s،؛:,.]+$/,'')+'…';
  }
  function roleLabel(role) {
    var map={launch:'roleLaunch',operations:'roleOperations',facility:'roleFacility',product:'roleProduct',history:'roleHistory',gallery:'roleGallery',hero:'roleGallery'};
    return tr(map[role]||'roleGallery');
  }
  function cardHeading(asset) {return shortText(splitCaption(title(asset)).heading,68);}
  function cardSummary(asset) {
    var parts=splitCaption(title(asset));
    if(parts.summary)return shortText(parts.summary,112);
    var alt=localized(asset.alt);
    if(alt && alt!==title(asset))return shortText(alt,112);
    return roleLabel(asset.role);
  }
  function aria(button, str) {button.setAttribute('aria-label',str); button.title=str;}
  function button(cls,label){var e=text('button',cls,label);e.type='button';return e;}
  function mkLink(href,label,cls){var link=text('a',cls,label);link.href=href;link.target='_blank';link.rel='noopener noreferrer';return link;}
  function rightsLabel(usage) {
    if(usage==='public_domain')return tr('publicDomain');
    if(usage==='permission_granted')return tr('permitted');
    if(usage==='attribution_required')return tr('attribution');
    if(usage==='link_only')return tr('linkOnly');
    if(usage==='local_archive')return state.lang==='fa'?'آرشیو محلی؛ مجوز نیازمند بررسی جداگانه':state.lang==='ar'?'أرشيف محلي؛ يلزم التحقق من الترخيص':'Local archive; separate rights review required';
    return usage || '—';
  }
  function createDialog() {
    if (dialog && dialog.isConnected) return dialog;
    dialog=document.createElement('dialog');dialog.className='orbita-media-lightbox';dialog.id='orbitaMediaLightbox';
    dialog.setAttribute('aria-label',tr('title'));
    document.body.appendChild(dialog);
    dialog.addEventListener('click',function(e){if(e.target===dialog) closeViewer();});
    dialog.addEventListener('close',function(){dialog.replaceChildren(); if(state.lastFocus && state.lastFocus.isConnected) state.lastFocus.focus(); state.lastFocus=null;});
    dialog.addEventListener('keydown',function(e){
      if(state.viewMode!=='viewer')return;
      if(e.key==='ArrowRight'){e.preventDefault();moveViewer(state.lang==='en'?1:-1);}
      if(e.key==='ArrowLeft'){e.preventDefault();moveViewer(state.lang==='en'?-1:1);}
    });
    return dialog;
  }
  function closeViewer(){if(dialog && dialog.open) dialog.close();}
  function clearTabMount() {
    if(state.tabButton && state.tabButton.isConnected)state.tabButton.remove();
    if(rootPanel && rootPanel.isConnected)rootPanel.remove();
    if(state.createdNav && state.tabNav && state.tabNav.isConnected)state.tabNav.remove();
    rootPanel=null;state.tabButton=null;state.tabLabel=null;state.tabNav=null;state.tabParent=null;state.tabMode=null;state.createdNav=false;
  }
  function close(){closeViewer();state.request++;state.key=null;state.status='idle';clearTabMount();}
  function currentAssets() {return state.filter==='all'?state.items:state.items.filter(function(a){return a.kind===(state.filter==='images'?'image':'video');});}
  function moveViewer(step) {
    var all=state.items.filter(function(a){return a.kind==='image' || embeddableVideo(a);});
    if(!all.length) return;
    var current=state.items[state.selected];var i=all.indexOf(current);
    var next=all[(Math.max(i,0)+step+all.length)%all.length];
    var nextIndex=state.items.indexOf(next);
    if(nextIndex>=0) {state.selected=nextIndex;renderViewer();}
  }
  function renderViewer() {
    var m=state.items[state.selected];if(!m)return;
    state.viewMode='viewer';
    var d=createDialog();d.replaceChildren();d.lang=state.lang;d.dir=state.lang==='en'?'ltr':'rtl';
    var shell=text('div','orbita-media-viewer');
    var bar=text('header','orbita-media-viewer-bar');
    var label=text('div','orbita-media-viewer-heading');
    label.append(text('span','orbita-media-eyebrow',tr('eyebrow')),text('strong','',state.name));
    var actions=text('div','orbita-media-viewer-actions');
    var back=button('orbita-media-back',tr('back'));back.addEventListener('click',renderDetails);actions.append(back);
    var x=button('orbita-media-close','×');aria(x,tr('close'));x.addEventListener('click',closeViewer);actions.append(x);
    bar.append(label,actions);shell.append(bar);
    var frame=text('div','orbita-media-viewer-stage');
    var src=mediaUrl(m);
    if(m.kind==='image' && src){
      var pic=document.createElement('img');pic.src=src;pic.alt=localized(m.alt)||title(m);pic.decoding='async';pic.referrerPolicy='no-referrer';frame.append(pic);
    } else if(embeddableVideo(m)) {
      var vid=document.createElement('video');vid.src=src;vid.controls=true;vid.preload='metadata';vid.playsInline=true;frame.append(vid);
    }
    shell.append(frame);
    var cap=text('div','orbita-media-viewer-caption');
    cap.append(text('strong','',title(m)));
    var rights=m.rights || {};
    var summary=[m.source && m.source.publisher || '',rights.credit||'',rights.license||''].filter(Boolean).join(' · ');
    if(summary)cap.append(text('p','',summary));
    var proof=httpsUrl(m.source && m.source.url);
    if(proof)cap.append(mkLink(proof,tr('source')+' ↗','orbita-media-source'));
    shell.append(cap);
    if(state.items.filter(function(a){return a.kind==='image'||embeddableVideo(a);}).length>1){
      var nav=text('div','orbita-media-viewer-nav');nav.setAttribute('aria-label',tr('navigation'));
      var prev=button('orbita-media-nav',tr('previous'));prev.addEventListener('click',function(){moveViewer(-1);});
      var next=button('orbita-media-nav',tr('next'));next.addEventListener('click',function(){moveViewer(1);});
      nav.append(prev,next);shell.append(nav);
    }
    d.append(shell);
  }
  function openViewer(index, initiator) {
    state.selected=index;if(initiator)state.lastFocus=initiator;else if(!state.lastFocus)state.lastFocus=document.activeElement;
    var d=createDialog();renderViewer();if(!d.open)d.showModal();
  }
  function renderDetails(index) {
    if(typeof index==='number')state.selected=index;
    var m=state.items[state.selected];if(!m)return;
    state.viewMode='details';
    var d=createDialog();d.replaceChildren();d.lang=state.lang;d.dir=state.lang==='en'?'ltr':'rtl';
    var shell=text('div','orbita-media-details');
    var bar=text('header','orbita-media-viewer-bar');
    var label=text('div','orbita-media-viewer-heading');
    label.append(text('span','orbita-media-eyebrow',tr('details')),text('strong','',state.name));
    var x=button('orbita-media-close','×');aria(x,tr('close'));x.addEventListener('click',closeViewer);
    bar.append(label,x);shell.append(bar);
    var body=text('div','orbita-media-details-body');
    var preview=text('div','orbita-media-details-preview');
    var thumb=imageThumbnail(m);
    if(thumb){var img=document.createElement('img');img.src=thumb;img.alt=localized(m.alt)||title(m);img.loading='eager';img.decoding='async';img.referrerPolicy='no-referrer';preview.append(img);}
    else preview.append(text('span','orbita-media-details-placeholder',m.kind==='video'?'▶':'✦'),text('small','',tr('noPreview')));
    preview.append(text('span','orbita-media-type',m.kind==='video'?tr('video'):tr('image')));
    body.append(preview);
    var info=text('div','orbita-media-details-copy');
    info.append(text('h3','',title(m)));
    var parts=splitCaption(title(m));
    var summary=parts.summary || (localized(m.alt)!==title(m)?localized(m.alt):'') || roleLabel(m.role);
    if(summary)info.append(text('p','orbita-media-details-summary',summary));
    var meta=text('dl','orbita-media-details-meta');
    function addMeta(labelText,value){if(value===undefined||value===null||String(value).trim()==='')return;var row=text('div','');row.append(text('dt','',labelText),text('dd','',String(value)));meta.append(row);}
    addMeta(tr('publisher'),m.source&&m.source.publisher);
    addMeta(tr('captured'),m.captured_on);
    addMeta(tr('reviewed'),m.verification&&m.verification.reviewed_on);
    addMeta(tr('rights'),rightsLabel(m.rights&&m.rights.usage));
    addMeta(tr('credit'),m.rights&&m.rights.credit);
    addMeta(tr('license'),m.rights&&m.rights.license);
    if(meta.childNodes.length)info.append(meta);
    var proof=httpsUrl(m.source&&m.source.url);
    if(proof)info.append(mkLink(proof,tr('source')+' ↗','orbita-media-source'));
    body.append(info);shell.append(body);
    var footer=text('footer','orbita-media-details-footer');
    var src=mediaUrl(m);
    if(m.kind==='image' && src){
      var view=button('orbita-media-primary-action',tr('viewImage'));view.addEventListener('click',function(){openViewer(state.selected,null);});footer.append(view);
    } else if(m.kind==='video' && embeddableVideo(m)){
      var play=button('orbita-media-primary-action',tr('playVideo'));play.addEventListener('click',function(){openViewer(state.selected,null);});footer.append(play);
    } else if(m.kind==='video' && httpsUrl(src || (m.source&&m.source.url))){
      footer.append(mkLink(httpsUrl(src || m.source.url),tr('externalVideo')+' ↗','orbita-media-primary-action orbita-media-primary-link'));
    }
    footer.append(text('span','orbita-media-details-hint',tr('detailsHint')));shell.append(footer);
    d.append(shell);
  }
  function openDetails(index, initiator) {
    state.selected=index;state.lastFocus=initiator||document.activeElement;
    var d=createDialog();renderDetails(index);if(!d.open)d.showModal();
  }
  function renderCard(m,index) {
    var card=text('article','orbita-media-card');card.tabIndex=0;card.setAttribute('role','group');card.dataset.kind=m.kind;card.dataset.mediaId=m.media_id||'';
    card.setAttribute('aria-label',tr('details')+': '+title(m));
    var cover=text('div','orbita-media-card-cover');
    var thumb=imageThumbnail(m);var isVideo=m.kind==='video';
    if(thumb){var preview=document.createElement('img');preview.src=thumb;preview.alt=localized(m.alt)||cardHeading(m);preview.loading='lazy';preview.decoding='async';preview.referrerPolicy='no-referrer';cover.append(preview);}
    else cover.append(text('div','orbita-media-placeholder',isVideo?'▶':'✦'));
    cover.append(text('span','orbita-media-type',isVideo?tr('video'):tr('image')));
    if(isVideo)cover.append(text('span','orbita-media-play-glyph','▶'));
    card.append(cover);
    var info=text('div','orbita-media-card-info');
    info.append(text('strong','orbita-media-card-title',cardHeading(m)));
    info.append(text('p','orbita-media-card-summary',cardSummary(m)));
    var meta=text('div','orbita-media-card-meta');
    if(m.source&&m.source.publisher)meta.append(text('span','orbita-media-card-publisher',m.source.publisher));
    meta.append(text('span','orbita-media-card-kind',isVideo?tr('video'):tr('image')));
    info.append(meta);
    var trigger=button('orbita-media-card-action',tr('open')+' ←');
    trigger.addEventListener('click',function(e){e.stopPropagation();openDetails(index,trigger);});
    info.append(trigger);card.append(info);
    card.addEventListener('click',function(e){if(e.target.closest('a,button'))return;openDetails(index,card);});
    card.addEventListener('keydown',function(e){if(e.target!==card)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetails(index,card);}});
    return card;
  }
  function updateTabLabel() {
    if(!state.tabLabel)return;
    state.tabLabel.textContent=tr('tab');
    if(state.status==='ready' && state.items.length){
      var count=text('span','orbita-media-tab-count',String(state.items.length));
      state.tabLabel.append(count);
    }
  }
  function renderPanel() {
    if(!rootPanel || !rootPanel.isConnected)return;
    var p=rootPanel;p.replaceChildren();p.lang=state.lang;p.dir=state.lang==='en'?'ltr':'rtl';
    var head=text('div','orbita-media-heading');
    var icon=text('div','orbita-media-heading-mark');
    icon.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="6" width="26" height="21" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="11" cy="13" r="2.7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m5 24 7-7 5 5 4-4 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var heading=text('div','orbita-media-heading-copy');heading.append(text('span','orbita-media-eyebrow',tr('eyebrow')),text('h3','',tr('title')));
    var tally=text('span','orbita-media-count',state.status==='ready'?String(state.items.length)+' '+tr('ready'):'');
    head.append(icon,heading,tally);p.append(head);
    if(state.status==='loading'){p.append(text('div','orbita-media-msg',tr('loading')));updateTabLabel();return;}
    if(state.status==='error'){
      var alert=text('div','orbita-media-msg orbita-media-error',tr('offline'));alert.setAttribute('role','status');
      var retry=button('orbita-media-retry',tr('retry'));retry.addEventListener('click',function(){loadAssets(true);});alert.append(retry);p.append(alert);updateTabLabel();return;
    }
    if(!state.items.length){
      var empty=text('div','orbita-media-empty');
      empty.append(text('span','orbita-media-empty-glyph','✧'),text('strong','',tr('emptyTitle')),text('p','',tr('emptyText')));
      p.append(empty);updateTabLabel();return;
    }
    var filters=text('div','orbita-media-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label',tr('title'));
    [['all','all'],['images','images'],['videos','videos']].forEach(function(row){
      var kind=row[0],count=kind==='all'?state.items.length:state.items.filter(function(a){return a.kind===(kind==='images'?'image':'video');}).length;
      var btn=button('orbita-media-filter'+(state.filter===kind?' is-active':''),tr(row[1])+' '+count);
      btn.setAttribute('aria-pressed',state.filter===kind?'true':'false');btn.addEventListener('click',function(){state.filter=kind;renderPanel();});filters.append(btn);
    });p.append(filters);
    var selected=currentAssets();
    if(!selected.length){p.append(text('div','orbita-media-msg',tr('none')));updateTabLabel();return;}
    var grid=text('div','orbita-media-grid');selected.forEach(function(asset){grid.append(renderCard(asset,state.items.indexOf(asset)));});p.append(grid);updateTabLabel();
  }
  // Keep the selected tab in view in compact dossiers without scrolling
  // the entire detail panel or changing the page's position.
  function revealSelectedTab(button) {
    var nav = state.tabNav;
    if (!button || !nav || !nav.isConnected || typeof nav.scrollBy !== 'function') return;
    var box = nav.getBoundingClientRect(), item = button.getBoundingClientRect();
    var left = item.left < box.left + 7 ? item.left - box.left - 11 :
      item.right > box.right - 7 ? item.right - box.right + 11 : 0;
    if (left) nav.scrollBy({left:left, behavior:'instant'});
  }
  function deactivateGalleryTab() {
    if(!state.tabButton || !state.tabButton.isConnected || !rootPanel)return;
    state.tabButton.classList.remove('active');state.tabButton.setAttribute('aria-selected','false');state.tabButton.tabIndex=-1;
    rootPanel.classList.remove('active');rootPanel.hidden=true;
    if(state.tabMode==='standard' || state.tabMode==='fallback')rootPanel.style.display='none';
  }
  function activateGalleryTab() {
    if(!state.tabButton || !state.tabParent || !rootPanel)return;
    if(state.tabMode==='verified'){
      state.tabNav.querySelectorAll('[data-verified-index]').forEach(function(b){b.classList.remove('active');b.setAttribute('aria-selected','false');b.tabIndex=-1;});
      state.tabParent.querySelectorAll('[data-verified-panel]').forEach(function(panel){panel.classList.remove('active');panel.hidden=true;});
      state.tabButton.classList.add('active');state.tabButton.setAttribute('aria-selected','true');state.tabButton.tabIndex=0;
      rootPanel.classList.add('active');rootPanel.hidden=false;
    } else if(state.tabMode==='recovery'){
      state.tabNav.querySelectorAll('[data-recovery-tab]').forEach(function(b){b.setAttribute('aria-selected','false');b.tabIndex=-1;});
      state.tabParent.querySelectorAll('.recovery-tab-panel').forEach(function(panel){panel.hidden=true;});
      state.tabButton.setAttribute('aria-selected','true');state.tabButton.tabIndex=0;rootPanel.hidden=false;
    } else {
      state.tabNav.querySelectorAll('.site-tab-btn').forEach(function(b){b.classList.remove('active');b.setAttribute('aria-selected','false');});
      state.tabParent.querySelectorAll('.site-tab-content').forEach(function(panel){panel.classList.remove('active');panel.style.display='none';});
      state.tabButton.classList.add('active');state.tabButton.setAttribute('aria-selected','true');
      rootPanel.classList.add('active');rootPanel.hidden=false;rootPanel.style.display='flex';
    }
    revealSelectedTab(state.tabButton);
    renderPanel();
  }
  function createTabContext(body) {
    var nav=body.querySelector('.recovery-tabs, .verified-tabs, .site-tabs:not(.country-profile-tabs)');
    var mode='fallback',parent=body,panelSelector='.site-tab-content',created=false;
    if(nav){
      if(nav.classList.contains('recovery-tabs')){mode='recovery';parent=nav.closest('.recovery-dossier')||nav.parentElement;panelSelector='.recovery-tab-panel';}
      else if(nav.classList.contains('verified-tabs')){mode='verified';parent=nav.closest('.verified-profile')||nav.parentElement;panelSelector='[data-verified-panel]';}
      else {mode='standard';parent=nav.parentElement;panelSelector='.site-tab-content';}
    } else {
      nav=text('nav','site-tabs orbita-media-fallback-tabs');nav.setAttribute('role','tablist');nav.setAttribute('aria-label',tr('tab'));body.append(nav);created=true;
    }
    return {nav:nav,parent:parent,mode:mode,panelSelector:panelSelector,created:created};
  }
  function installPanel(){
    if(!state.key)return;
    var d=document.getElementById('detail'),body=document.getElementById('detailBody');
    if(!d||!body||!d.classList.contains('open'))return;
    if(rootPanel&&rootPanel.isConnected&&rootPanel.dataset.key===state.key&&state.tabButton&&state.tabButton.isConnected)return;
    clearTabMount();
    var ctx=createTabContext(body);state.tabNav=ctx.nav;state.tabParent=ctx.parent;state.tabMode=ctx.mode;state.createdNav=ctx.created;
    var tab=text('button','site-tab-btn orbita-media-tab');tab.type='button';tab.id='orbitaMediaTab';tab.setAttribute('role','tab');tab.setAttribute('aria-selected','false');tab.setAttribute('aria-controls','orbitaMediaPanel');tab.tabIndex=-1;
    if(ctx.mode==='verified'){
      tab.classList.add('verified-tab');tab.setAttribute('data-verified-index','media');
    } else if(ctx.mode==='recovery'){
      tab.setAttribute('data-recovery-tab','media');
    }
    var label=text('span','orbita-media-tab-label',tr('tab'));tab.append(label);state.tabButton=tab;state.tabLabel=label;ctx.nav.append(tab);
    var panelClass='orbita-media-section';
    if(ctx.mode==='recovery')panelClass+=' recovery-tab-panel';
    else panelClass+=' site-tab-content';
    if(ctx.mode==='verified')panelClass+=' verified-panel';
    var panel=text('section',panelClass);panel.id='orbitaMediaPanel';panel.dataset.key=state.key;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','orbitaMediaTab');panel.hidden=true;
    if(ctx.mode==='verified')panel.setAttribute('data-verified-panel','media');
    if(ctx.mode==='standard'||ctx.mode==='fallback')panel.style.display='none';
    var panels=ctx.parent.querySelectorAll(ctx.panelSelector);var last=panels.length?panels[panels.length-1]:null;
    if(last)last.insertAdjacentElement('afterend',panel);else ctx.nav.insertAdjacentElement('afterend',panel);
    rootPanel=panel;
    tab.addEventListener('click',function(){activateGalleryTab();});
    ctx.nav.addEventListener('click',function(e){
      var other=e.target.closest('button');
      if(other&&other!==tab){
        deactivateGalleryTab();
        Promise.resolve().then(function(){revealSelectedTab(other);});
      }
    },true);
    ctx.nav.addEventListener('keydown',function(e){
      if(['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key)<0)return;
      var tabs=Array.prototype.slice.call(ctx.nav.querySelectorAll('button:not([disabled])'));
      var index=tabs.indexOf(e.target.closest('button'));if(index<0)return;
      var next=index;
      if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else next=(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      e.preventDefault();e.stopPropagation();tabs[next].focus();tabs[next].click();
    },true);
    renderPanel();
  }
  function scheduleInstall(){if(scheduled)return;scheduled=true;Promise.resolve().then(function(){scheduled=false;installPanel();});}
  function observe(){
    var b=document.getElementById('detailBody');if(!b||typeof MutationObserver==='undefined')return;
    if(observer&&observedBody===b)return;
    if(observer)observer.disconnect();observedBody=b;
    observer=new MutationObserver(function(){if(state.key&&(!rootPanel||!rootPanel.isConnected||!state.tabButton||!state.tabButton.isConnected))scheduleInstall();});
    observer.observe(b,{childList:true,subtree:false});
  }
  function loadAssets(retry){
    var registry=(typeof window!=='undefined'?window.ORBITA_MEDIA_BANK:null);
    if(!registry||!registry.load){state.status='error';renderPanel();return Promise.resolve(false);}
    if(retry)registry.clearCache();
    var req=state.request;state.status='loading';renderPanel();
    return registry.load(dataUrl).then(function(catalog){
      if(req!==state.request)return false;
      state.items=sortedAssets(registry.published(catalog,state.key)||[]);state.catalog=catalog;state.status='ready';renderPanel();return true;
    }).catch(function(){if(req===state.request){state.status='error';renderPanel();}return false;});
  }
  function onProfileOpen(p,lang){
    if(!p||!p.o||!p.o.id){close();return false;}
    var registry=(typeof window!=='undefined'?window.ORBITA_MEDIA_BANK:null);
    var cat=p.cat||p.o.cat||p.kind||'';var key=isSupported(cat,String(p.o.id),registry);
    if(!key){close();return false;}
    closeViewer();state.request++;state.key=key;state.name=String((lang==='fa'?p.o.fa:p.o.en)||p.o.en||p.o.fa||p.o.id);
    state.lang=langValid(lang);state.items=[];state.filter='all';state.status='loading';state.viewMode='details';
    scheduleInstall();observe();loadAssets();return true;
  }
  return Object.freeze({
    onProfileOpen:onProfileOpen,onPanelClose:close,openViewer:openViewer,openDetails:openDetails,closeViewer:closeViewer,
    isSupported:isSupported,localPath:localPath,httpsUrl:httpsUrl,embeddableVideo:embeddableVideo,
    sortedAssets:sortedAssets,cardHeading:cardHeading,cardSummary:cardSummary,
    getState:function(){return {key:state.key,status:state.status,count:state.items.length,lang:state.lang,tabMode:state.tabMode,viewMode:state.viewMode};}
  });
}));
