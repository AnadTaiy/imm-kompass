"""Static, anonymous page concordance. No new PDF or patient-driven lookups."""
import base64
import gzip
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

from adverse_sync import ALLOWED, reviewed
from spc_versions import inspect_index, fetch_index

ROOT = Path(__file__).resolve().parent
INDEXES = {
    'spc-pages.json': '1e02dc08bf1a8513c2a90d4a251c62e3ac043b6f46a0a771055156472b92ff8c',
    'spc-ema.json.gz': '7159feec1715c4a46c046391ff842555c2922c02588942efd5c81fe8a7cdb433',
    'spc-dmp.json.gz': '9d92f12f72e1a9d5e20011b79f61936ba8d3833edfd17149db5ebed772913024'
}


def official(d):
    if 'url' in d:
        return d['url']
    return 'https://www.ema.europa.eu/no/documents/product-information/'+d['slug']+'_no.pdf'


def sources():
    seen = set()
    for name, pin in INDEXES.items():
        raw = (ROOT/name).read_bytes()
        if name.endswith('.gz'):
            raw = gzip.decompress(raw)
        if hashlib.sha256(raw).hexdigest() != pin:
            raise ValueError('Check the source edition before replacing '+name)
        source = json.loads(raw)
        for d in source['documents']:
            url = official(d)
            if not ALLOWED.fullmatch(url) or url in seen or not re.fullmatch('[0-9a-f]{64}',d['sha256']):
                raise ValueError('Invalid or duplicate source')
            seen.add(url)
            if d.get('linkOnly'):
                if 'page' in d or 'last' in d:
                    raise ValueError('Unverified page')
            elif not (1 <= d['page'] <= d['last'] < 256):
                raise ValueError('Page outside encoding range')
        yield source


def version_check(docs, sync):
    # Compare against the existing daily maintenance branch. A missing record
    # never upgrades an edition. Persist conflicting URL+hash pairs across builds.
    lock = ROOT.parent/'.state/spc-blocked.json'
    conflicts = json.loads((ROOT/'spc-conflicts.json').read_text(encoding='utf8'))
    if sync and lock.exists():
        conflicts.update(json.loads(lock.read_text(encoding='utf8')))
    reviewed_pins = {p['url']:(p['sha256'],p['checked']) for p in reviewed()}
    pins = {official(d):(d['sha256'],'2026-12-26') for d in docs}
    blocked = {url for url,(sha,_) in pins.items() if conflicts.get(url)==sha}
    previous = {url for url,(sha,_) in reviewed_pins.items() if conflicts.get(url)==sha}
    raw = None
    if sync:
        try:
            raw = fetch_index()
        except (OSError, ValueError):
            print('SPC maintenance archive unavailable. Keeping source locks.')
    blocked, matches = inspect_index(raw,pins,withdrawn=blocked)
    previous, _ = inspect_index(raw,reviewed_pins,withdrawn=previous)
    if sync:
        lock.parent.mkdir(exist_ok=True)
        conflicts.update({url:pins[url][0] for url in blocked})
        conflicts.update({url:reviewed_pins[url][0] for url in previous})
        lock.write_text(json.dumps(conflicts,sort_keys=True),encoding='utf8')
    for d in docs:
        url = official(d)
        if url in blocked:
            d.update(linkOnly=True, changed=True)
            d.pop('page',None)
            d.pop('last',None)
        elif url in matches:
            d['checked'] = matches[url]['checked']
    return sorted(reviewed_pins[url][0] for url in previous)


def pack(values):
    # Delta-coded unsigned base-128 integers, decoded only for requested words.
    output = bytearray()
    last = 0
    for value in values:
        n = value-last
        if n <= 0:
            raise ValueError('Duplicate or unsorted page')
        last = value
        while n >= 128:
            output.append((n & 127) | 128)
            n >>= 7
        output.append(n)
    return base64.b64encode(output).decode('ascii')


def concordance(sync=False):
    parts = list(sources())
    docs = [d for part in parts for d in part['documents']]
    locks = version_check(docs,sync)
    index = defaultdict(list)
    offset = 0
    for part in parts:
        for term, refs in part['words'].items():
            if not (term.isalpha() and term == term.lower() and 2 <= len(term) <= 55):
                raise ValueError('Unexpected keyword')
            for i,p in refs:
                if i < 0 or type(p) is not int:
                    raise ValueError('Invalid pointer')
                d = part['documents'][i]
                if d.get('changed'):
                    continue
                if d.get('linkOnly') or not d['page'] <= p <= d['last']:
                    raise ValueError('Out-of-scope pointer')
                index[term].append((i+offset)*256+p)
        offset += len(part['documents'])
    words = {k:pack(sorted(v)) for k,v in sorted(index.items())}
    return {'documents':docs,'words':words,'stride':256},locks


def shards(data):
    # Every client requests the same files on use. Names encode content only.
    for key in ('documents','words'):
        chunk = []
        size = 0
        rows = data[key] if key=='documents' else data[key].items()
        for row in rows:
            size += len(json.dumps(row,ensure_ascii=False).encode('utf8'))+2
            if size > 1_290_000:
                yield key, chunk
                size = len(json.dumps(row,ensure_ascii=False).encode('utf8'))+2
                chunk = []
            chunk.append(row)
        if chunk:
            yield key, chunk
