from pathlib import Path
from playwright.sync_api import sync_playwright
import json

ROOT=Path(__file__).resolve().parents[1]
MAIN=(ROOT/'index.html').read_text()
A=MAIN.index('<!-- ============ PACKAGE C: SPACE MISSION CATALOGUE')
B=MAIN.index('<!-- ============ WORLDWIDE UPCOMING LAUNCHES',A)
FRAGMENT=MAIN[A:B]
HTML='<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{height:100%;background:#091824;color:#e7f1f5;margin:0;font:14px Tahoma,Arial,sans-serif}.topbar{padding:12px}.topbar button{padding:12px;background:#1a3d52;color:white;border:1px solid #57788d;border-radius:9px}</style></head><body><header class="topbar"><button id="raspehrMissionBankBtn" aria-expanded="false">بانک مأموریت‌ها</button></header>'+FRAGMENT+'</body></html>'
CSS=(ROOT/'assets/css/mission-bank-c-v180.css').read_text()
JS=(ROOT/'assets/js/mission-bank-c-v180.js').read_text()
DATA=json.loads((ROOT/'data/mission_bank_v1.json').read_text())

try:
    results=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for width,height in [(320,568),(390,844),(768,900),(1200,900),(1440,900)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            page.set_content(HTML)
            page.add_style_tag(content=CSS)
            page.evaluate('''(data) => {
              Object.defineProperty(window,'localStorage',{value:{getItem:(key)=>key==='orbita_lang'?'fa':null},configurable:true});
              window.fetch=()=>Promise.resolve({ok:true,json:()=>Promise.resolve(data)});
            }''', DATA)
            page.add_script_tag(content=JS)
            page.locator('#raspehrMissionBankBtn').click()
            page.locator('#rsmb-count').wait_for(state='visible')
            page.wait_for_function("window.RaspehrMissionBank.getCounts()?.total === 591",timeout=10000)
            assert page.locator('#raspehrMissionBankDialog').evaluate('(e)=>e.open')
            assert page.locator('#rsmb-count').inner_text().strip() in ['591','۵۹۱','٥٩١']
            assert page.locator('#rsmb-stale').is_visible(), 'stale schedule should show a warning'
            page.locator('#rsmb-tabs button[data-kind="mission"]').click()
            assert page.locator('#rsmb-count').inner_text().strip() in ['88','۸۸','٨٨']
            page.locator('#rsmb-search').fill('Artemis')
            page.wait_for_timeout(300)
            count=page.locator('#rsmb-count').inner_text().strip()
            assert count not in ['0','۰','٠'],('missing Artemis',width)
            page.locator('#rsmb-clear').click()
            page.locator('#rsmb-tabs button[data-kind="historical_launch"]').click()
            assert page.locator('#rsmb-count').inner_text().strip() in ['363','۳۶۳','٣٦٣']
            page.locator('#rsmb-tabs button[data-kind="scheduled_launch"]').click()
            assert page.locator('#rsmb-count').inner_text().strip() in ['140','۱۴۰','١٤٠']
            page.locator('#rsmb-year').select_option('2026')
            assert int(page.locator('#rsmb-count').inner_text().translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹','0123456789'))) > 0
            page.locator('#rsmb-clear').click()
            # A dossier link must address its actual site ID, without fabricating a site mapping.
            page.evaluate('() => {window._open=[];window.openDetailById=(id,k)=>window._open.push([id,k]);}')
            page.locator('#rsmb-tabs button[data-kind="historical_launch"]').click()
            page.locator('#rsmb-site').fill('Kennedy')
            page.wait_for_timeout(250)
            first=page.locator('#rsmb-list .rsmb-record').first
            first.click()
            page.locator('.rsmb-site-link').click()
            assert page.evaluate('window._open.length')==1
            assert page.evaluate('window._open[0][1]')=='site'
            assert not page.locator('#raspehrMissionBankDialog').evaluate('(e)=>e.open')
            # Reopen by deterministic catalogue ID.
            page.evaluate('window.RaspehrMissionBank.openById("mission:artemis1")')
            assert page.locator('.rsmb-detail-title').inner_text().strip()
            assert page.evaluate('window.RaspehrMissionBank.getCounts().total')==591
            page.screenshot(path=str(ROOT/f'C_QA_{width}x{height}.png'))
            # Per-browser horizontal overflow limited to dialog itself.
            delta=page.locator('#raspehrMissionBankDialog').evaluate('(e)=>Math.max(0,e.scrollWidth-e.clientWidth)')
            assert delta<=2, (width,'dialog overflow',delta)
            results.append({'viewport':f'{width}x{height}','catalogue_total':591,'tests_passed':True,'horizontal_overflow':delta})
            page.close()
        browser.close()
    (ROOT/'C_browser_qa.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print(json.dumps(results,ensure_ascii=False,indent=2))
finally:
    pass
