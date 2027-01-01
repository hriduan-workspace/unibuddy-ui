'use strict';
/* Canonical preview user-context model (founder order 2026-12-28).
   One model drives every relevant page: university, faculty, department,
   degree program, role, scope. Preview selection only: accounts are not
   connected, no real personal data, nothing is sent. Catalogue data is
   the single source; unknown data stays independent catalogue, not university-confirmed. */
(() => {
  const KEY = 'ub-preview-context';
  const unis = window.UniBuddy_UNIVERSITIES || [];
  const cat = window.UniBuddy_CATALOGUE;
  const uniId = u => u.isolation?.university_id || u.database_section || '';
  const fname = f => typeof f.faculty === 'string' ? f.faculty : (f.faculty?.name || f.name || 'Faculty');
  // Normalise every university into faculties -> departments -> programs
  const model = unis.map(u => {
    const id = uniId(u);
    let faculties = [];
    if (id === 'aiub' && cat) {
      faculties = cat.faculties.map(f => ({
        name: fname(f),
        departments: (f.departments || []).map(d => ({ name: d.name || d, programs: [] })),
        programs: (f.programs || []).map(p => p.name)
      }));
      if (!faculties.some(f => f.departments.length)) faculties.forEach(f => { f.departments = [{ name: 'Department mapping pending', programs: [] }]; });
    } else {
      faculties = (u.faculties || []).map(f => ({
        name: f.name,
        departments: (f.departments || []).map(d => ({ name: d.name, programs: (d.programs || []).map(p => p.name) })),
        programs: (f.programs || []).map(p => p.name)
      }));
    }
    return { id, name: u.name, faculties };
  }).filter(u => u.id);
  if (!model.length) return;
  const defaults = { universityId: model[0].id, faculty: '', department: '', degree: '', role: 'student', scope: 'university', plan: 'free' };
  let ctx = { ...defaults };
  try { ctx = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* preview only */ }
  const uni = () => model.find(u => u.id === ctx.universityId) || model[0];
  const fac = () => uni().faculties.find(f => f.name === ctx.faculty) || uni().faculties[0];
  const dept = () => fac()?.departments.find(d => d.name === ctx.department) || fac()?.departments[0];
  const degrees = () => {
    const d = dept();
    const list = [...(d?.programs || []), ...(fac()?.programs || [])];
    return [...new Set(list)];
  };
  const roleLabel = { student: 'Student', teacher: 'Teacher / faculty', alumni: 'Alumni', admin: 'Admin', basic: 'Basic user' };
  const roleSections = {
    student: 'Your courses, Mid and Final library, uploads, community and Buddy, organised for your degree.',
    teacher: 'My Courses, faculty upload lane and class sections for the courses you teach.',
    alumni: 'Alumni warmth, mentoring and career sections, connected with your university community inside UniBuddy.',
    admin: 'Admin structure only. No real admin access; MFA and audit required at launch.',
    basic: 'Basic user structure: browse and search sections without a university role yet.'
  };
  // University skin: UniBuddy palette tokens only until official colours are
  // authority-verified. Never invent official university colours.
  const skinPalette = ['#5953c8', '#0e9f8a', '#e85d75', '#e9a13b', '#3e7cb1', '#7c5cbf', '#2a9d8f'];
  const skinFor = u => skinPalette[Math.abs([...u.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % skinPalette.length];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ctx)); } catch { /* preview only */ } }
  function render() {
    const u = uni(), f = fac(), d = dept();
    if (f) ctx.faculty = f.name;
    if (d) ctx.department = d.name;
    const degs = degrees();
    if (!degs.includes(ctx.degree)) ctx.degree = degs[0] || 'Degree list pending official import';
    const values = {
      university: u.name, faculty: ctx.faculty || 'Faculty pending',
      department: ctx.department || 'Department pending', degree: ctx.degree,
      role: roleLabel[ctx.role] || 'Student',
      scope: ctx.scope === 'university' ? 'My university' : ctx.scope,
      roleSection: roleSections[ctx.role] || roleSections.student,
      isolation: `Files, library and Buddy citations stay inside ${u.name} only. Community scope follows your profile and content type.`
    };
    document.querySelectorAll('[data-ub-context]').forEach(el => {
      const v = values[el.dataset.ubContext];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-role-section]').forEach(el => {
      el.hidden = el.dataset.roleSection !== ctx.role;
    });
    document.documentElement.dataset.ubUniversity = u.id;
    document.documentElement.dataset.ubRole = ctx.role;
    document.documentElement.dataset.ubPlan = ctx.plan;
    document.documentElement.style.setProperty('--ub-skin-accent', skinFor(u));
    document.querySelectorAll('[data-plan-section]').forEach(el => { el.hidden = el.dataset.planSection !== ctx.plan; });
    save();
    document.dispatchEvent(new CustomEvent('ub-context-change', { detail: { ...ctx, universityName: u.name } }));
  }
  function options(select, items, value) {
    select.replaceChildren();
    items.forEach(item => {
      const o = document.createElement('option');
      o.value = item.value; o.textContent = item.label; o.selected = item.value === value;
      select.append(o);
    });
  }
  function buildPanel() {
    // Founder 2026-12-28 07:55: no preview section on any page.
    // Context still transforms pages from the stored selection.
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildPanel);
  else buildPanel();
  window.UniBuddyContext = { get: () => ({ ...ctx }), render };
})();
