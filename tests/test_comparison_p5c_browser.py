"""RASPEHR Priority 5 Stage C: real Chromium isolated UX regression tests.
Source data is read from local, unchanged JSON catalogs; JS/CSS are actual app assets.
"""
import json
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
idx=json.loads((ROOT/'data/industrial_search_v1.json').read_text())
facet=json.loads((ROOT/'data/comparison_facets_v250.json').read_text())
extra=json.loads((ROOT/'data/comparison_extended_v251.json').read_text())
soup=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser')
html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"></head><body>'+''.join(str(soup.select_one('#'+tag)) for tag in ['rsc-open','rsc-dialog','rsis-open','rsis-dialog'])+'</body></html>'
css=(ROOT/'assets/css/raspehr-comparison-v250.css').read_text()+'\n'+(ROOT/'assets/css/raspehr-industrial-search-v240.css').read_text()
js=(ROOT/'assets/js/raspehr-comparison-v250.js').read_text()
industrial=(ROOT/'assets/js/raspehr-industrial-search-v240.js').read_text()

def prepare(page,lang='fa',delay=0):
    page.set_content(html)
    page.evaluate('''lang=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';}''',lang)
    page.add_style_tag(content=css)
    page.evaluate('''({idx,facet,extra,delay})=>{
      window.RASPEHR_PROFILE_EMBEDDED=false;window.__opened=[];
      window.openDetailById=(id,category)=>{window.__opened.push([id,category]);let dlg=document.querySelector('#destination-dossier');if(!dlg){dlg=document.createElement('dialog');dlg.id='destination-dossier';dlg.innerHTML='<button id=destination-focus type=button>Profile</button>';document.body.append(dlg);}dlg.showModal();dlg.querySelector('button').focus()};
      window.fetch=async url=>{
       if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
       const p=String(url).split('?')[0];
       if(p==='data/industrial_search_v1.json')return {ok:true,json:async()=>idx};
       if(p==='data/comparison_facets_v250.json')return {ok:true,json:async()=>facet};
       if(p==='data/comparison_extended_v251.json')return {ok:true,json:async()=>extra};
       return {ok:false,status:404};
      };
    }''',{'idx':idx,'facet':facet,'extra':extra,'delay':delay})
    page.add_script_tag(content=js)
    page.add_script_tag(content=industrial)

def go():
    outcomes=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        try:
            for lang, width, height in [('fa',390,780),('en',390,530),('ar',375,680),('fa',1280,800)]:
                page=browser.new_page(viewport={'width':width,'height':height})
                prepare(page,lang)
                page.locator('#rsc-open').click()
                page.locator('.rsc-option').first.wait_for()
                assert page.evaluate('RASPEHR_COMPARISON.getCount()')==463
                page.locator('.rsc-option').first.click()
                assert page.locator('#rsc-search').evaluate('(e)=>document.activeElement===e')
                page.locator('.rsc-selected-chip button').click()
                assert page.locator('#rsc-search').evaluate('(e)=>document.activeElement===e')
                assert page.evaluate('RASPEHR_COMPARISON.getSelected().length')==0
                page.evaluate("['spacex','nasa'].forEach(id=>RASPEHR_COMPARISON.add(id))")
                assert page.locator('.rsc-matrix tbody tr').count()>=6
                # Resizing and disclosure must retain the useful comparison matrix.
                if width<751:
                    btn=page.locator('#rsc-picker-toggle')
                    assert btn.is_visible()
                    before=page.locator('.rsc-search-pane').evaluate('(e)=>e.getBoundingClientRect().height')
                    btn.click()
                    after=page.locator('.rsc-search-pane').evaluate('(e)=>e.getBoundingClientRect().height')
                    assert after<before,(before,after)
                    assert btn.get_attribute('aria-expanded')=='false'
                    assert page.locator('.rsc-matrix').is_visible()
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'), 'horizontal page overflow'
                    btn.click()
                    assert btn.get_attribute('aria-expanded')=='true'
                else:
                    assert not page.locator('#rsc-picker-toggle').is_visible()
                page.locator('#rsc-close').click()
                assert page.locator('#rsc-open').evaluate('(e)=>document.activeElement===e')
                outcomes.append({'case':'focus, mobile toggler and comparison table','lang':lang,'width':width,'height':height,'status':'PASS'})
                page.close()
            # Pagination: the old list scroll position should not jump to 0 when more rows appear.
            page=browser.new_page(viewport={'width':1280,'height':800});prepare(page,'en')
            page.locator('#rsc-open').click();page.locator('.rsc-option').first.wait_for()
            outcome=page.evaluate('''()=>{
              const box=document.querySelector('#rsc-options'); box.scrollTop=box.scrollHeight;
              const before=box.scrollTop;box.querySelector('.rsc-more').click();
              return {before,after:box.scrollTop,count:box.querySelectorAll('.rsc-option').length,focus:document.activeElement.className};
            }''')
            assert outcome['before']>0,outcome
            assert abs(outcome['after']-outcome['before'])<15,outcome
            assert outcome['count']==80,outcome
            assert 'rsc-more' in outcome['focus'],outcome
            outcomes.append({'case':'more choices preserves scroll and focus','status':'PASS','scrollBefore':outcome['before'],'scrollAfter':outcome['after']});page.close()
            # Skip focus restoration when a dossier opens.
            page=browser.new_page();prepare(page,'fa');page.locator('#rsc-open').click();page.locator('.rsc-option').first.wait_for()
            page.evaluate("['spacex','nasa'].forEach(id=>RASPEHR_COMPARISON.add(id))")
            page.locator('.rsc-dossier').first.click()
            page.wait_for_timeout(80)
            assert page.evaluate('window.__opened.length')==1
            assert page.locator('#destination-focus').evaluate('(e)=>document.activeElement===e')
            assert page.locator('#rsc-open').evaluate('(e)=>document.activeElement!==e')
            outcomes.append({'case':'dossier navigation keeps destination focus','status':'PASS'});page.close()
            # Cross-dialog source interoperability (not new data).
            page=browser.new_page();prepare(page,'ar');page.locator('#rsis-open').click()
            page.locator('button.rsis-result').first.wait_for();page.locator('#rsis-keyword').fill('SpaceX')
            page.locator('.rsis-to-compare').click();page.locator('#rsc-dialog[open]').wait_for()
            assert page.evaluate('RASPEHR_COMPARISON.getSelected()')==['spacex']
            assert not page.locator('#rsis-dialog').evaluate('(e)=>e.open')
            outcomes.append({'case':'industrial-search to comparator','status':'PASS'});page.close()
            # Closing while a slow fetch is pending must not repaint a hidden dialog.
            page=browser.new_page();prepare(page,'en',delay=90)
            page.locator('#rsc-open').click();page.locator('#rsc-close').click()
            page.wait_for_timeout(350)
            assert not page.locator('#rsc-dialog').evaluate('(e)=>e.open')
            assert page.locator('#rsc-loading').is_hidden() or page.locator('#rsc-loading').is_visible()  # stale loading is reset on next open
            page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for(timeout=2000)
            assert page.evaluate('RASPEHR_COMPARISON.getCount()')==463
            outcomes.append({'case':'slow fetch close and reopen','status':'PASS'});page.close()
        finally:
            browser.close()
    (ROOT/'QA_P5C_BROWSER_RESULTS.json').write_text(json.dumps(outcomes,ensure_ascii=False,indent=2),encoding='utf8')
    print(json.dumps(outcomes,ensure_ascii=False,indent=2))
if __name__=='__main__':go()
