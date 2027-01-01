#!/usr/bin/env python3
"""Local mocks only; not evidence of real authorization."""
import unittest
import mutation_probes as p
from test_synthetic_http import sample

def cfg():
 c=sample(); c['mutation_acknowledgement']=p.MUTATE_ACK; return c

def fake(c,mutate=False,missing=False):
 users=c['actors']; state={x:{'bio':'before','role':'student','status':'active'} for x in ('A','B')}; calls=[]; count=0
 def req(method,path,key,token=None,body=None):
  nonlocal count
  calls.append((method,path))
  if path.startswith('/auth/'):
   count+=1; n='A' if count==1 else 'B'; return 200,{'access_token':n,'user':{'id':users[n]['user_id'],'role':'authenticated'}}
  target=next(x for x in ('A','B') if users[x]['user_id'] in path); a=users[target]
  if method=='PATCH':
   if mutate: state[target].update(body)
   return (204,None)
  if missing: return 200,[]
  v={'user_id':a['user_id'],'university_id':a['university_id']}; v.update(state[target]); return 200,[v]
 req.calls=calls; return req

class Tests(unittest.TestCase):
 def test_unchanged_never_pass(self):
  c=cfg(); o=p.run(c,fake(c)); self.assertEqual(len(o),4); self.assertTrue(all(x['observation']=='unchanged-observed' for x in o)); self.assertNotIn('PASS',str(o))
 def test_stops_after_changed_fixture(self):
  c=cfg(); f=fake(c,mutate=True); o=p.run(c,f); self.assertEqual(o[-1]['observation'],'unauthorized-change'); self.assertEqual(sum(m=='PATCH' for m,_ in f.calls),1)
 def test_missing_controls_skip_writes(self):
  c=cfg(); f=fake(c,missing=True); o=p.run(c,f); self.assertEqual(len(o),4); self.assertFalse(any(m=='PATCH' for m,_ in f.calls))
 def test_ack_required_before_network(self):
  c=cfg(); del c['mutation_acknowledgement']; f=fake(c); self.assertRaises(p.h.Stop,p.run,c,f); self.assertEqual(f.calls,[])
if __name__=='__main__': unittest.main(verbosity=2)
