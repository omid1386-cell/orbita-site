from pathlib import Path
import json, re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
match = re.search(r'(<dialog id="globalLandingDialog"[\s\S]*?</dialog>)', html)
assert match, 'actual landing dialog markup not found'
dialog = match.group(1)
css_files = [
    ROOT / 'assets/css/app.css',
    ROOT / 'assets/css/launch-mission-ui.css',
    ROOT / 'assets/css/upcoming-event-display.css',
    ROOT / 'assets/css/raspehr-event-parity-v21.css',
    ROOT / 'assets/css/raspehr-landing-display-v25.css',
]
styles = '\n'.join('<style>' + p.read_text(encoding='utf-8') + '</style>' for p in css_files)
data = json.loads((ROOT / 'data/upcoming_global_landings.json').read_text(encoding='utf-8'))
countries = json.loads((ROOT / 'data/country_codes.json').read_text(encoding='utf-8'))
filters_js = (ROOT / 'assets/js/upcoming-launch-filters.js').read_text(encoding='utf-8')
display_js = (ROOT / 'assets/js/upcoming-event-display.js').read_text(encoding='utf-8')
landing_js = (ROOT / 'assets/js/upcoming-landing-browser.js').read_text(encoding='utf-8')

mock = '''<script>
window.ORBITA_UPCOMING_LANDINGS_V = '20261128-landing-display-v25';
const __landingSnapshot = ''' + json.dumps(data, ensure_ascii=False) + ''';
const __countrySnapshot = ''' + json.dumps(countries, ensure_ascii=False) + ''';
window.fetch = async function(url) {
  const u = String(url);
  const payload = u.includes('upcoming_global_landings.json') ? __landingSnapshot :
    (u.includes('country_codes.json') ? __countrySnapshot : null);
  if (!payload) return {ok:false,status:404,json:async()=>({})};
  return {ok:true,status:200,json:async()=>payload};
};
</script>'''
scripts = '<script>' + filters_js + '</script><script>' + display_js + '</script><script>' + landing_js + '</script>'

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    results = []
    for width, height, label in [(1280, 558, 'laptop-short'), (1280, 720, 'desktop'), (390, 844, 'mobile'), (340, 720, 'mobile-narrow')]:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
        page_errors = []
        page.on('pageerror', lambda error: page_errors.append(str(error)))
        page.on('console', lambda message: page_errors.append(message.text) if message.type == 'error' else None)
        page.set_content('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' + styles + '</head><body><button id="upcomingLandingsBtn" type="button">فرودهای پیش‌رو</button>' + dialog + mock + scripts + '</body></html>', wait_until='domcontentloaded')
        page.locator('#upcomingLandingsBtn').click()
        page.locator('#globalLandingPeriods button[data-days="120"]').click()
        page.wait_for_function("document.querySelectorAll('#globalLandingResults > .global-launch-card').length > 0", timeout=10000)
        metrics = page.evaluate('''() => {
          const dialog=document.querySelector('#globalLandingDialog');
          const results=document.querySelector('#globalLandingResults');
          const cards=[...results.querySelectorAll(':scope > .global-launch-card')];
          const rect=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {w:Math.round(r.width),h:Math.round(r.height),flexShrink:s.flexShrink,overflow:s.overflow,scrollH:e.scrollHeight,clientH:e.clientHeight}};
          return {dialog:rect(dialog),results:rect(results),count:cards.length,first:rect(cards[0]),second:rect(cards[1]),firstTitle:cards[0].querySelector('.global-launch-card-title strong')?.innerText||'',firstMeta:cards[0].querySelector('.global-launch-card-meta')?.innerText||'',detailSummary:cards[0].querySelector('.global-landing-card-details summary')?.innerText||'',detailClosed:!cards[0].querySelector('.global-landing-card-details').open};
        }''')
        assert metrics['count'] == data['count'], (label, metrics, data['count'])
        assert metrics['first']['h'] >= 100, (label, 'first card compressed', metrics)
        assert metrics['second']['h'] >= 100, (label, 'second card compressed', metrics)
        all_card_metrics = page.locator('#globalLandingResults > .global-launch-card').evaluate_all('''cards => cards.map(card => { const rect=card.getBoundingClientRect();const title=card.querySelector('.global-launch-card-title strong');const desc=card.querySelector('.global-landing-card-details');return {height:rect.height,shrink:getComputedStyle(card).flexShrink,title:(title?.textContent||'').trim(),details:!!desc,detailsClosed:!desc?.open,hasMeta:!!card.querySelector('.global-launch-card-meta')?.textContent.trim()}; })''')
        assert all(c['height'] >= 100 and c['shrink'] == '0' and c['title'] and c['details'] and c['detailsClosed'] and c['hasMeta'] for c in all_card_metrics), (label, 'one or more landing cards incomplete', all_card_metrics)
        assert metrics['first']['flexShrink'] == '0', (label, 'flex shrink not disabled', metrics)
        assert metrics['firstTitle'] and metrics['firstMeta'], (label, 'card metadata missing', metrics)
        assert metrics['detailClosed'], (label, 'details should start collapsed', metrics)
        if label == 'laptop-short': page.screenshot(path=str(ROOT.parent / 'RASPEHR_V25_LANDING_LAPTOP_COLLAPSED_PREVIEW.png'))
        page.locator('#globalLandingResults .global-landing-card-details summary').first.click()
        assert page.locator('#globalLandingResults .global-landing-card-details').first.evaluate('(e)=>e.open'), (label, 'details did not open')
        detail_text = page.locator('#globalLandingResults .global-landing-card-details-body').first.inner_text()
        assert detail_text.strip(), (label, 'expanded details empty')
        assert not page_errors, (label, 'browser errors', page_errors)
        results.append({'viewport':label,'size':f'{width}x{height}','cards':metrics['count'],'first_card_height':metrics['first']['h'],'results_scroll_height':metrics['results']['scrollH'],'results_client_height':metrics['results']['clientH'],'detail_expand':'PASS','browser_errors':len(page_errors)})
        if label == 'laptop-short': page.screenshot(path=str(ROOT.parent / 'RASPEHR_V25_LANDING_LAPTOP_DETAILS_PREVIEW.png'))
        if label == 'mobile': page.screenshot(path=str(ROOT.parent / 'RASPEHR_V25_LANDING_MOBILE_PREVIEW.png'))
        page.close()
    browser.close()
print(json.dumps({'status':'PASS','records':len(data['landings']),'viewports':results},ensure_ascii=False,indent=2))
