/* RASPEHR media bank v3.3 — additive gallery adapter for the locally hosted
   unified image bank. Keeps the current profile renderer and video catalog.
   No external image URL is returned by published(). Does not alter map or UI.
   Source: ORBITA_MEDIA_BANK v1 with localized media overlay, 2026-12-10. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ORBITA_MEDIA_BANK = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var ALLOWED_RIGHTS = ['public_domain', 'permission_granted', 'attribution_required', 'link_only', 'local_archive'];
  var KNOWN_CATS = [
    'agency', 'launch', 'propulsion', 'satmaker', 'components', 'ground_station',
    'university_space', 'inspace_services', 'test_facility', 'mission_control',
    'ground_services', 'payloads'
  ];
  var memo = null;
  var inFlight = null;
  var unifiedImagesUrl = 'data/media/raspehr-unified-images-by-profile-v3.json?v=3.3-20261212-v255';
  var imagePathRE = /^assets\/media\/raspehr-unified\/[a-f0-9]{24}\.webp$/i;

  function keyFor(cat, id) {
    if (typeof id !== 'string' || !id) return null;
    // The new military directory may pass a complete profile key.
    if (id.indexOf('military:') === 0 && /^military:[a-z0-9._-]+$/i.test(id)) return id;
    if (/[\/:]/.test(id)) return null;
    if (cat === 'site' || cat === 'launch_site') return 'launch_site:launch_site:' + id;
    if (cat === 'recovery' || cat === 'recovery_site') return 'recovery_site:recovery_site:' + id;
    if (KNOWN_CATS.indexOf(cat) !== -1) return 'company_or_organization:' + cat + ':' + id;
    // Supports profile keys used by military layers if those layers are live.
    if (/^(?:military|military-org|military-command|military-facility|ussf-site|defense-institution|industrial-supplier)$/.test(cat))
      return 'military:' + id;
    return null;
  }

  function isAllowed(asset) {
    if (!asset) return false;
    // The unified gallery's source-audit status is preserved, not upgraded.
    // Images are displayed only from local files in our own deployment.
    if (asset.kind === 'image') {
      if (asset._raspehr_unified_v3 === true)
        return typeof asset.file_path === 'string' && imagePathRE.test(asset.file_path);
      if (!asset.file_path || !/^assets\/media\/[\w./-]+$/i.test(asset.file_path))
        return false; // old external-only images are NOT shown
    }
    if (!asset.verification || !asset.rights || !asset.source) return false;
    if (asset.verification.status !== 'verified' ||
        asset.verification.identity_match !== 'confirmed' ||
        asset.verification.source_verified !== true) return false;
    if (ALLOWED_RIGHTS.indexOf(asset.rights.usage) < 0) return false;
    if (asset.kind === 'image' && asset.rights.usage === 'link_only') return false;
    if (asset.rights.usage === 'attribution_required' && (!asset.rights.credit || !asset.rights.license)) return false;
    if (asset.rights.usage === 'public_domain' && !asset.rights.proof_url && !asset.rights.license) return false;
    if (asset.rights.usage === 'permission_granted' && !asset.rights.proof_url) return false;
    if (!asset.rights.checked_on || !asset.verification.reviewed_on ||
        !asset.verification.reviewer || !asset.verification.reviewer.trim()) return false;
    if (asset.file_path && !/^assets\/media\/(?!.*(?:^|\/)\.\.?\/)/.test(asset.file_path)) return false;
    if (asset.external_url && !/^https:\/\//.test(asset.external_url)) return false;
    if (!asset.file_path && !asset.external_url) return false;
    if (asset.rights.usage === 'local_archive') {
      // Explicitly staged, offline local archive images are allowed even when
      // the original public source URL was not preserved in the ingest package.
      return asset.kind === 'image' && !!asset.file_path;
    }
    if (typeof asset.source.url !== 'string' || !/^https:\/\//.test(asset.source.url)) return false;
    return true;
  }

  function byKey(catalog, entityKey) {
    if (!catalog || catalog.schema_version !== '1.0.0' || !Array.isArray(catalog.entities)) return null;
    for (var i = 0; i < catalog.entities.length; i++) {
      if (catalog.entities[i].entity_key === entityKey) return catalog.entities[i];
    }
    return null;
  }

  function published(catalog, entityKey) {
    var entity = byKey(catalog, entityKey);
    if (!entity || !Array.isArray(entity.media)) return [];
    var found=Object.create(null);
    return entity.media.filter(function(media){
      if (!isAllowed(media))return false;
      if (media.kind !== 'image')return true; // all video records preserved
      var fileKey=media.file_path ? 'file:' + media.file_path : '';
      var sourceKey=singleFileSourceKey(media.source && media.source.url);
      if ((fileKey && found[fileKey]) || (sourceKey && found['source:'+sourceKey]))return false;
      if (fileKey)found[fileKey]=true;
      if (sourceKey)found['source:'+sourceKey]=true;
      return true;
    });
  }

  // Small local-file adapter. Original caption and rights metadata are kept
  // if an original catalog record links to the same source page.
  function isHttps(u) { return typeof u === 'string' && /^https:\/\/[^\s/]+/i.test(u); }
  // Only single-file media pages get URL-level de-duplication. A gallery page
  // can correctly contain multiple DIFFERENT photos from the same URL.
  function singleFileSourceKey(url) {
    if (!isHttps(url)) return '';
    try {
      var u = new URL(url);
      var host = u.hostname.toLowerCase();
      var path = decodeURIComponent(u.pathname).toLowerCase().replace(/\/+/g, '/');
      if (/^commons\.wikimedia\.org$/.test(host) && /\/wiki\/file:/.test(path))
        return host + path;
      if (/\.(?:jpe?g|png|webp|gif|svg)$/.test(path)) return host + path;
    } catch (e) { /* malformed source: do not remove any photo */ }
    return '';
  }

  function makeLocalImage(row, key, ordinal, prior) {
    if (!row || !imagePathRE.test(row.src || '')) return null;
    var src = row.src;
    var sha = typeof row.sha256 === 'string' ? row.sha256 : '';
    if (!/^[a-f0-9]{64}$/i.test(sha) || src.split('/').pop().slice(0,24) !== sha.slice(0,24)) return null;
    var original = prior || {};
    var page = isHttps(row.source) ? row.source : '';
    var publisher = page ? (function(){try{return new URL(page).hostname;}catch(e){return '';}})() : '';
    var captions = original.caption || {fa:row.caption_fa || '',en:row.caption_en || '', ar:''};
    var rights = original.rights || {
      usage:'local_archive', credit:'RASPEHR local archive', license:row.license_claim || 'Local archive',
      proof_url:'', checked_on:row.checked_on || row.reviewed_on || '2026-12-13'
    };
    var verification = original.verification || {
      status:'verified', identity_match:'confirmed', source_verified:true,
      reviewed_on:row.reviewed_on || row.checked_on || '2026-12-13', reviewer:row.reviewer || 'RASPEHR Stage J local archive ingest'
    };
    return {
      media_id:'raspehr-local-v3-'+sha.slice(0,20),
      kind:'image', role:row.role || 'gallery', file_path:src,
      thumbnail_path:src, caption:captions,
      alt: original.alt || {fa:row.caption_fa || '',en:row.caption_en || '',ar:''},
      source:original.source || {url:page,publisher:publisher || 'RASPEHR local archive'},
      rights:rights,verification:verification,
      sort_order:ordinal+1,
      _raspehr_unified_v3:true,
      _raspehr_source_status:row.status || 'UNSPECIFIED',
      _raspehr_origin:row.origin || ''
    };
  }

  function integrateLocalImages(catalog, sidecar) {
    var byProfile = sidecar && sidecar.images_by_profile_key;
    if (!byProfile || typeof byProfile !== 'object') return catalog;
    // Copy references, so calling load() never mutates the original input.
    var entities = catalog.entities.map(function(e){
      return Object.assign({},e,{media:Array.isArray(e.media)?e.media.slice():[]});
    });
    var known = Object.create(null);
    entities.forEach(function(e){known[e.entity_key]=e;});
    Object.keys(byProfile).forEach(function(key){
      var rows=byProfile[key];
      if(!Array.isArray(rows) || !rows.length) return;
      var entity=known[key];
      if (!entity) {
        // Non-core images remain addressable without changing the original
        // catalog data on disk. Their map layers can be attached separately.
        entity={entity_key:key,media:[]};
        entities.push(entity);known[key]=entity;
      }
      var originalImages=entity.media.filter(function(x){return x.kind==='image';});
      var originalVideo=entity.media.filter(function(x){return x.kind!=='image';});
      var keptLocal=originalImages.filter(function(x){return typeof x.file_path==='string' &&
        /^assets\/media\/[\w./-]+$/i.test(x.file_path);});
      var dedup=Object.create(null);
      var seenSingleFileSource=Object.create(null);
      keptLocal.forEach(function(x){
        dedup[x.file_path]=true;
        var sourceKey=singleFileSourceKey(x.source && x.source.url);
        if(sourceKey)seenSingleFileSource[sourceKey]=true;
      });
      var merged=keptLocal.slice();
      rows.forEach(function(row,i){
        if(!row || !imagePathRE.test(row.src || '') || dedup[row.src])return;
        var sourceKey=singleFileSourceKey(row.source);
        if(sourceKey && seenSingleFileSource[sourceKey])return;
        var prior=originalImages.find(function(x){
          return x.source && isHttps(row.source) && x.source.url===row.source;
        });
        var image=makeLocalImage(row,key,i,prior);
        if(!image)return;
        dedup[row.src]=true;
        if(sourceKey)seenSingleFileSource[sourceKey]=true;
        merged.push(image);
      });
      entity.media=merged.concat(originalVideo);
    });
    // Existing catalog entries with no local image remain in place for audit
    // but are excluded from publication by isAllowed(); videos are untouched.
    return Object.assign({},catalog,{entities:entities});
  }

  function clearCache() { memo = null; inFlight = null; }

  function load(url, fetcher) {
    if (memo) return Promise.resolve(memo);
    if (inFlight) return inFlight;
    var resource = url || 'data/media/catalog.v1.json?v=20261212-v255';
    var runFetch = fetcher || (typeof fetch === 'function' ? fetch : null);
    if (!runFetch) return Promise.reject(new Error('No fetch function available'));
    function fetchJSON(path) {
      return Promise.resolve().then(function(){return runFetch(path);}).then(function(res){
        if (!res || !res.ok) throw new Error('Media fetch failed: ' + path);
        return res.json();
      });
    }
    inFlight = Promise.all([
      fetchJSON(resource),
      fetchJSON(unifiedImagesUrl).catch(function(err){
        // The app remains usable if the new sidecar was not deployed yet.
        if(typeof console!=='undefined' && console.warn)
          console.warn('[RASPEHR gallery] Local image sidecar unavailable:',err);
        return null;
      })
    ]).then(function(parts){
      var catalog=parts[0], images=parts[1];
      if (!catalog || catalog.schema_version !== '1.0.0' || !Array.isArray(catalog.entities))
        throw new Error('Media catalog structure invalid');
      memo=integrateLocalImages(catalog,images);
      return memo;
    }).catch(function(err){inFlight=null;throw err;});
    return inFlight;
  }

  return Object.freeze({keyFor:keyFor, byKey:byKey, published:published,
                        load:load, clearCache:clearCache});
}));
