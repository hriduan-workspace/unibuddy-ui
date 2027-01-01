#!/usr/bin/env python3
"""Partial disposable-only user-scoped HTTP probes. No case-level PASS is emitted.

No fixture provisioning, migrations, privileged observer, cleanup or unimplemented
feature testing. Review independently before any live use. Standard library only.
"""
import argparse, base64, csv, datetime, hashlib, json, os, re, stat, sys, urllib.error, urllib.parse, urllib.request, uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROJECT = 'fpiutvsyvoimmwxzejbo'
ORIGIN = 'https://' + PROJECT + '.supabase.co'
ACK = 'I-CONFIRM-DISPOSABLE-SYNTHETIC-ONLY'
BASELINE_SHA256 = '9d29ca640bc2916d84e1915c14d53aedd0db2643f73e712d9d73efd26fe5d7d2'
TABLES = ('ub_faculties', 'ub_departments', 'ub_programs', 'ub_courses')
FROZEN = ('ub_posts', 'ub_messages', 'ub_events', 'ub_reports', 'ub_resources')
UUID = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')

class Stop(Exception): pass
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl): return None

def checked_uuid(value):
    if not isinstance(value, str) or not UUID.fullmatch(value) or str(uuid.UUID(value)) != value:
        raise Stop('Invalid fixture UUID')
    return value

def read_config(path):
    original = Path(path)
    if original.is_symlink(): raise Stop('Credentials file must not be a symlink')
    p = original.resolve(strict=True)
    if p.is_relative_to(ROOT) or not p.is_file(): raise Stop('Credentials must be in a regular file outside the source tree')
    if stat.S_IMODE(p.stat().st_mode) & 0o077: raise Stop('Credentials file must not be accessible to group or others')
    if p.stat().st_size > 32768: raise Stop('Credentials file too large')
    with p.open() as f: c=json.load(f)
    if c.get('project_ref') != PROJECT or c.get('acknowledgement') != ACK: raise Stop('Project or disposable acknowledgement mismatch')
    for k in ('reviewer', 'tester', 'teardown_owner', 'approval_ref'):
        if not isinstance(c.get(k),str) or not re.fullmatch(r'[A-Za-z0-9._:/-]{1,120}', c[k]): raise Stop('Missing or unsafe approval metadata')
    if c.get('baseline_archive_sha256') != BASELINE_SHA256:
        raise Stop('Input archive SHA-256 required; Git commit is not the baseline')
    key=c.get('anon_key','')
    if key.startswith('sb_publishable_'):
        if not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{10,}',key): raise Stop('Invalid publishable key')
    elif key.count('.') == 2:
        try:
            middle=key.split('.')[1]; claims=json.loads(base64.urlsafe_b64decode(middle+'='*(-len(middle)%4)))
        except Exception: raise Stop('Invalid legacy public key')
        if claims.get('role') != 'anon' or claims.get('ref') != PROJECT: raise Stop('Only the target project anon key is allowed')
    else: raise Stop('Only a public anon/publishable key is allowed')
    actors=c.get('actors',{})
    for name in ('A','B'):
        a=actors.get(name,{})
        for keyname in ('user_id','university_id'): checked_uuid(a.get(keyname))
        for t in TABLES: checked_uuid(a.get('fixtures',{}).get(t))
        if not isinstance(a.get('email'),str) or not a['email'] or not isinstance(a.get('password'),str) or not a['password']: raise Stop('Missing synthetic credentials')
    if actors['A']['user_id']==actors['B']['user_id'] or actors['A']['university_id']==actors['B']['university_id']: raise Stop('Actors and tenants must be distinct')
    for t in TABLES:
        if actors['A']['fixtures'][t] == actors['B']['fixtures'][t]: raise Stop('Tenant fixtures must be distinct')
    paths=c.get('storage_objects')
    if paths is not None:
        for name in ('A','B'):
            # Deliberately require operator-created, named synthetic test objects.
            value=paths.get(name,'')
            if not re.fullmatch(r'[0-9a-f-]{36}/synthetic/[A-Za-z0-9_-]{1,80}\.txt',value) or not value.startswith(actors[name]['university_id']+'/'): raise Stop('Invalid synthetic storage path')
        if paths['A']==paths['B']: raise Stop('Storage paths must differ')
    return c

def transport(method, path, key, token=None, body=None):
    if not path.startswith('/') or path.startswith('//'): raise Stop('Invalid request path')
    payload=None if body is None else json.dumps(body,separators=(',',':')).encode()
    headers={'apikey':key,'Accept':'application/json','Authorization':'Bearer '+(token or key)}
    if body is not None: headers['Content-Type']='application/json'
    req=urllib.request.Request(ORIGIN+path,data=payload,headers=headers,method=method)
    opener=urllib.request.build_opener(NoRedirect(),urllib.request.ProxyHandler({}))
    try:
        with opener.open(req,timeout=15) as resp:
            raw=resp.read(1048577); status=resp.status
    except urllib.error.HTTPError as e:
        status=e.code; raw=e.read(1048577)
    except (urllib.error.URLError,TimeoutError,OSError): return 0,None
    if len(raw)>1048576: return status,None
    try: value=json.loads(raw) if raw else None
    except (ValueError,UnicodeDecodeError): value=None
    return status,value

def run(c, request=transport):
    # All outputs are bounded categorical observations, never response bodies or headers.
    observations=[]; sessions={}
    def add(case,check,status,verdict):
        observations.append({'case_id':case,'check':check,'http_status':status,'observation':verdict})
    for n in ('A','B'):
        actor=c['actors'][n]
        code,body=request('POST','/auth/v1/token?grant_type=password',c['anon_key'],body={'email':actor['email'],'password':actor['password']})
        valid=code==200 and isinstance(body,dict) and isinstance(body.get('access_token'),str) and body.get('user',{}).get('id')==actor['user_id'] and body.get('user',{}).get('role')=='authenticated'
        add('AUTH-05',n+'_synthetic_login',code,'observed-success' if valid else 'inconclusive')
        if not valid: raise Stop('Synthetic sign-in or actor identity check failed; no evidence saved')
        sessions[n]=body['access_token']
    def get(n,table,filters):
        q=urllib.parse.urlencode(filters)
        return request('GET','/rest/v1/'+table+'?'+q,c['anon_key'],sessions[n])
    for n,other in (('A','B'),('B','A')):
        for table in TABLES:
            own=c['actors'][n]['fixtures'][table]; target=c['actors'][other]['fixtures'][table]
            s1,b1=get(n,table,{'select':'id,university_id','id':'eq.'+own})
            own_ok=s1==200 and isinstance(b1,list) and len(b1)==1 and b1[0].get('id')==own and b1[0].get('university_id')==c['actors'][n]['university_id']
            s2,b2=get(n,table,{'select':'id,university_id','id':'eq.'+target})
            v='visible-leak' if s2==200 and isinstance(b2,list) and len(b2)>0 else ('positive-control-missing' if not own_ok else 'filtered' if s2==200 and b2==[] else 'inconclusive')
            add('DB-02',n+'_to_'+other+'_'+table,s2,v)
        own,foreign=c['actors'][n],c['actors'][other]
        s1,b1=get(n,'ub_profiles',{'select':'user_id,university_id','user_id':'eq.'+own['user_id'],'university_id':'eq.'+own['university_id']})
        own_ok=s1==200 and isinstance(b1,list) and len(b1)==1 and b1[0].get('user_id')==own['user_id'] and b1[0].get('university_id')==own['university_id']
        s2,b2=get(n,'ub_profiles',{'select':'user_id,university_id','user_id':'eq.'+foreign['user_id'],'university_id':'eq.'+foreign['university_id']})
        v='visible-leak' if s2==200 and isinstance(b2,list) and b2 else ('positive-control-missing' if not own_ok else 'filtered' if s2==200 and b2==[] else 'inconclusive')
        add('PRIV-01',n+'_to_'+other+'_profile',s2,v)
        for table in FROZEN:
            status,body=get(n,table,{'select':'*','limit':'1'})
            add('FEATURE-01',n+'_'+table+'_read',status,'permission-denied' if status in (401,403) else 'inconclusive')
    if c.get('storage_objects'):
        storage={}
        for owner in ('A','B'):
            path=urllib.parse.quote(c['storage_objects'][owner],safe='/')
            storage[owner]=request('GET','/storage/v1/object/authenticated/ub-private/'+path,c['anon_key'],sessions[owner])[0]
        for n,other in (('A','B'),('B','A')):
            path=urllib.parse.quote(c['storage_objects'][other],safe='/')
            code,_=request('GET','/storage/v1/object/authenticated/ub-private/'+path,c['anon_key'],sessions[n])
            # Both positive controls must work before a denial can be meaningful.
            verdict='visible-leak' if code==200 else ('positive-control-missing' if storage[n]!=200 or storage[other]!=200 else 'denied-or-hidden' if code in (401,403,404) else 'inconclusive')
            add('STORE-01',n+'_to_'+other+'_object_read',code,verdict)
    return observations

def validate_destination(dest):
    p=Path(dest).absolute(); parent=p.parent.resolve(strict=True)
    if parent.is_relative_to(ROOT) or stat.S_IMODE(parent.stat().st_mode)&0o077 or not parent.is_dir(): raise Stop('Evidence directory must be private and outside source tree')
    if (parent/p.name).exists() or (parent/p.name).is_symlink(): raise Stop('Evidence file already exists')
    return parent/p.name

def write_evidence(c,observations,dest):
    p=validate_destination(dest); parent=p.parent
    with (ROOT/'docs/SECURE_FOUNDATION_EVIDENCE_MATRIX.csv').open(newline='') as f:
        rows=list(csv.DictReader(f))
    migration={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((ROOT/'backend/supabase/migrations').glob('*.sql'))}
    doc={'format':'unibuddy-partial-evidence-v1','run_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'project_ref':PROJECT,'input_archive_sha256_claim_unverified':c['baseline_archive_sha256'],'tester':c['tester'],'reviewer':c['reviewer'],'teardown_owner':c['teardown_owner'],'approval_ref':c['approval_ref'],'migration_hashes_source_only':migration,'database_version':'NOT RECORDED','scope':'PARTIAL PROBES; NO CASE PASS; independent fixture/observer and review required','observations':observations,'case_outcomes':{r['case_id']:'NOT TESTED' for r in rows},'missing_evidence':'restricted evidence URI, database version, independent fixture existence and affected-row checks, all unimplemented checks'}
    flags=os.O_WRONLY|os.O_CREAT|os.O_EXCL
    if hasattr(os,'O_NOFOLLOW'): flags |= os.O_NOFOLLOW
    fd=os.open(str(parent/p.name),flags,0o600)
    with os.fdopen(fd,'w') as f: json.dump(doc,f,indent=2); f.write('\n')
    return hashlib.sha256((parent/p.name).read_bytes()).hexdigest()

def main():
    p=argparse.ArgumentParser(description='Partial user-scoped probes; disposable project only; no case-level PASS')
    p.add_argument('--config',required=True, help='Private operator-owned JSON outside repository (mode 600)')
    p.add_argument('--evidence',required=True, help='New file in a mode 700 private directory outside repository')
    p.add_argument('--run-live',action='store_true',help='Required explicit live network authorization')
    args=p.parse_args()
    if not args.run_live: p.error('No network without --run-live; read the operator guide first')
    try:
        c=read_config(args.config); validate_destination(args.evidence); obs=run(c); digest=write_evidence(c,obs,args.evidence)
        print('PARTIAL observations written to restricted evidence file; all 35 cases NOT TESTED. SHA-256:',digest)
        if any(x['observation']=='visible-leak' for x in obs): print('ALERT: potential exposure observed; stop and investigate.'); return 2
        return 0
    except (Stop,ValueError,KeyError,TypeError,OSError):
        print('STOP: configuration, identity, transport or evidence check failed. No case marked PASS.',file=sys.stderr); return 1
if __name__=='__main__': sys.exit(main())
