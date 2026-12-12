from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
root=Path(__file__).resolve().parents[1]
css=(root/'assets/css/app.css').read_text()+ '\n' + (root/'assets/css/media-gallery.css').read_text()+ '\n'+(root/'assets/css/raspehr-detail-tabs-v260.css').read_text()
gallery=(root/'assets/js/media-gallery.js').read_text()
app=(root/'assets/js/app.js').read_text()
sitefn=app[app.index('  window.switchSiteTab = function('):app.index('  window.flyToLaunchSite = function(')]
compfn=app[app.index('  window.switchCompTab = function('):app.index('  function renderAgencyCompanyArabic(')]
verifyfn=app[app.index('  function bindVerifiedSpecialistTabs() {'):app.index('  // Phase D: a combined graph')]
recoveryfn=app[app.index('  function switchRecoveryTab(button) {'):app.index('  // Display-only country naming')]
sourcejs="""
const $ = s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function buildUpcomingTabInner(){return '<div>Upcoming launches</div>'}
function materializeCountryProfileTab(){ }
function on(selector,event,handler){ document.querySelector(selector).addEventListener(event,handler); }
window.ORBITA_MEDIA_BANK={keyFor:(cat,id)=>cat+':'+id,load:()=>Promise.resolve({}),published:()=>[{kind:'image',media_id:'qa-media',caption:{fa:'تصویر آزمایشی از یک مجموعه فضایی',en:'Sample media'},publisher:'Test',rights:{usage:'attribution'},file_path:'assets/media/placeholder.webp'}],clearCache:()=>{}};
"""
NAVSITE='''<nav class="site-tabs">'''+''.join(f'<button class="site-tab-btn {"active" if i==0 else ""}" onclick="switchSiteTab(\'{t}\',this)">{lab}</button>' for i,(t,lab) in enumerate([('overview','شناسنامه و آمار'),('launches','تاریخچه و تحلیل'),('upcoming','پرتاب‌های پیش‌رو'),('operations','مشخصات عملیاتی'),('analysis','تحلیل جغرافیا و زیرساخت')]))+'''</nav>'''
SITEPANELS=''.join(f'<section id="{i}" class="site-tab-content {"active" if k==0 else ""}"><p>{i} content</p></section>' for k,i in enumerate(['siteTabOverview','siteTabLaunches','siteTabUpcoming','siteTabOperations','siteTabAnalysis']))
NAVCOMP='<nav class="site-tabs"><button class="site-tab-btn active" onclick="switchCompTab(\'overview\',this)">شناسنامه و آمار</button><button class="site-tab-btn" onclick="switchCompTab(\'products\',this)">محصولات و خدمات</button><button class="site-tab-btn" onclick="switchCompTab(\'timeline\',this)">تاریخچه و شبکه</button></nav>'
COMPPANELS=''.join(f'<section id="{i}" class="site-tab-content {"active" if k==0 else ""}" style="display:{"block" if k==0 else "none"}"><p>{i} content</p></section>' for k,i in enumerate(['compTabOverview','compTabProducts','compTabTimeline']))
NAVVERIFIED='<section class="verified-profile"><nav class="site-tabs verified-tabs" role="tablist">'+''.join(f'<button class="site-tab-btn verified-tab {"active" if k==0 else ""}" data-verified-index="{k}" aria-selected="{str(k==0).lower()}">بخش {k+1}</button>' for k in range(3))+'</nav>'+''.join(f'<section class="site-tab-content verified-panel {"active" if k==0 else ""}" data-verified-panel="{k}" {"" if k==0 else "hidden"}><p>Section {k}</p></section>' for k in range(3))+'</section>'
NAVRECOVERY='<section class="recovery-dossier"><nav class="recovery-tabs">'+''.join(f'<button type="button" data-recovery-tab="{k}" aria-controls="recovery-{k}">بخش {k}</button>' for k in ['overview','history','upcoming'])+'</nav>'+''.join(f'<section id="recovery-{k}" class="recovery-tab-panel" {"" if k=="overview" else "hidden"}>Panel {k}</section>' for k in ['overview','history','upcoming'])+'</section>'
base_html=f'<html lang="fa" dir="rtl" data-theme="light"><head><style>{css}</style></head><body style="background:#eef3f4"><div id="detail" class="detail-panel open" style="visibility:visible;opacity:1;pointer-events:auto;transform:none;position:fixed;z-index:10"><div id="detailBody"></div></div></body></html>'
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width, mode in [(1440,'site'),(960,'site'),(390,'site'),(320,'site'),(1440,'company'),(390,'company'),(390,'verified'),(390,'recovery'),(390,'site-en'),(960,'company-en')]:
  page=browser.new_page(viewport={'width':width,'height':800})
  errors=[];page.on('pageerror', lambda e:errors.append(str(e)))
  page.set_content(base_html.replace('lang="fa" dir="rtl"','lang="en" dir="ltr"') if mode.endswith('-en') else base_html, wait_until='domcontentloaded')
  page.add_script_tag(content=sourcejs)
  page.add_script_tag(content=sitefn+compfn+verifyfn+recoveryfn)
  page.add_script_tag(content=gallery)
  standard_mode = mode.replace('-en','')
  nav={'site':NAVSITE+SITEPANELS,'company':NAVCOMP+COMPPANELS,'verified':NAVVERIFIED,'recovery':NAVRECOVERY}[standard_mode]
  page.evaluate('(html) => { document.getElementById("detailBody").innerHTML=html; }',nav)
  if standard_mode=='verified':page.evaluate('bindVerifiedSpecialistTabs()')

  page.evaluate('window.ORBITA_MEDIA_GALLERY.onProfileOpen({cat:"site",o:{id:"sample",fa:"نمونه",en:"sample"}},"en")' if mode.endswith('-en') else 'window.ORBITA_MEDIA_GALLERY.onProfileOpen({cat:"site",o:{id:"sample",fa:"نمونه",en:"sample"}},"fa")')
  page.wait_for_selector('#orbitaMediaTab', timeout=4000)
  navloc=page.locator('.site-tabs, .recovery-tabs').first
  med=page.locator('#orbitaMediaTab')
  position=page.evaluate('''() => { const n=document.querySelector('.site-tabs, .recovery-tabs').getBoundingClientRect(), m=document.getElementById('orbitaMediaTab').getBoundingClientRect(); return {n:[n.left,n.right],m:[m.left,m.right],within:m.left>=n.left-2 && m.right<=n.right+2,tab:Math.round(m.width),panel:Math.round(document.getElementById('detail').getBoundingClientRect().width)} }''')
  med.click()
  active=page.locator('#orbitaMediaPanel').evaluate('(el)=>getComputedStyle(el).display')
  assert active!='none',f'gallery did not open {width}/{mode}'
  if standard_mode=='site': main=page.locator('#siteTabOverview'); click=page.locator('.site-tabs .site-tab-btn').first; other=page.locator('#siteTabAnalysis'); otherClick=page.locator('.site-tabs .site-tab-btn').nth(4)
  if standard_mode=='company': main=page.locator('#compTabOverview'); click=page.locator('.site-tabs .site-tab-btn').first; other=page.locator('#compTabTimeline'); otherClick=page.locator('.site-tabs .site-tab-btn').nth(2)
  if standard_mode=='verified': main=page.locator('[data-verified-panel="0"]'); click=page.locator('[data-verified-index="0"]');other=page.locator('[data-verified-panel="2"]');otherClick=page.locator('[data-verified-index="2"]')
  if standard_mode=='recovery': main=page.locator('#recovery-overview'); click=page.locator('[data-recovery-tab="overview"]');other=page.locator('#recovery-history');otherClick=page.locator('[data-recovery-tab="history"]')
  click.click()
  assert main.is_visible(),f'return to overview failed {width}/{mode}'
  otherClick.click()
  assert other.is_visible(),f'switch to other tab failed {width}/{mode}'
  for j in range(3):
   med.click(); assert med.get_attribute('aria-selected')=='true'
   click.click();assert main.is_visible(),f'overview toggle {j} failed {width}/{mode}'
  assert not errors, f'Browser script errors: {errors}'
  assert position['within'], f'Media tab clipped: {position}'
  entry={'width':width,'mode':mode,'media_visible_on_nav':position['within'],'tab_geometry':position,'return_after_gallery':main.is_visible(),'errors':errors}
  results.append(entry)
  page.close()
 browser.close()
print(json.dumps(results,ensure_ascii=False,indent=2))
(root / 'STAGE_F_BROWSER_QA.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
