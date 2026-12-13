"""Refresh a bounded part of the index in the local maintenance job."""
import json
import datetime as dt
import tempfile
import sys
from pathlib import Path
from spc_fetch import inventory, pull, save, W, key, ALLOWED
from spc_index import VERSION, TERMS, compile_one
from adverse_sync import reviewed

def load(path):
    return json.loads(path.read_text(encoding='utf8')) if path.exists() else {}

def fresh(row,today,days):
    if row.get('version')!=VERSION or not row.get('sha256'):return False
    return 0 <= (today-dt.date.fromisoformat(row['date'])).days < days

def queue(groups,records,today):
    # Separate budgets prevent a throttled service from blocking the other.
    pinned={r['url'] for r in reviewed()}
    def priority(url):
        row=records.get(url,{})
        return (row.get('attempt') or row.get('date',''),row.get('date',''),url not in pinned,-len(groups[url]),url)
    def due(url):
        row=records.get(url,{})
        # A bulk seed checked on one day would otherwise expire faster than
        # the daily budget can renew it. Stagger the initial checks only.
        days=26 if row.get('attempt') else 5+int(key(url)[:8],16)%22
        return not fresh(row,today,days) and row.get('attempt')!=today.isoformat()
    for prefix,limit in [('https://produktinformasjon.legemiddelsok.no/',160),('https://www.ema.europa.eu/',42)]:
        urls=[u for u in groups if u.startswith(prefix) and ALLOWED.fullmatch(u) and
              due(u)]
        attempted=sum(records.get(u,{}).get('attempt')==today.isoformat() for u in groups if u.startswith(prefix))
        yield sorted(urls,key=priority)[:max(0,limit-attempted)]

def refresh(meds,store,today,groups=None):
    if groups is None:groups=inventory(meds)
    records=load(store)
    removed=records.keys()-groups.keys()
    for u in removed:del records[u]
    if removed:save(store,records)
    counters=dict(removed=len(removed),unchanged=0,parsed=0,failed=0)
    for urls in queue(groups,records,today):
        if not urls:continue
        with tempfile.TemporaryDirectory(prefix='imm-spc-') as tmp:
            folder=Path(tmp)
            for u in urls:
                old=records.get(u,{})
                if old.get('version')==VERSION and old.get('sha256'):
                    save(folder/(key(u)+'.json'),dict(state='ok',url=u,date=old['date'],etag=old.get('etag'),modified=old.get('modified')))
            pull([dict(id=groups[u][0],spc=u,withdrawn=False) for u in urls],folder,days=0,duration=440,conditional=True)
            for url in urls:
                path=folder/(key(url)+'.json')
                meta=load(path)
                if not meta or meta['date']!=today.isoformat():continue
                old=records.get(url,{})
                if meta['state']=='unchanged' and old.get('sha256'):
                    row=dict(old,date=meta['date'])
                    counters['unchanged']+=1
                elif (meta['state']=='ok' and old.get('version')==VERSION and
                      old.get('sha256') and meta['sha256']==old['sha256']):
                    # Some servers return a body even for a conditional request.
                    # Identical bytes need no second PDF extraction.
                    row=dict(old,date=meta['date'],etag=meta.get('etag'),modified=meta.get('modified'))
                    counters['unchanged']+=1
                elif meta['state']=='ok':
                    counters['parsed']+=1
                    row=compile_one(url,folder) or {}
                elif meta['state'] in ('404','410','ValueError'):
                    row={}
                else:
                    row=old
                if not row or row.get('date')!=today.isoformat():counters['failed']+=1
                records[url]=dict(row,attempt=today.isoformat())
            save(store,records)
    print('SPC delta',counters,flush=True)
    return counters

def package(meds,store,today):
    # Key by exact SPC URL. Never infer a product from an array offset.
    # No SPC body, free text from PDFs, identifiers of patients or user input.
    records=load(store)
    documents=[]
    positions={}
    for p in meds:
        u=p['spc']
        if not u or p['withdrawn'] or not ALLOWED.fullmatch(u):
            continue
        if u not in positions:
            row=records.get(u,{})
            if not fresh(row,today,35) or not row['sections']:
                positions[u]=-1
            else:
                positions[u]=len(documents)
                documents.append([row['date'],row['sections'],row['terms']])

    print('SPC index:',len(documents),'documents,',sum(not m['withdrawn'] and positions.get(m['spc'],-1)>=0 for m in meds),'FEST entries')
    return {'names':list(TERMS),'documents':documents,'byUrl':positions,'date':today.isoformat()}

if __name__=='__main__':
    path=Path(sys.argv[1])
    path.parent.mkdir(parents=True,exist_ok=True)
    refresh(load(W/'catalog/catalog.json')['meds'],path,dt.datetime.now(dt.timezone.utc).date())
