#!/usr/bin/env python3
"""Compact, source-backed facts from the agency / launch / maker profiles for the comparison analysis.
Output: data/comparison_profile_facts_v1.json keyed by company id. Run after profile changes."""
import json, pathlib, datetime
R = pathlib.Path(__file__).resolve().parents[1] / 'data'
def P(f): return json.load(open(R / f, encoding='utf8')).get('profiles', {})
out = {}
def put(i, d): out.setdefault(i, {}).update({k: v for k, v in d.items() if v not in (None, '', [], {})})
def yr(x):
    try: x = int(str(x)[:4]); return x if 1850 < x < 2200 else None
    except Exception: return None
for i, x in P('agency_profiles_v1.json').items():
    idn = x.get('identity') or {}; cap = x.get('capabilities') or {}; b = idn.get('budget') or None
    put(i, {'src': 'agency', 'tier': x.get('tier'), 'founded': yr(idn.get('founded')), 'status': x.get('status'), 'etype': x.get('entity_type'),
            'cap': [k for k in ('independent_launch', 'satellite_operation', 'crewed') if cap.get(k)], 'verified': x.get('verified_on'),
            'budget': {k: b.get(k) for k in ('value', 'amount', 'currency', 'year', 'usd', 'usd_m', 'value_usd_m') if isinstance(b, dict) and b.get(k) is not None} or None,
            'nsrc': len(x.get('sources') or []), 'ntl': len(x.get('timeline') or [])})
for i, x in P('launch_profiles_v1.json').items():
    idn = x.get('identity') or {}; s = x.get('stats') or {}; v = x.get('vehicles') or []
    put(i, {'src': 'launch', 'tier': x.get('tier'), 'founded': yr(idn.get('founded')), 'status': x.get('operator_status'), 'etype': x.get('entity_type'),
            'launches': s.get('total_attempts'), 'succ': s.get('successes'), 'fail': s.get('failures'), 'rate': s.get('success_rate'), 'stats_asof': s.get('as_of'), 'stats_status': s.get('status'),
            'veh_op': len([y for y in v if y.get('status') == 'operational']), 'veh_dev': len([y for y in v if y.get('status') in ('development', 'in_development', 'planned')]),
            'reuse': any('reusable' in json.dumps(y.get('class') or {}).lower() for y in v), 'nsites': len(x.get('sites') or []),
            'verified': x.get('verified_on'), 'nsrc': len(x.get('sources') or [])})
for i, x in P('maker_profiles_v1.json').items():
    idn = x.get('identity') or {}; e = idn.get('employees') or {}; g = x.get('group') or {}; pr = x.get('products') or []
    put(i, {'src': 'maker', 'tier': x.get('tier'), 'founded': yr(idn.get('founded')), 'status': x.get('operator_status'), 'role': x.get('role'), 'kind': x.get('maker_kind'),
            'emp': e.get('value'), 'emp_approx': bool(e.get('approx')), 'emp_asof': e.get('as_of'), 'parent': (g.get('parent') or {}).get('id'),
            'nsubs': len([s for s in (g.get('subs') or []) if s and s.get('id')]), 'chain': x.get('chain') or [],
            'prod': len(pr), 'prod_op': len([p for p in pr if p.get('status') == 'operational']), 'proj': len(x.get('projects') or []),
            'verified': x.get('verified_on'), 'nsrc': len(x.get('sources') or [])})
json.dump({'schema': 'keyban-comparison-profile-facts-v1', 'generated_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'count': len(out), 'by_id': out},
          open(R / 'comparison_profile_facts_v1.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), (R / 'comparison_profile_facts_v1.json').stat().st_size)
