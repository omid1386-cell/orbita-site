import json
import shutil
import tempfile
import unittest
from pathlib import Path

from build_relations_graph import build, build_index, validate, GRAPH, BANK, SITES, INDEX

ROOT = Path(__file__).resolve().parents[1]

class RelationGraphTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.graph = build(ROOT)
        cls.nodes = {n['id']: n for n in cls.graph['nodes']}
        cls.edges = cls.graph['edges']

    def test_graph_schema_and_unique_ids(self):
        validate(self.graph)
        self.assertEqual(self.graph['schema_version'], 2)
        self.assertEqual(len(self.nodes), self.graph['build_stats']['nodes'])
        self.assertEqual(len({e['id'] for e in self.edges}), self.graph['build_stats']['edges'])

    def test_external_evidence_is_preserved(self):
        external = [e for e in self.edges if e.get('source_kind') != 'catalogue_record']
        self.assertEqual(len(external), self.graph['build_stats']['external_edges'])
        self.assertGreater(len(external), 0)
        self.assertTrue(all(e['source_url'].startswith('https://') for e in external))

    def test_catalogue_links_are_separately_classified(self):
        derived = [e for e in self.edges if e.get('source_kind') == 'catalogue_record']
        self.assertEqual(len(derived), self.graph['build_stats']['catalogue_edges'])
        self.assertEqual(sum(e['relation_type'] == 'operator_listed_in_record' for e in derived), self.graph['build_stats']['operator_edges'])
        self.assertEqual(sum(e['relation_type'] == 'site_listed_in_record' for e in derived), self.graph['build_stats']['mission_site_edges'])
        self.assertTrue(all(e.get('source_ref') and e.get('source_mission_id') for e in derived))
        self.assertTrue(all('not_independent_external_verification' in e.get('scope','') or
                            'not_pad_level_verification' in e.get('scope','') for e in derived))

    def test_missions_and_sites_are_linked_by_stable_ids(self):
        mission_nodes = [n for n in self.graph['nodes'] if n['kind'] == 'mission' and n.get('catalogue_record')]
        site_nodes = [n for n in self.graph['nodes'] if n['kind'] == 'launch_site']
        bank = json.loads((ROOT/BANK).read_text(encoding='utf-8'))
        expected_missions = sum(1 for r in bank['records'] if r.get('kind') == 'mission')
        self.assertEqual(len(mission_nodes), expected_missions)
        self.assertEqual(len(site_nodes), self.graph['build_stats']['linked_launch_sites'])
        self.assertIn('mission:bepicolombo', self.nodes)
        self.assertEqual(self.nodes['mission:bepicolombo']['catalogue_id'], 'mission:bepicolombo')
        self.assertIn('site:ksc39b', self.nodes)

    def test_multi_site_or_unspecified_mission_is_not_guessed(self):
        edges = [e for e in self.edges if e['from_id'] == 'mission:iss' and e['relation_type'] == 'site_listed_in_record']
        self.assertEqual(edges, [])

    def test_mission_operator_edge_is_explicitly_catalogue_derived(self):
        edge = next(e for e in self.edges if e['from_id'] == 'mission:artemis1' and e['to_id'] == 'nasa' and e['relation_type'] == 'operator_listed_in_record')
        self.assertEqual(edge['source_kind'], 'catalogue_record')
        self.assertIn('فیلد اپراتور', edge['fa'])

    def test_all_site_edges_target_existing_site_nodes(self):
        site_edges = [e for e in self.edges if e['relation_type'] == 'site_listed_in_record']
        self.assertTrue(all(self.nodes[e['to_id']]['kind'] == 'launch_site' for e in site_edges))


    def test_profile_index_is_compact_and_contains_only_dossier_nodes(self):
        index = build_index(self.graph)
        self.assertEqual(index['schema_version'], 1)
        self.assertEqual(index['counts']['profile_nodes'], len(index['node_ids']))
        self.assertEqual(index['counts']['map_entities'], self.graph['build_stats']['nodes'] - sum(1 for n in self.graph['nodes'] if n['kind'] != 'map_entity' and n['kind'] != 'launch_site') - index['counts']['launch_sites'])
        self.assertEqual(index['counts']['launch_sites'], self.graph['build_stats']['linked_launch_sites'])
        self.assertIn('site:ksc39b', index['node_ids'])
        self.assertIn('nasa', index['node_ids'])

    def test_both_refresh_workflows_rebuild_and_publish_graph(self):
        workflows = ROOT / '.github/workflows'
        a = (workflows / 'refresh-data.yml').read_text(encoding='utf-8')
        b = (workflows / 'refresh-global-launches.yml').read_text(encoding='utf-8')
        for content in (a, b):
            self.assertIn('python tools/build_relations_graph.py --apply', content)
            self.assertIn("test_relations_graph.py", content)
            self.assertIn('data/verified_relations.json', content)
            self.assertIn('data/verified_relations_index.json', content)
            self.assertIn('group: raspehr-mission-data-refresh', content)
        app=(ROOT/'assets/js/app.js').read_text(encoding='utf-8')
        self.assertIn('verified_relations_index.json',app)
        self.assertIn("cache: 'no-store'",app)


    def test_new_mission_record_is_automatically_added_with_explicit_links(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root/'data').mkdir()
            for rel in (GRAPH, BANK, SITES):
                shutil.copy2(ROOT/rel, root/rel)
            bank_path = root/BANK
            bank = json.loads(bank_path.read_text(encoding='utf-8'))
            bank['records'].append({
                'id':'mission:d-automation-fixture', 'kind':'mission',
                'name':{'fa':'مأموریت آزمایشی D','en':'D Automation Fixture','ar':'مهمة اختبار D'},
                'operator':{'fa':'ناسا','en':'NASA'}, 'site_id':'ksc39b',
                'date':'2027-01-01', 'precision':'day', 'status':'upcoming', 'rocket':'Test Vehicle'
            })
            bank_path.write_text(json.dumps(bank,ensure_ascii=False),encoding='utf-8')
            graph=build(root)
            ids={n['id'] for n in graph['nodes']}
            self.assertIn('mission:d-automation-fixture',ids)
            self.assertIn('site:ksc39b',ids)
            links=[e for e in graph['edges'] if e['from_id']=='mission:d-automation-fixture']
            self.assertEqual({e['relation_type'] for e in links},{'operator_listed_in_record','site_listed_in_record'})
            self.assertTrue(all(e['source_kind']=='catalogue_record' for e in links))

    def test_builder_is_idempotent(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root/'data').mkdir()
            for rel in (GRAPH, BANK, SITES):
                shutil.copy2(ROOT/rel, root/rel)
            first = build(root)
            (root/GRAPH).write_text(json.dumps(first, ensure_ascii=False), encoding='utf-8')
            second = build(root)
            self.assertEqual(first['build_stats'], second['build_stats'])
            self.assertEqual([e['id'] for e in first['edges']], [e['id'] for e in second['edges']])
            self.assertEqual([n['id'] for n in first['nodes']], [n['id'] for n in second['nodes']])

if __name__ == '__main__':
    unittest.main(verbosity=2)
