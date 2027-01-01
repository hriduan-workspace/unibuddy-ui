// Mobile chrome regression: icon set + hide-on-down/show-on-up logic markers.
// Behavioural evidence is captured separately with Playwright phone viewports.
const fs = require('node:fs');
const assert = require('node:assert');
const js = fs.readFileSync('assets/site-ui.js', 'utf8');
const css = fs.readFileSync('assets/site-polish.css', 'utf8');
let n = 0;
const ok = (cond, name) => { assert.ok(cond, name); n++; };
// Top bar set: menu (existing toggle), wordmark, create, search, messages+badge
ok(js.includes("create.href = 'create-video'"), 'create links to create-video page');
ok(!js.includes('ub-badge'), 'no duplicate messages badge in header');
ok(css.includes('.header-inner .menu-toggle{order:1'), 'menu left');
ok(css.includes('.header-inner .brand{order:2'), 'wordmark after menu');
ok(css.includes('.header-actions{order:3'), 'actions right');
// Bottom bar set keeps Buddy + Creator reachable on phone
for (const route of ["'./', 'Home'", "'courses', 'Courses'", "'library', 'UniDrive'", "'ai', 'Buddy'", "'scholar', 'UniScholar'", "'community', 'UniVerse'", "'messages', 'UniChat'", "'earn', 'UniStudio'"])
  ok(js.includes(route), `bottom route ${route}`);
ok(js.includes('aria-current'), 'active state');
// Scroll logic: top always visible, down hides past threshold, up shows
ok(js.includes('y <= 8'), 'visible at page top');
ok(js.includes('y - anchorY >= 56 && y > 160'), 'hide on downward scroll');
ok(js.includes('extremeY - y >= 24'), 'show on upward scroll');
ok(js.includes('lockedShown()'), 'never hide while menu open or keyboard/text focus');
ok(js.includes('scheduleRetry(dwellLeft)'), 'dwell direction change never dropped');
ok(js.includes('clampedY'), 'overscroll clamped');
ok(js.includes("addEventListener('scrollend'"), 'scrollend re-evaluates');
ok(js.includes('visualViewport'), 'browser chrome resize handled');
ok(js.includes("matches(':focus-visible')"), 'touch focus does not lock chrome');
ok(css.includes('translateY(calc(-100%'), 'top bar slides away');
ok(css.includes('translateY(calc(100%'), 'bottom bar slides away');
ok(css.includes('html.ub-chrome-hidden .floating-ai'), 'floating Buddy follows chrome');
ok(/@media\(prefers-reduced-motion:reduce\)\{\s*\.site-header/.test(css), 'reduced motion');
ok(css.includes('@media(max-width:430px)'), 'small phone sizing, no clipping');
console.log(`mobile-chrome: ${n}/${n} checks passed`);
// Founder 2026-12-28 15:21: Scholar immediately right of Buddy on mobile control bar; desktop floating Buddy unchanged
const uiJs=require('node:fs').readFileSync('assets/site-ui.js','utf8');
const buddyAt=uiJs.indexOf("['ai', 'Buddy'"),scholarAt=uiJs.indexOf("['scholar', 'UniScholar'");
if(!(buddyAt>-1&&scholarAt>buddyAt))throw new Error('Scholar right of Buddy order');
console.log('mobile control bar order Buddy then Scholar pinned');

// Founder 16:05 mobile header sections + exact desktop sequence
const seq=['Home','UniStudio','UniChat','UniVerse','Buddy','UniScholar','UniDrive','Courses']; // founder 2026-12-29 01:43
if(uiJs.includes("['upload', 'Create'"))throw new Error('Create still in control bar');
if(!uiJs.includes('search.after(create)'))throw new Error('Create not after Search in header section 3');
if(!css.includes('grid-template-columns:repeat(8,minmax(0,1fr))'))throw new Error('control bar eight-button fit');
let at=-1; for(const label of seq){const i=uiJs.indexOf(`'${label}'`,at+1); if(!(i>at))throw new Error('control sequence '+label); at=i;}
for(const m of ['.header-actions .header-search{order:1','.header-actions .ub-bell{order:3','.header-actions .theme-toggle{order:4','.header-actions .ub-account-btn{order:5','.header-actions .ub-create-btn{order:2','.header-inner .brand-icon{display:grid!important','ub-account-spark']) if(!css.includes(m))throw new Error('mobile header/account pin '+m);
console.log('mobile header sections and exact sequence pinned');
