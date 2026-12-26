"""Build-time SPC hash comparison. No PDF retrieval, no patient or symptom data."""
import datetime as dt
import gzip
import io
import json
import re
import urllib.request
import zlib

from adverse_sync import ALLOWED, NoRedirect
from spc_monitor import TERMS, validate

INDEX_URL = 'https://raw.githubusercontent.com/AnadTaiy/imm-kompass/spc-index-data/index.json.gz'
MAX_ARCHIVE = 2_000_000
MAX_JSON = 12_000_000


def fetch_index():
    """Only for an explicit online build. No redirect, retry or alternate origin."""
    with urllib.request.build_opener(NoRedirect()).open(INDEX_URL, timeout=12) as response:
        if response.status != 200 or response.geturl() != INDEX_URL:
            raise ValueError('Unexpected SPC index response')
        raw = response.read(MAX_ARCHIVE + 1)
    if len(raw) > MAX_ARCHIVE:
        raise ValueError('SPC archive too large')
    return raw


def _unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError('Duplicate metadata key')
    return obj


def _records(raw):
    if not isinstance(raw, bytes) or len(raw) > MAX_ARCHIVE:
        raise ValueError('Invalid SPC archive')
    with gzip.GzipFile(fileobj=io.BytesIO(raw)) as fp:
        body = fp.read(MAX_JSON + 1)
    if len(body) > MAX_JSON:
        raise ValueError('SPC index too large')
    data = json.loads(body.decode('utf-8'), object_pairs_hook=_unique)
    if (not isinstance(data, dict) or type(data.get('schema')) is not int
            or data['schema'] != 1 or data.get('clinical') is not False
            or data.get('source') != 'DMP FEST (NLOD), DMP/EMA SPC 4.8'
            or data.get('names') != list(TERMS) or not isinstance(data.get('records'), dict)):
        raise ValueError('Incompatible SPC archive')
    return data['records']


def previous_record(raw, url, sha, date):
    """Check a known historical conflict against an archived observation."""
    try:
        row = _records(raw).get(url)
        return (isinstance(row, dict) and row.get('sha256') == sha and row.get('date') == date
                and row.get('attempt', date) == date)
    except (ValueError, EOFError, OSError, RecursionError, zlib.error):
        return False


def inspect_index(raw, pins, today=None, withdrawn=()):
    """Return (blocked URLs, {URL: {checked, sha256}}) for exact URL pins.

    pins maps URL to (full file SHA-256, ISO date known to include the local
    observation). Missing records are NOT withdrawals. Supply confirmed FEST
    withdrawals or previously blocked URLs separately. Date is a successful
    index check (possibly HTTP 304), not an issue date or clinical approval.
    """
    today = today or dt.datetime.now(dt.timezone.utc).date()
    blocked = set(withdrawn).intersection(pins)
    matches = {}
    try:
        records = _records(raw)
    except (ValueError, EOFError, OSError, RecursionError, zlib.error):
        return blocked, matches
    for url, pin in pins.items():
        row = records.get(url)
        if url in blocked or not isinstance(row, dict) or not ALLOWED.fullmatch(url):
            continue
        try:
            expected, baseline = pin
            if not re.fullmatch('[0-9a-f]{64}', expected):
                continue
            local = dt.date.fromisoformat(baseline)
            current = validate(row, today)
            checked = dt.date.fromisoformat(row['date'])
            if checked < local or checked.isoformat() != row['date']:
                continue
            if row['sha256'] != expected:
                # A same-day conflict cannot establish order. Hold either way.
                blocked.add(url)
            elif current and checked > local and row.get('attempt') == row['date']:
                matches[url] = {'checked': row['date'], 'sha256': expected}
        except (ValueError, TypeError, KeyError, OverflowError):
            continue
    return blocked, matches
