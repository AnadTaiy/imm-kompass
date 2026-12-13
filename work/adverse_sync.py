"""Check reviewed SPCs and track FEST references. Never publish extracted PDF text."""
import datetime as dt
import hashlib
import json
import re
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

W = Path(__file__).resolve().parent
ALLOWED = re.compile(r'https://(?:produktinformasjon\.legemiddelsok\.no/preparatomtaler/[0-9-]+|www\.ema\.europa\.eu/no/documents/product-information/[a-z0-9-]+(?:/[a-z0-9-]+)?_no)\.pdf')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def pdf_hash(url):
    if not ALLOWED.fullmatch(url):
        raise ValueError('Unapproved SPC address')
    with urllib.request.build_opener(NoRedirect()).open(url, timeout=9) as response:
        data = response.read(16 * 1024 * 1024 + 1)
    if not data.startswith(b'%PDF-') or len(data) > 16 * 1024 * 1024:
        raise ValueError('Invalid PDF')
    return hashlib.sha256(data).hexdigest()


def reviewed():
    text = (W / 'adverse-effects.js').read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(text.split('const records=', 1)[1].lstrip())[0]


def verify(record, previous, today, fetch):
    url, expected = record['url'], record['sha256']
    old = previous.get(url, {})
    if old.get('checked') == today and old.get('expected') == expected and old.get('state') in ('verified', 'changed'):
        return old
    try:
        actual = fetch(url)
    except (OSError, ValueError, TimeoutError, EOFError):
        # An inaccessible file must never clear a change detected previously.
        return dict(old, state='changed' if old.get('state') == 'changed' else 'unavailable')
    return dict(expected=expected, actual=actual, checked=today, state='verified' if actual == expected else 'changed')


def sync(meds, folder, fetch=pdf_hash, today=None, reuse=True, revision=None, active=None):
    today = today or dt.datetime.now(dt.timezone.utc).date().isoformat()
    path = Path(folder) / 'adverse-fest.json'
    previous = json.loads(path.read_text(encoding='utf8')) if path.is_file() else {}
    def index(m):
        return [m['spc'], m['withdrawn'], m['atc'], m['form'], sorted(m['ingredients'])]
    old = previous.get('products', {})
    same = bool(old and revision and revision == previous.get('revision'))
    products = old if same else {m['id']: index(m) for m in meds}
    changes = {} if same else {k: ('missing' if k not in products else 'new' if k not in old else
                   'withdrawn' if products[k][1] else 'updated')
               for k in sorted(products.keys() | old.keys()) if old.get(k) != products.get(k)}
    if active is None:
        active = {m['spc'] for m in meds if not m['withdrawn']}
    records = reviewed()
    def check(record):
        if record['url'] not in active:
            return {'state':'inactive'}
        return verify(record, previous.get('checks', {}) if reuse else {}, today, fetch)
    with ThreadPoolExecutor(max_workers=3) as pool:
        checks = dict(zip((r['url'] for r in records), pool.map(check, records)))
    print('SPC 4.8:', dict(Counter(item['state'] for item in checks.values())),
          'FEST:', dict(Counter(changes.values())))
    for r in records:
        if checks[r['url']]['state'] != 'verified':
            print('SPC review:', r['source'], checks[r['url']]['state'])
    path.parent.mkdir(exist_ok=True, parents=True)
    if same and checks == previous.get('checks'):
        return {r['sha256']: checks[r['url']]['state'] for r in records}
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(dict(revision=revision, products=products, checks=checks, changes=changes or previous.get('changes', {})),
                               ensure_ascii=False), encoding='utf8')
    temp.replace(path)
    return {r['sha256']: checks[r['url']]['state'] for r in records}
