"""Actual Chromium DOM UX tests across breakpoint widths with a local recorded snapshot."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
s=(ROOT/'index.html').read_text(); a=s.index('<!-- ============ PACKAGE C:');b=s.index('<!-- ============ WORLDWIDE UPCOMING LAUNCHES',a)
HTML='<html lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#091824;color:white;margin:0;font:14px Tahoma"><button id="raspehrMissionBankBtn">Missions</button>'+s[a:b]+'</body></html>'
CSS=(ROOT/'assets/css/mission-bank-c-v180.css').read_text(); JS=(ROOT/'assets/js/mission-bank-c-v180.js').read_text();DATA=json.loads((ROOT/'data/mission_bank_v1.json').read_text())
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 outcomes=[]
 for width,height in [(320,568),(390,844),(768,900),(1200,900)]:
  page=browser.new_page(viewport={'width':width,'height':height})
  page.set_content(HTML);page.add_style_tag(content=CSS)
  page.evaluate('''(data)=>{
    window._requests=0;
    window.fetch=()=>{window._requests++;return Promise.resolve({ok:true,json:()=>Promise.resolve(data)});};
  }''',DATA)
  page.add_script_tag(content=JS)
  page.locator('#raspehrMissionBankBtn').click()
  page.wait_for_function('window.RaspehrMissionBank.getCounts()?.total === 591')
  page.locator('#rsmb-tabs button[data-kind="mission"]').click()
  assert page.locator('#rsmb-count').inner_text().strip() in ('۸۸','88')
  page.locator('#rsmb-orbit').select_option('Distant Retrograde Lunar Orbit')
  assert int(page.locator('#rsmb-count').inner_text().translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹','0123456789')))>0
  page.locator('#rsmb-orbit').select_option('')
  page.locator('#rsmb-missionType').select_option('Lunar uncrewed') if page.locator('#rsmb-missionType option[value="Lunar uncrewed"]').count() else None
  page.locator('#rsmb-clear').click()
  for mode in ['newest','oldest','near','name']:
   page.locator('#rsmb-sort').select_option(mode)
  page.locator('#rsmb-tabs button[data-kind="scheduled_launch"]').click()
  assert page.locator('#rsmb-count').inner_text().strip() in ('۱۴۰','140')
  assert page.locator('#rsmb-upcomingStrip').count()==1
  page.locator('#rsmb-refresh').click();page.wait_for_timeout(80)
  assert page.evaluate('window._requests')>=2
  page.evaluate('window.openDetailById = () => {}; window.RaspehrMissionBank.openById("mission:artemis1")')
  page.wait_for_timeout(70)
  assert page.locator('.rsmb-site-link').first.is_visible()
  assert page.locator('[data-rsrel-open-node="mission:artemis1"]').is_visible()
  assert page.locator('.rsmb-share').is_visible()
  assert page.locator('#raspehrMissionBankDialog').evaluate('(e)=>e.scrollWidth - e.clientWidth')<=2
  outcomes.append({'viewport':f'{width}x{height}','checks':'mission,orbit,sort,refresh,site,network-link,share','ok':True})
  page.close()
 browser.close()
 print(json.dumps(outcomes,ensure_ascii=False,indent=2))
