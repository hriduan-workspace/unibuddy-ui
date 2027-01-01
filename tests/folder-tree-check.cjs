'use strict';
/* Canonical folder tree (founder order 29 Dec 2026): Mid and Final first,
   inside each Handwritten, Slides, Books, Links, Other, Classes. Classes
   videos only from owner or teachers. Every path checked, root and public. */
const assert = require('assert'); const fs = require('fs');
const c = require('../backend/storage/contracts.cjs');
let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };
const expected = ['Mid/Handwritten', 'Mid/Slides', 'Mid/Books', 'Mid/Links', 'Mid/Other', 'Mid/Classes',
  'Final/Handwritten', 'Final/Slides', 'Final/Books', 'Final/Links', 'Final/Other', 'Final/Classes'];
ok(JSON.stringify(c.FOLDER_PATHS) === JSON.stringify(expected), 'exact 12 folder paths in order');
for (const p of expected) {
  const [a, r] = p.split('/');
  ok(c.folderPath(a, r) === p, `folderPath ${p}`);
}
ok(c.folderPath('Mid', 'Videos') === null, 'Videos folder name rejected');
ok(c.folderPath('Classes', 'Mid') === null, 'reversed path rejected');
ok(c.folderPath('Semester', 'Slides') === null, 'unknown top folder rejected');
for (const prefix of ['', 'public/']) {
  const lib = fs.readFileSync(`${prefix}library.html`, 'utf8');
  ok(lib.indexOf('data-folder="Mid"') > -1 && lib.indexOf('data-folder="Mid"') < lib.indexOf('data-folder="Final"'),
    `${prefix}library Mid section before Final`);
  let last = -1;
  for (const p of expected) {
    const i = lib.indexOf(`data-folder-path="${p}"`);
    ok(i > last, `${prefix}library path ${p} present in order`); last = i;
    ok(lib.includes(`${p.split('/')[0]} / ${p.split('/')[1]}`), `${prefix}library label ${p}`);
  }
  ok((lib.match(/data-folder-path=/g) || []).length === 12, `${prefix}library exactly 12 subfolders`);
  ok(lib.includes('data-lib-type="classes"'), `${prefix}library Classes filter`);
  ok(!/Mid · (Handwritten|Slides|Books|Links|Other)/.test(lib), `${prefix}library no flat Mid cards`);
  ok(lib.includes('Class videos uploaded only by the owner or teachers'), `${prefix}library Classes rule shown`);
  for (const f of ['assets/hierarchy.js', 'assets/backend-client.js', 'assets/buddy-knowledge.js',
                   'assets/buddy-core.js', 'exam-mode.html']) {
    ok(fs.readFileSync(prefix + f, 'utf8').includes('Classes'), `${prefix}${f} knows Classes`);
  }
}
// Classes upload gate: owner/teacher video only, both assessments.
const s = { signedIn: true, userId: 'u1', universityId: 'uni-a' };
const video = { type: 'video/mp4', size: 2048 };
for (const assessment of ['Mid', 'Final']) {
  const base = { universityId: 'uni-a', assessment, resourceType: 'Classes', rightsChoice: 'own', file: video };
  ok(c.uploadAdmission(s, { ...base, uploaderRole: 'owner' }).allowed, `${assessment}/Classes owner video admitted`);
  ok(c.uploadAdmission(s, { ...base, uploaderRole: 'teacher' }).allowed, `${assessment}/Classes teacher video admitted`);
  ok(!c.uploadAdmission(s, { ...base, uploaderRole: 'student' }).allowed, `${assessment}/Classes student denied`);
  ok(!c.uploadAdmission(s, base).allowed, `${assessment}/Classes no role denied`);
  ok(!c.uploadAdmission(s, { ...base, uploaderRole: 'teacher', file: { type: 'application/pdf', size: 10 } }).allowed,
    `${assessment}/Classes non-video denied`);
}
console.log(`folder-tree-check PASS ${n}/${n}`);
