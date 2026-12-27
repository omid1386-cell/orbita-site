"""Append spacecraft/capsule/runway landing rows (LL2 spacecraft flights, fetched by fetch_sc.py) to data/recovery_v71/landings.json.
Run AFTER build.py. Landing date = mission_end when present (launch date is wrong for crewed missions)."""
import json,datetime,re
TODAY=datetime.date.today().isoformat()
sc=json.load(open('/tmp/ll3/sc_all.json'))
P='data/recovery_v71/landings.json'
J=json.load(open(P))
def site_of(v):
    loc=v['loc'] or '';n=(v['sc'] or '')+' '+(v['launch'] or '')
    if loc=='Pacific Ocean' and v['lt']=='PCL':
        if 'Orion' in n or 'Artemis' in n: return 'recovery-orion-pacific'
        return 'recovery-dragon-pacific' if 'Dragon' in n else None
    if loc=='Gulf of Mexico': return 'recovery-dragon-gulf' if 'Dragon' in n else None
    if loc=='Kazakhstan' and v['lt']=='PCL': return 'recovery-dzhezkazgan'
    if loc=='Dongfeng Landing Site': return 'recovery-dongfeng'
    if loc=='Dorbod Banner': return 'recovery-siziwang'
    if loc=='White Sands Missile Range': return 'recovery-white-sands'
    if loc=='Shuttle Landing Facility': return None if 'Dream Chaser' in n else 'recovery-kennedy-runway'
    if loc=='Vandenberg Space Force Base' and v['lt']=='HL': return 'recovery-vandenberg-runway'
    if loc=='Santa Maria': return 'recovery-santa-maria-space-rider'
    if loc=='Indian Ocean' and v['lt']=='Ocean' and 'Starship' in (v['launch'] or ''): return 'recovery-starship-indian'
    return None
def mtype(v):
    n=((v['sc'] or '')+' '+(v['launch'] or '')).lower()
    if re.search(r'crew-|axiom|polaris|shenzhou|soyuz ms|ms-\d|artemis|demonstration mission|starliner crewed|crew dragon|fram2|vast',n) and 'cargo' not in n and 'progress' not in n: return 'Human Exploration'
    if re.search(r'crs|cargo|progress|tianzhou|cygnus',n): return 'Resupply'
    if re.search(r'x-37|otv|reusable|space rider|dream chaser|flight test|integrated flight|ship \d|orbital flight test|starship',n): return 'Test Flight'
    return None
rows={};seen=set()
for v in sc.values():
    if not v['net'] or v['net']<'2015' or not v['att']: continue
    s=site_of(v)
    if not s: continue
    end=(v['end'] or '')[:10];net=v['net'][:10]
    day=end if end and end>=net else net
    key=(s,v['launch'],v['sc'],day)
    if key in seen: continue
    seen.add(key)
    nm=(v['launch'] or '').split('|')[-1].strip()
    row=dict(d=day,n=nm,r=v['sc'],lt=v['lt'])
    m=mtype(v)
    if m: row['m']=m
    if day>TODAY or v['ok'] is None: row['u']=1
    else: row['ok']=1 if v['ok'] else 0
    rows.setdefault(s,[]).append(row)
# LL2 has no record of the Artemis II splashdown; added by hand (source: US Navy release, 2026-04-21)
rows.setdefault('recovery-orion-pacific',[]).append(dict(d='2026-04-10',n='Artemis II',r='Orion',lt='PCL',m='Human Exploration',ok=1))
for s,l in rows.items():
    l.sort(key=lambda r:(r['d'],r['n']));J['sites'][s]=l
J['source']='Launch Library 2 (ll.thespacedevs.com): launcher-stage landing records (boosters) and spacecraft landing records (capsules, runways, splashdown zones; 2015 onward)'
J['sc_sites']=sorted(rows)
json.dump(J,open(P,'w'),ensure_ascii=False,separators=(',',':'))
for s,l in rows.items(): print(s,len(l),sum(1 for r in l if r.get('u')),sum(1 for r in l if r.get('ok')==0),l[0]['d'],l[-1]['d'])
