#!/usr/bin/env python3
"""Standalone host sync. Use --apply only on the real Keyban directory."""
import argparse, datetime as dt, json, os, sys, pathlib, urllib.error, urllib.request, fcntl
import refresh_global_launches as source
from upcoming_event_contract import utc_datetime
MIRROR = 'https://orbita-site.onrender.com/data/upcoming_global.json'
def validate(doc, now):
    if not isinstance(doc, dict) or doc.get('schema_version') != 1 or doc.get('coverage_status') != 'complete_from_source_at_fetch_time':
        raise ValueError('snapshot contract mismatch')
    rows = doc.get('launches')
    if not isinstance(rows, list) or not rows or doc.get('count') != len(rows) or doc.get('horizon_days') != 120:
        raise ValueError('invalid snapshot count/horizon')
    stamp = utc_datetime(doc.get('updated_utc'))
    start = utc_datetime(doc.get('window_start_utc'))
    end = utc_datetime(doc.get('window_end_utc_exclusive'))
    if not dt.timedelta(0) <= now-stamp <= dt.timedelta(hours=24) or start != stamp or end-start != dt.timedelta(days=120):
        raise ValueError('snapshot stale, future-dated or invalid window')
    seen=set()
    for row in rows:
        if not isinstance(row,dict) or not isinstance(row.get('ll2_id'),str) or not row['ll2_id'] or row['ll2_id'] in seen or row.get('event_kind')!='launch':
            raise ValueError('invalid/duplicate launch ID')
        seen.add(row['ll2_id'])
        date=utc_datetime(row.get('net'))
        if not start.replace(hour=0,minute=0,second=0,microsecond=0)<=date<end:
            raise ValueError('launch outside source window')
        if date < start and str(row.get('net_precision') or '').lower() != 'day':
            raise ValueError('past timed launch in source snapshot')
    # actual country's metadata and counters must still support both existing filter modes
    for id_key, country_key in [('operator_id','operator_country_code'),('pad_id','launch_country_code')]:
        applicable=[r for r in rows if r.get(id_key) is not None]
        if applicable and sum(bool(r.get(country_key)) for r in applicable)/len(applicable)<0.85:
            raise ValueError('insufficient country metadata')
    return stamp
def pull_mirror():
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): return None
    request=urllib.request.Request(MIRROR,headers={'Accept':'application/json','Cache-Control':'no-cache','User-Agent':source.UA})
    with urllib.request.build_opener(NoRedirect()).open(request,timeout=25) as response:
        raw=response.read(5*1024*1024+1)
        if len(raw)>5*1024*1024: raise ValueError('mirror too large')
        return json.loads(raw)
def publish(root, doc, now, apply):
    stamp=validate(doc,now)
    target=root/'data/upcoming_global.json'
    if target.exists():
        existing=json.loads(target.read_text(encoding='utf-8'))
        prev=utc_datetime(existing.get('updated_utc'))
        if stamp<prev: raise ValueError('refusing to overwrite newer snapshot')
        if stamp==prev:
            print('UNCHANGED: source timestamp is already published');return
    if apply: source.write_atomic(target,doc)
    print(('PUBLISHED' if apply else 'DRY RUN')+': '+str(doc['count'])+' launches; UTC '+doc['updated_utc'])
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',required=True,type=pathlib.Path)
    parser.add_argument('--apply',action='store_true')
    parser.add_argument('--lock',type=pathlib.Path,help='absolute private lock file path, outside web root')
    parser.add_argument('--mode',choices=['direct','mirror','mirror-or-direct'],default='direct')
    a=parser.parse_args()
    root=a.root.resolve()
    if not (root/'index.html').is_file() or not (root/'data/upcoming_global.json').is_file():parser.error('root must contain actual Keyban index.html and data/upcoming_global.json')
    if a.apply and not a.lock:parser.error('--apply requires --lock in a private directory outside the web root')
    lock=None
    try:
        if a.lock:
            if not a.lock.is_absolute() or root in a.lock.resolve().parents:parser.error('lock must be absolute and outside Keyban root')
            lock=a.lock.open('a+')
            try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            except BlockingIOError: print('SKIP: another refresh is running');return 0
        if a.mode!='direct':
            try:
                doc=pull_mirror();publish(root,doc,source.utcnow(),a.apply);return 0
            except Exception:
                if a.mode=='mirror':raise
                print('Mirror not usable; trying approved LL2 direct source')
        doc=source.collect()
        publish(root,doc,source.utcnow(),a.apply)
        return 0
    except urllib.error.HTTPError as e:
        print('ERROR HTTP '+str(e.code)+'; previous snapshot retained',file=sys.stderr);return 2
    except Exception as e:
        # Never log URLs/tokens or raw upstream content.
        print('ERROR '+type(e).__name__+'; previous snapshot retained',file=sys.stderr);return 2
    finally:
        if lock:lock.close()
if __name__=='__main__':raise SystemExit(main())
