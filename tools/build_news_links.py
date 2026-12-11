#!/usr/bin/env python3
"""RASPEHR F: bounded RSS ingestion + cautious entity-name suggestions.

No invented stories, no direct end-user API requests. Existing output is preserved
on feed errors; unreviewed name matches are labelled as suggestions, never facts.
"""
import argparse
import csv
import datetime as dt
import email.utils
import hashlib
import html
from html.parser import HTMLParser
import ipaddress
import json
import pathlib
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONFIG = ROOT / 'data/news_sources_v1.json'
REVIEWS = ROOT / 'data/news_link_reviews_v1.json'
OUTPUT = ROOT / 'data/news_links_v1.json'
REVIEW_QUEUE = ROOT / 'data/news_review_queue_v1.csv'
GRAPH = ROOT / 'data/verified_relations.json'
MISSIONS = ROOT / 'data/mission_bank_v1.json'
SITES = ROOT / 'data/sites.json'
MAX_BYTES = 3_000_000
MAX_ARTICLES = 240
MAX_DAYS = 240
AGENT = 'RASPEHR-NewsSync/1.0 (+https://orbita-site.onrender.com)'
STOP_ALIASES = {
    'space','satellite','launch','mission','agency','company','cosmos',
    'space agency','rocket','program','project','iran','china','usa',
    'ایران','چین','روسیه','پرتاب','ماهواره','فضا','موشک','مرکز فضایی',
    'کشور','پایگاه','سازمان فضایی','مأموریت','پروژه'
}

class Text(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]
    def handle_data(self, value): self.parts.append(value)

def clean_html(value):
    p=Text(); p.feed(value or '')
    return re.sub(r'\s+', ' ', html.unescape(' '.join(p.parts))).strip()[:550]

def norm(value):
    text = str(value or '').casefold().translate(str.maketrans({'ي':'ی','ى':'ی','ك':'ک','‌':' ','ـ':' ','أ':'ا','إ':'ا'}))
    text = re.sub(r'[^\w\u0600-\u06ff]+', ' ', text, flags=re.UNICODE)
    return ' '.join(text.split())

def known_alias(value):
    val=norm(value)
    if not val or val in STOP_ALIASES or val.isdecimal():return None
    parts=val.split()
    SHORT_UNIQUE={'nasa','esa','isro','jaxa','casc','ula','ناسا','ایسرو','جاکسا','spacex','starlink','ariane'}
    if len(val)<6 and val not in SHORT_UNIQUE:return None
    if len(parts)==1 and len(val)<8 and val not in SHORT_UNIQUE:return None
    if val.startswith('the ') or len(parts)>9:return None
    return val

def canonical(url,domains):
    try:
        parsed=urllib.parse.urlsplit(url.strip())
        host=(parsed.hostname or '').lower().rstrip('.')
        if parsed.scheme != 'https' or host not in domains or parsed.username or parsed.password or parsed.port not in (None,443):return ''
        ipaddress.ip_address(host)
        return ''
    except ValueError: pass
    except Exception: return ''
    # strip tracking and fragments; retain functional query params
    qs=urllib.parse.parse_qsl(parsed.query,keep_blank_values=True)
    qs=[(k,v) for k,v in qs if not k.lower().startswith(('utm_','fbclid','gclid'))]
    return urllib.parse.urlunsplit(('https',host,parsed.path or '/',urllib.parse.urlencode(qs),'')).rstrip('/')

def parse_date(raw):
    if not raw:return ''
    try:
        date=email.utils.parsedate_to_datetime(raw)
        return date.astimezone(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
    except (ValueError,TypeError,OverflowError):
        try:return dt.datetime.fromisoformat(raw.replace('Z','+00:00')).astimezone(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
        except Exception:return ''

def child_text(item,key):
    for c in item:
        if c.tag.rsplit('}',1)[-1] == key:return ''.join(c.itertext()).strip()
    return ''

def parse_rss(xml_data,source):
    if len(xml_data)>MAX_BYTES:raise ValueError('Feed exceeds size limit')
    root=ET.fromstring(xml_data)
    entries=[e for e in root.iter() if e.tag.rsplit('}',1)[-1] in ('item','entry')]
    if len(entries)>500:raise ValueError('Unexpected number of feed items')
    out=[]; domains={x.lower() for x in source['domains']}
    for item in entries:
        title=clean_html(child_text(item,'title'))[:240]
        url=child_text(item,'link')
        if not url:
            for c in item:
                if c.tag.rsplit('}',1)[-1]=='link':url=c.attrib.get('href','');break
        url=canonical(url,domains)
        if not title or not url:continue
        published=parse_date(child_text(item,'pubDate') or child_text(item,'published') or child_text(item,'updated'))
        if not published:continue  # no invented date
        desc=clean_html(child_text(item,'description') or child_text(item,'summary'))
        out.append({'id':'news:'+hashlib.sha256(url.encode()).hexdigest()[:20],
                    'title':title,'url':url,'published_utc':published,
                    'summary':desc,'source_id':source['id'],'source_name':source['name']})
    return out

def read_json(path,default):
    try:return json.loads(path.read_text(encoding='utf8'))
    except FileNotFoundError:return default

def entity_registry():
    graph=read_json(GRAPH,{})
    missions=read_json(MISSIONS,{})
    sites=read_json(SITES,[])
    reg=defaultdict(set)
    def add(key,names):
        for name in names:
            alias=known_alias(name)
            if alias:reg[alias].add(key)
    for n in graph.get('nodes',[]):
        kind=n.get('kind')
        if kind=='map_entity':key='map_entity:'+str(n['id'])
        elif kind=='launch_site':key='site:'+str(n.get('site_id') or n['id'].removeprefix('site:'))
        elif kind=='mission':
            mid=n.get('catalogue_id')
            if not mid:continue
            key='mission:'+str(mid)
        else:continue
        add(key,[n.get('fa'),n.get('en'),n.get('ar')])
    for n in missions.get('records',[]):
        names=n.get('name',{})
        add('mission:'+str(n['id']),[names.get('fa'),names.get('en'),names.get('ar')])
    for n in sites:
        add('site:'+str(n['id']),[n.get('fa'),n.get('en'),n.get('ar')])
    # The cumulative patch ZIP contains only changed data files. In the real
    # repository the original category slices remain; discover them at refresh
    # time rather than limiting suggestions to the curated 86-node graph.
    for path in sorted((ROOT/'data').glob('companies_*.json')):
        if path.name.endswith('_map.json'):continue
        rows=read_json(path,[])
        if isinstance(rows,dict):rows=rows.get('companies',rows.get('records',[]))
        if not isinstance(rows,list):continue
        for n in rows:
            if isinstance(n,dict) and n.get('id'):
                add('map_entity:'+str(n['id']),[n.get('fa'),n.get('en'),n.get('ar')])
    recoveries=read_json(ROOT/'data/recovery_sites.json',[])
    if isinstance(recoveries,dict):recoveries=recoveries.get('sites',recoveries.get('recoveries',[]))
    for n in recoveries if isinstance(recoveries,list) else []:
        if isinstance(n,dict) and n.get('id'):
            add('recovery:'+str(n['id']),[n.get('fa'),n.get('en'),n.get('ar')])
    return {alias:next(iter(ids)) for alias,ids in reg.items() if len(ids)==1}

def match_news(article,registry):
    title=norm(article['title']); matches=[]
    for alias,key in registry.items():
        if re.search(r'(?<!\w)'+re.escape(alias)+r'(?!\w)',title):
            matches.append((alias,key))
    # A long matched alias should win over its shorter subsumed aliases.
    matches.sort(key=lambda p:-len(p[0])); chosen=[]
    for alias,key in matches:
        if any(alias in bigger and key==other for bigger,other in chosen):continue
        if key not in [p[1] for p in chosen]:chosen.append((alias,key))
    # Avoid one story being sprayed across dozens of unrelated entities.
    if len(chosen)>4:return []
    return [{'entity_key':key,'status':'suggested','match_text':alias} for alias,key in chosen]

def fetch(source):
    url=source['feed_url']
    parsed=urllib.parse.urlsplit(url)
    if canonical(url,{x.lower() for x in source['domains']})=='':raise ValueError('Unapproved feed host')
    class SafeRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,request,fp,code,msg,headers,new_url):
            if not canonical(new_url,{x.lower() for x in source['domains']}):
                raise ValueError('Feed redirects outside allowlist')
            return super().redirect_request(request,fp,code,msg,headers,new_url)
    req=urllib.request.Request(url,headers={'User-Agent':AGENT,'Accept':'application/rss+xml, application/atom+xml, application/xml, text/xml'})
    opener=urllib.request.build_opener(SafeRedirect())
    with opener.open(req,timeout=18) as response:
        final=response.url
        if canonical(final,{x.lower() for x in source['domains']})=='':raise ValueError('Redirected to unapproved host')
        data=response.read(MAX_BYTES+1)
    return parse_rss(data,source)

def build(now=None, fetcher=fetch, apply=False):
    now=now or dt.datetime.now(dt.timezone.utc)
    conf=read_json(CONFIG,{'sources':[]})
    reviewed=read_json(REVIEWS,{'approved':[],'rejected':[]})
    old=read_json(OUTPUT,{'articles':[],'links':[]})
    articles={a['id']:a for a in old.get('articles',[]) if isinstance(a,dict) and a.get('id') and a.get('url')}
    errors=[]; updated=0
    for src in conf.get('sources',[]):
        if not src.get('enabled'):continue
        try:
            news=fetcher(src)
            for a in news:articles[a['id']]=a
            updated+=1
        except Exception as error:
            errors.append({'source_id':src.get('id','?'),'error_type':type(error).__name__})
    cutoff=now-dt.timedelta(days=MAX_DAYS)
    keep=[]
    for a in articles.values():
        try:pub=dt.datetime.fromisoformat(a['published_utc'].replace('Z','+00:00'))
        except (ValueError,KeyError):continue
        if cutoff<=pub<=now+dt.timedelta(days=1) and canonical(a['url'],{d for s in conf.get('sources',[]) for d in s.get('domains',[]) }):keep.append(a)
    keep=sorted(keep,key=lambda x:(x['published_utc'],x['id']),reverse=True)[:MAX_ARTICLES]
    keep_ids={a['id'] for a in keep}; registry=entity_registry()
    links={}
    rejected={(e['article_id'],e['entity_key']) for e in reviewed.get('rejected',[]) if 'article_id' in e and 'entity_key' in e}
    for art in keep:
        for match in match_news(art,registry):
            k=(art['id'],match['entity_key'])
            if k not in rejected: links[k]={'article_id':k[0],'entity_key':k[1],**match}
    for e in reviewed.get('approved',[]):
        key=(e.get('article_id'),e.get('entity_key'))
        if key[0] in keep_ids and re.fullmatch(r'(mission|site|map_entity|recovery):[\w:.-]{1,128}',str(key[1])):
            links[key]={'article_id':key[0],'entity_key':key[1],'status':'reviewed','match_text':'editorial'}
    # Keep previous success timestamp when upstream fails; never pretend a failed fetch succeeded.
    output={'schema_version':1,'generated_at_utc':now.isoformat(timespec='seconds').replace('+00:00','Z'),
            'last_successful_fetch_utc':now.isoformat(timespec='seconds').replace('+00:00','Z') if updated else old.get('last_successful_fetch_utc',''),
            'sources_active':len([s for s in conf.get('sources',[]) if s.get('enabled')]),
            'sources_succeeded':updated,'source_errors':errors,
            'articles':keep,'links':sorted(links.values(),key=lambda x:(x['entity_key'],x['article_id']))}
    if apply:
        OUTPUT.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        article_lookup={a['id']:a for a in keep}
        with REVIEW_QUEUE.open('w',encoding='utf-8-sig',newline='') as f:
            w=csv.writer(f)
            w.writerow(['article_id','article_title','published_utc','entity_key','matched_alias','article_url','action'])
            for e in output['links']:
                if e['status']!='suggested':continue
                a=article_lookup[e['article_id']]
                w.writerow([a['id'],a['title'],a['published_utc'],e['entity_key'],e['match_text'],a['url'],'review'])
    return output

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--apply',action='store_true');args=p.parse_args()
    result=build(apply=args.apply)
    print('articles:',len(result['articles']),'links:',len(result['links']),
          'successful feeds:',result['sources_succeeded'],'errors:',result['source_errors'])
