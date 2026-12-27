import json,collections,openpyxl
from openpyxl.styles import Font,PatternFill,Alignment
m=json.load(open('merged.json'));rows=m['rows'];gaps=m['gaps']
RR={r['id']:r for r in rows}
alias={'Hammaguir':'hammaguir','Sea Launch':'sea-launch','Haiyang Oriental Spaceport':'haiyang','Pacific Missile Range':None}
ng=[]
for g in gaps:
    hit=[v for k,v in alias.items() if g['name'].startswith(k) and v]
    if hit:
        r=RR[hit[0]];r['src'].append(g['src'])
        if g['src']=='SpaceStats':r['ss']=g['orbital'];r['ss_first']=g['first'];r['ss_last']=g['last']
        if g['src']=='LL2':r['ll2']=g.get('total');r['ll2_orb']=g['orbital'];r['note']+='LL2: مختصات این مکان با داده‌ی دیگر ناهمخوان است؛ '
    else: ng.append(g)
gaps=ng
CL={'A':'الف · کامل','B':'ب · سبک (تاریخی/غیرفعال)','C':'ج · در دست ساخت/برنامه‌ریزی','D':'د · فقط زیرمداری/آزمون','F':'و · پلتفرم متحرک','Z':'ز · تأییدنشده','H':'ح · خلأ (جدید)'}
MOB={'sea-launch','haiyang'};TEST={'mcgregor','stennis'};PLAN={'chabahar','biak','malbusca'}
out=[]
for r in rows:
    orb=r['ss'] if r['ss'] is not None else r['ll2_orb'];last=r['ss_last'];n=len(set(r['src']))
    if r['id']=='hainan-commercial': c='A';r['note']+='منبع بیرونی جدا ندارد (Space Stats آن را زیر ونچانگ می‌شمارد)؛ ';orb=None
    elif r['id'] in MOB: c='F'
    elif r['id'] in TEST: c='D'
    elif r['id'] in PLAN: c='C'
    elif n==1 and not orb: c='Z'
    elif orb and orb>0 and last and last>='2016-01-01':
        c='A'
        if r['kb_status']!='active': r['note']+='وضعیت کی‌بان (%s) با آخرین پرتاب %s ناهمخوان است؛ '%(r['kb_status'],last)
    elif r['kb_status'] in ('planned','under_construction'): c='C'
    elif orb and orb>0: c='B'
    else: c='D'
    r['cls']=c;r['orb']=orb;out.append(r)
cnt=collections.Counter(r['cls'] for r in out);print(cnt)
def gsug(g):
    nm=g['name']
    if g['src']=='SpaceStats':
        if any(x in nm for x in ('Sea','Barents')):return 'و','پلتفرم متحرک/دریایی — نوع جدا'
        return 'ح→ب','پرتاب مداری ثبت‌شده؛ شناسنامهٔ سبک (بررسی منبع دوم)'
    if g['src']=='LL2':
        if 'Air launch' in nm:return 'و','گروه پرتاب هوایی (نه پایگاه ثابت)'
        return 'ح→ب','پرتاب مداری؛ شناسنامهٔ سبک (احتمالاً هم‌مکان با Kauai)'
    n=g.get('wiki_launches') or 0
    if any(k in nm for k in ('Maine Spaceport','Nova Scotia')):return 'ح→ج','برنامه‌ریزی‌شده/محدود؛ سبک'
    if n>=50 or any(k in nm for k in ('Poker Flat','Peenem','Natal','Churchill','Nevada')):return 'ح→د','زیرمداری با سابقهٔ مهم؛ سبک'
    return 'ح→د✗','زیرمداری/تاریخی کم‌اهمیت؛ پیشنهاد: ثبت نشود (با تأیید شما)'
wb=openpyxl.Workbook();H=PatternFill('solid',fgColor='0B3B3B');hf=Font(bold=True,color='FFFFFF')
def sheet(ws,head,data,widths):
    ws.sheet_view.rightToLeft=True;ws.append(head)
    for c in ws[1]:c.fill=H;c.font=hf;c.alignment=Alignment(horizontal='center')
    for d in data:ws.append(d)
    for i,w in enumerate(widths):ws.column_dimensions[openpyxl.utils.get_column_letter(i+1)].width=w
    ws.freeze_panes='A2';ws.auto_filter.ref=ws.dimensions
ws=wb.active;ws.title='خلاصه';ws.sheet_view.rightToLeft=True
ws.append(['گام ۱ — جدول مرجع پایگاه‌های پرتاب · ۱۴۰۵/۱۰/۰۵']);ws['A1'].font=Font(bold=True,size=14)
ws.append(['منابع: کی‌بان (۷۹ رکورد)، Space Stats (۴۶)، LL2 (۵۳ مکان / ۲۴۳ سکو)، Wikipedia (۱۲۵ ردیف)']);ws.append([])
ws.append(['دسته (پایگاه‌های موجود در کی‌بان پس از ادغام سکوها)','تعداد'])
for k in 'ABCDFZ':ws.append([CL[k],cnt[k]])
ws.append(['ه · سکوهای ادغام‌شده زیر پایگاه مادر',sum(len(r['pads']) for r in out)]);ws.append(['جمع پایگاه‌های مادر',len(out)])
gc=collections.Counter(gsug(g)[0] for g in gaps);ws.append([]);ws.append(['خلأها (در منابع هست، در کی‌بان نیست)','تعداد'])
for k,v in gc.items():ws.append([k,v])
ws.append([]);ws.append(['معیار شمارش: «مداری» از Space Stats و LL2. شمار کی‌بان معیار نامشخص دارد و در برگهٔ «ناهمخوانی» آمده.'])
ws.column_dimensions['A'].width=62;ws.column_dimensions['B'].width=14
d=[]
for r in sorted(out,key=lambda r:(r['cls'],-(r['orb'] or 0))):
    kb=r['kb_total'];diff='ناهمخوان' if (r['orb'] is not None and kb is not None and abs(kb-r['orb'])>max(5,0.05*r['orb'])) else ''
    d.append([CL[r['cls']],r['id'],r['name_fa'],r['name_en'],r['country'],r['lat'],r['lon'],r['kb_status'],kb,r['kb_rows'],r['ss'],r['ll2_orb'],r['orb'],r['ss_first'],r['ss_last'],'، '.join(sorted(set(r['src']))),len(set(r['src'])),'، '.join(r['pads']),diff,r['note']])
sheet(wb.create_sheet('مرجع پایگاه‌ها'),['دسته','شناسه','نام فارسی','نام انگلیسی','کشور','عرض','طول','وضعیت (کی‌بان)','پرتاب در کی‌بان','ردیف پرتاب در کی‌بان','مداری Space Stats','مداری LL2','مداری (نهایی)','اولین پرتاب','آخرین پرتاب','منابع','تعداد منبع','سکوهای ادغام‌شده','تطبیق','یادداشت'],d,[24,18,28,30,14,9,9,14,12,12,12,12,12,12,12,28,8,22,12,40])
dg=[[*gsug(g),g['src'],g['name'],g['country'],g['lat'],g['lon'],g.get('orbital'),g.get('wiki_launches'),g.get('first'),g.get('last')] for g in gaps]
sheet(wb.create_sheet('خلأها'),['کد','پیشنهاد','منبع','نام','کشور','عرض','طول','پرتاب مداری','پرتاب (Wikipedia)','اولین','آخرین'],dg,[10,52,12,50,16,10,10,12,14,18,12])
cx=[[r['id'],r['name_en'],r['kb_total'],r['orb'],r['ss'],r['ll2_orb']] for r in out if r['orb'] is not None and r['kb_total'] is not None and abs(r['kb_total']-r['orb'])>max(5,0.05*r['orb'])]
sheet(wb.create_sheet('ناهمخوانی شمارش'),['شناسه','نام','کی‌بان','مداری بیرونی','Space Stats','LL2'],cx,[18,34,12,16,14,12])
wb.save('/home/claude/out/جدول-مرجع-پایگاه-های-پرتاب-گام-اول.xlsx')
json.dump({'rows':out,'gaps':gaps},open('final.json','w'),ensure_ascii=False,default=str)
print(len(cx),gc);print([ (r['id'],r['cls']) for r in out if r['cls'] in 'ABFZ'])
print(cx)
