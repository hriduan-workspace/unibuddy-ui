/* Founder 2026-12-28 21:49 uni52: Creator studio interactions.
   Local device only. Sample analytics. No real money.
   Accounts, uploads and payments are not connected. */
(function () {
  'use strict';
  var root = document.getElementById('ubCreatorStudio');
  if (!root) return;
  function $(s, el) { return (el || root).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); }
  var toastEl = $('.ubcs-toast', document.body) || document.createElement('div');
  toastEl.className = 'ubcs-toast';
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* uni59: sticky tab bar tracks the live header bottom edge.
     Mobile chrome hides on down-scroll and returns on up-scroll;
     the bar follows that edge exactly, so it never overlaps the
     header and never disappears below it. Sticky positioning
     returns it to its own place when scrolling back up. */
  var tabsBar = $('.ubcs-tabs');
  var siteHeader = document.querySelector('.site-header');
  var tabsWrap = null;
  if (tabsBar) {
    tabsWrap = document.createElement('div');
    tabsWrap.className = 'ubcs-tabs-wrap';
    tabsBar.parentNode.insertBefore(tabsWrap, tabsBar);
    tabsWrap.appendChild(tabsBar);
  }
  var lastStickyTop = -1;
  var tabsFixed = false;
  function syncStickyTop() {
    if (tabsBar && siteHeader && tabsWrap) {
      var bottom = siteHeader.getBoundingClientRect().bottom;
      var top = Math.max(8, Math.round(bottom + 8));
      if (top !== lastStickyTop) {
        lastStickyTop = top;
        tabsBar.style.setProperty('--ubcs-sticky-top', top + 'px');
        if (tabsFixed) tabsBar.style.top = top + 'px';
      }
      var wrapRect = tabsWrap.getBoundingClientRect();
      var shouldFix = wrapRect.top <= top;
      if (shouldFix && !tabsFixed) {
        tabsFixed = true;
        tabsWrap.style.height = tabsBar.offsetHeight + 'px';
        tabsBar.classList.add('is-fixed');
        document.body.appendChild(tabsBar);
      } else if (!shouldFix && tabsFixed) {
        tabsFixed = false;
        tabsBar.classList.remove('is-fixed');
        tabsWrap.appendChild(tabsBar);
        tabsBar.style.left = '';
        tabsBar.style.width = '';
        tabsBar.style.top = '';
        tabsWrap.style.height = '';
      }
      if (tabsFixed) {
        var r = tabsWrap.getBoundingClientRect();
        tabsBar.style.left = Math.round(r.left) + 'px';
        tabsBar.style.width = Math.round(r.width) + 'px';
        tabsBar.style.top = top + 'px';
      }
    }
    window.requestAnimationFrame(syncStickyTop);
  }
  if (tabsBar && siteHeader) window.requestAnimationFrame(syncStickyTop);

  /* Tabs */
  var tabs = $$('.ubcs-tab');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('active', on);
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab, false); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next, true);
    });
  });
  $$('[data-ubcs-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tab = tabs.filter(function (t) { return t.id === 'ubcs-tab-' + btn.getAttribute('data-ubcs-goto'); })[0];
      if (tab) { selectTab(tab, false); tab.scrollIntoView({ block: 'nearest' }); }
    });
  });

  /* Sample analytics chart with range switch */
  var series = {
    '7': [42, 55, 48, 70, 64, 88, 96],
    '28': [30, 38, 35, 46, 52, 49, 61, 58, 70, 66, 78, 84, 80, 96],
    '90': [18, 24, 22, 31, 29, 38, 44, 41, 52, 57, 54, 66, 72, 80, 96]
  };
  var chart = $('#ubcsChart');
  function drawChart(key) {
    if (!chart) return;
    var data = series[key] || series['28'];
    var w = 640, h = 220, pad = 26;
    var max = Math.max.apply(null, data) * 1.15;
    var step = (w - pad * 2) / (data.length - 1);
    var pts = data.map(function (v, i) {
      return [pad + i * step, h - pad - (v / max) * (h - pad * 2)];
    });
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (h - pad) + ' L' + pad + ' ' + (h - pad) + ' Z';
    var grid = [0.25, 0.5, 0.75, 1].map(function (f) {
      var y = pad + f * (h - pad * 2);
      return '<line x1="' + pad + '" y1="' + y + '" x2="' + (w - pad) + '" y2="' + y + '" stroke="currentColor" stroke-opacity=".12"/>';
    }).join('');
    chart.innerHTML =
      '<defs><linearGradient id="ubcsGrad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#0d9488"/></linearGradient></defs>' +
      grid +
      '<path d="' + area + '" fill="url(#ubcsGrad)" fill-opacity=".16"/>' +
      '<path d="' + line + '" fill="none" stroke="url(#ubcsGrad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
      pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="#fff" stroke="#0d9488" stroke-width="3"/>'; }).join('');
    var total = data.reduce(function (a, b) { return a + b; }, 0);
    var label = $('#ubcsChartTotal');
    if (label) label.textContent = 'Sample reach index ' + total + ' across the selected range.';
  }
  $$('[data-ubcs-range]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('[data-ubcs-range]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      drawChart(btn.getAttribute('data-ubcs-range'));
    });
  });
  drawChart('28');

  /* Content search plus status filter */
  var search = $('#ubcsContentSearch');
  var activeFilter = 'all';
  function filterContent() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var shown = 0;
    $$('#ubcsContentBody tr').forEach(function (row) {
      var okText = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
      var okStatus = activeFilter === 'all' || row.getAttribute('data-status') === activeFilter;
      row.hidden = !(okText && okStatus);
      if (!row.hidden) shown++;
    });
    var empty = $('#ubcsContentEmpty');
    if (empty) empty.hidden = shown !== 0;
  }
  if (search) search.addEventListener('input', filterContent);
  $$('[data-ubcs-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeFilter = btn.getAttribute('data-ubcs-filter');
      $$('[data-ubcs-filter]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      filterContent();
    });
  });

  /* Planner ideas saved on this device only */
  var KEY = 'ubcs-ideas-v1';
  var ideas = [];
  try { ideas = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { ideas = []; }
  if (!Array.isArray(ideas)) ideas = [];
  var ideaList = $('#ubcsIdeaList');
  function saveIdeas() { try { localStorage.setItem(KEY, JSON.stringify(ideas)); } catch (e) {} }
  function renderIdeas() {
    if (!ideaList) return;
    ideaList.innerHTML = '';
    if (!ideas.length) {
      ideaList.innerHTML = '<p class="ubcs-empty">No saved ideas yet. Add your first lesson idea above. Ideas stay on this device.</p>';
      return;
    }
    ideas.forEach(function (idea, i) {
      var row = document.createElement('div');
      row.className = 'ubcs-idea';
      var grow = document.createElement('div');
      grow.className = 'grow';
      var title = document.createElement('strong');
      title.textContent = idea.title;
      var meta = document.createElement('div');
      meta.innerHTML = '<span class="ubcs-pill draft"></span> <span class="ubcs-pill"></span>';
      meta.children[0].textContent = idea.type;
      meta.children[1].textContent = idea.when || 'No date set';
      grow.appendChild(title);
      grow.appendChild(meta);
      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Remove';
      del.setAttribute('aria-label', 'Remove idea ' + idea.title);
      del.addEventListener('click', function () {
        ideas.splice(i, 1);
        saveIdeas();
        renderIdeas();
        toast('Idea removed from this device.');
      });
      row.appendChild(grow);
      row.appendChild(del);
      ideaList.appendChild(row);
    });
  }
  var ideaForm = $('#ubcsIdeaForm');
  if (ideaForm) {
    ideaForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#ubcsIdeaTitle').value.trim();
      if (!title) { toast('Write a short title first.'); return; }
      ideas.unshift({
        title: title,
        type: $('#ubcsIdeaType').value,
        when: $('#ubcsIdeaWhen').value
      });
      saveIdeas();
      renderIdeas();
      ideaForm.reset();
      toast('Idea saved on this device. Nothing was uploaded.');
    });
  }
  renderIdeas();

  /* Publish checklist progress */
  var checks = $$('.ubcs-check input[type="checkbox"]');
  function updateChecklist() {
    var done = checks.filter(function (c) { return c.checked; }).length;
    var bar = $('#ubcsCheckFill');
    var text = $('#ubcsCheckText');
    if (bar) bar.style.width = checks.length ? Math.round(done / checks.length * 100) + '%' : '0%';
    if (text) text.textContent = done + ' of ' + checks.length + ' ready';
  }
  checks.forEach(function (c) { c.addEventListener('change', updateChecklist); });
  updateChecklist();

  /* Earnings estimator. Estimate only. No real money. */
  var views = $('#ubcsViews');
  var rate = $('#ubcsRate');
  function updateEstimate() {
    if (!views || !rate) return;
    var v = Number(views.value), r = Number(rate.value);
    var out = $('#ubcsEstimate');
    var viewsOut = $('#ubcsViewsOut');
    var rateOut = $('#ubcsRateOut');
    if (viewsOut) viewsOut.textContent = v.toLocaleString('en-US') + ' monthly views';
    if (rateOut) rateOut.textContent = 'BDT ' + r + ' per 1,000 views';
    if (out) out.textContent = 'BDT ' + Math.round(v / 1000 * r).toLocaleString('en-US');
  }
  if (views) views.addEventListener('input', updateEstimate);
  if (rate) rate.addEventListener('input', updateEstimate);
  updateEstimate();

  /* Honest not-connected actions */
  $$('[data-ubcs-soon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast(btn.getAttribute('data-ubcs-soon') + ' is not connected yet. Nothing was sent.');
    });
  });
  $$('.ubcs-switch input').forEach(function (input) {
    input.addEventListener('change', function () {
      toast('Preference noted on this page only. Accounts are not connected yet.');
    });
  });

  /* Weekly teaching goal, saved on this device only */
  var goalDone = 2, goalTotal = 4;
  try {
    var savedGoal = parseInt(localStorage.getItem('ubcsGoalDone') || '2', 10);
    if (!isNaN(savedGoal)) goalDone = Math.max(0, Math.min(goalTotal, savedGoal));
  } catch (e) {}
  function renderGoal() {
    var t = $('#ubcsGoalText'), f = $('#ubcsGoalFill');
    if (t) t.textContent = goalDone + ' of ' + goalTotal + ' lessons published this week' + (goalDone >= goalTotal ? '. Goal reached, well done.' : '');
    if (f) f.style.width = Math.round(goalDone / goalTotal * 100) + '%';
    try { localStorage.setItem('ubcsGoalDone', String(goalDone)); } catch (e) {}
  }
  var gp = $('#ubcsGoalPlus'), gm = $('#ubcsGoalMinus');
  if (gp) gp.addEventListener('click', function () { goalDone = Math.min(goalTotal, goalDone + 1); renderGoal(); toast('Lesson counted on this device. Nothing was uploaded.'); });
  if (gm) gm.addEventListener('click', function () { goalDone = Math.max(0, goalDone - 1); renderGoal(); });
  renderGoal();

  /* Copy helpers: reply templates and planner plan. Device only. */
  function copyText(text, doneMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(doneMsg); } catch (e) { toast('Copy was blocked by the browser.'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(doneMsg); }, fallback);
    } else fallback();
  }
  $$('[data-ubcs-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-ubcs-copy'), 'Reply template copied. Nothing was sent.'); });
  });
  var copyPlan = $('#ubcsCopyPlan');
  if (copyPlan) copyPlan.addEventListener('click', function () {
    var ideas = [];
    try { ideas = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    if (!ideas.length) { toast('Save a lesson idea first, then copy your plan.'); return; }
    var lines = ideas.map(function (idea, i) {
      return (i + 1) + '. ' + idea.title + ' (' + idea.type + (idea.when ? ', ' + idea.when : '') + ')';
    });
    copyText('My UniBuddy creator plan\n' + lines.join('\n'), 'Plan copied. It stays on this device.');
  });

  /* uni56 founder 22:50: Create options hidden until click, click again hides.
     Section sits immediately below the header; each option opens its own page. */
  var createBtn = document.getElementById('ubcsCreateBtn'), createOptions = document.getElementById('ubcsCreateOptions');
  if (createBtn && createOptions) {
    var setCreateOpen = function (open) {
      createOptions.hidden = !open;
      createBtn.setAttribute('aria-expanded', String(open));
      createBtn.textContent = open ? '× Close' : '+ Create';
    };
    var openCreateFromHash = function (focus) {
      if (location.hash !== '#create') return;
      setCreateOpen(true);
      var section = document.getElementById('create');
      if (section) section.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (focus) {
        var heading = section && section.querySelector('h2');
        if (heading) heading.focus({ preventScroll: true });
      }
    };
    createBtn.addEventListener('click', function () { setCreateOpen(createOptions.hidden); });
    window.addEventListener('hashchange', function () { openCreateFromHash(true); });
    document.addEventListener('click', function (ev) {
      var link = ev.target.closest && ev.target.closest('a[href$="#create"]');
      if (link && location.hash === '#create') { ev.preventDefault(); openCreateFromHash(true); }
    });
    openCreateFromHash(false);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !createOptions.hidden) {
        setCreateOpen(false); createBtn.focus();
      }
    });
  }
  function download(name, text) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  var expContent = $('#ubcsExportContent');
  if (expContent) expContent.addEventListener('click', function () {
    var rows = [['Title','Type','Status']];
    $$('#ubcsContentBody tr').forEach(function (tr) {
      var td = tr.querySelectorAll('td');
      if (td.length > 2) rows.push([td[0].textContent.trim().replace(/\s+/g,' '), td[1].textContent.trim(), td[2].textContent.trim()]);
    });
    download('unibuddy-creator-content.csv', rows.map(function (r) {
      return r.map(function (c) { return '"' + c.replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n'));
    toast('Content list exported from this device.');
  });
  var expPlan = $('#ubcsExportPlan');
  if (expPlan) expPlan.addEventListener('click', function () {
    var ideas = [];
    try { ideas = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    if (!ideas.length) { toast('Save a lesson idea first, then export your plan.'); return; }
    download('unibuddy-creator-plan.txt', 'My UniBuddy creator plan\n' + ideas.map(function (idea, i) {
      return (i + 1) + '. ' + idea.title + ' (' + idea.type + (idea.when ? ', ' + idea.when : '') + ')';
    }).join('\n'));
    toast('Plan exported from this device.');
  });
  var a11y = $$('[data-ubcs-a11y]');
  function renderA11y() {
    var done = a11y.filter(function (c) { return c.checked; }).length;
    var t = $('#ubcsA11yText'), f = $('#ubcsA11yFill');
    if (t) t.textContent = done + ' of ' + a11y.length + ' ready';
    if (f) f.style.width = (a11y.length ? done / a11y.length * 100 : 0) + '%';
  }
  a11y.forEach(function (c) { c.addEventListener('change', renderA11y); });
  renderA11y();
  var cal = $('#ubcsCalendar');
  if (cal) {
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var title = $('#ubcsCalTitle');
    if (title) title.textContent = now.toLocaleString('en-GB', { month: 'long', year: 'numeric' });
    var planned = {};
    try { JSON.parse(localStorage.getItem(KEY) || '[]').forEach(function (idea) {
      if (idea.when) { var d = new Date(idea.when + 'T00:00:00');
        if (d.getFullYear() === y && d.getMonth() === m) planned[d.getDate()] = 1; }
    }); } catch (e) {}
    var html = ['Su','Mo','Tu','We','Th','Fr','Sa'].map(function (d) {
      return '<span class="head">' + d + '</span>'; }).join('');
    var first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < first; i++) html += '<span class="blank"></span>';
    for (var d = 1; d <= days; d++) {
      var cls = (d === now.getDate() ? 'today' : '') + (planned[d] ? ' planned' : '');
      html += '<span class="' + cls.trim() + '">' + d + '</span>';
    }
    cal.innerHTML = html;
  }
})();
