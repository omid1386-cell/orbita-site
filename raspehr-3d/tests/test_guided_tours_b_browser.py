"""Package B browser QA with canonical-record mocks; no WebGL claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root=Path(__file__).resolve().parents[1]
css=(root/'assets/css/guided-tours-b-v170.css').read_text()
js=(root/'assets/js/guided-tours-b-v170.js').read_text()
html='''<!doctype html><html dir="rtl" lang="fa"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>
*{box-sizing:border-box}html,body{margin:0;background:#061624;color:white;font-family:Tahoma,Arial,sans-serif}
.globe-panel{position:fixed;top:0;bottom:0;left:0;right:300px;overflow:hidden;background:radial-gradient(circle at 50% 60%,#294966,#061624 50%)}
#globeMount{position:absolute;inset:0;pointer-events:auto;z-index:0}
.atlas-globe-toolbar{position:absolute;top:88px;left:18px;z-index:16;background:#102b3d;min-width:52px;height:155px}
.mobile-map-shortcuts{position:absolute;top:56px;left:12px;right:12px;height:46px;z-index:15;background:#17374a}
.stage-panel{position:absolute;z-index:20;top:0;right:0;transform:none;width:300px;height:100%;overflow:auto;background:#102c3b;padding:10px}
.rs-tour-choices{width:100%}.rs-tour-hud{z-index:19}
@media(max-width:700px){.globe-panel{right:0}.stage-panel{position:fixed;top:auto;bottom:0;width:100%;height:118px;transform:none;right:0;border-radius:20px 20px 0 0}.atlas-globe-toolbar{top:116px;left:12px;height:155px}.mobile-map-shortcuts{top:56px}}
</style></head><body class="mobile-sheet-ready">
<section class="globe-panel"><div id="globeMount"></div><div class="atlas-globe-toolbar" id="testToolbar"></div><div class="mobile-map-shortcuts" id="testMobileNav"></div><aside id="raspehrTourHud" class="rs-tour-hud" hidden>
<div class="rs-tour-hud-header"><span id="rsTourHudHeading" class="rs-tour-hud-kicker"></span><span id="rsTourHudProgress" class="rs-tour-hud-progress"></span></div>
<h3 id="rsTourHudTitle"></h3><p id="rsTourHudMeta" class="rs-tour-hud-meta"></p><p id="rsTourHudDescription" class="rs-tour-hud-description"></p>
<div class="rs-tour-hud-actions"><button id="rsTourPrevious" data-tour-action="previous">قبلی</button><button id="rsTourNext" data-tour-action="next">بعدی</button><button id="rsTourAutoplay" data-tour-action="autoplay">پخش خودکار</button><button data-tour-action="exit">پایان تور</button><button data-tour-action="dossier">شناسنامه و گالری</button></div></aside></section>
<section class="stage-panel"><section id="raspehrGuidedTours"><div class="rs-tour-intro"><h3>تورهای هدایت‌شده</h3></div><div id="raspehrTourChoices" class="rs-tour-choices"></div><div id="raspehrTourSteps" class="rs-tour-steps"></div></section>
<input id="entitySearch"/><select id="entityCountry"><option value="">همه</option><option value="Iran">Iran</option></select><div id="entityLegend"></div><input type="checkbox" id="markerToggle"/><input type="checkbox" id="rotation"/><button id="countryProfileBtn"></button></section>
<div id="dossierOverlay" hidden></div><script></script></body></html>'''

def setup(page):
    page.set_content(html)
    page.add_style_tag(content=css)
    page.add_script_tag(content=js)
    page.evaluate('''() => {
      window._events=[];
      const mk=(key,kind,country,cat,lat,lon)=>({key,kind,country,countryFa:country==='Iran'?'ایران':'',fa:key,en:key,id:key,lat,lon,category:cat,categories:[cat]});
      window._catalog={markers:[
        mk('Kennedy Space Center','site','USA','site',28.5,-80.6),
        mk('Baikonur Cosmodrome','site','Kazakhstan','site',46,63),
        mk('Wenchang Space Launch Site','site','China','site',19,110),
        mk('Guiana Space Centre','site','France','site',5,-52),
        mk('پایگاه امام خمینی','site','Iran','site',35.2,53.8),
        mk('سازمان فضایی ایران','company','Iran','agency',35.7,51.4),
        mk('مجموعه فضایی ایران','company','Iran','satmaker',35.7,51.5),
        mk('مرکز پژوهشی ایران','company','Iran','university_space',35.8,51.6),
        mk('SpaceX','company','USA','launch',33,-118),
        mk('Arianespace','company','France','launch',48,2),
        mk('Rocket Lab','company','New Zealand','launch',-36,174),
        mk('مؤسسه پرتاب چین','company','China','launch',40,116)
      ]};
      window.RaspehrEntityData={CATEGORIES:{site:{fa:'پایگاه'},launch:{fa:'پرتاب'},agency:{fa:'سازمان'},satmaker:{fa:'ماهواره'},university_space:{fa:'دانشگاه'}}};
      const e={globeGroup:{rotation:{x:.22,y:.33}},camera:{position:{z:4.1}},target:{rx:.22,ry:.33,distance:4.1},dragVelocity:{x:0,y:0},setOption:(k,v)=>window._events.push(['option',k,v]),cancelCameraFlight:()=>window._events.push(['cancel'])};
      const marker={selected:null,setVisible(v){window._events.push(['markers',v]);},select(row,move){this.selected=row;window._events.push(['select',row.key,move]);return true;}};
      const stage={query:'sample',country:'Iran',countryLensCategory:null,categories:new Set(['agency']),
        syncCheckboxes(){window._events.push(['sync']);},refreshFilters(){window._events.push(['refresh']);},
        pinSelected(row){window._events.push(['pin',row.key]);},refreshView(){window._events.push(['refreshView']);},
        selectRecord(row){marker.select(row,true);window._events.push(['focus',row.key]);}};
      document.getElementById('entitySearch').value='sample';document.getElementById('entityCountry').value='Iran';
      document.getElementById('markerToggle').checked=false;document.getElementById('rotation').checked=true;
      window.RaspehrMobileSheet={getState:()=>({enabled:true,snap:'half'}),setSnap:x=>window._events.push(['sheet',x])};
      window.RaspehrStage4={openSelected:()=>window._events.push(['dossier'])};
      window._tour=new window.RaspehrGuidedTours.GuidedTour({engine:e,stage3:stage,markers:marker,catalog:window._catalog,getSelection:()=>null});
      window._engine=e;window._stage=stage;
    }''')

results=[]
with sync_playwright() as play:
    browser=play.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height in [(320,568),(390,844),(667,375),(768,900),(1440,900)]:
      page=browser.new_page(viewport={'width':width,'height':height})
      errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
      setup(page)
      assert page.locator('[data-tour-start]').count()==3
      counts=page.evaluate('Object.values(window._tour.counts)')
      assert all(x>=2 for x in counts),counts
      page.locator('[data-tour-start="sites"]').click()
      assert page.evaluate('document.body.classList.contains("rs-tour-active")')
      assert page.locator('#rsTourHudProgress').inner_text()=='۱ / ۵'
      assert page.evaluate('window._stage.query')==''
      assert page.evaluate('window._stage.country')==''
      assert page.evaluate('document.getElementById("markerToggle").checked')
      assert page.evaluate('window._events.some(x=>x[0]==="sheet"&&x[1]==="collapsed")')
      page.locator('#rsTourNext').click()
      assert page.locator('#rsTourHudProgress').inner_text()=='۲ / ۵'
      page.locator('#rsTourPrevious').click()
      assert page.locator('#rsTourHudProgress').inner_text()=='۱ / ۵'
      page.locator('#rsTourAutoplay').click()
      assert page.locator('#rsTourAutoplay').inner_text()=='مکث'
      page.locator('#globeMount').dispatch_event('pointerdown')
      assert page.locator('#rsTourAutoplay').inner_text()=='پخش خودکار'
      page.locator('[data-tour-action="dossier"]').click()
      assert page.evaluate('window._events.some(x=>x[0]==="dossier")')
      pos=page.locator('#raspehrTourHud').bounding_box()
      assert pos and pos['x']>=0 and pos['y']>=0 and pos['x']+pos['width']<=width+1 and pos['y']+pos['height']<=height+1,(width,pos)
      if width<=700:
        assert page.locator('#testMobileNav').evaluate('(el)=>getComputedStyle(el).display')=='none'
        toolbar=page.locator('#testToolbar').bounding_box()
        if toolbar:
          # tour overlay and main toolbar must be side by side in mobile.
          intersection=(min(pos['x']+pos['width'],toolbar['x']+toolbar['width'])-max(pos['x'],toolbar['x']))
          assert intersection<=0,(width,'hud collides with toolbar',intersection)
      assert not errors,errors
      page.locator('[data-tour-action="exit"]').click()
      assert page.locator('#raspehrTourHud').is_hidden()
      assert page.evaluate('window._stage.query')=='sample'
      assert page.evaluate('window._stage.country')=='Iran'
      assert page.evaluate('Array.from(window._stage.categories)')==['agency']
      assert page.evaluate('window._engine.camera.position.z')==4.1
      assert page.evaluate('document.getElementById("rotation").checked')
      assert page.evaluate('!document.getElementById("markerToggle").checked')
      page.locator('[data-tour-start="iran"]').click()
      assert 'ایران' in page.locator('#rsTourHudHeading').inner_text()
      page.locator('[data-tour-action="exit"]').click()
      page.locator('[data-tour-start="launch"]').click()
      assert 'پرتاب' in page.locator('#rsTourHudHeading').inner_text()
      page.locator('[data-tour-action="exit"]').click()
      results.append({'viewport':f'{width}x{height}','tourChoices':3,'filterRestore':True,'cameraRestore':True,'dossier':True,'autoplayPause':True,'collision':False,'errors':errors})
      if width in (390,667,1440):
        page.locator('[data-tour-start="sites"]').click()
        page.screenshot(path=str(root.parent/f'preview_B_{width}x{height}.png'),full_page=False)
      page.close()
    browser.close()
(root.parent/'B_browser_qa.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print('B Chromium mock engine: ',len(results),'viewports passed')
