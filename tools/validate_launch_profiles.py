#!/usr/bin/env python3
"""Validate data/launch_profiles_v1.json (launch-profile-v1).
Usage: python3 tools/validate_launch_profiles.py [--repo .]"""
import json, re, sys, os
from datetime import date
repo = '.'
if '--repo' in sys.argv:
    repo = sys.argv[sys.argv.index('--repo') + 1]
d = json.load(open(os.path.join(repo, 'data/launch_profiles_v1.json'), encoding='utf-8'))
meta, profs = d['meta'], d['profiles']
URL = re.compile(r'(https?://|www\.)', re.I)
LATIN = re.compile(r'[A-Za-z]{2,}')
errs, warns = [], []
SKIP = ('sources', 'website', 'name', 'name_en', 'legal_name', 'ref_id', 'ticker', 'engines', 'org_en', 'org_fa', 'org_ar')

def walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in SKIP: continue
            yield from walk(v, path + '/' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk(v, '%s[%d]' % (path, i))
    elif isinstance(o, str):
        yield path, o

def is_fa(path):
    return path.endswith('/fa') or path.endswith('_fa') or '/fa/' in path

for pid, p in profs.items():
    sids = {s['id'] for s in p.get('sources', [])}
    if not sids: errs.append('%s: no sources' % pid)
    for s in p['sources']:
        if s['level'] not in meta['source_levels']: errs.append('%s: bad level %s' % (pid, s['id']))
        if not str(s.get('url', '')).startswith('http'): errs.append('%s: source %s no url' % (pid, s['id']))
        if not s.get('accessed'): errs.append('%s: source %s no accessed' % (pid, s['id']))
    if all(s['level'] == 'secondary' for s in p['sources']): errs.append('%s: only secondary sources' % pid)
    if p['entity_type'] not in meta['entity_types']: errs.append('%s: bad entity_type' % pid)
    if p['operator_status'] not in meta['operator_status']: errs.append('%s: bad operator_status' % pid)
    for path, t in walk(p):
        if URL.search(t): errs.append('%s%s: address inside prose' % (pid, path))
        if is_fa(path):
            bare = re.sub(r'\([^)]*\)', '', t)
            m = LATIN.search(bare)
            if m: errs.append('%s%s: Latin in Persian prose: %s' % (pid, path, m.group(0)))
    # freshness
    for sec, dt in p.get('section_dates', {}).items():
        age = (date.today() - date.fromisoformat(dt)).days
        if age > meta['stale_after_days']: warns.append('%s: section %s is %d days old' % (pid, sec, age))
    def chk(ids, where):
        for i in ids or []:
            if i not in sids: errs.append('%s: %s cites unknown source %s' % (pid, where, i))
    for v in p['vehicles']:
        vid = v['id']
        if v['status'] not in meta['vehicle_status']: errs.append('%s/%s: bad status' % (pid, vid))
        if v['spec_status'] not in meta['spec_status']: errs.append('%s/%s: bad spec_status' % (pid, vid))
        chk(v.get('spec_src'), vid + ' spec_src')
        if v['spec_status'] == 'official' and not any(next(s for s in p['sources'] if s['id'] == i)['level'] in ('official', 'institutional') for i in v['spec_src']):
            errs.append('%s/%s: official specs need an official source' % (pid, vid))
        sp = v['specs']
        for k in ('height_m', 'diameter_m', 'liftoff_mass_kg'):
            if sp.get(k) is not None and not (isinstance(sp[k], (int, float)) and sp[k] > 0): errs.append('%s/%s: %s must be >0 or null' % (pid, vid, k))
        for pl in sp.get('payload', []):
            if pl['kg'] is not None and pl['kg'] <= 0: errs.append('%s/%s: payload 0' % (pid, vid))
            if pl['kg'] is not None and not pl.get('ref'): errs.append('%s/%s: payload without reference orbit' % (pid, vid))
        fl = v.get('flights')
        if fl:
            if not fl.get('as_of') or not fl.get('scope') or not fl.get('src'): errs.append('%s/%s: flights need as_of, scope, src' % (pid, vid))
            chk(fl.get('src'), vid + ' flights')
            if fl.get('total') is not None and fl.get('failure') is not None and fl['failure'] > fl['total']: errs.append('%s/%s: failures > total' % (pid, vid))
    vids = {v['id'] for v in p['vehicles']}
    st = p['stats']
    if not st.get('as_of') or not st.get('scope'): errs.append('%s: stats need as_of and scope' % pid)
    sr = st.get('success_rate')
    if sr is not None and not (sr.get('basis') and sr.get('value') is not None): errs.append('%s: success_rate needs value and basis' % pid)
    for y in st.get('by_year', []):
        chk([y.get('src')], 'by_year')
    for a in p.get('anomalies', []):
        chk(a.get('src'), 'anomaly'); 
        if a.get('vehicle') and a['vehicle'] not in vids: errs.append('%s: anomaly unknown vehicle %s' % (pid, a['vehicle']))
    for e in p['timeline']:
        if e['track'] not in ('org', 'tech'): errs.append('%s: bad track' % pid)
        if e['category'] not in meta['timeline_categories']: errs.append('%s: bad category %s' % (pid, e['category']))
        if not e.get('src'): errs.append('%s: timeline event %s without source' % (pid, e.get('year')))
        chk(e.get('src'), 'timeline')
        if e.get('vehicle') and e['vehicle'] not in vids: errs.append('%s: timeline unknown vehicle %s' % (pid, e['vehicle']))
        for l in ('fa', 'en', 'ar'):
            if not e.get(l): errs.append('%s: timeline %s missing %s' % (pid, e.get('year'), l))
    for n in p['network']:
        if n['role'] not in meta['relation_roles']: errs.append('%s: bad role %s' % (pid, n['role']))
        chk(n.get('src'), 'network')
        if not n.get('src'): errs.append('%s: relation %s without source' % (pid, n['org_en']))
    for s in p.get('sites', []): pass
    sv = p['services']
    if sv.get('finance'): chk(sv['finance'].get('src'), 'finance')
    for l in ('fa', 'en', 'ar'):
        if not p['intro'].get(l): errs.append('%s: intro missing %s' % (pid, l))
    for q in p.get('faq', []):
        for k in ('q_fa', 'a_fa', 'q_en', 'a_en', 'q_ar', 'a_ar'):
            if not q.get(k): errs.append('%s: faq missing %s' % (pid, k))
    def parity(o, path):
        if isinstance(o, dict):
            if set(o) >= {'fa', 'en'} and 'ar' not in o: errs.append('%s%s: missing ar' % (pid, path))
            for k, v in o.items(): parity(v, path + '/' + k)
        elif isinstance(o, list):
            for i, v in enumerate(o): parity(v, '%s[%d]' % (path, i))
    parity(p, '')
for w in warns: print('WARN', w)
for e in errs: print('ERR ', e)
print('profiles: %d, errors: %d, warnings: %d' % (len(profs), len(errs), len(warns)))
sys.exit(1 if errs else 0)
