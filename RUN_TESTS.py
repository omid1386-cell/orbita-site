#!/usr/bin/env python3
"""Run selected repeatable post-merge checks. No deployment or network calls."""
from pathlib import Path
import argparse
import shutil
import subprocess
import sys

PARSER=argparse.ArgumentParser()
PARSER.add_argument('--repo',required=True)
ARGS=PARSER.parse_args()
REPO=Path(ARGS.repo).resolve()
checks=[
 ('Node launch-feed', ['node','tests/launch-feed.test.cjs']),
 ('Node light map and nine logos', ['node','tests/quickfix_sunny_logos.test.cjs']),
 ('Node report endpoint', ['node','tests/reporting.test.cjs']),
 ('Node global launches', ['node','tests/upcoming_global.test.cjs']),
 ('Node launch filters', ['node','tests/upcoming-launch-filters.test.cjs']),
 ('Python near-term', [sys.executable,'-m','unittest','discover','-s','tools','-p','test_next_launches.py']),
 ('Python publisher', [sys.executable,'-m','unittest','discover','-s','tests','-p','test_publisher.py']),
 ('Python global launches', [sys.executable,'-m','unittest','discover','-s','tools','-p','test_global_launches.py']),
 ('Python global landings', [sys.executable,'-m','unittest','discover','-s','tools','-p','test_global_landings.py']),
 ('JavaScript syntax - app', ['node','--check','assets/js/app.js']),
 ('JavaScript syntax - launch feed', ['node','--check','assets/js/launch-feed.js']),
 ('JavaScript syntax - world browser', ['node','--check','assets/js/upcoming-launch-browser.js']),
 ('Git whitespace', ['git','diff','--check']),
]
if shutil.which('php'):
 checks += [('PHP report syntax', ['php','-l','wordpress-plugin/raspehr-report/raspehr-report.php']),
            ('PHP report behavior', ['php','tests/wordpress_report_mock_test.php'])]
failed=0
for title,cmd in checks:
 if not shutil.which(cmd[0]):
  print('SKIP',title,'— missing runtime:',cmd[0]);continue
 result=subprocess.run(cmd,cwd=REPO,capture_output=True,text=True)
 print(('PASS' if result.returncode==0 else 'FAIL'),title)
 if result.returncode: print((result.stdout+'\n'+result.stderr)[-1400:]);failed+=1
print('Test groups:',len(checks),'failed:',failed)
raise SystemExit(1 if failed else 0)
