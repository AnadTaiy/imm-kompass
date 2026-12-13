"""Guard the word-only maintenance archive. Never copy frequencies into it."""
import ast
from collections import Counter
import datetime as dt
import gzip
import json
import os
from pathlib import Path
import re

from adverse_sync import reviewed, ALLOWED
from spc_index import TERMS

LEVELS = ['ungraded','very','common','less','rare','veryRare','unknown']


def references():
    text = Path(__file__).with_name('adverse-screen.js').read_text(encoding='utf8')
    literal = text.split('const ADVERSE_SYMPTOMS=',1)[1].split('\n};',1)[0]+'\n}'
    tree = ast.parse(literal,mode='eval')
    rules = ast.literal_eval(tree)
    pins = reviewed()
    if (len(tree.body.keys)!=len(rules) or len(pins)!=len(rules) or
        set(rules)!={p['sha256'][:12] for p in pins}):
        raise ValueError('Missing or ambiguous reference')
    result={}
    for pin in pins:
        digest=pin['sha256']
        current={}
        for name,terms,*detail in rules[digest[:12]]:
            for term in terms.split('|'):
                code=list(TERMS).index(term)
                if code in current:
                    raise ValueError('Duplicate reference symptom')
                current[code]=LEVELS.index(name)
        if not current or pin['url'] in result:
            raise ValueError('Invalid control set')
        result[pin['url']]=(digest,current)
    return result


def validate(row,today):
    allowed={'date','sha256','version','attempt','etag','modified','sections','terms'}
    if row.keys()-allowed:
        raise ValueError('Unexpected archive field')
    if 'attempt' in row and dt.date.fromisoformat(row['attempt'])>today:
        raise ValueError('Future attempt')
    if not row.get('sha256'):
        if row.keys()-{'attempt'}:
            raise ValueError('Incomplete document')
        return False
    if not re.fullmatch('[a-f0-9]{64}',row['sha256']) or not re.fullmatch('[a-f0-9]{16}',row['version']):
        raise ValueError('Invalid digest or parser')
    age=(today-dt.date.fromisoformat(row['date'])).days
    if age<0 or type(row['sections'])!=int or not 0<=row['sections']<=500:
        raise ValueError('Invalid document metadata')
    seen=set()
    for code,level,*pages in row['terms']:
        if (not pages or not row['sections'] or any(type(x)!=int for x in [code,level,*pages])
            or level!=0 or not 0<=code<len(TERMS) or code in seen
            or pages!=sorted(set(pages)) or pages[0]<1 or pages[-1]>1250):
            raise ValueError('Illegal frequency, symptom or page')
        seen.add(code)
    return age<35 and bool(row['sections'])


def inspect(old,new,pins,today):
    counts=Counter()
    for url,row in new.items():
        if not ALLOWED.fullmatch(url):
            raise ValueError('Unexpected address')
        recent=validate(row,today)
        counts['current' if recent else 'unavailable']+=1
        prev=old.get(url,{})
        if prev.get('sha256') and row.get('sha256'):
            if row['date']<prev['date']:
                raise ValueError('Date regression')
            if prev['sha256']==row['sha256'] and prev['version']==row['version']:
                if (row['terms'],row['sections'])!=(prev['terms'],prev['sections']):
                    raise ValueError('Changed word index for identical document and parser')
            elif prev['sha256']!=row['sha256']:
                counts['revised']+=1
        if prev.get('sections') and not row.get('sections'):
            counts['lost_section']+=1
        if url in pins:
            counts['pin_missing' if not recent else
                   'pin_changed' if row['sha256']!=pins[url][0] else 'pin_match']+=1
    counts['pin_missing']+=len(pins.keys()-new.keys())
    counts['removed']=len(old.keys()-new.keys())
    counts['added']=len(new.keys()-old.keys())
    # Compare only documents still linked by FEST. Delistings must remain possible.
    baseline=sum(bool(old[u].get('sections')) for u in old.keys() & new.keys())
    retained=sum(bool(new[u].get('sections')) for u in old.keys() & new.keys() if old[u].get('sections'))
    if not counts['current'] or retained<baseline*0.90:
        raise ValueError('Large loss of section coverage')
    return counts


def read(path):
    with gzip.open(path,'rb') as f:
        raw=f.read(12000001)
    if len(raw)>12000000:
        raise ValueError('Unexpected archive size')
    data=json.loads(raw)
    if data['schema']!=1 or data['clinical'] is not False or data['names']!=list(TERMS):
        raise ValueError('Unexpected word index')
    return data


if __name__=='__main__':
    before=read('previous/index.json.gz')
    after=read('result/index.json.gz')
    if after['cursor']<before['cursor']:
        raise ValueError('FEST date regression')
    counts=inspect(before['records'],after['records'],references(),dt.datetime.now(dt.timezone.utc).date())
    report='## SPC – automatisk kontroll av ordindeks\n\n'+'\n'.join(
        f'- {k.replace("_"," ")} {counts[k]}' for k in
        ('current','unavailable','added','removed','revised','lost_section','pin_match','pin_changed','pin_missing'))
    print(report)
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf8') as f:
            print(report,file=f)
    if counts['pin_changed'] or counts['pin_missing'] or counts['lost_section']:
        print('::warning::SPC-kilde endret, ute av dato eller uten avgrenset punkt 4.8. Se kontrollrapport.')
