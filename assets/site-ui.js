(() => {
  'use strict';
  const arrowPaths = {
    '↗': ['arrow-up-right', 'M7 17 17 7M8 7h9v9'],
    '↖': ['arrow-up-left', 'M17 17 7 7m0 9V7h9'],
    '↘': ['arrow-down-right', 'm7 7 10 10m0-9v9H8'],
    '↙': ['arrow-down-left', 'M17 7 7 17m9 0H7V8'],
    '→': ['arrow-right', 'M5 12h14m-6-6 6 6-6 6'],
    '←': ['arrow-left', 'M19 12H5m6 6-6-6 6-6'],
    '↓': ['chevron-down', 'm6 9 6 6 6-6'],
    '↑': ['chevron-up', 'm6 15 6-6 6 6'],
    '›': ['chevron-right', 'm9 18 6-6-6-6'],
    '»': ['chevron-right', 'm9 18 6-6-6-6'],
    '↵': ['enter', 'M19 15H8a4 4 0 0 1-4-4V8m0 0 4 0m-4 0 0 4']
  };
  const icon = glyph => {
    const [name, d] = arrowPaths[glyph];
    const span = document.createElement('span');
    span.className = `ui-icon ui-icon-${name}`;
    span.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); svg.append(path); span.append(svg);
    return span;
  };
  function replaceArrows(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !/[↗↖↘↙→←↓↑›»↵]/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest('svg,.ui-icon,script,style,textarea,input,select,option')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const textNode of nodes) {
      const value = textNode.nodeValue;
      const fragment = document.createDocumentFragment();
      let from = 0;
      for (let i = 0; i < value.length; i++) {
        if (!arrowPaths[value[i]]) continue;
        if (i > from) fragment.append(document.createTextNode(value.slice(from, i)));
        fragment.append(icon(value[i])); from = i + 1;
      }
      if (from < value.length) fragment.append(document.createTextNode(value.slice(from)));
      textNode.replaceWith(fragment);
    }
  }
  let iconObserver;
  const runIcons = () => {
    replaceArrows(document.body);
    if (!iconObserver) {
      iconObserver = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) replaceArrows(node.parentElement || document.body);
        else if (node.nodeType === Node.ELEMENT_NODE && !node.matches('svg,.ui-icon')) replaceArrows(node);
      })));
      iconObserver.observe(document.body, { childList: true, subtree: true });
    }
  };

  let idCount = 0;
  function enhanceSelect(select) {
    if (select.dataset.ubEnhanced === 'true') return;
    select.dataset.ubEnhanced = 'true';
    const label = select.labels?.[0] || select.closest('label');
    const labelText = label ? label.childNodes[0]?.textContent?.trim() || label.textContent.trim().replace(/\s+/g, ' ') : select.getAttribute('aria-label') || 'Choose an option';
    const originalRequired = select.required;
    select.dataset.ubRequired = originalRequired ? 'true' : 'false';
    select.required = false;
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.classList.add('ub-native-select');

    const wrapper = document.createElement('div'); wrapper.className = 'ub-select';
    const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'ub-select-trigger';
    trigger.setAttribute('role', 'combobox'); trigger.setAttribute('aria-haspopup', 'listbox'); trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', labelText); trigger.setAttribute('aria-required', String(originalRequired));
    const value = document.createElement('span'); value.className = 'ub-select-value';
    const chevron = icon('↓'); chevron.classList.add('ub-select-chevron'); trigger.append(value, chevron);
    const list = document.createElement('div'); list.className = 'ub-select-options'; list.id = `ub-listbox-${++idCount}`; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', labelText); list.hidden = true;
    trigger.setAttribute('aria-controls', list.id);
    select.before(wrapper); wrapper.append(select, trigger, list);

    const options = () => [...select.options].map((option, index) => ({ option, index }));
    const syncValue = () => {
      const chosen = select.options[select.selectedIndex];
      value.textContent = chosen?.textContent?.trim() || 'Choose an option';
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-placeholder', !select.value);
      trigger.setAttribute('aria-invalid', select.getAttribute('aria-invalid') || 'false');
      list.replaceChildren();
      options().forEach(({ option, index }) => {
        const item = document.createElement('div'); item.className = 'ub-select-option'; item.id = `${list.id}-option-${index}`;
        item.setAttribute('role', 'option'); item.setAttribute('aria-selected', String(index === select.selectedIndex));
        item.setAttribute('aria-disabled', String(option.disabled)); item.tabIndex = option.disabled ? -1 : 0; item.textContent = option.textContent.trim();
        item.addEventListener('pointerdown', event => event.preventDefault());
        item.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); if (option.disabled) return; select.selectedIndex = index; select.dispatchEvent(new Event('input', { bubbles: true })); select.dispatchEvent(new Event('change', { bubbles: true })); syncValue(); close(); trigger.focus({ preventScroll: true }); });
        item.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); item.click(); } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); moveFocus(event.key === 'ArrowDown' ? 1 : -1, index); } else if (event.key === 'Escape') { event.preventDefault(); close(); trigger.focus({ preventScroll: true }); } });
        list.append(item);
      });
    };
    const enabledItems = () => [...list.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
    const close = () => { list.hidden = true; trigger.setAttribute('aria-expanded', 'false'); wrapper.classList.remove('is-open'); list.classList.remove('ub-select-portal'); if (list.parentElement === document.body) wrapper.append(list); };
    const focusItem = item => {
      if (!item) return;
      item.focus({ preventScroll: true });
      const bounds = item.getBoundingClientRect(), container = list.getBoundingClientRect();
      if (bounds.top < container.top) list.scrollTop -= container.top - bounds.top;
      else if (bounds.bottom > container.bottom) list.scrollTop += bounds.bottom - container.bottom;
    };
    const moveFocus = (delta, fromIndex = -1) => {
      const items = enabledItems(); if (!items.length) return;
      const active = Math.max(0, items.findIndex(item => item === document.activeElement));
      const target = fromIndex >= 0 ? Math.max(0, items.indexOf(list.children[fromIndex]) + delta) : (active + delta + items.length) % items.length;
      focusItem(items[Math.min(target, items.length - 1)]);
    };
    const place = () => {
      // Founder 2026-12-29 01:21 uni73: dropdown options were cut off at
      // panel edges on Courses and other pages because option lists lived
      // inside overflow-hidden cards. The list is portalled to <body> and
      // fixed-positioned, so no ancestor can clip it on any page.
      const rect = trigger.getBoundingClientRect();
      const nav = document.querySelector('.bottom-nav, .mobile-nav');
      const navRect = nav?.getBoundingClientRect();
      const visibleBottom = navRect && navRect.height && navRect.top > 0 && navRect.top < window.innerHeight ? Math.min(window.innerHeight, navRect.top) : window.innerHeight;
      const below = Math.max(0, visibleBottom - rect.bottom - 12);
      const above = Math.max(0, rect.top - 12);
      const showAbove = below < 240 && above > below;
      const maxH = Math.max(120, Math.min(320, showAbove ? above : below));
      // Uni120: the option list CSS min-width is min(300px, 88vw); place
      // with that real width or right-column lists clip off-screen on
      // phone and tablet widths.
      const width = Math.min(window.innerWidth - 24,
        Math.max(rect.width, 220, Math.min(300, window.innerWidth * 0.88)));
      list.style.width = `${width}px`;
      list.style.maxHeight = `${maxH}px`;
      list.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
      list.style.top = showAbove ? '' : `${rect.bottom + 6}px`;
      list.style.bottom = showAbove ? `${window.innerHeight - rect.top + 6}px` : '';
    };
    const open = () => {
      if (trigger.disabled) return;
      syncValue();
      document.body.append(list);
      list.classList.add('ub-select-portal');
      list.hidden = false; trigger.setAttribute('aria-expanded', 'true'); wrapper.classList.add('is-open');
      place();
      const selected = list.querySelector('[aria-selected="true"]:not([aria-disabled="true"])');
      focusItem(selected || enabledItems()[0]);
      requestAnimationFrame(place);
    };
    window.addEventListener('resize', () => { if (!list.hidden) place(); });
    window.addEventListener('scroll', () => { if (!list.hidden) place(); }, { passive: true, capture: true });
    trigger.addEventListener('click', () => list.hidden ? open() : (close(), trigger.focus()));
    trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (list.hidden) open(); else moveFocus(event.key === 'ArrowDown' ? 1 : -1); }
      else if (event.key === 'Escape' && !list.hidden) { event.preventDefault(); close(); }
      else if (event.key === 'Tab' && !list.hidden) close();
    });
    select.addEventListener('change', syncValue);
    select.addEventListener('input', syncValue);
    const selectObserver = new MutationObserver(syncValue);
    selectObserver.observe(select, { attributes: true, childList: true, subtree: true });
    const form = select.form;
    if (form && originalRequired) form.addEventListener('submit', event => {
      if (select.value) { trigger.removeAttribute('aria-invalid'); return; }
      event.preventDefault(); event.stopImmediatePropagation(); trigger.setAttribute('aria-invalid', 'true'); wrapper.classList.add('has-error'); trigger.focus();
      let error = wrapper.querySelector('.ub-select-error');
      if (!error) { error = document.createElement('span'); error.className = 'ub-select-error'; error.id = `${list.id}-error`; error.textContent = 'Choose an option.'; wrapper.append(error); trigger.setAttribute('aria-describedby', error.id); }
    }, true);
    syncValue();
  }


  /* Mobile chrome 2026-12-28: social-pattern icon bars in UniBuddy brand.
     Top: menu, wordmark, create, search, messages. Bottom: Home, Courses,
     Buddy, Creator, Account. Bars hide on downward scroll and return on
     upward scroll, always visible at page top. */
  const UB_SVG = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    courses: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    creator: '<rect x="2.5" y="6" width="15" height="12" rx="4"/><path d="m9 9.5 4.5 2.5L9 14.5z" fill="currentColor" stroke="none"/><path d="M19.5 2.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="currentColor" stroke="none"/>',
    account: '<circle cx="10.5" cy="8" r="3.6"/><path d="M3.8 20.2c.8-3.6 3.4-5.4 6.7-5.4 2 0 3.7.7 4.9 2"/><path class="ub-account-spark" d="m18.7 3.2.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/>',
    create: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    library: '<path d="M4 3v18M9 3v18M14 4l5 17"/><path d="M2 21h20"/>',
    community: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 15.2c2.6.2 4.7 1.9 5.5 4.8"/>',
    messages: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
    scholar: '<path d="m12 3.5 10 4.5-10 4.5L2 8z"/><path d="M6 10.5v4.7c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3v-4.7"/><path d="M22 8v6"/><path d="M18.6 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>'
  };
  const ubSvg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${UB_SVG[name]}</svg>`;

  function buildMobileChrome() {
    const header = document.querySelector('.site-header');
    const actions = header?.querySelector('.header-actions');
    if (!header || !actions || header.dataset.ubMobileChrome === 'true') return;
    header.dataset.ubMobileChrome = 'true';
    document.documentElement.classList.add('ub-mobile-chrome');

    // Menu button sits left of the wordmark, social-app pattern.
    const menuToggle = actions.querySelector('.menu-toggle');
    const brand = header.querySelector('.brand');
    if (menuToggle && brand) brand.before(menuToggle);
    // Founder 2026-12-29 00:39: header Create opens the video-lesson
    // creation page directly, with all its features. Create lives in header section 3 on
    // desktop and mobile, after Search and before Notifications.
    if (!actions.querySelector('.ub-create-btn')) {
      const create = document.createElement('a');
      create.className = 'ub-icon-btn ub-create-btn';
      create.href = 'create-video';
      create.setAttribute('aria-label', 'Create');
      create.title = 'Create';
      create.innerHTML = '<img class="ub-create-btn-icon" src="assets/brand/create-icon.svg?v=20261229-uni77" alt="" width="30" height="30"/>';
      const search = actions.querySelector('.header-search');
      if (search) search.after(create); else actions.prepend(create);
    }
    actions.querySelector('.ub-account-btn')?.classList.add('ub-account-brand');

    // Founder 2026-12-28 22:54: active shortcut glow must be immediate
    // and identical for every section, Creator included. Earn and the
    // six create-* pages all belong to the Creator shortcut.
    const routePath = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
    const routeName = routePath.split('/').pop() || '';
    const activeRoute = routeName === 'earn' || routeName.startsWith('create-') ? 'earn'
      : routeName === 'cite' || routeName === 'integrity' ? 'scholar'
      : routeName === '' || routeName === 'index' || routeName === 'UniBuddy' ? './' : routeName;
    header.querySelectorAll('.ub-icon-nav .ub-icon-tab').forEach(tab => {
      const href = (tab.getAttribute('href') || '').replace(/\.html$/, '');
      if (href === activeRoute) tab.setAttribute('aria-current', 'page');
      else if (tab.getAttribute('aria-current') === 'page' && href !== activeRoute) tab.removeAttribute('aria-current');
    });

    // Mobile control bar = desktop header section 2 shortcuts in exact
    // desktop sequence (founder 2026-12-29 01:43): Home, UniStudio,
    // UniChat, UniVerse, Buddy, UniScholar, UniDrive, Courses.
    // Create is in header section 3.
    const bottom = document.querySelector('.bottom-nav');
    if (bottom && bottom.dataset.ubMobileChrome !== 'true') {
      bottom.dataset.ubMobileChrome = 'true';
      const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      const isCurrent = route => route === './' ? (path === '/' || path.endsWith('/UniBuddy') || path.endsWith('/UniBuddy/')) : route === 'earn' ? (path.endsWith('/earn') || /\/create-[a-z]+$/.test(path)) : route === 'scholar' ? (path.endsWith('/scholar') || path.endsWith('/cite') || path.endsWith('/integrity')) : path.endsWith('/' + route);
      const items = [
        ['./', 'Home', '<img class="ub-home-tab-icon" src="assets/brand/home-icon.svg?v=20261229-uni77" alt="" width="30" height="30"/>'],
        ['earn', 'UniStudio', '<img class="ub-uniforge-tab-icon" src="assets/brand/unistudio-icon.svg?v=20261229-uni87" alt="" width="30" height="30"/>'],
        ['messages', 'UniChat', '<img class="ub-unichat-tab-icon" src="assets/brand/unichat-icon.svg?v=20261229-uni74" alt="" width="30" height="30"/>'],
        ['community', 'UniVerse', '<img class="ub-universe-tab-icon" src="assets/brand/universe-icon.svg?v=20261229-uni71" alt="" width="30" height="30"/>'],
        ['ai', 'Buddy', '<span class="ub-buddy-bottom-icon" aria-hidden="true" style="background-image:url(assets/brand/buddy-icon-v8.svg);background-repeat:no-repeat;border-radius:50%;display:block"></span>'],
        ['scholar', 'UniScholar', '<img class="ub-scholar-bottom-icon" src="assets/brand/uni-scholar-icon.svg?v=20261228-uni52" alt="" width="30" height="30">'],
        ['library', 'UniDrive', '<img class="ub-uniarchive-tab-icon" src="assets/brand/unidrive-icon.svg?v=20261229-uni83" alt="" width="30" height="30"/>'],
        ['courses', 'Courses', '<img class="ub-courses-tab-icon" src="assets/brand/courses-icon.svg?v=20261229-uni77" alt="" width="30" height="30"/>']
      ];
      bottom.replaceChildren(...items.map(([href, label, iconHtml]) => {
        const a = document.createElement('a');
        a.href = href;
        a.className = 'ub-bottom-item';
        a.setAttribute('aria-label', label);
        if (isCurrent(href)) a.setAttribute('aria-current', 'page');
        a.innerHTML = `${iconHtml}<span>${label}</span>`;
        return a;
      }));
    }
    initChromeScroll(header);
  }

  function initChromeScroll(header) {
    const phone = window.matchMedia('(max-width: 760px)');
    const rootEl = document.documentElement;
    // Deterministic mobile scroll state machine (founder 2026-12-28
    // 15:22). One explicit state, one transition per sustained
    // direction, header/control bar/floating Buddy always in sync.
    // Rules: top always shown; hide after 56px sustained downward
    // travel past y=160; show after 24px sustained upward travel from
    // the deepest point; 300ms minimum dwell between transitions,
    // with a scheduled re-check so a direction change inside the
    // dwell is never dropped when scrolling stops. Menu open or
    // keyboard/text-entry focus locks chrome shown. Touch focus on a
    // header button never locks it. Browser-chrome resize resets
    // anchors without toggling. Overscroll is clamped.
    let state = 'shown';
    let anchorY = Math.max(0, window.scrollY);
    let extremeY = anchorY;
    let lastChangeAt = 0;
    let ticking = false;
    let retryTimer = 0;
    const syncBuddy = () => {
      const fab = document.querySelector('.floating-ai');
    if (fab && !fab.querySelector('.ub-floating-buddy-img')) {
      const buddyImg = document.createElement('img');
      buddyImg.className = 'ub-floating-buddy-img';
      buddyImg.src = 'assets/brand/buddy-icon-v8.svg?v=20261229-uni66';
      buddyImg.alt = '';
      buddyImg.setAttribute('aria-hidden', 'true');
      buddyImg.decoding = 'async';
      fab.append(buddyImg);
    }
      if (!fab) return;
      const hidden = phone.matches && state === 'shown';
      if (hidden) {
        fab.setAttribute('aria-hidden', 'true');
        fab.setAttribute('tabindex', '-1');
        if (document.activeElement === fab) fab.blur();
      } else {
        fab.removeAttribute('aria-hidden');
        fab.removeAttribute('tabindex');
      }
    };
    const setState = next => {
      if (state !== next) {
        state = next;
        rootEl.classList.toggle('ub-chrome-hidden', state === 'hidden');
        lastChangeAt = performance.now();
      }
      syncBuddy();
    };
    const clampedY = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(Math.max(0, window.scrollY), max);
    };
    const lockedShown = () => {
      if (header.querySelector('.menu-toggle')?.getAttribute('aria-expanded') === 'true') return true;
      const el = document.activeElement;
      if (!el || el === document.body) return false;
      if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return true;
      const inChrome = header.contains(el) || document.querySelector('.bottom-nav')?.contains(el);
      if (!inChrome) return false;
      try { return el.matches(':focus-visible'); } catch { return false; }
    };
    const scheduleRetry = wait => {
      if (retryTimer) return;
      retryTimer = window.setTimeout(() => { retryTimer = 0; update(); }, Math.max(16, wait));
    };
    function update() {
      ticking = false;
      const y = clampedY();
      if (!phone.matches || y <= 8 || lockedShown()) {
        setState('shown'); anchorY = extremeY = y; return;
      }
      const dwellLeft = 300 - (performance.now() - lastChangeAt);
      if (state === 'shown') {
        if (y < anchorY) anchorY = y;
        if (y - anchorY >= 56 && y > 160) {
          if (dwellLeft > 0) { scheduleRetry(dwellLeft); return; }
          setState('hidden'); extremeY = anchorY = y;
        }
      } else {
        if (y > extremeY) extremeY = y;
        if (extremeY - y >= 24) {
          if (dwellLeft > 0) { scheduleRetry(dwellLeft); return; }
          setState('shown'); anchorY = extremeY = y;
        }
      }
    }
    const queue = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    document.addEventListener('ub-buddy-visibility', syncBuddy);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('scrollend', queue, { passive: true });
    // Browser chrome show/hide and rotation change viewport height and
    // can shift scrollY without user intent: re-anchor, never toggle.
    let lastWidth = window.innerWidth;
    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      anchorY = extremeY = clampedY();
      if (widthChanged || !phone.matches) setState('shown');
      else syncBuddy();
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });
    phone.addEventListener?.('change', () => { anchorY = extremeY = clampedY(); setState('shown'); });
    window.addEventListener('pageshow', () => { anchorY = extremeY = clampedY(); if (clampedY() <= 8) setState('shown'); else syncBuddy(); });
    header.addEventListener('focusin', () => { if (lockedShown()) setState('shown'); });
    document.querySelector('.bottom-nav')?.addEventListener('focusin', () => { if (lockedShown()) setState('shown'); });
    syncBuddy();
  }

  function initBuddyClearance() {
    const fab = document.querySelector('.floating-ai');
    if (!fab) return;
    const phone = window.matchMedia('(max-width: 760px)');
    let ticking = false;
    // Clearance hysteresis: enter only on a real overlap (>18px both
    // axes), leave only when fully clear, and only ever toggle the class
    // on an actual state change. The class shifts Buddy at fixed size; it
    // never hides it while chrome is hidden (founder 2026-12-28 14:44).
    let clearing = false;
    const setClearing = next => {
      if (next === clearing) return;
      clearing = next;
      document.documentElement.classList.toggle('ub-buddy-clearing', clearing);
      document.dispatchEvent(new CustomEvent('ub-buddy-visibility'));
    };
    const check = () => {
      ticking = false;
      if (!phone.matches || !document.documentElement.classList.contains('ub-chrome-hidden')) { setClearing(false); return; }
      const r = fab.getBoundingClientRect();
      let maxOverlap = 0;
      for (const el of document.querySelectorAll('main p, main h1, main h2, main h3, main input, main select, main textarea, main button, main a.button, main .directory-card, main .course-card, main .ub-home-stats > div')) {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        const ox = Math.min(r.right,b.right)-Math.max(r.left,b.left);
        const oy = Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
        if (ox > 0 && oy > 0) maxOverlap = Math.max(maxOverlap, Math.min(ox, oy));
      }
      if (!clearing && maxOverlap > 18) setClearing(true);
      else if (clearing && maxOverlap === 0) setClearing(false);
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    phone.addEventListener?.('change', queue);
    queue(); setTimeout(queue, 600);
  }


  function initBuddyPosition() {
    // Founder 2026-12-28 17:28: Buddy never moves. The section below
    // the footer is a designed dock with a reserved right-side safe
    // zone exactly under Buddy's fixed anchor, so no clamp, rising or
    // sideways shift is ever applied at any scroll position, including
    // the very bottom of any page. Size and anchor unchanged.
    const fab = document.querySelector('.floating-ai');
    if (!fab) return;
    fab.style.setProperty('--ub-fab-dx','0px');
    fab.style.setProperty('--ub-fab-dy','0px');
    fab.dataset.ubClamped = 'false';
  }
  function initSideMenuAndFooter() {
    // Founder 2026-12-28 17:18: grouped logical side menu, same
    // sequence every page, white-circle icons, no duplicates.
    const paths = {
      home:'m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
      book:'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
      library:'M4 3v18M9 3v18M14 4l5 17M2 21h20',
      spark:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
      cap:'m12 3.5 10 4.5-10 4.5L2 8zM6 10.5v4.7c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3v-4.7M22 8v6M18.6 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
      cite:'M6 3h9l5 5v13H6zM14 3v6h6M9 13h6M9 17h6',
      users:'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M17.5 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 15.2c2.6.2 4.7 1.9 5.5 4.8',
      chat:'M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z',
      video:'m22 8-6 4 6 4zM2 6h14v12H2z',
      cal:'M5 4h14v16H5zM5 9h14M8 2v4M16 2v4',
      heart:'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3.4 1-4.5 2.5C10.9 4 9.3 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z',
      play:'M6.5 6h11a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4zM9 9.5l4.5 2.5L9 14.5zM19.5 2.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z',
      uni:'M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M2 10l10-6 10 6z',
      grid:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
      list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
      exam:'M9 3h6l1 3h3v15H5V6h3zM9 12l2 2 4-4',
      dash:'M4 20V10M10 20V4M16 20v-7M22 20H2',
      save:'M19 21l-7-4-7 4V5h14z',
      upload:'M12 16V4M6 10l6-6 6 6M4 20h16',
      bell:'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 21a2 2 0 0 0 3.4 0',
      user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
      gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
      search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.8-3.8',
      help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
      flag:'M4 22V4c4-2 8 2 12 0v10c-4 2-8-2-12 0',
      keys:'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L19 3m-4 1 3 3',
      wave:'M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
      check:'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3',
      shield:'M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z',
      layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
      scale:'M12 3v18M5 21h14M12 6l-5 0M12 6l5 0M7 6l-2.5 6a3.5 3.5 0 0 0 5 0zM17 6l-2.5 6a3.5 3.5 0 0 0 5 0z',
      id:'M12 11.6a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM5.3 20.2c.8-3.6 3.4-5.4 6.7-5.4s5.9 1.8 6.7 5.4M18.7 3.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z',
      doc:'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
      bolt:'M13 2L4 14h6l-1 8 9-12h-6z',
      inbox:'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z'
    };
    // Founder footer Create order: footer and drawer Create go to
    // create-video, the exact header Create destination, same icon.
    // Founder 2026-12-29 18:01: Exam mode stays in Study where it
    // was; side menu groups mirror the footer columns exactly,
    // same buttons, same order, same icons.
    const groups = [
      ['Main', [['Home','./','homeimg'],['UniStudio','earn','uniforgeimg'],['UniChat','messages','unichatimg'],['UniVerse','community','universeimg'],['Ask Buddy','ai','buddyimg'],['UniScholar','scholar','scholarimg'],['UniDrive','library','uniarchiveimg'],['Courses','courses','coursesimg']]],
      ['Study', [['Home','./','homeimg'],['Courses','courses','coursesimg'],['UniDrive','library','uniarchiveimg'],['UniScholar','scholar','scholarimg'],['Citations','cite','cite'],['Listed Institutions','universities','uni'],['Faculties','faculties','grid'],['Academic catalogue','academic','list'],['Exam mode','exam-mode','exam']]],
      ['You', [['Dashboard','dashboard','dash'],['Saved','saved','save'],['My requests','request-board','inbox'],['Create','create-video','createimg'],['UniStudio','earn','uniforgeimg'],['Notifications','notifications','notificationsimg'],['Profile','profile','user'],['Account','login','accountimg'],['Settings','settings','gear']]],
      ['UniVerse', [['UniVerse','community','universeimg'],['UniChat','messages','unichatimg'],['Videos','videos','video'],['Events','events','cal'],['Alumni and mentors','alumni','heart'],['Ask Buddy','ai','buddyimg']]],
      ['Support', [['Help','help','help'],['Report an issue','report','flag'],['Launch checklist','prelaunch','check'],['Shortcuts','shortcuts','bolt'],['Welcome','welcome','wave'],['Search','search','searchimg']]],
      ['Legal', [['Privacy','privacy','shield'],['Terms','terms','doc'],['Policies','policies','scale'],['Transparency','transparency','layers']]]
    ];
    const menu = document.querySelector('#mobile-menu');
    if (menu && !menu.dataset.ubGrouped) {
      menu.dataset.ubGrouped = 'true';
      const hereRaw = location.pathname.replace(/\/$/,'').split('/').pop() || ''; const here = hereRaw.replace(/\.html$/,''); const hereRoute = here === 'earn' || here.startsWith('create-') ? 'earn' : here;
      const brand = document.createElement('div');
      brand.className = 'ub-menu-brand';
      brand.innerHTML = '<img src="assets/brand/unibuddy-icon.svg" alt=""><span><strong>UniBuddy</strong><small>Learn better, together</small></span>';
      menu.replaceChildren(brand);
      for (const [title, items] of groups) {
        const h = document.createElement('div'); h.className = 'ub-menu-group'; h.textContent = title; menu.append(h);
        for (const [label, href, icon] of items) {
          const a = document.createElement('a'); a.href = href;
          if ((href === './' && (here === '' || here === 'index')) || href === hereRoute) a.setAttribute('aria-current','page');
          const glyph = icon === 'createimg' ? '<img src="assets/brand/create-icon.svg?v=20261229-uni77" alt="">' : icon === 'buddyimg' ? '<img src="assets/brand/buddy-icon-v8.svg" alt="">' : icon === 'scholarimg' ? '<img src="assets/brand/uni-scholar-icon.svg?v=20261228-uni52" alt="">' : icon === 'universeimg' ? '<img src="assets/brand/universe-icon.svg?v=20261229-uni71" alt="">' : icon === 'unichatimg' ? '<img src="assets/brand/unichat-icon.svg?v=20261229-uni74" alt="">' : icon === 'homeimg' ? '<img src="assets/brand/home-icon.svg?v=20261229-uni77" alt="">' : icon === 'uniforgeimg' ? '<img src="assets/brand/unistudio-icon.svg?v=20261229-uni87" alt="">' : icon === 'uniarchiveimg' ? '<img src="assets/brand/unidrive-icon.svg?v=20261229-uni83" alt="">' : icon === 'coursesimg' ? '<img src="assets/brand/courses-icon.svg?v=20261229-uni77" alt="">' : icon === 'searchimg' ? '<img src="assets/brand/search-icon.svg?v=20261229-uni77" alt="">' : icon === 'notificationsimg' ? '<img src="assets/brand/notifications-icon.svg?v=20261229-uni77" alt="">' : icon === 'accountimg' ? '<img src="assets/brand/account-icon.svg?v=20261229-uni80" alt="">' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[icon] + '"/></svg>';
          a.innerHTML = '<span class="ub-menu-icon" aria-hidden="true">' + glyph + '</span><span>' + label + '</span>';
          menu.append(a);
        }
      }
      document.addEventListener('click', event => {
        if (!menu.hidden && !menu.contains(event.target) && !event.target.closest('.menu-toggle')) {
          menu.hidden = true;
          document.querySelector('.menu-toggle')?.setAttribute('aria-expanded','false');
        }
      });
      // Founder 2026-12-28 17:30: menu state is independent of chrome.
      // While open, page scroll locks so control-bar show/hide can
      // never move, cover or block any menu item.
      const syncMenuOpen = () => document.documentElement.classList.toggle('ub-menu-open', !menu.hidden);
      new MutationObserver(syncMenuOpen).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
      syncMenuOpen();
    }
    // Footer: add missing Home and Creator studio in logical places.
    const cols = document.querySelectorAll('.ub-footer-col');
    cols.forEach(col => {
      const title = col.querySelector('h3')?.textContent.trim();
      const has = href => [...col.querySelectorAll('a')].some(a => a.getAttribute('href') === href);
      if (title === 'Study' && !has('./')) {
        const a = document.createElement('a'); a.href = './'; a.textContent = 'Home';
        col.querySelector('h3').after(a);
      }
      if (title === 'You' && !has('earn')) {
        const a = document.createElement('a'); a.href = 'earn'; a.textContent = 'UniStudio';
        const uploads = [...col.querySelectorAll('a')].find(x => x.getAttribute('href') === 'create-video');
        if (uploads) uploads.after(a); else col.append(a);
      }
      if (title === 'You' && !has('login')) {
        const a = document.createElement('a'); a.href = 'login'; a.textContent = 'Account';
        const profile = [...col.querySelectorAll('a')].find(x => x.getAttribute('href') === 'profile');
        if (profile) profile.after(a); else col.append(a);
      }
    });
    // Founder 2026-12-28 18:30: every footer button carries its own
    // icon before its name (never the same dot), same as side menu.
    const footerIcons = {'./':'homeimg',courses:'coursesimg',library:'uniarchiveimg',scholar:'scholarimg',cite:'cite',universities:'uni',faculties:'grid',academic:'list','exam-mode':'exam',community:'universeimg',messages:'unichatimg',videos:'video',events:'cal',alumni:'heart',ai:'buddyimg',dashboard:'dash',saved:'save','request-board':'inbox','create-video':'createimg',earn:'uniforgeimg',notifications:'notificationsimg',profile:'user',login:'accountimg',settings:'gear',help:'help',report:'flag',prelaunch:'check',shortcuts:'bolt',welcome:'wave',search:'searchimg',privacy:'shield',terms:'doc',policies:'scale',transparency:'layers'};
    document.querySelectorAll('.ub-footer-col a, .footer-bottom a').forEach(a => {
      if (a.querySelector('.ub-footer-icon')) return;
      const icon = footerIcons[a.getAttribute('href')];
      if (!icon || (icon !== 'createimg' && icon !== 'buddyimg' && icon !== 'scholarimg' && icon !== 'universeimg' && icon !== 'unichatimg' && icon !== 'homeimg' && icon !== 'uniforgeimg' && icon !== 'uniarchiveimg' && icon !== 'coursesimg' && icon !== 'searchimg' && icon !== 'notificationsimg' && icon !== 'accountimg' && !paths[icon])) return;
      const span = document.createElement('span');
      span.className = 'ub-footer-icon'; span.setAttribute('aria-hidden','true');
      span.innerHTML = icon === 'createimg' ? '<img src="assets/brand/create-icon.svg?v=20261229-uni77" alt="">' : icon === 'buddyimg' ? '<img src="assets/brand/buddy-icon-v8.svg" alt="">' : icon === 'scholarimg' ? '<img src="assets/brand/uni-scholar-icon.svg?v=20261228-uni52" alt="">' : icon === 'universeimg' ? '<img src="assets/brand/universe-icon.svg?v=20261229-uni71" alt="">' : icon === 'unichatimg' ? '<img src="assets/brand/unichat-icon.svg?v=20261229-uni74" alt="">' : icon === 'homeimg' ? '<img src="assets/brand/home-icon.svg?v=20261229-uni77" alt="">' : icon === 'uniforgeimg' ? '<img src="assets/brand/unistudio-icon.svg?v=20261229-uni87" alt="">' : icon === 'uniarchiveimg' ? '<img src="assets/brand/unidrive-icon.svg?v=20261229-uni83" alt="">' : icon === 'coursesimg' ? '<img src="assets/brand/courses-icon.svg?v=20261229-uni77" alt="">' : icon === 'searchimg' ? '<img src="assets/brand/search-icon.svg?v=20261229-uni77" alt="">' : icon === 'notificationsimg' ? '<img src="assets/brand/notifications-icon.svg?v=20261229-uni77" alt="">' : icon === 'accountimg' ? '<img src="assets/brand/account-icon.svg?v=20261229-uni80" alt="">' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[icon] + '"/></svg>';
      a.prepend(span);
    });
    // Founder 2026-12-28 19:09: legal zone redesign. Copyright
    // column with tagline under it, legal buttons in their own
    // column(s), animated Scholar and Buddy Premium cards through
    // the remaining space, floating Buddy in its own clear place
    // with nothing behind it. Premium is honest: not connected,
    // no payment can be taken.

    // Founder 2026-12-28 19:13: third footer animation in the
    // upper footer, distinct from Scholar and Buddy Premium.
    const footerBrand = document.querySelector('.footer > div:first-child');
    if (footerBrand && !footerBrand.querySelector('.ub-footer-campus')) {
      const campus = document.createElement('a');
      campus.className = 'ub-footer-campus'; campus.href = 'universities';
      campus.setAttribute('aria-label','Browse universities, your campus organised');
      campus.innerHTML = '<span class="ub-campus-scene" aria-hidden="true"><span class="ub-campus-sun"></span><span class="ub-anim-orbit o1"></span><span class="ub-anim-orbit o2"></span><span class="ub-campus-tower t1"></span><span class="ub-campus-tower t2"></span><span class="ub-campus-tower t3"></span><span class="ub-campus-path"></span><span class="ub-campus-hill h1"></span><span class="ub-campus-hill h2"></span><span class="ub-campus-book"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-1.8-1.6-4.5-2-8-2v14c3.5 0 6.2.4 8 2 1.8-1.6 4.5-2 8-2V4c-3.5 0-6.2.4-8 2z"/><path d="M12 6v14"/></svg></span><i class="ub-legal-spark s1"></i><i class="ub-legal-spark s2"></i><span class="ub-legal-leaf l1"></span><span class="ub-legal-leaf l2"></span></span><span class="ub-campus-copy"><strong>Your campus, organised</strong><small>Find your faculty, department and courses in one calm place.</small><span class="ub-campus-points"><span data-ub-campus="universities">… universities</span><span data-ub-campus="departments">… departments</span><span data-ub-campus="courses">… courses</span></span><span class="ub-campus-cta">Browse universities</span></span>';
      footerBrand.append(campus);
      if (window.UniBuddy_APPLY_CATALOGUE_TOTALS) window.UniBuddy_APPLY_CATALOGUE_TOTALS();
    }
    const strip = document.querySelector('.footer-bottom');
    if (strip && !strip.dataset.ubLegalZone) {
      strip.dataset.ubLegalZone = 'true';
      const spans = [...strip.querySelectorAll(':scope > span')];
      const copy = spans[0];
      const tag = spans[spans.length - 1];
      const wanted = ['privacy','terms','policies','transparency'];
      const links = wanted.map(h => [...strip.querySelectorAll(':scope > a')].find(a => a.getAttribute('href') === h)).filter(Boolean);
      const brand = document.createElement('div'); brand.className = 'ub-legal-brand';
      if (copy) { copy.className = 'ub-legal-copy'; brand.append(copy); }
      if (tag && tag !== copy) { tag.className = 'ub-legal-tag'; brand.append(tag); }
      if (!brand.querySelector('.ub-build-marker')) {
        const marker = document.createElement('span');
        marker.className = 'ub-build-marker';
        marker.setAttribute('data-ub-build-line','');
        marker.style.cssText = 'display:block;font-size:.75rem;opacity:.75;margin-top:.25rem';
        marker.textContent = 'Build \u2026';
        brand.append(marker);
        if (window.UniBuddy_APPLY_CATALOGUE_TOTALS) window.UniBuddy_APPLY_CATALOGUE_TOTALS();
      }
      const nav = document.createElement('nav'); nav.className = 'ub-legal-links ub-legal-links-a'; nav.setAttribute('aria-label','Legal');
      links.forEach(a => nav.append(a));
      const stage = document.createElement('div'); stage.className = 'ub-legal-stage';
      const scholar = document.createElement('a');
      scholar.className = 'ub-legal-card ub-legal-scholar'; scholar.href = 'scholar';
      scholar.setAttribute('aria-label','UniScholar, find papers and cite sources');
      scholar.innerHTML = '<span class="ub-legal-scene" aria-hidden="true"><span class="ub-anim-orbit o1"></span><span class="ub-anim-orbit o2"></span><span class="ub-legal-book ub-legal-scholar-icon"><img src="assets/brand/uni-scholar-icon.svg?v=20261228-uni52" alt=""><svg hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M9 7h7M9 11h5"/></svg></span><i class="ub-legal-spark s1"></i><i class="ub-legal-spark s2"></i><i class="ub-legal-spark s3"></i><span class="ub-legal-leaf l1"></span><span class="ub-legal-leaf l2"></span></span><span class="ub-legal-card-copy"><strong>UniScholar</strong><span class="ub-buddy-tip" aria-hidden="true"><span>Find papers</span><span>Cite sources</span><span>Save reading</span></span><small>Research faster</small></span>';
      const premium = document.createElement('a');
      premium.className = 'ub-legal-card ub-legal-premium'; premium.href = 'ai#buddySettings';
      premium.setAttribute('aria-label','Buddy Premium, coming later, payments are not connected');
      premium.innerHTML = '<span class="ub-legal-scene" aria-hidden="true"><span class="ub-anim-orbit o1"></span><span class="ub-anim-orbit o2"></span><span class="ub-legal-gem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l2.5-6M12 21l4-12-2.5-6"/></svg></span><i class="ub-legal-spark s1"></i><i class="ub-legal-spark s2"></i><i class="ub-legal-spark s3"></i></span><span class="ub-legal-card-copy"><strong>Buddy Premium</strong><small>Coming later</small><small class="ub-legal-honest">No payments yet</small></span>';
      const colA = document.createElement('div'); colA.className = 'ub-legal-col ub-legal-col-a'; colA.append(brand, nav);
      const colB = document.createElement('div'); colB.className = 'ub-legal-col ub-legal-col-b'; colB.append(scholar);
      const reserve = document.createElement('div'); reserve.className = 'ub-legal-reserve'; reserve.setAttribute('aria-hidden','true');
      const colC = document.createElement('div'); colC.className = 'ub-legal-col ub-legal-col-c'; colC.append(premium, reserve);
      stage.append(colA, colB, colC);
      strip.replaceChildren(stage);
      if (window.UniBuddy_APPLY_CATALOGUE_TOTALS) window.UniBuddy_APPLY_CATALOGUE_TOTALS();
    }
  }

  function init() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('img.ub-buddy-tab-icon,img.buddy-card-mark,img.ub-buddy-hero-mark').forEach(img => {
        img.src = img.src.replace('buddy-icon-v8.svg', 'buddy-icon-v7.svg');
      });
    }
    document.querySelectorAll('a.ub-scholar-tab svg').forEach(svg=>{const img=document.createElement('img');img.className='ub-scholar-tab-icon';img.src='assets/brand/uni-scholar-icon.svg?v=20261228-uni52';img.alt='';img.width=30;img.height=30;svg.replaceWith(img);});

  // Founder 2026-12-28 21:18 uni45: back button on every
  // relevant page (not home, not pages with their own back
  // link such as catalogue hierarchy or messages).
  // Global search (founder 2026-12-29 01:43): the header Search
  // button opens one instant search for the whole platform instead
  // of sending visitors to a separate page first. It searches
  // UniBuddy destinations by name and keyword, then offers the
  // same words as a course search, a UniScholar paper search and
  // a Buddy question. The /search page stays as the no-script and
  // direct-link fallback; middle-click still opens it.
  function initGlobalSearch() {
    const trigger = document.querySelector('.header-search');
    if (!trigger || document.querySelector('.ub-search-overlay')) return;
    const ENTRIES = [
      ['Home', './', 'start dashboard main', 'Your UniBuddy home'],
      ['UniStudio', 'earn', 'earn monetise videos lessons upload teach', 'Create lessons and grow your campus audience'],
      ['Create a video lesson', 'create-video', 'upload video teach lesson', 'Start a new video lesson'],
      ['Create notes', 'create-notes', 'upload handwritten notes', 'Share handwritten notes'],
      ['Create slides', 'create-slides', 'upload slides presentation', 'Share lecture slides'],
      ['Create books', 'create-books', 'upload book pdf', 'Share a book'],
      ['Create links', 'create-links', 'share link resource', 'Share a useful link'],
      ['Create announcement', 'create-announcement', 'notice post announcement', 'Tell your campus clearly'],
      ['UniChat', 'messages', 'messages chat inbox direct study circle', 'Chats, Study Circles and Course Rooms'],
      ['UniVerse', 'community', 'community feed posts global international', 'The global student space'],
      ['Ask Buddy', 'ai', 'buddy ai assistant help devbuddy writebuddy studybuddy super buddy expert everything premium', 'Buddy, DevBuddy, WriteBuddy, StudyBuddy and Super Buddy'],
      ['UniScholar', 'scholar', 'papers journals research articles citations scholar', 'Find research and cite it with confidence'],
      ['Citations', 'cite', 'cite reference apa mla ieee bibtex doi isbn', 'Build references in 18 styles'],
      ['Integrity Studio', 'integrity', 'plagiarism paraphrase grammar ai detector humanizer writebuddy', 'Grammar, paraphrase and similarity evidence'],
      ['UniDrive', 'library', 'personal private documents drive files saved', 'Your personal space and connected drive'],
      ['My Degree Courses', 'courses', 'courses degree semester departmental branch', 'Only courses from your degree'],
      ['Academic Catalogue', 'academic', 'catalogue university faculty school college department degree', 'Every listed university and degree'],
      ['Universities', 'universities', 'university list aiub daffodil brac nsu', 'Browse listed universities'],
      ['Exam Mode', 'exam-mode', 'exam revision focus timer mid final flashcards', 'Calm revision for Mid and Final'],
      ['Profile', 'profile', 'profile identity academic semester', 'Your public academic identity'],
      ['Account', 'account', 'account verification security plan billing data', 'Verification, security and data controls'],
      ['Settings', 'settings', 'settings theme dark light notifications privacy language', 'Appearance, privacy and preferences'],
      ['Notifications', 'notifications', 'notifications alerts mentions reminders', 'Mentions, reminders and updates'],
      ['Saved', 'saved', 'saved bookmarks favourites', 'Material you saved on this device'],
      ['Videos', 'videos', 'videos lessons watch reels', 'Educational videos'],
      ['Events', 'events', 'events clubs societies calendar', 'Campus events and clubs'],
      ['Help', 'help', 'help support report issue faq', 'Help centre and reporting'],
      ['Shortcuts', 'shortcuts', 'shortcuts keyboard keys', 'Keyboard shortcuts']
    ];
    const overlay = document.createElement('div');
    overlay.className = 'ub-search-overlay'; overlay.hidden = true;
    overlay.innerHTML = '<div class="ub-search-backdrop" data-close></div>' +
      '<div class="ub-search-panel" role="dialog" aria-modal="true" aria-label="Search UniBuddy">' +
      '<div class="ub-search-head"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>' +
      '<input class="ub-search-input" type="search" autocomplete="off" placeholder="Search courses, papers, pages and more" aria-label="Search UniBuddy" aria-expanded="true" aria-controls="ub-search-results" role="combobox" aria-autocomplete="list"/>' +
      '<button type="button" class="ub-search-close" aria-label="Close search">Esc</button></div>' +
      '<div class="ub-search-results" id="ub-search-results" role="listbox" aria-label="Search results"></div>' +
      '<p class="ub-search-foot">Searches UniBuddy pages and catalogue shortcuts on this device. Private files, posts, messages and people are not searched.</p></div>';
    document.body.append(overlay);
    const input = overlay.querySelector('.ub-search-input');
    const results = overlay.querySelector('.ub-search-results');
    let active = 0, rows = [], lastFocus = null;
    const recent = () => { try { return JSON.parse(localStorage.getItem('ub-recent-search') || '[]'); } catch { return []; } };
    const saveRecent = q => { try { const list = [q, ...recent().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 5); localStorage.setItem('ub-recent-search', JSON.stringify(list)); } catch {} };
    function build(q) {
      const query = q.trim().toLowerCase();
      const scored = ENTRIES.map(([title, href, keys, desc]) => {
        const hay = (title + ' ' + keys).toLowerCase();
        let score = 0;
        if (!query) score = 1;
        else if (title.toLowerCase().startsWith(query)) score = 4;
        else if (title.toLowerCase().includes(query)) score = 3;
        else if (query.split(/\s+/).every(w => hay.includes(w))) score = 2;
        return { title, href, desc, score };
      }).filter(r => r.score > 0).sort((a, b) => b.score - a.score);
      rows = (query ? scored.slice(0, 7) : scored.slice(0, 8)).map(r => ({ ...r, group: query ? 'UniBuddy' : 'Popular' }));
      if (query) {
        const enc = encodeURIComponent(q.trim());
        rows.push(
          { title: 'Search courses for "' + q.trim() + '"', href: 'courses?q=' + enc, desc: 'Course code, title and degree catalogue', group: 'Search for' },
          { title: 'Search papers for "' + q.trim() + '"', href: 'scholar?q=' + enc, desc: 'UniScholar papers and journals', group: 'Search for' },
          { title: 'Ask Buddy about "' + q.trim() + '"', href: 'ai', desc: 'Buddy answers with sources or says unknown', group: 'Search for' }
        );
      } else {
        recent().forEach(r => rows.unshift({ title: r, href: 'courses?q=' + encodeURIComponent(r), desc: 'Recent course search on this device', group: 'Recent' }));
      }
      active = 0; render();
    }
    function render() {
      results.replaceChildren();
      if (!rows.length) {
        const empty = document.createElement('p'); empty.className = 'ub-search-empty';
        empty.textContent = 'No UniBuddy page matches. Try a course code, a paper topic or a feature name.';
        results.append(empty); return;
      }
      let lastGroup = '';
      rows.forEach((r, i) => {
        if (r.group !== lastGroup) {
          lastGroup = r.group;
          const head = document.createElement('p'); head.className = 'ub-search-group'; head.textContent = r.group;
          results.append(head);
        }
        const a = document.createElement('a');
        a.className = 'ub-search-row' + (i === active ? ' is-active' : '');
        a.href = r.href; a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', i === active ? 'true' : 'false');
        const t = document.createElement('strong'); t.textContent = r.title;
        const d = document.createElement('span'); d.textContent = r.desc;
        a.append(t, d);
        a.addEventListener('mouseenter', () => { active = i; render(); });
        a.addEventListener('click', () => { if (input.value.trim()) saveRecent(input.value.trim()); });
        results.append(a);
      });
      input.setAttribute('aria-activedescendant', '');
    }
    function open() {
      lastFocus = document.activeElement;
      overlay.hidden = false; document.documentElement.classList.add('ub-search-open');
      build(input.value); input.focus(); input.select();
    }
    function close() {
      overlay.hidden = true; document.documentElement.classList.remove('ub-search-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    document.querySelectorAll('.header-search').forEach(el => { el.setAttribute('aria-haspopup', 'dialog'); el.setAttribute('title', 'Search UniBuddy (Ctrl+K)'); });
    const openFromTrigger = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button !== undefined && event.button !== 0)) return;
      event.preventDefault(); event.stopPropagation(); open();
    };
    // Direct listener on the button itself, plus delegated capture as
    // backup if the header is rebuilt. Search must never depend on
    // one registration path surviving.
    document.querySelectorAll('.header-search').forEach(el => el.addEventListener('click', openFromTrigger));
    document.addEventListener('click', event => {
      const el = event.target.closest ? event.target.closest('.header-search') : null;
      if (el) openFromTrigger(event);
    }, true);
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('.ub-search-close').addEventListener('click', close);
    input.addEventListener('input', () => build(input.value));
    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active = (active + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % Math.max(rows.length, 1);
        render();
        results.querySelector('.ub-search-row.is-active')?.scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter' && rows[active]) {
        event.preventDefault();
        if (input.value.trim()) saveRecent(input.value.trim());
        location.href = rows[active].href;
      }
    });
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); overlay.hidden ? open() : close();
      } else if (event.key === 'Escape' && !overlay.hidden) close();
    });
  }
  function initBackButton() {
    const page = (location.pathname.split('/').filter(Boolean).pop() || '').replace(/\.html$/, '');
    if (['', 'index', 'academic', 'program', 'course', 'messages'].includes(page)) return;
    const main = document.querySelector('main');
    if (!main || main.querySelector('.ub-back-btn, .back-link')) return;
    const row = document.createElement('div'); row.className = 'ub-back-row';
    const a = document.createElement('a'); a.className = 'ub-back-btn';
    const label = page === 'cite' ? 'Back to UniScholar' : 'Back';
    a.href = page === 'cite' ? 'scholar' : './';
    a.setAttribute('aria-label', label);
    a.innerHTML = '<span class="ub-back-chev" aria-hidden="true">\u2039</span><span>' + label + '</span>';
    if (page !== 'cite') a.addEventListener('click', event => {
      if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) {
        event.preventDefault(); history.back();
      }
    });
    row.appendChild(a); main.prepend(row);
  }
    // Search first and isolated: a failure in any other shell
    // feature must never leave the Search button dead.
    try { initGlobalSearch(); } catch (error) { /* search page link remains */ }
    try { initBackButton(); } catch (error) {}
    try { buildMobileChrome(); } catch (error) {}
    try { initSideMenuAndFooter(); } catch (error) {}
    try { initBuddyPosition(); } catch (error) {}
    // Floating Buddy position stays fixed during scrolling (founder
    // 2026-12-28 15:54 shake fix): no clearance shift is applied.
    runIcons();
    document.querySelectorAll('select').forEach(enhanceSelect);
    document.addEventListener('click', event => document.querySelectorAll('.ub-select.is-open').forEach(wrapper => {
      const list = document.querySelector('.ub-select-portal:not([hidden])');
      if (!wrapper.contains(event.target) && !(list && list.contains(event.target))) { wrapper.classList.remove('is-open'); const trigger = wrapper.querySelector('[role="combobox"]'); if (list) { list.hidden = true; list.classList.remove('ub-select-portal'); wrapper.append(list); } if (trigger) trigger.setAttribute('aria-expanded', 'false'); }
    }));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const wrapper = document.querySelector('.ub-select.is-open');
      if (wrapper) { wrapper.querySelector('.ub-select-trigger')?.focus({ preventScroll: true }); wrapper.classList.remove('is-open'); const list = document.querySelector('.ub-select-portal') || wrapper.querySelector('[role="listbox"]'); if (list) { list.hidden = true; list.classList.remove('ub-select-portal'); wrapper.append(list); } wrapper.querySelector('[role="combobox"]').setAttribute('aria-expanded', 'false'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
