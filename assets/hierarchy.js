(() => {
  'use strict';
  const cat = window.UniBuddy_CATALOGUE;
  const universities = window.UniBuddy_UNIVERSITIES || [];
  const q = new URLSearchParams(location.search);
  const el = (tag, text, cl) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cl) n.className = cl;
    return n;
  };
  const link = (label, url, cl = 'card-link') => {
    const a = el('a', label, cl);
    a.href = url;
    return a;
  };
  const card = (title, detail, href, label, badge, uni, facultyName) => {
    const c = el('article', undefined, 'course-card');
    window.UniBuddyUniversityTheme?.apply(c, uni, facultyName);
    c.append(el('span', badge || 'Unverified', 'record-state'), el('h2', title), el('p', detail));
        if (href) c.append(link(label + ' ›', href));
    return c;
  };
  const U = 'academic';
  const facultyName = f => typeof f.faculty === 'string' ? f.faculty : (f.faculty?.name || 'Faculty name unavailable');
  const facultyKey = (f, i) => typeof f.faculty === 'object' ? (f.faculty.id || f.faculty.code || 'f' + i) : 'f' + i;
  const uniId = item => item.isolation?.university_id || item.database_section || '';
  // Official unit naming differs by university: Faculty, School,
  // College, Institute or Department. Label each unit as named.
  const unitType = name => /\bcollege\b/i.test(name || '') ? 'College'
    : /\bschool\b/i.test(name || '') ? 'School'
    : /\binstitutes?\b/i.test(name || '') ? 'Institute'
    : /\bdepartment\b/i.test(name || '') ? 'Department' : 'Faculty';
  const unitPlural = names => {
    const types = [...new Set((names || []).map(unitType))];
    const plural = { Faculty: 'faculties', School: 'schools', College: 'colleges', Institute: 'institutes', Department: 'departments' };
    const parts = types.map(type => plural[type]);
    return parts.length < 2 ? parts[0] : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
  };
  const counts = item => {
    let departments = 0, programs = 0, courses = 0;
    (item.faculties || []).forEach(f => {
      programs += (f.programs || []).length;
      (f.programs || []).forEach(p => { courses += (p.courses || []).length; });
      (f.departments || []).forEach(d => {
        departments += 1;
        programs += (d.programs || []).length;
        (d.programs || []).forEach(p => { courses += (p.courses || []).length; });
      });
    });
    return { faculties: (item.faculties || []).length, departments, programs, courses };
  };

  const u = document.getElementById('universityList');
  if (u) {
    const meta = window.UniBuddy_INSTITUTIONS_META || {};
    const searchText = item => {
      const m = meta[uniId(item)] || {};
      const parts = [item.name, m.sector, m.type, m.division, ...(m.accreditations || [])];
      (item.faculties || []).forEach(f => {
        parts.push(f.name);
        (f.programs || []).forEach(pr => { parts.push(pr.name); (pr.courses || []).forEach(c => parts.push(c.code, c.title)); });
        (f.departments || []).forEach(d => { parts.push(d.name); (d.programs || []).forEach(pr => { parts.push(pr.name); (pr.courses || []).forEach(c => parts.push(c.code, c.title)); }); });
      });
      return parts.filter(Boolean).join(' ').toLocaleLowerCase();
    };
    const filterValue = id => document.getElementById(id)?.value || '';
    const renderUniversities = query => {
      u.replaceChildren();
      const sector = filterValue('institutionSector'), type = filterValue('institutionType'),
        division = filterValue('institutionDivision'), accreditation = filterValue('institutionAccreditation'),
        credit = filterValue('institutionCredit');
      const matches = universities
        .map((item, i) => ({ item, i }))
        .filter(({ item }) => {
          const m = meta[uniId(item)] || {};
          return (!sector || m.sector === sector) && (!type || m.type === type) &&
            (!division || m.division === division) &&
            (!accreditation || (m.accreditations || []).includes(accreditation)) &&
            (!credit || m.credit === credit) &&
            searchText(item).includes(query);
        });
      matches.forEach(({ item, i }) => {
        const c = counts(item);
        const hasData = c.faculties > 0;
        const aiubDetail = () => {
          let dept = 0, prog = 0, crs = 0;
          (cat?.faculties || []).forEach(f => {
            dept += (f.departments || []).length;
            (f.programs || []).forEach(pr => {
              prog += 1;
              (pr.semesters || []).forEach(s => { crs += (s.courses || []).length; });
              (pr.electives || []).forEach(c => { crs += Array.isArray(c.courses) ? c.courses.length : (c.title ? 1 : 0); });
              if (pr.id === 'bsc-eee' && !(pr.semesters || []).length && window.UniBuddy_EEE) crs += window.UniBuddy_EEE.courses.length + (window.UniBuddy_EEE.electives || []).length;
            });
          });
          return `${(cat?.faculties || []).length} faculties · ${dept} departments · ${prog} programs · ${crs.toLocaleString()} courses listed from official university pages · independent catalogue, not university-confirmed`;
        };
        const detail = i === 0
          ? aiubDetail()
          : hasData
            ? `${c.faculties} ${unitPlural((item.faculties || []).map(f => f.name))} · ${c.departments} departments · ${c.programs} programs · ${c.courses} courses listed from official university pages · independent catalogue, not university-confirmed`
            : 'Structure only · official catalogue not imported yet';
        const href = i === 0 ? `${U}?via=listed` : `${U}?university=${encodeURIComponent(uniId(item))}&via=listed`;
        const cardEl = card(item.name, detail, href, 'View faculties, degrees and course lists', undefined, uniId(item) || 'aiub');
        cardEl.append(el('span', (hasData || i === 0) ? 'Independent catalogue' : 'Official import pending', 'badge'));
        u.append(cardEl);
      });
      // Founder 2026-12-29 20:31: National University colleges hidden for now.
      // Registry data is kept untouched so this can be reversed by removing
      // the type check below; hidden entries never render, count or search.
      const registry = (window.UniBuddy_INSTITUTIONS_REGISTRY || []).filter(entry =>
        entry.type !== 'national-college' &&
        (!sector || entry.sector === sector) && (!type || entry.type === type) &&
        (!division || entry.division === division) &&
        (!accreditation || (entry.accreditations || []).includes(accreditation)) &&
        (!credit || entry.credit === credit) &&
        [entry.name, entry.domain, entry.sector, entry.type, entry.district, entry.division, entry.nuCode, entry.eiin, ...(entry.accreditations || [])]
          .filter(Boolean).join(' ').toLocaleLowerCase().includes(query));
      // Render cap keeps phones fast; search and filters reach every entry.
      registry.slice(0, 400).forEach(entry => {
        const kind = entry.type === 'medical-college' ? 'Medical college'
          : entry.type === 'national-college' ? 'National University affiliated college' : 'University';
        const detail = entry.type === 'national-college'
          ? `${kind} · ${entry.sector === 'public' ? 'government' : 'non-government'} · ${entry.district}, ${entry.division} division · NU code ${entry.nuCode}${entry.eiin ? ' · EIIN ' + entry.eiin : ''} · listed from the official National University College Map · degrees and course lists pending official import`
          : `${kind} · ${entry.sector}${entry.division ? ' · ' + entry.division + ' division' : ''}${entry.domain ? ' · ' + entry.domain : ''}${(entry.accreditations || []).includes('baete') ? ' · BAETE-accredited programme (programme-level)' : ''}${entry.credit ? ' · ' + entry.credit + ' credit' : ''} · listed from official UGC/DGME lists · faculties, degrees and course lists pending official import`;
        const cardEl = card(entry.name, detail, null, null, 'Listed', undefined);
        cardEl.append(el('span', 'Catalogue import pending', 'badge'));
        u.append(cardEl);
      });
      const shown = matches.length + registry.length;
      const total = universities.length + (window.UniBuddy_INSTITUTIONS_REGISTRY || []).filter(entry => entry.type !== 'national-college').length;
      const count = document.getElementById('universityCount');
      const coverage = division
        ? ` Division is recorded for ${divisionRecorded} of ${total} listed institutions, so institutions without a recorded division do not appear under a division filter.`
        : accreditation
          ? ` Accreditation is recorded for ${accreditationRecorded} of ${total} listed institutions: UGC listing for 178 universities, plus BAETE programme accreditation for 18 institutions with at least one programme current on 31 December 2026 (programme-level only, never institution-wide).`
          : credit
            ? ` Credit system is recorded for ${creditRecorded} of ${total} listed institutions.`
            : '';
      if (count) count.textContent = shown
        ? `Showing ${shown} of ${total} listed institutions (117 private and 61 public universities, 105 medical colleges, plus MIST and IUT)${registry.length > 400 ? '; first 400 cards shown, search or filter to narrow' : ''}. Course lists only here; files open through Academic Catalogue and Faculties for your own institution.${coverage}`
        : 'No listed institution matches this combination. Division, accreditation and credit details show only when recorded from official public sources, never guessed.' + coverage;
      if (!shown) u.append(el('p', 'No listed institution matches this search and filter combination. Try clearing a filter.', 'panel ub-empty-message'));
    };
    // Founder 2026-12-29 21:48 (uni120): every dropdown option shows its
    // exact match count computed from the same data the filters use, and
    // an option with zero recorded matches is disabled instead of leading
    // to a dead empty result. Division is recorded for the 14 catalogue
    // institutions and all 105 medical colleges, accreditation as UGC
    // listing for the
    // 178 UGC-listed universities plus 18 BAETE programme records, credit
    // recorded for 1 institution only;
    // options enable automatically when official records are added.
    const visibleRegistry = (window.UniBuddy_INSTITUTIONS_REGISTRY || [])
      .filter(entry => entry.type !== 'national-college');
    const filterRows = [
      ...universities.map(item => meta[uniId(item)] || {}),
      ...visibleRegistry
    ];
    const divisionRecorded = filterRows.filter(r => r.division).length;
    const accreditationRecorded = filterRows.filter(r => (r.accreditations || []).length).length;
    const creditRecorded = filterRows.filter(r => r.credit).length;
    const optionCount = (key, value) => filterRows.filter(r =>
      key === 'accreditations' ? (r.accreditations || []).includes(value) : r[key] === value).length;
    [['institutionSector', 'sector'], ['institutionType', 'type'],
     ['institutionDivision', 'division'], ['institutionAccreditation', 'accreditations'],
     ['institutionCredit', 'credit']].forEach(([id, key]) => {
      const select = document.getElementById(id);
      if (!select) return;
      [...select.options].forEach(option => {
        // Pin the value first: an option without a value attribute takes
        // its text as value, so annotating the text would change it.
        if (!option.hasAttribute('value')) option.value = option.textContent.trim();
        if (!option.value) { option.textContent = `${option.textContent.trim()} (${filterRows.length})`; return; }
        const n = optionCount(key, option.value);
        option.textContent = `${option.textContent.trim()} (${n})`;
        option.disabled = n === 0;
      });
    });
    const filterNote = document.getElementById('institutionFilterNote');
    if (filterNote) filterNote.textContent =
      `Option counts are exact matches among the ${filterRows.length} listed institutions. ` +
      `Division is recorded for ${divisionRecorded}, accreditation for ${accreditationRecorded} ` +
      `(UGC listing, plus BAETE programme accreditation at programme level only) and credit system ` +
      `for ${creditRecorded} of the ${filterRows.length} listed institutions, from official public ` +
      'sources. Nothing is guessed.';
    renderUniversities('');
    const rerender = () => renderUniversities(document.getElementById('universitySearch')?.value.trim().toLocaleLowerCase() || '');
    document.querySelector('.ub-search-form')?.addEventListener('submit', event => {
      event.preventDefault(); rerender();
    });
    document.getElementById('institutionReset')?.addEventListener('click', () => {
      const search = document.getElementById('universitySearch');
      if (search) search.value = '';
      ['institutionSector','institutionType','institutionDivision','institutionAccreditation','institutionCredit']
        .forEach(id => { const select = document.getElementById(id); if (select) select.value = ''; });
      rerender();
      document.querySelectorAll('.ub-filter-row select').forEach(select =>
        select.dispatchEvent(new Event('change', { bubbles: true })));
    });
    document.getElementById('universitySearch')?.addEventListener('input', rerender);
    ['institutionSector','institutionType','institutionDivision','institutionAccreditation','institutionCredit']
      .forEach(id => document.getElementById(id)?.addEventListener('change', rerender));
    if (!universities.length) u.append(el('p', 'No university records are included.'));
  }

  const root = document.getElementById('hierarchy');
  if (!root) return;

  let ownId='aiub'; try{ownId=JSON.parse(localStorage.getItem('ub-preview-context')||'{}').universityId||'aiub';}catch{}
  const requestedUni=q.get('university');
  const viaListed = q.get('via') === 'listed';
  const uniParam = requestedUni && universities.some(item => uniId(item) === requestedUni) ? requestedUni
    : (ownId==='aiub' ? null : ownId);
  if (uniParam && uniParam !== 'aiub') {
    const uni = uniParam==='__other' ? null : universities.find(item => uniId(item) === uniParam);
    root.replaceChildren();
    const path = el('nav', undefined, 'hierarchy-path');
    path.setAttribute('aria-label', 'Academic hierarchy');
    path.append(link('Listed Institutions', 'universities', 'back-link'));
    const grid = el('div', undefined, 'course-grid');
    if (!uni) {
      root.append(path, el('p', 'This institution is not listed yet.', 'panel ub-empty-message'));
      return;
    }
    const base = `${U}?university=${encodeURIComponent(uniParam)}${viaListed ? '&via=listed' : ''}`;
    path.append(el('span', ' / '), link(uni.name, base, 'back-link'));
    const fi = q.get('faculty'), di = q.get('department'), pi = q.get('program');
    const faculty = fi !== null ? (uni.faculties || [])[Number(fi)] : null;
    if (faculty) path.append(el('span', ' / '), link(faculty.name, `${base}&faculty=${fi}`, 'back-link'));
    const dept = faculty && di !== null && di !== 'none' ? (faculty.departments || [])[Number(di)] : null;
    if (dept) path.append(el('span', ' / '), link(dept.name, `${base}&faculty=${fi}&department=${di}`, 'back-link'));
    const programList = dept ? (dept.programs || []) : (faculty ? (faculty.programs || []) : []);
    const program = pi !== null ? programList[Number(pi)] : null;
    if (program) path.append(el('span', ' / '), el('span', program.name));
    root.append(path, grid);

    const sourceNote = sourceUrl => {
      if (!sourceUrl) return;
      const p = el('p', 'Listed from the official university website · independent catalogue, not university-confirmed. ', 'panel');
      const a = link('Official source ↗', sourceUrl);
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      p.append(a);
      root.insertBefore(p, grid);
    };

    if (!faculty) {
      sourceNote(uni.official_website);
      (uni.faculties || []).forEach((f, i) => {
        const dc = (f.departments || []).length;
        const pc = (f.programs || []).length +
          (f.departments || []).reduce((n, d) => n + (d.programs || []).length, 0);
        const cc = (f.programs || []).reduce((n, p) => n + (p.courses || []).length, 0) +
          (f.departments || []).reduce((n, d) => n + (d.programs || []).reduce((m, p) => m + (p.courses || []).length, 0), 0);
        grid.append(card(f.name,
          `${dc} departments · ${pc} programs · ${cc} courses listed · independent catalogue, not university-confirmed`,
          `${base}&faculty=${i}`, 'Browse departments', unitType(f.name), uniParam, f.name));
      });
      if (!(uni.faculties || []).length) {
        grid.append(el('p', 'Official catalogue import pending for this university.', 'panel ub-empty-message'));
      }
    } else if (!dept && pi === null) {
      sourceNote(faculty.source_url);
      (faculty.departments || []).forEach((d, i) => {
        grid.append(card(d.name,
          `${(d.programs || []).length} programs · ${(d.programs || []).reduce((n, p) => n + (p.courses || []).length, 0)} courses listed · independent catalogue, not university-confirmed`,
          `${base}&faculty=${fi}&department=${i}`, 'Browse degrees', 'Department', uniParam, faculty.name));
      });
      (faculty.programs || []).forEach((p, i) => {
        grid.append(card(p.name,
          `${p.level || 'Program'} · department mapping pending · ${(p.courses || []).length} courses listed · independent catalogue, not university-confirmed`,
          `${base}&faculty=${fi}&department=none&program=${i}`, 'View degree and courses', 'Degree', uniParam, faculty.name));
      });
      if (!(faculty.departments || []).length && !(faculty.programs || []).length) {
        grid.append(el('p', 'Departments and programs pending official import for this ' + unitType(faculty.name).toLocaleLowerCase() + '.', 'panel ub-empty-message'));
      }
    } else if (!program) {
      sourceNote(dept ? dept.source_url : faculty.source_url);
      programList.forEach((p, i) => {
        const detail = (p.courses || []).length
          ? `${p.level || 'Program'} · ${p.courses.length} courses listed from official pages · independent catalogue, not university-confirmed`
          : `${p.level || 'Program'} · course list pending official curriculum import`;
        grid.append(card(p.name, detail,
          `${base}&faculty=${fi}&department=${di}&program=${i}`, 'View degree and courses', 'Degree', uniParam, faculty.name));
      });
      if (!programList.length) grid.append(el('p', 'Programs pending official import for this department.', 'panel ub-empty-message'));
    } else {
      sourceNote(program.courses_source_url || program.source_url);
      const allCourses = program.courses || [];
      if (allCourses.length) {
        const tools = el('div', undefined, 'panel ub-course-tools');
        const searchLabel = el('label', 'Search courses in this degree');
        const search = document.createElement('input');
        search.type = 'search'; search.placeholder = 'Course code or title'; search.autocomplete = 'off';
        searchLabel.append(search);
        const semLabel = el('label', 'Semester');
        const sem = document.createElement('select');
        const allOpt = document.createElement('option'); allOpt.value = ''; allOpt.textContent = 'All semesters'; sem.append(allOpt);
        [...new Set(allCourses.map(c => String(c.semester ?? '').trim()).filter(Boolean))]
          .sort((a, b) => (Number(a) || 999) - (Number(b) || 999) || a.localeCompare(b))
          .forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = /^\d+$/.test(v) ? 'Semester ' + v : v; sem.append(o); });
        semLabel.append(sem);
        const sortLabel = el('label', 'Sort courses');
        const sort = document.createElement('select');
        [['semester','Semester order'],['code','Course code A-Z'],['title','Course title A-Z'],['credits-desc','Credits high to low'],['credits-asc','Credits low to high']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sort.append(o);});
        sortLabel.append(sort);
        const creditLabel = el('label', 'Credits');
        const credit = document.createElement('select');
        const anyC=document.createElement('option');anyC.value='';anyC.textContent='All credits';credit.append(anyC);
        [...new Set(allCourses.map(c=>String(c.credits??'').trim()).filter(Boolean))].sort((a,b)=>(Number(a)||999)-(Number(b)||999)).forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v+' credits';credit.append(o);});
        creditLabel.append(credit);
        const count = el('p', '', 'result-count'); count.setAttribute('aria-live', 'polite');
        tools.append(searchLabel, semLabel, sortLabel, creditLabel, count);
        root.insertBefore(tools, grid);
        const renderCourses = () => {
          const text = search.value.trim().toLocaleLowerCase();
          const matches = allCourses.filter(course =>
            (!sem.value || String(course.semester ?? '').trim() === sem.value) &&
            (!credit.value || String(course.credits ?? '').trim() === credit.value) &&
            [course.code, course.title, String(course.semester || '')].join(' ').toLocaleLowerCase().includes(text));
          const semRank=c=>{const n=Number(String(c.semester??'').trim());return Number.isFinite(n)&&String(c.semester??'').trim()?n:999;};
          matches.sort((a,b)=> sort.value==='code' ? String(a.code||'').localeCompare(String(b.code||''))||String(a.title||'').localeCompare(String(b.title||''))
            : sort.value==='title' ? String(a.title||'').localeCompare(String(b.title||''))
            : sort.value==='credits-desc' ? (Number(b.credits)||0)-(Number(a.credits)||0)
            : sort.value==='credits-asc' ? (Number(a.credits)||999)-(Number(b.credits)||999)
            : semRank(a)-semRank(b)||String(a.code||'').localeCompare(String(b.code||'')));
          grid.replaceChildren();
          matches.forEach(course => {
            const bits = [course.code || 'Code pending'];
            if (course.semester) bits.push(/^\d+$/.test(String(course.semester).trim()) ? 'Semester ' + course.semester : String(course.semester));
            if (course.credits) bits.push(course.credits + ' credits');
            if (!viaListed) bits.push('Mid and Final folders, each with Handwritten · Slides · Books · Links · Other · Classes');
            const c = card(course.title || course.code || 'Course', bits.join(' · '), null, null, 'Course', uniParam, faculty.name);
            const courseSource = course.source_url || program.courses_source_url || program.source_url;
            if (courseSource) {
              const src = link('Official source ↗', courseSource);
              src.target = '_blank'; src.rel = 'noopener noreferrer'; c.append(src);
            }
            grid.append(c);
          });
          if (!matches.length) grid.append(el('p', 'No courses match this search in this degree.', 'panel ub-empty-message'));
          count.textContent = matches.length + ' of ' + allCourses.length + ' courses listed from official pages · independent catalogue, not university-confirmed';
        };
        search.addEventListener('input', renderCourses);
        sem.addEventListener('change', renderCourses); sort.addEventListener('change', renderCourses); credit.addEventListener('change', renderCourses);
        renderCourses();
      } else {
        grid.append(el('p',
          'Course list pending official curriculum import. No courses are shown until they are listed from the official university website. UniBuddy catalogue is independent and not university-confirmed.',
          'panel ub-empty-message'));
      }
    }
    return;
  }

  if (!cat) return;
  root.replaceChildren();
  const faculty = q.get('faculty'), dept = q.get('department');
  const path = el('nav', undefined, 'hierarchy-path');
  path.setAttribute('aria-label', 'Academic hierarchy');
  path.append(link('Listed Institutions', 'universities', 'back-link'), el('span', ' / '), link('AIUB', U, 'back-link'));
  const f = cat.faculties.find((x, i) => facultyKey(x, i) === faculty);
  if (f) path.append(el('span', ' / '), link(facultyName(f), U + '?faculty=' + encodeURIComponent(faculty), 'back-link'));
  if (dept) path.append(el('span', ' / '), el('span', dept));
  root.append(path);
  const steps=el('ol',undefined,'ub-path-steps');steps.setAttribute('aria-label','Catalogue path');
  ['University','Faculty / School / College','Department','Degree','Course'].forEach((t,i)=>{const li=el('li',t);if(i===(dept?2:faculty?1:0))li.setAttribute('aria-current','step');steps.append(li);});
  root.append(steps);
  const grid = el('div', undefined, 'course-grid');
  root.append(grid);
  if (!faculty) {
    cat.faculties.forEach((x, i) => grid.append(card(facultyName(x),
      'Departments and degrees in sample',
      U + '?faculty=' + encodeURIComponent(facultyKey(x, i)), 'Browse departments', 'Faculty', 'aiub', facultyName(x))));
  } else if (!f) {
    grid.append(el('p', 'Faculty not found.'));
  } else if (!dept) {
    const names = new Set();
    (f.departments || []).forEach(d => {
      const name = typeof d === 'string' ? d : d.name;
      if (name) names.add(name);
    });
    (f.programs || []).forEach(d => names.add(d.department || 'Department not specified'));
    for (const name of names) {
      grid.append(card(name, 'Sample department grouping',
        U + '?faculty=' + encodeURIComponent(faculty) + '&department=' + encodeURIComponent(name),
        'Browse degrees', 'Department', 'aiub', facultyName(f)));
    }
    if (!names.size) grid.append(el('p', 'No departments are included.'));
  } else {
    const matches = (f.programs || []).filter(p => (p.department || 'Department not specified') === dept);
    matches.forEach(p => grid.append(card(p.name,
      'Sample degree · source details require confirmation',
      'program?id=' + encodeURIComponent(p.id), 'View degree and courses', 'Degree', 'aiub', facultyName(f))));
    if (!matches.length) {
      grid.append(el('p', 'No exact department match in sample. Showing faculty programs instead.'));
      (f.programs || []).forEach(p => grid.append(card(p.name,
        'Sample degree · source details require confirmation',
        'program?id=' + encodeURIComponent(p.id), 'View degree and courses', 'Degree', 'aiub', facultyName(f))));
    }
  }
})();
