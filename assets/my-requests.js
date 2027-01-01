(() => {
  'use strict';
  // My requests (uni123): device-only material request tracker.
  // Requests live in this browser's localStorage only. Nothing is sent,
  // no account is used and no other student can see them. A shared
  // request board stays off until the backend passes isolation proof.
  const STORAGE_KEY = 'ub-my-requests-v1';
  const TERMS = ['Mid', 'Final'];
  const TYPES = ['Handwritten', 'Slides', 'Books', 'Links', 'Other', 'Classes'];
  const STATUSES = ['open', 'done'];

  const clean = (value, max) => String(value == null ? '' : value).trim().replace(/\s+/g, ' ').slice(0, max);

  function validateRequest(input) {
    const data = input || {};
    const course = clean(data.course, 120);
    const topic = clean(data.topic, 160);
    const term = TERMS.includes(data.term) ? data.term : '';
    const type = TYPES.includes(data.type) ? data.type : '';
    if (!course) return { ok: false, error: 'Add the course name or code first.' };
    if (!term) return { ok: false, error: 'Choose Mid or Final.' };
    if (!type) return { ok: false, error: 'Choose the material type.' };
    if (!topic) return { ok: false, error: 'Add the topic you need.' };
    return { ok: true, value: { course, term, type, topic } };
  }

  function makeRequest(input, now, id) {
    const checked = validateRequest(input);
    if (!checked.ok) return checked;
    return {
      ok: true,
      value: Object.assign({}, checked.value, {
        id: id || ('req-' + (now || Date.now()) + '-' + Math.random().toString(36).slice(2, 8)),
        status: 'open',
        createdAt: new Date(now || Date.now()).toISOString()
      })
    };
  }

  function sanitizeList(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter(item => item && typeof item === 'object')
      .map(item => {
        const checked = validateRequest(item);
        if (!checked.ok) return null;
        return Object.assign({}, checked.value, {
          id: clean(item.id, 80) || ('req-' + Math.random().toString(36).slice(2, 10)),
          status: STATUSES.includes(item.status) ? item.status : 'open',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : ''
        });
      })
      .filter(Boolean);
  }

  function filterRequests(list, filter) {
    if (filter === 'open' || filter === 'done') return list.filter(item => item.status === filter);
    return list.slice();
  }

  function toggleStatus(list, id) {
    return list.map(item => item.id === id
      ? Object.assign({}, item, { status: item.status === 'done' ? 'open' : 'done' })
      : item);
  }

  function removeRequest(list, id) {
    return list.filter(item => item.id !== id);
  }

  const api = { STORAGE_KEY, TERMS, TYPES, STATUSES, validateRequest, makeRequest, sanitizeList, filterRequests, toggleStatus, removeRequest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  const form = document.getElementById('ubReqForm');
  if (!form) return;
  const courseInput = document.getElementById('ubReqCourse');
  const termSelect = document.getElementById('ubReqTerm');
  const typeSelect = document.getElementById('ubReqType');
  const topicInput = document.getElementById('ubReqTopic');
  const listEl = document.getElementById('ubReqList');
  const emptyEl = document.getElementById('ubReqEmpty');
  const statusEl = document.getElementById('ubReqStatus');
  const countsEl = document.getElementById('ubReqCounts');
  const tabs = Array.from(document.querySelectorAll('[data-req-filter]'));
  let filter = 'all';

  function load() {
    try { return sanitizeList(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); }
    catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  let requests = load();

  function say(message) { if (statusEl) statusEl.textContent = message; }

  function render() {
    const open = requests.filter(item => item.status === 'open').length;
    const done = requests.length - open;
    if (countsEl) countsEl.textContent = requests.length + ' saved on this device · ' + open + ' open · ' + done + ' done';
    tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.reqFilter === filter)));
    const visible = filterRequests(requests, filter);
    listEl.textContent = '';
    visible.forEach(item => {
      const card = document.createElement('article');
      card.className = 'ubx-card ubx-course';
      const badges = document.createElement('p');
      [item.term, item.type, item.status === 'done' ? 'Done' : 'Open'].forEach((label, index) => {
        const badge = document.createElement('span');
        badge.className = 'ubx-badge' + (index === 1 ? ' teal' : index === 2 ? ' amber' : '');
        badge.textContent = label;
        badges.appendChild(badge);
      });
      const heading = document.createElement('h3');
      heading.textContent = item.course;
      const topic = document.createElement('p');
      topic.textContent = item.topic;
      const meta = document.createElement('p');
      meta.className = 'ubx-meta';
      const when = item.createdAt ? new Date(item.createdAt) : null;
      meta.textContent = 'Saved on this device' + (when && !isNaN(when) ? ' · ' + when.toLocaleDateString() : '');
      const actions = document.createElement('div');
      actions.className = 'ubx-actions';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ubx-btn' + (item.status === 'done' ? '' : ' primary');
      toggle.textContent = item.status === 'done' ? 'Reopen' : 'Mark done';
      toggle.setAttribute('aria-label', (item.status === 'done' ? 'Reopen request for ' : 'Mark done request for ') + item.course);
      toggle.addEventListener('click', () => {
        requests = toggleStatus(requests, item.id);
        save(requests);
        render();
        say(item.status === 'done' ? 'Request reopened on this device.' : 'Request marked done on this device.');
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ubx-btn';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', 'Delete request for ' + item.course);
      remove.addEventListener('click', () => {
        requests = removeRequest(requests, item.id);
        save(requests);
        render();
        say('Request deleted from this device.');
      });
      actions.appendChild(toggle);
      actions.appendChild(remove);
      card.appendChild(badges);
      card.appendChild(heading);
      card.appendChild(topic);
      card.appendChild(meta);
      card.appendChild(actions);
      listEl.appendChild(card);
    });
    if (emptyEl) {
      emptyEl.hidden = visible.length > 0;
      emptyEl.textContent = requests.length === 0
        ? 'No requests saved on this device yet. Add your first course material request above.'
        : 'No ' + filter + ' requests on this device.';
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const made = makeRequest({
      course: courseInput.value,
      term: termSelect.value,
      type: typeSelect.value,
      topic: topicInput.value
    });
    if (!made.ok) { say(made.error); return; }
    requests = [made.value].concat(requests);
    if (!save(requests)) { say('This browser could not save the request. Check private browsing or storage space.'); return; }
    form.reset();
    filter = 'all';
    render();
    say('Request saved on this device only. It was not sent to anyone.');
    courseInput.focus();
  });

  tabs.forEach(tab => tab.addEventListener('click', () => { filter = tab.dataset.reqFilter; render(); }));
  render();
})();
