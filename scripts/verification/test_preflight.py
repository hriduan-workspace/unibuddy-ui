#!/usr/bin/env python3
"""Tests the offline checker, not Supabase; validates expected fail-closed patterns."""
import subprocess,sys
from pathlib import Path
p=Path(__file__).with_name('preflight.py')
r=subprocess.run([sys.executable,str(p)],capture_output=True,text=True)
assert r.returncode==0, r.stdout+r.stderr
assert '35 unique cases, all NOT TESTED' in r.stdout
assert 'offline source checks only' in r.stdout
print('PASS offline preflight smoke test; no live service called')
