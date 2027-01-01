// UniBuddy catalogue counts, computed live from the canonical catalogue
// data itself (uni122, founder order 2026-12-30). There are no hard-coded
// totals anywhere: the home headline, the footer campus card and the
// footer build line all render from the one object computed here, so
// they always agree, and a catalogue increment updates every count
// automatically the moment its data file lands.
//
// Canonical sources, the same files the catalogue pages browse:
//   data/universities-static.js  window.UniBuddy_UNIVERSITIES
//   data/catalogue.js            window.UniBuddy_CATALOGUE (AIUB)
//   data/eee-curriculum.js       window.UniBuddy_EEE (AIUB EEE courses)
// Pages that already load those files are counted from memory. Pages
// that do not load them fetch the same three files once, after first
// render, so the footer count is still the real catalogue count.
(() => {
  'use strict';
  const BUILD = 'uni147';
  const format = value => Number(value).toLocaleString('en-US');
  window.UniBuddy_FORMAT_COUNT = format;

  const scriptSrc = (document.currentScript && document.currentScript.getAttribute('src')) || '';
  const base = scriptSrc.replace(/assets\/catalogue-totals\.js.*$/, '');

  function compute() {
    const universities = window.UniBuddy_UNIVERSITIES;
    const aiub = window.UniBuddy_CATALOGUE;
    const eee = window.UniBuddy_EEE;
    if (!Array.isArray(universities) || !aiub || !Array.isArray(aiub.faculties) || !eee) return null;
    const totals = {
      build: BUILD,
      universities: universities.length,
      faculties: 0,
      departments: 0,
      programs: 0,
      courses: 0,
      pending: 0,
      partial: 0
    };
    // Every listed university in the static catalogue. The AIUB entry
    // there is an empty shell; AIUB detail lives in catalogue.js below.
    for (const university of universities) {
      for (const faculty of university.faculties || []) {
        totals.faculties += 1;
        totals.departments += (faculty.departments || []).length;
        const programs = [];
        for (const department of faculty.departments || []) programs.push(...(department.programs || []));
        programs.push(...(faculty.programs || []));
        for (const program of programs) {
          totals.programs += 1;
          totals.courses += (program.courses || []).length;
          if (program.courses_status === 'pending-official-curriculum') totals.pending += 1;
          if (program.courses_status === 'partial') totals.partial += 1;
        }
      }
    }
    // AIUB from its own catalogue file: faculties, departments and
    // programs with their semester and elective course lists.
    for (const faculty of aiub.faculties) {
      totals.faculties += 1;
      totals.departments += (faculty.departments || []).length;
      for (const program of faculty.programs || []) {
        totals.programs += 1;
        for (const semester of program.semesters || []) totals.courses += (semester.courses || []).length;
        for (const elective of program.electives || []) {
          totals.courses += Array.isArray(elective.courses) ? elective.courses.length : 1;
        }
      }
    }
    // AIUB EEE core plan and electives, kept in their own file and
    // referenced, not duplicated, by the AIUB catalogue program.
    totals.courses += (eee.courses || []).length + (eee.electives || []).length;
    return Object.freeze(totals);
  }

  function apply() {
    const totals = window.UniBuddy_CATALOGUE_TOTALS;
    if (!totals) return false;
    document.querySelectorAll('[data-ub-count]').forEach(node => {
      const key = node.getAttribute('data-ub-count');
      if (Object.prototype.hasOwnProperty.call(totals, key)) node.textContent = format(totals[key]);
    });
    const labels = { universities: 'universities', departments: 'departments', courses: 'courses' };
    document.querySelectorAll('[data-ub-campus]').forEach(node => {
      const key = node.getAttribute('data-ub-campus');
      if (labels[key] && totals[key] !== undefined) node.textContent = format(totals[key]) + ' ' + labels[key];
    });
    document.querySelectorAll('[data-ub-build-line]').forEach(node => {
      node.textContent = 'Build ' + totals.build + ' \u00b7 ' + format(totals.courses) +
        ' courses \u00b7 ' + format(totals.pending) + ' programs pending official lists';
    });
    document.querySelectorAll('[data-ub-build]').forEach(node => {
      node.textContent = totals.build;
    });
    return true;
  }
  window.UniBuddy_APPLY_CATALOGUE_TOTALS = apply;
  window.UniBuddy_COMPUTE_CATALOGUE_TOTALS = compute;

  function publish() {
    const totals = compute();
    if (!totals) return false;
    window.UniBuddy_CATALOGUE_TOTALS = totals;
    apply();
    document.dispatchEvent(new CustomEvent('unibuddy:catalogue-totals', { detail: totals }));
    return true;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  function start() {
    // Deferred catalogue scripts on this page have already run by
    // DOMContentLoaded, so counting from memory is the common path on
    // the home and catalogue pages.
    if (publish()) return;
    const needed = [];
    if (!window.UniBuddy_UNIVERSITIES) needed.push(base + 'data/universities-static.js');
    if (!window.UniBuddy_CATALOGUE) needed.push(base + 'data/catalogue.js');
    if (!window.UniBuddy_EEE) needed.push(base + 'data/eee-curriculum.js');
    const loadNeeded = () => Promise.all(needed.map(loadScript)).then(() => {
      if (!publish()) console.warn('UniBuddy catalogue counts unavailable: catalogue data incomplete.');
    }).catch(() => {
      console.warn('UniBuddy catalogue counts unavailable: catalogue data failed to load.');
    });
    if ('requestIdleCallback' in window) window.requestIdleCallback(loadNeeded, { timeout: 2000 });
    else window.setTimeout(loadNeeded, 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
