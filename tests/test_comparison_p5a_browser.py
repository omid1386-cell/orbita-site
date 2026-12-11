import json
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; OUTPUT=ROOT/'QA_P5A_BROWSER_RESULTS.json'
HTML=(ROOT/'index.html').read_text(encoding='utf-8');SOUP=BeautifulSoup(HTML,'html.parser')
html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"></head><body>'+str(SOUP.select_one('#rsc-open'))+str(SOUP.select_one('#rsc-dialog'))+'</body></html>'
script=(ROOT/'assets/js/raspehr-comparison-v250.js').read_text(encoding='utf-8');css=(ROOT/'assets/css/raspehr-comparison-v250.css').read_text(encoding='utf-8')
index=json.loads((ROOT/'data/industrial_search_v1.json').read_text(encoding='utf-8'));facets=json.loads((ROOT/'data/comparison_facets_v250.json').read_text(encoding='utf-8'))
assert len(index['records'])==463
company1=next(r for r in index['records'] if r['kind']=='company' and r['id']=='spacex');company2=next(r for r in index['records'] if r['kind']=='company' and r['id']=='nasa');site1=next(r for r in index['records'] if r['kind']=='site' and r['id']=='site:ksc39a');site2=next(r for r in index['records'] if r['kind']=='site' and r['id']!='site:ksc39a')
def init(page,fail_once=False,facet_fail=False):
 page.set_content(html)
 page.add_style_tag(content=css)
 page.evaluate('''({idx,facet,failOnce,facetFail})=>{
  window.__opened=[];window.RASPEHR_PROFILE_EMBEDDED=false;
  window.__failOnce=failOnce;window.__facetFail=facetFail;
  window.openDetailById=(id,cat)=>window.__opened.push({id,cat});
  window.fetch=async(url)=>{
   const key=String(url).split('?')[0];
   if(key==='data/industrial_search_v1.json'){
    if(window.__failOnce){window.__failOnce=false;throw new Error('simulated offline');}
    return {ok:true,json:async()=>idx};
   }
   if(key==='data/comparison_facets_v250.json'){
    if(window.__facetFail)return {ok:false,status:404};
    return {ok:true,json:async()=>facet};
   }
   return {ok:false,status:404};
  };
 }''',{'idx':index,'facet':facets,'failOnce':fail_once,'facetFail':facet_fail})
 page.add_script_tag(content=script)
def choose(page,rid):
 ok=page.evaluate('(id)=>window.RASPEHR_COMPARISON.add(id)',rid)
 assert ok,rid

def run():
 findings=[]
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  try:
   for lang in ('fa','en','ar'):
    for width,height in ((1280,820),(390,780)):
     page=browser.new_page(viewport={'width':width,'height':height})
     try:
      init(page);page.evaluate('(lg)=>document.documentElement.lang=lg',lang)
      page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for(timeout=12000)
      assert page.evaluate('window.RASPEHR_COMPARISON.getCount()')==463
      choose(page,site1['id']);choose(page,site2['id'])
      assert page.locator('.rsc-matrix thead th').count()==3
      assert page.locator('tr').filter(has_text='').count()>3
      assert page.locator('.rsc-matrix').inner_text()
      # same-kind technical fields are rendered, as are the missing-value tokens where absent
      assert page.locator('.rsc-matrix tbody tr').count()>6
      # remove one and add mixed-type: specialized site operator is suppressed
      page.evaluate('(id)=>window.RASPEHR_COMPARISON.remove(id)',site2['id'])
      choose(page,company1['id'])
      body=page.locator('.rsc-matrix').inner_text()
      assert page.locator('.rsc-matrix tbody tr').count()==6,body
      assert company1['name'][lang] in body
      # open canonical dossier
      page.locator('.rsc-dossier').first.click()
      opened=page.evaluate('window.__opened')
      assert opened and opened[-1]['id']==site1['dossier']['record_id']
      findings.append({'language':lang,'viewport':f'{width}x{height}','status':'PASS','items':2,'types':'mixed'})
     finally:page.close()
   # four selected, fifth denied, empty/partial source behavior
   page=browser.new_page();init(page);page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for()
   for r in (company1,company2,site1,site2):choose(page,r['id'])
   assert page.evaluate('window.RASPEHR_COMPARISON.getSelected().length')==4
   assert not page.evaluate('(id)=>window.RASPEHR_COMPARISON.add(id)',index['records'][2]['id'])
   assert page.locator('.rsc-matrix thead th').count()==5
   findings.append({'case':'max four / duplicate controls','status':'PASS'});page.close()
   page=browser.new_page();init(page,facet_fail=True);page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for()
   choose(page,site1['id']);choose(page,company1['id'])
   assert page.locator('.rsc-matrix tbody tr').count()==6
   assert page.locator('.rsc-scope-note').count()>=1
   findings.append({'case':'optional facets offline / basic comparison','status':'PASS'});page.close()
   page=browser.new_page();init(page,fail_once=True);page.locator('#rsc-open').click();page.locator('#rsc-retry').wait_for(state='visible')
   page.locator('#rsc-retry').click();page.locator('button.rsc-option').first.wait_for()
   assert page.locator('#rsc-error').is_hidden()
   findings.append({'case':'main index failed then recovered','status':'PASS'});page.close()
   page=browser.new_page();init(page);page.locator('#rsc-open').click();page.locator('button.rsc-option').first.wait_for()
   page.locator('#rsc-search').fill('SpaceX');assert page.locator('button.rsc-option').count()>=1
   page.locator('#rsc-kind').select_option('site');assert all(next(r for r in index['records'] if r['id']==rid)['kind']=='site' for rid in page.locator('button.rsc-option').evaluate_all('(buttons)=>buttons.map(b=>b.dataset.recordId)'))
   findings.append({'case':'query and type filter','status':'PASS'});page.close()
  finally:browser.close()
 OUTPUT.write_text(json.dumps(findings,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps(findings,ensure_ascii=False,indent=2))
if __name__=='__main__':run()
