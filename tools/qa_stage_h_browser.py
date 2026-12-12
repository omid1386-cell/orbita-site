"""Stage H local browser inspection. Opens actual index.html and dialog DOM.
Requires playwright and locally hosted build; no external APIs or modifications.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE='inline:real-index-dialog-dom-and-real-css'
OUT=Path('/mnt/data/raspehr_stageH_work')
IDS=['globalLaunchDialog','globalLandingDialog','raspehrMissionBankDialog','rsc-dialog','rsis-dialog','rsif-dialog','raspehrRelationsDialog','siteGuideDialog','reportDialog']
RULES={'globalLaunchDialog':['.global-launch-head h2','.global-launch-content','.global-launch-filter-panel','.global-launch-period','.global-launch-country-search'],
'globalLandingDialog':['.global-launch-head h2','.global-launch-content','.global-launch-filter-panel','.global-launch-period','.global-launch-country-search'],
'raspehrMissionBankDialog':['.rsmb-head h2','.rsmb-detail','.rsmb-record','.rsmb-control input'],
'rsc-dialog':['.rsc-head','.rsc-option','.rsc-field input'],
'rsis-dialog':['.rsis-head','.rsis-result','.rsis-control input'],
'rsif-dialog':['.rsif-head','.rsif-result','.rsif-control input'],
'raspehrRelationsDialog':['.rsrel-head','.rsrel-node','.rsrel-search input'],
'siteGuideDialog':['.site-guide-head','.site-guide-section'],
'reportDialog':['.report-head','.report-type-option','.report-field input']}

def sample(page,id):
 return page.evaluate('''id => {
 const d=document.getElementById(id),cs=getComputedStyle(d);
 const rect=d.getBoundingClientRect();
 return {id,open:d.open,bg:cs.backgroundColor,color:cs.color,colorScheme:cs.colorScheme,
  width:Math.round(rect.width),height:Math.round(rect.height),scrollWidth:d.scrollWidth,clientWidth:d.clientWidth,
  ariaLabel:d.getAttribute('aria-label')};
 }''',id)

def details(page,id):
 return page.evaluate('''({id,selectors})=>{
 const d=document.getElementById(id);return selectors.map(selector=>{
 const el=d.querySelector(selector); if(!el) return {selector,missing:true};
 const s=getComputedStyle(el);
 return {selector, bg:s.backgroundColor, bgImg:s.backgroundImage,color:s.color,
 border:s.borderColor}; });}''',{'id':id,'selectors':RULES[id]})

def build_fixture():
 from bs4 import BeautifulSoup
 from html import escape
 src=OUT/'index.html'
 soup=BeautifulSoup(src.read_text(encoding='utf-8'),'html.parser')
 # These are the actual dialog nodes from index.html, not speculative mock containers.
 nodes=[]
 for dialog_id in IDS:
  node=soup.find(id=dialog_id)
  if node: nodes.append(str(node))
 cssfiles=['app.css','launch-mission-ui.css','upcoming-event-display.css',
 'raspehr-event-parity-v21.css','raspehr-landing-display-v25.css',
 'mission-bank-c-v180.css','raspehr-comparison-v250.css',
 'raspehr-industrial-search-v240.css','raspehr-infrastructure-bank-v230.css',
 'raspehr-relations.css','raspehr-ui-system-v262.css']
 styles='\n'.join((OUT/'assets/css'/f).read_text(encoding='utf-8') for f in cssfiles)
 # Some list/cards are produced dynamically; add specimens using existing component classes.
 media=soup.find(id='raspehrMissionBankDialog')
 if media:
  target=media.select_one('.rsmb-list')
  if target:
   target.append(BeautifulSoup('<button class="rsmb-record"><strong class="rsmb-record-name">آریان ۶ — پرتاب مداری</strong><small class="rsmb-record-meta">Ariane 6 · orbital</small></button>','html.parser'))
  details=media.select_one('.rsmb-detail')
  if details:
   details.append(BeautifulSoup('<h3>جزئیات مأموریت</h3><p class="rsmb-summary">نمونه محتوای نمایشی برای آزمون پوسته</p>','html.parser'))
  nodes=[str(media) if 'id="raspehrMissionBankDialog"' in n[:150] else n for n in nodes]
 body='\n'.join(nodes)
 return '<!doctype html><html lang="fa" data-theme="light" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style data-rsui>'+styles+'</style></head><body>'+body+'</body></html>'

def main():
    results={'url':BASE,'cases':[],'console_errors':[]}
    with sync_playwright() as p:
     browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader'])
     for width,height in [(1440,900),(390,844),(320,680)]:
      page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
      page.on('pageerror',lambda e:results['console_errors'].append(str(e)[:250]))
      page.set_content(build_fixture(),wait_until='domcontentloaded',timeout=30000)
      page.wait_for_timeout(150)
      css_loaded=page.evaluate("!!document.querySelector('style[data-rsui]')")
      results.setdefault('css_loaded',[]).append({'width':width,'loaded':css_loaded})
      # do not run external data fetches; sample existing markup with modal programmatically opened
      for theme in ['light','navy']:
       page.evaluate('(t)=>{document.documentElement.setAttribute("data-theme",t); const s=document.getElementById("raspehrSplash");if(s)s.remove()}',theme)
       for id in IDS:
        page.evaluate('id=>{document.querySelectorAll("dialog[open]").forEach(x=>x.close());const d=document.getElementById(id);d.showModal();}',id)
        page.wait_for_timeout(75)
        case={'viewport':width,'theme':theme,'id':id,'summary':sample(page,id),'elements':details(page,id)}
        results['cases'].append(case)
        if width==1440 and id in ['globalLandingDialog','raspehrMissionBankDialog','rsc-dialog'] or width==390 and id in ['globalLaunchDialog','raspehrMissionBankDialog']:
         page.screenshot(path=str(OUT/f'QA_H_{id}_{theme}_{width}.png'),animations='disabled')
        page.evaluate('id=>document.getElementById(id).close()',id)
      page.close()
     browser.close()
    (OUT/'STAGE_H_BROWSER_QA.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'cases':len(results['cases']),'stylesheet':results['css_loaded'],'errors':len(results['console_errors'])},ensure_ascii=False))
    for c in results['cases']:
     if c['viewport']==1440 and c['id'] in ['globalLaunchDialog','globalLandingDialog','raspehrMissionBankDialog']:
      print(c['id'],c['theme'],c['summary']['bg'],c['summary']['color'],c['elements'][:2])

if __name__=="__main__": main()
