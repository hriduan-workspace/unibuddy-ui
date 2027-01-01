#!/usr/bin/env python3
"""Offline checks only; never accesses Supabase or asserts runtime security."""
from pathlib import Path
import csv, hashlib, re, sys, tomllib
root = Path(__file__).resolve().parents[2]
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
errors=[]
def check(label,ok):
 print(('PASS' if ok else 'FAIL')+' | '+label)
 if not ok: errors.append(label)
cfg=(root/'public/assets/config.js').read_text()
check('browser backend disabled',bool(re.search(r'enableExperimentalBackend\s*:\s*false\b',cfg)))
for k in ('supabaseUrl','supabaseAnonKey'):
 check('browser '+k+' empty',bool(re.search(r'\b'+k+r"\s*:\s*(['\"])\1",cfg)))
s=tomllib.loads((root/'backend/supabase/config.toml').read_text())
check('automatic seeds disabled',s['db']['seed']['enabled'] is False and s['db']['seed']['sql_paths']==[])
check('legacy SQL absent',not list((root/'backend/legacy').rglob('*.sql')))
with (root/'docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv').open(newline='') as f: rows=list(csv.DictReader(f))
check('35 unique cases, all NOT TESTED',len(rows)==35 and len({r['case_id'] for r in rows})==35 and all(r['outcome']=='NOT TESTED' for r in rows))
for p in sorted((root/'backend/supabase/migrations').glob('*.sql')): print('SHA256 | '+str(p.relative_to(root))+' | '+sha(p))
check('exactly three canonical migrations',len(list((root/'backend/supabase/migrations').glob('*.sql')))==3)
# Heuristic only; cannot prove secret absence. Never print matched text.
patterns=[re.compile(rb'\bsb_secret_[A-Za-z0-9_-]{16,}'), re.compile(rb'(?i)service_role\s*[=:]\s*[\"\'][A-Za-z0-9_.-]{32,}')]
suspects=[]
for p in (root/'public').rglob('*'):
 if p.is_file() and p.stat().st_size<5_000_000:
  data=p.read_bytes()
  if any(x.search(data) for x in patterns): suspects.append(str(p.relative_to(root)))
check('no heuristic service-secret pattern in public files',not suspects)
if suspects: print('Review paths only: '+', '.join(suspects))
print('LIMITATION | offline source checks only; not an authorization, completeness, or secret audit')
sys.exit(bool(errors))
