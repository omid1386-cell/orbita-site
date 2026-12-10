from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,datetime
root=Path(__file__).resolve().parents[2]
html=(root/'index.html').read_text('utf8')
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S|re.I)
html=re.sub(r'<link[^>]+rel="stylesheet"[^>]*>','',html,flags=re.I)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':700,'height':900})
 errors=[]
 page.on('pageerror',lambda x:errors.append(str(x)))
 page.set_content(html, wait_until='domcontentloaded',timeout=30000)
 # Styles and profile flag (source inline script normally detects same-origin iframe).
 page.add_style_tag(content=(root/'assets/css/app.css').read_text('utf8'))
 page.add_style_tag(content=(root/'assets/css/media-gallery.css').read_text('utf8'))
 page.add_style_tag(content=(root/'assets/css/raspehr-profile-host.css').read_text('utf8'))
 page.evaluate('''()=>{window.ORBITA_V='1';window.ORBITA_PROFILE_EMBEDDED=true;window.RASPEHR_PROFILE_EMBEDDED=true;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}});document.documentElement.classList.add('raspehr-profile-host');}''')
 def loadfile(name):
  k=name.split('?')[0].split('#')[0]
  if k.startswith('data/') and (root/k).is_file():return json.loads((root/k).read_text('utf8'))
  raise ValueError('unavailable:'+k)
 page.expose_function('readRaspehrJson',loadfile)
 page.evaluate('''()=>{window.__fetches=[];window.fetch=async u=>{const url=String(u);window.__fetches.push(url);if(!url.startsWith('data/'))throw Error('offline:'+url);try{const obj=await window.readRaspehrJson(url);return{ok:true,status:200,json:async()=>obj,arrayBuffer:async()=>new ArrayBuffer(0)};}catch(e){return{ok:false,status:404,json:async()=>null,arrayBuffer:async()=>new ArrayBuffer(0)};}}}''')
 # MapLibre not instantiated in profile-only mode; none of these dependencies are needed.
 for path in ['assets/js/app.js','assets/js/media-bank.js','assets/js/media-gallery.js']:
  page.add_script_tag(content=(root/path).read_text('utf8'))
 print('BOOT STATUS',page.evaluate('''()=>({hasOpen:typeof window.openDetail,hasRetry:typeof window.retryLayer,embed:window.RASPEHR_PROFILE_EMBEDDED})'''),'ERRORS',errors[:12],flush=True)
 page.wait_for_function('()=>typeof window.openDetail==="function" && typeof window.retryLayer==="function"',timeout=30000)
 assert page.locator('#map canvas').count()==0
 print('APP LOADED NO MAP; errors:',errors[:3])
 tests=[]
 for kind,source,id_,cat in [('company','data/companies_agency.json','nasa','agency'),('site','data/sites.json','ksc39a','site'),('recovery','data/recovery_sites.json',None,'recovery')]:
  info=page.evaluate('''async cfg=>{const data=await window.readRaspehrJson(cfg.source);const rows=cfg.kind==='recovery'?data.sites:data;const row=cfg.id?rows.find(x=>String(x.id)===cfg.id):rows[0];if(!row)throw Error('missing record');if(!window.RASPEHR_PROFILE_HYDRATE_RECORD(cfg.kind,cfg.cat,row))throw Error('record hydration rejected');window.openDetail({kind:cfg.kind,cat:cfg.cat,o:row});return {id:row.id,fa:row.fa,sourceRows:rows.length};}''',{'kind':kind,'source':source,'id':id_,'cat':cat})
  page.wait_for_selector('#detail.open',timeout=15000)
  heading=page.locator('#detail .d-title').first.inner_text() if page.locator('#detail .d-title').count()>0 else '<none>'
  tabs=page.locator('#detail .site-tab-btn').count()
  print(kind,info['id'],'=>',heading,'tabs',tabs,'mediaDOM',page.locator('#detail .orbita-media-section').count())
  assert heading and heading!='<none>',kind
  if kind=='site':assert tabs>=3,'site profile tabs missing'
  page.wait_for_timeout(100)
  assert page.locator('#detail .orbita-media-section').count()==1, 'stage4 must reuse canonical media gallery: '+kind
  print('GALLERY',kind,page.evaluate('window.ORBITA_MEDIA_GALLERY.getState()'))
  if kind=='recovery':assert page.locator('#detail [data-recovery-tab]').count()>=3,'recovery profile tabs missing'
  tests.append(kind)
 page.evaluate('''()=>window.openDetail({kind:'country',cat:'country',country_en:'United States',country_fa:'ایالات متحده'})''')
 page.wait_for_selector('#detail .country-profile-head',timeout=15000)
 page.wait_for_timeout(850)
 print('country',page.locator('#detail .d-title').first.inner_text(),'tabs',page.locator('#detail .country-profile-tab').count())
 print('JS errors',errors[:12])
 assert not errors,errors
 fetched=page.evaluate('window.__fetches')
 assert not any('companies_agency.json' in u or 'sites.json' in u or 'recovery_sites.json' in u for u in fetched),f'primary dossier file was fetched again: {fetched}'
 assert not any('ll.thespacedevs.com' in u for u in fetched),f'profile-only iframe attempted live API polling: {fetched}'
 assert any('upcoming.json' in u for u in fetched),'static upcoming data for site dossiers must remain available'
 print('PROFILE-ONLY FETCHES',fetched)
 browser.close()
print('STAGE4 DOM RENDERER TEST PASS')
