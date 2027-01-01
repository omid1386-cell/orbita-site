import openpyxl,json,re,glob,collections,sys
U='/mnt/user-data/uploads/'
FILES=[U+'9b657deb-orbita_master_all_work.xlsx',U+'b0dc4605-keyban_filled_final_v4.xlsx']
FA=str.maketrans('۰۱۲۳۴۵۶۷۸۹٫٬','0123456789.,')
def dig(s): return str(s).translate(FA)
def year_of(s):
    m=re.search(r'(1[5-9]\d\d|20[0-3]\d)',dig(s)); return int(m.group(1)) if m else None
def urls(s): return re.findall(r'https?://[^\s;|,،؛)]+',str(s or ''))
def mkurl(u):
    u=str(u).strip().split()[0].rstrip('.,;')
    return u if u.startswith('http') else 'https://'+u
PERSIAN_FLAGS=('غیرقابل','یافت نشد','تأییدنشده','نامعلوم')
rec=collections.defaultdict(lambda: {'fields':{},'src':set(),'notes':[],'sheets':set()})
def put(i,f,v,sheet,conf=None,src=None):
    if v in (None,'','—','-'): return
    r=rec[i];r['sheets'].add(sheet)
    if f in r['fields'] and r['fields'][f]['value']!=v: r['notes'].append(f'تکرار فیلد {f} در {sheet}')
    r['fields'][f]={'value':v,'conf':conf}
    for u in (src or []): r['src'].add(u)
for fn in FILES:
    wb=openpyxl.load_workbook(fn,data_only=True)
    for ws in wb:
        if ws.title in('README','notes'):continue
        rows=list(ws.iter_rows(values_only=True))
        if ws.title=='launch_fields_long':
            for b,i,f,v,conf,su,sn,_ in rows[1:]:
                names=re.sub(r'\(.*?\)','',str(f))[2:].strip() if re.match(r'^[A-Z](,[A-Z])*\s',str(f)) else str(f)
                fs=[x.strip() for x in re.split(r'[ ,]+',re.sub(r'^[A-Z](,[A-Z])*\s*','',re.sub(r'\(.*?\)','',str(f)))) if x.strip()]
                if str(f).startswith('N,P,R') or str(f).startswith('N,R'): fs=['parent_or_owner','products','partners'] if 'P' in str(f)[:5] else ['parent_or_owner','partners']
                for ff in (fs or [names]): put(i,ff,v,'launch_long',conf,urls(su))
            continue
        h=[str(x) for x in rows[0]]
        for r in rows[1:]:
            if not r[0]: continue
            d=dict(zip(h,r));i=d.pop('شناسه');d.pop('نام (EN)',None)
            su=[];note=None
            for k in list(d):
                if k.startswith('منبع'): su=urls(d.pop(k))
                elif k.startswith('اطمینان'): note=d.pop(k)
            for k,v in d.items(): put(i,k,v,ws.title,None,su)
            if note: rec[i]['notes'].append(str(note))
# app data index
app={};catof={}
for f in glob.glob('/home/claude/omid1386-cell/orbita-site/data/companies_*.json'):
    for x in json.load(open(f)):
        if f.endswith('_map.json') or 'companies_military' in f: continue
        app[x['id']]=x
issues=[];out={}
for i,r in rec.items():
    flds={};flags=[]
    a=app.get(i)
    if not a: flags.append('id در اپ نیست')
    for k,o in r['fields'].items():
        v=o['value'];s=str(v)
        if any(p in s for p in PERSIAN_FLAGS) and len(s)<60:
            flags.append(f'{k}: «{s}» (خالی ثبت می‌شود)');continue
        if k=='founded':
            y=year_of(v)
            if not y: flags.append(f'founded بدون سال: {s[:40]}');continue
            nv={'year':y}
            if re.search(r'[≈~]|استنباط|اطمینان کم|غیررسمی',s): nv['uncertain']=True
            if len(s)>6: nv['note']=s
            if a and a.get('founded') and int(a['founded'])!=y: flags.append(f'founded {y} ≠ اپ {a["founded"]}')
            flds[k]=nv
        elif k=='website':
            u=mkurl(v) if re.search(r'[\w-]+\.[a-z]{2,}',s) else None
            if u: flds[k]=u
            else: flags.append(f'website نامعتبر: {s[:40]}')
        elif k=='employees':
            s2=dig(s);m=re.search(r'(\d[\d,]*)\s*(?:[-–تا]+\s*(\d[\d,]*))?',s2)
            if not m: flags.append(f'employees نامفهوم: {s[:40]}');continue
            c=int(m.group(1).replace(',',''));e={'count':c,'text':s}
            if m.group(2): e['max']=int(m.group(2).replace(',',''))
            e['year']=year_of(s[len(m.group(0)):]);
            if not e['year'] or e['year']<2022: flags.append(f'employees قدیمی/بی‌سال: {s[:50]}')
            flds[k]=e
        else:
            flds[k]=v
    bad=[u for u in r['src'] if re.search(r'wikipedia\.com|//www\.en\.|\.cmo/',u)]
    for u in bad: flags.append('لینک مشکوک: '+u)
    for n in r['notes']:
        if re.search(r'پیش از انتشار|بازبینی|تطبیق|اختلاف|ناسازگار|قدیمی|اطمینان کم|کم',n): flags.append('یادداشت: '+n[:140])
    conf=[o['conf'] for o in r['fields'].values() if o['conf']]
    if 'کم' in conf: flags.append('اطمینان کم در برخی فیلدها')
    out[i]={'fields':flds,'sources':sorted(r['src']),'sheets':sorted(r['sheets']),'flags':flags,'in_app':bool(a),'cat':(a or {}).get('cat')}
json.dump(out,open('/home/claude/out/merge3/normalized.json','w'),ensure_ascii=False,indent=1)
print(len(out),'orgs; in app',sum(v['in_app'] for v in out.values()))
c=collections.Counter(f for v in out.values() for f in v['fields']);print(c)
print('with flags',sum(1 for v in out.values() if v['flags']))
for i,v in out.items():
    if v['flags']: print(i,'|','; '.join(v['flags'])[:260])
