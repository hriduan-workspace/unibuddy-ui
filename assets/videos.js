(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const VIDEOS = [
    { id:'v1', format:'Spark', title:'Course concept in 60 seconds', topic:'Core idea, one example, one check', duration:60, tag:'#CourseHelp' },
    { id:'v2', format:'Wave', title:'Mid revision masterclass', topic:'Chapters, formula clinic and mock review', duration:1140, tag:'#ExamReady' },
    { id:'v3', format:'Spark', title:'Lab safety in one minute', topic:'Power check, calibration, measurement', duration:55, tag:'#LabSkills' },
    { id:'v4', format:'Wave', title:'Research reading with citations', topic:'Abstract, figures, claims and references', duration:1320, tag:'#UniScholar' },
    { id:'v5', format:'Spark', title:'Formula sheet clinic', topic:'Group by chapter, test with past questions', duration:75, tag:'#ExamReady' },
    { id:'v6', format:'Wave', title:'Alumni mentor talk', topic:'Portfolio, evidence and career next steps', duration:960, tag:'#Career' },
    { id:'v7', format:'Spark', title:'Study Circle focus reset', topic:'Two blocks, one break, one recap', duration:50, tag:'#StudyCircle' },
    { id:'v8', format:'Wave', title:'Degree elective roadmap', topic:'Branch fit, prerequisites and workload', duration:1080, tag:'#DegreePlan' },
    { id:'v9', format:'Spark', title:'Club project demo', topic:'Small build, clear roles, honest limits', duration:80, tag:'#CampusLife' }
  ];
  const KEY = 'ub-saved-videos';
  const loadSaved = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return new Set(); } };
  const saved = loadSaved();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch (e) {} };
  let tab = 'All', query = '', current = VIDEOS[0], playing = false, elapsed = 0, timer = 0, captions = true;
  let toastEl = null, toastTimer = 0;
  function toast(message) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'ubv-toast'; toastEl.setAttribute('role','status'); document.body.append(toastEl); }
    toastEl.textContent = message; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3400);
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function syncPlayer() {
    $('ubvNowFormat').textContent = current.format + ' · Sample preview';
    $('ubvNowTitle').textContent = current.title;
    $('ubvNowTopic').textContent = current.topic + ' · ' + current.tag;
    $('ubvCaption').hidden = !captions;
    $('ubvCaption').textContent = captions ? 'Captions: ' + current.topic + '.' : '';
    $('ubvPlay').textContent = playing ? '❚❚' : '▶';
    $('ubvPlay').setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' sample preview of ' + current.title);
    const seek = $('ubvSeek');
    seek.max = current.duration; seek.value = Math.min(elapsed, current.duration);
    $('ubvTime').textContent = fmt(elapsed) + ' / ' + fmt(current.duration);
    const saveBtn = $('ubvSaveCurrent');
    const on = saved.has(current.id);
    saveBtn.textContent = on ? 'In Watchlist' : 'Add to Watchlist';
    saveBtn.setAttribute('aria-pressed', String(on));
    $('ubvSavedCount').textContent = saved.size;
    document.querySelectorAll('.ubv-tab[data-tab="Watchlist"]').forEach(b => b.textContent = 'Watchlist (' + saved.size + ')');
  }
  function stopTimer() { clearInterval(timer); timer = 0; }
  function play() {
    playing = true; stopTimer();
    timer = setInterval(() => {
      elapsed += 1;
      if (elapsed >= current.duration) {
        elapsed = current.duration; playing = false; stopTimer();
        const queue = VIDEOS.filter(v => saved.has(v.id) && v.id !== current.id);
        if (queue.length && $('ubvAutoNext').checked) { watch(queue[0], true); toast('Next in Watchlist: ' + queue[0].title); return; }
        toast('Sample preview finished. Real playback opens after verified accounts and moderation connect.');
      }
      syncPlayer();
    }, 1000);
    syncPlayer();
  }
  function pause() { playing = false; stopTimer(); syncPlayer(); }
  function watch(video, autoplay) {
    current = video; elapsed = 0; playing = false; stopTimer(); syncPlayer(); render();
    $('ubvPlayer').scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (autoplay) play();
  }
  function toggleSave(video) {
    if (saved.has(video.id)) saved.delete(video.id); else saved.add(video.id);
    persist(); syncPlayer(); render();
    toast(saved.has(video.id) ? 'Added to Watchlist. Watch it any time in the Watchlist tab here.' : 'Removed from Watchlist.');
  }
  function card(video) {
    const el = document.createElement('article'); el.className = 'ubv-card';
    const thumb = document.createElement('div');
    thumb.className = 'ubv-thumb' + (video.format === 'Wave' ? ' wave' : '');
    const b1 = document.createElement('span'); b1.className = 'ubv-badge'; b1.textContent = video.format + ' · Sample';
    const b2 = document.createElement('span'); b2.className = 'ubv-badge'; b2.textContent = fmt(video.duration);
    thumb.append(b1, b2);
    const h = document.createElement('h3'); h.textContent = video.title;
    const p = document.createElement('p'); p.className = 'ubv-sub'; p.textContent = video.topic + ' · ' + video.tag;
    const actions = document.createElement('div'); actions.className = 'ubv-actions';
    const watchBtn = document.createElement('button');
    watchBtn.type = 'button'; watchBtn.className = 'ubv-btn primary'; watchBtn.textContent = 'Watch here';
    watchBtn.addEventListener('click', () => watch(video, true));
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button'; saveBtn.className = 'ubv-btn';
    const on = saved.has(video.id);
    saveBtn.textContent = on ? 'In Watchlist' : 'Watchlist';
    saveBtn.setAttribute('aria-pressed', String(on));
    saveBtn.addEventListener('click', () => toggleSave(video));
    actions.append(watchBtn, saveBtn);
    el.append(thumb, h, p, actions);
    return el;
  }
  function render() {
    const grid = $('ubvGrid'); if (!grid) return;
    const q = query.trim().toLocaleLowerCase();
    const list = VIDEOS.filter(v =>
      (tab === 'All' || (tab === 'Watchlist' ? saved.has(v.id) : v.format + 's' === tab)) &&
      (!q || [v.title, v.topic, v.tag, v.format].join(' ').toLocaleLowerCase().includes(q)));
    grid.replaceChildren();
    $('ubvCount').textContent = list.length + (list.length === 1 ? ' video' : ' videos') + ' · ' + tab + ' · sample previews, real playback not connected';
    list.forEach(v => grid.append(card(v)));
    if (!list.length) {
      const empty = document.createElement('div'); empty.className = 'ubv-card ubv-empty';
      const h = document.createElement('h3');
      h.textContent = tab === 'Watchlist' ? 'Your Watchlist is empty' : 'No video matches';
      const p = document.createElement('p');
      p.textContent = tab === 'Watchlist' ? 'Tap Watchlist on any Spark or Wave, then watch it right here.' : 'Try another word or tab.';
      empty.append(h, p); grid.append(empty);
    }
    syncPlayer();
  }
  document.querySelectorAll('.ubv-tab').forEach(b => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    document.querySelectorAll('.ubv-tab').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    render();
  }));
  $('ubvSearch').addEventListener('input', e => { query = e.target.value; render(); });
  $('ubvPlay').addEventListener('click', () => playing ? pause() : play());
  $('ubvSeek').addEventListener('input', e => { elapsed = Number(e.target.value); syncPlayer(); });
  $('ubvCaptions').addEventListener('click', e => {
    captions = !captions;
    e.currentTarget.setAttribute('aria-pressed', String(captions));
    syncPlayer();
  });
  $('ubvSaveCurrent').addEventListener('click', () => toggleSave(current));
  $('ubvClearSaved').addEventListener('click', () => {
    saved.clear(); persist(); render(); toast('Watchlist cleared on this device.');
  });
  document.querySelectorAll('[data-chapter]').forEach(b => b.addEventListener('click', () => {
    elapsed = Math.min(Number(b.dataset.chapter), current.duration);
    syncPlayer(); toast('Chapter: ' + b.textContent.trim() + ' · sample preview.');
  }));
  const wanted = new URLSearchParams(location.search).get('saved');
  if (wanted !== null) {
    tab = 'Watchlist';
    document.querySelectorAll('.ubv-tab').forEach(x => x.setAttribute('aria-selected', String(x.dataset.tab === 'Watchlist')));
  }
  render(); syncPlayer();
})();
