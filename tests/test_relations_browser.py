"""Chromium tests for Package D relationship explorer at mobile/tablet/desktop widths."""
from pathlib import Path
import json, re
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
INDEX=(ROOT/'index.html').read_text(encoding='utf-8')
match=re.search(r'(<dialog id="raspehrRelationsDialog"[\s\S]*?</dialog>)',INDEX)
assert match, 'relationship dialog markup missing'
DIALOG=match.group(1)
HTML='''<!doctype html><html lang="fa" data-theme="navy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#081a29;color:#edf4f7;font:14px Tahoma">
<button id="raspehrRelationsBtn" aria-expanded="false"><span class="rsrel-entry-label">شبکه ارتباطات</span></button><button id="langBtn">Language</button>
'''+DIALOG+'''</body></html>'''
CSS=(ROOT/'assets/css/raspehr-relations.css').read_text(encoding='utf-8')
JS=(ROOT/'assets/js/raspehr-relations.js').read_text(encoding='utf-8')
GRAPH=json.loads((ROOT/'data/verified_relations.json').read_text(encoding='utf-8'))

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    outcomes=[]
    for width,height in [(320,568),(390,844),(768,900),(1200,900),(1440,900)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_content(HTML)
        page.add_style_tag(content=CSS)
        page.evaluate('''(graph)=>{
          window.ORBITA_APP_V='d-test';
          window.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve(graph)});
          window.openDetailById=(id,kind)=>{window.__opened={id,kind};};
          window.postMessage=(data,origin)=>{if(data&&data.channel==='RASPEHR_MISSION_BANK_C')window.__missionOpen=data.id;};
        }''',GRAPH)
        page.add_script_tag(content=JS)
        page.locator('#raspehrRelationsBtn').click()
        page.wait_for_function("document.querySelector('#rsrel-node-count').textContent.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).trim()==='208'")
        assert page.locator('#rsrel-relation-label').inner_text()=='نوع ارتباط'
        assert page.locator('#rsrel-legend-external').inner_text()=='رابطه با منبع بیرونی'
        assert '[object Object]' not in page.locator('#rsrel-dialog' if page.locator('#rsrel-dialog').count() else '#rsrel-title').inner_text()
        page.locator('#rsrel-kind').select_option('mission')
        page.locator('#rsrel-search').fill('Artemis I')
        page.wait_for_timeout(100)
        assert page.locator('#rsrel-node-list [data-node-id="mission:artemis1"]').count()==1
        page.locator('#rsrel-node-list [data-node-id="mission:artemis1"]').click()
        assert 'Artemis I' in page.locator('#rsrel-selected .rsrel-selected-en').inner_text()
        assert page.locator('#rsrel-edge-list .rsrel-edge-card').count()==2
        page.locator('#rsrel-relation').select_option('site_listed_in_record')
        assert page.locator('#rsrel-edge-list .rsrel-edge-card').count()==1
        page.locator('#rsrel-relation').select_option('')
        assert page.locator('#rsrel-edge-list .rsrel-edge-card').count()==2
        assert page.locator('#rsrel-graph-svg .rsrel-svg-node').count()>=2
        page.evaluate("document.documentElement.dataset.theme='light';document.documentElement.lang='en';document.querySelector('#langBtn').click()")
        page.wait_for_timeout(30)
        assert page.locator('.rsrel-entry-label').inner_text()=='Relationship network'
        assert 'Space Industry' in page.locator('#rsrel-title').inner_text()
        page.evaluate("document.documentElement.lang='ar';document.querySelector('#langBtn').click()")
        page.wait_for_timeout(30)
        assert page.locator('.rsrel-entry-label').inner_text()=='شبكة العلاقات'
        page.evaluate("document.documentElement.lang='fa';document.querySelector('#langBtn').click()")
        page.wait_for_timeout(30)
        page.locator('#rsrel-selected .rsrel-action.primary').click()
        page.wait_for_function("window.__missionOpen==='mission:artemis1'")
        # openMission closes the network dialog; re-open to test map entities.
        # Re-open and verify a real map entity and a site can route to canonical dossiers.
        page.locator('#raspehrRelationsBtn').click()
        page.wait_for_timeout(40)
        page.locator('#rsrel-kind').select_option('map_entity')
        page.locator('#rsrel-search').fill('NASA')
        page.wait_for_timeout(80)
        page.locator('#rsrel-node-list [data-node-id="nasa"]').click()
        nasa_edges=page.locator('#rsrel-edge-list').inner_text()
        assert '_' not in nasa_edges
        page.locator('#rsrel-selected .rsrel-action.primary').click()
        page.wait_for_function("window.__opened && window.__opened.id==='nasa' && window.__opened.kind==='agency'")
        # openDossier closes the network dialog before routing to the dossier.
        page.locator('#raspehrRelationsBtn').click();page.wait_for_timeout(40)
        page.locator('#rsrel-kind').select_option('launch_site')
        page.locator('#rsrel-search').fill('Kennedy Space Center')
        page.wait_for_timeout(80)
        assert page.locator('#rsrel-node-list [data-node-id="site:ksc39b"]').count()==1
        page.locator('#rsrel-node-list [data-node-id="site:ksc39b"]').click()
        page.locator('#rsrel-selected .rsrel-action.primary').click()
        page.wait_for_function("window.__opened && window.__opened.id==='ksc39b' && window.__opened.kind==='site'")
        # No horizontal overflow in the dialog or document at tested breakpoints.
        page.locator('#raspehrRelationsDialog').evaluate('(e)=>{if(e.scrollWidth>e.clientWidth+2)throw new Error("dialog overflow")}')
        assert page.evaluate('document.documentElement.scrollWidth') <= width+2
        outcomes.append({'viewport':f'{width}x{height}','checks':'filters, relation filter, mission/map/site links, SVG, FA/EN/AR, dark/light, no horizontal overflow','ok':True})
        page.close()
    browser.close()
print(json.dumps(outcomes,ensure_ascii=False,indent=2))
