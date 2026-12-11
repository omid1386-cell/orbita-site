import json
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
index=json.loads((ROOT/'data/industrial_search_v1.json').read_text());base=json.loads((ROOT/'data/comparison_facets_v250.json').read_text());extra=json.loads((ROOT/'data/comparison_extended_v251.json').read_text())
html_file=BeautifulSoup((ROOT/'index.html').read_text(),'html.parser')
html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"></head><body>' + ''.join(str(html_file.select_one('#'+tag)) for tag in ['rsc-open','rsc-dialog','rsis-open','rsis-dialog']) + '</body></html>'
comparison=(ROOT/'assets/js/raspehr-comparison-v250.js').read_text(); industrial=(ROOT/'assets/js/raspehr-industrial-search-v240.js').read_text()
css=(ROOT/'assets/css/raspehr-comparison-v250.css').read_text()+'\n'+(ROOT/'assets/css/raspehr-industrial-search-v240.css').read_text()
spacex=next(r for r in index['records'] if r['id']=='spacex'); nasa=next(r for r in index['records'] if r['id']=='nasa'); site=next(r for r in index['records'] if r['id']=='site:ksc39a')

def initialize(page,lang='fa',no_extended=False):
 page.set_content(html);page.evaluate('(lang)=>{document.documentElement.lang=lang;document.documentElement.dir=lang==="en"?"ltr":"rtl"}',lang)
 page.add_style_tag(content=css)
 page.evaluate('''({idx,facet,ext,noExtra})=>{
 window.RASPEHR_PROFILE_EMBEDDED=false;window.__opened=[];window.openDetailById=(id,cat)=>window.__opened.push([id,cat]);
 window.fetch=async url=>{const key=String(url).split('?')[0];
 if(key==='data/industrial_search_v1.json')return {ok:true,json:async()=>idx};
 if(key==='data/comparison_facets_v250.json')return {ok:true,json:async()=>facet};
 if(key==='data/comparison_extended_v251.json')return noExtra?{ok:false,status:404}:{ok:true,json:async()=>ext};
 return {ok:false,status:404};};
 }''',{'idx':index,'facet':base,'ext':extra,'noExtra':no_extended})
 page.add_script_tag(content=comparison);page.add_script_tag(content=industrial)

def run():
 results=[]
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  try:
   for lang,w,h in [('fa',1280,800),('en',390,780),('ar',390,780)]:
    page=b.new_page(viewport={'width':w,'height':h});initialize(page,lang)
    page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for()
    assert page.evaluate('RASPEHR_COMPARISON.getCount()')==463
    page.evaluate('(ids)=>ids.forEach(id=>RASPEHR_COMPARISON.add(id))',[spacex['id'],nasa['id']])
    assert page.locator('th.rsc-key').count()>=5
    assert page.locator('.rsc-coverage').count()==2
    assert page.locator('.rsc-coverage').first.inner_text()
    # switch to differences only and back
    page.locator('.rsc-differences input').check();diff=page.locator('.rsc-matrix tbody tr').count()
    page.locator('.rsc-differences input').uncheck();allrows=page.locator('.rsc-matrix tbody tr').count()
    assert allrows>=diff>0,(allrows,diff)
    # same-type org type populated when source provides it
    assert page.locator('.rsc-matrix tbody').inner_text()
    # paginator reaches more than the first 40 items
    page.locator('#rsc-search').fill('');before=page.locator('button.rsc-option').count()
    assert before==40
    page.locator('.rsc-more').click();after=page.locator('button.rsc-option').count();assert after==80
    # cross-dialog entry from industrial search directly to compare
    page.locator('#rsc-close').click();page.locator('#rsis-open').click();page.locator('#rsis-results button.rsis-result').first.wait_for()
    page.locator('#rsis-keyword').fill('SpaceX')
    page.locator('.rsis-to-compare').click()
    page.locator('#rsc-dialog[open]').wait_for()
    assert page.evaluate('RASPEHR_COMPARISON.getSelected().filter(x=>x==="spacex").length')==1
    assert page.locator('#rsis-dialog').evaluate('(e)=>!e.open')
    results.append({'case':'three-language comparison and search bridging','lang':lang,'width':w,'status':'PASS','pagination':after,'rows':allrows})
    page.close()
   # extension 404 must not replace missing with 0 and base still works
   page=b.new_page();initialize(page,'en',no_extended=True)
   page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for()
   page.evaluate('(ids)=>ids.forEach(id=>RASPEHR_COMPARISON.add(id))',[site['id'],spacex['id']])
   assert page.locator('.rsc-matrix tbody tr').count()==6
   assert 'Stage B technical fields unavailable' in page.locator('.rsc-table-container').inner_text()
   results.append({'case':'optional extended data missing fallback','status':'PASS'});page.close()
   # duplicate selected from industrial search does not append, and counts remain honest
   page=b.new_page();initialize(page,'fa');page.locator('#rsis-open').click();page.locator('#rsis-results button.rsis-result').first.wait_for()
   page.locator('#rsis-keyword').fill('SpaceX');page.locator('.rsis-to-compare').click();page.locator('#rsc-dialog[open]').wait_for()
   assert page.evaluate('RASPEHR_COMPARISON.getSelected().length')==1
   page.locator('#rsc-close').click();page.locator('#rsis-open').click();page.locator('#rsis-keyword').fill('SpaceX');page.locator('.rsis-to-compare').click();page.locator('#rsc-dialog[open]').wait_for()
   assert page.evaluate('RASPEHR_COMPARISON.getSelected().length')==1
   results.append({'case':'no duplicate selection across dialogs','status':'PASS'});page.close()
  finally:b.close()
 dest=ROOT/'QA_P5B_BROWSER_RESULTS.json';dest.write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps(results,ensure_ascii=False,indent=2))
if __name__=='__main__':run()
