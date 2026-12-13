#!/usr/bin/env python3
"""Controlled Chromium QA for K4 using the real satellite JS/CSS and a MapLibre API mock."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'QA_K4'
OUT.mkdir(parents=True, exist_ok=True)
MODULE = (ROOT / 'assets/js/raspehr-satellite-map-v268.js').read_text(encoding='utf-8')
CONFIG = (ROOT / 'assets/js/raspehr-satellite-config.js').read_text(encoding='utf-8')
CSS = (ROOT / 'assets/css/raspehr-satellite-map-v268.css').read_text(encoding='utf-8')

MOCK_MAP = r'''(() => {
  const clone = x => JSON.parse(JSON.stringify(x));
  class FakeMap {
    constructor() {
      this.zoom = 2;
      this.handlers = {};
      this.style = {
        version:8,
        sources:{'mock-base':{type:'geojson'},'orbita-country-interaction':{type:'geojson'}},
        layers:[
          {id:'background',type:'background',layout:{},paint:{}},
          {id:'land-fill',type:'fill',source:'mock-base',layout:{},paint:{}},
          {id:'water-fill',type:'fill',source:'mock-base',layout:{},paint:{}},
          {id:'road-line',type:'line',source:'mock-base',layout:{},paint:{}},
          {id:'place-label',type:'symbol',source:'mock-base',layout:{},paint:{}},
          {id:'orbita-country-hit',type:'fill',source:'orbita-country-interaction',layout:{},paint:{}},
          {id:'orbita-country-hover',type:'fill',source:'orbita-country-interaction',layout:{},paint:{}},
          {id:'orbita-marker-layer',type:'symbol',source:'mock-base',layout:{},paint:{}}
        ]
      };
    }
    on(name, fn) { (this.handlers[name] ||= []).push(fn); return this; }
    fire(name, data={}) { (this.handlers[name]||[]).forEach(fn=>fn(data)); return this; }
    getZoom() { return this.zoom; }
    setZoom(z) { this.zoom=z; this.fire('zoom'); this.fire('zoomend'); }
    getStyle() { return this.style; }
    getLayer(id) { return this.style.layers.find(x=>x.id===id) || null; }
    getSource(id) { return this.style.sources[id] || null; }
    addSource(id, source) { if(this.style.sources[id]) throw new Error('source exists'); this.style.sources[id]=clone(source); }
    removeSource(id) { if(this.style.layers.some(x=>x.source===id)) throw new Error('source in use'); delete this.style.sources[id]; }
    addLayer(layer, beforeId) {
      if(this.getLayer(layer.id)) throw new Error('layer exists');
      const copy=clone(layer);
      const index=beforeId ? this.style.layers.findIndex(x=>x.id===beforeId) : -1;
      if(index>=0) this.style.layers.splice(index,0,copy); else this.style.layers.push(copy);
    }
    removeLayer(id) { const i=this.style.layers.findIndex(x=>x.id===id); if(i>=0)this.style.layers.splice(i,1); }
    getLayoutProperty(id, prop) { const l=this.getLayer(id); return l && l.layout ? l.layout[prop] : undefined; }
    setLayoutProperty(id, prop, value) { const l=this.getLayer(id); if(!l)throw new Error('missing layer '+id); l.layout ||= {}; l.layout[prop]=value; }
    triggerRepaint() {}
    setStyle(style) { this.style=clone(style); this.fire('style.load'); }
  }
  window.map = new FakeMap();
  window.RASPEHR_BASEMAP_STATE = {mode:"online", transitioning:false};
})();'''

HTML = '''<!doctype html><html lang="fa" dir="rtl" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--panel:rgba(255,255,255,.96);--panel-solid:#fff;--bg2:#f1f5f8;--text:#193044;--muted:#65798a;--line:#cbd7df;--shadow:0 8px 28px rgba(0,0,0,.16);--accent:#007d91;--rose:#b34d4d}
:root[data-theme="navy"]{--panel:rgba(9,25,42,.96);--panel-solid:#10263b;--bg2:#1b344b;--text:#edf4f8;--muted:#a7bac8;--line:#36516a;--shadow:0 8px 28px rgba(0,0,0,.35);--accent:#56c4d0;--rose:#f29a9a}
body{margin:0;background:var(--bg2);color:var(--text);font-family:system-ui,Arial,sans-serif}#map{height:100vh}
.sidebar{position:absolute;top:0;right:0;width:260px;height:50vh}.sidebar.open{display:block}
</style></head><body><div id="map"></div><aside id="sidebar" class="sidebar collapsed"></aside>
<section id="raspehrSatelliteControl" class="raspehr-satellite-switch" aria-label="Map view" hidden>
 <div class="raspehr-satellite-head"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/></svg><span data-sat-title>نمای نقشه</span></div>
 <div class="raspehr-satellite-options" role="group"><button type="button" class="raspehr-satellite-option active" data-sat-mode="normal" aria-pressed="true">نقشه عادی</button><button type="button" class="raspehr-satellite-option" data-sat-mode="satellite" aria-pressed="false" disabled>ماهواره‌ای</button></div>
 <p class="raspehr-satellite-status" data-sat-status role="status" aria-live="polite" hidden></p>
</section></body></html>'''

ERRORS=[]


def new_page(browser, width, height, lang='fa', theme='light', api_key='FAKE_RESTRICTED_TEST_KEY_123456'):
    page=browser.new_page(viewport={'width':width,'height':height})
    page.on('pageerror',lambda e:ERRORS.append(str(e)))
    page.set_content(HTML.replace('lang="fa"','lang="'+lang+'"').replace('data-theme="light"','data-theme="'+theme+'"'))
    page.add_style_tag(content=CSS)
    page.add_script_tag(content=MOCK_MAP)
    page.add_script_tag(content=CONFIG)
    page.add_script_tag(content='window.RASPEHR_SATELLITE_CONFIG.apiKey='+json.dumps(api_key)+';')
    page.add_script_tag(content=MODULE)
    return page


def run_configured(browser,width,height,lang,theme):
    page=new_page(browser,width,height,lang,theme)
    assert page.locator('#raspehrSatelliteControl').is_hidden()
    assert page.evaluate('window.RASPEHR_SATELLITE_MAP.state().active') is False
    assert page.evaluate("!window.map.getSource('raspehr-satellite-imagery-source')")
    assert page.locator("[data-sat-mode='normal']").is_enabled()
    page.evaluate('window.map.setZoom(5.7)')
    page.wait_for_function("!document.getElementById('raspehrSatelliteControl').hidden")
    sat=page.locator("[data-sat-mode='satellite']")
    assert sat.is_enabled()
    before=page.evaluate('''()=>({fill:window.map.getLayoutProperty('land-fill','visibility')||'visible',
      water:window.map.getLayoutProperty('water-fill','visibility')||'visible',
      line:window.map.getLayoutProperty('road-line','visibility')||'visible',
      labels:window.map.getLayoutProperty('place-label','visibility')||'visible',
      marker:!!window.map.getLayer('orbita-marker-layer')})''')
    sat.click()
    assert page.evaluate("!!window.map.getLayer('raspehr-satellite-imagery-layer')")
    assert page.evaluate("!!window.map.getLayer('raspehr-satellite-labels-layer')")
    assert page.evaluate("window.map.getLayoutProperty('land-fill','visibility')==='none'")
    assert page.evaluate("window.map.getLayoutProperty('water-fill','visibility')==='none'")
    assert page.evaluate("window.map.getLayoutProperty('place-label','visibility')==='none'")
    assert page.evaluate("(window.map.getLayoutProperty('road-line','visibility')||'visible')==='visible'")
    assert page.evaluate("!!window.map.getLayer('orbita-country-hover') && !!window.map.getLayer('orbita-marker-layer')")

    # Return to standard map: sources removed and original visibility restored.
    page.locator("[data-sat-mode='normal']").click()
    assert page.evaluate("!window.map.getSource('raspehr-satellite-imagery-source') && !window.map.getSource('raspehr-satellite-labels-source')")
    after=page.evaluate('''()=>({fill:window.map.getLayoutProperty('land-fill','visibility')||'visible',
      water:window.map.getLayoutProperty('water-fill','visibility')||'visible',
      line:window.map.getLayoutProperty('road-line','visibility')||'visible',
      labels:window.map.getLayoutProperty('place-label','visibility')||'visible'})''')
    assert after=={'fill':before['fill'],'water':before['water'],'line':before['line'],'labels':before['labels']}

    # Active selection is reapplied after an independent basemap style replacement.
    sat.click()
    new_style={
      'version':8,
      'sources':{'mock-base-2':{'type':'geojson'},'orbita-country-interaction':{'type':'geojson'}},
      'layers':[
        {'id':'background-2','type':'background','layout':{},'paint':{}},
        {'id':'land-fill-2','type':'fill','source':'mock-base-2','layout':{},'paint':{}},
        {'id':'road-line-2','type':'line','source':'mock-base-2','layout':{},'paint':{}},
        {'id':'place-label-2','type':'symbol','source':'mock-base-2','layout':{},'paint':{}},
        {'id':'orbita-marker-layer-2','type':'symbol','source':'mock-base-2','layout':{},'paint':{}}
      ]}
    page.evaluate('(s)=>window.map.setStyle(s)',new_style)
    assert page.evaluate("window.RASPEHR_SATELLITE_MAP.state().active && !!window.map.getLayer('raspehr-satellite-imagery-layer')")
    page.evaluate('window.map.setZoom(3.0)')
    assert page.locator('#raspehrSatelliteControl').is_visible(), 'active control must remain so user can switch back after zooming out'
    page.locator("[data-sat-mode='normal']").click()
    assert page.locator('#raspehrSatelliteControl').is_hidden()

    # Local/offline fallback keeps the satellite choice unavailable.
    offline_style={
      'version':8,
      'sources':{'orbita-country-interaction':{'type':'geojson'}},
      'layers':[{'id':'orbita-country-fill','type':'fill','source':'orbita-country-interaction','layout':{},'paint':{}}]
    }
    page.evaluate('(s)=>{window.RASPEHR_BASEMAP_STATE={mode:"offline",transitioning:false};window.map.setStyle(s)}',offline_style)
    # Offline mode gets additional app-owned sources after start-up; never mistake
    # these as evidence of a remote online basemap.
    page.evaluate("""() => {window.map.addSource('orbita-local-pins',{type:'geojson',data:{type:'FeatureCollection',features:[]}});window.map.addLayer({id:'orbita-local-pins',type:'circle',source:'orbita-local-pins'});}""")
    page.evaluate('window.map.setZoom(6.0)')
    assert page.locator('#raspehrSatelliteControl').is_visible()
    assert page.locator("[data-sat-mode='satellite']").is_disabled()
    offline_word = 'local' if lang == 'en' else ('محلي' if lang == 'ar' else 'محلی')
    assert offline_word in page.locator('[data-sat-status]').inner_text()
    page.evaluate('(s)=>{window.RASPEHR_BASEMAP_STATE={mode:"online",transitioning:false};window.map.setStyle(s)}',new_style)
    assert page.locator("[data-sat-mode='satellite']").is_enabled()

    # Repeated provider tile errors fail closed and restore standard map.
    page.evaluate('window.map.setZoom(6.2)')
    page.locator("[data-sat-mode='satellite']").click()
    page.evaluate("()=>{for(let i=0;i<5;i++)window.map.fire('error',{sourceId:'raspehr-satellite-imagery-source'});}")
    assert page.evaluate("!window.RASPEHR_SATELLITE_MAP.state().active && !window.map.getSource('raspehr-satellite-imagery-source')")
    page.evaluate('document.documentElement.lang='+json.dumps(lang))
    page.wait_for_timeout(50)
    page.screenshot(path=str(OUT/f'K4_CONTROL_{width}_{lang}_{theme}.png'),full_page=False,animations='disabled')
    page.close()
    return {'width':width,'height':height,'language':lang,'theme':theme,'passed':True}


def run_unconfigured(browser):
    page=new_page(browser,390,844,'fa','navy',api_key='')
    page.evaluate('window.map.setZoom(6)')
    assert page.locator('#raspehrSatelliteControl').is_visible()
    assert page.locator("[data-sat-mode='satellite']").is_disabled()
    assert page.evaluate("!window.map.getSource('raspehr-satellite-imagery-source')")
    assert 'کلید' in page.locator('[data-sat-status]').inner_text()
    assert page.locator('[data-sat-status]').evaluate("el=>el.classList.contains('is-note')")
    assert page.evaluate('window.RASPEHR_SATELLITE_MAP.state().configured') is False
    page.screenshot(path=str(OUT/'K4_CONTROL_UNCONFIGURED_390.png'),full_page=False,animations='disabled')
    page.close()
    return {'width':390,'language':'fa','theme':'navy','provider_key_missing_disabled':True,'passed':True}


def main():
    results={'basis':'Real K4 JS/CSS + Chromium; MapLibre map API mocked; Esri key and tile network mocked. Not live provider coverage test.','cases':[],'errors':[]}
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        results['cases'].append(run_unconfigured(browser))
        for w,h,lang,theme in [(1440,900,'fa','light'),(390,844,'fa','navy'),(320,700,'en','light'),(390,844,'ar','navy')]:
            results['cases'].append(run_configured(browser,w,h,lang,theme))
        browser.close()
    results['errors']=ERRORS
    (OUT/'K4_BROWSER_QA.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('K4 browser QA:',len(results['cases']),'cases, errors:',len(ERRORS))
    if ERRORS: raise AssertionError(ERRORS)

if __name__=='__main__': main()
