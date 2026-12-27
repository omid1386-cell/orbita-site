import json,subprocess,time,os
OUT='/tmp/ll3/sc_all.json'
out=json.load(open(OUT)) if os.path.exists(OUT) else {}
off=len(out) and json.load(open('/tmp/ll3/sc_off.json'))
off=off or 0
t0=time.time()
while time.time()-t0<420:
    url='https://ll.thespacedevs.com/2.2.0/spacecraft/flight/?limit=100&offset=%d&ordering=launch__net'%off
    r=subprocess.run(['curl','-s','-m','80','-o','/tmp/ll3/sc_tmp.json','-w','%{http_code}',url],capture_output=True,text=True)
    code=r.stdout.strip()
    try: d=json.load(open('/tmp/ll3/sc_tmp.json'))
    except: d={}
    if code!='200' or 'results' not in d:
        print('retry',off,code,flush=True)
        if code=='429': break
        time.sleep(5);continue
    for f in d['results']:
        la=f.get('landing') or {};lo=la.get('location') or {};l=f.get('launch') or {};sp=f.get('spacecraft') or {}
        out[str(f['id'])]=dict(launch=l.get('name'),net=l.get('net'),end=f.get('mission_end'),dest=f.get('destination'),sc=sp.get('name'),
          att=la.get('attempt'),ok=la.get('success'),loc=lo.get('name'),abbr=lo.get('abbrev'),lt=(la.get('type') or {}).get('abbrev'),desc=la.get('description'))
    off+=100;json.dump(out,open(OUT,'w'));json.dump(off,open('/tmp/ll3/sc_off.json','w'))
    print(off,'of',d['count'],flush=True)
    if not d.get('next'): break
