"""Builds data/spaceports_v2/coords.json — pad-level coordinates (Launch Library 2, cross-checked with Wikipedia)."""
import json,collections
rows=json.load(open('tools/spaceports_v2/pads_ll2.json'))
idx={s['id']:s for s in json.load(open('data/spaceports_v2/index.json'))}
FIX={('andoya','Orbital Launch Pad'):(69.29416667,16.02083333,'Wikipedia (Andøya Space)')}  # LL2 value was ~27 km off
by=collections.defaultdict(list)
SKIP={'air-launch-air-launched-rockets'}
for r in rows:
    if r['site'] and r['site'] in idx and r['site'] not in SKIP and r['lat'] is not None: by[r['site']].append(r)
out={}
for sid,ps in by.items():
    cnt=collections.Counter();rec=collections.Counter()
    try: L=json.load(open(f'data/spaceports_v2/launches/{sid}.json'))
    except Exception: L=[]
    for x in L:
        cnt[x['pad']]+=1
        if x['d']>='2021': rec[x['pad']]+=1
    shared=collections.Counter((round(p['lat'],4),round(p['lon'],4)) for p in ps)
    pads=[]
    for p in ps:
        lat,lon,src=p['lat'],p['lon'],'Launch Library 2'
        if (sid,p['name']) in FIX: lat,lon,src=FIX[(sid,p['name'])]; ver='manual'
        else:
            d=p.get('d')
            ver='verified' if (d is not None and d<0.5) else 'single'
            key=(round(lat,4),round(lon,4))
            if shared[key]>1:
                tok=lambda n:{t for t in n.replace('/',' / ').split() if any(c.isdigit() for c in t)}
                others=[q for q in ps if (round(q['lat'],4),round(q['lon'],4))==key and q is not p]
                if any(not (tok(p['name']) & tok(q['name'])) for q in others): ver='complex'
        pads.append(dict(name=p['name'],lat=round(lat,6),lon=round(lon,6),src=src,prec=ver,n=cnt.get(p['name'],0),r=rec.get(p['name'],0),wiki=p.get('wiki')))
    pads.sort(key=lambda q:-q['n'])
    def pick(pool):
        pool=[q for q in pool if q['n']>0]
        return max(pool,key=lambda q:(q['r'],q['n'])) if pool else None
    prim=pick(pads)
    ent=dict(pads=pads,primary=prim['name'] if prim else None)
    if prim: ent.update(lat=prim['lat'],lon=prim['lon'],prec=prim['prec'],src=prim['src'])
    out[sid]=ent
json.dump(out,open('data/spaceports_v2/coords.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),sum(len(v['pads']) for v in out.values()))
for k in('baikonur','vostochny','kapyar','mahia'): print(k,out[k].get('primary'),out[k].get('lat'),out[k].get('lon'))
