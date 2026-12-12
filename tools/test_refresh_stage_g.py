#!/usr/bin/env python3
"""Stage G: controlled network-failure and freshness regression tests (offline)."""
import datetime as dt
import io
import json
import pathlib
import sys
import tempfile
import unittest
from unittest.mock import Mock
from urllib.error import HTTPError, URLError

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from ll2_http import fetch_json, LL2FetchError
from refresh_health import audit


class Response:
    def __init__(self, payload):
        self.payload = payload
    def __enter__(self): return self
    def __exit__(self, *a): return False
    def read(self): return self.payload


class FetchTests(unittest.TestCase):
    URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=2'

    def test_success_preserves_data(self):
        calls = []
        def opener(req, timeout):
            calls.append((req.get_header('User-agent'), timeout))
            return Response(b'{"count":1,"results":[{"id":"xyz"}]}')
        result = fetch_json(self.URL, user_agent='RASPEHR/test', opener=opener, sleeper=lambda _: None)
        self.assertEqual(result['results'][0]['id'], 'xyz')
        self.assertEqual(len(calls), 1)

    def test_http_429_does_not_repeat(self):
        calls = []
        def opener(req, timeout):
            calls.append(1)
            raise HTTPError(req.full_url, 429, 'Quota exceeded', {'Retry-After': '3600'}, None)
        with self.assertRaisesRegex(LL2FetchError, '429 rate limit'):
            fetch_json(self.URL, user_agent='RASPEHR/test', opener=opener, sleeper=lambda _: None)
        self.assertEqual(len(calls), 1)

    def test_http_502_has_one_bounded_retry(self):
        calls=[]; slept=[]
        def opener(req, timeout):
            calls.append(1)
            if len(calls) == 1:
                raise HTTPError(req.full_url, 502, 'Bad Gateway', {}, None)
            return Response(b'{"count":0,"results":[]}')
        output=fetch_json(self.URL,user_agent='RASPEHR/test',opener=opener,sleeper=slept.append)
        self.assertEqual(output['count'], 0)
        self.assertEqual(len(calls), 2)
        self.assertEqual(slept, [2])

    def test_network_error_fails_after_one_retry(self):
        calls=[]
        def opener(req, timeout):
            calls.append(1)
            raise URLError('no route')
        with self.assertRaisesRegex(LL2FetchError,'network failure'):
            fetch_json(self.URL,user_agent='RASPEHR/test',opener=opener,sleeper=lambda _:None)
        self.assertEqual(len(calls),2)

    def test_non_json_never_treated_as_valid(self):
        with self.assertRaisesRegex(LL2FetchError,'non-JSON'):
            fetch_json(self.URL,user_agent='RASPEHR/test',opener=lambda *a, **k:Response(b'<html>error</html>'),sleeper=lambda _: None)


class HealthTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        (self.root / 'data').mkdir()
        self.now = dt.datetime(2026,12,12,22,0,tzinfo=dt.timezone.utc)

    def tearDown(self): self.tmp.cleanup()

    def save(self, kind, updated, rows=None, count=None, coverage=None):
        if kind == 'launches': key='launches';filename='upcoming_global.json';coverage=coverage or 'complete_from_source_at_fetch_time'
        else: key='landings';filename='upcoming_global_landings.json';coverage=coverage or 'partial_source_coverage'
        rows=[{'id':'abc'}] if rows is None else rows
        document={'schema_version':1,'updated_utc':updated,'count':len(rows) if count is None else count,
                  'coverage_status':coverage,key:rows}
        (self.root/'data'/filename).write_text(json.dumps(document), encoding='utf-8')

    def test_fresh(self):
        self.save('launches','2026-12-12T21:00:00Z')
        self.assertEqual(audit('launches',root=self.root,now=self.now)['status'],'fresh')

    def test_stale(self):
        self.save('landings','2026-12-10T08:35:51Z')
        result = audit('landings',root=self.root,now=self.now)
        self.assertEqual(result['status'],'stale')
        self.assertGreater(result['age_hours'], 24)

    def test_invalid_count_rejected(self):
        self.save('launches','2026-12-12T21:00:00Z',count=2)
        self.assertEqual(audit('launches',root=self.root,now=self.now)['status'],'invalid')

    def test_future_timestamp_rejected(self):
        self.save('landings','2026-12-15T20:00:00Z')
        self.assertEqual(audit('landings',root=self.root,now=self.now)['status'],'invalid')

    def test_pending_launches_not_reported_fresh(self):
        self.save('launches','2026-12-12T21:00:00Z',coverage='pending_first_sync')
        self.assertEqual(audit('launches',root=self.root,now=self.now)['status'],'invalid')

    def test_landings_not_allowed_to_claim_complete_coverage(self):
        self.save('landings','2026-12-12T21:00:00Z',coverage='complete_from_source_at_fetch_time')
        self.assertEqual(audit('landings',root=self.root,now=self.now)['status'],'invalid')


if __name__=='__main__':
    unittest.main()
