/* UniBuddy connected-model display, 2026-12-28.
   The public page ships with Buddy models only. A connected model is
   shown only when the secure backend returns it after a successful
   connection test, with the exact name and version the provider
   returned. No provider names, keys or secrets live in this file,
   in browser storage or in the page. When the backend is disabled or
   nothing is connected, this script changes nothing. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.UniBuddyModelRegistry = api;
})(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  var BUDDY_MODELS = [
    { id: 'buddy', displayName: 'Buddy', capabilities: ['chat', 'research'] },
    { id: 'devbuddy', displayName: 'DevBuddy', capabilities: ['code'] },
    { id: 'writebuddy', displayName: 'WriteBuddy', capabilities: ['writing'] },
    { id: 'studybuddy', displayName: 'StudyBuddy', capabilities: ['research', 'chat'] },
    { id: 'super-buddy', displayName: 'Super Buddy', capabilities: ['chat', 'code', 'writing', 'research', 'vision', 'tools'], premium: true, connected: false }
  ];
  var SECTIONS = ['chat', 'code', 'writing', 'research', 'vision', 'tools'];

  function publicModels(payload) {
    var list = payload && Array.isArray(payload.models) ? payload.models : [];
    return list.filter(function (m) {
      return m && m.connected === true && m.enabled !== false &&
        typeof m.displayName === 'string' && m.displayName.trim() &&
        typeof m.version === 'string' && m.version.trim();
    }).map(function (m) {
      return {
        id: String(m.id || m.displayName),
        displayName: m.displayName.trim(),
        version: m.version.trim(),
        label: m.displayName.trim() + ' ' + m.version.trim(),
        capabilities: (Array.isArray(m.capabilities) ? m.capabilities : ['chat'])
          .filter(function (c) { return SECTIONS.indexOf(c) >= 0; })
      };
    });
  }

  function placement(models) {
    var out = {};
    SECTIONS.forEach(function (s) { out[s] = []; });
    publicModels({ models: models }).forEach(function (m) {
      (m.capabilities.length ? m.capabilities : ['chat']).forEach(function (c) { out[c].push(m); });
    });
    return out;
  }

  function render(doc, models) {
    var connected = publicModels({ models: models });
    var picker = doc.querySelector('#buddyModelPicker');
    if (picker) {
      Array.prototype.slice.call(picker.querySelectorAll('option[data-connected-model]'))
        .forEach(function (o) { o.remove(); });
      connected.forEach(function (m) {
        var opt = doc.createElement('option');
        opt.value = m.id;
        opt.textContent = m.label;
        opt.setAttribute('data-connected-model', 'true');
        picker.appendChild(opt);
      });
    }
    var placed = placement(connected);
    SECTIONS.forEach(function (section) {
      var host = doc.querySelector('[data-model-section="' + section + '"]');
      if (!host) return;
      host.innerHTML = '';
      placed[section].forEach(function (m) {
        var card = doc.createElement('button');
        card.type = 'button';
        card.className = 'ub-model-card ub-connected-model';
        card.setAttribute('data-connected-model', m.id);
        card.setAttribute('aria-pressed', 'false');
        var name = doc.createElement('strong');
        name.textContent = m.label;
        var note = doc.createElement('small');
        note.textContent = 'Connected model for ' + section;
        card.appendChild(name);
        card.appendChild(note);
        host.appendChild(card);
      });
      var wrap = host.closest ? host.closest('[data-model-section-wrap]') : null;
      if (wrap) wrap.hidden = placed[section].length === 0;
    });
    return connected;
  }

  function load(doc, fetchJson) {
    var get = fetchJson || function (url) {
      return fetch(url, { headers: { Accept: 'application/json' }, credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    };
    return get('/api/models/public').then(function (payload) {
      return render(doc, payload && payload.models);
    }).catch(function () {
      return render(doc, []);
    });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () { load(document); });
  }

  return { BUDDY_MODELS: BUDDY_MODELS, SECTIONS: SECTIONS,
    publicModels: publicModels, placement: placement, render: render, load: load };
});
