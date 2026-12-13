"""Compare public treatment references. Run separately from the app, sync and build."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from hashlib import sha256
from html.parser import HTMLParser
from http.client import HTTPException
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urldefrag, urlsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener
from urllib.error import HTTPError


class PageText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ignore = 0
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'nav', 'footer', 'noscript'):
            self.ignore += 1

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'nav', 'footer', 'noscript'):
            self.ignore = max(self.ignore - 1, 0)

    def handle_data(self, data):
        if not self.ignore:
            self.text.append(data)


def fingerprint(data, mime, charset):
    if mime not in ('text/html', 'application/xhtml+xml'):
        return '', 'ukjent format'
    page = PageText()
    page.feed(data.decode(charset or 'utf-8', errors='replace'))
    visible = ' '.join(' '.join(page.text).split())
    if len(visible) < 700 or re.search(r'Checking your browser|Just a moment\.\.\.|Access denied|Siden (ble )?ikke funnet', visible, re.I):
        return '', 'kort side, sperre eller skript'
    return sha256(visible.encode()).hexdigest(), 'HTML'


def valid(url, hosts):
    u = urlsplit(url)
    return u.scheme == 'https' and u.hostname in hosts and not u.username and not u.password and u.port in (None, 443)


class KnownSources(HTTPRedirectHandler):
    def __init__(self, hosts):
        self.hosts = hosts

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not valid(newurl, self.hosts):
            raise ValueError('unknown redirect')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch(url, hosts):
    try:
        if not valid(url, hosts):
            raise ValueError('invalid source')
        req = Request(url, headers={'User-Agent': 'IMM-Kompass public clinical reference review'})
        with build_opener(KnownSources(hosts)).open(req, timeout=15) as response:
            data = response.read(1_000_000)
            if data.startswith(b'%PDF'):
                checksum = sha256(data)
                size = len(data)
                while chunk := response.read(1_000_000):
                    size += len(chunk)
                    if size > 100_000_000:
                        return dict(status=response.status, kind='over 100 MB')
                    checksum.update(chunk)
                digest, kind = checksum.hexdigest(), 'PDF'
            else:
                data += response.read(15_000_001)
                digest, kind = ('', 'over 16 MB') if len(data) > 16_000_000 else fingerprint(
                    data, response.headers.get_content_type(), response.headers.get_content_charset())
            return dict(status=response.status, target=urldefrag(response.url).url, sha256=digest, kind=kind)
    except HTTPError as exc:
        return {'status': exc.code}
    except (OSError, ValueError, LookupError, HTTPException) as exc:
        return {'status': type(exc).__name__}


def compare(row, prior):
    if not row.get('sha256'):
        return 'Må sjekkes'
    if not prior or not prior.get('sha256'):
        return 'Nytt grunnlag'
    if row['target'] != prior['target']:
        return 'Endret mål'
    if row['sha256'] != prior['sha256']:
        return 'Endret innhold'
    if row['refs'] != prior['refs']:
        return 'Endret henvisning'
    return 'Uendret fingeravtrykk'


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--date', type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    output = args.folder
    output.mkdir(parents=True, exist_ok=True)
    path = output / f'kilder-{args.date}.json'
    older = sorted(p for p in output.glob('kilder-????-??-??.json') if p.name < path.name)
    previous = json.loads(older[-1].read_text('utf-8')) if older else {}
    source_test = Path(__file__).with_name('test_treatment_overviews.cjs')
    refs = json.loads(subprocess.check_output(['node', str(source_test), '--source-index']))
    grouped = {}
    for key, (title, url) in refs.items():
        grouped.setdefault(urldefrag(url).url, {})[key] = [title, url]
    hosts = {urlsplit(u).hostname for u in grouped}
    rows = {}
    with ThreadPoolExecutor(max_workers=5) as pool:
        for url, result in zip(grouped, pool.map(lambda u: fetch(u, hosts), grouped)):
            rows[url] = dict(refs=grouped[url], **result)
    changed = {url: compare(row, previous.get(url)) for url, row in rows.items()}
    counts = Counter(changed.values())
    removed = sorted(set(previous) - set(rows))
    report = [f'# Kildekontroll {args.date}', '', f'{len(rows)} adresser i behandlingsoversikter og legemiddelprøver. '
              + ('Sammenlignet med ' + older[-1].stem + '.' if older else 'Første måling. Ingen historisk sammenligning.'),
              '', 'Fingeravtrykk gjelder teknisk innhold. Kontroller utgivers dato, anbefaling, målgruppe, unntak og erstatningskilder før endring av regler.',
              '', *[f'- {k} · {v}' for k, v in counts.items()], f'- Utgått fra registeret · {len(removed)}',
              '', '| Resultat | Kilde | Svar |', '| --- | --- | --- |']
    for url in sorted(rows, key=lambda u: (changed[u] not in ('Må sjekkes','Endret innhold','Endret mål'), changed[u], u)):
        row = rows[url]
        title, link = next(iter(row['refs'].values()))
        report.append(f"| {changed[url]} | [{title}](<{link}>) | {row['status']} {row.get('kind','')} |")
    report.extend(f'| Fjernet | [Tidligere lenke](<{u}>) | – |' for u in removed)
    if not any(r.get('sha256') for r in rows.values()):
        raise RuntimeError('Ingen kontrollerbare svar. Tidligere måling beholdes.')
    path.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding='utf-8')
    path.with_suffix('.md').write_text('\n'.join(report)+'\n', encoding='utf-8')
    print(len(rows), counts, 'removed', len(removed))


if __name__ == '__main__':
    main()
