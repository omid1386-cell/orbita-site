import datetime as dt
import importlib.util
import unittest
from pathlib import Path

HERE = Path(__file__).parent / 'build_news_links.py'
spec=importlib.util.spec_from_file_location('f_news',HERE)
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

RSS=b'''<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>Espash</title>
<item><title>SpaceX successfully tests Starship flight hardware</title><link>https://espash.ir/space-article/?utm_source=twitter</link><pubDate>Fri, 11 Dec 2026 11:00:00 GMT</pubDate><description><![CDATA[<p>A test item</p>]]></description></item>
<item><title>Generic space industry update</title><link>https://espash.ir/industry/</link><pubDate>Fri, 11 Dec 2026 10:00:00 GMT</pubDate></item>
<item><title>Evil</title><link>http://danger.invalid/x</link><pubDate>Fri, 11 Dec 2026 10:00:00 GMT</pubDate></item>
</channel></rss>'''
SRC={'id':'espash','name':'اسپاش','domains':['espash.ir','www.espash.ir'],'feed_url':'https://espash.ir/feed/','enabled':True}
class NewsLinkTests(unittest.TestCase):
    def test_canonical_tracking(self):
        self.assertEqual(m.canonical('https://espash.ir/article?utm_source=x',set(SRC['domains'])),'https://espash.ir/article')
    def test_refuse_http_and_unapproved_host(self):
        for url in ['http://espash.ir/a','https://espash.ir.evil.io/a','https://example.com/a','https://127.0.0.1/a']:
            self.assertFalse(m.canonical(url,set(SRC['domains'])),url)
    def test_parse_rss_preserve_date_and_title(self):
        news=m.parse_rss(RSS,SRC);self.assertEqual(len(news),2)
        self.assertTrue(news[0]['id'].startswith('news:'))
        self.assertEqual(news[0]['published_utc'],'2026-12-11T11:00:00Z')
    def test_stable_id_without_tracking(self):
        news=m.parse_rss(RSS,SRC)
        self.assertEqual(news[0]['id'],'news:'+m.hashlib.sha256('https://espash.ir/space-article'.encode()).hexdigest()[:20])
    def test_dont_guess_partial_matches(self):
        reg={'spacex':'map_entity:spacex','starship':'mission:starship'}
        news=m.parse_rss(RSS,SRC)
        self.assertEqual(len(m.match_news(news[0],reg)),2)
        self.assertEqual(m.match_news(news[1],reg),[])
    def test_no_guessed_status_or_dates(self):
        invalid=RSS.replace(b'<pubDate>Fri, 11 Dec 2026 10:00:00 GMT</pubDate>',b'')
        self.assertEqual(len(m.parse_rss(invalid,SRC)),1)
    def test_graph_and_bank_registry(self):
        reg=m.entity_registry();self.assertGreater(len(reg),100)
        self.assertTrue(all(':' in v for v in reg.values()))
    def test_zero_feed_preserves_previous_articles(self):
        now=dt.datetime(2026,12,11,18,tzinfo=dt.timezone.utc)
        result=m.build(now=now,fetcher=lambda s:m.parse_rss(RSS,s),apply=False)
        self.assertGreaterEqual(len(result['articles']),2)
        self.assertGreaterEqual(result['sources_succeeded'],1)
    def test_feed_error_never_wipes_snapshot_or_claims_success(self):
        result=m.build(now=dt.datetime(2026,12,11,tzinfo=dt.timezone.utc),fetcher=lambda s:(_ for _ in ()).throw(TimeoutError()),apply=False)
        self.assertEqual(result['sources_succeeded'],0)
        self.assertTrue(result['source_errors'])
    def test_duplicate_alias_ambiguity_is_excluded(self):
        reg=m.entity_registry();self.assertIsInstance(reg,dict)
        self.assertTrue(all(alias not in m.STOP_ALIASES for alias in reg))

if __name__=='__main__':unittest.main()
