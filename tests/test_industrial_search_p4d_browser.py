import json,time,copy
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parents[1]; OLD=D/'tests/fixtures/p4d_baseline'; NEW=D
DATA_FILES=['data/industrial_search_v1.json','data/industrial_search_relationships_v1.json','data/industrial_search_products_v1.json']
PAYLOAD={p:json.loads((NEW/p).read_text()) for p in DATA_FILES}
soup=BeautifulSoup((NEW/'index.html').read_text(),'html.parser')
btn=soup.select_one('#rsis-open');dlg=soup.select_one('#rsis-dialog')
assert btn and dlg
html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"></head><body>'+str(btn)+str(dlg)+'</body></html>'
css=(NEW/'assets/css/raspehr-industrial-search-v240.css').read_text()
def initialize(page,version=NEW,fail_main_once=False,wrong_facets=False,wrong_relations=False):
 page.set_content(html)
 page.add_style_tag(content=css)
 page.evaluate('''({payload, failMainOnce, wrongFacets, wrongRelations})=>{
    window.__fetchEvents=[];
    window.__failMain=failMainOnce;
    window.__payloads=payload;
    window.RASPEHR_PROFILE_EMBEDDED=false;
    window.fetch=async (url)=>{
      const p=String(url).split('?')[0]; window.__fetchEvents.push(p);
      if(p==='data/industrial_search_v1.json'&&window.__failMain){window.__failMain=false;throw new Error('planned network outage');}
      let data=window.__payloads[p]; if(!data) return {ok:false,status:404};
      data=JSON.parse(JSON.stringify(data));
      if(wrongFacets && p==='data/industrial_search_products_v1.json')data.entries[0].record_ids=['unknown-record'];
      if(wrongRelations && p==='data/industrial_search_relationships_v1.json')data.by_record['unverified-id']=[{id:'xyz',kind:'catalogue_record',claim:{en:'none'},other_name:{en:'none'}}];
      return {ok:true,json:async()=>data};
    };
    window.openDetailById=(rid,cat)=>{window.__openedDossier={rid,cat};};
  }''',dict(payload=PAYLOAD,failMainOnce=fail_main_once,wrongFacets=wrong_facets,wrongRelations=wrong_relations))
 page.add_script_tag(content=(version/'assets/js/raspehr-industrial-search-v240.js').read_text())

def run():
 results=[]
 with sync_playwright() as play:
  browser=play.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  try:
   for lg in ['fa','en','ar']:
    for size in [(1280,800),(390,844)]:
     page=browser.new_page(viewport={'width':size[0],'height':size[1]})
     try:
      initialize(page)
      page.evaluate('(lg)=>document.documentElement.lang=lg',lg)
      page.locator('#rsis-open').click()
      page.locator('button.rsis-result').first.wait_for(timeout=10000)
      count=page.evaluate('window.RASPEHR_INDUSTRIAL_SEARCH.getCount()')
      assert count==463,count
      assert page.locator('#rsis-error').is_hidden()
      page.locator('#rsis-tech-mode').select_option('listed')
      assert len(page.locator('button.rsis-result').all())>0
      assert page.locator('#rsis-count').inner_text()
      first=page.locator('button.rsis-result').nth(1)
      id=first.get_attribute('data-record-id')
      first.click()
      active=page.evaluate('document.activeElement?.dataset?.recordId')
      assert active==id,('focus lost',active,id)
      assert page.locator('button.rsis-result[aria-pressed="true"]').count()==1
      selected=page.locator('button.rsis-result[aria-pressed="true"]')
      selected.press('ArrowDown')
      assert page.evaluate('document.activeElement?.classList.contains("rsis-result")')
      page.locator('#rsis-reset').click()
      assert page.locator('#rsis-tech-mode').input_value()=='broad'
      result={'lang':lg,'viewport':str(size),'status':'PASS','count':count,'focus_restored':True}
      results.append(result)
     finally:page.close()
   # Main index offline and manual recovery
   page=browser.new_page(); initialize(page,fail_main_once=True)
   page.locator('#rsis-open').click()
   page.locator('#rsis-retry').wait_for(state='visible',timeout=10000)
   assert page.locator('#rsis-error').is_visible()
   page.locator('#rsis-retry').click()
   page.locator('button.rsis-result').first.wait_for()
   assert page.locator('#rsis-retry').is_hidden()
   results.append({'case':'offline index -> retry','status':'PASS','count':463});page.close()
   # stale facet: force rejection, not silently fake matches; basic index works.
   page=browser.new_page(); initialize(page,wrong_facets=True)
   page.locator('#rsis-open').click();page.locator('button.rsis-result').first.wait_for()
   assert page.locator('#rsis-product-status').is_visible()
   assert page.evaluate('window.RASPEHR_INDUSTRIAL_SEARCH.getCount()')==463
   assert page.evaluate('window.RASPEHR_INDUSTRIAL_SEARCH.getProductFacets().length')==0
   results.append({'case':'stale facet quarantined','status':'PASS'});page.close()
   page=browser.new_page(); initialize(page,wrong_relations=True)
   page.locator('#rsis-open').click();page.locator('button.rsis-result').first.wait_for()
   assert page.locator('#rsis-evidence').is_disabled()
   assert page.locator('#rsis-evidence-status').is_visible()
   results.append({'case':'stale relations quarantined','status':'PASS'});page.close()
   # check exact source matching with numerals under catalog search
   page=browser.new_page(); initialize(page)
   page.locator('#rsis-open').click();page.locator('button.rsis-result').first.wait_for()
   numeral=[e['name'] for e in PAYLOAD['data/industrial_search_products_v1.json']['entries'] if any(c in e['name'] for c in '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩')]
   assert numeral
   for s in numeral[:3]:
    page.locator('#rsis-tech').fill(s)
    page.locator('#rsis-tech-mode').select_option('listed')
    assert page.locator('button.rsis-result').count()>0,('not found',s)
   results.append({'case':'localized numerals in product titles','status':'PASS','samples':numeral[:3]});page.close()
   # Performance and parity benchmark: browser JS baseline vs updated index (warm calls).
   bench=[]
   for version,label in [(OLD,'V2.4.2'),(NEW,'V2.4.3')]:
    page=browser.new_page();initialize(page,version=version)
    page.locator('#rsis-open').click();page.locator('button.rsis-result').first.wait_for()
    b=page.evaluate('''()=>{
      const api=window.RASPEHR_INDUSTRIAL_SEARCH;
      const qs=[['space',''],['','Falcon'],['satellite','sensor'],['China',''],['',''],['launch','']];
      const idResults=qs.map(([q,t])=>api.findDetailed(q,t).slice(0,10).map(x=>x.r.id));
      for(let k=0;k<4;k++)qs.forEach(([q,t])=>api.findDetailed(q,t));
      const start=performance.now();for(let k=0;k<20;k++)qs.forEach(([q,t])=>api.findDetailed(q,t));
      return {ms:Number((performance.now()-start).toFixed(2)),queries:qs.length*20,ids:idResults};
    }''')
    bench.append({'version':label,**b});page.close()
   assert bench[0]['ids']==bench[1]['ids'],'Search result order changed after caching'
   results.append({'case':'warm search benchmark / parity','status':'PASS','baseline_ms':bench[0]['ms'],'new_ms':bench[1]['ms'],'queries':bench[0]['queries']})
  finally:browser.close()
 out=D/'QA_P4D_BROWSER_RESULTS.json';out.write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps(results,ensure_ascii=False,indent=2))
if __name__=='__main__':run()
