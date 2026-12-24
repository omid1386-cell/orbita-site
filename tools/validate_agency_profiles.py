#!/usr/bin/env python3
"""Validate data/agency_profiles_v1.json against the v1 text rules.
Usage: python3 tools/validate_agency_profiles.py [--repo .]"""
import json, re, sys, os
repo = '.'
if '--repo' in sys.argv:
    repo = sys.argv[sys.argv.index('--repo') + 1]
d = json.load(open(os.path.join(repo, 'data/agency_profiles_v1.json'), encoding='utf-8'))
meta, profs = d['meta'], d['profiles']
URL = re.compile(r'(https?://|www\.|\b[a-z0-9-]+\.(com|org|net|gov|int|edu|ir|ae|cn|jp|in|uk|de|fr)\b)', re.I)
LATIN = re.compile(r'[A-Za-z]{2,}')
errs, warns = [], []

def walk_text(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ('sources', 'links', 'website'):
                continue
            yield from walk_text(v, path + '/' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from walk_text(v, '%s[%d]' % (path, i))
    elif isinstance(o, str):
        yield path, o

for pid, p in profs.items():
    for path, t in walk_text(p):
        if URL.search(t):
            errs.append('%s%s: address inside prose' % (pid, path))
        lang = 'fa' if re.search(r'/fa(\]|$|/)', path + '/') and path.rstrip('/').endswith('fa') else None
        if path.endswith('/fa') or path.endswith('/fa_d') or '/fa/' in path or path.endswith('fa]'):
            bare = re.sub(r'\([^)]*\)', '', t)
            if LATIN.search(bare):
                errs.append('%s%s: Latin text outside parentheses in Persian prose: %s' % (pid, path, LATIN.search(bare).group(0)))
    ids = {s['id'] for s in p.get('sources', [])}
    if not ids:
        errs.append('%s: no sources' % pid)
    for s in p.get('sources', []):
        if s['level'] not in meta['source_levels']:
            errs.append('%s: bad source level %s' % (pid, s['level']))
        if not s['url'].startswith('http'):
            errs.append('%s: source %s has no url' % (pid, s['id']))
    if p.get('entity_type') not in meta['entity_types']:
        errs.append('%s: bad entity_type' % pid)
    for k in ('tier', 'verified_on', 'intro', 'mandate', 'identity'):
        if k not in p:
            errs.append('%s: missing %s' % (pid, k))
    w = len((p.get('intro', {}).get('fa') or '').split())
    if p.get('tier') == 'C' and w > 90:
        warns.append('%s: tier C intro is %d words' % (pid, w))
    if all(s['level'] == 'secondary' for s in p.get('sources', [])):
        errs.append('%s: only secondary sources' % pid)

def parity(o, path, pid):
    if isinstance(o, dict):
        if 'fa' in o and 'ar' not in o and 'en' in o:
            errs.append('%s%s: missing ar' % (pid, path))
        for k in list(o):
            if k.endswith('_fa') and k[:-3] + '_ar' not in o:
                errs.append('%s%s/%s: missing ar twin' % (pid, path, k))
        if isinstance(o.get('fa'), list) and isinstance(o.get('ar'), list) and len(o['fa']) != len(o['ar']):
            errs.append('%s%s: ar list length differs' % (pid, path))
        for k, v in o.items():
            if k != 'sources':
                parity(v, path + '/' + k, pid)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            parity(v, '%s[%d]' % (path, i), pid)

for pid, p in profs.items():
    parity(p, '', pid)
print('profiles:', len(profs), '| errors:', len(errs), '| warnings:', len(warns))
for e in errs: print('ERR ', e)
for w in warns: print('WARN', w)
sys.exit(1 if errs else 0)
