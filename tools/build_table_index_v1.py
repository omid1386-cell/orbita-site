#!/usr/bin/env python3
"""Build data/table_index_v1.json: a light (≈100 KB) index for the table view and newsletter.
Run after any change to data/companies.json or data/sites.json."""
import json, pathlib, datetime
R = pathlib.Path(__file__).resolve().parents[1] / 'data'
def L(p):
    j = json.load(open(R / p, encoding='utf8'))
    return j if isinstance(j, list) else j.get('companies', j.get('sites', []))
rows = []
for c in L('companies.json'):
    rows.append({'id': c['id'], 'k': 'company', 'c': c.get('cat') or '', 'n': [c.get('fa') or c.get('en'), c.get('en'), c.get('ar') or c.get('en')],
                 'co': [c.get('country_fa') or c.get('country'), c.get('country'), c.get('country_ar') or c.get('country')],
                 'ci': [c.get('city_fa') or c.get('city'), c.get('city'), c.get('city_ar') or c.get('city')],
                 'f': c.get('founded') if isinstance(c.get('founded'), int) else None, 'w': c.get('site') or ''})
for s in L('sites.json'):
    rows.append({'id': s['id'], 'k': 'site', 'c': 'site', 'n': [s.get('fa') or s.get('en'), s.get('en'), s.get('ar') or s.get('en')],
                 'co': [s.get('country_fa') or s.get('country'), s.get('country'), s.get('country_ar') or s.get('country')],
                 'ci': ['', '', ''], 'f': int(str(s.get('first'))[:4]) if str(s.get('first') or '')[:4].isdigit() else None, 'w': '',
                 'st': s.get('status') or '', 'tl': s.get('stats_total')})
for r in rows:
    for k in ('n', 'co', 'ci'): r[k] = [x or '' for x in r[k]]
out = {'schema': 'keyban-table-index-v1', 'generated_utc': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'), 'count': len(rows), 'rows': rows}
json.dump(out, open(R / 'table_index_v1.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), (R / 'table_index_v1.json').stat().st_size)
