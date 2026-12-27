import json,math,re,collections,os
Lall=json.load(open('/tmp/ll2/all.json'))
F=json.load(open('final.json'));rows=F['rows'];gaps=F['gaps']
import importlib.util
def hav(a,b,c,d):
    p=math.pi/180;x=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2;return 12742*math.asin(math.sqrt(x))
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')[:40]
ents={}
for r in rows:
    if r['cls']=='Z': continue
    ents[r['id']]={'id':r['id'],'name_en':r['name_en'],'name_fa':r['name_fa'],'country':r['country'],'lat':float(r['lat']),'lon':float(r['lon']),'cls':r['cls'],'in_keyban':True,'pads_merged':r['pads']}
def gcode(g):
    nm=g['name']
    if g['src']=='SpaceStats':
        if any(x in nm for x in('Sea','Barents')):return 'و'
        return 'ح→ب'
    if g['src']=='LL2':
        if 'Air launch' in nm:return 'و'
        return 'ح→ب'
    n=g.get('wiki_launches') or 0
    if any(k in nm for k in('Maine Spaceport','Nova Scotia')):return 'ح→ج'
    if n>=50 or any(k in nm for k in('Poker Flat','Peenem','Natal','Churchill','Nevada')):return 'ح→د'
    return 'ح→د✗'
CM={'و':'F','ح→ب':'B','ح→ج':'C','ح→د':'D'}
seen=set()
for g in gaps:
    c=gcode(g)
    if c=='ح→د✗': continue
    nm=re.sub(r'\[.*?\]|\(.*?\)','',g['name']).strip()
    if 'Pacific Missile Range' in nm: nm='Kauai'
    if nm.startswith('Air launch'): nm='Air launch (air-launched rockets)'
    i=slug(nm)
    if i in seen: continue
    seen.add(i)
    ents[i]={'id':i,'name_en':nm,'name_fa':None,'country':g['country'],'lat':float(g['lat']),'lon':float(g['lon']),'cls':CM[c],'in_keyban':False,'pads_merged':[]}
# kauai alias
for g in gaps:
    pass
print(len(ents),collections.Counter(e['cls'] for e in ents.values()))
json.dump(ents,open('ents.json','w'),ensure_ascii=False)
# pad -> entity
padent={};unm=collections.Counter();padinfo={}
for x in Lall:
    p=x['pad'];loc=p['location']['name']
    padinfo[p['id']]=(p['name'],loc,p['latitude'],p['longitude'])
def forced(loc,pad):
    l=loc.lower()
    if l.startswith('air launch'): return 'air-launch-air-launched-rockets'
    if l.startswith('sea launch'): return 'sea-launch'
    if l.startswith('haiyang'): return 'haiyang'
    if 'pacific missile range' in l: return 'kauai'
    return None
for pid,(pn,loc,la,lo) in padinfo.items():
    f=forced(loc,pn)
    if f and f in ents: padent[pid]=f;continue
    try: la=float(la);lo=float(lo)
    except: continue
    best=None
    for e in ents.values():
        d=hav(la,lo,e['lat'],e['lon'])
        if d<70 and (best is None or d<best[0]):best=(d,e['id'])
    if best: padent[pid]=best[1]
cnt=collections.Counter()
for x in Lall:
    pid=x['pad']['id']
    if pid not in padent: unm[(x['pad']['location']['name'],x['pad']['name'])]+=1
print('unmapped launches',sum(unm.values()));print(unm.most_common(25))
json.dump({str(k):v for k,v in padent.items()},open('padent.json','w'))
