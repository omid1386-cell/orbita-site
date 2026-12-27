import json,os,time,subprocess
off=0
while off<8300:
    f='p%d.json'%off
    if os.path.exists(f) and os.path.getsize(f)>1000:
        try:
            d=json.load(open(f));
            if 'results' in d: off+=100;continue
        except: pass
    r=subprocess.run(['curl','-s','-m','90','-w','%{http_code}','-o',f,'https://ll.thespacedevs.com/2.2.0/launch/?limit=100&offset=%d&mode=normal&ordering=net'%off],capture_output=True,text=True)
    code=r.stdout.strip()
    try: ok=code=='200' and 'results' in json.load(open(f))
    except: ok=False
    if ok: off+=100;print(off,flush=True);continue
    msg=open(f).read()[:200] if os.path.exists(f) else ''
    print('retry',off,code,msg,flush=True)
    time.sleep(60 if code=='429' else 10)
print('DONE',flush=True)
