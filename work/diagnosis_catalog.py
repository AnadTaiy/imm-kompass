"""Merge dated FinnKode hierarchy/term supplements without inventing diagnoses."""
import hashlib, json
from pathlib import Path

def extend_diagnoses(rows, work):
    work = Path(work)
    manifest = json.loads((work / 'diagnosis-reference.json').read_text(encoding='utf-8'))
    result = [list(row) for row in rows]
    positions = {tuple(row[:3]): i for i, row in enumerate(result)}
    digest = hashlib.sha256()
    for name in manifest['files']:
        if Path(name).name != name or not name.startswith('diagnosis-') or not name.endswith('.json'):
            raise ValueError('Invalid diagnosis supplement filename')
        payload = (work / name).read_bytes()
        digest.update(payload)
        for row in json.loads(payload):
            key = tuple(row[:3])
            if key in positions:
                previous = result[positions[key]]
                if row[0] == 'ICPC-2' and len(previous) > 3 and len(row) > 3:
                    row = row[:3] + [' '.join(dict.fromkeys(previous[3].split() + row[3].split()))]
                result[positions[key]] = row
            else:
                positions[key] = len(result)
                result.append(row)
    if digest.hexdigest() != manifest['sha256']:
        raise ValueError('Diagnosis supplement hash mismatch')
    return result, manifest
