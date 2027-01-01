// Uni122: headline and footer counts are computed live from the
// canonical catalogue data files. No hard-coded totals may exist in
// catalogue-totals.js, index.html or site-ui.js; the computed object
// must reconcile with an independent count of the same data, and a
// synthetic extra course must move the computed total by exactly one,
// proving the count is dynamic rather than stored.
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };

// Independent expected count straight from the canonical data files.
function expectedFromData(base) {
  const window = {};
  for (const rel of ['data/universities-static.js', 'data/catalogue.js', 'data/eee-curriculum.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(base, rel), 'utf8'), { window });
  }
  const t = { universities: window.UniBuddy_UNIVERSITIES.length, faculties: 0, departments: 0, programs: 0, courses: 0, pending: 0, partial: 0 };
  for (const u of window.UniBuddy_UNIVERSITIES) for (const f of u.faculties || []) {
    t.faculties++; t.departments += (f.departments || []).length;
    const ps = [];
    for (const d of f.departments || []) ps.push(...(d.programs || []));
    ps.push(...(f.programs || []));
    for (const p of ps) {
      t.programs++; t.courses += (p.courses || []).length;
      if (p.courses_status === 'pending-official-curriculum') t.pending++;
      if (p.courses_status === 'partial') t.partial++;
    }
  }
  for (const f of window.UniBuddy_CATALOGUE.faculties) {
    t.faculties++; t.departments += (f.departments || []).length;
    for (const p of f.programs || []) {
      t.programs++;
      for (const s of p.semesters || []) t.courses += (s.courses || []).length;
      for (const e of p.electives || []) t.courses += Array.isArray(e.courses) ? e.courses.length : 1;
    }
  }
  t.courses += window.UniBuddy_EEE.courses.length + window.UniBuddy_EEE.electives.length;
  return { window, totals: t };
}

// Run the shipped totals module in a stub browser with data present.
function runTotalsModule(base, window) {
  const listeners = {};
  const document = {
    readyState: 'complete',
    currentScript: { getAttribute: () => 'assets/catalogue-totals.js?v=20261231-uni147' },
    querySelectorAll: () => [],
    addEventListener: (name, fn) => { listeners[name] = fn; },
    dispatchEvent: event => { listeners[event.type] = event; return true; },
    createElement: () => ({}),
    head: { append: () => {} }
  };
  class CustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } }
  vm.runInNewContext(fs.readFileSync(path.join(base, 'assets/catalogue-totals.js'), 'utf8'),
    { window, document, CustomEvent, console });
  return listeners;
}

for (const base of [R, path.join(R, 'public')]) {
  const pre = base === R ? '' : 'public/';
  const totalsSrc = fs.readFileSync(path.join(base, 'assets/catalogue-totals.js'), 'utf8');
  const idx = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
  const siteUi = fs.readFileSync(path.join(base, 'assets/site-ui.js'), 'utf8');

  ok(totalsSrc.includes("const BUILD = 'uni147'"), pre + 'build uni147');
  for (const rel of ['data/universities-static.js', 'data/catalogue.js', 'data/eee-curriculum.js'])
    ok(totalsSrc.includes(rel), pre + 'totals reads canonical ' + rel);
  ok(!/(?:courses|pending|departments|programs|faculties|universities):\s*[1-9]\d*/.test(totalsSrc),
    pre + 'no hard-coded totals in catalogue-totals.js');
  ok(!idx.includes('14,484') && !siteUi.includes('14,484') && !siteUi.includes('213 departments'),
    pre + 'no hard-coded totals in home or footer');
  for (const key of ['universities', 'faculties', 'departments', 'programs', 'courses', 'pending'])
    ok(idx.includes(`<strong data-ub-count="${key}">\u2026</strong>`), pre + 'home headline ' + key + ' dynamic placeholder');
  ok(siteUi.includes('data-ub-campus="courses"') && siteUi.includes('data-ub-build-line'),
    pre + 'footer campus and build line render from computed totals');
  ok(siteUi.includes('UniBuddy_APPLY_CATALOGUE_TOTALS'), pre + 'site-ui applies computed totals after footer build');
  ok(totalsSrc.includes('unibuddy:catalogue-totals'), pre + 'totals event dispatched');

  const { window, totals: expected } = expectedFromData(base);
  const listeners = runTotalsModule(base, window);
  const got = window.UniBuddy_CATALOGUE_TOTALS;
  ok(Boolean(got), pre + 'totals computed from data in memory');
  for (const key of Object.keys(expected))
    ok(got && got[key] === expected[key], `${pre}computed ${key} matches canonical data (${expected[key]})`);
  ok(got && got.build === 'uni147', pre + 'computed build uni147');
  ok(listeners['unibuddy:catalogue-totals'] && listeners['unibuddy:catalogue-totals'].detail === got,
    pre + 'event carries the one computed object');

  // Dynamic proof: one synthetic course in the canonical data moves
  // the computed total by exactly one, with no other file changed.
  const firstProgram = window.UniBuddy_UNIVERSITIES
    .flatMap(u => u.faculties || []).flatMap(f => [...(f.departments || []).flatMap(d => d.programs || []), ...(f.programs || [])])
    .find(p => (p.courses || []).length > 0);
  firstProgram.courses.push({ code: 'SYNTHETIC-TEST', title: 'Synthetic dynamic-count probe' });
  const moved = window.UniBuddy_COMPUTE_CATALOGUE_TOTALS();
  ok(moved.courses === expected.courses + 1, pre + 'synthetic course moves computed total by one');
  firstProgram.courses.pop();

  // Every page that loads site-ui loads totals first, both at uni141.
  for (const page of fs.readdirSync(base).filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(base, page), 'utf8');
    if (!html.includes('site-ui.js')) continue;
    const t = html.indexOf('catalogue-totals.js?v=20261231-uni147');
    const u = html.indexOf('site-ui.js?v=20261231-uni147');
    ok(t !== -1 && u !== -1 && t < u, pre + page + ' totals before site-ui uni147');
  }
}
console.log(`catalogue-totals ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
