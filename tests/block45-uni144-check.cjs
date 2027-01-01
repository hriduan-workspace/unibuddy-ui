'use strict';
const assert=require('assert');const fs=require('fs');
const s=require('../backend/storage/contracts.cjs');const a=require('../backend/accounts/contracts.cjs');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const active={status:'active',emailConfirmed:true,role:'student'};
const sess={signedIn:true,userId:'u1',universityId:'uni-a',membership:active};
const base={universityId:'uni-a',assessment:'Mid',resourceType:'Handwritten',rightsChoice:'own',file:{type:'application/pdf',size:10,magicHex:'25504446'}};
ok(s.uploadAdmission(sess,base).allowed,'active member admitted');
for(const m of [{status:'pending',emailConfirmed:true},{status:'suspended',emailConfirmed:true},{status:'active',emailConfirmed:false},{status:'active',emailConfirmed:true,domainRevoked:true}]){
 ok(!s.uploadAdmission({...sess,membership:m},base).allowed,'membership break denies upload');
 ok(s.approvedFileList({...sess,membership:m},[]).status===403,'membership break denies list');
 ok(!s.signedUrlDecision({...sess,membership:m},{scope:'course',status:'approved',universityId:'uni-a',storagePath:'uni-a/u2/f/x.pdf'}).allowed,'membership break denies sign');
}
// role server-derived: client uploaderRole teacher ignored for student
ok(!s.uploadAdmission(sess,{...base,resourceType:'Classes',uploaderRole:'teacher',file:{type:'video/mp4',size:10}}).allowed,'client teacher role ignored');
ok(s.uploadAdmission({...sess,membership:{...active,role:'teacher'}},{...base,resourceType:'Classes',file:{type:'video/mp4',size:10}}).allowed,'membership teacher Classes');
// magic mismatch
ok(!s.uploadAdmission(sess,{...base,file:{type:'application/pdf',size:10,magicHex:'4d5a9000'}}).allowed,'exe magic denied');
ok(s.sniffMime({magicHex:'89504e47'})==='image/png','sniff png');
// batch caps
ok(s.batchAdmission({},{files:Array.from({length:20},()=>({size:1}))},sess).allowed,'student 20');
ok(!s.batchAdmission({},{files:Array.from({length:21},()=>({size:1}))},sess).allowed,'student 21 denied');
const fac={...sess,membership:{...active,role:'faculty'}};
ok(s.batchAdmission({},{files:Array.from({length:100},()=>({size:1}))},fac).allowed,'faculty 100');
ok(!s.batchAdmission({},{files:Array.from({length:101},()=>({size:1}))},fac).allowed,'faculty 101 denied');
// attestation
ok(s.reviewDecision({scanStatus:'clean',lane:'green',rightsReview:'approved'}).reason==='scan_attestation_required','bare clean quarantined');
ok(s.reviewDecision({hash:'h',scanAttestation:{scanner:'x',verdict:'clean',at:1,objectHash:'other'},lane:'green',rightsReview:'approved'}).status==='quarantined','hash mismatch quarantined');
ok(s.reviewDecision({hash:'h',scanAttestation:{scanner:'x',verdict:'clean',at:1,objectHash:'h'},lane:'green',rightsReview:'approved'}).status==='approved','attested clean approved');
// quarantine lifecycle
ok(s.quarantineTransition({id:'f',ownerId:'u1'},'appeal',{userId:'u1'}).state==='appealed','owner appeal');
ok(!s.quarantineTransition({id:'f',ownerId:'u1'},'appeal',{userId:'u2'}).allowed,'other appeal denied');
ok(s.quarantineTransition({id:'f',quarantinedAt:0},'purge_due',{},31*86400000).state==='purged','max hold purge');
ok(!s.quarantineTransition({id:'f',quarantinedAt:0},'purge_due',{},86400000).allowed,'early purge denied');
// signed upload grant
const g=s.signedUploadGrant(sess,{universityId:'uni-a',assessment:'Final',resourceType:'Slides',courseId:'c1',objectHash:'abc'},9999);
ok(g.allowed&&g.expiresIn===120&&g.bucket==='ub-quarantine'&&g.singleObject,'upload grant bound capped');
ok(!s.signedUploadGrant(sess,{universityId:'uni-b',assessment:'Final',resourceType:'Slides',objectHash:'abc'}).allowed,'grant other university denied');
// dedup/idempotency
ok(s.dedupDecision([{id:'f1',hash:'h',universityId:'uni-a',folderPath:'Mid/Slides',status:'approved'}],{hash:'h',universityId:'uni-a',folderPath:'Mid/Slides'}).duplicate,'dedup same folder');
ok(!s.dedupDecision([{id:'f1',hash:'h',universityId:'uni-b',folderPath:'Mid/Slides'}],{hash:'h',universityId:'uni-a',folderPath:'Mid/Slides'}).duplicate,'dedup cross university no');
ok(s.idempotentBatch(['k1'],'k1').replay,'idempotent replay');
ok(!s.idempotentBatch([],'').allowed,'idempotency key required');
// export audit/categories
ok(a.buildExport(sess,[],null).status===500,'export audit required');
let aud=false;const ex=a.buildExport(sess,[{userId:'u1',universityId:'uni-a',category:'requests',kind:'r',note:'x@y.com'}],()=>aud=true);
ok(aud&&ex.categories.requests.length===1&&Object.keys(ex.categories).length===7,'export categories audited');
// deletion states
ok(a.deletionRequest(sess).status===503,'deletion held 503');
ok(a.deletionTransition('grace_period','expire',{graceDaysElapsed:3}).allowed===false,'grace enforced');
ok(a.deletionTransition('grace_period','expire',{graceDaysElapsed:7}).state==='purging','grace expiry');
ok(!a.deletionTransition('purging','complete',{}).allowed,'absence verified required');
// Block4 prep doc + flags off
const doc=fs.readFileSync('docs/BLOCK4_HOSTED_QA_UNI144.md','utf8');
for(const w of ['NOT TESTED','disposable','teardown','35','NO-GO','f5d6ec012985']) ok(doc.includes(w),'block4 doc '+w);
const cfg=fs.readFileSync('assets/config.js','utf8');
ok(/enableExperimentalBackend:\s*false/.test(cfg),'backend off');
console.log(`block45-uni144 ${n}/${n} PASS`);
