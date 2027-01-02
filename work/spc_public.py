"""Static, anonymous page concordance. No new PDF or patient-driven lookups."""
import base64
import datetime as dt
import gzip
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

from adverse_sync import ALLOWED, reviewed
from spc_versions import confirmed_page_checks, inspect_index, fetch_index, previous_record

ROOT = Path(__file__).resolve().parent
INDEXES = {
    'spc-pages.json': '1e02dc08bf1a8513c2a90d4a251c62e3ac043b6f46a0a771055156472b92ff8c',
    'spc-ema.json.gz': '2c6a61b8a0d9e46faccf8a2e58a28fcedfc127d200a4af17bffb5f2f99e6de3a',
    'spc-dmp.json.gz': 'a23c1b44ebdd6c1b26f4a54551f2aa23c99392b313006c9a3a07b259d3f4c10a'
}


def official(d):
    if 'url' in d:
        return d['url']
    return 'https://www.ema.europa.eu/no/documents/product-information/'+d['slug']+'_no.pdf'


def document_scope(d):
    # Some source addresses support literal page references only. In
    # particular, the gap between two 4.8 sections is never searchable.
    if not any(k in d for k in ('manualNote', 'spans', 'replaces', 'pageCheck')):
        return
    spans = d.get('spans')
    if (not isinstance(d.get('manualNote'), str) or not d['manualNote'].strip()
            or not isinstance(spans, list) or not spans
            or any(k in d for k in ('bindings', 'receipt', 'table', 'linkOnly'))
            or (d.get('ema') and any(k in d for k in ('catalog', 'catalogs', 'replaces')))
            or (not d.get('ema') and not d.get('replaces'))):
        raise ValueError('Invalid document-only scope')
    if 'pageCheck' in d:
        evidence = d['pageCheck']
        if (not d.get('ema') or not isinstance(evidence, dict)
                or set(evidence) != {'previousDate', 'previousSha256', 'checked', 'bytes'}
                or type(evidence['bytes']) is not int or evidence['bytes'] <= 0
                or not isinstance(evidence['previousSha256'], str)
                or not re.fullmatch('[0-9a-f]{64}', evidence['previousSha256'])
                or evidence['previousSha256'] == d['sha256']
                or any(k in d for k in ('checked', 'reported', 'url', 'changed'))):
            raise ValueError('Invalid EMA page check')
        before = dt.date.fromisoformat(evidence['previousDate'])
        after = dt.date.fromisoformat(evidence['checked'])
        if (not before < after <= dt.datetime.now(dt.timezone.utc).date()
                or before.isoformat() != evidence['previousDate'] or after.isoformat() != evidence['checked']):
            raise ValueError('Invalid EMA observation dates')
    end = 0
    for span in spans:
        if (not isinstance(span, list) or len(span) != 2
                or not all(type(p) is int for p in span) or not end < span[0] <= span[1] < 512):
            raise ValueError('Invalid document-only section')
        end = span[1]
    if d.get('page') != spans[0][0] or d.get('last') != end:
        raise ValueError('Wrong document-only boundaries')


def sources():
    seen = set()
    ids = set()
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
            document_scope(d)
            catalogs = d.get('catalogs', [d['catalog']] if 'catalog' in d else [])
            if 'bindings' in d:
                if catalogs or d.get('linkOnly') or not d.get('ema'):
                    raise ValueError('Incompatible sections')
                intervals = {}
                for fields, page, last, ordinal in d['bindings']:
                    if (not all(type(k) is int for k in (page, last, ordinal)) or ordinal < 1
                            or not d['page'] <= page <= last <= d['last']
                            or intervals.setdefault(ordinal, (page,last)) != (page,last)):
                        raise ValueError('Invalid product section')
                    catalogs.append(fields)
                spans = [intervals[k] for k in sorted(intervals)]
                if any(a[1] >= b[0] for a,b in zip(spans,spans[1:])):
                    raise ValueError('Overlapping product sections')
            for fields in catalogs:
                if len(fields) != 5 or not fields[0] or fields[0] in ids:
                    raise ValueError('Ambiguous product')
                ids.add(fields[0])
            if d.get('linkOnly'):
                if 'page' in d or 'last' in d:
                    raise ValueError('Unverified page')
            elif not (1 <= d['page'] <= d['last'] < 512):
                raise ValueError('Page outside encoding range')
        yield source


def version_check(docs, sync):
    # Compare against the existing daily maintenance branch. A missing record
    # never upgrades an edition. Persist conflicting URL+hash pairs across builds.
    lock = ROOT.parent/'.state/spc-blocked.json'
    conflicts = json.loads((ROOT/'spc-conflicts.json').read_text(encoding='utf8'))
    # Preserve the original lock even if a later build has detected a
    # second conflicting hash for the same address.
    frozen = set()
    page_checks = {}
    for d in docs:
        url = official(d)
        if conflicts.get(url) == d['sha256']:
            frozen.add(url)
        if 'pageCheck' in d:
            if url not in frozen:
                raise ValueError('EMA page check does not match the frozen edition')
            page_checks[url] = (d['sha256'], d.pop('pageCheck'))
        if 'replaces' in d:
            prior = d.pop('replaces')
            if (not prior or conflicts.get(url) != prior or prior == d['sha256']
                    or not d.get('manualNote') or 'ema' in d):
                raise ValueError('Wrong predecessor for replacement edition')
    cached = json.loads(lock.read_text(encoding='utf8')) if lock.exists() else {}
    if sync:
        conflicts.update(cached)
    reviewed_pins = {p['url']:(p['sha256'],p['checked']) for p in reviewed()}
    pins = {official(d):(d['sha256'],'2026-12-26') for d in docs}
    previous = {url for url,(sha,_) in reviewed_pins.items() if conflicts.get(url)==sha}
    raw = None
    if sync:
        try:
            raw = fetch_index()
        except (OSError, ValueError):
            print('SPC maintenance archive unavailable. Keeping source locks.')
    # Schema 2 cached these exact five static holds before the independently
    # observed PDF dates were known. Never consume a subsequent hold again.
    confirmed = confirmed_page_checks(raw, page_checks) if sync else set(page_checks)
    for url, (sha, evidence) in page_checks.items():
        pins[url] = (sha, evidence['checked'])
        initial = sync and cached.get('receiptSchema') == 2 and cached.get(url) == sha
        if url in confirmed and (url not in cached or initial):
            frozen.remove(url)
            conflicts.pop(url, None)
    # The original cache stored only the local hash. Reconcile a historical
    # conflict once, only against the exact older record behind that conflict.
    for d in docs:
        if 'receipt' not in d:
            continue
        url = official(d)
        old_date, old_sha, received = d['receipt']
        if not dt.date.fromisoformat(old_date) < dt.date.fromisoformat(received):
            raise ValueError('Invalid receipt order')
        pins[url] = (d['sha256'], received)
        # Migration 1 covered DMP only. Never release a later conflict
        # on any URL whose original receipt has already been considered.
        batch = 2 if 'ema' in d else 1
        if (conflicts.get(url) == d['sha256'] and conflicts.get('receiptSchema',0) < batch
                and previous_record(raw, url, old_sha, old_date)):
            del conflicts[url]
    blocked = frozen | {url for url,(sha,_) in pins.items() if conflicts.get(url)==sha}
    blocked, matches = inspect_index(raw,pins,withdrawn=blocked)
    previous, _ = inspect_index(raw,reviewed_pins,withdrawn=previous)
    if sync:
        lock.parent.mkdir(exist_ok=True)
        if raw is not None and (page_checks or any('receipt' in d for d in docs)):
            conflicts['receiptSchema'] = max(conflicts.get('receiptSchema', 0), 3 if page_checks else 2)
        # A different cached hold remains independent of the page receipt.
        conflicts.update({url:pins[url][0] for url in blocked
                          if url not in page_checks or url not in cached})
        conflicts.update({url:reviewed_pins[url][0] for url in previous})
        lock.write_text(json.dumps(conflicts,sort_keys=True),encoding='utf8')
    for d in docs:
        url = official(d)
        d.pop('receipt',None)
        if url in blocked:
            d.update(linkOnly=True, changed=True)
            d.pop('bindings',None)
            d.pop('page',None)
            d.pop('last',None)
            d.pop('spans',None)
            d.pop('manualNote',None)
        elif url in matches:
            d['checked'] = matches[url]['checked']
        elif url in page_checks:
            d['checked'] = page_checks[url][1]['checked']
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


TABLE_HASH = 'ba5c82193138073e06d8ea3f9aac8b27de6e7f13646822fc3fd2f0fb157eeb20'
CATEGORIES = {'Svært vanlige','Vanlige','Mindre vanlige','Sjeldne','Svært sjeldne','Ikke kjent'}


REPORTED_HASH = '541d8d7424f35c01a465bdef637114b4437d764820bc3f298359438227a53a46'


SUMMARY_HASH = '5ab583cdf6511660d27166b9e3e1c5848bed2504d9f3b34c0822f11fc5929b9a'


def attach_summaries(docs, index, sources):
    """Amounts from prose, only when the complete set of term pages is preserved."""
    positions = {official(d): i for i, d in enumerate(docs)}
    pair = 'Kvalme og diaré, henholdsvis ca. 15 % og 12 %'
    for sha, source in sources.items():
        groups, matches = source['groups'], source['matches']
        if (source.get('lookupOnly') is not True or not source['urls'] or not matches
                or not groups or len(groups) != len({g['page'] for g in groups})):
            raise ValueError('Missing or ambiguous study population')
        for g in groups:
            if (not isinstance(g['note'], str) or not g['note'].strip()
                    or type(g['page']) is not int or set(g['values']) != set(matches)):
                raise ValueError('Incomplete study summary')
            for word, value in g['values'].items():
                if value == '1 % eller mer':
                    if (word != 'svimmelhet' or g['page'] != 9 or 'placebo' not in g['note']
                            or 'essensiell hypertensjon' not in g['note']
                            or not all(u.endswith(('/05-3718.pdf', '/07-5209.pdf')) for u in source['urls'])):
                        raise ValueError('Check treatment, threshold and comparator')
                elif value == pair:
                    if (word not in ('kvalme', 'diaré') or sha != '5e9c8f70c55b45ab499e2891c3a01b77c7806ec5c8fa8ce7809e0ea82f62a3f1'
                            or not all(g['values'].get(k) == pair for k in ('kvalme', 'diaré'))):
                        raise ValueError('Keep both amounts and their original order')
                elif not re.fullmatch(r'(?:ca[.] |≥)?[1-9][0-9]?(?:,[0-9])? %', value):
                    raise ValueError('Unexpected proportion')
        for url, date in source['urls'].items():
            i = positions[url]
            d = docs[i]
            if sha != d['sha256'] or dt.date.fromisoformat(date).isoformat() != date:
                raise ValueError('Recheck safety summary edition')
            if d.get('linkOnly') or d.get('changed'):
                continue
            if (any(k in d for k in ('table', 'reported', 'manualNote', 'summary', 'spans'))
                    or any((lo, hi, n) != (d['page'], d['last'], 1)
                           for _, lo, hi, n in d.get('bindings', ()))):
                raise ValueError('Incompatible section or source')
            for term, pages in matches.items():
                exact = sorted(p % 512 for p in index.get(term, ()) if p // 512 == i)
                if (pages != exact or len(pages) < 2 or any(g['page'] not in pages for g in groups)
                        or any(type(p) is not int or not d['page'] <= p <= d['last'] for p in pages)):
                    raise ValueError('Summary and term pages disagree')
            d['summary'] = dict(edition=sha, origin=url, date=max(date, d.get('checked', date)),
                                lookupOnly=True, groups=groups, matches=matches)


def attach_reported(docs, index, sources):
    """Preserve observed proportions separately from categorical frequencies."""
    positions = {official(d): i for i, d in enumerate(docs)}
    for sha, source in sources.items():
        i = positions[source['origin']]
        doc = docs[i]
        page, kind = source['page'], source['kind']
        date = source['date']
        if (doc['sha256'] != sha or source.get('lookupOnly') is not True
                or kind not in ('trial', 'summary', 'comparison') or not source['values']
                or not isinstance(source['note'], str) or not source['note'].strip()
                or not isinstance(source['values'], dict) or type(page) is not int
                or dt.date.fromisoformat(date).isoformat() != date
                or doc.get('manualNote') or doc.get('table')):
            raise ValueError('Invalid source for observed proportions')
        if doc.get('linkOnly') or doc.get('changed'):
            continue
        if (not doc['page'] <= page <= doc['last']
                or any((lo, hi, seq) != (doc['page'], doc['last'], 1)
                       for _, lo, hi, seq in doc.get('bindings', ()))):
            raise ValueError('Observed proportions require a single source section')
        # The whole percentages here belong to the combination in the
        # safety summary. The following table pools different treatments.
        if kind == 'comparison' and (
                sha != '9dda595f904517ed08af4d55d5cea27b54e96270eb1f1961bd8361c1df0f25bf'
                or doc.get('slug') != 'symkevi-epar-product-information' or page != 9
                or not all(s in source['note'] for s in ('kombinasjon med ivakaftor', 'fra 12 år', 'placebo'))
                or source['values'] != {'hodepine': ['14 %', '11 %'], 'nasofaryngitt': ['12 %', '10 %']}):
            raise ValueError('Unverified comparison or patient group')
        pattern = r'(?:[0-9]|[1-9][0-9])' + (r' %' if kind == 'comparison' else r',[0-9] %')
        for term, values in source['values'].items():
            pages = [p % 512 for p in index.get(term, ()) if p // 512 == i]
            if (not term.isalpha() or term != term.lower() or pages != [page]
                    or not isinstance(values, list) or len(values) != (1 if kind == 'summary' else 2)
                    or any(not isinstance(v, str) or not re.fullmatch(pattern, v)
                           for v in values)):
                raise ValueError('Invalid observed value, comparison or page')
        doc['reported'] = dict(source, edition=sha, date=max(date, doc.get('checked', date)))


def validate_rows(table):
    """A repeated word needs one identical, independent row in every section."""
    rows = table['rows']
    spans = table.get('sections', [])
    note = table['note']
    if isinstance(note, dict):
        # Each page must identify exactly one treatment. Never fall back to
        # another page or to the name of the medicine.
        if (table.get('lookupOnly') is not True or not note
                or set(note) != {str(row[1]) for row in rows}
                or any(not isinstance(text, str) or not text.strip() for text in note.values())
                or len({text.strip() for text in note.values()}) != len(note)
                or any(k in table for k in ('lines', 'sections', 'pairedPages'))):
            raise ValueError('Incomplete page-specific treatment context')
    if (not table['urls'] or not rows or not isinstance(note, (str, dict))
            or len(set(table.get('lines', []))) != len(table.get('lines', []))
            or not set(table.get('lines', [])).issubset({r[0] for r in rows})):
        raise ValueError('Incomplete source evidence')
    # Only named, source-reviewed phrases qualify. Page co-occurrence is
    # necessary for search, but cannot supply a phrase or a frequency.
    phrases = [row[0] for row in rows if ' ' in row[0]]
    if phrases or 'phrases' in table:
        if (not phrases or table.get('phrases') != phrases or table.get('lookupOnly') is not True
                or (isinstance(note, str) and not note.strip()) or any(k in table for k in ('lines','sections','pairedPages'))):
            raise ValueError('Invalid phrase scope')
        for phrase in phrases:
            parts = phrase.split(' ')
            if (not 2 <= len(parts) <= 4 or len(set(parts)) != len(parts)
                    or any(not w.isalpha() or w != w.lower() or not 2 <= len(w) <= 55 for w in parts)
                    or any(row[0] in parts for row in rows)):
                raise ValueError('Invalid source phrase or ambiguous partial term')
    if 'pairedPages' in table:
        # Independent tables for two indications in ONE 4.8, not two formulations.
        pages = table['pairedPages']
        if ('sections' in table or table.get('lookupOnly') is not True
                or not isinstance(pages, list) or len(pages) != 2):
            raise ValueError('Invalid paired table scope')
        spans = [[p,p] for p in pages]
    if not spans:
        if len({r[0] for r in rows}) != len(rows):
            raise ValueError('Ambiguous source table')
        return
    if (len(spans) < 2 or not table['note'] or table.get('lines')
            or any(type(a) is not int or type(b) is not int or not 1 <= a <= b < 512 for a,b in spans)
            or any(left[1] >= right[0] for left,right in zip(spans, spans[1:]))):
        raise ValueError('Invalid section boundaries')
    terms = {r[0] for r in rows}
    if len(rows) != len(terms)*len(spans):
        raise ValueError('Incomplete section coverage')
    for word in terms:
        selected = [r for r in rows if r[0] == word]
        if (len({tuple(r[2:]) for r in selected}) != 1
                or any(sum(a <= r[1] <= b for r in selected) != 1 for a,b in spans)):
            raise ValueError('Conflicting frequencies or duplicate sections')


def attach_tables(docs, index, tables):
    # Validate additions independently. They must never become ordinary rows,
    # including when an outdated client reads a newer set of source files.
    additions = {}
    for sha, parent in tables.items():
        if 'lookup' not in parent:
            continue
        extra = parent['lookup']
        if (not isinstance(extra, dict) or set(extra) - {'lookupOnly', 'rows', 'urls', 'note', 'lines', 'phrases'}
                or extra.get('lookupOnly') is not True or extra.get('urls') != parent['urls']
                or extra.get('note') != parent['note'] or not isinstance(parent['note'], str)
                or not parent['note'].strip() or parent.get('lookupOnly')
                or any(k in parent for k in ('sections', 'pairedPages', 'footnotePage', 'phrases'))):
            raise ValueError('Invalid separate lookup context')
        known = {r[0] for r in parent['rows']}
        if any(word in known for row in extra['rows'] for word in row[0].split()):
            raise ValueError('Lookup overlaps an existing entry')
        additions[sha] = extra
    _attach_tables(docs, index, tables, 'table')
    if additions:
        _attach_tables(docs, index, additions, 'lookup')


def _attach_tables(docs, index, tables, field):
    # Public projections have no patient flags, severity or extracted prose.
    # Replacing the document or losing the word/page can never carry a grade.
    positions = {official(d):i for i,d in enumerate(docs)}
    for sha, table in tables.items():
        rows = table['rows']
        validate_rows(table)
        for url, date in table['urls'].items():
            i = positions[url]
            d = docs[i]
            if sha != d['sha256'] or dt.date.fromisoformat(date).isoformat() != date:
                raise ValueError('Recheck edition before using table')
            if sha == 'b77826e372eb4f697086af27aa81cb5d6141a1cefb5cc51874fa8955655ac382':
                # The table covers both the solution and the dialysis procedure.
                if (not url.endswith('/0000-08254.pdf') or (d['page'], d['last']) != (4, 5)
                        or not isinstance(table['note'], dict) or set(table['note']) != {'4','5'}
                        or not all('Nutrineal eller til peritonealdialysen' in s
                                   for s in table['note'].values())):
                    raise ValueError('Missing dialysis context')
            if isinstance(table['note'], dict) and d.get('bindings'):
                raise ValueError('Treatment context requires a single section')
            if d.get('manualNote'):
                raise ValueError('Document-only source cannot carry a frequency')
            if d.get('linkOnly') or d.get('changed'):
                continue
            if field == 'lookup':
                if (not d.get('table') or d['table'].get('lookupOnly') or d.get('spans')
                        or any((lo, hi, seq) != (d['page'], d['last'], 1)
                               for _, lo, hi, seq in d.get('bindings', ()))):
                    raise ValueError('Missing single primary section')
            spans = table.get('sections', [])
            if spans:
                if spans[0][0] != d['page'] or spans[-1][1] != d['last']:
                    raise ValueError('Wrong section extent')
                for _, lo, hi, seq in d.get('bindings', ()):
                    if (not 1 <= seq <= len(spans) or spans[seq-1][0] != lo or hi > spans[seq-1][1]
                            or any(hi < row[1] <= spans[seq-1][1] for row in rows)):
                        raise ValueError('Section and product disagree')
            if 'pairedPages' in table:
                if d.get('bindings'):
                    raise ValueError('Paired indications require a single 4.8')
                for word in {r[0] for r in rows}:
                    exact = sorted(p % 512 for p in index.get(word, ()) if p // 512 == i)
                    if exact != table['pairedPages']:
                        raise ValueError('Paired terms require both pages and no other occurrences')
            for term, page, category, system in rows:
                if type(page) is not int or not d['page'] <= page <= d['last']:
                    raise ValueError('Page outside source section')
                if term in table.get('phrases', ()):
                    pages = set.intersection(*(
                        {p % 512 for p in index.get(word, ()) if p // 512 == i}
                        for word in term.split(' ')))
                    if d.get('bindings') or pages != {page}:
                        raise ValueError('Source phrase needs one independently indexed page')
                elif field == 'lookup' or isinstance(table['note'], dict):
                    exact = [p % 512 for p in index.get(term, ()) if p // 512 == i]
                    if exact != [page]:
                        raise ValueError('Treatment term must be unique to the specified page')
                elif i*512 + page not in index.get(term, ()):
                    raise ValueError('Missing independent page match for table')
                # Preserve this literal source label, never infer it from missing data.
                literal_unknown = (category == 'Ukjent frekvens' and table.get('lookupOnly') is True
                                   and '«Ukjent frekvens»' in table['note'])
                # The superscript identifies the combination. Do not accept
                # this spelling on other rows, other editions or patient matches.
                literal_rare = (category == 'sjelden' and table.get('lookupOnly') is True
                                and sha == '88047a8cb452fd3d3208f72855223fe2398be0ae575184e610035e5a1a89f23f'
                                and url.endswith('/14-10100.pdf') and term == 'ryggsmerter' and page == 11
                                and 'Fotnote 1' in table['note'] and '«sjelden»' in table['note'])
                literal_fosaprepitant = (
                    sha == '2899fe1b1781d0b6a8f2428f44fac9c53c420206824271fc977b20e42d043199'
                    and page == 11 and term in table.get('phrases', ())
                    and 'Tabell 6' in table['note'] and 'voksne' in table['note']
                    and category in ('mindre vanlige','sjeldne'))
                if ((category not in CATEGORIES and not literal_unknown and not literal_rare
                     and not literal_fosaprepitant) or not system):
                    raise ValueError('Invalid source label or system')
            d[field] = dict(edition=sha, origin=url, date=max(date,d.get('checked',date)),
                              note=table['note'], rows=rows)
            if table.get('lookupOnly'):
                if table['lookupOnly'] is not True or (isinstance(table['note'], str) and not table['note'].strip()):
                    raise ValueError('Missing source limitation')
                d[field]['lookupOnly'] = True
                if 'pairedPages' in table:
                    d[field]['pairedPages'] = table['pairedPages']
            if 'footnotePage' in table:
                if (sha != '32a2a986873d72026af9d4cdcf15b503d8033f58bf85261db9a38818c4b5ea8a'
                        or not url.endswith('/1996-02608.pdf') or table['footnotePage'] != 21
                        or not isinstance(table['note'], dict) or set(table['note']) != {'19','20'}
                        or not all('fotnote 2' in text and 'side 21' in text for text in table['note'].values())
                        or not d['page'] <= 19 < 21 <= d['last']):
                    raise ValueError('Unverified injection footnote')
                d[field]['footnotePage'] = table['footnotePage']
            if table.get('lines'):
                d[field]['lines'] = table['lines']


AGE_HASH = '13ddc62f94bfaa96a6b83e7ff18d872af3ba2877f1ed2e6889e295bf9b608160'
AGE_BANDS = ('Barn (6 til 12 år)', 'Ungdom (13 til 17 år)', 'Voksne')


def attach_age_tables(docs, index, registry):
    """Only a whole, same-page row with three explicitly named populations."""
    positions = {official(d): i for i, d in enumerate(docs)}
    for sha, table in registry.items():
        if (table.get('lookupOnly') is not True or not table['rows'] or not table['urls']
                or {official(d) for d in docs if d['sha256'] == sha} != set(table['urls'])):
            raise ValueError('Incomplete age table scope')
        for url, identity in table['urls'].items():
            i = positions[url]
            d = docs[i]
            date, product = identity['checked'], identity['product']
            if (sha != d['sha256'] or not d.get('url') or not product.strip()
                    or dt.date.fromisoformat(date).isoformat() != date):
                raise ValueError('Recheck age table identity')
            if d.get('changed') or d.get('linkOnly') or d.get('archived'):
                continue
            if any(d.get(k) for k in ('manualNote','table','reported','summary','lookup','spans','bindings')):
                raise ValueError('Overlapping age table source')
            seen = set()
            for term, page, grades, organ, literal in table['rows']:
                if (term in seen or literal.lower() != term or not organ.strip()
                        or not re.fullmatch(r'[^\W\d_]{2,55}(?: [^\W\d_]{2,55}){0,3}', term)
                        or not isinstance(grades, dict) or set(grades) != set(AGE_BANDS)
                        or set(grades.values()) - CATEGORIES - {'Frekvens ikke kjent'}):
                    raise ValueError('Incomplete group or term')
                seen.add(term)
                hits = [{p % 512 for p in index.get(word, ()) if p // 512 == i}
                        for word in term.split(' ')]
                if (type(page) is not int or not d['page'] <= page <= d['last']
                        or set.intersection(*hits) != {page}):
                    raise ValueError('Recheck age table page')
            d['ageTable'] = dict(edition=sha, origin=url, product=product, lookupOnly=True,
                                 date=max(date, d.get('checked', date)), rows=table['rows'])


WORDING_HASH = '45d6ad34343e979b47e8fd9e17760935a7f24de54fd4d3bca5cf37b652350f46'


def attach_wording(docs, index, registry):
    """Verbatim frequency statements, separate from categories and proportions."""
    pos = {official(d): i for i, d in enumerate(docs)}
    for sha, source in registry.items():
        if (source.get('lookupOnly') is not True or not source['note'].strip()
                or not source['urls'] or not source['statement'].strip()
                or {official(d) for d in docs if d['sha256'] == sha} != set(source['urls'])):
            raise ValueError('Invalid frequency statement scope')
        rows = source['rows']
        if (len({row[1] for row in rows}) != 1 or len({row[0] for row in rows}) != len(rows)):
            raise ValueError('Require one source page and unique expressions')
        for url, date in source['urls'].items():
            i = pos[url]
            d = docs[i]
            if (d['sha256'] != sha or not d.get('url')
                    or dt.date.fromisoformat(date).isoformat() != date):
                raise ValueError('Wrong edition for source statement')
            if d.get('changed') or d.get('linkOnly') or d.get('archived'):
                continue
            if any(d.get(k) for k in ('manualNote','table','reported','summary','ageTable','spans','bindings','lookup')):
                raise ValueError('Conflicting frequency sources')
            for term, page, group in rows:
                if (not group.strip() or type(page) is not int or not d['page'] <= page <= d['last']
                        or not re.fullmatch(r'[^\W\d_]{2,55}(?: [^\W\d_]{2,55}){0,3}', term)):
                    raise ValueError('Invalid statement reference')
                hits = [{v % 512 for v in index.get(word, ()) if v // 512 == i}
                        for word in term.split()]
                if set.intersection(*hits) != {page}:
                    raise ValueError('Ambiguous statement page')
            d['wording'] = dict(edition=sha, origin=url, lookupOnly=True, rows=rows,
                                date=max(date, d.get('checked', date)), note=source['note'],
                                statement=source['statement'])


def concordance(sync=False):
    parts = list(sources())
    docs = [d for part in parts for d in part['documents']]
    raw = (ROOT/'spc-unavailable.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != 'c7bc2f76627d13b0e14759f2ab0374825bdc4c48ea2ca9be12416e93264afa7a':
        raise ValueError('Confirm document status before replacing exclusions')
    held = json.loads(raw)
    for d in docs:
        item = held.pop(official(d), None)
        if item:
            if item.pop('edition') != d['sha256'] or not d.get('linkOnly'):
                raise ValueError('Recheck excluded document')
            d.update(item)
    if held:
        raise ValueError('Unmatched exclusion')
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
                if d.get('manualNote') and not any(lo <= p <= hi for lo, hi in d['spans']):
                    raise ValueError('Pointer outside verified sections')
                if d.get('linkOnly') or not d['page'] <= p <= d['last']:
                    raise ValueError('Out-of-scope pointer')
                index[term].append((i+offset)*512+p)
        offset += len(part['documents'])
    raw = (ROOT/'spc-rows.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != TABLE_HASH:
        raise ValueError('Confirm table checks and context before changing rows')
    attach_tables(docs, index, json.loads(raw))
    raw = (ROOT/'spc-reported.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != REPORTED_HASH:
        raise ValueError('Confirm reported proportions and comparators before changing values')
    attach_reported(docs, index, json.loads(raw))
    raw = (ROOT/'spc-summaries.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != SUMMARY_HASH:
        raise ValueError('Confirm summary, group, proportions and all word pages')
    attach_summaries(docs, index, json.loads(raw))
    raw = (ROOT/'spc-ages.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != AGE_HASH:
        raise ValueError('Confirm complete group columns and product identity')
    attach_age_tables(docs, index, json.loads(raw))
    raw = (ROOT/'spc-wording.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != WORDING_HASH:
        raise ValueError('Review exact statement, context and scope')
    attach_wording(docs, index, json.loads(raw))
    words = {k:pack(sorted(v)) for k,v in sorted(index.items())}
    return {'documents':docs,'words':words,'stride':512},locks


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


def catalog_review(docs, medicines):
    """Build-only differences. Never create a binding based on a name match."""
    catalog = {m['id']:m for m in medicines}
    urls = {official(d) for d in docs}
    result = {key:[] for key in ('unseenUrls','missingIds','withdrawn','mismatched','linkOnly','changed')}
    result['unseenUrls'] = sorted({m['spc'] for m in medicines if m.get('spc')
                                  and not m.get('withdrawn') and ALLOWED.fullmatch(m['spc'])} - urls)
    for d in docs:
        url = official(d)
        if d.get('linkOnly'):
            result['changed' if d.get('changed') else 'linkOnly'].append(url)
        fields = d.get('catalogs', [d['catalog']] if 'catalog' in d else [])
        for ident,name,form,atc,ingredients in [*fields, *(b[0] for b in d.get('bindings',()))]:
            m = catalog.get(ident)
            if not m:
                result['missingIds'].append(ident)
            elif m.get('withdrawn'):
                result['withdrawn'].append(ident)
            elif ((m.get('spc'), m['name'], m.get('form'), m.get('atc')) != (url,name,form,atc)
                  or sorted(m.get('ingredients') or []) != sorted(ingredients)):
                result['mismatched'].append(ident)
    return result
