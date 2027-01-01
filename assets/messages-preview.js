'use strict';
/* Messaging preview interactions: local sample only, nothing is sent. */
(() => {
  const app = document.getElementById('ubMsgApp');
  if (!app) return;
  const threads = [...app.querySelectorAll('.ub-msg-thread')];
  const title = document.getElementById('ubMsgTitle');
  const sub = document.getElementById('ubMsgSub');
  threads.forEach(btn => btn.addEventListener('click', () => {
    threads.forEach(b => b.removeAttribute('aria-current'));
    btn.setAttribute('aria-current', 'true');
    if (title) title.textContent = btn.dataset.name || 'Conversation';
    if (sub) sub.textContent = btn.dataset.sub || '';
    app.classList.add('show-thread');
  }));
  document.getElementById('ubMsgBack')?.addEventListener('click', () => app.classList.remove('show-thread'));
  const search = document.getElementById('ubMsgSearch');
  search?.addEventListener('input', () => {
    const q = search.value.trim().toLocaleLowerCase();
    threads.forEach(b => { b.hidden = q !== '' && !(b.dataset.name || '').toLocaleLowerCase().includes(q); });
  });
})();
