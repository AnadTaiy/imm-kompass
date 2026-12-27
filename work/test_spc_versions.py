"""Offline cases for build-time SPC version checks."""
import datetime as dt
import gzip
import json
import unittest
from unittest.mock import patch

import spc_versions as versions
from spc_public import attach_reported, attach_tables, catalog_review, validate_rows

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

    def test_receipt_is_specific_to_date_hash_and_address(self):
        blob = pack({URL: ROW})
        self.assertTrue(versions.previous_record(blob, URL, HASH, ROW['date']))
        for url,sha,date in [(URL+'x', HASH, ROW['date']), (URL, 'e'*64, ROW['date']),
                             (URL, HASH, '2026-01-13')]:
            self.assertFalse(versions.previous_record(blob, url, sha, date))
        self.assertFalse(versions.previous_record(blob[:-1], URL, HASH, ROW['date']))

    def test_catalog_change_report(self):
        fields = ['ID','A','F','ATC',['C','D']]
        doc = dict(url=URL,bindings=[[fields,2,3,1]])
        m = dict(id='ID',name='A',form='F',atc='ATC',ingredients=['D','C'],spc=URL)
        self.assertFalse(any(catalog_review([doc],[m]).values()))
        self.assertEqual(catalog_review([doc],[])['missingIds'],['ID'])
        self.assertEqual(catalog_review([doc],[dict(m,withdrawn=True)])['withdrawn'],['ID'])
        other = URL.replace('fixture','another')
        diff = catalog_review([doc],[dict(m,spc=other)])
        self.assertEqual(diff['unseenUrls'],[other])
        self.assertEqual(diff['mismatched'],['ID'])

    def test_source_table_bound_to_word_page_and_edition(self):
        doc = dict(url=URL,sha256=HASH,page=2,last=5)
        table = {HASH:dict(urls={URL:ROW['date']},rows=[['ord',3,'Vanlige','S']],note='')}
        for field in ['linkOnly','changed']:
            blocked = {**doc,field:True}
            attach_tables([blocked],{},table)
            self.assertNotIn('table',blocked)
        for wrong,index in [(dict(doc,sha256='7'*64),{'ord':[3]}),(doc,{'ord':[2]}),(doc,{'ord':[515]})]:
            with self.assertRaises(ValueError):
                attach_tables([wrong],index,table)
        attach_tables([doc],{'ord':[3]},table)
        self.assertEqual(doc['table']['edition'],HASH)

    def test_literal_unknown_requires_source_note_and_document_scope(self):
        doc = dict(url=URL,sha256=HASH,page=2,last=5)
        table = dict(urls={URL:ROW['date']}, rows=[['ord',3,'Ukjent frekvens','S']],
                     note='Tabellen oppgir «Ukjent frekvens».', lookupOnly=True)
        for patch in [dict(lookupOnly=False), dict(note='Mangler data'),
                      dict(rows=[['ord',3,'Uavklart','S']])]:
            with self.assertRaises(ValueError):
                attach_tables([doc.copy()],{'ord':[3]},{HASH:{**table,**patch}})
        attach_tables([doc],{'ord':[3]},{HASH:table})
        self.assertTrue(doc['table']['lookupOnly'])
        self.assertEqual(doc['table']['rows'][0][2],'Ukjent frekvens')

    def test_scope_and_independent_pages_for_approved_phrases(self):
        doc = dict(url=URL,sha256=HASH,page=2,last=6)
        row = ['sløret syn',3,'Vanlige','Øyesykdommer']
        data = dict(urls={URL:ROW['date']},rows=[row],lookupOnly=True,
                    phrases=[row[0]],note='Tabell 1')
        index = {'sløret':[3,4],'syn':[3,5,516]}
        def attach(source=doc, refs=index, **patch):
            out = source.copy()
            attach_tables([out],refs,{HASH:{**data,**patch}})
            return out['table']
        self.assertEqual(attach()['rows'],[row])
        for refs in [{'sløret syn':[3]}, {'sløret':[3]}, {'sløret':[3],'syn':[4,515]},
                     {'sløret':[3,4],'syn':[3,4]}]:
            with self.assertRaises(ValueError):
                attach(refs=refs)
        for patch in [dict(lookupOnly=False),dict(phrases=[]),dict(phrases=['syn sløret']),
                      dict(note=' '),dict(pairedPages=[3,4]),dict(lines=[row[0]]),
                      dict(rows=[row,['syn',3,*row[2:]]]),dict(rows=[row,row]),
                      dict(rows=[[row[0],3,'sjeldne',row[3]]])]:
            with self.assertRaises(ValueError):
                attach(**patch)
        for patch in [dict(bindings=[['id',2,6,1]]),dict(sha256='7'*64)]:
            with self.assertRaises(ValueError):
                attach(source={**doc,**patch})

    def test_reported_proportions_need_exact_context_and_comparator(self):
        doc = dict(url=URL,sha256=HASH,page=5,last=8)
        source = dict(origin=URL, date=ROW['date'], page=5, lookupOnly=True, kind='trial',
                      note='Asacol 800 mg og placebo', values={'hematuri':['2,9 %','2,1 %']})
        def attach(pages=(5,), d=doc, **patch):
            out = d.copy()
            attach_reported([out], {'hematuri':pages}, {HASH:{**source, **patch}})
            return out
        ok = attach()
        self.assertNotIn('table',ok)
        self.assertEqual(ok['reported']['edition'],HASH)
        self.assertEqual(ok['reported']['values'],source['values'])
        self.assertNotIn('reported',attach(d={**doc,'linkOnly':True}))
        self.assertNotIn('reported',attach(d={**doc,'changed':True}))
        for patch in [dict(lookupOnly=False), dict(note=' '), dict(kind='summary'), dict(kind='unknown'),
                      dict(page=6), dict(values={}), dict(values={'hematuri':['2,9 %']}),
                      dict(values={'hematuri':['Vanlige','2,1 %']}), dict(values={'hematuri':['110,4 %','0,1 %']})]:
            with self.assertRaises(ValueError):
                attach(**patch)
        for pages in [[], [6], [5,6]]:
            with self.assertRaises(ValueError):
                attach(pages=pages)
        for change in [dict(sha256='b'*64), dict(manualNote='1'), dict(table={'rows':[]}),
                       dict(bindings=[['id',5,7,1]])]:
            with self.assertRaises(ValueError):
                attach(d={**doc,**change})

    def test_treatment_must_match_the_only_page_of_the_term(self):
        doc = dict(url=URL, sha256=HASH, page=12, last=29)
        rows = [['hypertensjon',14,'Vanlige','Karsykdommer'],
                ['rennende nese',18,'Svært vanlige','Sykdommer i respirasjonsorganer, thorax og mediastinum']]
        notes = {'14':'Monoterapi', '18':'Kombinasjon med trastuzumab'}
        data = dict(urls={URL:ROW['date']}, rows=rows, phrases=['rennende nese'], lookupOnly=True, note=notes)
        idx = {'hypertensjon':[14], 'rennende':[18], 'nese':[18]}
        def attach(source=doc, refs=idx, **patch):
            out = source.copy()
            attach_tables([out], refs, {HASH:{**data, **patch}})
            return out['table']
        self.assertEqual(attach()['note'], notes)
        for note in [None, {}, {'14':'Monoterapi'}, {**notes,'18':' '}, {**notes,'18':'Monoterapi'},
                     {**notes,'19':'Annet'}, {**notes,'18':[]}, list(notes.values())]:
            with self.assertRaises(ValueError):
                attach(note=note)
        for patch in [dict(lookupOnly=False), dict(lines=[]), dict(pairedPages=[14,18]), dict(sections=[[12,16],[17,29]])]:
            with self.assertRaises(ValueError):
                attach(**patch)
        for refs in [{**idx,'hypertensjon':[14,18]}, {**idx,'hypertensjon':[18]},
                     {**idx,'rennende':[14,18],'nese':[14,18]}]:
            with self.assertRaises(ValueError):
                attach(refs=refs)
        with self.assertRaises(ValueError):
            attach(source={**doc,'bindings':[['id',12,29,1]]})

    def test_independent_indication_tables_need_two_exact_matches(self):
        doc = dict(url=URL, sha256=HASH, page=2, last=16)
        row = ['ord',3,'Vanlige','S']
        other = ['ord',13,'Vanlige','S']
        data = dict(urls={URL:ROW['date']}, rows=[row,other], lookupOnly=True,
                    note='Begge tabeller', pairedPages=[3,13])
        def attach(pages, **patch):
            out = doc.copy()
            attach_tables([out],{'ord':pages},{HASH:{**data,**patch}})
            return out['table']
        self.assertEqual(attach([3,13])['pairedPages'],[3,13])
        for pages in [[3],[13],[3,3],[3,4,13]]:
            with self.assertRaises(ValueError):
                attach(pages)
        for patch in [dict(lookupOnly=False),dict(note=''),dict(sections=[[2,3],[4,16]]),
                      dict(pairedPages=[3]),dict(pairedPages=[13,3]),dict(pairedPages=[3,3]),
                      dict(rows=[row]),dict(rows=[row,row]),dict(rows=[row,['ord',13,'Vanlige','T']]),
                      dict(rows=[row,['ord',13,'Sjeldne','S']])]:
            with self.assertRaises(ValueError):
                attach([3,13],**patch)

    def test_multi_section_requires_all_and_agreement(self):
        r = ['ord',3,'Vanlige','S']
        r2 = ['ord',13,'Vanlige','S']
        data = dict(urls={URL:ROW['date']},rows=[r,r2],note='Gruppe',sections=[[2,4],[12,16]])
        validate_rows(data)
        for patch in [dict(rows=[r]), dict(rows=[r,r]), dict(sections=[]),
                      dict(sections=[[2,4],[4,16]]), dict(note=''),
                      dict(rows=[r,['ord',13,'Sjeldne','S']]),
                      dict(rows=[r,['ord',13,'Vanlige','T']])]:
            with self.assertRaises(ValueError):
                validate_rows({**data,**patch})
        wrong = dict(url=URL,sha256=HASH,page=2,last=16,bindings=[[[],12,12,2]])
        with self.assertRaises(ValueError):
            attach_tables([wrong],{'ord':[3,13]},{HASH:data})

    def test_no_network_during_comparison(self):
        with patch.object(versions.urllib.request, 'build_opener') as opener:
            check(ROW)
            opener.assert_not_called()


if __name__ == '__main__':
    unittest.main()
