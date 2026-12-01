"""RASPEHR V24 offline browser QA. Tests REAL DOM/CSS + panel/nearby scripts,
not the WebGL engine. Chrome cannot navigate to network/file addresses here.
Run: python raspehr-3d/tests/v24_browser_qa.py
"""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
css_parts=[]
for rel in re.findall(r'<link rel="stylesheet" href="([^"]+)"\s*>',html):
 css_parts.append((root/rel.split('?',1)[0]).read_text())
html=re.sub(r'<link rel="stylesheet"[^>]*>', '', html)
html=re.sub(r'<script\s+src="[^"]+"\s*>\s*</script>', '', html)
html=html.replace('</head>','<style>\n'+'\n'.join(css_parts)+'\n</style></head>')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height,kind in [(390,844,'mobile'),(340,720,'smallmobile'),(1280,720,'desktop')]:
  page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='domcontentloaded')
  for script in ['place-journey-v4.js','mobile-bottom-sheet.js','atlas-ux-step4-v20.js']:
   page.add_script_tag(content=(root/'assets/js'/script).read_text())
  page.wait_for_timeout(100)
  if kind!='desktop':
   assert page.locator('body').evaluate('(e)=>e.classList.contains("mobile-sheet-ready")')
   page.locator('#mobileSheetHandle').click()
   page.wait_for_timeout(90)
   assert page.locator('button[data-mobile-tab="search"]').is_visible()
   page.locator('button[data-mobile-tab="search"]').click()
   assert page.locator('#atlasSearch').is_visible(),'search visible'
   assert not page.locator('#atlasExplore').is_visible(),'explore hidden while searching'
   assert page.locator('#entitySearch').is_visible()
   page.locator('button[data-mobile-tab="filters"]').click()
   assert page.locator('#atlasExplore').is_visible()
   assert not page.locator('#entitySearch').is_visible(),'search not in Explore'
   grid=page.locator('.mobile-sheet-tabs').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns')
   assert len(grid.split())==5, '5 tabs required: '+grid
  else:
   page.locator('button[data-atlas-tab="search"]').click()
   assert page.locator('#atlasSearch').is_visible()
   assert not page.locator('#atlasExplore').is_visible()
   page.locator('button[data-atlas-tab="explore"]').click()
   assert page.locator('#atlasExplore').is_visible()
   assert not page.locator('#entitySearch').is_visible()
  page.screenshot(path=str(root/'qa'/f'v24_{kind}_explore.png'),full_page=False)
  # Simulated click via the REAL journey module and REAL mobile/desktop pane handlers.
  page.evaluate('''() => {
    const a={key:'site:a',fa:'پایگاه نخست',lat:35.0,lon:51.0,countryFa:'ایران',cityFa:'تهران',precision:'surveyed'};
    const b={key:'site:b',fa:'پایگاه دوم',lat:35.0002,lon:51.0003,countryFa:'ایران',cityFa:'تهران',precision:'surveyed'};
    const c={key:'agency:c',fa:'مرکز سوم',lat:35.08,lon:51.07,countryFa:'ایران',cityFa:'تهران',precision:'surveyed'};
    const card=document.getElementById('selectedLocationCard');card.hidden=false;
    document.getElementById('selectedLocationTitle').textContent=a.fa;
    window.RaspehrPlaceJourney.connect({markers:[a,b,c]},row=>{document.getElementById('selectedLocationTitle').textContent=row.fa;window.RaspehrPlaceJourney.select(row)});
    window.RaspehrPlaceJourney.select(a);
  }''')
  page.wait_for_timeout(120)
  assert page.locator('#atlasNearbyLocations').is_visible(), 'nearby visible immediately'
  assert page.locator('#atlasNearbyList button').count()==2
  assert 'پایگاه دوم' in page.locator('#atlasNearbyList').inner_text()
  if kind!='desktop':
   assert page.locator('#mobileMainSheet').get_attribute('data-mobile-tab')=='place','auto reveal selected'
  else:
   assert page.locator('body').evaluate('(e)=>e.classList.contains("atlas-desktop-place-active")')
  page.screenshot(path=str(root/'qa'/f'v24_{kind}_place.png'),full_page=False)
  page.locator('#atlasNearbyList button').first.click()
  assert 'پایگاه دوم' in page.locator('#selectedLocationTitle').inner_text()
  # Existing cluster is surfaced at the BEGINNING of Explore when selected.
  page.evaluate('''() => {document.getElementById('clusterCard').hidden=false;}''')
  page.wait_for_timeout(100)
  if kind!='desktop':
   assert page.locator('#mobileMainSheet').get_attribute('data-mobile-tab')=='filters','cluster opens Explore'
   assert page.locator('#clusterCard').is_visible()
  else:
   # A cluster must be visible when the user navigates back to Explorer.
   page.locator('button[data-atlas-tab="explore"]').click()
   assert page.locator('#clusterCard').is_visible()
  assert not errors,'JS errors: '+str(errors)
  print(kind,'PASS — five tabs, search migration, real nearby module, cluster', 'JS errors:',len(errors))
  page.close()
 browser.close()
