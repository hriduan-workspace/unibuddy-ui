// Listed Institutions gate (uni112, footer corrected uni114 founder 18:01
// Exam mode back in Study, My requests added to You): rename,
// registry counts, filters present, dead-end course-list path.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) pass++; else { fail++; console.log('FAIL', label); } };
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

for (const pre of ['', 'public/']) {
  const pages = fs.readdirSync(path.join(root, pre || '.')).filter(f => f.endsWith('.html'));
  ok(pages.length > 60, pre + 'pages present ' + pages.length);
  for (const page of pages) {
    const s = read(pre + page);
    if (s.includes('ub-footer-cols')) {
      ok(s.includes('<a href="universities">Listed Institutions</a>'), pre + page + ' footer Listed Institutions');
      ok(!s.includes('<a href="universities">Universities</a>'), pre + page + ' no old footer label');
      const study = s.split('<h3>Study</h3>')[1]?.split('<h3>You</h3>')[0] || '';
      ok(study.includes('<a href="exam-mode">Exam mode</a>'), pre + page + ' Exam mode under Study');
      const you = s.split('<h3>You</h3>')[1]?.split('<h3>UniVerse</h3>')[0] || '';
      ok(!you.includes('exam-mode'), pre + page + ' Exam mode not under You');
      ok(you.includes('<a href="request-board">My requests</a>'), pre + page + ' My requests under You');
    }
  }
  const uni = read(pre + 'universities.html');
  ok(uni.includes('Listed Institutions · UniBuddy'), pre + 'title');
  for (const id of ['institutionSector','institutionType','institutionDivision','institutionAccreditation','institutionCredit'])
    ok(uni.includes('id="' + id + '"'), pre + 'filter ' + id);
  ok(uni.includes('ends at course lists'), pre + 'dead-end wording');
  ok(uni.includes('assets/institutions-registry.js'), pre + 'registry loaded');
  const hier = read(pre + 'assets/hierarchy.js');
  ok(hier.includes('via=listed') && hier.includes('if (!viaListed) bits.push'), pre + 'dead-end folder text gate');
  ok(!hier.includes("link('Universities'"), pre + 'no old breadcrumb');
  const ui = read(pre + 'assets/site-ui.js');
  ok(ui.includes("['Listed Institutions','universities','uni']"), pre + 'drawer rename');
  ok(ui.includes("['Exam mode','exam-mode','exam']"), pre + 'drawer Exam mode present');
  ok(!ui.includes("['You', [['Exam mode'"), pre + 'drawer Exam mode not under You');
  ok(ui.includes("['My requests','request-board','inbox']"), pre + 'drawer My requests');
  ok(uni.includes('Why some degrees and courses say pending'), pre + 'pending explanation');
  // Founder 2026-12-29 20:31: National colleges hidden for now, reversible.
  ok(!uni.includes('national-college'), pre + 'National filter option removed');
  ok(!uni.includes('National University colleges:'), pre + 'National panel removed');
  ok(hier.includes("entry.type !== 'national-college'"), pre + 'National entries hidden in render/search/count');
  // Founder screenshot 2026-12-29: dropdowns compact, no overlap, responsive.
  const polish = read(pre + 'assets/site-polish.css');
  ok(polish.includes('.ub-search-form .ub-filter-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))'), pre + 'filter row 5-col grid');
  ok(polish.includes('@media(max-width:640px)') && polish.includes('.ub-search-form .ub-filter-row{grid-template-columns:repeat(2,minmax(0,1fr))'), pre + 'filter row 2-col phone');
  ok(polish.includes('.ub-search-form .ub-filter-row select{width:100%;min-width:0;min-height:44px'), pre + 'filter selects full cell 44px');
  ok(uni.includes('site-polish.css?v=20261230-uni120'), pre + 'uni120 css cache-bust');
}
global.window = {};
require(path.join(root, 'assets/institutions-registry.js'));
require(path.join(root, 'assets/institutions-meta.js'));
require(path.join(root, 'data/universities-static.js'));
const reg = window.UniBuddy_INSTITUTIONS_REGISTRY;
const meta = window.UniBuddy_INSTITUTIONS_META;
const cat = window.UniBuddy_UNIVERSITIES;
ok(reg.length === 2569, 'registry listed-only 2569 got ' + reg.length);
ok(cat.length === 14, 'catalogue institutions 14');
ok(reg.length + cat.length === 2583, 'registry data retained 2583 incl hidden National');
ok(reg.filter(e => e.type !== 'national-college').length + cat.length === 285, 'visible listed total 285');
const count = (f) => reg.filter(f).length;
ok(count(e => e.type === 'university' && e.sector === 'private') === 105, 'registry private universities 105 (117 minus 12 catalogue)');
ok(count(e => e.type === 'university' && e.sector === 'public') === 61, 'registry public universities 61');
ok(count(e => e.type === 'medical-college') === 105, 'registry medical colleges 105');
ok(count(e => e.type === 'medical-college' && e.sector === 'public') === 37, 'public medical 37');
ok(count(e => e.type === 'medical-college' && e.sector === 'private') === 68, 'private medical 68');
ok(new Set(reg.filter(e => e.type !== 'national-college').map(e => e.name)).size ===
  reg.filter(e => e.type !== 'national-college').length, 'university/medical names unique');
const nu = reg.filter(e => e.type === 'national-college');
ok(nu.length === 2298, 'National University colleges 2298 got ' + nu.length);
ok(nu.filter(e => e.sector === 'public').length === 601, 'NU government colleges 601');
ok(nu.filter(e => e.sector === 'private').length === 1697, 'NU non-government colleges 1697');
ok(new Set(nu.map(e => e.nuCode)).size === 2298, 'NU college codes unique');
ok(nu.every(e => e.division && e.district && e.nuCode), 'NU division/district/code on every college');
ok(nu.filter(e => e.eiin).length === 2002, 'NU EIIN recorded where official export states it');
ok(Object.keys(meta).length === 14, 'meta covers 14 catalogue institutions');
for (const u of cat) ok(!!meta[u.isolation.university_id], 'meta for ' + u.name);

// Founder 2026-12-29 21:48 (uni120): every dropdown combination tested.
// Predicate mirrors hierarchy.js exactly over catalogue meta + visible
// registry; all 4x3x9x4x3 = 1296 combinations must reconcile: sector and
// type partitions sum to the same total under any fixed other filters,
// adding a filter never increases the count, and recorded-only fields
// (division 119, UGC 178, BAETE/IEB programme 18, open credit 1) exact.
const rows = [
  ...cat.map(u => meta[u.isolation.university_id]),
  ...reg.filter(e => e.type !== 'national-college')
];
ok(rows.length === 285, 'filter rows 285 got ' + rows.length);
const match = (r, f) =>
  (!f.sector || r.sector === f.sector) && (!f.type || r.type === f.type) &&
  (!f.division || r.division === f.division) &&
  (!f.accreditation || (r.accreditations || []).includes(f.accreditation)) &&
  (!f.credit || r.credit === f.credit);
const countF = f => rows.filter(r => match(r, f)).length;
const SECTORS = ['', 'public', 'private', 'international'];
const TYPES = ['', 'university', 'medical-college'];
const DIVISIONS = ['', 'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const ACCS = ['', 'ugc', 'baete', 'ieb'];
const CREDITS = ['', 'open', 'closed'];
let combos = 0;
for (const sector of SECTORS) for (const type of TYPES) for (const division of DIVISIONS)
  for (const accreditation of ACCS) for (const credit of CREDITS) {
    combos++;
    const f = { sector, type, division, accreditation, credit };
    const n = countF(f);
    // partitions: clearing one dimension, its values sum to cleared total
    if (!sector) ok(SECTORS.slice(1).reduce((a, v) => a + countF({ ...f, sector: v }), 0) === n,
      'sector partition ' + JSON.stringify(f));
    if (!type) ok(TYPES.slice(1).reduce((a, v) => a + countF({ ...f, type: v }), 0) === n,
      'type partition ' + JSON.stringify(f));
    if (!division) ok(DIVISIONS.slice(1).reduce((a, v) => a + countF({ ...f, division: v }), 0) <= n,
      'division recorded subset ' + JSON.stringify(f));
    // monotonicity: any single added restriction cannot increase count
    for (const [k, vals] of [['sector', SECTORS], ['type', TYPES], ['division', DIVISIONS], ['accreditation', ACCS], ['credit', CREDITS]])
      if (!f[k]) for (const v of vals.slice(1))
        ok(countF({ ...f, [k]: v }) <= n, 'monotone ' + k + '=' + v + ' ' + JSON.stringify(f));
    // closed credit is unrecorded everywhere: exactly zero in every combination
    if (credit === 'closed') ok(n === 0, 'closed credit unrecorded zero ' + JSON.stringify(f));
  }
ok(combos === 1296, 'every combination enumerated 1296 got ' + combos);
ok(countF({}) === 285, 'all filters clear 285');
ok(countF({ sector: 'public' }) === 99, 'public 99');
ok(countF({ sector: 'private' }) === 185, 'private 185');
ok(countF({ sector: 'international' }) === 1, 'international 1 (IUT)');
ok(countF({ type: 'university' }) === 180, 'universities 180');
ok(countF({ type: 'medical-college' }) === 105, 'medical 105');
ok(countF({ sector: 'public', type: 'medical-college' }) === 37, 'public medical 37');
ok(countF({ sector: 'private', type: 'medical-college' }) === 68, 'private medical 68');
ok(countF({ sector: 'international', type: 'medical-college' }) === 0, 'international medical 0');
ok(countF({ division: 'Dhaka' }) === 65, 'Dhaka recorded 65 (14 catalogue + 51 medical)');
ok(countF({ division: 'Chattogram' }) === 16, 'Chattogram recorded 16');
ok(countF({ division: 'Rajshahi' }) === 10, 'Rajshahi recorded 10');
ok(countF({ division: 'Khulna' }) === 9, 'Khulna recorded 9');
ok(countF({ division: 'Sylhet' }) === 7, 'Sylhet recorded 7');
ok(countF({ division: 'Rangpur' }) === 5, 'Rangpur recorded 5');
ok(countF({ division: 'Mymensingh' }) === 4, 'Mymensingh recorded 4');
ok(countF({ division: 'Barishal' }) === 3, 'Barishal recorded 3');
ok(countF({ accreditation: 'baete' }) === 18, 'BAETE programme recorded 18');
ok(countF({ accreditation: 'ieb' }) === 18, 'IEB (BAETE programme) recorded 18');
ok(countF({ credit: 'open' }) === 1, 'open credit recorded 1 (UCTC)');
ok(countF({ credit: 'closed' }) === 0, 'closed credit recorded 0');
ok(countF({ accreditation: 'ugc' }) === 178, 'UGC recorded 178');
ok(countF({ accreditation: 'ugc', sector: 'private' }) === 117, 'UGC private 117');
ok(countF({ accreditation: 'ugc', sector: 'public' }) === 61, 'UGC public 61');
ok(countF({ accreditation: 'ugc', type: 'medical-college' }) === 0, 'UGC medical 0');
ok(rows.filter(r => r.division).length === 119, 'division recorded coverage 119');
ok(rows.filter(r => (r.accreditations || []).length).length === 180, 'accreditation recorded coverage 180 (178 UGC + IUT/MIST BAETE)');
ok(rows.filter(r => r.credit).length === 1, 'credit recorded coverage 1');
ok(reg.every(e => e.type !== 'medical-college' || e.division), 'every medical college division recorded');
ok(reg.some(e => e.name === 'University of Bogura' && e.domain === 'www.ub.ac.bd'), 'University of Bogura official name/domain');
ok(reg.some(e => e.name === 'Shariatpur Agricultural University' && !e.domain), 'Shariatpur Agricultural English name, domain blank');
ok(!reg.some(e => e.name === 'Bogra Science and Technology University'), 'old Bogra name gone');
for (const pre of ['', 'public/']) {
  const hier = read(pre + 'assets/hierarchy.js');
  ok(hier.includes('option.disabled = n === 0'), pre + 'zero-count options disabled');
  ok(hier.includes('institutionFilterNote') && hier.includes('exact matches'), pre + 'exact-count note');
  ok(hier.includes("addEventListener('submit'") && hier.includes('event.preventDefault(); rerender();'),
    pre + 'search Enter does not reload');
  ok(hier.includes('institutionReset'), pre + 'reset handler');
  ok(hier.includes('(entry.accreditations || []).includes(accreditation)'), pre + 'registry accreditation filter');
  const uni = read(pre + 'universities.html');
  ok(uni.includes('id="institutionReset"') && uni.includes('Reset search and filters'), pre + 'reset button');
  ok(uni.includes('id="institutionFilterNote"'), pre + 'filter note element');
  ok(uni.includes('hierarchy.js?v=20261231-uni145'), pre + 'uni145 hierarchy cache-bust');
  ok(uni.includes('institutions-registry.js?v=20261231-uni145'), pre + 'uni145 registry cache-bust');
  ok(uni.includes('institutions-meta.js?v=20261231-uni145'), pre + 'uni145 meta cache-bust');
}
for (const pre of ['', 'public/']) {
  const uni = read(pre + 'universities.html');
  for (const d of DIVISIONS.slice(1))
    ok(uni.includes('<option value="' + d + '">' + d + '</option>'), pre + 'division value ' + d);
  const hier = read(pre + 'assets/hierarchy.js');
  ok(hier.includes("if (!option.hasAttribute('value')) option.value = option.textContent.trim();"),
    pre + 'option value pinned before count annotation');
  const polish = read(pre + 'assets/site-polish.css');
  ok(polish.includes('.ub-select-options.ub-select-portal{max-width:calc(100vw - 24px)}'), pre + 'portal list viewport cap');
  const ui2 = read(pre + 'assets/site-ui.js');
  ok(ui2.includes('Math.min(300, window.innerWidth * 0.88)'), pre + 'dropdown place uses real list width');
  ok(uni.includes('site-ui.js?v=20261231-uni145'), pre + 'uni145 site-ui cache-bust');
  ok(uni.includes('BAETE programme') && uni.includes('IEB (BAETE programme)'), pre + 'programme-level accreditation labels');
}
for (const rel of ['assets/hierarchy.js', 'assets/institutions-meta.js',
                   'assets/institutions-registry.js', 'universities.html', 'assets/site-polish.css', 'assets/site-ui.js'])
  ok(read(rel) === read('public/' + rel), 'mirror identical ' + rel);
console.log(`listed-institutions ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
