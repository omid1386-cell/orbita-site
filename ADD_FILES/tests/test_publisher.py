import importlib.util
import io
import json
from pathlib import Path
import os
import sys
import tempfile
import unittest
from unittest.mock import patch

spec=importlib.util.spec_from_file_location('pub', Path(__file__).resolve().parents[1]/'tools'/'publish_launch_json.py')
pub=importlib.util.module_from_spec(spec);spec.loader.exec_module(pub)

class MockFTPS:
    last = None
    def __init__(self, *args, **kwargs):
        self.data={'upcoming_live.json':b'{"old":true}'}
        self.fail_retrieve=False
        MockFTPS.last=self
    def connect(self,*a): pass
    def login(self,*a): pass
    def prot_p(self): pass
    def cwd(self,*a): pass
    def storbinary(self, cmd, source, blocksize=0): self.data[cmd.split(' ',1)[1]]=source.read()
    def retrbinary(self, cmd, cb, blocksize=0): cb(self.data[cmd.split(' ',1)[1]] if not self.fail_retrieve else b'garbled')
    def rename(self,a,b): self.data[b]=self.data.pop(a)
    def delete(self,a): self.data.pop(a,None)
    def quit(self): pass
    def close(self): pass

class PublishTests(unittest.TestCase):
    def setUp(self):
        self.env={'RASPEHR_SYNC_URL':'ftps://ftp.example.test/public_html/raspehr/data/',
                  'RASPEHR_SYNC_USER':'restricted','RASPEHR_SYNC_PASSWORD':'hidden'}
    def test_host_configuration(self):
        self.assertEqual(pub.connection_settings(self.env)[0].scheme,'ftps')
        for bad in ['http://ftp.example.test/data/', 'ftps://user:pass@ftp.example.test/data/',
                    'ftps://ftp.example.test/public_html/raspehr/', 'ftps://ftp.example.test/public_html/../data/']:
            with self.subTest(bad=bad):
                with self.assertRaises(ValueError): pub.connection_settings({**self.env,'RASPEHR_SYNC_URL':bad})
        self.assertIsNone(pub.connection_settings({}))
        with self.assertRaises(ValueError):pub.connection_settings({'RASPEHR_REQUIRE_SYNC':'true'})
    def test_ftps_atomic_success_and_checksum(self):
        with patch.object(pub.ftplib,'FTP_TLS',MockFTPS):
            pub.publish_ftps(pub.connection_settings(self.env), [('upcoming_live.json',b'{"new":true}')])
        self.assertEqual(MockFTPS.last.data['upcoming_live.json'],b'{"new":true}')
        self.assertEqual(len(MockFTPS.last.data),1)
    def test_ftps_reject_bad_checksum_preserves_existing(self):
        class BadFTPS(MockFTPS):
            def __init__(self,*args,**kwargs): super().__init__(*args,**kwargs);self.fail_retrieve=True
        with patch.object(pub.ftplib,'FTP_TLS',BadFTPS):
            with self.assertRaises(IOError):
                pub.publish_ftps(pub.connection_settings(self.env), [('upcoming_live.json',b'{"new":true}')])
        self.assertEqual(MockFTPS.last.data['upcoming_live.json'],b'{"old":true}')
        self.assertEqual(len(MockFTPS.last.data),1)
    def test_file_whitelist(self):
        with self.assertRaises(ValueError):pub.check_file('assets/js/app.js')
        with self.assertRaises(ValueError):pub.check_file('data/something_else.json')

if __name__=='__main__': unittest.main(verbosity=2)
