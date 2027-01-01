const assert=require('assert');const fs=require('fs');const path=require('path');
const kc=require('../buddy/knowledge/knowledge-compiler.cjs');
const notes=kc.compileDocuments([
 {id:'cascade',universityId:'aiub',title:'Buddy Cascade',course:'UniBuddy',page:1,body:'Cascade stops at the cheapest safe layer. See [[isolation]].'},
 {id:'isolation',universityId:'aiub',title:'University isolation',body:'Files and vault notes stay inside one university.'},
 {id:'other',universityId:'other-uni',title:'Cascade secret',body:'Cascade notes from another university must never appear.'},
 {id:'old',universityId:'aiub',title:'Old deadline',body:'Cascade deadline expired.',expiresAt:'2020-01-01'},
 {id:'priv',universityId:'aiub',title:'Private cascade',body:'Cascade private note.',private:true}]);
const idx=kc.buildIndex(notes,'aiub');assert(idx.approxTokens<=560&&idx.noteCount===3);
const hit=kc.searchVault(notes,'cascade cheapest layer',{universityId:'aiub'});
assert(hit.results[0].id==='cascade'&&hit.results[0].citation.includes('p. 1'));
assert(!hit.results.some(r=>r.id==='other'||r.id==='old'||r.id==='priv'),'isolation/freshness/privacy');
assert.throws(()=>kc.searchVault(notes,'x',{}),/universityId/);
assert(kc.searchVault(notes,'quantum zebra',{universityId:'aiub'}).unknown);
const route=kc.routeWithVault(notes,'isolation university',{universityId:'aiub',kind:'research'});
assert(route.model==='StudyBuddy'&&route.layer===2&&route.grounded);
assert(kc.routeWithVault(notes,'nothing matches this',{universityId:'aiub'}).layer===3);
const fixed=kc.correctFact(notes[0],'Updated cascade note [[isolation]]');assert(fixed.version===2);
assert(!kc.sanitizedShare({...notes[0],body:'mail a@b.com id 23-55770-3'}).body.includes('a@b.com'));
assert(kc.lintVault(notes).issues.some(i=>i.includes('expired')));
const ai=fs.readFileSync(path.join(__dirname,'..','ai.html'),'utf8');
const aiPub=fs.readFileSync(path.join(__dirname,'..','public','ai.html'),'utf8');
assert.strictEqual(ai,aiPub,'root/public ai sync');
for(const s of ['vaultSearch','Chat not connected yet','DevBuddy','WriteBuddy','StudyBuddy','cite'])assert(ai.toLowerCase().includes(s.toLowerCase()),s);
assert(!/chatgpt/i.test(ai),'no competitor name on page');
const js=fs.readFileSync(path.join(__dirname,'..','assets','buddy-knowledge.js'),'utf8');
assert(js.includes('university')&&js.includes('No verified answer'));
console.log('knowledge-compiler-check PASS');
