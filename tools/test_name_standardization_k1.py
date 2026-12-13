#!/usr/bin/env python3
"""Regression checks for RASPEHR K1 naming and acronym policy."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
POLICY = json.loads((DATA / 'naming_policy_v1.json').read_text(encoding='utf-8'))


def walk(obj):
    if isinstance(obj, dict):
        yield obj
        for value in obj.values():
            yield from walk(value)
    elif isinstance(obj, list):
        for value in obj:
            yield from walk(value)


def records_by_id():
    result = {}
    for path in DATA.rglob('*.json'):
        if path.name == 'naming_policy_v1.json':
            continue
        try:
            payload = json.loads(path.read_text(encoding='utf-8'))
        except Exception:
            continue
        for item in walk(payload):
            rid = item.get('id')
            if rid:
                result.setdefault(rid, []).append(item)
    return result


def main():
    records = records_by_id()
    expected = {**POLICY['entity_overrides'], **POLICY['site_overrides']}
    failures = []
    for rid, expected_fa in expected.items():
        rows = records.get(rid, [])
        if not rows:
            failures.append(f'missing record id: {rid}')
            continue
        for row in rows:
            if 'fa' in row and row.get('fa') != expected_fa:
                failures.append(f'{rid}: fa mismatch: {row.get("fa")!r}')
            if isinstance(row.get('name'), dict) and 'fa' in row['name'] and row['name'].get('fa') != expected_fa:
                failures.append(f'{rid}: nested name.fa mismatch: {row["name"].get("fa")!r}')

    # Explicit user examples and high-value identity checks.
    companies = json.loads((DATA / 'companies.json').read_text(encoding='utf-8'))
    by_id = {row['id']: row for row in companies}
    if by_id.get('rwanda-space-agency', {}).get('fa') != 'سازمان فضایی رواندا (RSA)':
        failures.append('RSA must remain Latin in Rwanda Space Agency display name')
    if by_id.get('nasa', {}).get('fa') != 'NASA':
        failures.append('NASA acronym must remain Latin')
    if by_id.get('isro', {}).get('fa') != 'سازمان تحقیقات فضایی هند (ISRO)':
        failures.append('ISRO acronym must remain Latin')

    extended = json.loads((DATA / 'media' / 'raspehr-unified-extended-v3.json').read_text(encoding='utf-8'))
    profile_rows = {x.get('profile_key'): x for x in extended.get('items', []) if x.get('profile_key')}
    for profile_key, expected_fa in POLICY.get('profile_overrides', {}).items():
        row = profile_rows.get(profile_key)
        if not row or row.get('name_fa') != expected_fa:
            failures.append(f'profile display-name mismatch: {profile_key}')

    if failures:
        print('\n'.join('FAIL: ' + item for item in failures))
        raise SystemExit(1)
    print(f'PASS: {len(expected)} naming overrides; RSA/NASA/ISRO; NSIL profile; all duplicate records consistent.')


if __name__ == '__main__':
    main()
