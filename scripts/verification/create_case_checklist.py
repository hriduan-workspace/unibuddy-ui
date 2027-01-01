#!/usr/bin/env python3
"""Offline case cards, no execution and no results. Prints to stdout."""
import csv
from pathlib import Path
root=Path(__file__).resolve().parents[2]
with (root/'docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv').open(newline='') as f: rows=list(csv.DictReader(f))
print('# Synthetic verification case cards\n\nThese are instructions, not executable tests or evidence. All cases NOT TESTED. Follow the gate in DISPOSABLE_EXECUTION.md.\n')
for r in rows:
 print('## '+r['case_id']+' — '+r['group'])
 print('- Scenario: '+r['scenario'])
 print('- Actor: '+r['actor_fixture']+'; status: '+r['actor_status']+'; actor tenant: '+r['actor_tenant']+'.')
 print('- Target: '+r['target_resource']+'; tenant: '+r['target_tenant']+'; operation: '+r['operation']+'.')
 print('- Expected: '+r['expected_result'])
 print('- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.\n')
