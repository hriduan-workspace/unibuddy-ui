#!/usr/bin/env python3
"""Offline mock-only checks. Does not verify Supabase, SQL, or live security."""
import json, os, subprocess, sys, tempfile, unittest
from pathlib import Path
import synthetic_http as h

U=lambda n: f'{n:08x}-0000-4000-8000-000000000001'
def sample():
    return {'project_ref':h.PROJECT,'acknowledgement':h.ACK,'reviewer':'reviewer','tester':'tester','teardown_owner':'owner','approval_ref':'ticket-1','baseline_archive_sha256':h.BASELINE_SHA256,'anon_key':'sb_publishable_abcdefghijklmnop', 'actors':{n:{'user_id':U(i),'university_id':U(i+10),'email':'synthetic@invalid','password':'not-real','fixtures':{t:U(i*100+j) for j,t in enumerate(h.TABLES)}} for n,i in [('A',1),('B',2)]}}

def fake(c, leak=False, positive=True, storage=False):
    def req(method,path,key,token=None,body=None):
        if path.startswith('/auth/'):
            # The tests have same fake email so assign sessions in order.
            req.count+=1; n='A' if req.count==1 else 'B'
            return 200, {'access_token':n,'user':{'id':c['actors'][n]['user_id'],'role':'authenticated'}}
        n=token; other='B' if n=='A' else 'A'
        if path.startswith('/storage/'):
            if storage and c['storage_objects'][n] in path: return 200,None
            return (200 if leak else 404),None
        if any('/'+x+'?' in path for x in h.FROZEN): return 403,None
        own=c['actors'][n]; foreign=c['actors'][other]
        if own['user_id'] in path: return (200,[{'user_id':own['user_id'],'university_id':own['university_id']}] if positive else [])
        if foreign['user_id'] in path: return (200,[{'user_id':foreign['user_id']}] if leak else [])
        for table in h.TABLES:
            if '/'+table+'?' in path:
                if own['fixtures'][table] in path: return (200,[{'id':own['fixtures'][table],'university_id':own['university_id']}] if positive else [])
                return (200,[{'id':foreign['fixtures'][table]}] if leak else [])
        raise AssertionError('unexpected request')
    req.count=0
    return req

class Tests(unittest.TestCase):
    def test_filtered_are_not_case_passes(self):
        c=sample(); obs=h.run(c,fake(c)); self.assertEqual(len([x for x in obs if x['observation']=='filtered']),10)
        self.assertFalse(any(x['observation']=='PASS' for x in obs))
    def test_visible_leak_not_masked_by_missing_control(self):
        c=sample(); obs=h.run(c,fake(c,leak=True,positive=False)); self.assertEqual(len([x for x in obs if x['observation']=='visible-leak']),10)
    def test_missing_positive_control(self):
        c=sample(); obs=h.run(c,fake(c,positive=False)); self.assertEqual(len([x for x in obs if x['observation']=='positive-control-missing']),10)
    def test_storage_positive_and_cross_read(self):
        c=sample(); c['storage_objects']={n:c['actors'][n]['university_id']+'/synthetic/fixture.txt' for n in ('A','B')}
        obs=h.run(c,fake(c,storage=True)); self.assertEqual(len([x for x in obs if x['observation']=='denied-or-hidden']),2)
    def test_login_identity_failure_stops(self):
        c=sample(); self.assertRaises(h.Stop,h.run,c,lambda *a,**kw:(200,{'access_token':'X','user':{'id':U(999),'role':'authenticated'}}))
    def test_config_and_evidence_permissions(self):
        c=sample()
        with tempfile.TemporaryDirectory() as d:
            os.chmod(d,0o700); p=Path(d)/'credentials.json'; p.write_text(json.dumps(c)); os.chmod(p,0o600)
            self.assertEqual(h.read_config(p)['project_ref'],h.PROJECT)
            os.chmod(p,0o644); self.assertRaises(h.Stop,h.read_config,p); os.chmod(p,0o600)
            c['anon_key']='sb_'+'secret_'+'abcdefghijklmnop'; p.write_text(json.dumps(c)); self.assertRaises(h.Stop,h.read_config,p)
            c=sample(); evidence=Path(d)/'result.json'; h.write_evidence(c,[],evidence)
            data=json.loads(evidence.read_text()); self.assertEqual(len(data['case_outcomes']),35); self.assertEqual(set(data['case_outcomes'].values()),{'NOT TESTED'})
            self.assertEqual(os.stat(evidence).st_mode & 0o777,0o600); self.assertRaises(h.Stop,h.write_evidence,c,[],evidence)
            self.assertNotIn(c['anon_key'],evidence.read_text()); self.assertNotIn('not-real',evidence.read_text())
    def test_wrong_archive_baseline_rejected(self):
        c=sample(); c["baseline_archive_sha256"]="0"*64
        with tempfile.TemporaryDirectory() as d:
            os.chmod(d,0o700); p=Path(d)/"config.json"; p.write_text(json.dumps(c)); os.chmod(p,0o600)
            self.assertRaises(h.Stop,h.read_config,p)
    def test_cli_requires_explicit_live_switch(self):
        r=subprocess.run([sys.executable,str(Path(h.__file__)),'--config','none','--evidence','none'],capture_output=True,text=True)
        self.assertNotEqual(r.returncode,0); self.assertIn('No network',r.stderr)
if __name__=='__main__': unittest.main(verbosity=2)
