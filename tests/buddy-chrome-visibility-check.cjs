// Founder 2026-12-28 12:52: mobile floating Buddy hidden in normal view,
// appears only when header/bottom bar disappear, disappears when they return.
const fs = require('node:fs');
const assert = require('node:assert');
const js = fs.readFileSync('assets/site-ui.js', 'utf8');
const css = fs.readFileSync('assets/site-polish.css', 'utf8');
const pubJs = fs.readFileSync('public/assets/site-ui.js', 'utf8');
const pubCss = fs.readFileSync('public/assets/site-polish.css', 'utf8');
let n = 0;
const ok = (cond, name) => { assert.ok(cond, name); n++; };
ok(js === pubJs && css === pubCss, 'root/public parity');
// Default mobile state: hidden, non-interactive, out of view
ok(/@media\(max-width:760px\)\{\s*\.floating-ai\{opacity:0!important;visibility:hidden!important;pointer-events:none!important/.test(css), 'mobile Buddy hidden by default');
// Chrome hidden: visible and interactive
ok(/html\.ub-chrome-hidden \.floating-ai\{opacity:1!important;visibility:visible!important;pointer-events:auto!important/.test(css), 'Buddy appears when chrome hidden');
// Founder 14:44: clearance shifts/shrinks, never hides mid-scroll
ok(css.includes('html.ub-chrome-hidden.ub-buddy-clearing .floating-ai{transform:none!important}'), 'clearing never shifts Buddy, shake fix');
// Smooth appearance, immediate disappearance path via visibility delay only on hide
ok(css.includes('visibility 0s linear .24s'), 'smooth hide transition');
ok(css.includes('visibility 0s,bottom'), 'immediate show transition');
// Reduced motion: no transition/transform
ok(/prefers-reduced-motion:reduce\)\{\s*\.floating-ai,html\.ub-chrome-hidden \.floating-ai\{transition:none!important;transform:none!important\}/.test(css), 'reduced motion respected');
// Founder 2026-12-28 15:18: fixed 68.88px shrink size on phone, never changes
ok(css.includes('.floating-ai{width:68.88px!important;height:68.88px!important;right:16px!important'),'fixed 68.88px Buddy shrink size');
ok(css.includes('fixed shrink size')&&!css.split('fixed shrink size')[1].split('\n').filter(l=>l.includes('.floating-ai')).join('').includes('scale('),'no Buddy scale transform after fixed-size rule');
// JS state sync: aria/tabindex/blur, hide/show both sync, init sync
ok(js.includes('const syncBuddy'), 'syncBuddy exists');
ok(js.includes("fab.setAttribute('aria-hidden', 'true')"), 'hidden Buddy aria-hidden');
ok(js.includes("fab.setAttribute('tabindex', '-1')"), 'hidden Buddy not tabbable');
ok(js.includes('document.activeElement === fab) fab.blur()'), 'focused Buddy blurred on hide');
ok(js.includes("fab.removeAttribute('aria-hidden')"), 'visible Buddy announced again');
ok(js.includes("rootEl.classList.toggle('ub-chrome-hidden', state === 'hidden')"), 'single state machine syncs chrome and Buddy');
ok(js.includes('y - anchorY >= 56 && y > 160'), 'sustained downward scroll hides chrome and shows Buddy');
ok(js.includes('extremeY - y >= 24'), 'sustained upward scroll shows chrome and hides Buddy');
ok(js.includes('y <= 8'), 'page top chrome visible, Buddy hidden');
// Buddy page: no floating duplicate rule preserved
const ws = fs.readFileSync('assets/buddy-workspace.css', 'utf8');
ok(ws.includes('body:has(.ub-buddy-page) .floating-ai{display:none!important}'), 'Buddy page no floating icon');
// Cache-bust bumped so phones fetch the new behaviour
const index = fs.readFileSync('index.html', 'utf8');
ok(index.includes('site-polish.css?v=20261229-uni95'), 'css cache-bust');
ok(index.includes('site-ui.js?v=20261229-uni95'), 'js cache-bust');
console.log(`buddy-chrome-visibility: ${n}/${n} checks passed`);
