"""Real Chromium DOM interaction with mock published snapshots (no WebGL)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
ROOT=Path(__file__).resolve().parents[1]
main=(ROOT/'index.html').read_text(encoding='utf-8')
a=main.index('<!-- ============ PACKAGE C:')
b=main.index('<!-- ============ WORLDWIDE UPCOMING LAUNCHES',a)
HTML='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#061622;color:white;margin:0;font:14px Tahoma,Arial,sans-serif"><button id="raspehrMissionBankBtn" style="padding:10px">بانک مأموریت‌ها</button>'+main[a:b]+'</body></html>'
CSS=(ROOT/'assets/css/mission-bank-c-v180.css').read_text(encoding='utf-8')
JS=(ROOT/'assets/js/mission-bank-c-v180.js').read_text(encoding='utf-8')
CAT=json.loads((ROOT/'data/mission_bank_v1.json').read_text(encoding='utf-8'))
HIS=json.loads((ROOT/'data/launch_schedule_history_v1.json').read_text(encoding='utf-8'))
assert HIS['counts']['time_changes']==0
record=next(r for r in CAT['records'] if r['kind']=='scheduled_launch' and r.get('ll2_id'))
id=record['id']
HIS_FIX=json.loads(json.dumps(HIS))
HIS_FIX['events']=[{'id':'test-event','mission_id':id,'ll2_id':record['ll2_id'],'type':'time_change','direction':'later',
                  'old_net':'2026-12-10T10:30:00Z','new_net':'2026-12-12T10:30:00Z',
                  'old_precision':'minute','new_precision':'minute','detected_utc':'2026-12-11T12:00:00Z',
                  'source':'data/upcoming_global.json','source_updated_utc':'2026-12-11T10:00:00Z','cause':None}]

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    results=[]
    for width,height in [(320,568),(390,844),(768,900),(1200,900),(1440,900)]:
        page=browser.new_page(viewport={'width':width,'height':height})
        page.set_content(HTML)
        page.add_style_tag(content=CSS)
        page.evaluate('''([cat,history])=>{
           window.__historyRequests=0;
           const storage={};
           Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage[k]||null,setItem:(k,v)=>{storage[k]=v;}}});
           window.fetch=(url)=>{
             if(String(url).includes('launch_schedule_history_v1.json')){window.__historyRequests++;return Promise.resolve({ok:true,json:()=>Promise.resolve(history)});}
             return Promise.resolve({ok:true,json:()=>Promise.resolve(cat)});
           };
        }''',[CAT,HIS_FIX])
        page.add_script_tag(content=JS)
        page.evaluate('(id)=>window.RaspehrMissionBank.openById(id)',id)
        page.wait_for_function('(id)=>document.querySelector(".rsmb-detail-title")!==null && document.querySelector(".rsmb-history")!==null',arg=id)
        assert page.evaluate('window.__historyRequests')==0, 'history should load only when opened'
        page.locator('.rsmb-history summary').click()
        page.wait_for_function('window.__historyRequests===1 && document.querySelectorAll(".rsmb-history-event").length===1')
        title=page.locator('.rsmb-history summary').inner_text()
        assert '۱' in title or '1' in title
        assert page.locator('.rsmb-history-date').count()==2
        assert '2026-12-10' in page.locator('.rsmb-history-date').first.inner_text()
        assert '2026-12-12' in page.locator('.rsmb-history-date').nth(1).inner_text()
        assert page.locator('.rsmb-history-cause').count()==1
        page.locator('.rsmb-history summary').click()
        page.locator('.rsmb-history summary').click()
        assert page.evaluate('window.__historyRequests')==1, 'no duplicate history fetch on toggle'
        delta=page.locator('#raspehrMissionBankDialog').evaluate('(e)=>Math.max(0,e.scrollWidth-e.clientWidth)')
        assert delta<=2,(width,delta)
        results.append({'viewport':f'{width}x{height}','events_rendered':1,'on_demand_fetches':1,'horizontal_overflow':delta,'passed':True})
        if width in (390,1200):
            page.locator('#rsmb-detail').scroll_into_view_if_needed()
            page.screenshot(path=str(ROOT/f'E_QA_{width}x{height}.png'))
        page.close()
    # baseline/no invented past postponements
    page=browser.new_page(viewport={'width':390,'height':844});page.set_content(HTML);page.add_style_tag(content=CSS)
    page.evaluate('''([cat,hist])=>{window.fetch=(url)=>Promise.resolve({ok:true,json:()=>Promise.resolve(String(url).includes('launch_schedule_history_v1.json')?hist:cat)})}''',[CAT,HIS]);page.add_script_tag(content=JS)
    page.evaluate('(id)=>window.RaspehrMissionBank.openById(id)',id)
    page.locator('.rsmb-history summary').click()
    page.wait_for_function('document.querySelector(".rsmb-history-empty")?.textContent.includes("از آغاز پایش")')
    assert page.locator('.rsmb-history-event').count()==0
    page.close()
    browser.close()
    print(json.dumps(results,ensure_ascii=False,indent=2))
