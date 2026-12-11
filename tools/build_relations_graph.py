#!/usr/bin/env python3
"""Rebuild RASPEHR's relation graph from the reviewed seed plus current mission catalogue.

External evidence-backed edges are preserved. Catalogue-derived edges are rebuilt
from mission_bank_v1.json on every run and are explicitly labelled as catalogue
associations, not independent external verification.
"""
from __future__ import annotations
import argparse, hashlib, json, re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
GRAPH = Path('data/verified_relations.json')
BANK = Path('data/mission_bank_v1.json')
SITES = Path('data/sites.json')
INDEX = Path('data/verified_relations_index.json')

# Only exact, bounded organization tokens already present in the reviewed graph.
# No fuzzy company-name matching is used.
OPERATOR_ALIASES = {
    'NASA': 'nasa', 'ESA': 'esa', 'JAXA': 'jaxa', 'ISRO': 'isro',
    'Roscosmos': 'roscosmos', 'KARI': 'kari', 'MBRSC': 'mbrsc',
    'CSA': 'csa-canada', 'SpaceX': 'spacex', 'SANSA': 'sansa',
    'EUMETSAT': 'eumetsat',
}


def read_json(root: Path, rel: Path) -> Any:
    return json.loads((root / rel).read_text(encoding='utf-8'))


def clean(value: Any) -> str:
    return str(value if value is not None else '').strip()


def token_present(text: str, token: str) -> bool:
    return bool(re.search(r'(?<![A-Za-z0-9])' + re.escape(token) + r'(?![A-Za-z0-9])', text, re.I))


def stable_edge_id(prefix: str, *parts: str) -> str:
    key = '|'.join(parts).encode('utf-8')
    return prefix + hashlib.sha256(key).hexdigest()[:18]


def generated_node(node_id: str, kind: str, **fields: Any) -> dict:
    return {'id': node_id, 'kind': kind, 'generated_from_catalogue': True, **fields}


def build(root: Path) -> dict:
    graph = read_json(root, GRAPH)
    bank = read_json(root, BANK)
    sites = read_json(root, SITES)
    if not isinstance(graph, dict) or graph.get('schema_version') not in (1, 2):
        raise ValueError('Unsupported relation graph seed schema')
    if not isinstance(graph.get('nodes'), list) or not isinstance(graph.get('edges'), list):
        raise ValueError('Malformed relation graph seed')
    if not isinstance(bank, dict) or not isinstance(bank.get('records'), list):
        raise ValueError('Malformed mission bank')
    if not isinstance(sites, list):
        raise ValueError('Malformed launch-site data')

    # Idempotency: remove only edges/nodes created by this builder.
    graph['edges'] = [e for e in graph['edges'] if e.get('source_kind') != 'catalogue_record']
    graph['nodes'] = [n for n in graph['nodes'] if not n.get('generated_from_catalogue')]
    for edge in graph['edges']:
        edge.setdefault('source_kind', 'external_source')

    node_by_id: dict[str, dict] = {}
    for node in graph['nodes']:
        node_id = clean(node.get('id'))
        if not node_id or node_id in node_by_id:
            raise ValueError(f'Duplicate or empty graph node id: {node_id!r}')
        node_by_id[node_id] = node

    site_by_id = {clean(s.get('id')): s for s in sites if isinstance(s, dict) and clean(s.get('id'))}
    mission_rows = [r for r in bank['records'] if isinstance(r, dict) and r.get('kind') == 'mission']
    if len(mission_rows) < 80:
        raise ValueError('Mission catalogue unexpectedly incomplete')

    # Create/upgrade mission nodes. Existing reviewed mission nodes (e.g. BepiColombo)
    # keep their evidence-backed edges and receive a stable catalogue cross-reference.
    for row in mission_rows:
        mission_id = clean(row.get('id'))
        if not mission_id.startswith('mission:'):
            raise ValueError(f'Unexpected mission stable ID: {mission_id}')
        name = row.get('name') or {}
        node = node_by_id.get(mission_id)
        if node is None:
            node = generated_node(mission_id, 'mission', fa=clean(name.get('fa')),
                                  en=clean(name.get('en')), ar=clean(name.get('ar')))
            graph['nodes'].append(node)
            node_by_id[mission_id] = node
        elif node.get('kind') != 'mission':
            raise ValueError(f'Mission ID collides with another graph node: {mission_id}')
        node['catalogue_id'] = mission_id
        node['catalogue_record'] = True
        node['catalogue_date'] = clean(row.get('date'))
        node['catalogue_precision'] = clean(row.get('precision'))
        node['catalogue_status'] = clean(row.get('status'))
        node['catalogue_operator'] = clean((row.get('operator') or {}).get('en') or (row.get('operator') or {}).get('fa'))
        node['catalogue_rocket'] = clean(row.get('rocket'))
        node['catalogue_site_id'] = clean(row.get('site_id'))
        # Keep the reviewed seed's original names; fill only missing translations.
        for lang in ('fa', 'en', 'ar'):
            if not clean(node.get(lang)) and clean(name.get(lang)):
                node[lang] = clean(name.get(lang))

    # Create only the 18 actual site records referenced by a single-site mission entry.
    referenced_site_ids = sorted({clean(r.get('site_id')) for r in mission_rows
                                  if clean(r.get('site_id')) and clean(r.get('site_id')) in site_by_id})
    for site_id in referenced_site_ids:
        site = site_by_id[site_id]
        node_id = 'site:' + site_id
        if node_id in node_by_id:
            if node_by_id[node_id].get('kind') != 'launch_site':
                raise ValueError(f'Site ID collides with another graph node: {node_id}')
            continue
        node = generated_node(
            node_id, 'launch_site', category='site', site_id=site_id,
            fa=clean(site.get('fa') or site.get('en')),
            en=clean(site.get('en') or site.get('fa')),
            ar=clean(site.get('ar')),
            country=clean(site.get('country_fa') or site.get('country')),
            lat=site.get('lat'), lon=site.get('lon'),
            coordinate_precision=clean(site.get('coordinates_precision')),
        )
        graph['nodes'].append(node)
        node_by_id[node_id] = node

    generated_edges = []
    operator_edge_count = 0
    site_edge_count = 0
    for row in mission_rows:
        mission_id = clean(row.get('id'))
        op = row.get('operator') or {}
        op_en = clean(op.get('en'))
        op_fa = clean(op.get('fa'))
        for alias, entity_id in OPERATOR_ALIASES.items():
            if entity_id not in node_by_id or not token_present(op_en, alias):
                continue
            org = node_by_id[entity_id]
            generated_edges.append({
                'id': stable_edge_id('cat-op-', mission_id, entity_id),
                'from_id': mission_id, 'to_id': entity_id,
                'relation_type': 'operator_listed_in_record',
                'fa': f'در شناسنامهٔ این مأموریت، «{op_fa or op_en}» در فیلد اپراتور درج شده است.',
                'en': f'{op_en} is listed in the operator field of this mission record.',
                'ar': f'يُدرج {op_en} في حقل المشغّل ضمن سجل هذه المهمة.',
                'source_kind': 'catalogue_record',
                'source_ref': f'{BANK.as_posix()}#{mission_id}',
                'source_mission_id': mission_id,
                'source_authority': 'raspehr_curated_mission_record',
                'scope': 'catalogue_operator_field_not_independent_external_verification',
            })
            operator_edge_count += 1

        site_id = clean(row.get('site_id'))
        if site_id and site_id in site_by_id:
            site = site_by_id[site_id]
            site_node_id = 'site:' + site_id
            site_fa = clean(site.get('fa') or site.get('en'))
            site_en = clean(site.get('en') or site.get('fa'))
            generated_edges.append({
                'id': stable_edge_id('cat-site-', mission_id, site_node_id),
                'from_id': mission_id, 'to_id': site_node_id,
                'relation_type': 'site_listed_in_record',
                'fa': f'پایگاه «{site_fa}» در فیلد پایگاه این مأموریت ثبت شده است؛ این پیوند به‌تنهایی وقوع پرتاب از این محل یا سکوی دقیق را اثبات نمی‌کند.',
                'en': f'{site_en} is listed as the site in this mission record; this link alone does not prove that a launch occurred there or identify an exact pad.',
                'ar': f'يُذكر موقع {site_en} في سجل المهمة؛ ولا يثبت هذا الرابط وحده وقوع الإطلاق منه أو تحديد منصة بعينها.',
                'source_kind': 'catalogue_record',
                'source_ref': f'{BANK.as_posix()}#{mission_id}',
                'source_mission_id': mission_id,
                'source_authority': 'raspehr_curated_mission_record',
                'scope': 'catalogue_site_field_not_pad_level_verification',
            })
            site_edge_count += 1

    graph['edges'].extend(generated_edges)
    graph['schema_version'] = 2
    graph['graph_scope'] = 'documented_pilot_links_plus_catalogue_recorded_associations_not_worldwide_graph'
    graph['coverage_notice'] = {
        'fa': 'این شبکه گزیده است، نه نقشهٔ کامل روابط صنعت فضایی جهان. پیوندهای دارای منبع رسمی از پیوندهای استخراج‌شده از فیلدهای بانک مأموریت‌های رسپهر جدا شده‌اند؛ پیوندهای بانک به‌تنهایی تأیید مستقل بیرونی یا همکاری/مالکیت را ثابت نمی‌کنند.',
        'en': 'This is a selected network, not a complete global map of the space industry. Official-source links are distinguished from links derived from Raspehr mission-catalogue fields; catalogue links alone do not independently prove external facts, collaboration or ownership.',
        'ar': 'هذه شبكة مختارة وليست خريطة كاملة للعلاقات في صناعة الفضاء العالمية. تُفصل الروابط ذات المصادر الرسمية عن الروابط المستمدة من حقول فهرس رسپهر؛ ولا تثبت روابط الفهرس وحدها حقائق خارجية أو تعاوناً أو ملكية بشكل مستقل.'
    }
    graph['provenance_policy'] = 'External-source edges require HTTPS source_url and retain authority/date/scope. Catalogue-record edges require source_ref and source_mission_id, and must be visibly distinguished from independent external evidence.'
    graph['build_stats'] = {
        'nodes': len(graph['nodes']), 'edges': len(graph['edges']),
        'external_edges': sum(e.get('source_kind') != 'catalogue_record' for e in graph['edges']),
        'catalogue_edges': len(generated_edges),
        'catalogue_missions': len(mission_rows),
        'linked_launch_sites': len(referenced_site_ids),
        'operator_edges': operator_edge_count,
        'mission_site_edges': site_edge_count,
    }
    validate(graph)
    return graph


def build_index(graph: dict) -> dict:
    node_ids = sorted(n['id'] for n in graph.get('nodes', [])
                       if n.get('kind') == 'map_entity' or n.get('kind') == 'launch_site')
    return {
        'schema_version': 1,
        'graph_schema_version': graph.get('schema_version'),
        'node_ids': node_ids,
        'counts': {
            'profile_nodes': len(node_ids),
            'map_entities': sum(1 for n in graph.get('nodes', []) if n.get('kind') == 'map_entity'),
            'launch_sites': sum(1 for n in graph.get('nodes', []) if n.get('kind') == 'launch_site'),
        },
    }


def validate(graph: dict) -> None:
    nodes = graph.get('nodes') or []
    edges = graph.get('edges') or []
    ids = {}
    for node in nodes:
        node_id = clean(node.get('id'))
        if not node_id or node_id in ids:
            raise ValueError(f'Duplicate/empty node ID: {node_id!r}')
        ids[node_id] = node
    edge_ids = set()
    for edge in edges:
        edge_id = clean(edge.get('id'))
        if not edge_id or edge_id in edge_ids:
            raise ValueError(f'Duplicate/empty edge ID: {edge_id!r}')
        edge_ids.add(edge_id)
        if edge.get('from_id') not in ids or edge.get('to_id') not in ids:
            raise ValueError(f'Edge endpoint missing: {edge_id}')
        if edge.get('source_kind') == 'catalogue_record':
            if not clean(edge.get('source_ref')) or not clean(edge.get('source_mission_id')):
                raise ValueError(f'Catalogue edge missing source reference: {edge_id}')
        elif not clean(edge.get('source_url')).startswith('https://'):
            raise ValueError(f'External edge missing HTTPS source: {edge_id}')


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', type=Path, default=ROOT)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    graph = build(args.root)
    payload = json.dumps(graph, ensure_ascii=False, indent=2) + '\n'
    if args.apply:
        (args.root / GRAPH).write_text(payload, encoding='utf-8')
        (args.root / INDEX).write_text(json.dumps(build_index(graph), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(graph.get('build_stats', {}), ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
