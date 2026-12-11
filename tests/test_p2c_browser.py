"""Stage C isolated HTML renderer; 24 station IDs, 3 languages, mobile/desktop.
Not an end-to-end map, WebGL or deployment test.
"""
import json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
css=(root/'assets/css/app.css').read_text()
old=json.loads((root/'data/companies_ground_station.json').read_text())
station_ids=[s['id'] for s in old if any(c.get('editorial_scope')=='P2C_2026-12-11_TRANSLATED_SOURCE_BOUNDED' for section in s['orbita_verified_profile']['sections'] for c in section['items'])]
assert len(station_ids)==24
# browser sampling across 24 stations; all 24 tested in the Node production HTML renderer
station_ids=station_ids[::4]
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for id in station_ids:
  for lang in ['fa','en','ar']:
   fixture=json.loads(subprocess.check_output(['node',str(root/'tests/p2a_render_fixture.cjs'),id,lang]))
   for width,height in [(390,844),(1280,800)]:
    page=browser.new_page(viewport={'width':width,'height':height})
    page.set_content(f'''<!doctype html><html dir="{'rtl' if lang!='en' else 'ltr'}" lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>:root{{--text:#ecedf0;--muted:#a0a6ae;--accent:#ebb40f;--line:#39444b;--bg2:#1e2830;--panel-solid:#15252d;--v-hi:#ebb40f}}body{{margin:0;background:#101b21;color:var(--text);font:14px Tahoma,Arial}}#detailBody{{max-width:720px;margin:auto;padding:18px;box-sizing:border-box}}</style></head><body><main id="detailBody">{fixture['html']}</main></body></html>''')
    page.add_style_tag(content=css)
    assert page.locator('.verified-profile').count()==1,(id,lang,width)
    assert page.locator('.verified-tab').count()==5,(id,lang,width)
    assert page.locator('.verified-citation').count()>=1,(id,lang,width)
    page.evaluate('() => {'+fixture['js']+'}')
    for tabidx in range(1,5):
     page.locator('.verified-tab').nth(tabidx).click()
     assert page.locator('.verified-panel.active').get_attribute('data-verified-panel')==str(tabidx),(id,lang,width,tabidx)
    overflow=page.evaluate('Math.max(0,document.documentElement.scrollWidth-innerWidth)')
    assert overflow<=2,(id,lang,width,overflow)
    results.append({'station':id,'lang':lang,'width':width,'overflow':overflow})
    page.close()
 browser.close()
print(json.dumps({'case_count':len(results),'passed':len(results),'cases':results},ensure_ascii=False,indent=2))
