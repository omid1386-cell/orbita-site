#!/usr/bin/env python3
"""Smoke test real media gallery coexistence with K3 tab, including app-style switches."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).resolve().parents[1]
site=next(x for x in json.loads((R/'data/sites.json').read_text()) if x['id']=='ksc39a')
css='\n'.join((R/'assets/css'/f).read_text(encoding='utf8') for f in ['app.css','media-gallery.css','raspehr-detail-tabs-v260.css','raspehr-dossier-analysis-v267.css'])
html='''<!DOCTYPE html><html lang="fa" dir="rtl" data-theme="light"><head><meta charset="utf-8"><style>'''+css+'''</style></head><body><div id="detail" class="open" style="width:520px;display:block;position:relative"><div id="detailBody"><div class="site-tabs"><button class="site-tab-btn active" onclick="switchSiteTab('overview',this)">شناسنامه و آمار</button><button class="site-tab-btn" onclick="switchSiteTab('launches',this)">تاریخچه</button></div><section id="siteTabOverview" class="site-tab-content active">Overview</section><section id="siteTabLaunches" class="site-tab-content" style="display:none">Launch history</section></div></div></body></html>'''
js_k3=(R/'assets/js/raspehr-dossier-analysis-v267.js').read_text()
js_gallery=(R/'assets/js/media-gallery.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':800,'height':650});errors=[]
 page.on('pageerror', lambda e:errors.append(str(e)))
 page.set_content(html)
 page.evaluate('''()=>{
  window.ORBITA_MEDIA_BANK={
    keyFor:(c,id)=>c==='site'?'launch_site:launch_site:'+id:null,
    load:async()=>({entities:[]}), published:()=>[]
  };
  window.switchSiteTab=(id,btn)=>{
    const body=document.querySelector('#detailBody');
    body.querySelectorAll('.site-tab-btn').forEach(b=>b.classList.toggle('active',b===btn));
    body.querySelectorAll('.site-tab-content').forEach(p=>p.classList.remove('active'));
    const target=document.getElementById(id==='overview'?'siteTabOverview':'siteTabLaunches');
    target.hidden=false;target.style.removeProperty('display');target.classList.add('active');
  }
 }''')
 page.add_script_tag(content=js_k3)
 page.add_script_tag(content=js_gallery)
 page.evaluate('''p=>{window.RASPEHR_DOSSIER_ANALYSIS.onProfileOpen(p,'fa',1);window.ORBITA_MEDIA_GALLERY.onProfileOpen(p,'fa')}''',{'cat':'site','kind':'site','o':site})
 page.wait_for_timeout(100)
 assert page.locator('#orbitaMediaTab').count()==1
 assert page.locator('#raspehrDossierAnalysisTab').count()==1
 assert page.locator('#detailBody .site-tabs > button').all_text_contents()[-1].startswith('رسانه')
 page.locator('#raspehrDossierAnalysisTab').click()
 assert page.locator('#raspehrDossierAnalysisPanel').is_visible()
 page.locator('#orbitaMediaTab').click()
 assert page.locator('#orbitaMediaPanel').is_visible()
 assert not page.locator('#raspehrDossierAnalysisPanel').is_visible()
 page.get_by_role('button',name='شناسنامه و آمار').click()
 assert page.locator('#siteTabOverview').is_visible()
 assert not page.locator('#orbitaMediaPanel').is_visible()
 page.locator('#raspehrDossierAnalysisTab').click()
 assert page.locator('#raspehrDossierAnalysisPanel').is_visible()
 page.get_by_role('button',name='تاریخچه').click()
 assert page.locator('#siteTabLaunches').is_visible()
 assert not page.locator('#raspehrDossierAnalysisPanel').is_visible()
 print('K3 real-media gallery integration: PASS; JS errors:',errors)
 assert not errors
 b.close()
