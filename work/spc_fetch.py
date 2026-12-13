"""Offline FEST inventory and throttled retrieval of public SPCs, never patient driven."""
import argparse, datetime as dt, hashlib, json, re, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from adverse_sync import NoRedirect, ALLOWED, W

def key(url):
    return hashlib.sha256(url.encode('ascii')).hexdigest()

def save(path,obj):
    tmp=path.with_suffix('.part')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    tmp.replace(path)

def inventory(meds):
    groups={}
    for p in meds:
        if p['spc'] and not p['withdrawn']:
            groups.setdefault(p['spc'],[]).append(p['id'])
    return groups

def pull(meds, folder, limit=0, days=28, duration=0, conditional=False):
    folder.mkdir(parents=True,exist_ok=True)
    groups=inventory(meds)
    save(folder/'sources.json',groups)
    today=dt.date.today()
    hosts={}; queue=[]
    for url,ids in groups.items():
        if not ALLOWED.fullmatch(url):continue
        stem=key(url)
        path=folder/(stem+'.json')
        old=json.loads(path.read_text(encoding='utf8')) if path.exists() else {}
        age=(today-dt.date.fromisoformat(old.get('date','2000-01-01'))).days
        if 0<=age<days and old.get('state')=='ok' and (folder/(stem+'.pdf')).exists():continue
        host=url.split('/')[2]
        hosts[host]=dict(lock=threading.Lock(),after=0,stopped=False) if host not in hosts else hosts[host]
        queue.append((0 if not old else 1,-len(ids),url,host,path,old))
    queue.sort()
    if limit:queue=queue[:limit]
    print('References',len(groups),'pending',len(queue),flush=True)
    start=time.monotonic()
    def fetch(job):
        _,_,url,host,path,old=job
        slot=hosts[host]
        with slot['lock']:
            if slot['stopped'] or (duration and time.monotonic()-start>duration):return 'deferred'
            time.sleep(max(0,slot['after']-time.monotonic()))
            if slot['stopped']:return 'deferred'
            slot['after']=time.monotonic()+(9 if host=='www.ema.europa.eu' else 0.5)
        headers={'User-Agent':'IMM-Kompass-SPC/1.0 (+https://anadtaiy.github.io/imm-kompass/)'}
        pdf=path.with_suffix('.pdf')
        if old.get('state')=='ok' and (conditional or pdf.exists()):
            if old.get('etag'):headers['If-None-Match']=old['etag']
            if old.get('modified'):headers['If-Modified-Since']=old['modified']
        try:
            req=urllib.request.Request(url,headers=headers)
            with urllib.request.build_opener(NoRedirect()).open(req,timeout=16) as r:
                data=r.read(20*1024*1024+1)
                if not data.startswith(b'%PDF-') or len(data)>20*1024*1024:raise ValueError('PDF')
                meta=dict(state='ok',sha256=hashlib.sha256(data).hexdigest(),etag=r.headers.get('ETag'),modified=r.headers.get('Last-Modified'))
                temp=pdf.with_suffix('.partial')
                temp.write_bytes(data)
                temp.replace(pdf)
        except urllib.error.HTTPError as e:
            if e.code==304 and conditional:meta={'state':'unchanged'}
            elif e.code==304 and pdf.exists():meta=old
            else:
                if e.code in (429,403,503):slot['stopped']=True
                meta={'state':str(e.code)}
        except Exception as e:
            meta={'state':type(e).__name__}
        meta.update(date=today.isoformat(),url=url)
        save(path,meta)
        return meta['state']
    from collections import Counter
    status=Counter()
    with ThreadPoolExecutor(max_workers=5) as pool:
        for n,state in enumerate(pool.map(fetch,queue),1):
            status[state]+=1
            if n%250==0:print(n,dict(status),flush=True)
    print('Finished',dict(status),flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('cache',type=Path)
    p.add_argument('--limit',type=int,default=0)
    p.add_argument('--days',type=int,default=28)
    p.add_argument('--seconds',type=int,default=0)
    args=p.parse_args()
    pull(json.loads((W/'catalog/catalog.json').read_text(encoding='utf8'))['meds'],args.cache,args.limit,args.days,args.seconds)
