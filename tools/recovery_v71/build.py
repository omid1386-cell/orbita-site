"""Build data/recovery_v71/landings.json from the LL2 extract produced by fetch_ll2.py (/tmp/ll3/all.json)."""
import json,collections,math,sys,datetime
SRC=sys.argv[1] if len(sys.argv)>1 else '/tmp/ll3/all.json'
TODAY=datetime.date.today().isoformat()
d=json.load(open(SRC))
MAP={'OCISLY':'recovery-ocisly','ASOG':'recovery-asog','JRTI':'recovery-jrti','LZ-1':'recovery-lz1','LZ-4':'recovery-lz4','LZ-40':'recovery-lz40','LPV1':'recovery-jacklyn','OLM-A':'recovery-starbase-catch','OLM-B':'recovery-starbase-catch','LZ-2':'recovery-lz2'}
SITES={s['id']:s for s in json.load(open('data/recovery_sites.json'))['sites']}
SITES['recovery-lz2']={'lat':28.48583,'lon':-80.54444}
def hav(a,b,c,e):
    R=6371;p=math.pi/180;x=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((e-b)*p/2)**2
    return 2*R*math.asin(math.sqrt(x))
out=collections.defaultdict(list)
for l in d.values():
    for s in l['stages']:
        if not s['att']: continue
        sid=MAP.get(s['abbr'])
        if not sid: continue
        day=l['net'][:10]
        row=dict(d=day,ll=l['id'],n=(l['mn'] or l['name']),r=l['cfg'],m=l['mt'],pad=l['pad'],sn=(None if (s['sn'] or '').lower().startswith('unknown') else s['sn']),fn=(s['fn'] if s['sn'] and not s['sn'].lower().startswith('unknown') else None),bt='S' if s['type']=='Strap-On Booster' else 'C',lt=s['lt'])
        if day>TODAY or s['ok'] is None: row['u']=1
        else: row['ok']=1 if s['ok'] else 0
        if s['lt']=='RTLS' and l['padlat'] and l['padlon']:
            site=SITES[sid]; row['km']=round(hav(float(l['padlat']),float(l['padlon']),site['lat'],site['lon']),1)
        out[sid].append(row)
for v in out.values(): v.sort(key=lambda r:(r['d'],r['ll']))
res=dict(as_of=TODAY,source='Launch Library 2 (ll.thespacedevs.com) launcher-stage landing records',sites=out)
json.dump(res,open('data/recovery_v71/landings.json','w'),ensure_ascii=False,separators=(',',':'))
for k,v in out.items(): print(k,len(v),sum(1 for r in v if r.get('u')),sum(1 for r in v if r.get('ok')==0))
