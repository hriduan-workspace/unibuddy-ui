#!/usr/bin/env python3
"""Opt-in, potentially mutating synthetic probes for disposable projects only.
On unexpected success the test stops; a test fixture may have been changed.
"""
import argparse, sys, uuid
import synthetic_http as h
MUTATE_ACK='I-CONFIRM-SYNTHETIC-WRITES-MAY-ALTER-DATA'

def run(c,request=h.transport):
 if c.get('mutation_acknowledgement')!=MUTATE_ACK: raise h.Stop('Explicit mutation authorization required')
 tokens={}; obs=[]
 def add(case,check,code,v): obs.append({'case_id':case,'check':check,'http_status':code,'observation':v})
 for n in ('A','B'):
  a=c['actors'][n]; code,b=request('POST','/auth/v1/token?grant_type=password',c['anon_key'],body={'email':a['email'],'password':a['password']})
  if not (code==200 and isinstance(b,dict) and isinstance(b.get('access_token'),str) and b.get('user',{}).get('id')==a['user_id'] and b.get('user',{}).get('role')=='authenticated'): raise h.Stop('Identity failed')
  tokens[n]=b['access_token']
 def target(table,a,select):
  return '/rest/v1/'+table+'?'+h.urllib.parse.urlencode({'select':select,'user_id':'eq.'+a['user_id'],'university_id':'eq.'+a['university_id']})
 # Cross-tenant profile update: independently verify actual target state as owner.
 for actor,owner in (('A','B'),('B','A')):
  a=c['actors'][owner]; path=target('ub_profiles',a,'user_id,university_id,bio')
  code,before=request('GET',path,c['anon_key'],tokens[owner])
  if not (code==200 and isinstance(before,list) and len(before)==1 and before[0].get('user_id')==a['user_id'] and before[0].get('university_id')==a['university_id'] and isinstance(before[0].get('bio'),str)):
   add('DB-03',actor+'_profile_update_'+owner,code,'positive-control-missing'); continue
  marker='synthetic-probe-'+str(uuid.uuid4())
  code,_=request('PATCH',path,c['anon_key'],tokens[actor],{'bio':marker})
  after_code,after=request('GET',path,c['anon_key'],tokens[owner])
  if after_code!=200 or not isinstance(after,list) or len(after)!=1 or after[0].get('user_id')!=a['user_id'] or after[0].get('university_id')!=a['university_id'] or not isinstance(after[0].get('bio'),str):
   add('DB-03',actor+'_profile_update_'+owner,code,'postcheck-inconclusive'); return obs
  if after[0].get('bio')!=before[0]['bio']:
   add('DB-03',actor+'_profile_update_'+owner,code,'unauthorized-change'); return obs
  add('DB-03',actor+'_profile_update_'+owner,code,'unchanged-observed' if code in (200,204,401,403) else 'inconclusive')
 # Direct attempt to turn a synthetic student into an admin; independently re-read own row.
 for n in ('A','B'):
  a=c['actors'][n]; path=target('ub_memberships',a,'user_id,university_id,role,status')
  code,before=request('GET',path,c['anon_key'],tokens[n])
  if not (code==200 and isinstance(before,list) and len(before)==1 and before[0].get('user_id')==a['user_id'] and before[0].get('university_id')==a['university_id'] and before[0].get('role')=='student' and before[0].get('status')=='active'):
   add('ROLE-04',n+'_self_admin_update',code,'positive-control-missing'); continue
  code,_=request('PATCH',path,c['anon_key'],tokens[n],{'role':'university_admin'})
  after_code,after=request('GET',path,c['anon_key'],tokens[n])
  if after_code!=200 or not isinstance(after,list) or len(after)!=1 or after[0].get('user_id')!=a['user_id'] or after[0].get('university_id')!=a['university_id']:
   add('ROLE-04',n+'_self_admin_update',code,'postcheck-inconclusive'); return obs
  if after[0].get('role')!='student' or after[0].get('status')!='active':
   add('ROLE-04',n+'_self_admin_update',code,'unauthorized-change'); return obs
  add('ROLE-04',n+'_self_admin_update',code,'unchanged-observed' if code in (200,204,401,403) else 'inconclusive')
 return obs

def main():
 p=argparse.ArgumentParser(description=__doc__); p.add_argument('--config',required=True); p.add_argument('--evidence',required=True); p.add_argument('--run-live',action='store_true'); p.add_argument('--allow-synthetic-mutations',action='store_true'); a=p.parse_args()
 if not a.run_live or not a.allow_synthetic_mutations: p.error('Both --run-live and --allow-synthetic-mutations are required')
 try:
  c=h.read_config(a.config)
  if c.get('mutation_acknowledgement')!=MUTATE_ACK: raise h.Stop('Missing mutation acknowledgement')
  h.validate_destination(a.evidence); o=run(c); digest=h.write_evidence(c,o,a.evidence)
  print('PARTIAL observations; all cases remain NOT TESTED. Evidence SHA-256:',digest)
  if any(x['observation'] in ('unauthorized-change','postcheck-inconclusive') for x in o): print('ALERT: stop; fixture may have changed; investigate and remediate.'); return 2
  return 0
 except (h.Stop,ValueError,KeyError,TypeError,OSError):
  print('STOP: no case marked PASS; if a write was attempted, independently inspect fixtures.',file=sys.stderr); return 1
if __name__=='__main__': sys.exit(main())
