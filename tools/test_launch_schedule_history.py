"""Offline Package E regression contracts: only observable LL2 schedule changes."""
from __future__ import annotations
import copy
import json
import tempfile
import unittest
from pathlib import Path
from record_launch_changes import build, change_type, canonical_time

ROOT = Path(__file__).resolve().parents[1]


class ScheduleHistoryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root / 'data').mkdir()
        source = json.loads((ROOT / 'data/mission_bank_v1.json').read_text(encoding='utf-8'))
        self.source = source
        self.write_catalogue(source)
        self.when = '2026-12-11T12:00:00Z'

    def write_catalogue(self, value):
        (self.root / 'data/mission_bank_v1.json').write_text(json.dumps(value, ensure_ascii=False), encoding='utf-8')

    def save(self, data):
        (self.root / 'data/launch_schedule_history_v1.json').write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')

    def test_first_observation_only_creates_baseline(self):
        h = build(self.root, self.when)
        self.assertGreater(h['counts']['tracked'], 0)
        self.assertEqual(h['counts']['tracked'], len(h['observations']))
        self.assertEqual(h['events'], [])
        self.assertNotIn('cause', h['observations'][next(iter(h['observations']))])

    def test_idempotent_repeated_poll(self):
        first = build(self.root, self.when)
        self.save(first)
        second = build(self.root, '2026-12-11T20:00:00Z')
        self.assertEqual(second, first)

    def test_actual_date_change_logged_once_with_direction(self):
        h = build(self.root, self.when)
        self.save(h)
        cat = copy.deepcopy(self.source)
        row = next(r for r in cat['records'] if r['kind']=='scheduled_launch' and r['id'].startswith('ll2:') and r['precision']=='day' and r['id'] in h['observations'])
        from datetime import date, timedelta
        old = row['date']
        row['date'] = (date.fromisoformat(old[:10])+timedelta(days=2)).isoformat() + old[10:]
        self.write_catalogue(cat)
        changed = build(self.root, '2026-12-12T12:00:00Z')
        events = [e for e in changed['events'] if e['mission_id'] == row['id']]
        self.assertEqual(len(events),1)
        self.assertEqual(events[0]['direction'],'later')
        self.assertEqual(events[0]['type'],'time_change')
        self.assertEqual(events[0]['old_net'],old)
        self.assertEqual(events[0]['new_net'],row['date'])
        self.assertIsNone(events[0]['cause'])
        self.save(changed)
        repeated = build(self.root,'2026-12-13T12:00:00Z')
        self.assertEqual(repeated['events'],changed['events'])
        self.assertEqual(repeated['updated_utc'],changed['updated_utc'])

    def test_precision_upgrade_not_misreported_as_delay(self):
        a={'net':'2026-12-12T04:00:00Z','precision':'day'}
        b={'net':'2026-12-12T22:30:00Z','precision':'minute'}
        self.assertEqual(change_type(a,b),('precision_change','not_a_reschedule'))
        self.assertEqual(change_type(b,b),('',''))
        self.assertEqual(change_type({'net':'2026-12-12T03:00:00Z','precision':'day'},
                                      {'net':'2026-12-13T03:00:00Z','precision':'minute'}),('time_change','later'))

    def test_same_day_clock_change_kept_as_unverified_detail(self):
        a={'net':'2026-12-12T04:00:00Z','precision':'day'}
        b={'net':'2026-12-12T22:00:00Z','precision':'day'}
        self.assertEqual(change_type(a,b),('detail_change','unverified_clock'))
        self.assertEqual(canonical_time(a['net'],'day'), canonical_time(b['net'],'day'))

    def test_absent_launch_not_interpreted_as_completed_or_cancelled(self):
        first = build(self.root,self.when);self.save(first)
        cat = copy.deepcopy(self.source)
        row = next(r for r in cat['records'] if r.get('kind')=='scheduled_launch')
        row['in_current_feed'] = False
        self.write_catalogue(cat)
        nxt = build(self.root,'2026-12-12T12:00:00Z')
        self.assertEqual(len(nxt['observations']),len(first['observations']))
        self.assertEqual(nxt['events'],[])

    def test_no_arbitrary_reason_and_canonical_identity(self):
        first=build(self.root,self.when)
        self.assertTrue(all(x.startswith('ll2:') for x in first['observations']))
        self.assertIn('observations',first)
        self.assertNotIn('postponement_reason',first)

    def test_invalid_catalogue_never_erases_history(self):
        first=build(self.root,self.when);self.save(first)
        bad = {'schema_version':1,'records':[]}
        self.write_catalogue(bad)
        with self.assertRaises(ValueError):build(self.root)
        self.assertEqual(json.loads((self.root/'data/launch_schedule_history_v1.json').read_text()),first)

    def test_works_without_network_or_external_api(self):
        b=build(self.root,self.when)
        self.assertGreater(b['counts']['tracked'],0)
        self.assertEqual(b['counts']['tracked'],len(b['observations']))

    def test_repeated_same_shift_across_separate_cycles_is_not_lost(self):
        first=build(self.root,self.when);self.save(first)
        cat=copy.deepcopy(self.source)
        row=next(r for r in cat['records'] if r['kind']=='scheduled_launch' and r['precision']=='day' and r['id'] in first['observations'])
        old=row['date']
        from datetime import date,timedelta
        later=(date.fromisoformat(old[:10])+timedelta(days=2)).isoformat()+old[10:]
        for i,net in enumerate((later,old,later),start=1):
            row['date']=net
            self.write_catalogue(cat)
            h=build(self.root,f'2026-12-{11+i:02d}T12:00:00Z')
            self.save(h)
        events=[e for e in h['events'] if e['mission_id']==row['id']]
        self.assertEqual(len(events),3)
        self.assertEqual([e['direction'] for e in events],['later','earlier','later'])
        self.assertEqual(len({e['id'] for e in events}),3)

    def test_schedule_record_reappears_keeps_identity(self):
        first=build(self.root,self.when);self.save(first)
        cat=copy.deepcopy(self.source)
        row=next(r for r in cat['records'] if r['kind']=='scheduled_launch' and r['id'].startswith('ll2:'))
        row['in_current_feed']=False;self.write_catalogue(cat)
        second=build(self.root,'2026-12-12T12:00:00Z');self.save(second)
        row['in_current_feed']=True;self.write_catalogue(cat)
        last=build(self.root,'2026-12-13T12:00:00Z')
        self.assertIn(row['id'],last['observations']);self.assertEqual(last['events'],[])


if __name__=='__main__':unittest.main()
