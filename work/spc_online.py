"""Maintenance only. Public FEST metadata and local word positions, never a clinical feed."""
import argparse
import datetime as dt
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
from spc_refresh import VERSION, TERMS, load, refresh, save, inventory, fresh
from spc_fetch import ALLOWED, W
from sync_engine import load_fest, update_fest


def attr(node,path):
    child=node.find(path)
    return child.get('V','') if child is not None else ''


def catalog(root,today):
    dates={}
    links={}
    for wrapper in root.findall('KatLegemiddelpakning/OppfLegemiddelpakning'):
        if attr(wrapper,'Status')!='A':continue
        item=wrapper.find('Legemiddelpakning')
        date=item.findtext('Markedsforingsinfo/AvregDato') or item.findtext('Markedsforingsinfo/Avregistreringsdato','')
        url=attr(item,'Preparatomtaleavsnitt/Lenke/Www')
        for ref in item.findall('Pakningsinfo/RefLegemiddelMerkevare'):
            dates.setdefault(ref.text,[]).append(date)
            if url:links.setdefault(ref.text,set()).add(url)
    groups={}
    for wrapper in root.findall('KatLegemiddelMerkevare/OppfLegemiddelMerkevare'):
        if attr(wrapper,'Status')!='A':continue
        item=wrapper.find('LegemiddelMerkevare')
        if attr(item,'Atc').startswith('Q'):continue
        identity=item.findtext('Id')
        pack=dates.get(identity,[])
        if pack and all(pack) and max(pack)<=today:continue
        url=attr(item,'Preparatomtaleavsnitt/Lenke/Www')
        if not url and len(links.get(identity,()))==1:url=next(iter(links[identity]))
        if url and ALLOWED.fullmatch(url):groups.setdefault(url,[]).append(identity)
    next_date=min((max(ds) for ds in dates.values() if all(ds) and max(ds)>today),default=None)
    return dict(cursor=root.findtext('HentetDato'),nextWithdrawal=next_date,groups=groups)


def public_index(records):
    # Explicit allowlist, even during the one-off seed. No text or inferred frequency.
    data={}
    for url,row in records.items():
        if not ALLOWED.fullmatch(url):raise ValueError('Unexpected address')
        keep={k:row[k] for k in ('version','date','attempt','etag','modified','sha256','sections') if k in row}
        if 'terms' in row:
            keep['terms']=[]
            for term,_,*pages in row['terms']:
                if not 0<=term<len(TERMS) or not pages or not all(isinstance(p,int) and 1<=p<=1250 for p in pages):
                    raise ValueError('Invalid reference')
                keep['terms'].append([term,0,*pages])
        data[url]=keep
    return data


def write_result(path,records,today,groups,cursor):
    safe=public_index(records)
    if not set(safe)<=set(groups):raise ValueError('Unlinked addresses')
    valid=sum(fresh(row,today,35) and bool(row.get('sections')) for row in safe.values())
    if not valid:raise ValueError('No current documents')
    payload=dict(schema=1,source='DMP FEST (NLOD), DMP/EMA SPC 4.8',clinical=False,
                 cursor=cursor,names=list(TERMS),records=safe)
    raw=json.dumps(payload,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_bytes(gzip.compress(raw,mtime=0))
    print('Localised sections',valid,'of',len(groups),'references. SHA256',hashlib.sha256(raw).hexdigest(),flush=True)


def maintain(folder,seed,out,today):
    data=json.loads(gzip.decompress(seed.read_bytes()))
    if data['schema']!=1 or data['clinical'] is not False or data['names']!=list(TERMS):
        raise ValueError('Incompatible seed')
    folder.mkdir(exist_ok=True,parents=True)
    archive=folder/'fest.zip'
    info=folder/'inventory.json'
    state=load(info) if archive.exists() else {}
    if not archive.exists():shutil.copyfile(W/'catalog/fest.zip',archive)
    source=load(W/'catalog/download_sources.json')['fest.zip']
    result=update_fest(archive,{},source,state.get('cursor'))
    if result['cursor']<data['cursor']:raise ValueError('Older FEST snapshot')
    if (not state or result['changed'] or result['cursor']!=state['cursor'] or
        state.get('nextWithdrawal') and state['nextWithdrawal']<=today.isoformat()):
        state=catalog(load_fest(archive),today.isoformat())
        if result['cursor']!=state['cursor']:raise ValueError('Invalid cursor')
        save(info,state)
    groups=state['groups']
    if len(groups)<0.90*len(data['records']):raise ValueError('Unexpected loss of references')
    print('FEST',result['mode'],result['cursor'],len(groups),'urls',flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        store=Path(tmp)/'index.json'
        save(store,data['records'])
        refresh([],store,today,groups)
        write_result(out,load(store),today,groups,state['cursor'])


if __name__=='__main__':
    maintain(Path('.spc-fest'),Path('previous/index.json.gz'),Path('result/index.json.gz'),dt.date.today())
