/* Keyban hi-res imagery overlay (v74).
 * Streams NASA GIBS Blue Marble tiles (public domain, 500 m/px) on top of the base globe, only for the
 * part of the Earth the camera looks at. Same shader as the base surface, so day/night, relief,
 * specular and borders stay identical.
 * Tile grid = GIBS EPSG:4326 "500m": level L has 36*2^-... deg tiles: span = 288/2^L deg, 512 px each.
 * Files: assets/tex-hi/L{L}/{row}_{col}.jpg. Level 6 may live on another host: window.KEYBAN_HI_BASES = {6:'https://…/'}.
 */
(function(global){
  'use strict';
  const G = global.RaspehrGlobe, T = global.THREE;
  if (!G || !T || !G.GlobeEngine) return;
  const R = 1.72, DEG = Math.PI / 180;
  const MIN_L = 3, TILE_PX = 512;
  const span = L => 288 / Math.pow(2, L);
  const density = L => TILE_PX / span(L);            // texels per degree
  const cfg = () => Object.assign({bases:{}, maxLevel:5}, global.KEYBAN_HI_CONFIG || {});

  class HiRes {
    constructor(engine){
      this.e = engine; this.tiles = new Map(); this.queue = []; this.loading = 0; this.lastRun = 0;
      this.group = new T.Group(); this.group.name = 'hires-imagery';
      engine.globeGroup.add(this.group);
      this.mobile = Math.min(innerWidth, innerHeight) < 700;
      this.cap = this.mobile ? 48 : 110;
      this.maxLoading = this.mobile ? 3 : 5;
      this.status = {level:0, shown:0, loading:0, failed:0};
      this.failedLevels = {};
    }
    baseFor(L){
      const c = cfg(); const b = c.bases[L];
      return (b != null ? b : 'assets/tex-hi/') + 'L' + L + '/';
    }
    material(){
      const e = this.e, m = e.createEarthTileMaterial();
      const z0 = e.levelMaterials && e.levelMaterials.z0;
      m.uniforms.uNightA = {value: z0 && z0[0] ? z0[0].uniforms.uNightTile.value : e.fallbackTextures[1]};
      m.uniforms.uNightB = {value: z0 && z0[1] ? z0[1].uniforms.uNightTile.value : e.fallbackTextures[1]};
      m.uniforms.uFade = {value: 0};
      let f = m.fragmentShader;
      f = f.replace('uniform sampler2D uNightTile;', 'uniform sampler2D uNightA; uniform sampler2D uNightB; uniform float uFade;');
      f = f.replace('vec3 night=texture2D(uNightTile,vTileUv).rgb;',
        'vec2 nUv=vec2(fract(vGlobalUv.x*2.0),vGlobalUv.y); vec3 night=(vGlobalUv.x<0.5?texture2D(uNightA,nUv):texture2D(uNightB,nUv)).rgb;');
      f = f.replace('gl_FragColor=vec4(color,1.0);', 'gl_FragColor=vec4(color,uFade);');
      m.fragmentShader = f; m.transparent = true; m.depthWrite = false; m.depthTest = true;
      m.polygonOffset = true;
      return m;
    }
    geometry(L, row, col){
      const s = span(L), n = L <= 3 ? 24 : L === 4 ? 16 : 8;
      const lat0 = 90 - row * s, lon0 = -180 + col * s;
      const pos = new Float32Array((n + 1) * (n + 1) * 3), uv = new Float32Array((n + 1) * (n + 1) * 2);
      let p = 0, q = 0;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++){
        const v = geoToV(lat0 - s * j / n, lon0 + s * i / n, R * 1.0006);
        pos[p++] = v[0]; pos[p++] = v[1]; pos[p++] = v[2];
        uv[q++] = i / n; uv[q++] = 1 - j / n;
      }
      const idx = [];
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){
        const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
      g.setAttribute('normal', new T.BufferAttribute(pos.slice(), 3)); // normalised in shader via modelMatrix
      g.setIndex(idx);
      const nrm = g.attributes.normal; for (let k = 0; k < nrm.count; k++){ const x = nrm.getX(k), y = nrm.getY(k), z = nrm.getZ(k), l = Math.hypot(x, y, z); nrm.setXYZ(k, x / l, y / l, z / l); }
      return g;
    }
    request(L, row, col, key){
      const t = {key, L, row, col, state:'queued', mesh:null, tex:null, fade:0, used:0};
      this.tiles.set(key, t); this.queue.push(t); return t;
    }
    pump(){
      while (this.loading < this.maxLoading && this.queue.length){
        const t = this.queue.shift(); if (t.state !== 'queued') continue;
        t.state = 'loading'; this.loading++;
        const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
        img.onload = () => {
          this.loading--;
          if (t.state !== 'loading') return;
          const tex = new T.Texture(img); tex.flipY = true;
          if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace; else if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
          tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter;
          tex.needsUpdate = true; t.tex = tex;
          const m = this.material(); m.uniforms.uDayTile.value = tex;
          m.polygonOffsetFactor = -t.L; m.polygonOffsetUnits = -t.L;
          const mesh = new T.Mesh(this.geometry(t.L, t.row, t.col), m);
          mesh.renderOrder = 10 + t.L; mesh.frustumCulled = false; mesh.matrixAutoUpdate = true;
          t.mesh = mesh; t.state = 'ready'; t.born = performance.now(); this.group.add(mesh);
        };
        img.onerror = () => {
          this.loading--; t.state = 'failed'; t.failedAt = performance.now();
          this.failedLevels[t.L] = (this.failedLevels[t.L] || 0) + 1; this.status.failed++;
        };
        img.src = this.baseFor(t.L) + t.row + '_' + t.col + '.jpg';
      }
    }
    dispose(t){
      if (t.mesh){ this.group.remove(t.mesh); t.mesh.geometry.dispose(); t.mesh.material.dispose(); }
      if (t.tex) t.tex.dispose();
      t.state = 'gone'; this.tiles.delete(t.key);
    }
    update(now){
      const e = this.e; if (!e.camera || !e.renderer) return;
      // fades run every call (cheap)
      const pn = performance.now();
      for (const t of this.tiles.values()) if (t.mesh){
        const f = Math.min(1, (pn - t.born) / 260);
        if (t.mesh.material.uniforms.uFade.value !== f) t.mesh.material.uniforms.uFade.value = f;
      }
      if (now - this.lastRun < 120) return; this.lastRun = now;
      const z0 = e.levelMaterials && e.levelMaterials.z0;
      if (z0 && z0[0]) for (const t of this.tiles.values()) if (t.mesh){
        const u = t.mesh.material.uniforms;
        u.uNightA.value = z0[0].uniforms.uNightTile.value; u.uNightB.value = z0[1].uniforms.uNightTile.value;
      }
      const cam = e.camera, c = cfg();
      e.globeGroup.updateMatrixWorld(true);
      const local = e.globeGroup.worldToLocal(cam.position.clone());
      const d = local.length(), h = d - R; if (h <= 0) return;
      const H = e.renderer.domElement.clientHeight || 800, dpr = e.renderer.getPixelRatio ? e.renderer.getPixelRatio() : 1;
      const tanH = Math.tan(cam.fov * DEG / 2);
      const pxDeg = (R * DEG) * H * dpr / (2 * h * tanH);
      let maxL = c.maxLevel; while (maxL > MIN_L && this.failedLevels[maxL] > 6) maxL--;
      let L = MIN_L; while (L < maxL && density(L) < pxDeg * 0.7) L++;
      const active = pxDeg > 17;
      this.status.level = active ? L : 0;
      const lat = Math.asin(local.y / d) / DEG, lon = Math.atan2(-local.z, local.x) / DEG;
      const horizon = Math.acos(R / d) / DEG;
      const aspect = cam.aspect || 1;
      const foot = Math.atan(tanH * Math.max(1, aspect) * 1.15 * h / R / Math.max(0.2, 1)) / DEG; // coarse
      const rad = Math.min(horizon, Math.max(foot * 1.3, (span(L) * 0.9)));
      const need = new Set();
      if (active){
        const s = span(L), rows = Math.round(180 / s), cols = Math.round(360 / s);
        const r0 = Math.max(0, Math.floor((90 - (lat + rad + s)) / s)), r1 = Math.min(rows - 1, Math.ceil((90 - (lat - rad - s)) / s));
        const cand = [];
        for (let r = r0; r <= r1; r++){
          const tl = 90 - (r + 0.5) * s, cosl = Math.max(0.05, Math.cos(tl * DEG));
          const dl = Math.min(180, (rad + s) / cosl);
          for (let col = 0; col < cols; col++){
            const tlon = -180 + (col + 0.5) * s;
            let dx = Math.abs(((tlon - lon + 540) % 360) - 180);
            if (dx > dl + s) continue;
            const a1 = lat * DEG, a2 = tl * DEG, dd = Math.acos(Math.min(1, Math.max(-1, Math.sin(a1) * Math.sin(a2) + Math.cos(a1) * Math.cos(a2) * Math.cos(dx * DEG)))) / DEG;
            if (dd < rad + s * 0.75) cand.push([dd, r, col]);
          }
        }
        cand.sort((a, b) => a[0] - b[0]);
        for (const [, r, col] of cand.slice(0, this.mobile ? 20 : 36)){
          const key = L + '/' + r + '_' + col; need.add(key);
          let t = this.tiles.get(key);
          if (!t) this.request(L, r, col, key);
          else if (t.state === 'failed' && pn - t.failedAt > 8000){ t.state = 'queued'; this.queue.push(t); }
          if (t) t.used = pn;
        }
      }
      // keep other-level tiles that still cover while the current level is incomplete; drop stale ones
      let ready = 0; for (const k of need){ const t = this.tiles.get(k); if (t && t.state === 'ready') ready++; }
      const complete = need.size > 0 && ready >= need.size;
      for (const t of [...this.tiles.values()]){
        if (need.has(t.key)){ t.used = pn; continue; }
        const stale = pn - t.used;
        if (t.L !== L && !complete && active && t.state === 'ready' && stale < 4000) continue; // bridge between levels
        if (!active || stale > (t.L === L ? 2500 : 600)) this.dispose(t);
      }
      if (this.tiles.size > this.cap){
        const old = [...this.tiles.values()].filter(t => !need.has(t.key)).sort((a, b) => a.used - b.used);
        for (const t of old){ if (this.tiles.size <= this.cap) break; this.dispose(t); }
      }
      this.queue = this.queue.filter(t => t.state === 'queued' && (need.has(t.key)));
      this.queue.sort((a, b) => 0);
      this.pump();
      this.status.shown = [...this.tiles.values()].filter(t => t.state === 'ready').length;
      this.status.loading = this.loading + this.queue.length;
    }
  }
  function geoToV(lat, lon, r){
    const p = lat * DEG, l = lon * DEG;
    return [r * Math.cos(p) * Math.cos(l), r * Math.sin(p), -r * Math.cos(p) * Math.sin(l)];
  }
  const proto = G.GlobeEngine.prototype, orig = proto.updateImageryLevel;
  proto.updateImageryLevel = function(now){
    try {
      if (!this._hires && this.globeGroup && this.levelMaterials && this.levelMaterials.z0 && this.textureQuality) this._hires = new HiRes(this);
      if (this._hires) this._hires.update(now);
    } catch (err) { if (!this._hiresErr){ this._hiresErr = 1; console.error('[Keyban hires]', err); } }
    return orig.apply(this, arguments);
  };
  G.HiResImagery = HiRes;
})(typeof window !== 'undefined' ? window : globalThis);
