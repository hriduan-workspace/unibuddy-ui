(() => {
  'use strict';
  const cat = window.UniBuddy_CATALOGUE;
  const universities = window.UniBuddy_UNIVERSITIES || [];
  const $ = id => document.getElementById(id);
  const node = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = String(text); if (cls) e.className = cls; return e; };
  const anchor = (text, href, cls) => { const a = node('a', text, cls); a.href = href; return a; };
  const fname = f => typeof f.faculty === 'string' ? f.faculty : (f.faculty?.name || 'Faculty');
  const uniId = item => item.isolation?.university_id || item.database_section || '';
  const programs = [];
  if (cat) cat.faculties.forEach(f => (f.programs || []).forEach(p => programs.push({ ...p, facultyName: fname(f), university: 'AIUB', universityId: 'aiub' })));
  const eee = programs.find(p => p.id === 'bsc-eee');
  if (eee && !(eee.semesters || []).length && window.UniBuddy_EEE) {
    const grouped = {};
    window.UniBuddy_EEE.courses.forEach(c => (grouped[c.semester] ??= []).push(c));
    eee.semesters = Object.entries(grouped).map(([n, courses]) => ({ number: n, courses }));
    eee.electives = window.UniBuddy_EEE.electives || [];
  }
  const aiubCourses = [];
  programs.forEach(p => {
    (p.semesters || []).forEach((s, si) => (s.courses || []).forEach((c, ci) => aiubCourses.push({ c, p, key: `s${si}-${ci}`, semester: s.number })));
    (p.electives || []).forEach((c, ci) => {
      if (Array.isArray(c.courses)) c.courses.forEach((nested, ni) => aiubCourses.push({ c: nested, p, key: `e${ci}-${ni}`, semester: c.specialization || 'Elective' }));
      else if (c.title) aiubCourses.push({ c, p, key: `e${ci}`, semester: 'Elective' });
    });
  });
  const aiubUrl = x => `course?program=${encodeURIComponent(x.p.id)}&item=${encodeURIComponent(x.key)}`;
  const otherCourses = [];
  universities.forEach(item => {
    const id = uniId(item);
    if (!id || id === 'aiub') return;
    (item.faculties || []).forEach((f, fi) => {
      const addProgram = (p, department, di, pi) => {
        const prog = { name: p.name, facultyName: f.name, department, university: item.name, universityId: id, level: p.level || '' };
        (p.courses || []).forEach(c => otherCourses.push({ c, p: prog, semester: c.semester ?? '', href: `academic?university=${encodeURIComponent(id)}&faculty=${fi}&department=${di}&program=${pi}`, sourceUrl: c.source_url || p.courses_source_url || p.source_url || '' }));
      };
      (f.departments || []).forEach((d, di) => (d.programs || []).forEach((p, pi) => addProgram(p, d.name, di, pi)));
      (f.programs || []).forEach((p, pi) => addProgram(p, 'Department mapping pending', 'none', pi));
    });
  });
  const courses = [...aiubCourses.map(x => ({ ...x, href: aiubUrl(x), sourceUrl: '' })), ...otherCourses];
  const semesterLabel = raw => {
    const s = String(raw ?? '').trim();
    if (/^\d+$/.test(s)) return `Semester ${s}`;
    if (!s) return 'Semester not specified';
    if (/elective/i.test(s)) return s === 'Elective' ? 'Elective' : `Elective · ${s}`;
    return s;
  };
  function courseCard(x) {
    const el = node('article', undefined, 'course-card');
    window.UniBuddyUniversityTheme?.apply(el, x.p.universityId, x.p.facultyName);
    const top = node('div', undefined, 'course-card-top');
    top.append(node('span', x.c.code || 'Code pending', 'badge'), node('span', x.p.university, 'course-university'));
    el.append(top, node('h2', x.c.title || x.c.name || 'Course title pending official import'), node('p', x.p.name), node('p', x.p.facultyName),
      node('p', `${x.p.department || 'Department pending'} · ${semesterLabel(x.semester)}`, 'course-meta'));
    const credits = x.c.credits ?? x.c.credit;
    if (credits !== undefined && credits !== null && credits !== '') el.append(node('p', `${credits} credits · independent catalogue, not university-confirmed`, 'course-meta'));
    el.append(anchor('View course ›', x.href, 'card-link'));
    if (x.sourceUrl) { const src = anchor('Official source ↗', x.sourceUrl, 'card-link course-source'); src.target = '_blank'; src.rel = 'noopener noreferrer'; el.append(src); }
    return el;
  }
  if ($('courseGrid')) {
    let page = 1;
    const size = 12, q = $('courseSearch'), uni = $('universityFilter'), fac = $('facultyFilter'),
      dep = $('departmentFilter'), sem = $('semesterFilter'), sort = $('sortBy');
    const pendingDepartment = '__pending', unspecifiedSemester = '__unspecified';
    const departmentValue = x => x.p.department || pendingDepartment;
    const semesterValue = x => { const raw = String(x.semester ?? '').trim(); if (/^\d+$/.test(raw)) return raw; return raw ? 'Elective' : unspecifiedSemester; };
    const addOption = (select, label, value) => { const option = node('option', label); option.value = value; select.append(option); };
    const inUniversity = x => !uni || !uni.value || x.p.universityId === uni.value;
    const inFaculty = x => !fac.value || x.p.facultyName === fac.value;
    if (uni) {
      const seen = new Map();
      courses.forEach(x => { if (!seen.has(x.p.universityId)) seen.set(x.p.universityId, x.p.university); });
      [...seen.entries()].sort((a, b) => (a[0] === 'aiub' ? -1 : b[0] === 'aiub' ? 1 : a[1].localeCompare(b[1])))
        .forEach(([id, name]) => addOption(uni, name, id));
      const wanted = new URLSearchParams(location.search).get('university');
      if (wanted && seen.has(wanted)) uni.value = wanted;
    }
    function fillFaculties() {
      const selected = fac.value;
      const values = [...new Set(courses.filter(inUniversity).map(x => x.p.facultyName))].sort();
      fac.replaceChildren(); addOption(fac, 'All', '');
      values.forEach(v => addOption(fac, v, v));
      fac.value = values.includes(selected) ? selected : '';
    }
    function fillDepartments() {
      const selected = dep.value;
      const values = [...new Set(courses.filter(x => inUniversity(x) && inFaculty(x)).map(departmentValue))]
        .sort((a, b) => (a === pendingDepartment) - (b === pendingDepartment) || a.localeCompare(b));
      dep.replaceChildren(); addOption(dep, 'All', '');
      values.forEach(v => addOption(dep, v === pendingDepartment ? 'Department pending' : v, v));
      dep.value = values.includes(selected) ? selected : '';
    }
    function fillSemesters() {
      const selected = sem.value;
      const values = [...new Set(courses.filter(x => inUniversity(x) && inFaculty(x)).map(semesterValue))]
        .sort((a, b) => { const rank = v => /^\d+$/.test(v) ? Number(v) : (v === 'Elective' ? 1000 : 1001); return rank(a) - rank(b); });
      sem.replaceChildren(); addOption(sem, 'All', '');
      values.forEach(v => addOption(sem, /^\d+$/.test(v) ? `Semester ${v}` : (v === 'Elective' ? 'Electives' : 'Not specified'), v));
      sem.value = values.includes(selected) ? selected : '';
    }
    fillFaculties(); fillDepartments(); fillSemesters();
    const initial = new URLSearchParams(location.search).get('q');
    if (initial) q.value = initial;
    function render() {
      const text = q.value.trim().toLocaleLowerCase();
      const matches = courses.filter(x => inUniversity(x) && inFaculty(x) &&
        (!dep.value || departmentValue(x) === dep.value) &&
        (!sem.value || semesterValue(x) === sem.value) &&
        [x.c.code, x.c.title, x.p.name, x.p.university, x.p.facultyName, x.p.department || 'Department pending',
          String(x.semester || ''), semesterLabel(x.semester)].join(' ').toLocaleLowerCase().includes(text));
      matches.sort((a, b) => {
        if (sort.value === 'code') {
          const ac = String(a.c.code || '').trim(), bc = String(b.c.code || '').trim();
          const ap = !ac || ac === '0' || /pending/i.test(ac), bp = !bc || bc === '0' || /pending/i.test(bc);
          if (ap !== bp) return ap ? 1 : -1;
          return ac.localeCompare(bc) || String(a.c.title || '').localeCompare(String(b.c.title || ''));
        }
        return String(a.c.title || '').localeCompare(String(b.c.title || ''));
      });
      const max = Math.max(1, Math.ceil(matches.length / size));
      page = Math.min(page, max);
      const grid = $('courseGrid'); grid.replaceChildren();
      matches.slice((page - 1) * size, page * size).forEach(x => grid.append(courseCard(x)));
      if (!matches.length) grid.append(node('p', 'No courses match these filters. Try another university, department or search.', 'panel'));
      $('courseCount').textContent = `${matches.length.toLocaleString()} course records · ${courses.length.toLocaleString()} listed across all universities · official-source listed · independent catalogue, not university-confirmed`;
      $('pageLabel').textContent = `Page ${page} of ${max}`;
      $('prevPage').disabled = page === 1;
      $('nextPage').disabled = page === max;
    }
    q.addEventListener('input', () => { page = 1; render(); });
    if (uni) uni.addEventListener('change', () => { fillFaculties(); fillDepartments(); fillSemesters(); page = 1; render(); });
    fac.addEventListener('change', () => { fillDepartments(); fillSemesters(); page = 1; render(); });
    for (const control of [dep, sem, sort]) control.addEventListener('change', () => { page = 1; render(); });
    $('prevPage').addEventListener('click', () => { page--; render(); $('courseCount').scrollIntoView({ block: 'nearest' }); });
    $('nextPage').addEventListener('click', () => { page++; render(); $('courseCount').scrollIntoView({ block: 'nearest' }); });
    render();
  }
  if ($('facultyList') && cat) {
    const root = $('facultyList'); root.replaceChildren();
    cat.faculties.forEach(f => {
      const el = node('article', undefined, 'course-card');
      window.UniBuddyUniversityTheme?.apply(el, 'aiub', fname(f));
      el.append(node('span', 'FACULTY', 'badge'), node('h2', fname(f)), node('p', `${(f.programs || []).length} programs in the included sample`));
      (f.programs || []).forEach(p => el.append(anchor(p.name + ' ›', 'program?id=' + encodeURIComponent(p.id), 'card-link')));
      root.append(el);
    });
  }
  function missing(root, type) {
    root.replaceChildren(anchor('← Back to catalogue', 'courses', 'back-link'));
    const p = node('div', undefined, 'panel');
    p.append(node('h1', type + ' not found'), node('p', 'This record is not in the included catalogue.'));
    root.append(p);
  }
  if ($('programDetail')) {
    const root = $('programDetail'), id = new URLSearchParams(location.search).get('id'), p = programs.find(x => x.id === id);
    if (!p) missing(root, 'Program');
    else {
      root.replaceChildren(anchor('← Back to faculties', 'faculties', 'back-link'));
      const heading = node('div', undefined, 'detail-heading');
      heading.append(node('span', p.facultyName, 'badge'), node('h1', p.name),
        node('p', `${p.department || 'Department pending'} · ${p.level || 'Level pending'} · Catalogue record · verify before launch`));
      root.append(heading);
      const list = aiubCourses.filter(x => x.p.id === p.id).map(x => ({ ...x, href: aiubUrl(x), sourceUrl: '' }));
      root.append(node('h2', `Course records (${list.length})`));
      if (!list.length) root.append(node('p', 'Course list pending official curriculum import. No courses are shown until they are listed from the official university website. UniBuddy catalogue is independent and not university-confirmed.', 'panel ub-empty-message'));
      else {
        const tools=node('div',undefined,'panel ub-course-tools');
        const mk=(label,options)=>{const l=node('label',label);const sel=document.createElement('select');options.forEach(([v,t])=>{const o=node('option',t);o.value=v;sel.append(o);});l.append(sel);tools.append(l);return sel;};
        const searchL=node('label','Search courses in this degree');const search=document.createElement('input');search.type='search';search.placeholder='Course code or title';searchL.append(search);tools.append(searchL);
        const sems=[...new Set(list.map(x=>String(x.semester)))];
        const sem=mk('Semester',[['','All semesters'],...sems.map(v=>[v,/^\d+$/.test(v)?'Semester '+v:v])]);
        const sort=mk('Sort courses',[['semester','Semester order'],['code','Course code A-Z'],['title','Course title A-Z'],['credits-desc','Credits high to low'],['credits-asc','Credits low to high']]);
        const credits=[...new Set(list.map(x=>String(x.c.credits??'')).filter(Boolean))].sort((a,b)=>(Number(a)||999)-(Number(b)||999));
        const credit=mk('Credits',[['','All credits'],...credits.map(v=>[v,v+' credits'])]);
        const count=node('p','','result-count');count.setAttribute('aria-live','polite');tools.append(count);
        const grid=node('div',undefined,'course-grid');root.append(tools,grid);
        const renderList=()=>{const text=search.value.trim().toLocaleLowerCase();
          const matches=list.filter(x=>(!sem.value||String(x.semester)===sem.value)&&(!credit.value||String(x.c.credits??'')===credit.value)&&[x.c.code,x.c.title,String(x.semester)].join(' ').toLocaleLowerCase().includes(text));
          const rank=x=>{const n=Number(String(x.semester).trim());return Number.isFinite(n)&&String(x.semester).trim()?n:999;};
          matches.sort((a,b)=>sort.value==='code'?String(a.c.code||'').localeCompare(String(b.c.code||'')):sort.value==='title'?String(a.c.title||'').localeCompare(String(b.c.title||'')):sort.value==='credits-desc'?(Number(b.c.credits)||0)-(Number(a.c.credits)||0):sort.value==='credits-asc'?(Number(a.c.credits)||999)-(Number(b.c.credits)||999):rank(a)-rank(b)||String(a.c.code||'').localeCompare(String(b.c.code||'')));
          grid.replaceChildren();matches.forEach(x=>grid.append(courseCard(x)));
          if(!matches.length)grid.append(node('p','No courses match these filters in this degree.','panel ub-empty-message'));
          count.textContent=matches.length+' of '+list.length+' courses in this degree';};
        search.addEventListener('input',renderList);[sem,sort,credit].forEach(c=>c.addEventListener('change',renderList));renderList();
      }
    }
  }
  if ($('courseDetail')) {
    const root = $('courseDetail'), params = new URLSearchParams(location.search),
      x = aiubCourses.find(r => r.p.id === params.get('program') &&
        (params.has('item') ? r.key === params.get('item') : (r.c.code === params.get('code') && (!params.get('title') || r.c.title === params.get('title')))));
    if (!x) missing(root, 'Course');
    else {
      document.title = (x.c.code || x.c.title) + ' · UniBuddy';
      root.replaceChildren(anchor('← Back to catalogue', 'courses', 'back-link'));
      const head = node('div', undefined, 'detail-heading');
      head.append(node('span', x.c.code || 'Code pending', 'badge'), node('h1', x.c.title), node('p', x.p.name + ' · ' + x.p.facultyName));
      root.append(head);
      const detail = node('section', undefined, 'panel');
      detail.append(node('h2', 'Course information'));
      const dl = node('dl', undefined, 'metadata');
      [['Semester', x.semester || 'Not specified'], ['Credits', x.c.credits ?? 'Not specified'], ['Prerequisite', x.c.prerequisite || 'Not specified']]
        .forEach(([k, v]) => { const wrap = node('div'); wrap.append(node('dt', k), node('dd', v)); dl.append(wrap); });
      detail.append(dl); root.append(detail);
      const resources = node('section', undefined, 'panel');
      resources.style.marginTop = '16px';
      resources.append(node('h2', 'Resource library unavailable'),
        node('p', 'This is a catalogue record only. Resource availability and downloads are not connected; no live library data is shown.'),
        anchor('Report an issue ›', 'report', 'back-link'));
      root.append(resources);
    }
  }
})();
