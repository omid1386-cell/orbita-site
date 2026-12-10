import datetime as dt
import unittest
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
import refresh_next_launches as live
from upcoming_event_contract import EventContractError

NOW = dt.datetime(2026, 12, 1, 12, 0, tzinfo=dt.timezone.utc)


def event(launch_id, hours=2, precision='Minute'):
    when = NOW + dt.timedelta(hours=hours)
    return {
      'id': launch_id,
      'name': 'Sample | Rocket', 'net': when.isoformat().replace('+00:00','Z'),
      'status': {'abbrev': 'TBC', 'name': 'To Be Confirmed'},
      'net_precision': {'name': precision},
      'pad': {'id': 1, 'name': 'Pad A', 'longitude': '42.3', 'latitude': 20.2,
              'location': {'id': 2, 'name':'Spaceport', 'country': {'alpha_3_code': 'USA'}},
              'country': {'alpha_3_code': 'USA'}},
      'launch_service_provider': {'id': 4, 'name': 'Test Company', 'country':[{'alpha_3_code':'USA'}]},
      'rocket': {'configuration': {'name':'Rocket'}},
      'mission': {'name':'Mission'},
      'vidURLs': [{'url':'https://video.example/watch?v=1'}]
    }


class TestHourlyNearFeed(unittest.TestCase):
    def test_one_request_and_preserves_video_and_coordinates(self):
        called=[]
        def get(url):
            called.append(url)
            return {'count':1,'results':[event('test-1')], 'next':None}
        x=live.collect(NOW,get)
        self.assertEqual(len(called),1)
        self.assertEqual(x['count'],1)
        self.assertEqual(x['horizon_hours'],72)
        self.assertEqual(x['launches'][0]['pad_latitude'],20.2)
        self.assertEqual(x['launches'][0]['video_url'],'https://video.example/watch?v=1')
        q=parse_qs(urlparse(called[0]).query)
        self.assertEqual(q['mode'],['detailed'])
        self.assertEqual(q['limit'],['100'])
    def test_rejects_incomplete_paginated_data(self):
        with self.assertRaises(EventContractError):
            live.collect(NOW,lambda u:{'count':101,'results':[event('test-1')], 'next':'http://next'})
    def test_empty_response_is_legal(self):
        x=live.collect(NOW,lambda u:{'count':0,'results':[],'next':None})
        self.assertEqual(x['count'],0)
    def test_duplicate_ids_never_published(self):
        with self.assertRaises(EventContractError):
            live.collect(NOW,lambda u:{'count':2,'results':[event('dup'),event('dup')],'next':None})
    def test_day_only_nominal_utc_midnight_is_preserved(self):
        e=event('today')
        e['net']='2026-12-01T00:00:00Z'; e['net_precision']={'name':'Day'}
        x=live.collect(NOW,lambda u:{'count':1,'results':[e],'next':None})
        self.assertEqual(x['count'],1)
    def test_past_timed_launch_is_excluded(self):
        x=live.collect(NOW,lambda u:{'count':1,'results':[event('past',hours=-1)],'next':None})
        self.assertEqual(x['count'],0)
    def test_outside_window_rejected(self):
        with self.assertRaises(EventContractError):
            live.collect(NOW,lambda u:{'count':1,'results':[event('far',hours=150)],'next':None})
