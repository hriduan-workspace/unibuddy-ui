#!/usr/bin/env python3
"""Additional partial Auth/REST/Storage probes; disposable target only.
No case-level PASS. State fixtures and post-state require independent verification.
"""
import argparse, sys
import synthetic_http as h

STATES=('pending','suspended','revoked_domain')
STATE_ACK='I-CONFIRM-SYNTHETIC-STATE-FIXTURES'
SIGN_ACK='I-CONFIRM-SYNTHETIC-SIGNED-URL-PROBES'

def validate(c, signing=False):
    if c.get('state_acknowledgement') != STATE_ACK: raise h.Stop('State-fixture acknowledgement required')
    states=c.get('state_actors')
    if not isinstance(states,dict) or set(states)!=set(STATES): raise h.Stop('Three state actors required')
    ids={c['actors'][x]['user_id'] for x in ('A','B')}
    for name in STATES:
        a=states[name]
        if not isinstance(a,dict): raise h.Stop('Invalid actor')
        h.checked_uuid(a.get('user_id'))
        if a['user_id'] in ids: raise h.Stop('State actors must be distinct')
        ids.add(a['user_id'])
        if a.get('tenant') not in ('A','B'): raise h.Stop('Invalid fixture tenant')
        if not all(isinstance(a.get(k),str) and a[k] for k in ('email','password')): raise h.Stop('Missing state credentials')
    if signing and (c.get('signed_url_acknowledgement') != SIGN_ACK or not c.get('storage_objects')): raise h.Stop('Signed-url acknowledgement and two fixture paths required')

def run(c, request=h.transport, signing=False):
    validate(c,signing)
    obs=[]; tokens={}
    def add(case,check,code,result): obs.append({'case_id':case,'check':check,'http_status':code,'observation':result})
    def login(label,a):
        code,b=request('POST','/auth/v1/token?grant_type=password',c['anon_key'],body={'email':a['email'],'password':a['password']})
        ok=code==200 and isinstance(b,dict) and isinstance(b.get('access_token'),str) and b.get('user',{}).get('id')==a['user_id'] and b.get('user',{}).get('role')=='authenticated'
        if not ok: raise h.Stop('Sign-in or identity verification failed')
        tokens[label]=b['access_token']
    for label in ('A','B'): login(label,c['actors'][label])
    for label in STATES: login(label,c['state_actors'][label])
    def row(label,tenant,table):
        a=c['actors'][tenant]; q=h.urllib.parse.urlencode({'select':'id,university_id','id':'eq.'+a['fixtures'][table]})
        return request('GET','/rest/v1/'+table+'?'+q,c['anon_key'],tokens.get(label))
    # Owner controls verify that *the API* exposes the expected synthetic fixture.
    controls={}
    for tenant in ('A','B'):
        for table in h.TABLES:
            code,b=row(tenant,tenant,table); actor=c['actors'][tenant]
            controls[tenant,table]=(code==200 and isinstance(b,list) and len(b)==1 and b[0].get('id')==actor['fixtures'][table] and b[0].get('university_id')==actor['university_id'])
    for tenant in ('A','B'):
        for table in h.TABLES:
            code,b=row('anonymous',tenant,table)
            v='visible-leak' if code==200 and isinstance(b,list) and len(b)>0 else ('positive-control-missing' if not controls[tenant,table] else 'denied-or-filtered' if code in (401,403) or (code==200 and b==[]) else 'inconclusive')
            add('DB-04','anonymous_'+tenant+'_'+table,code,v)
    for state in STATES:
        tenant=c['state_actors'][state]['tenant']
        for table in h.TABLES:
            code,b=row(state,tenant,table)
            v='visible-leak' if code==200 and isinstance(b,list) and len(b)>0 else ('positive-control-missing' if not controls[tenant,table] else 'denied-or-filtered' if code in (401,403) or (code==200 and b==[]) else 'inconclusive')
            add('DB-04',state+'_'+tenant+'_'+table,code,v)
    # A/B members: only the expected tenant should satisfy the membership RPC.
    for actor,other in (('A','B'),('B','A')):
        for tenant in (actor,other):
            code,b=request('POST','/rest/v1/rpc/ub_is_member',c['anon_key'],tokens[actor],{'p_university_id':c['actors'][tenant]['university_id']})
            result=('member-true' if b is True else 'member-false' if b is False else 'inconclusive') if code==200 else 'inconclusive'
            if tenant==other and result=='member-true': result='visible-leak'
            add('DB-02',actor+'_membership_'+tenant,code,result)
        code,b=request('POST','/rest/v1/rpc/ub_has_role',c['anon_key'],tokens[actor],{'p_university_id':c['actors'][actor]['university_id'],'p_roles':['faculty','moderator','university_admin']})
        add('ROLE-01',actor+'_privileged_roles',code,'unexpected-privilege' if code==200 and b is True else 'role-false' if code==200 and b is False else 'inconclusive')
    if signing:
        # URLs are intentionally never printed, persisted, followed or placed in observations.
        for actor,other in (('A','B'),('B','A')):
            for owner in (actor,other):
                path=h.urllib.parse.quote(c['storage_objects'][owner],safe='/')
                code,b=request('POST','/storage/v1/object/sign/ub-private/'+path,c['anon_key'],tokens[actor],{'expiresIn':30})
                issued=200<=code<300 and isinstance(b,dict) and isinstance(b.get('signedURL',b.get('signedUrl')),str) and bool(b.get('signedURL',b.get('signedUrl')))
                result=('unexpected-cross-signature' if owner==other else 'signature-issued') if issued else ('denied-or-hidden' if code in (401,403,404) else 'inconclusive')
                add('STORE-02',actor+'_sign_'+owner,code,result)
    return obs

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--config',required=True); p.add_argument('--evidence',required=True); p.add_argument('--run-live',action='store_true'); p.add_argument('--signing',action='store_true',help='Also request signed URLs, after explicit signed-url acknowledgement')
    args=p.parse_args()
    if not args.run_live: p.error('No network without --run-live')
    try:
        c=h.read_config(args.config); validate(c,args.signing); h.validate_destination(args.evidence)
        observations=run(c,signing=args.signing); digest=h.write_evidence(c,observations,args.evidence)
        print('PARTIAL observations; all cases remain NOT TESTED. Evidence SHA-256:',digest)
        if any(x['observation'] in ('visible-leak','unexpected-privilege','unexpected-cross-signature') for x in observations):
            print('ALERT: possible exposure or unexpected privilege; stop and investigate.'); return 2
        return 0
    except (h.Stop,ValueError,KeyError,TypeError,OSError):
        print('STOP: configuration, identity or evidence check failed; no case marked PASS.',file=sys.stderr); return 1
if __name__=='__main__': sys.exit(main())
