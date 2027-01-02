import json
from pathlib import Path
from diagnosis_catalog import extend_diagnoses
from refresh_diagnoses import reference_rows

work = Path(__file__).resolve().parent
catalog = json.loads((work/'catalog/catalog.json').read_text(encoding='utf-8'))
rows, meta = extend_diagnoses(catalog['diagnoses'], work)
assert extend_diagnoses(rows, work)[0] == rows, 'Merging must be idempotent'
assert any(d == ['ICD-10','M81','Osteoporose uten patologisk brudd','nonreportable'] for d in rows)
assert any(d[:2] == ['ICD-10','M81.9'] for d in rows)
assert any(d[:2] == ['ICPC-2','L95'] and d[-1] == 'L95.0003' for d in rows)
assert not any(d[1] in ['XIII','M80-M85','ICD-10','ICPC-2'] for d in rows)
fixture = {'codeValue':'M81','nameNorwegian':'Test','active':True,'validFrom':'2020-01-01','reportableNpr':False}
icd, icpc = reference_rows([fixture,{**fixture,'codeValue':'M82','validFrom':'2027-01-01'},
                           {**fixture,'codeValue':'M83','active':False}], [], '2026-11-30')
assert len(icd) == 1 and icd[0][1] == 'M81' and not icpc
_, terms = reference_rows([], [{'codeValue':'L95.0003','nameNorwegian':'Test','active':True,
                              'validFrom':'2020-01-01','isEnrichedCode':True}], '2026-11-30')
assert terms == [['ICPC-2','L95','Test','L95.0003']], 'Enriched term retains parent coding'
assert meta['icdCategories'] == 1593 and meta['icpcTerms'] == 17686
assert meta['icpcYear'] == 2027 and catalog['meta']['diagnosisYear'] >= 2027
assert all(d[1]==d[1].strip() for d in rows)
assert any(d[:3]==['ICPC-2','R05','Kronisk hoste'] for d in rows)
assert ['ICPC-2','A041','Myalgisk encefalomyelopati','A041.0001'] in rows
assert ['ICPC-2','A04','Slapphet/tretthet','A04.0000'] in rows
assert not any(d[1]=='A04' and 'encefalomyelopati' in d[2].lower() for d in rows)
assert any(d[1:3]==['E50.2','A-vitaminmangel med hornhinnetørrhet'] for d in rows)
assert not any(d[1]=='E50.2' and 'konjunktival' in d[2] for d in rows)
print('PASS: diagnosis hierarchy, enriched terms, canonical coding, inactive/future exclusions and idempotent merge.')
