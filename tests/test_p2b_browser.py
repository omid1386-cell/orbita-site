"""P2B isolated Chromium render + tab smoke, viewport and source checks.
Does not assert production 3D/WebGL or live Render behaviour.
"""
import json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
CSS=(ROOT/'assets/css/app.css').read_text()
STATIONS=['orbita-ssc-santiago','orbita-nasa-goldstone','orbita-esa-new-norcia','orbita-ssc-dongara']
results=[]
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for station in STATIONS:
    for lang in ['fa','en','ar']:
      fixture=json.loads(subprocess.check_output(['node',str(ROOT/'tests/p2a_render_fixture.cjs'),station,lang]))
      for width,height in [(390,844),(1280,800)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_content(f'''<!doctype html><html dir="{'rtl' if lang!='en' else 'ltr'}" lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{{--text:#ecedf0;--muted:#a0a6ae;--accent:#ebb40f;--line:#39444b;--bg2:#1e2830;--panel-solid:#15252d;--v-hi:#ebb40f}}body{{margin:0;background:#101b21;color:var(--text);font:14px Tahoma,Arial}}#detailBody{{max-width:720px;margin:auto;padding:18px;box-sizing:border-box}}</style></head><body><main id="detailBody">{fixture['html']}</main></body></html>''')
        page.add_style_tag(content=CSS)
        assert page.locator('.verified-profile').count()==1
        assert page.locator('.verified-tab').count()==5
        assert page.locator('.verified-citation').count()>=1
        page.evaluate('() => {'+fixture['js']+'}')
        for tabIndex in [1,2,3,4]:
          page.locator('.verified-tab').nth(tabIndex).click()
          assert page.locator('.verified-panel.active').get_attribute('data-verified-panel')==str(tabIndex)
          assert page.locator('.verified-panel.active .verified-claim').count()>=1
        overflow=page.evaluate('Math.max(0,document.documentElement.scrollWidth-innerWidth)')
        assert overflow<=2,(station,lang,width,overflow)
        results.append({'station':station,'lang':lang,'viewport':width,'verified_tabs':5,'overflow':overflow})
        page.close()
  browser.close()
print(json.dumps({'cases':len(results),'pass':len(results),'results':results},ensure_ascii=False,indent=2))
