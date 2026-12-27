import json,math,re,pandas as pd
R='/home/claude/omid1386-cell/orbita-site/'
K=json.load(open(R+'data/sites.json'));K=K if isinstance(K,list) else K['sites']
SS=[n['node'] for n in json.load(open('ss.json'))['result']['data']['allSqliteLaunchesBySite']['edges']] if 'edges' in json.load(open('ss.json'))['result']['data']['allSqliteLaunchesBySite'] else [n['node'] for n in json.load(open('ss.json'))['result']['data']['allSqliteLaunchesBySite']['nodes']]
LL=json.load(open('ll2_locations.json'))
def hav(a,b,c,d):
    r=6371;p=math.pi/180;x=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2;return 2*r*math.asin(math.sqrt(x))
# wikipedia
W=[]
tabs=pd.read_html('wiki.html')
for i in (1,2,3,4,6,7,8):
    t=tabs[i]
    for _,r in t.iterrows():
        m=re.search(r'/\s*([-\d.]+)°?\s*([NS])\s*([-\d.]+)°?\s*([EW])',str(r['Coordinates']).replace('\ufeff',''))
        if not m: continue
        lat=float(m[1])*(1 if m[2]=='N' else -1);lon=float(m[3])*(1 if m[4]=='E' else -1)
        n=str(r.get('Number of rocket launches',''))
        nn=re.match(r'\d+',n.replace(',',''))
        W.append({'country':r['Country'],'name':r['Location'],'lat':lat,'lon':lon,'dates':str(r['Operational date']),'launches':int(nn[0]) if nn else None,'alt':str(r.get('Highest achieved altitude','')),'notes':str(r.get('Notes',''))})
print('wiki rows',len(W))
# parent map for pads
PARENT={'ksc39a':'ccsfs','ksc39b':'ccsfs','lc36':'ccsfs','vandenberg-slc6':'vandenberg','pad0a':'wallops','vostochny-angara':'vostochny'}
MOBILE={'sea-launch'}
SUSP={'somalia-spaceport','kipini-spaceport','djibouti-spaceport','epe-lagoon-test-site','isiolo-test-range'}
kb={s['id']:s for s in K}
parents=[s for s in K if s['id'] not in PARENT]
def toks(x): return {t for t in re.findall(r'[a-z]{5,}',x.lower()) if t not in ('space','center','centre','launch','site','test','range','base','spaceport','station','complex','facility','flight','force','cosmodrome','island','missile','pacific','national')}
def near(lat,lon,pool,lim=60,name=''):
    best=None
    for s in pool:
        d=hav(lat,lon,float(s['lat']),float(s['lon']))
        ok=d<lim or (d<400 and name and toks(name)&toks(s['en']+' '+s['id']))
        if ok and (best is None or d<best[0]):best=(d,s)
    return best
rows={s['id']:{'id':s['id'],'name_fa':s['fa'],'name_en':s['en'],'country':s['country'],'lat':s['lat'],'lon':s['lon'],'kb_status':s['status'],'kb_total':s.get('stats_total'),'kb_first':s.get('first'),'kb_rows':len(s.get('launches',[])),'ss':None,'ss_first':None,'ss_last':None,'ll2':None,'ll2_orb':None,'wiki':None,'wiki_launches':None,'src':['Keyban'],'pads':[x['id'] for x in K if PARENT.get(x['id'])==s['id']],'note':''} for s in parents}
gaps=[]
def attach(srcname,lat,lon,payload,gapitem):
    b=near(lat,lon,parents,name=gapitem['name'])
    if 'wenchang' in gapitem['name'].lower(): b=(0,[p for p in parents if p['id']=='wenchang'][0])
    if 'hainan' in gapitem['name'].lower(): b=(0,[p for p in parents if p['id']=='hainan-commercial'][0])
    if b:
        r=rows[b[1]['id']];r['src'].append(srcname);return r,b[0]
    gaps.append(gapitem);return None,None
for n in SS:
    r,d=attach('SpaceStats',n['latitude'],n['longitude'],n,{'src':'SpaceStats','name':n['shortName']+' ('+n['longName']+')','country':n['country'],'lat':n['latitude'],'lon':n['longitude'],'orbital':n['launches'],'first':n['firstdate'],'last':n['lastdate']})
    if r:
        r['ss']=(r['ss'] or 0)+n['launches'];r['ss_first']=min(filter(None,[r['ss_first'],n['firstdate']]));r['ss_last']=max(filter(None,[r['ss_last'],n['lastdate']]));r['note']+=('SS:'+n['shortName']+'; ')
for L in LL:
    pl=[p for p in L['pads'] if p['lat'] not in (None,'') ]
    if not pl: continue
    lat=sum(float(p['lat']) for p in pl)/len(pl);lon=sum(float(p['lon']) for p in pl)/len(pl)
    orb=sum(p['orb'] or 0 for p in L['pads'])
    r,d=attach('LL2',lat,lon,L,{'src':'LL2','name':L['name'],'country':L['cc'],'lat':round(lat,3),'lon':round(lon,3),'orbital':orb,'total':L['total'],'first':None,'last':None})
    if r: r['ll2']=(r['ll2'] or 0)+L['total'];r['ll2_orb']=(r['ll2_orb'] or 0)+orb
for w in W:
    r,d=attach('Wikipedia',w['lat'],w['lon'],w,{'src':'Wikipedia','name':w['name'],'country':w['country'],'lat':w['lat'],'lon':w['lon'],'orbital':None,'first':w['dates'],'last':None,'wiki_launches':w['launches'],'alt':w['alt'],'notes':w['notes']})
    if r: r['wiki']=w['dates'];r['wiki_launches']=(r['wiki_launches'] or 0)+(w['launches'] or 0)
json.dump({'rows':list(rows.values()),'gaps':gaps},open('merged.json','w'),ensure_ascii=False,default=str)
print(len(rows),len(gaps))
import collections
print(collections.Counter(g['src'] for g in gaps))
for g in gaps:
    if g['src']!='Wikipedia': print(g)
