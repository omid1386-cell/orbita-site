"""Chromium UI validation against actual F scripts/styles with mocked local data.
Does not exercise the live Render site, GPU, or external feed.
"""
from pathlib import Path
import unittest
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
CSS=(ROOT/'assets/css/raspehr-news.css').read_text()
JS=(ROOT/'assets/js/raspehr-news.js').read_text()
PAGE='''<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{background:#071c29;color:#eef4f8;font:14px Tahoma;padding:10px;box-sizing:border-box}.fake-profile{width:min(95%,600px);box-sizing:border-box;margin:auto;border:1px solid #345467;border-radius:12px;padding:15px;background:#10283a}
#detail.open{display:block}button{font:inherit;cursor:pointer}</style></head><body><main>
<div id="detail" class="fake-profile open"><h3>شناسنامه شرکت نمونه</h3><div id="detailBody"><p>شرح شرکت نمونه، نمایش فوری بدون انتظار برای اخبار.</p></div></div>
<button id="testMission" type="button">نمایش خبرهای مأموریت</button><div id="missionBody" style="max-width:590px;margin:24px auto"></div>
</main></body></html>'''
MOCK='''window.fetch=async ()=>({ok:true,json:async()=>({schema_version:1,articles:[
{id:'news:0123456789abcdefabcd',title:'SpaceX test news headline',url:'https://espash.ir/articles/spacex/',published_utc:'2026-12-10T10:00:00Z',source_name:'اسپاش'},
{id:'news:0123456789abcdefabce',title:'Artemis mission headline',url:'https://espash.ir/articles/artemis/',published_utc:'2026-12-11T11:00:00Z',source_name:'اسپاش'}],
links:[{article_id:'news:0123456789abcdefabcd',entity_key:'map_entity:spacex',status:'suggested'},
{article_id:'news:0123456789abcdefabce',entity_key:'mission:artemis1',status:'reviewed'}]})});'''

class BrowserNewsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw=sync_playwright().start()
        cls.browser=cls.pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-gpu'])
    @classmethod
    def tearDownClass(cls):cls.browser.close();cls.pw.stop()
    def seed(self,page):
        page.set_content(PAGE)
        page.add_style_tag(content=CSS)
        page.evaluate(MOCK)
        page.add_script_tag(content=JS)
        page.evaluate("RaspehrNews.mountProfile({kind:'company',o:{id:'spacex'}},1)")
    def test_profiles_and_missions(self):
        for width,height in [(320,568),(390,844),(768,900),(1200,900),(1440,900)]:
            with self.subTest(size=width):
                page=self.browser.new_page(viewport={'width':width,'height':height})
                self.seed(page)
                page.locator('#detailBody .rsnews-card').first.wait_for(timeout=3000)
                self.assertEqual(page.locator('#detailBody .rsnews-card').count(),1)
                self.assertIn('تطبیق',page.locator('#detailBody .rsnews-note').inner_text())
                self.assertEqual(page.locator('#detailBody .rsnews-card a').get_attribute('target'),'_blank')
                page.evaluate("RaspehrNews.mountMission({id:'artemis1'},document.getElementById('missionBody'))")
                page.locator('#missionBody .rsnews-card').first.wait_for(timeout=3000)
                self.assertEqual(page.locator('#missionBody .rsnews-card').count(),1)
                self.assertIn('تأیید',page.locator('#missionBody .rsnews-reviewed').inner_text())
                self.assertTrue(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
                if width==390:page.screenshot(path=str(ROOT/'tests/fixtures/F_QA_390x844.png'),full_page=True)
                page.close()
    def test_unapproved_urls_rejected(self):
        page=self.browser.new_page();self.seed(page)
        self.assertTrue(page.evaluate("(()=>{try{RaspehrNews.validate({schema_version:1,articles:[{id:'news:0123456789abcdefabcd',title:'bad',url:'https://evil.tld/a',published_utc:'2026-12-11T00:00:00Z'}],links:[]});return false}catch(e){return true}})()"))
        page.close()

if __name__=='__main__':unittest.main()
