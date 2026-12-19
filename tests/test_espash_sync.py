import copy, datetime as dt, json, pathlib, sys, tempfile, unittest, stat
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'tools'))
import espash_launch_sync as sync
import refresh_global_launches as source
from test_global_launches import NOW,item,fake_feed

class SyncTests(unittest.TestCase):
    def setUp(self):
        self.doc=source.collect(now=NOW,fetcher=fake_feed([item(1),item(2)]))
    def test_exact_existing_panel_schema(self):
        self.assertEqual(sync.validate(self.doc,NOW),NOW)
        self.assertEqual(self.doc['schema_version'],1)
        self.assertEqual(self.doc['launches'][0]['operator_country_code'],'USA')
        self.assertEqual(self.doc['launches'][0]['launch_country_code'],'CHN')
    def test_stale_mirror_refused(self):
        with self.assertRaises(ValueError):sync.validate(self.doc,NOW+dt.timedelta(days=2))
    def test_wrong_count_no_publish(self):
        self.doc['count']=5
        with self.assertRaises(ValueError):sync.validate(self.doc,NOW)
    def test_duplicate_refused(self):
        self.doc['launches'][1]=self.doc['launches'][0]
        with self.assertRaises(ValueError):sync.validate(self.doc,NOW)
    def test_future_timestamp_refused(self):
        with self.assertRaises(ValueError):sync.validate(self.doc,NOW-dt.timedelta(seconds=1))
    def test_no_country_metadata_refused(self):
        for row in self.doc['launches']:row['operator_country_code']=None
        with self.assertRaises(ValueError):sync.validate(self.doc,NOW)
    def test_atomic_publish_old_retained_and_no_rewrite_same(self):
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);path=root/'data/upcoming_global.json'
            old=source.collect(now=NOW-dt.timedelta(days=1),fetcher=fake_feed([item(3)]))
            source.write_atomic(path,old)
            before=path.read_bytes()
            sync.publish(root,self.doc,NOW,False)
            self.assertEqual(path.read_bytes(),before)
            sync.publish(root,self.doc,NOW,True)
            self.assertEqual(json.loads(path.read_text()),self.doc)
            self.assertEqual(stat.S_IMODE(path.stat().st_mode),0o644)
            before=path.stat().st_mtime_ns
            sync.publish(root,self.doc,NOW,True)
            self.assertEqual(path.stat().st_mtime_ns,before)
            with self.assertRaises(ValueError):sync.publish(root,old,NOW,True)
            self.assertEqual(json.loads(path.read_text()),self.doc)
    def test_invalid_doc_preserves_original(self):
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);path=root/'data/upcoming_global.json'
            source.write_atomic(path,self.doc);before=path.read_bytes()
            broken=copy.deepcopy(self.doc);broken['launches']=[]
            with self.assertRaises(ValueError):sync.publish(root,broken,NOW,True)
            self.assertEqual(path.read_bytes(),before)
if __name__=='__main__':unittest.main()
