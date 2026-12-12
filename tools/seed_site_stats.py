#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بذرپاشی تدریجی آمار واقعی پایگاه‌ها (جمع کل پرتاب و موفق‌ها) از کتابخانهٔ پرتاب ۲.
هر اجرا حداکثر N پایگاهِ بدون آمار را می‌کارد (پیش‌فرض ۳ = ۶ درخواست).
کاربرد: python3 tools/seed_site_stats.py [--apply] [--max-sites=3]
بدون --apply فقط گزارش می‌دهد."""
import json, sys, os, urllib.request, datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITES = os.path.join(BASE, 'data', 'sites.json')
SMAP = os.path.join(BASE, 'tools', 'site_stats_map.json')
UA = 'OrbitaEducationalApp/1.0 (contact: orbita.app.dev@gmail.com)'

def count(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json'})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)['count']

def main():
    apply_mode = '--apply' in sys.argv
    maxn = 3
    for a in sys.argv:
        if a.startswith('--max-sites='):
            maxn = int(a.split('=')[1])
    sites = json.load(open(SITES, encoding='utf-8'))
    smap = json.load(open(SMAP, encoding='utf-8'))['locations']
    today = datetime.date.today().isoformat()

    pending = [s for s in sites if s['id'] in smap and 'stats_total' not in s]
    print('پایگاه‌های در صف بذرپاشی: %d | این نوبت: %d' % (len(pending), min(maxn, len(pending))))
    done = []
    for s in pending[:maxn]:
        lid = smap[s['id']]
        if isinstance(lid, dict) and lid.get('pads'):
            queries = [('pad=%d' % pad_id) for pad_id in lid['pads']]
        else:
            queries = [('pad=%d' % lid['pad']) if isinstance(lid, dict) else ('location__ids=%d' % lid)]
        try:
            total = 0
            succ = 0
            for qp in queries:
                total += count('https://ll.thespacedevs.com/2.3.0/launches/previous/?%s&limit=1&format=json' % qp)
                succ += count('https://ll.thespacedevs.com/2.3.0/launches/previous/?%s&status__ids=3&limit=1&format=json' % qp)
        except Exception as e:
            print('  ⛔ %s: %s — این نوبت رد شد' % (s['id'], e))
            break
        # Preserve query provenance for future incremental updates. These
        # are reproducible lookup URLs, not independent proof of the count.
        sources = []
        for qp in queries:
            endpoint = 'https://ll.thespacedevs.com/2.3.0/launches/previous/?%s' % qp
            sources.append({
                'total_query_url': endpoint + '&limit=1&format=json',
                'successful_query_url': endpoint + '&status__ids=3&limit=1&format=json'
            })
        s['stats_total'] = total
        s['stats_success'] = succ
        s['stats_fail'] = total - succ
        s['stats_asof'] = today
        s['stats_count_query_sources'] = sources
        s['stats_count_source_note_fa'] = (
            'پیوندهای پرس‌وجوی شمارش ثبت شده‌اند؛ شمارِ ذخیره‌شده '
            'ممکن است با پاسخ کنونی منبع تفاوت داشته باشد.'
        )
        done.append((s['id'], total, succ))
        print('  ✓ %-16s کل=%d موفق=%d' % (s['id'], total, succ))
    if not done:
        print('چیزی برای کاشتن نبود یا خطا رخ داد.')
        return
    if apply_mode:
        open(SITES, 'w', encoding='utf-8').write(json.dumps(sites, ensure_ascii=False, indent=1))
        print('✅ ثبت شد: %d پایگاه.' % len(done))
    else:
        print('حالت گزارش بود؛ برای ثبت: --apply')

if __name__ == '__main__':
    main()
