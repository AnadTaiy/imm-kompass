"""Offline cases for build-time SPC version checks."""
import datetime as dt
import gzip
import json
import unittest
from unittest.mock import patch

import spc_versions as versions

URL = 'https://www.ema.europa.eu/no/documents/product-information/fixture_no.pdf'
HASH = 'a' * 64
PINS = {URL: (HASH, '2026-01-10')}
TODAY = dt.date(2026, 1, 15)
ROW = dict(date='2026-01-12', attempt='2026-01-12', version='c' * 16,
           sha256=HASH, sections=1, terms=[[0, 0, 2]])


def pack(rows, **options):
    data = dict(schema=1, clinical=False, source='DMP FEST (NLOD), DMP/EMA SPC 4.8',
                names=list(versions.TERMS), records=rows)
    data.update(options)
    return gzip.compress(json.dumps(data).encode())


def check(row, **kw):
    return versions.inspect_index(pack({URL: row}), PINS, TODAY, **kw)


class VersionChecks(unittest.TestCase):
    def test_identical(self):
        self.assertEqual(check(ROW), (set(), {URL: {'sha256': HASH, 'checked': ROW['date']}}))

    def test_changed_and_conflicting(self):
        for date in ['2026-01-10', '2026-01-11']:
            self.assertEqual(check(dict(ROW, sha256='b' * 64, attempt=date, date=date)), ({URL}, {}))

    def test_no_new_record_on_failure(self):
        for row in [{}, None, {'attempt': '2026-01-12'}, dict(ROW, date='2026-01-09'),
                    dict(ROW, attempt='2026-01-13'), dict(ROW, date='2026-01-10', attempt='2026-01-10'),
                    dict(ROW, date='2026-02-01'), dict(ROW, sha256='short'), dict(ROW, sections=0),
                    dict(ROW, terms=[[0, 1, 1]]), dict(ROW, version=''), dict(ROW, attempt=None),
                    {k:v for k,v in ROW.items() if k != 'attempt'}]:
            with self.subTest(row=row):
                self.assertEqual(check(row), (set(), {}))

    def test_stale_and_older(self):
        self.assertEqual(versions.inspect_index(pack({URL: ROW}), PINS,
                         dt.date(2026, 2, 16)), (set(), {}))
        self.assertEqual(check(dict(ROW, date='2026-01-09', attempt='2026-01-09',
                                    sha256='f' * 64)), (set(), {}))

    def test_withdrawal_and_existing_hold(self):
        for raw in [b'bad', pack({}), pack({URL: ROW})]:
            self.assertEqual(versions.inspect_index(raw, PINS, TODAY, [URL]), ({URL}, {}))

    def test_exact_url(self):
        self.assertEqual(versions.inspect_index(pack({URL+'?q': ROW}), PINS, TODAY), (set(), {}))

    def test_rejects_bad_source_schema_and_compression(self):
        rows = {URL: ROW}
        for raw in [pack(rows, clinical=True), pack(rows, schema=True), pack(rows, source='other'),
                    pack(rows, names=[]), pack(rows)[:-1], pack(rows)[:10], b'', b'bad', None]:
            self.assertEqual(versions.inspect_index(raw, PINS, TODAY), (set(), {}))
        with patch.object(versions, 'MAX_JSON', 10):
            self.assertEqual(versions.inspect_index(pack(rows), PINS, TODAY), (set(), {}))

    def test_duplicate_key(self):
        raw = gzip.decompress(pack({URL:ROW})).replace(b'"schema": 1', b'"schema": 1, "schema": 1')
        self.assertEqual(versions.inspect_index(gzip.compress(raw), PINS, TODAY), (set(), {}))

    def test_no_network_during_comparison(self):
        with patch.object(versions.urllib.request, 'build_opener') as opener:
            check(ROW)
            opener.assert_not_called()


if __name__ == '__main__':
    unittest.main()
