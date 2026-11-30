"""Run the real PDF regression from the same isolated files used by reference sync."""
from pathlib import Path
import subprocess
from sync_engine import stage_app_files, staging_directory
from runtime_support import node_executable, process_options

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
