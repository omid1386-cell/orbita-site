"""Stage H visual contract tests with actual dialog DOM and real CSS.
Browser restrictions require an inline, local, data-free fixture; this checks
CSS cascade and changes to data-theme, not all production interactions.
"""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from qa_stage_h_browser import build_fixture,IDS

def rgb_tuple(s):
 import re
 nums=[int(k) for k in re.findall(r'\d+',s)[:3]]
 return tuple(nums)

def main():
 assertions=0
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for width,height in [(320,680),(390,844),(1440,900)]:
   page=browser.new_page(viewport={'width':width,'height':height})
   page.set_content(build_fixture(),wait_until='domcontentloaded')
   for id in IDS:
    page.evaluate('''id=>document.getElementById(id).showModal()''',id)
    for theme,expected_dark in [('light',False),('navy',True),('light',False)]:
     page.evaluate('t=>document.documentElement.dataset.theme=t',theme)
     info=page.evaluate('''id=>{const d=document.getElementById(id),s=getComputedStyle(d),r=d.getBoundingClientRect();return {background:s.backgroundColor,foreground:s.color,scheme:s.colorScheme,overflow:d.scrollWidth>d.clientWidth+2,width:r.width}}''',id)
     fg=rgb_tuple(info['foreground']);bg=rgb_tuple(info['background'])
     assert sum(fg)>sum(bg) if expected_dark else sum(fg)<sum(bg),(width,id,theme,info)
     assert (info['scheme']=='dark')==expected_dark,(width,id,theme,info)
     assert not info['overflow'],(width,id,theme,info)
     assert info['width']<=width+1,(width,id,theme,info)
     assertions+=4
    page.evaluate('id=>document.getElementById(id).close()',id)
   page.close()
  browser.close()
 print(json.dumps({'status':'PASS','assertions':assertions,'dialogs':len(IDS),'viewports':3,'theme_transitions_per_dialog':3}))

if __name__=='__main__':main()
