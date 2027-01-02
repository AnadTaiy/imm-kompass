"""Run the real PDF regression from the same isolated files used by reference sync."""
from pathlib import Path
import subprocess
from sync_engine import stage_app_files, staging_directory
from runtime_support import node_executable, process_options

from sync_engine import select_code_url
page = 'https://www.helsedirektoratet.no/koder/'
def links(*names):
    return ''.join(f'<a href="{name}"></a>' for name in names)
old = 'Kodeliste%20ICD-10%202026.xlsx'
annual = 'ICD-10%202027%20kodefil%20publisert%2007.10.2026.xlsx'
diff = 'Endringsdokument ICD-10 2026-2027 publisert 07.10.2026.xlsx'
assert select_code_url('icd',2026,links(annual,old,diff),page)==page+old
assert select_code_url('icd',2027,links(diff,annual,old,annual),page)==page+annual
icpc = 'Fil 1 2027 - ICPC-2 koderegister med utvidet termsett (flere linjer per kode).xlsx'
assert select_code_url('icpc',2027,links('Fil 5 2027 - ICPC-2B.xlsx',icpc),page)==page+icpc
for docs in [links(diff,old),links(annual,'ICD-10 2027 kodefil.xlsx'),links('https://example.invalid/'+annual)]:
    try:
        select_code_url('icd',2027,docs,page)
    except ValueError:
        pass
    else:
        raise AssertionError('Missing, duplicate or foreign code source accepted')

work = Path(__file__).resolve().parent
with staging_directory(work) as stage:
    stage_app_files(work, stage)
    result = subprocess.run(
        [node_executable(), str(stage / 'test_comparison_pdf.cjs')],
        capture_output=True, encoding='utf-8', timeout=90, **process_options())
    assert result.returncode == 0, result.stdout + result.stderr
    # A missing asset must still fail: never bypass the export regression in sync.
    (stage / 'export-font.ttf').unlink()
    missing = subprocess.run(
        [node_executable(), str(stage / 'test_comparison_pdf.cjs')],
        capture_output=True, encoding='utf-8', timeout=90, **process_options())
    assert missing.returncode != 0 and 'export-font.ttf' in missing.stderr
print('PASS: staged PDF export includes its font; missing-font failure remains detectable.')
