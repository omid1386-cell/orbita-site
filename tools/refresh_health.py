#!/usr/bin/env python3
"""Inspect LOCAL published feed freshness; never rewrites source data.

Use as an always() workflow diagnostic and as a strict post-fetch release gate.
The timestamp means last *validated snapshot write*, not the date of the last
physical launch or landing and not a claim of complete landing coverage.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = {'launches': ('upcoming_global.json', 'launches'),
         'landings': ('upcoming_global_landings.json', 'landings')}


def parse_utc(value):
    if not isinstance(value, str) or not value.endswith('Z'):
        raise ValueError('timestamp must be a UTC ISO-8601 string ending with Z')
    return dt.datetime.fromisoformat(value.replace('Z', '+00:00'))


def audit(kind, *, root=ROOT, now=None, max_age_hours=24):
    filename, arrkey = FILES[kind]
    path = Path(root) / 'data' / filename
    now = now or dt.datetime.now(dt.timezone.utc)
    try:
        payload = json.loads(path.read_text(encoding='utf-8'))
        rows = payload.get(arrkey)
        timestamp = parse_utc(payload.get('updated_utc'))
        age_hours = (now - timestamp).total_seconds() / 3600
        if payload.get('schema_version') != 1 or not isinstance(rows, list) or payload.get('count') != len(rows):
            raise ValueError('schema version, rows or count mismatch')
        if kind == 'landings' and payload.get('coverage_status') != 'partial_source_coverage':
            raise ValueError('landings cannot claim exhaustive global coverage')
        if kind == 'launches' and payload.get('coverage_status') != 'complete_from_source_at_fetch_time':
            raise ValueError('launches have no complete validated source snapshot')
        if age_hours < -0.1:
            raise ValueError('snapshot timestamp is in the future')
        age = round(age_hours, 2)
        if age_hours > max_age_hours:
            return {'kind': kind, 'status': 'stale', 'count': len(rows), 'updated_utc': payload['updated_utc'],
                    'age_hours': age, 'note': f'Older than {max_age_hours} hours'}
        return {'kind': kind, 'status': 'fresh', 'count': len(rows), 'updated_utc': payload['updated_utc'],
                'age_hours': age, 'note': f'Within {max_age_hours} hours'}
    except (OSError, ValueError, TypeError, KeyError, json.JSONDecodeError) as exc:
        return {'kind': kind, 'status': 'invalid', 'count': None, 'updated_utc': None,
                'age_hours': None, 'note': str(exc)}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--kind', choices=sorted(FILES), required=True)
    parser.add_argument('--max-age-hours', type=float, default=24)
    parser.add_argument('--strict', action='store_true', help='Fail if the snapshot is stale or invalid')
    args = parser.parse_args(argv)
    result = audit(args.kind, max_age_hours=args.max_age_hours)
    print('RASPEHR_FEED_HEALTH ' + json.dumps(result, ensure_ascii=False))
    if result['status'] != 'fresh':
        print('::warning title=RASPEHR feed health::%s data %s (%s)' % (args.kind, result['status'], result['note']))
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as f:
            f.write('\n### ' + args.kind.capitalize() + ' — last VALIDATED snapshot\n')
            f.write('| Status | Updated UTC | Age (hours) | Records |\n|---|---|---:|---:|\n')
            f.write('| {status} | {updated_utc} | {age_hours} | {count} |\n'.format(**result))
            if args.kind == 'landings':
                f.write('\n> Best-effort, partial LL2 coverage; no verified exact landing times.\n')
    return int(args.strict and result['status'] != 'fresh')


if __name__ == '__main__':
    raise SystemExit(main())
