"""Offline package C data-contract tests; no network required."""
import copy
import json
import tempfile
import unittest
from pathlib import Path
from build_mission_bank import build, stable_historic_id

ROOT = Path(__file__).resolve().parents[1]
class MissionBankTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.output = build(ROOT)
        cls.rows = cls.output['records']

    def test_categories_cover_original_records(self):
        counts = self.output['counts']
        self.assertEqual(counts['missions'],88)
        self.assertEqual(counts['historical_launches'],363)
        self.assertEqual(counts['historical_source_rows'],364)
        # The global 120-day snapshot is refreshed regularly: its number of
        # distinct scheduled launches cannot be a frozen fixture count.
        scheduled = [r for r in self.rows if r['kind'] == 'scheduled_launch']
        self.assertGreater(len(scheduled), 0)
        self.assertEqual(counts['scheduled_unique'], len(scheduled))
        self.assertEqual(counts['total'], len(self.rows))
        self.assertEqual(counts['total'], counts['missions'] + counts['historical_launches'] + counts['scheduled_unique'])

    def test_stable_unique_ids(self):
        ids = [r['id'] for r in self.rows]
        self.assertEqual(len(ids),len(set(ids)))
        self.assertTrue(all(r['kind'] in ('mission','scheduled_launch','historical_launch') for r in self.rows))
        self.assertIn('mission:artemis1',ids)

    def test_calendar_not_inferred_success(self):
        scheduled = [r for r in self.rows if r['kind']=='scheduled_launch']
        self.assertTrue(scheduled)
        self.assertFalse(any(r['status'] in ('success','failure') for r in scheduled))
        self.assertTrue(all(r['ll2_id'] or r['id'].startswith('local-schedule:') for r in scheduled))

    def test_source_partition(self):
        historical = [r for r in self.rows if r['kind']=='historical_launch']
        self.assertTrue(all(r['site_id'] for r in historical))
        self.assertTrue(all(r['source']=='data/sites.json' for r in historical))
        self.assertEqual(len([r for r in self.rows if r['kind']=='mission']),88)
        shared=[r for r in historical if len(r.get('linked_site_ids',[]))>1]
        self.assertEqual(len(shared),1)
        self.assertEqual(set(shared[0]['linked_site_ids']),{'pad0a','wallops'})

    def test_curated_year_does_not_become_exact_utc(self):
        artemis2 = next(r for r in self.rows if r['id']=='mission:artemis2')
        self.assertEqual(artemis2['precision'],'year')
        self.assertEqual(artemis2['date'],'2026')

    def test_determinism(self):
        result=build(ROOT)
        self.assertEqual(self.output['records'],result['records'])

    def test_preserve_scheduled_id_removed_from_feed(self):
        with tempfile.TemporaryDirectory() as t:
            temp=Path(t);d=temp/'data';d.mkdir()
            for filename in ('missions','sites','upcoming','upcoming_global'):
                (d/(filename+'.json')).write_bytes((ROOT/'data'/(filename+'.json')).read_bytes())
            current=build(temp)
            absent=next(r for r in current['records'] if r['kind']=='scheduled_launch')
            (d/'mission_bank_v1.json').write_text(json.dumps(current,ensure_ascii=False))
            global_data=json.loads((d/'upcoming_global.json').read_text())
            local_data=json.loads((d/'upcoming.json').read_text())
            global_data['launches']=[r for r in global_data['launches'] if r.get('ll2_id')!=absent['ll2_id']]
            local_data['launches']=[r for r in local_data['launches'] if r.get('ll2_id')!=absent['ll2_id']]
            (d/'upcoming_global.json').write_text(json.dumps(global_data))
            (d/'upcoming.json').write_text(json.dumps(local_data))
            after=build(temp)
            retained=next(r for r in after['records'] if r['id']==absent['id'])
            self.assertFalse(retained['in_current_feed'])
            self.assertNotIn(retained['status'],('success','failure'))

    def test_history_id_independent_of_list_order(self):
        row={'date':'2000-01-01','rocket':'A','payload':'B'}
        self.assertEqual(stable_historic_id('site-x',row),stable_historic_id('site-x',dict(reversed(list(row.items())))))

if __name__=='__main__':unittest.main()
