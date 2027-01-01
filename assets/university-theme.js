(() => {
  'use strict';
  // Best-effort university and faculty border colours, researched
  // 2026-12-28 from official/public sources. Only DIU, BRAC and
  // Uttara have explicit official hex sources. AIUB and DIU faculty
  // colour names come from official convocation guidance. Other
  // faculty accents are discipline-based best effort paired with the
  // university colour. Sources and confidence are recorded in the
  // internal colour register, never claimed official on the site.
  const themes = {
    aiub: { primary: '#034ea1', secondary: '#ffcc00' },
    daffodil_international_university: { primary: '#034ea2', secondary: '#39b54a' },
    uiu: { primary: '#f15a24', secondary: '#111111' },
    nsu: { primary: '#002f6c', secondary: '#1e90ff' },
    brac_university: { primary: '#253494', secondary: '#999999' },
    green_university: { primary: '#005a2b', secondary: '#f58220' },
    iubat: { primary: '#007a3d', secondary: '#7b1e26' },
    iut: { primary: '#00703c', secondary: '#a63a2e' },
    uttara_university: { primary: '#1d45b5', secondary: '#0096d6' },
    asian_university: { primary: '#0b2c5c', secondary: '#0e7a3e' },
    east_west_university: { primary: '#0c2340', secondary: '#8aa8c8' },
    aust: { primary: '#168141', secondary: '#d27528' },
    iub: { primary: '#1d4ed8', secondary: '#f4c430' },
    mist: { primary: '#006a3c', secondary: '#ffcc00' }
  };
  const fallback = { primary: '#5953c8', secondary: '#0e9f8a' };
  // Evidenced faculty colour names (AIUB hood colours, DIU tassels).
  const facultyExplicit = {
    aiub: [
      [/engineering/i, '#f26522'],
      [/science and technology/i, '#1b75bc'],
      [/business/i, '#009444'],
      [/arts and social/i, '#7a1e2b'],
      [/health and life/i, '#7b2d8e']
    ],
    daffodil_international_university: [
      [/science and information/i, '#d71920'],
      [/engineering/i, '#e8a900'],
      [/business/i, '#5da423'],
      [/humanities and social/i, '#009444'],
      [/health and life/i, '#00a9a5'],
      [/agriculture/i, '#6a9a2a'],
      [/graduate/i, '#8a6d1f']
    ]
  };
  // Discipline accents for faculties without a published colour.
  const discipline = [
    [/architecture|design|planning/i, '#c05621'],
    [/law/i, '#8a6d1f'],
    [/nursing/i, '#b23a6d'],
    [/public health/i, '#12805c'],
    [/pharmacy/i, '#0e7a7a'],
    [/life sciences/i, '#2e9e5b'],
    [/health|medical/i, '#0e7a7a'],
    [/environment|agricultur/i, '#4c8a1f'],
    [/data|computational|computer/i, '#4f46c8'],
    [/engineering|technology/i, '#e86a17'],
    [/business|economics|entrepreneurship/i, '#1e8a49'],
    [/arts|humanities|social|liberal/i, '#8a2432'],
    [/education/i, '#1f7ab8'],
    [/tourism|hospitality/i, '#c2185b'],
    [/science|mathematics|physical/i, '#1b6ac9'],
    [/graduate|postgraduate|general education|institutes/i, '#6b7280']
  ];
  function facultyTheme(id, facultyName) {
    const base = themes[id] || fallback;
    if (!facultyName) return base;
    const explicit = (facultyExplicit[id] || []).find(([re]) => re.test(facultyName));
    if (explicit) return { primary: explicit[1], secondary: base.primary };
    const rule = discipline.find(([re]) => re.test(facultyName));
    if (rule) return { primary: rule[1], secondary: base.primary };
    return base;
  }
  function apply(element, id, facultyName) {
    if (!element) return fallback;
    const theme = facultyTheme(id, facultyName);
    element.dataset.university = id || '';
    if (facultyName) element.dataset.faculty = facultyName;
    element.style.setProperty('--uni-primary', theme.primary);
    element.style.setProperty('--uni-secondary', theme.secondary);
    return theme;
  }
  function note() {
    return document.createDocumentFragment();
  }
  window.UniBuddyUniversityTheme = { themes, fallback, apply, note, facultyTheme };
})();
