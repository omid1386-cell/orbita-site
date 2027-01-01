#!/usr/bin/env python3
"""Build data/spacebank/* from CelesTrak SATCAT + GCAT (McDowell, CC BY 4.0) + UCS database (May 2023).
Usage: python tools/build_spacebank.py <dir with satcat.csv gcat_satcat.tsv psatcat.tsv orgs.tsv ucs.txt>"""
import csv,json,sys,re,collections,os,datetime
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/sat'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data','spacebank')
os.makedirs(OUT,exist_ok=True)
def tsv(f):
    L=open(f,encoding='utf-8',errors='replace').read().split('\n');h=[x.lstrip('#').strip() for x in L[0].split('\t')];rows=[]
    asof=''
    for l in L[1:]:
        if l.startswith('# Updated'):asof=l[10:].strip()
        if not l or l.startswith('#'):continue
        p=l.split('\t');rows.append({h[i]:(p[i].strip() if i<len(p) else '') for i in range(len(h))})
    return rows,asof
sat=list(csv.DictReader(open(f'{D}/satcat.csv',encoding='utf-8')))
g,gasof=tsv(f'{D}/gcat_satcat.tsv');ps,_=tsv(f'{D}/psatcat.tsv');orgs,_=tsv(f'{D}/orgs.tsv')
G={r['Satcat'].lstrip('0'):r for r in g if r['Satcat'] and r['Satcat'].isdigit() or r['Satcat'].strip().isdigit()}
P={r['JCAT']:r for r in ps}
ORG={r['Code']:r for r in orgs}
ucs={}
try:
    rows=[l.rstrip('\n').split('\t') for l in open(f'{D}/ucs.txt',encoding='latin-1')]
    hh=rows[0]
    ix={k:hh.index(k) for k in hh if k}
    for r in rows[1:]:
        try:n=str(int(float(r[ix['NORAD Number']])))
        except:continue
        ucs[n]={'op':r[ix['Operator/Owner']].strip(),'users':r[ix['Users']].strip(),'purpose':r[ix['Purpose']].strip(),'life':r[ix['Expected Lifetime (yrs.)']].strip() if 'Expected Lifetime (yrs.)' in ix else ''}
except Exception as e:print('ucs fail',e)
def fnum(x):
    try:return float(x.replace('?','').strip())
    except:return None
CON=[('Starlink','starlink'),('OneWeb','oneweb'),('Iridium','iridium'),('Globalstar','globalstar'),('Orbcomm','orbcomm'),('Kuiper|Amazon Leo','amazon'),('Qianfan|Thousand Sails|SpaceSail','qianfan'),('Guowang|SatNet','guowang'),('Flock|SkySat|Pelican|Planet','planet'),('Lemur|Spire','spire'),('Navstar|GPS','gps'),('Galileo','galileo'),('Glonass|GLONASS','glonass'),('Beidou|BeiDou','beidou'),('Yaogan','yaogan'),('Jilin','jilin'),('Tranche|SDA','sda'),('Telesat','telesat'),('O3b|mPOWER','o3b'),('Cosmos|Kosmos','kosmos'),('Intelsat','intelsat'),('SES','ses'),('Meteor','meteor'),('NOAA|GOES','noaa'),('Fengyun','fengyun'),('Sentinel','sentinel'),('Landsat','landsat'),('ISS|Zarya|Tianhe|Tiangong','station')]
CONRE=[(re.compile(p,re.I),k) for p,k in CON]
def con(name,prog):
    s=(prog if prog and prog!='-' else '')+' '+name
    for r,k in CONRE:
        if r.search(s):return k
    return ''
def cls(apo,per,inc,period):
    if apo is None or per is None:return ''
    if per>=35000 and apo<=36600:return 'geo'
    if apo>40000 and per>2000:return 'xhigh'
    ecc=(apo-per)/(apo+per+12742) if apo+per>0 else 0
    if apo<=2000:return 'sso' if (inc is not None and 95<=inc<=102 and apo<1500) else 'leo'
    if ecc>0.25:return 'heo'
    if apo<=35000:return 'meo'
    if apo>36600:return 'xhigh'
    return 'geo'
ST={'+':'a','P':'a','B':'a','S':'a','X':'a','-':'i','D':'i'}
def status(o):return ST.get(o,'u')
dic={k:{} for k in('own','site','op','mfr','con','cat','bus')}
def di(k,v):
    if v in('',None):return -1
    d=dic[k]
    if v not in d:d[v]=len(d)
    return d[v]
def orgname(code,short=False):
    r=ORG.get(code)
    if not r:return ''
    return r['EName'] if r.get('EName') not in('','-') else (r['Name'] if not short else r['ShortName'])
def yr(d):return int(d[:4]) if d and d[:4].isdigit() else None
out={'PAY':[],'R/B':[],'DEB':[]};allrows=[]
cat_names={}
for r in sat:
    typ=r['OBJECT_TYPE']
    decay=r['DECAY_DATE'];ly=yr(r['LAUNCH_DATE']);dy=yr(decay)
    allrows.append((typ,ly,dy,r['OWNER'],r['ORBIT_CENTER']))
    if decay or r['ORBIT_CENTER']!='EA':continue
    n=r['NORAD_CAT_ID'].lstrip('0');gr=G.get(n,{});jc=gr.get('JCAT','')
    pr=P.get(jc,{})
    apo,per,inc,pd=fnum(r['APOGEE']),fnum(r['PERIGEE']),fnum(r['INCLINATION']),fnum(r['PERIOD'])
    oc=cls(apo,per,inc,pd)
    row=[int(n),r['OBJECT_NAME'],r['OBJECT_ID'],status(r['OPS_STATUS_CODE']) if typ=='PAY' else '',di('own',r['OWNER']),r['LAUNCH_DATE'],di('site',r['LAUNCH_SITE']),oc,pd,inc,apo,per]
    if typ=='PAY':
        cat=pr.get('Category','').replace('*','').replace('?','').strip();cat=cat if cat and cat!='-' else ''
        u=ucs.get(n,{})
        op=u.get('op') or orgname(gr.get('Owner',''),True)
        mf=orgname(gr.get('Manufacturer',''),True) if gr.get('Manufacturer','')!='-' else ''
        mass=fnum(gr.get('Mass','')) if gr else None
        bus=gr.get('Bus','');bus='' if bus in('-','') else bus
        row+=[di('cat',cat),di('op',op),di('mfr',mf),mass,di('bus',bus),di('con',con(r['OBJECT_NAME'],pr.get('Program',''))),r['OPS_STATUS_CODE'],(u.get('users') or '')[:12],(u.get('purpose') or '')[:60],gr.get('Dest','') if gr.get('Dest','')!='-' else '']
        if cat:cat_names[cat]=cat_names.get(cat,0)+1
    elif typ=='R/B':
        row+=[di('mfr',orgname(gr.get('Manufacturer',''),True)),fnum(gr.get('Mass','')) if gr else None,r['RCS'] or '']
    else:
        row+=[r['RCS'] or '']
    out[typ if typ in out else 'DEB'].append(row)
inv={k:[x for x,_ in sorted(v.items(),key=lambda kv:kv[1])] for k,v in dic.items()}
meta={'asof_satcat':datetime.date.today().isoformat(),'asof_gcat':gasof,'ucs_asof':'2023-05-01','n':{k:len(v) for k,v in out.items()}}
def dump(name,obj):
    p=os.path.join(OUT,name);json.dump(obj,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print(name,os.path.getsize(p)//1024,'KB')
dump('cat_pay.json',{'meta':meta,'dict':inv,'fields':['id','name','cospar','st','own','launch','site','orb','period','inc','apo','per','cat','op','mfr','mass','bus','con','ops','users','upurpose','dest'],'rows':out['PAY']})
dump('cat_rb.json',{'meta':meta,'dict':{'own':inv['own'],'site':inv['site'],'mfr':inv['mfr']},'fields':['id','name','cospar','st','own','launch','site','orb','period','inc','apo','per','mfr','mass','rcs'],'rows':out['R/B']})
dump('cat_deb.json',{'meta':meta,'dict':{'own':inv['own'],'site':inv['site']},'fields':['id','name','cospar','st','own','launch','site','orb','period','inc','apo','per','rcs'],'rows':out['DEB']})
# ---------- aggregates ----------
A={'meta':meta}
now=datetime.date.today().year
years=list(range(1957,now+1))
inorb={y:{'PAY':0,'R/B':0} for y in years};launched={y:{'PAY':0} for y in years}
for typ,ly,dy,own,oc in allrows:
    if oc!='EA' or ly is None:continue
    if typ=='PAY':
        launched.setdefault(ly,{'PAY':0})['PAY']+=1
    if typ in('PAY','R/B'):
        for y in range(ly,(dy if dy else now+1)):
            if y in inorb and y<=now:inorb[y][typ]+=1
A['inorbit_by_year']={y:[inorb[y]['PAY'],inorb[y]['R/B']] for y in years}
A['payloads_launched_by_year']={y:launched.get(y,{'PAY':0})['PAY'] for y in years}
pay=out['PAY']
def idx(f):return ['id','name','cospar','st','own','launch','site','orb','period','inc','apo','per','cat','op','mfr','mass','bus','con','ops','users','upurpose','dest'].index(f)
I={k:idx(k) for k in['st','own','launch','orb','cat','con','mass','apo','per','period','inc','op','mfr']}
C=collections.Counter
A['totals']={'payload':len(pay),'active':sum(1 for r in pay if r[3]=='a'),'inactive':sum(1 for r in pay if r[3]=='i'),'unknown':sum(1 for r in pay if r[3]=='u'),'rocket_bodies':len(out['R/B']),'debris':len(out['DEB'])}
A['active_by_orbit']=dict(C(r[7] for r in pay if r[3]=='a'))
A['all_payload_by_orbit']=dict(C(r[7] for r in pay))
A['active_by_country']=[[inv['own'][k],v] for k,v in C(r[4] for r in pay if r[3]=='a').most_common(40)]
A['n_active_owners']=len(set(r[4] for r in pay if r[3]=='a'))
A['payload_by_country']=[[inv['own'][k],v] for k,v in C(r[4] for r in pay).most_common(40)]
A['active_by_cat']=[[inv['cat'][k] if k>=0 else '',v] for k,v in C(r[12] for r in pay if r[3]=='a').most_common()]
mat=collections.defaultdict(C)
for r in pay:
    if r[3]=='a':mat[inv['cat'][r[12]] if r[12]>=0 else ''][r[7]]+=1
A['cat_x_orbit_active']={k:dict(v) for k,v in mat.items()}
cm=collections.defaultdict(C)
for r in pay:
    if r[3]=='a':cm[inv['own'][r[4]]][inv['cat'][r[12]] if r[12]>=0 else '']+=1
top=[c for c,_ in A['active_by_country'][:12]]
A['country_x_cat_active']={c:dict(cm[c]) for c in top}
def alt(r):return r[10]
def stats(vals):
    v=sorted(x for x in vals if x is not None)
    if not v:return None
    return {'n':len(v),'min':v[0],'median':v[len(v)//2],'max':v[-1],'p10':v[len(v)//10],'p90':v[(len(v)*9)//10]}
A['orbit_stats']={}
for o in('leo','sso','meo','geo','heo','xhigh'):
    rr=[r for r in pay if r[3]=='a' and r[7]==o]
    A['orbit_stats'][o]={'apo':stats([r[10] for r in rr]),'per':stats([r[11] for r in rr]),'period':stats([r[8] for r in rr]),'inc':stats([r[9] for r in rr]),'n':len(rr)}
A['con_active']={}
for k in set(r[17] for r in pay)-{-1}:
    name=inv['con'][k];rr=[r for r in pay if r[17]==k]
    A['con_active'][name]={'total':len(rr),'active':sum(1 for r in rr if r[3]=='a'),'by_year':dict(C(int(r[5][:4]) for r in rr if r[5][:4].isdigit()))}
A['mass_by_country_active']=[]
mc=collections.defaultdict(float);mk=C()
for r in pay:
    if r[3]=='a' and r[15]:mc[inv['own'][r[4]]]+=r[15];mk[inv['own'][r[4]]]+=1
A['mass_by_country_active']=[[k,round(v),mk[k]] for k,v in sorted(mc.items(),key=lambda x:-x[1])[:15]]
ages=[now-int(r[5][:4]) for r in pay if r[3]=='a' and r[5][:4].isdigit()]
A['active_age']=stats(ages)
A['launch_year_active']=dict(C(int(r[5][:4]) for r in pay if r[3]=='a' and r[5][:4].isdigit()))
A['launch_by_year_country']={}
yc=collections.defaultdict(C)
for r in pay:
    if r[5][:4].isdigit() and int(r[5][:4])>=2000:yc[int(r[5][:4])][inv['own'][r[4]]]+=1
A['launch_by_year_country']={y:dict(c) for y,c in yc.items()}
A['debris_by_country']=[[inv['own'][k],v] for k,v in C(r[4] for r in out['DEB']).most_common(10)]
A['rb_by_country']=[[inv['own'][k],v] for k,v in C(r[4] for r in out['R/B']).most_common(10)]
A['iran']={'active':sum(1 for r in pay if r[3]=='a' and inv['own'][r[4]] in('IRAN','IR')),'payload':sum(1 for r in pay if inv['own'][r[4]] in('IRAN','IR'))}
dump('agg.json',A)
print(A['totals'],A['active_by_orbit'],A['orbit_stats']['meo']['apo'],cat_names and sorted(cat_names.items(),key=lambda x:-x[1])[:12])
