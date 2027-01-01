#!/usr/bin/env python3
"""Mock-only tests; no network or security verification."""
import json, unittest
import state_and_signed_probes as p
from test_synthetic_http import sample,U

def cfg():
 c=sample(); c['state_acknowledgement']=p.STATE_ACK
 c['state_actors']={s:{'user_id':U(40+i),'tenant':'A' if i%2==0 else 'B','email':s+'@invalid','password':'fake'} for i,s in enumerate(p.STATES)}
 c['storage_objects']={n:c['actors'][n]['university_id']+'/synthetic/fixture.txt' for n in ('A','B')}; c['signed_url_acknowledgement']=p.SIGN_ACK
 return c

def fake(c,leak=False,missing=False,sign_leak=False):
 actors={**c['actors'],**c['state_actors']}; emails={a['email']:n for n,a in actors.items()}; counts={'login':0}
 # sample() uses the same fake email for A/B; issue those sessions in sequence.
 def req(method,path,key,token=None,body=None):
  if path.startswith('/auth/'):
   counts['login']+=1; n=('A' if counts['login']==1 else 'B') if counts['login']<=2 else emails[body['email']]
   return 200,{'access_token':n,'user':{'id':actors[n]['user_id'],'role':'authenticated'}}
  if '/rpc/ub_is_member' in path:
   return 200, body['p_university_id']==actors[token]['university_id']
  if '/rpc/ub_has_role' in path: return 200,False
  if path.startswith('/storage/'):
   return (200,{'signedURL':'SECRET-URL'}) if sign_leak else (403,None)
  table=next(t for t in p.h.TABLES if '/'+t+'?' in path)
  for tenant in ('A','B'):
   a=actors[tenant]
   if a['fixtures'][table] in path:
    if token==tenant and not missing: return 200,[{'id':a['fixtures'][table],'university_id':a['university_id']}]
    return 200,([{'id':a['fixtures'][table]}] if leak else [])
  raise AssertionError(path)
 return req

class Tests(unittest.TestCase):
 def test_state_and_anonymous_probes(self):
  c=cfg(); o=p.run(c,fake(c)); self.assertEqual(sum(x['observation']=='denied-or-filtered' for x in o),20); self.assertFalse(any(x['observation']=='PASS' for x in o))
 def test_leaks_not_hidden_by_missing_control(self):
  c=cfg(); o=p.run(c,fake(c,leak=True,missing=True)); self.assertEqual(sum(x['observation']=='visible-leak' for x in o),20)
 def test_missing_controls_inconclusive(self):
  c=cfg(); o=p.run(c,fake(c,missing=True)); self.assertEqual(sum(x['observation']=='positive-control-missing' for x in o),20)
 def test_signed_url_never_in_evidence(self):
  c=cfg(); o=p.run(c,fake(c,sign_leak=True),True); self.assertEqual(sum(x['observation']=='unexpected-cross-signature' for x in o),2); self.assertNotIn('SECRET-URL',json.dumps(o))
 def test_bad_actor_and_sign_ack_rejected(self):
  c=cfg(); c['state_actors']['pending']['user_id']=c['actors']['A']['user_id']; self.assertRaises(p.h.Stop,p.validate,c)
  c=cfg(); c.pop('signed_url_acknowledgement'); self.assertRaises(p.h.Stop,p.validate,c,True)
if __name__=='__main__': unittest.main(verbosity=2)
