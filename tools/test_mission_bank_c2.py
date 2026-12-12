"""Package C2 contracts: safe site links, local images, freshness and stable records."""
from pathlib import Path
import unittest, json
from build_mission_bank import build
ROOT=Path(__file__).resolve().parents[1]
class C2Tests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.b=build(ROOT)
  cls.proj=[r for r in cls.b['records'] if r['kind']=='mission']
  cls.sites={r['id'] for r in json.loads((ROOT/'data/sites.json').read_text())}
 def test_safe_site_links(self):
  self.assertEqual(len(self.proj),88)
  linked=[r for r in self.proj if r['site_id']]
  self.assertEqual(len(linked),79)
  self.assertTrue(all(r['site_id'] in self.sites for r in linked))
  self.assertTrue(all(not r['site_id'] for r in self.proj if '/' in r['site']))
 def test_media_paths_and_content(self):
  manifest=json.loads((ROOT/'data/mission_image_manifest.json').read_text())
  self.assertEqual(len(manifest['entries']),88)
  self.assertEqual(sum(bool(r['image']) for r in self.proj),84)
  for r in self.proj:
   if not r['image']:continue
   file=ROOT/r['image'];self.assertTrue(file.is_file(),r['image'])
   magic=file.read_bytes()[:12]
   fmt=manifest['entries'][r['original_ref']]['type']
   self.assertTrue((fmt=='JPEG' and magic[:3]==b'\xff\xd8\xff') or (fmt=='PNG' and magic[:8]==b'\x89PNG\r\n\x1a\n') or (fmt=='WEBP' and magic[:4]==b'RIFF' and magic[8:12]==b'WEBP') or (fmt=='GIF' and magic[:3]==b'GIF'))
 def test_four_uncertain_images_suppressed(self):
  names={r['original_ref']:r for r in self.proj}
  for x in ['mbrexplorer','navic','starlink','zafar']:
   self.assertTrue(names[x]['image_needs_review']);self.assertEqual(names[x]['image'],'')
 def test_retained_unique_and_no_fake_results(self):
  # No fixed total: successful live refreshes add/remove scheduled launches.
  self.assertEqual(self.b['counts']['total'],len(self.b['records']))
  self.assertEqual(len(set(r['id'] for r in self.b['records'])),len(self.b['records']))
  self.assertTrue(all(r['status'] not in ('success','failure') for r in self.b['records'] if r['kind']=='scheduled_launch'))
 def test_workflows_refresh_catalogue_from_local_snapshots(self):
  for name in ['refresh-global-launches.yml','refresh-data.yml']:
   s=(ROOT/'.github/workflows'/name).read_text()
   self.assertIn('tools/build_mission_bank.py --apply',s)
   self.assertIn('data/mission_bank_v1.json',s)
 def test_no_auto_fabricated_launch_time(self):
  ar=next(r for r in self.proj if r['id']=='mission:artemis2')
  self.assertEqual(ar['date'],'2026');self.assertEqual(ar['precision'],'year')
if __name__=='__main__':unittest.main()
