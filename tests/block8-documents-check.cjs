const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function check(name, ok) { if (ok) { pass++; } else { fail++; console.log('FAIL', name); } }
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const block8 = read('docs/BLOCK8_DOCUMENTS_FINAL_CHECKER.md');
const latest = read('docs/LATEST_STATUS_2026-12-31.md');
const plan = read('docs/COMPLETE_UPDATE_PLAN_NOTES_2026-12-31.md');
const status = read('PRODUCTION_STATUS.md');
const readme = read('README.md');
for (const [name, doc] of [['block8', block8], ['latest', latest], ['plan', plan]]) {
  check(name + ' counts', doc.includes('16,887') && doc.includes('35 pending'));
  check(name + ' no UniTeach name', !/Creator is \*\*UniTeach/.test(doc));
  check(name + ' UniStudio', doc.includes('UniStudio'));
  check(name + ' NO-GO', doc.includes('NO-GO'));
}
check('block8 buddy .88', block8.includes('Buddy .88') && block8.includes('860'));
check('block8 listed 285', block8.includes('285 visible'));
check('block8 drive guardrail', block8.includes('nothing is shared'));
check('block8 checker prep', block8.includes('Final checker preparation'));
check('status uni143 entry', status.startsWith('## 2026-12-31 Uni143'));
check('readme uni143', readme.includes('uni143') && readme.includes('16,887'));
check('build marker', read('assets/catalogue-totals.js').includes("const BUILD = 'uni143'"));
check('public build marker', read('public/assets/catalogue-totals.js').includes("const BUILD = 'uni143'"));
check('security.txt', fs.existsSync(path.join(root, '.well-known/security.txt')));
console.log(`block8-documents ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
