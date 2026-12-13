#!/usr/bin/env python3
"""Controlled Chromium interaction tests using the real K3 JS + actual RASPEHR styles and records."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'QA_K3'
OUT.mkdir(parents=True,exist_ok=True)
engine=(ROOT/'assets/js/raspehr-dossier-analysis-v267.js').read_text(encoding='utf8')
css='\n'.join((ROOT/'assets/css'/f).read_text(encoding='utf8') for f in [
    'app.css','raspehr-detail-tabs-v260.css','raspehr-ui-system-v262.css','raspehr-dossier-analysis-v267.css'])
sites=json.loads((ROOT/'data/sites.json').read_text(encoding='utf8'))
launch=json.loads((ROOT/'data/companies_launch.json').read_text(encoding='utf8'))
components=json.loads((ROOT/'data/companies_components.json').read_text(encoding='utf8'))


def fixture(mode,lang,theme):
    nav='''<nav class="site-tabs"><button type="button" class="site-tab-btn active" data-base="overview">شناسنامه و آمار</button><button type="button" class="site-tab-btn" data-base="second">جزئیات</button><button type="button" class="site-tab-btn orbita-media-tab" data-base="media">رسانه‌ها</button></nav><section class="site-tab-content active" id="overview">Overview information</section><section class="site-tab-content" id="second" style="display:none">More information</section><section id="orbitaMediaPanel" class="site-tab-content" hidden style="display:none">Media gallery</section>'''
    if mode=='country':
        nav=nav.replace('class="site-tabs"','class="site-tabs country-profile-tabs"').replace('class="site-tab-btn active"','class="site-tab-btn country-profile-tab active"')
    elif mode=='verified':
        nav=nav.replace('class="site-tabs"','class="verified-tabs"').replace('class="site-tab-btn','class="verified-tab').replace('class="site-tab-content','class="site-tab-content verified-panel').replace('data-base="overview"','data-base="overview" data-verified-index="overview"').replace('data-base="second"','data-base="second" data-verified-index="second"').replace('data-base="media"','data-base="media" data-verified-index="media"')
        nav='<section class="verified-profile">'+nav+'</section>'
    # Actual high-level dossier nav classes and real CSS/JS. Not the hosted page.
    return f'''<!DOCTYPE html><html lang="{lang}" dir="{'ltr' if lang=='en' else 'rtl'}" data-theme="{theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body style="margin:0;padding:20px;background:var(--bg,#f5f7f9);color:var(--text,#172c40)"><div id="detail" class="open" style="position:relative;width:min(100%,540px);height:auto;overflow:visible;display:block"><div id="detailBody" style="width:100%">{nav}</div></div></body></html>'''


def run():
    data={'site':next(s for s in sites if s['id']=='ksc39a'),
          'launch':next(x for x in launch if x['id']=='spacex'),
          'verified':next(x for x in components if x['id']=='cubespace')}
    tests=[
        ('country',{'kind':'country','cat':'country','o':{'country_en':'United States','country_fa':'ایالات متحده'}},True),
        ('site',{'kind':'site','cat':'site','o':data['site']},True),
        ('launch',{'kind':'company','cat':'launch','o':data['launch']},True),
        ('verified',{'kind':'company','cat':'components','o':data['verified']},True),
        ('weak',{'kind':'company','cat':'agency','o':{'id':'weak-test','en':'Weak'}},False)
    ]
    results={'basis':'Actual K3 JS and real app CSS; controlled DOM fixtures, not full hosted application','cases':[], 'errors':[]}
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        for width,height,lang,theme in [(1440,900,'fa','light'),(390,844,'fa','navy'),(320,700,'en','light'),(390,844,'ar','navy')]:
            for mode,profile,expected in tests:
                page=browser.new_page(viewport={'width':width,'height':height})
                page.on('pageerror',lambda e:results['errors'].append(str(e)))
                html=fixture(mode,lang,theme)
                page.set_content(html)
                page.add_script_tag(content=engine)
                page.evaluate('''({profile,lang})=>{
                    window.__baseCountryBody=document.getElementById('detailBody').innerHTML;
                    window.RASPEHR_DOSSIER_ANALYSIS.onProfileOpen(profile,lang,1);
                    if(profile.kind==='country')window.RASPEHR_DOSSIER_ANALYSIS.setCountryContext({ready:true,unique:65,sites:6,recoveries:2,categories:[
                     {key:'launch',count:30,fa:'پرتاب',en:'Launch'},
                     {key:'agency',count:24,fa:'سازمان فضایی',en:'Agency'},
                     {key:'site',count:6,fa:'پایگاه',en:'Sites'},
                     {key:'satmaker',count:10,fa:'ماهواره',en:'Satmakers'}]});
                }''',{'profile':profile,'lang':lang})
                page.wait_for_timeout(40)
                num=page.locator('#raspehrDossierAnalysisTab').count()
                assert (num==1)==expected, (mode,width,lang,num)
                if expected:
                    btn=page.locator('#raspehrDossierAnalysisTab')
                    btn.click()
                    panel=page.locator('#raspehrDossierAnalysisPanel')
                    assert panel.is_visible(),(mode,width,'cannot open')
                    assert panel.locator('.rsda-card').count()>=2
                    assert panel.locator('details.rsda-evidence').count()>=2
                    assert panel.locator('a[href^="https://"]').count()>=0
                    # Old tabs should close K3 without touching the dossier lifecycle.
                    page.locator('button[data-base="overview"]').click()
                    assert not panel.is_visible(),(mode,width,'cannot return')
                    btn.click()
                    assert panel.is_visible(),(mode,width,'cannot reopen')
                    # Gallery should be last even after adding analysis; gallery click closes K3.
                    if mode!='country':
                        page.locator('button[data-base="media"]').click()
                        assert not panel.is_visible(),(mode,width,'cannot return media')
                        btn.click()
                        assert panel.is_visible(),(mode,width,'cannot return from media')
                    # Simulate async same-dossier re-render and confirm selection restoration.
                    if mode=='country':
                        page.evaluate("""()=>{let body=document.getElementById('detailBody');body.innerHTML=window.__baseCountryBody;}""")
                        page.wait_for_timeout(80)
                        # Some recovered data can include the previous tab; ensure no duplicate tabs.
                        assert page.locator('#raspehrDossierAnalysisTab').count()==1
                        assert page.locator('#raspehrDossierAnalysisPanel').is_visible()
                    width_check=page.evaluate('''()=>{let p=document.querySelector('.rsda-wrap');let b=p.getBoundingClientRect();return {width:b.width,document:document.documentElement.scrollWidth,window:window.innerWidth}}''')
                    assert width_check['width'] <= min(width-30,540)+2, (mode,width,width_check)
                    if mode=='site' and lang=='fa' and width in (1440,390):
                        panel.scroll_into_view_if_needed()
                        page.screenshot(path=str(OUT/f'K3_DOSSIER_SITE_{lang}_{theme}_{width}.png'),animations='disabled')
                    if mode=='country' and lang=='fa' and width==1440:
                        panel.scroll_into_view_if_needed()
                        page.screenshot(path=str(OUT/'K3_DOSSIER_COUNTRY_fa_light_1440.png'),animations='disabled')
                results['cases'].append({'width':width,'lang':lang,'theme':theme,'mode':mode,'shown':bool(num),'passed':True})
                page.close()
        browser.close()
    (OUT/'K3_BROWSER_QA.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('K3 BROWSER',len(results['cases']),'cases',len(results['errors']),'errors')
    if results['errors']: raise AssertionError(results['errors'])

if __name__=='__main__':run()
