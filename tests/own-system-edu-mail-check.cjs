'use strict';
/* Uni107 Block 1 own-system edu-mail-only gate. Read-only, no network.
   Founder 2026-12-29: UniBuddy own accounts, database, storage,
   verification and moderation; no university server, database or login
   connection; catalogue stays; login with university edu mail only. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.error('FAIL', name); } };
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readPublic = rel => fs.readFileSync(path.join(root, 'public', rel), 'utf8');

// Edu-mail eligibility contract, both directions.
const { eduMailEligibility } = require(path.join(root, 'backend/accounts/contracts.cjs'));
ok(eduMailEligibility('student@aiub.edu', ['aiub.edu']).eligible === true, 'recorded .edu eligible');
ok(eduMailEligibility('student@student.aiub.edu', ['aiub.edu']).eligible === true, 'subdomain of recorded .edu eligible');
ok(eduMailEligibility('student@daffodilvarsity.edu.bd', ['daffodilvarsity.edu.bd']).eligible === true, 'recorded .edu.bd eligible');
ok(eduMailEligibility('student@gmail.com', ['aiub.edu']).eligible === false, 'personal email denied');
ok(eduMailEligibility('student@yahoo.com', ['aiub.edu']).reason === 'not_edu_mail', 'personal reason named');
ok(eduMailEligibility('student@other.edu', ['aiub.edu']).eligible === false, 'unrecorded edu domain denied');
ok(eduMailEligibility('student@aiub.edu.evil.com', ['aiub.edu']).eligible === false, 'edu lookalike suffix denied');
ok(eduMailEligibility('student@fakeaiub.edu', ['aiub.edu']).eligible === false, 'lookalike domain denied');
ok(eduMailEligibility('not-an-email', ['aiub.edu']).eligible === false, 'invalid denied');
ok(eduMailEligibility('student@aiub.edu', []).eligible === false, 'no recorded domain denied');
ok(eduMailEligibility('student@aiub.edu', ['gmail.com']).eligible === false, 'non-edu recorded domain ignored');
ok(eduMailEligibility(' Student@AIUB.EDU ', ['aiub.edu']).eligible === true, 'case and space normalised');

// Site wording, root and public mirror identical for edited pages.
const edited = ['login.html','signup.html','verify-email.html','reset-password.html','index.html','universities.html','academic.html','courses.html','faculties.html','prelaunch.html','privacy.html','terms.html','welcome.html','admin-universities.html'];
for (const rel of edited) ok(read(rel) === readPublic(rel), `${rel} root/public identical`);
for (const rel of ['assets/hierarchy.js','assets/phase1-catalogue.js','assets/official-info.js','assets/user-context.js'])
  ok(read(rel) === readPublic(rel), `${rel} root/public identical`);

const login = read('login.html'), signup = read('signup.html');
for (const [name, html] of [['login', login], ['signup', signup]]) {
  ok(html.includes('University edu mail only'), `${name} edu mail only label`);
  ok(!html.includes('University or personal email'), `${name} no personal email label`);
  ok(!/alternative evidence/i.test(html), `${name} no alternative evidence route`);
  ok(html.includes('not connected to any university server, database or login system'), `${name} own-system stated`);
  ok(/<input[^>]*id="authEmail"[^>]*disabled/.test(html) || /<input[^>]*disabled[^>]*id="authEmail"/.test(html) || html.includes('id="authEmail"') && html.includes('disabled'), `${name} auth input still disabled`);
}
const verify = read('verify-email.html');
ok(verify.includes('Verify your university edu mail'), 'verify edu mail heading');
ok(!/alternative evidence/i.test(verify), 'verify no alternative evidence');
ok(read('reset-password.html').includes('University edu mail only'), 'reset edu mail only');
for (const rel of ['index.html','universities.html','academic.html'])
  ok(read(rel).includes('not connected to any university server, database or login system'), `${rel} independence stated`);
const prelaunch = read('prelaunch.html');
ok(!/authorities verify/i.test(prelaunch) && !/after authority verification/i.test(prelaunch), 'prelaunch no authority gate');
ok(prelaunch.includes('edu mail only'), 'prelaunch edu mail only');
ok(read('terms.html').includes('edu mail only'), 'terms edu mail only');
ok(read('privacy.html').includes('edu mail only'), 'privacy edu mail only');
ok(read('welcome.html').includes('edu mail only'), 'welcome edu mail only');
const admin = read('admin-universities.html');
ok(admin.includes('Catalogue source and edu domain check'), 'admin source check renamed');
ok(!/partners with a university/i.test(admin), 'admin no partnership step');

// Catalogue labels: independent, not authority-pending. Counts unchanged.
for (const rel of ['assets/hierarchy.js','assets/phase1-catalogue.js','assets/official-info.js']) {
  const js = read(rel);
  ok(!/authority verification pending/i.test(js), `${rel} no authority pending label`);
  ok(js.includes('not university-confirmed'), `${rel} independent label`);
}
const home = read('index.html');
ok(home.includes('data-ub-count="courses"') && home.includes('data-ub-count="pending"') && !home.includes('14,484'), 'home counts dynamic, no hard-coded total');
ok(home.includes('Home') && home.includes('UniStudio') && home.includes('UniChat') && home.includes('UniVerse') && home.includes('UniScholar') && home.includes('UniDrive') && home.includes('Courses'), 'sequence names kept');
const community = read('community.html');
for (const f of ['Pulse','Sparks','Waves','Signals']) ok(community.includes(f), `UniVerse ${f} kept`);
ok(!/Echoes|Frames/.test(community), 'old UniVerse names absent');

// Backend still off, addendum present, banned wording absent in new text.
const config = read('assets/config.js');
ok(/enableExperimentalBackend:\s*false/.test(config) || config.includes('enableExperimentalBackend: false') || config.includes('enableExperimentalBackend:false'), 'backend master off');
const doc = read('docs/OWN_SYSTEM_EDU_MAIL.md');
ok(doc.includes('edu mail only') && doc.includes('NOT TESTED') && doc.includes('NO-GO'), 'addendum honest status');
ok(!/angel|devil/i.test(doc + login + signup + verify), 'no banned terms in new wording');
ok(!/production-ready(?!.*not)/i.test(doc.replace('not production-ready','')), 'no production-ready claim');

console.log(`own-system-edu-mail: ${pass}/${pass + fail} pass`);
process.exit(fail ? 1 : 0);
