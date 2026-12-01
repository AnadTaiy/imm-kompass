"""Explicit public-reference refresh. No medicine data or patient records are read.
Run with the intended effective date; future/inactive concepts are excluded.
"""
import argparse, datetime, hashlib, json, re
from pathlib import Path
from urllib.request import Request, urlopen

BASE = 'https://fat.kote.helsedirektoratet.no/api/code-systems/'

def download(system):
    rows = []
    for page in range(1, 101):
        url = BASE + system + '?pageSize=5000&pageNumber=' + str(page)
        if system == 'ICPC2':
            url += '&includeIcpc2b=true'
        with urlopen(Request(url, headers={'User-Agent': 'IMM-Kompass diagnosis reference/1.0'}), timeout=60) as response:
            data = json.load(response)
        if not data.get('succeeded') or data['pageNumber'] != page:
            raise ValueError('Incomplete FinnKode response')
        rows.extend(data['data'])
        if page == data['totalPages']:
            if len(rows) != data['totalRecords']:
                raise ValueError('Incomplete FinnKode pagination')
            return rows
    raise ValueError('Unexpected FinnKode page count')

def reference_rows(icd, icpc, effective):
    active = lambda d: d.get('active') is True and d.get('validFrom', '')[:10] <= effective
    # Annual ICD XLSX already contains reportable codes; FAT supplies omitted categories.
    categories = [['ICD-10', d['codeValue'], d['nameNorwegian'], 'nonreportable'] for d in icd
                  if active(d) and re.fullmatch(r'[A-Z]\d{2}(?:\.[A-Z0-9]+)?', d['codeValue']) and d.get('reportableNpr') is False]
    terms = []
    for d in icpc:
        if not active(d):
            continue
        code = d['codeValue']
        base = code.split('.')[0]
        if not re.fullmatch(r'[A-Z]\d{2,3}', base):
            continue  # Chapters and intervals are navigation, not diagnosis/contact codes.
        row = ['ICPC-2', base, d['nameNorwegian']]
        if d.get('isEnrichedCode'):
            row.append(code)  # Searchable ICPC-2B term, registered under its parent ICPC-2 code.
        terms.append(row)
    return categories, terms

def save_reference(work, icd, icpc, effective):
    work = Path(work)
    categories, terms = reference_rows(icd, icpc, effective)
    if len(categories) < 1000 or len(terms) < 15000:
        raise ValueError('Unexpectedly incomplete diagnosis reference')
    files = ['diagnosis-icd-categories.json']
    payloads = {files[0]: categories}
    for i in range(0, len(terms), 4000):
        name = f'diagnosis-icpc-terms-{i//4000+1}.json'
        files.append(name)
        payloads[name] = terms[i:i+4000]
    for name, rows in payloads.items():
        (work/name).write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    digest = hashlib.sha256(b''.join((work/name).read_bytes() for name in files)).hexdigest()
    manifest = {'checked': effective, 'source': BASE, 'icdCategories': len(categories), 'icpcTerms': len(terms), 'sha256': digest, 'files': files}
    (work/'diagnosis-reference.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    return manifest

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--date', default=datetime.date.today().isoformat())
    args = parser.parse_args()
    datetime.date.fromisoformat(args.date)
    print(json.dumps(save_reference(Path(__file__).parent, download('ICD10'), download('ICPC2'), args.date)))
