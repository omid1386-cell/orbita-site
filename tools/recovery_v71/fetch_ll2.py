import json,subprocess,time,sys,os
CFG=['Falcon 9','Falcon Heavy','Starship','New Glenn','Electron','Long March 10','Zhuque-3','Neutron']
def pick(l):
    rk=l.get('rocket') or {};cfg=(rk.get('configuration') or {})
    ms=l.get('mission') or {}
    st=[]
    for s in rk.get('launcher_stage') or []:
        la=s.get('landing') or {};lo=la.get('location') or {}
        ln=s.get('launcher') or {}
        st.append(dict(type=s.get('type'),reused=s.get('reused'),fn=s.get('launcher_flight_number'),sn=ln.get('serial_number'),flights=ln.get('flights'),
          att=la.get('attempt'),ok=la.get('success'),desc=la.get('description'),loc=lo.get('name'),abbr=lo.get('abbrev'),lt=(la.get('type') or {}).get('abbrev'),ta=s.get('turn_around_time_days')))
    return dict(id=l['id'],name=l['name'],net=l['net'],st=(l.get('status') or {}).get('abbrev'),pad=(l.get('pad') or {}).get('name'),
      padlat=(l.get('pad') or {}).get('latitude'),padlon=(l.get('pad') or {}).get('longitude'),loc=((l.get('pad') or {}).get('location') or {}).get('name'),
      cfg=cfg.get('full_name') or cfg.get('name'),mt=(ms.get('type') or ''),mn=ms.get('name'),orb=((ms.get('orbit') or {}).get('abbrev')),stages=st)
out=json.load(open('/tmp/ll3/all.json')) if os.path.exists('/tmp/ll3/all.json') else {}
state=json.load(open('/tmp/ll3/state.json')) if os.path.exists('/tmp/ll3/state.json') else {}
t0=time.time()
for c in CFG:
    off=state.get(c,0)
    while time.time()-t0<500:
        url='https://ll.thespacedevs.com/2.2.0/launch/?mode=detailed&limit=50&ordering=net&offset=%d&rocket__configuration__name=%s'%(off,c.replace(' ','%20'))
        r=subprocess.run(['curl','-s','-m','80','-o','/tmp/ll3/tmp.json','-w','%{http_code}',url],capture_output=True,text=True)
        code=r.stdout.strip()
        try: d=json.load(open('/tmp/ll3/tmp.json'))
        except: d={}
        if code!='200' or 'results' not in d:
            print('retry',c,off,code,flush=True)
            if code=='429':
                break
            time.sleep(5);continue
        for l in d['results']: out[l['id']]=pick(l)
        off+=50;state[c]=off
        print(c,off,'of',d['count'],flush=True)
        json.dump(out,open('/tmp/ll3/all.json','w'));json.dump(state,open('/tmp/ll3/state.json','w'))
        if not d.get('next'): state[c]=10**6;break
    json.dump(state,open('/tmp/ll3/state.json','w'))
    if state.get(c,0)<10**6: break
print('STATE',state,len(out))
