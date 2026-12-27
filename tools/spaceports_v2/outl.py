import json,re,collections,os,datetime
Lall=json.load(open('/tmp/ll2/all.json'));ents=json.load(open('ents.json'));padent=json.load(open('padent.json'))
NOW=datetime.datetime(2026,12,25,16,30)
GR=[('Starlink',r'starlink'),('OneWeb',r'oneweb'),('Amazon Leo / Kuiper',r'amazon leo|kuiper'),('Transporter / Bandwagon',r'transporter|bandwagon'),('Qianfan',r'qianfan|thousand sails'),('Guowang / SatNet',r'satnet|guowang'),('Yaogan',r'yaogan'),('Kosmos',r'kosmos|cosmos \d')]
def grp(n):
    l=n.lower()
    for g,rx in GR:
        if re.search(rx,l):return g
    return None
OUT=collections.defaultdict(list)
for x in Lall:
    st=x['status']['abbrev']
    if st not in('Success','Failure','Partial Failure'):continue
    net=x['net']
    if net>NOW.strftime('%Y-%m-%dT%H:%M:%SZ'):continue
    e=padent.get(str(x['pad']['id']))
    if not e:continue
    m=x.get('mission') or {};rc=(x['rocket'] or {}).get('configuration') or {}
    name=x['name']
    parts=[p.strip() for p in name.split('|',1)]
    OUT[e].append({'ll':x['id'],'d':net[:10],'t':net[11:16] if x.get('net_precision') is None or (x['net_precision'] or {}).get('abbrev') in ('MIN','SEC','HR') else None,
      'n':parts[1] if len(parts)>1 else name,'r':rc.get('full_name') or parts[0],'rf':rc.get('family'),'p':(x.get('launch_service_provider') or {}).get('name'),
      'mt':m.get('type'),'o':((m.get('orbit') or {}).get('abbrev')),'pad':x['pad']['name'],
      's':{'Success':'s','Failure':'f','Partial Failure':'p'}[st],'orb':1 if x.get('orbital_launch_attempt_count') is not None else 0,'g':grp(name)})
os.makedirs('/home/claude/omid1386-cell/orbita-site/data/spaceports_v2/launches',exist_ok=True)
idx=[]
for eid,e in ents.items():
    rows=sorted(OUT.get(eid,[]),key=lambda r:r['d'])
    orb=[r for r in rows if r['orb']]
    def agg(rs):
        by=collections.defaultdict(lambda:{'s':0,'f':0,'p':0});
        for r in rs:by[r['d'][:4]][r['s']]+=1
        return dict(sorted(by.items()))
    prov=collections.Counter(r['p'] for r in orb);rk=collections.Counter(r['rf'] or r['r'] for r in orb);orbc=collections.Counter(r['o'] for r in orb if r['o'])
    st=[r for r in orb if r['g']=='Starlink']
    idx.append({**e,'launches_total':len(rows),'orbital':len(orb),'suborbital':len(rows)-len(orb),'success':sum(1 for r in orb if r['s']=='s'),'failure':sum(1 for r in orb if r['s']=='f'),'partial':sum(1 for r in orb if r['s']=='p'),
      'first':orb[0]['d'] if orb else None,'last':orb[-1]['d'] if orb else None,'by_year':agg(orb),'by_provider':dict(prov.most_common(12)),'by_rocket':dict(rk.most_common(15)),'by_orbit':dict(orbc.most_common(10)),
      'starlink':len(st),'starlink_by_year':agg(st),'pads':sorted({r['pad'] for r in rows}),'source':'Launch Library 2','as_of':'2026-12-25'})
    json.dump(rows,open('/home/claude/omid1386-cell/orbita-site/data/spaceports_v2/launches/%s.json'%eid,'w'),ensure_ascii=False,separators=(',',':'))
json.dump(idx,open('/home/claude/omid1386-cell/orbita-site/data/spaceports_v2/index.json','w'),ensure_ascii=False,separators=(',',':'))
tot=sum(i['launches_total'] for i in idx);print('sites',len(idx),'launch rows',tot,'orbital',sum(i['orbital'] for i in idx))
for i in sorted(idx,key=lambda i:-i['orbital'])[:12]:print(i['id'],i['orbital'],i['starlink'],i['first'],i['last'])
ss={n['urlslug']:n for n in []}
