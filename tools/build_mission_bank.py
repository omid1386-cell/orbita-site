#!/usr/bin/env python3
"""Build RASPEHR's curated space-mission catalogue from existing local snapshots.

No API/network calls. Preserve legacy content. Stable IDs intentionally distinguish
mission/program dossiers, historical launch occurrences and LL2 launch schedules.
A missing launch from an upcoming feed is NEVER assumed to have launched.
"""
from __future__ import annotations
import argparse
import datetime as dt
import hashlib
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUT = Path('data/mission_bank_v1.json')

def read_json(path: Path, fallback: Any) -> Any:
    try:
        return json.loads(path.read_text(encoding='utf-8'))
    except FileNotFoundError:
        return fallback


def clean(value: Any) -> str:
    return str(value if value is not None else '').strip()


def date_precision(raw: str, precision: str = '') -> str:
    if re.fullmatch(r'\d{4}', raw):
        return 'year'
    if re.fullmatch(r'\d{4}-\d{2}', raw):
        return 'month'
    if re.fullmatch(r'\d{4}-\d{2}-\d{2}', raw):
        return 'day'
    if re.match(r'^\d{4}-\d{2}-\d{2}T', raw):
        hint = precision.lower()
        if hint in ('year', 'quarter', 'month', 'day'):
            return hint
        if hint in ('hour', 'minute', 'second'):
            return hint
        return 'minute'
    return 'unknown'


def stable_historic_id(site_id: str, row: dict[str, Any]) -> str:
    # Source rows can repeat the same event in a launch center and a specific pad.
    # Use event fields, not its listing site, for the stable event identity.
    canonical = '|'.join(clean(row.get(k)).casefold() for k in ('date', 'rocket', 'payload'))
    digest = hashlib.sha256(canonical.encode('utf-8')).hexdigest()[:14]
    return f'site-launch:{digest}'


def pick_fa(obj: dict, name: str, alternate: str = '') -> str:
    return clean(obj.get(name) or obj.get(alternate))


# Conservative, reviewed mapping from the original mission's launch-site string to
# a REAL existing RASPEHR site ID. Never map slash-separated multi-site labels
# to a single facility. No map pin is invented for unknown locations.
KNOWN_SITE_NAMES = {
    'cape canaveral':'ccsfs', 'guiana space centre':'kourou',
    'starbase':'starbase', 'wenchang':'wenchang', 'jiuquan':'jiuquan',
    'xichang':'xichang', 'vandenberg':'vandenberg',
    'satish dhawan space centre':'sriharikota', 'tanegashima':'tanegashima',
    'shahroud space center':'shahroud', 'imam khomeini spaceport':'imam-khomeini',
    'vostochny cosmodrome':'vostochny', 'vostochny':'vostochny',
    'plesetsk cosmodrome':'plesetsk', 'naro space center':'naro',
    'baikonur cosmodrome':'baikonur', 'bowen orbital spaceport':'bowen',
    'andøya spaceport':'andoya',
}

def mapped_site_id(row: dict, actual_ids: set[str]) -> str:
    site = clean(row.get('site')).casefold().strip()
    pad = clean(row.get('pad')).casefold().strip().replace(' ', '')
    if not site or '/' in site or site in ('tbd', '—', '-', 'unknown'):
        return ''
    if site == 'kennedy space center':
        if '39a' in pad: choice = 'ksc39a'
        elif '39b' in pad: choice = 'ksc39b'
        else: return ''
    else:
        choice = KNOWN_SITE_NAMES.get(site, '')
    return choice if choice in actual_ids else ''

def load_sources(root: Path) -> dict:
    d = root / 'data'
    return {name: read_json(d / (name + '.json'), default)
            for name, default in [('missions', []), ('sites', []),
                                  ('upcoming_global', {}), ('upcoming', {})]}


def build(root: Path) -> dict:
    sources = load_sources(root)
    curated = sources['missions'] if isinstance(sources['missions'], list) else []
    sites = sources['sites'] if isinstance(sources['sites'], list) else []
    global_schedule = sources['upcoming_global'] if isinstance(sources['upcoming_global'], dict) else {}
    local_schedule = sources['upcoming'] if isinstance(sources['upcoming'], dict) else {}
    global_rows = global_schedule.get('launches') or []
    local_rows = local_schedule.get('launches') or []
    if not all(isinstance(a, list) for a in (global_rows, local_rows)):
        raise ValueError('Unexpected schedule schema')
    if not curated or not sites:
        raise ValueError('Missing curated missions or launch-site records; refusing incomplete replacement')
    image_manifest = read_json(root / 'data/mission_image_manifest.json', {})
    image_entries = image_manifest.get('entries', {}) if isinstance(image_manifest, dict) else {}
    actual_site_ids = {clean(site.get('id')) for site in sites if isinstance(site, dict)}
    records = []
    known = set()

    def add(r):
        if r['id'] in known:
            raise ValueError('Duplicate stable mission ID: ' + r['id'])
        known.add(r['id'])
        records.append(r)

    for row in curated:
        ident = clean(row.get('id'))
        if not ident:
            raise ValueError('Curated mission without ID')
        image_info = image_entries.get(ident, {})
        image_url = (image_info.get('path', '') if image_info.get('display') is True else '') if image_info else clean(row.get('img'))
        site_link = mapped_site_id(row, actual_site_ids)
        add({
            'id': 'mission:' + ident, 'kind': 'mission',
            'name': {'fa': clean(row.get('fa')), 'en': clean(row.get('en')), 'ar': clean(row.get('ar'))},
            'summary': {'fa': clean(row.get('fa_d')), 'en': clean(row.get('en_d'))},
            'operator': {'fa': clean(row.get('op_fa')), 'en': clean(row.get('op'))},
            'rocket': clean(row.get('rocket')),
            'mission_type': {'fa': clean(row.get('type_fa')), 'en': clean(row.get('type'))},
            'site': clean(row.get('site')), 'pad': clean(row.get('pad')),
            'location': clean(row.get('loc')), 'site_id': site_link,
            'date': clean(row.get('date')), 'precision': date_precision(clean(row.get('date'))),
            'status': clean(row.get('status')), 'orbit': clean(row.get('orbit')),
            'image': image_url, 'image_needs_review': bool(image_info and not image_info.get('display')), 'cost': clean(row.get('cost')), 'country': '',
            'country_code': '', 'operator_country_code': '',
            'original_ref': ident, 'll2_id': '', 'in_current_feed': False,
            'source': 'data/missions.json'
        })
    historical = 0
    historical_source_rows = 0
    historical_by_id = {}
    for site in sites:
        site_id = clean(site.get('id'))
        for event in site.get('launches') or []:
            if not isinstance(event, dict) or not site_id:
                continue
            ident = stable_historic_id(site_id, event)
            historical_source_rows += 1
            if ident in historical_by_id:
                existing = historical_by_id[ident]
                if site_id not in existing['linked_site_ids']:
                    existing['linked_site_ids'].append(site_id)
                # Prefer specific launch-pad dossier over its parent center.
                if site_id.startswith('pad') and not existing['site_id'].startswith('pad'):
                    existing['site_id'] = site_id
                    existing['site'] = clean(site.get('en'))
                continue
            result = event.get('success')
            status = 'success' if result is True else 'failure' if result is False else 'unknown'
            record = {
                'id': ident, 'kind': 'historical_launch',
                'name': {'fa': clean(event.get('payload')), 'en': clean(event.get('payload_en') or event.get('payload')), 'ar': clean(event.get('payload_ar'))},
                'summary': {'fa': '', 'en': ''}, 'operator': {'fa': clean(site.get('op')), 'en': clean(site.get('op'))},
                'rocket': clean(event.get('rocket')), 'mission_type': {'fa': clean(event.get('mtype_fa') or event.get('mtype')), 'en': clean(event.get('mtype_en') or event.get('mtype'))},
                'site': clean(site.get('en')), 'pad': clean(site.get('pads')),
                'location': clean(site.get('city') or site.get('en')), 'site_id': site_id, 'linked_site_ids': [site_id],
                'date': clean(event.get('date')), 'precision': date_precision(clean(event.get('date'))),
                'launch_time_utc': clean(event.get('time_utc')),
                'analysis': {'fa': re.sub(r'<[^>]*>', '',clean(event.get('analysis_fa') or event.get('analysis'))),
                             'en': re.sub(r'<[^>]*>', '',clean(event.get('analysis_en'))) },
                'status': status, 'orbit': clean(event.get('orbit')), 'image': '',
                'country': clean(site.get('country_fa') or site.get('country')),
                'country_code': '', 'operator_country_code': '',
                'original_ref': ident, 'll2_id': clean(event.get('ll2_id')), 'in_current_feed': False,
                'source': 'data/sites.json', 'source_note': 'Selected launch-history entry, not an exhaustive site log.'
            }
            historical_by_id[ident] = record
            historical += 1
    for record in historical_by_id.values():
        add(record)

    schedules: dict[str, dict] = {}
    for event in global_rows:
        if not isinstance(event, dict):
            continue
        raw_id = clean(event.get('ll2_id'))
        if not raw_id:
            continue
        net = clean(event.get('net'))
        schedules['ll2:' + raw_id] = {
            'id': 'll2:' + raw_id, 'kind': 'scheduled_launch',
            'name': {'fa': '', 'en': clean(event.get('launch_name') or event.get('mission_name')), 'ar': ''},
            'summary': {'fa': '', 'en': ''},
            'operator': {'fa': '', 'en': clean(event.get('operator_name'))},
            'rocket': clean(event.get('rocket_name')),
            'mission_type': {'fa': '', 'en': clean(event.get('mission_type'))},
            'site': clean(event.get('location_name') or event.get('pad_name')),
            'pad': clean(event.get('pad_name')), 'location': clean(event.get('location_name')),
            'site_id': '', 'date': net,
            'precision': date_precision(net, clean(event.get('net_precision'))),
            'status': clean(event.get('status_name') or event.get('status')),
            'orbit': '', 'image': '', 'country': '',
            'country_code': clean(event.get('launch_country_code')),
            'operator_country_code': clean(event.get('operator_country_code')),
            'original_ref': raw_id, 'll2_id': raw_id, 'in_current_feed': True,
            'source': 'data/upcoming_global.json',
            'source_updated_utc': clean(global_schedule.get('updated_utc')),
            'last_seen_utc': clean(global_schedule.get('updated_utc')),
        }
    for event in local_rows:
        if not isinstance(event, dict):
            continue
        raw_id = clean(event.get('ll2_id'))
        if raw_id:
            ident = 'll2:' + raw_id
        else:
            source_key = '|'.join(clean(event.get(k)) for k in ('site', 'rocket_en', 'payload_en', 'net'))
            ident = 'local-schedule:' + hashlib.sha256(source_key.encode('utf-8')).hexdigest()[:16]
        existing = schedules.get(ident)
        if existing:
            existing['name']['fa'] = clean(event.get('payload_fa')) or existing['name']['fa']
            existing['mission_type']['fa'] = clean(event.get('mtype_fa'))
            existing['summary'] = {'fa': clean(event.get('desc_fa')), 'en': clean(event.get('desc_en'))}
            existing['site_id'] = clean(event.get('site'))
            existing['sources'] = ['data/upcoming_global.json', 'data/upcoming.json']
        else:
            net = clean(event.get('net'))
            schedules[ident] = {
                'id': ident, 'kind': 'scheduled_launch',
                'name': {'fa': clean(event.get('payload_fa')), 'en': clean(event.get('payload_en')), 'ar': ''},
                'summary': {'fa': clean(event.get('desc_fa')), 'en': clean(event.get('desc_en'))},
                'operator': {'fa': clean(event.get('customer_fa')), 'en': clean(event.get('customer_en'))},
                'rocket': clean(event.get('rocket_en') or event.get('rocket_fa')),
                'mission_type': {'fa': clean(event.get('mtype_fa')), 'en': clean(event.get('mtype_en'))},
                'site': clean(event.get('site')), 'pad': '', 'location': '',
                'site_id': clean(event.get('site')), 'date': net,
                'precision': date_precision(net, clean(event.get('precision'))),
                'status': clean(event.get('status')), 'orbit': clean(event.get('orbit_en')),
                'image': '', 'country': '', 'country_code': '', 'operator_country_code': '',
                'original_ref': raw_id or ident, 'll2_id': raw_id, 'in_current_feed': True,
                'source': 'data/upcoming.json',
                'source_updated_utc': clean(local_schedule.get('updated')),
                'last_seen_utc': clean(local_schedule.get('updated')),
            }

    # Keep older scheduled IDs that disappear from refreshed future snapshots.
    # Disappearance is NOT proof of launch/cancellation or failure.
    previous = read_json(root / OUT, {})
    kept = 0
    for item in previous.get('records', []) if isinstance(previous, dict) else []:
        if not isinstance(item, dict) or item.get('kind') != 'scheduled_launch':
            continue
        ident = clean(item.get('id'))
        if ident and ident not in schedules:
            preserved = dict(item)
            preserved['in_current_feed'] = False
            preserved['source_note'] = 'No longer in latest schedule snapshots; outcome unverified.'
            schedules[ident] = preserved
            kept += 1

    for item in schedules.values():
        add(item)

    records.sort(key=lambda x: (x['kind'], x.get('date') or '9999', x['id']))
    return {
        'schema_version': 1, 'title': 'RASPEHR mission catalogue',
        'generated_from': {
            'missions': 'data/missions.json', 'historical_launches': 'data/sites.json',
            'global_schedule': 'data/upcoming_global.json', 'site_schedule': 'data/upcoming.json',
        },
        'snapshots': {'global_utc': clean(global_schedule.get('updated_utc')),
                      'site_updated': clean(local_schedule.get('updated'))},
        'coverage_notice': 'Curated programs and selected historical launches; scheduled flights are source snapshots, not verified outcomes or complete mission history.',
        'counts': {'missions': len(curated), 'historical_launches': historical,
                   'historical_source_rows': historical_source_rows,
                   'scheduled_unique': len(schedules), 'scheduled_retained_unlisted': kept,
                   'total': len(records)},
        'records': records,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', type=Path, default=ROOT)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    output = build(args.root)
    txt = json.dumps(output, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n'
    dest = args.root / OUT
    if args.apply:
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists() or dest.read_text(encoding='utf-8') != txt:
            dest.write_text(txt, encoding='utf-8')
        print('Saved', dest, 'counts', output['counts'])
    else:
        print(json.dumps(output['counts'], ensure_ascii=False))

if __name__ == '__main__':
    main()
