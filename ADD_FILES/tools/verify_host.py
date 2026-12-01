#!/usr/bin/env python3
"""Read-only health audit of a deployed RASPEHR at its real website URL.
No credentials, emails or actual user reports are sent.
"""
from __future__ import annotations
import argparse
import datetime as dt
import json
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

FILES = [
 'index.html','assets/js/app.js','assets/js/launch-feed.js',
 'assets/js/upcoming-launch-browser.js','assets/vendor/maplibre-gl.js',
 'assets/geo/jawg_sunny.json','raspehr-3d/index.html',
 'raspehr-3d/assets/js/prototype.js','data/companies_agency.json',
 'data/sites.json','data/upcoming_global.json','data/upcoming_live.json',
 'data/upcoming_global_landings.json',
 'assets/img/logos/cnsa.png', 'assets/img/logos/suparco.png','assets/img/logos/conae.png',
]

def get(url):
    req=Request(url,headers={'User-Agent':'RASPEHR-Migration-HealthCheck/1.0', 'Cache-Control':'no-cache'})
    with urlopen(req,timeout=25) as f:
        return f.status, f.headers.get('Content-Type',''), f.read()

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--app-url',required=True,help='e.g. https://new.espash.ir/raspehr/')
    ap.add_argument('--max-near-age-hours',type=int,default=3)
    args=ap.parse_args()
    if not args.app_url.startswith('https://') or not args.app_url.endswith('/'):
        raise SystemExit('Use an https:// app URL ending in /')
    counts={'pass':0,'fail':0,'warn':0}
    def record(status,label,detail=''):
        counts[status]+=1
        print(status.upper(),label,detail)
    for filename in FILES:
        try:
            status,kind,body=get(urljoin(args.app_url,filename))
            if status!=200 or len(body)==0:raise ValueError('empty or non-200 response')
            if filename.endswith('.json'):
                doc=json.loads(body)
                if filename == 'data/upcoming_live.json':
                    if doc.get('coverage_status') != 'complete_from_source_at_fetch_time':
                        record('fail',filename,'hourly sync not activated (placeholder feed)')
                        continue
                    ts=dt.datetime.fromisoformat(doc['updated_utc'].replace('Z','+00:00'))
                    age=(dt.datetime.now(dt.timezone.utc)-ts).total_seconds()/3600
                    if age>args.max_near_age_hours:
                        record('warn',filename,'age %.1f hours; inspect Actions and SFTP/FTPS'%age)
                        continue
                if filename=='data/upcoming_global.json' and doc.get('count')!=len(doc.get('launches',[])):
                    record('fail',filename,'global launch count mismatch');continue
            if filename == 'index.html' and b'orbita-report-api.onrender.com' in body:
                record('fail',filename,'Render dependency still active');continue
            record('pass',filename,str(len(body))+' bytes')
        except Exception as e:record('fail',filename,str(e))
    api=urlparse(args.app_url)
    base=api.scheme+'://'+api.netloc+'/'
    try:
        _,_,response=get(urljoin(base,'wp-json/raspehr/v1/health'))
        doc=json.loads(response)
        if doc.get('service')!='raspehr-wordpress-report':raise ValueError('not the expected WP reporting service')
        record('pass','WordPress report API health')
    except Exception as e:record('fail','WordPress report API health',str(e))
    print('SUMMARY',json.dumps(counts))
    return 0 if not counts['fail'] else 2
if __name__=='__main__':raise SystemExit(main())
