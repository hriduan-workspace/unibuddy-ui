'use strict';
/* Uni109 Block 3 catalogue official public completion (increments 1-3) +
   recorded academic domains gate. Read-only, no network.
   Founder 2026-12-29 15:49: recorded domains ending exactly .edu,
   .edu.bd or .ac.bd, exact per university; personal and lookalike blocked. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.error('FAIL', name); } };
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

// Eligibility contract: three suffixes only, recorded exact per university.
const { eduMailEligibility } = require(path.join(root, 'backend/accounts/contracts.cjs'));
ok(eduMailEligibility('student@aiub.edu', ['aiub.edu']).eligible, '.edu recorded eligible');
ok(eduMailEligibility('student@diu.edu.bd', ['diu.edu.bd']).eligible, '.edu.bd recorded eligible');
ok(eduMailEligibility('student@uiu.ac.bd', ['uiu.ac.bd']).eligible, '.ac.bd recorded eligible');
ok(eduMailEligibility('student@g.bracu.ac.bd', ['bracu.ac.bd']).eligible, 'subdomain of recorded .ac.bd eligible');
ok(eduMailEligibility('student@std.ewubd.edu', ['ewubd.edu']).eligible, 'subdomain of recorded .edu eligible');
ok(!eduMailEligibility('student@uiu.ac.bd', ['aiub.edu']).eligible, 'other university domain denied');
ok(!eduMailEligibility('student@fakeuiu.ac.bd', ['uiu.ac.bd']).eligible, 'lookalike .ac.bd denied');
ok(!eduMailEligibility('student@uiu.ac.bd.evil.com', ['uiu.ac.bd']).eligible, 'suffix lookalike denied');
ok(!eduMailEligibility('student@ox.ac.uk', ['ox.ac.uk']).eligible, '.ac.uk not eligible until founder adds it');
ok(!eduMailEligibility('student@uni.edu.au', ['uni.edu.au']).eligible, '.edu.au not eligible until founder adds it');
ok(!eduMailEligibility('student@gmail.com', ['aiub.edu']).eligible, 'personal denied');

// Recorded domains in catalogue data: every university, exact expected set.
const unis = JSON.parse(read('data/universities.json'));
const expected = {
  aiub: ['aiub.edu'],
  daffodil_international_university: ['diu.edu.bd', 'daffodilvarsity.edu.bd'],
  uiu: ['uiu.ac.bd'],
  nsu: ['northsouth.edu'],
  brac_university: ['bracu.ac.bd'],
  green_university: ['green.edu.bd', 'green.ac.bd'],
  iubat: ['iubat.edu'],
  iut: ['iut-dhaka.edu'],
  uttara_university: ['uttara.ac.bd', 'uttarauniversity.edu.bd'],
  asian_university: ['aub.ac.bd', 'aub.edu.bd'],
  east_west_university: ['ewubd.edu', 'ewu.edu.bd'],
  aust: ['aust.edu'],
  iub: ['iub.edu.bd'],
  mist: ['mist.ac.bd'],
};
ok(unis.length === 14, '14 universities');
for (const u of unis) {
  ok(JSON.stringify(u.email_domains) === JSON.stringify(expected[u.database_section]),
    `${u.database_section} recorded domains exact`);
  for (const d of u.email_domains || [])
    ok(/\.(edu|edu\.bd|ac\.bd)$/.test(d), `${d} allowed suffix`);
  // A synthetic address on each recorded domain is eligible for that
  // university and denied for a different university record.
  for (const d of u.email_domains || []) {
    ok(eduMailEligibility(`student@${d}`, u.email_domains).eligible, `${d} synthetic eligible`);
  }
}
const aiub = unis.find(u => u.database_section === 'aiub');
ok(!eduMailEligibility('student@uiu.ac.bd', aiub.email_domains).eligible, 'cross-university domain denied');

// Catalogue counts reconcile after Block 3 increments 1-3.
let programs = 0, courses = 0, pending = 0, partial = 0, noCode = 0, noSource = 0;
const byUni = {};
for (const u of unis) {
  let uc = 0, up = 0;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    for (const p of ps) {
      programs++; courses += (p.courses || []).length; uc += (p.courses || []).length;
      if (p.courses_status === 'pending-official-curriculum') { pending++; up++; ok((p.courses || []).length === 0, `${p.name} pending has no guessed courses`); }
      if (p.courses_status === 'partial') { partial++; ok((p.courses || []).length > 0, `${p.name} partial lists official courses`); }
      for (const c of p.courses || []) {
        ok(Boolean(c.title), `${p.name} course has title`);
        if (!c.code) noCode++;
        if (!c.source_url) noSource++;
      }
    }
  }
  byUni[u.database_section] = { courses: uc, pending: up };
}
ok(programs === 371, '371 non-AIUB programs');
ok(courses === 15035, '15035 non-AIUB courses listed');
ok(courses + 1852 === 16887, '16887 total with AIUB 1852');
ok(pending === 35, '35 pending official lists');
ok(partial === 336, '336 partial programs');
// Pre-existing catalogue gaps locked exact so they cannot grow silently:
// 53 listed courses have no code and 763 have no per-course source_url.
// Every uni109 integrated course has code, title and official source.
ok(noCode === 53, 'no-code courses locked at 53');
ok(noSource === 763, 'no-source courses locked at 763');
ok(byUni.brac_university.courses === 1426 && byUni.brac_university.pending === 1, 'BRAC 1426 courses 1 pending');
ok(byUni.nsu.courses === 1360 && byUni.nsu.pending === 1, 'NSU 1360 courses 1 pending');
ok(byUni.iub.courses === 797 && byUni.iub.pending === 12, 'IUB 797 courses 12 pending');
ok(byUni.mist.courses === 1508 && byUni.mist.pending === 6, 'MIST 1508 courses 6 pending');
ok(byUni.east_west_university.courses === 1326 && byUni.east_west_university.pending === 3, 'EWU 1326 courses 3 pending');
ok(byUni.uiu.courses === 1538 && byUni.uiu.pending === 0, 'UIU 1538 courses 0 pending');
ok(byUni.daffodil_international_university.courses === 2043 && byUni.daffodil_international_university.pending === 4, 'Daffodil 2043 courses 4 pending');
ok(byUni.uttara_university.courses === 1265 && byUni.uttara_university.pending === 2, 'Uttara 1265 courses 2 pending');
ok(byUni.aust.courses === 673 && byUni.aust.pending === 1, 'AUST 673 courses 1 pending');
ok(byUni.iubat.courses === 774 && byUni.iubat.pending === 1, 'IUBAT 774 courses 1 pending');
ok(byUni.iut.courses === 909 && byUni.iut.pending === 2, 'IUT 909 courses 2 pending');

// Integrated programs carry their official source on every course.
const integrated = [
  ['brac_university', 'Bachelor of Pharmacy (PHR)', 82, 'bracu.ac.bd'],
  ['brac_university', 'Bachelor of Business Administration (BBA)', 138, 'bracu.ac.bd'],
  ['nsu', 'BS in Electrical & Electronic Engineering (EEE)', 89, 'northsouth.edu'],
  ['nsu', 'BS in Civil & Environmental Engineering (CEE)', 92, 'northsouth.edu'],
  ['nsu', 'Bachelor of Pharmacy (BPharm)', 69, 'northsouth.edu'],
  ['iub', 'B.Sc. in Electrical & Electronic Engineering (EEE)', 52, 'iub.ac.bd'],
  ['iub', 'Bachelor of Pharmacy (BPharm)', 40, 'iub.edu.bd'],
];
for (const [uniId, name, count, host] of integrated) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial not overclaimed`);
    ok(found.courses.length === count, `${name} ${count} courses`);
    ok(found.courses.every(c => c.code && c.title && c.source_url.toLowerCase().includes(host)), `${name} code title official source`);
  }
}


// Increment 2 integrated programs: official source host on every course.
const integrated2 = [
  ['east_west_university', 'Bachelor of Science in Computer Science and Engineering', 84, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Electrical and Electronic Engineering', 56, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Civil Engineering', 96, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Pharmacy', 70, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Social Science in Economics', 117, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Arts in English', 41, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Laws (Honours)', 104, 'ewubd.edu'],
  ['east_west_university', 'Bachelor of Science in Genetic Engineering & Biotechnology', 68, 'ewubd.edu'],
  ['uiu', 'Bachelor of Business Administration (BBA)', 225, 'uiu.ac.bd'],
  ['uiu', 'B.Sc. in Electrical & Electronic Engineering (BSEEE)', 114, 'uiu.ac.bd'],
  ['uiu', 'B.Sc. in Civil Engineering (BSCE)', 85, 'uiu.ac.bd'],
  ['daffodil_international_university', 'Bachelor of Business Administration (BBA)', 35, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Software Engineering (SWE)', 85, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Electrical & Electronic Engineering (EEE)', 97, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Pharmacy (Hons)', 78, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Law (Hons)(LLB)', 48, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'B.Sc. in Textile Engineering (TE)', 73, 'daffodilvarsity.edu.bd'],
  ['daffodil_international_university', 'Bachelor of Public Health', 35, 'daffodilvarsity.edu.bd'],
];
for (const [uniId, name, count, host] of integrated2) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present inc2`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial inc2`);
    ok(found.courses.length === count, `${name} ${count} courses inc2`);
    ok(found.courses.every(c => c.title && c.source_url.toLowerCase().includes(host)), `${name} title official source inc2`);
  }
}


// Increment 10 (uni124) IUB lane: official iub.ac.bd / iub.edu.bd source on every course.
// BPharm foundation-only evidence was not integrated in inc10; uni128 integrated the full Green Book PHA schedule as partial.
const integrated10 = [
  ['iub', 'Bachelor of Business Administration (BBA) in Accounting', 9],
  ['iub', 'Bachelor of Science (B.Sc.) in Economics', 13],
  ['iub', 'Master of Science (M.Sc.) in Economics', 6],
  ['iub', 'Bachelor of Business Administration (BBA) in Finance', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in General Management', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in Human Resource Management (HRM)', 7],
  ['iub', 'Bachelor of Business Administration (BBA) in International Business', 9],
  ['iub', 'Bachelor of Business Administration (BBA) in Management Information System (MIS)', 8],
  ['iub', 'Bachelor of Business Administration (BBA) in Marketing', 9],
  ['iub', 'Bachelor of Science (B.Sc.) in Mathematics', 10],
  ['iub', 'Bachelor of Science (B.Sc.) in Physics', 10],
  ['iub', 'B.Sc. in Environmental Science and Management', 10],
  ['iub', 'Bachelor of Science (B.Sc.) Biochemistry and Biotechnology', 10],
  ['iub', 'Bachelor of Science (B.Sc.) in Microbiology', 10],
  ['iub', 'Bachelor of Law (LL.B.) (Hons.)', 12],
  ['iub', 'Bachelor of Arts (BA) in English Language Teaching', 12],
  ['iub', 'Bachelor of Arts (BA) in English Literature', 10],
  ['iub', 'Bachelor of Social Science (BSS) in Media & Communication', 12],
  ['iub', 'Bachelor of Social Science (BSS) in Anthropology', 7],
];
for (const [uniId, name, count] of integrated10) {
  const u = unis.find(x => x.database_section === uniId);
  let found = null;
  for (const f of u.faculties || []) {
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    found = ps.find(p => p.name === name) || found;
  }
  ok(Boolean(found), `${name} present inc10`);
  if (found) {
    ok(found.courses_status === 'partial', `${name} partial inc10`);
    ok(found.courses.length === count, `${name} ${count} courses inc10`);
    ok(found.courses.every(c => c.code && c.title && (c.source_url.includes('iub.ac.bd') || c.source_url.includes('iub.edu.bd'))), `${name} code title official IUB source inc10`);
  }
}
{
  const iub = unis.find(x => x.database_section === 'iub');
  let bpharm = null;
  for (const f of iub.faculties || []) for (const d of f.departments || []) bpharm = (d.programs || []).find(p => p.name === 'Bachelor of Pharmacy (BPharm)') || bpharm;
  ok(Boolean(bpharm) && bpharm.courses_status === 'partial' && bpharm.courses.length === 40, 'IUB BPharm Green Book schedule partial uni128');
}

// Root and public mirrors identical for every file changed in this release.
for (const rel of ['index.html', 'login.html', 'signup.html', 'verify-email.html', 'reset-password.html',
  'assets/site-ui.js', 'data/universities.json', 'data/universities-static.js'])
  ok(read(rel) === read(path.join('public', rel)), `${rel} root/public identical`);

// Site wording states the three suffixes; counts on home; backend still off.
for (const rel of ['login.html', 'signup.html', 'verify-email.html', 'reset-password.html'])
  ok(read(rel).includes('.edu, .edu.bd or .ac.bd'), `${rel} suffix wording`);
const home = read('index.html');
ok(home.includes('data-ub-count="courses"') && home.includes('data-ub-count="pending"') && !home.includes('16,887'), 'home counts dynamic from canonical data');
ok(home.includes('UniStudio') && home.includes('UniChat') && home.includes('UniVerse') && home.includes('UniScholar') && home.includes('UniDrive'), 'sequence kept');
const community = read('community.html');
for (const f of ['Pulse', 'Sparks', 'Waves', 'Signals']) ok(community.includes(f), `UniVerse ${f} kept`);
const config = read('assets/config.js');
ok(/enableExperimentalBackend:\s*false/.test(config), 'backend master off');
const doc = read('docs/BLOCK3_CATALOGUE_OFFICIAL_PUBLIC.md');
ok(doc.includes('171') && doc.includes('NOT TESTED') && doc.includes('NO-GO'), 'block3 doc honest status');
ok(!/angel|devil/i.test(doc), 'no banned terms in block3 doc');

// Increment 12 (uni126): Uttara Executive MBA official uttara.ac.bd PDF.
{
  const u = unis.find(x => x.database_section === 'uttara_university');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === 'Executive MBA') || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 13, 'Uttara EMBA partial 13 inc12');
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('uttara.ac.bd')), 'Uttara EMBA code title official source inc12');
}

// Increment 13 (uni127): BRAC MSc/MEngg CSE joint official list, 21 each.
// BIO common-subset evidence was not integrated; it stays pending.
for (const name of ['MSc in Computer Science and Engineering (CSE)', 'MEngg in Computer Science and Engineering (MEnggCSE)']) {
  const u = unis.find(x => x.database_section === 'brac_university');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 21, `${name} partial 21 inc13`);
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('bracu.ac.bd')), `${name} code title official source inc13`);
}
{
  const u = unis.find(x => x.database_section === 'brac_university');
  let bio = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) bio = (d.programs || []).find(x => x.name === 'Bachelor of Science in Biotechnology (BIO)') || bio;
  ok(Boolean(bio) && bio.courses_status === 'partial' && bio.courses.length === 31, 'BRAC BIO pending at inc13, integrated partial 31 at inc18');
}
// Increment 14 (uni128): IUB BPharm Green Book PHA schedule, 40 partial.
{
  const u = unis.find(x => x.database_section === 'iub');
  let found = null;
  for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === 'Bachelor of Pharmacy (BPharm)') || found;
  ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === 40, 'IUB BPharm partial 40 inc14');
  ok(found.courses.every(c => c.code && c.title && c.source_url.includes('iub.edu.bd')), 'IUB BPharm code title official source inc14');
}

// Increment 15 (uni129): 27 programs, 1126 official courses, partial.
// Daffodil 5 (official API/booklet), MIST URP, AUST 6, Green 5, Asian 4,
// Uttara 4, IUBAT 2. BRAC BIO common-subset and IUB graduate/EMBA stay pending.
{
  const inc15 = [
    ['daffodil_international_university','Master of Business Administration (MBA) (Regular)',25,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','Master of Business Administration (MBA) (Executive)',25,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','M.Sc.in Management Information System (MIS)',41,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','Bachelor of Science in Artificial Intelligence and Data Engineering (AIDE)',61,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','M.Sc. in Electronics & Telecommunication Engineering (ETE)',36,'daffodilvarsity.edu.bd'],
    ['mist','B.Sc in Urban and Regional Planning',71,'mist.ac.bd'],
    ['aust','Bachelor of Architecture (ARC)',69,'aust.edu'],
    ['aust','M. Arch',27,'aust.edu'],
    ['aust','M Sc Engg./ M. Engg in EEE',70,'aust.edu'],
    ['aust','Bachelor of Business Administration(SoB)',111,'aust.edu'],
    ['aust','MBA',22,'aust.edu'],
    ['aust','EMBA',22,'aust.edu'],
    ['green_university','BA (Hons) in English',56,'green.edu.bd'],
    ['green_university','BSS in Sociology',55,'green.edu.bd'],
    ['green_university','Master of Business Administration (MBA) (Regular)',23,'green.edu.bd'],
    ['green_university','Executive Master of Business Administration (EMBA)',23,'green.edu.bd'],
    ['green_university','BSc in Software Engineering (SWE)',71,'green.edu.bd'],
    ['asian_university','B.S.S. (Hons) in Social Work',30,'aub.ac.bd'],
    ['asian_university','M.S.S. in Social Work',13,'aub.ac.bd'],
    ['asian_university','B.Ed.',24,'aub.ac.bd'],
    ['asian_university','M.Ed.',9,'aub.ac.bd'],
    ['uttara_university','BA (Hons) in Bangla',48,'uttara.ac.bd'],
    ['uttara_university','MA in Bangla (1 Year)',14,'uttara.ac.bd'],
    ['uttara_university','MA in Bangla (2 Years)',26,'uttara.ac.bd'],
    ['uttara_university','BBA (Accounting, Finance, Marketing, HRM, MIS)',50,'uttara.ac.bd'],
    ['iubat','Bachelor of Arts in Tourism and Hospitality Management (BATHM)',73,'iubat.edu'],
    ['iubat','Diploma in Computer Science and Engineering (DSCE)',31,'iubat.edu']
  ];
  for (const [section, name, count, domain] of inc15) {
    const u = unis.find(x => x.database_section === section);
    let found = null;
    for (const f of u.faculties || []) { for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found; found = (f.programs || []).find(x => x.name === name) || found; }
    ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === count, `${name} partial ${count} inc15`);
    ok(Boolean(found) && found.courses.every(c => c.code && c.title && c.source_url.includes(domain)), `${name} code title official source inc15`);
  }
}

// Increment 16 (uni131): 5 programs, 213 official courses, partial.
// Green Textile 87 (tex.green.edu.bd revised syllabus), Asian Bengali BA 58
// MA 22, Islamic History MA 22, Islamic Studies MA 24 (aub.ac.bd catalogs).
// IUB 20, MIST PG 9, Daffodil 8, BRAC 7 stay pending, nothing invented.
{
  const inc16 = [
    ['green_university','BSc in Textile Engineering',87,'green.edu.bd'],
    ['asian_university','B.A. (Hons.) in Bengali',58,'aub.ac.bd'],
    ['asian_university','M.A. in Bengali',22,'aub.ac.bd'],
    ['asian_university','M.A. in Islamic History & Civilization',22,'aub.ac.bd'],
    ['asian_university','M.A. in Islamic Studies',24,'aub.ac.bd']
  ];
  for (const [section, name, count, domain] of inc16) {
    const u = unis.find(x => x.database_section === section);
    let found = null;
    for (const f of u.faculties || []) for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found;
    ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === count, `${name} partial ${count} inc16`);
    ok(Boolean(found) && found.courses.every(c => c.code && c.title && c.source_url.includes(domain)), `${name} code title official source inc16`);
  }
}

// Increment 17 (uni132, fast lane): 10 programs, 669 official courses, partial.
// BRAC full-extracted d11.bracu.ac.bd curriculum pages (MBA 82 EMBA 83 EEE 182
// Medical Physics 30 Architecture 85, MAT 091 skipped no title on page);
// IUB SEN 61, MIST CSE PG 57 ME PG 50 IPE PG 29, Daffodil English 10.
// Remaining 50 stay pending, nothing invented, faculty subsets not borrowed.
{
  const inc17 = [
    ['daffodil_international_university','Bachelor of Arts (Hons) in English',10,'daffodilvarsity.edu.bd'],
    ['brac_university','Master of Business Administration (MBA)',82,'bracu.ac.bd'],
    ['brac_university','Executive Master of Business Administration (EMBA)',83,'bracu.ac.bd'],
    ['brac_university','Bachelor of Science in Electrical and Electronic Engineering (EEE)',182,'bracu.ac.bd'],
    ['brac_university','Master of Science in Medical Physics',30,'bracu.ac.bd'],
    ['brac_university','Bachelor of Architecture (ARC)',85,'bracu.ac.bd'],
    ['iub','M.Sc. in Software Engineering (SEN)',61,'iub.ac.bd'],
    ['mist','M.Sc.Engg./M.Engg./Ph.D. in Computer Science and Engineering (CSE)',57,'mist.ac.bd'],
    ['mist','M.Sc.Engg./M.Engg./Ph.D. in Mechanical Engineering (ME)',50,'mist.ac.bd'],
    ['mist','M.Sc.Engg./M.Engg. in Industrial and Production Engineering (IPE)',29,'mist.ac.bd']
  ];
  for (const [section, name, count, domain] of inc17) {
    const u = unis.find(x => x.database_section === section);
    let found = null;
    for (const f of u.faculties || []) { found = (f.programs || []).find(x => x.name === name) || found; for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found; }
    ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === count, `${name} partial ${count} inc17`);
    ok(Boolean(found) && found.courses.every(c => c.code && c.title && c.source_url.includes(domain)), `${name} code title official source inc17`);
  }
}

// Increment 18 (uni136, 20-lane): 15 programs, 122 official courses, partial.
// Daffodil MA English 1, MSS JMC 7, PGD ISLM 5; UIU MDS 16; BRAC BIO 31;
// IUT BScTE 9, BBA-TM 6; Uttara MSc CSE 14; IUB EMBA Finance 3, HRM 3,
// Marketing 5, MSc Networks 13, MSc/MEng EEE 2, MSc NRDM 5, LLM 2.
// Remaining 35 stay pending source-exhausted, nothing invented.
{
  const inc18 = [
    ['daffodil_international_university','Master of Arts in English',1,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','MSS in Journalism, Media and Communication',7,'daffodilvarsity.edu.bd'],
    ['daffodil_international_university','Post Graduate Diploma in Information Science and Library Management',5,'daffodilvarsity.edu.bd'],
    ['uiu','Master in Development Studies (MDS)',16,'uiu.ac.bd'],
    ['brac_university','Bachelor of Science in Biotechnology (BIO)',31,'bracu.ac.bd'],
    ['iut','Bachelor of Science in Technical Education [BScTE]',9,'iutoic-dhaka.edu'],
    ['iut','BBA in Technology Management (BBA-TM)',6,'iutoic-dhaka.edu'],
    ['uttara_university','MSc in CSE',14,'uttara.ac.bd'],
    ['iub','EMBA in Finance',3,'iub.ac.bd'],
    ['iub','EMBA in HRM',3,'iub.ac.bd'],
    ['iub','EMBA in Marketing',5,'iub.ac.bd'],
    ['iub','M.Sc. in Computer Networks and Communications',13,'iub.ac.bd'],
    ['iub','M.Sc. /M.Eng. in Electrical and Electronic Engineering',2,'iub.ac.bd'],
    ['iub','Master of Science in Natural Resources and Disaster Management',5,'iub.edu.bd'],
    ['iub','Master of Laws (LLM)',2,'iub.ac.bd']
  ];
  for (const [section, name, count, domain] of inc18) {
    const u = unis.find(x => x.database_section === section);
    let found = null;
    for (const f of u.faculties || []) { found = (f.programs || []).find(x => x.name === name) || found; for (const d of f.departments || []) found = (d.programs || []).find(x => x.name === name) || found; }
    ok(Boolean(found) && found.courses_status === 'partial' && found.courses.length === count, `${name} partial ${count} inc18`);
    ok(Boolean(found) && found.courses.every(c => c.code && c.title && c.source_url.includes(domain)), `${name} code title official source inc18`);
  }
}
console.log(`block3-catalogue: ${pass}/${pass + fail} pass`);
process.exit(fail ? 1 : 0);
