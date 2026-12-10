#!/usr/bin/env python3
"""Refresh 72-hour upcoming launches using ONE LL2 request per run.

The full 120-day snapshot remains separate. A failed/incomplete HTTP/API
response never overwrites the last successful near-term data file.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path
import sys
import urllib.parse

sys.path.insert(0, str(Path(__file__).resolve().parent))
from refresh_global_launches import _event, fetch, write_atomic, utcnow, API
from upcoming_event_contract import EventContractError

BASE = Path(__file__).resolve().parents[1]
FILE = BASE / 'data' / 'upcoming_live.json'
HOURS = 72
PAGE_SIZE = 100


def collect(now=None, fetcher=None):
    now = (now or utcnow()).astimezone(dt.timezone.utc)
    fetcher = fetcher or fetch
    # Include nominal 00:00 UTC values for day-precision launches today.
    start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    end = now + dt.timedelta(hours=HOURS)
    params = {
        'format': 'json', 'mode': 'detailed', 'limit': str(PAGE_SIZE),
        'ordering': 'net', 'include_suborbital': 'true',
        'net__gte': start.isoformat(timespec='seconds').replace('+00:00', 'Z'),
        'net__lt': end.isoformat(timespec='seconds').replace('+00:00', 'Z'),
    }
    data = fetcher(API + '?' + urllib.parse.urlencode(params))
    if not isinstance(data, dict) or not isinstance(data.get('results'), list):
        raise EventContractError('LL2 did not return a launch results array')
    try:
        count = int(data['count'])
    except (KeyError, TypeError, ValueError) as exc:
        raise EventContractError('LL2 returned invalid count') from exc
    if count < 0 or count > PAGE_SIZE or len(data['results']) != count or data.get('next'):
        raise EventContractError('Incomplete 72-hour launch page; preserving prior snapshot')
    ids = set()
    items = []
    for raw in data['results']:
        item, when = _event(raw)
        if not start <= when < end:
            raise EventContractError('Launch outside near-term window')
        if item['ll2_id'] in ids:
            raise EventContractError('Repeated launch id in near-term data')
        ids.add(item['ll2_id'])
        precision = str(item.get('net_precision') or '').lower()
        if when < now and precision != 'day':
            continue
        pad = raw.get('pad') or {}
        if not isinstance(pad, dict):
            pad = {}
        for coord, name in (('latitude', 'pad_latitude'), ('longitude', 'pad_longitude')):
            value = pad.get(coord)
            try:
                number = float(value) if value is not None else None
            except (ValueError, TypeError):
                number = None
            if number is not None and (not __import__('math').isfinite(number) or
                                       (coord == 'latitude' and abs(number) > 90) or
                                       (coord == 'longitude' and abs(number) > 180)):
                number = None
            item[name] = number
        videos = raw.get('vidURLs') or []
        item['video_url'] = next((v['url'] for v in videos if isinstance(v, dict) and
                                  isinstance(v.get('url'), str) and v['url'].startswith('https://')), None)
        items.append(item)
    items.sort(key=lambda entry: (entry['net'], entry['ll2_id']))
    stamp = now.isoformat(timespec='seconds').replace('+00:00', 'Z')
    return {
        'schema_version': 1,
        'source': 'Launch Library 2 (The Space Devs), v2.3.0',
        'scope': 'near_term_launch_updates',
        'coverage_status': 'complete_from_source_at_fetch_time',
        'updated_utc': stamp,
        'window_start_utc': stamp,
        'window_end_utc_exclusive': end.isoformat(timespec='seconds').replace('+00:00', 'Z'),
        'horizon_hours': HOURS,
        'count': len(items), 'launches': items,
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args(argv)
    try:
        result = collect()
    except Exception as exc:
        print('ERROR: previous verified snapshot preserved:', exc)
        return 2
    print('Validated hourly near-term feed:', result['count'], 'launches at', result['updated_utc'])
    if args.apply:
        write_atomic(FILE, result)
        print('Wrote', FILE)
    else:
        print('Dry-run only; add --apply to write')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
