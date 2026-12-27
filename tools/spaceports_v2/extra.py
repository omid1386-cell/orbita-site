"""Builds data/sites_extra_v70.json: launch-site records not present in data/sites.json (bot-safe, separate file)."""
import json
idx=json.load(open('data/spaceports_v2/index.json'));P=json.load(open('data/spaceports_v2/profiles.json'))
have={s['id'] for s in json.load(open('data/sites.json'))}
CA={'Russia':'روسیه','China':'چین','United States':'الولايات المتحدة','Germany':'ألمانيا','Canada':'كندا','Greece':'اليونان','Spain':'إسبانيا','Brazil':'البرازيل','Argentina':'الأرجنتين'}
out=[]
for s in idx:
    i=s['id']
    if i in have or i=='air-launch-air-launched-rockets': continue
    p=P.get(i,{})
    en=p.get('en') or s['name_en']
    rec=dict(id=i,en=en,fa=p.get('fa') or s['name_fa'] or en,ar=p.get('ar') or en,country=s['country'],country_fa=p.get('country_fa') or s['country'],
      country_ar=CA.get(s['country'],s['country']),lat=s['lat'],lon=s['lon'],coordinates_precision='reference_location',
      coordinate_role='launch_site',op=p.get('op') or '',status=p.get('status') or ('inactive' if not s['last'] else 'active'),
      first=p.get('first') or (int(s['first'][:4]) if s.get('first') else None),pads='',rockets=[],launches=[],infra=[],
      en_d=p.get('en_d',''),fa_d=p.get('fa_d',''),ar_d=p.get('ar_d') or p.get('en_d',''),has_photo=False,
      stats_total=s['orbital'],stats_asof=s['as_of'],source='Launch Library 2',v2=True)
    out.append(rec)
json.dump(out,open('data/sites_extra_v70.json','w'),ensure_ascii=False,indent=1)
print(len(out),[r['id'] for r in out])
