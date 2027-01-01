'use strict';
/* Phase 1 invariant regression tests (founder order 2026-12-28).
   Fails the push if any canonical value flips between lanes. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let failures = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { failures++; console.error('FAIL', msg); } };
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const htmlFiles = fs.readdirSync(root).filter(f => f.endsWith('.html'));
const publicHtml = htmlFiles.filter(f => !f.startsWith('admin'));

// 1. Root/public parity for every page
for (const f of htmlFiles) {
  const pub = path.join(root, 'public', f);
  ok(fs.existsSync(pub) && read(f) === fs.readFileSync(pub, 'utf8'), `root/public parity ${f}`);
}
// 2. No public Cascade internals or wording
const bannedPublic = [/Buddy Cascade/i, /Cascade planner/i, /Layers?\s*0\s*[–-]\s*6/i, /Layer\s+[0-6]\b/i,
  /semantic cache/i, /token budget/i, /cost cap/i, /failure.review/i, /escalat\w+ to/i, /routing layer/i];
for (const f of publicHtml) {
  const t = read(f).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  for (const re of bannedPublic) ok(!re.test(t), `${f} public internals ${re}`);
}
// 2b. Raw shipped source: no internal identifiers in markup either
// (run 30 watch). Scans every public page plus shipped assets, scripts
// and styles included, not only visible text.
const rawBanned = [/cascade/i, /data-layer/i, /relativeCost/, /maxContextTokens/, /ub-cascade/i];
for (const f of publicHtml) for (const re of rawBanned) ok(!re.test(read(f)), `${f} raw source internals ${re}`);
for (const f of fs.readdirSync(path.join(root, 'assets')).filter(f => /\.(js|css)$/.test(f))) {
  const t = read('assets/' + f);
  for (const re of rawBanned) ok(!re.test(t), `assets/${f} raw source internals ${re}`);
  ok(t === read('public/assets/' + f), `assets/${f} root/public parity`);
}
// 3. Canonical model names only
const badNames = [/Buddy Nano/i, /Buddy Mini/i, /Buddy Standard/i, /Buddy Think/i,
  /Buddy Code/i, /Buddy Vision/i, /Buddy Instant/i, /Buddy 1\.1/i];
for (const f of publicHtml) for (const re of badNames) ok(!re.test(read(f)), `${f} model name ${re}`);
const ai = read('ai.html');
for (const n of ['Buddy', 'DevBuddy', 'WriteBuddy', 'StudyBuddy', 'Super Buddy']) ok(ai.includes(n), `ai.html shows ${n}`);
// 4. Legal pages: one stable date, summary only
const dates = ['privacy.html', 'terms.html', 'policies.html', 'transparency.html'].map(f => {
  const m = read(f).match(/Last updated:\s*([^·<]+)/); return m && m[1].trim();
});
ok(dates.every(d => d && d === dates[0]), `legal dates identical ${dates}`);
// 5. Robots/sitemap consistency
const robots = read('robots.txt'), sitemap = read('sitemap.xml');
const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map(m => m[1]);
const sitemapPaths = [...sitemap.matchAll(/<loc>https?:\/\/[^<]+?(\/[^<]*)<\/loc>/g)].map(m => m[1]);
for (const p of sitemapPaths) ok(!disallowed.includes(p), `sitemap ${p} not disallowed`);
for (const priv of ['/login', '/signup', '/messages', '/profile', '/settings', '/upload', '/search', '/prelaunch'])
  ok(disallowed.includes(priv) && !sitemapPaths.includes(priv), `private ${priv} disallowed, not in sitemap`);
// 6. Shell v5 markers on shared-shell pages
let shellPages = 0;
for (const f of htmlFiles) {
  const t = read(f);
  if (t.includes('ub-icon-nav')) { shellPages++; ok(t.includes('20261228-uni54'), `${f} shell-v5 cache-bust`); }
}
ok(shellPages >= 50, `shell v5 pages ${shellPages} >= 50`);
// 7. Clean hrefs exhaustive (no .html links in pages)
for (const f of htmlFiles) {
  const hrefs = [...read(f).matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  for (const h of hrefs) ok(!/\.html($|[?#])/.test(h), `${f} clean href ${h}`);
}
// 8. Counts reconcile to canonical catalogue data
global.window = {};
for (const f of ['data/catalogue.js', 'data/eee-curriculum.js', 'data/universities-static.js'])
  eval(read(f)); // eslint-disable-line no-eval
const cat = window.UniBuddy_CATALOGUE, unis = window.UniBuddy_UNIVERSITIES || [];
let aiubDept = 0, aiubProg = 0, aiubCourses = 0;
cat.faculties.forEach(f => {
  aiubDept += (f.departments || []).length;
  (f.programs || []).forEach(p => {
    aiubProg++;
    (p.semesters || []).forEach(s => { aiubCourses += (s.courses || []).length; });
    (p.electives || []).forEach(c => { aiubCourses += Array.isArray(c.courses) ? c.courses.length : (c.title ? 1 : 0); });
    if (p.id === 'bsc-eee' && !(p.semesters || []).length && window.UniBuddy_EEE)
      aiubCourses += window.UniBuddy_EEE.courses.length + (window.UniBuddy_EEE.electives || []).length;
  });
});
let fac = 0, dept = 0, prog = 0, courses = 0, pending = 0;
unis.forEach(u => (u.faculties || []).forEach(f => {
  fac++;
  (f.departments || []).forEach(d => { dept++; (d.programs || []).forEach(p => { prog++; courses += (p.courses || []).length; if (!(p.courses || []).length) pending++; }); });
  (f.programs || []).forEach(p => { prog++; courses += (p.courses || []).length; if (!(p.courses || []).length) pending++; });
}));
const fmt = n => n.toLocaleString('en-US');
const home = read('index.html');
// Uni122: home counts are computed live from canonical data, never
// hard-coded in HTML. Placeholders here, values proven by
// catalogue-totals-check against the same data counted above.
for (const key of ['universities','faculties','departments','programs','courses','pending'])
  ok(home.includes(`<strong data-ub-count="${key}">\u2026</strong>`), `home ${key} dynamic placeholder`);
ok(home.includes('courses listed across all universities'), 'home total courses scope-labelled');
ok(!home.includes(fmt(courses + aiubCourses)), 'home no hard-coded course total');
// Script order: universities data before catalogue renderer on data pages
for (const f of ['courses.html', 'universities.html', 'academic.html']) {
  const t = read(f);
  ok(t.indexOf('universities-static.js') > -1 && t.indexOf('universities-static.js') < t.indexOf('phase1-catalogue.js'),
    `${f} data script order`);
}
// 9. Manifest consistent
const manifest = JSON.parse(read('manifest.webmanifest'));
ok(manifest.start_url === '/' && manifest.scope === '/', 'manifest start_url/scope /');
ok(/accounts not connected yet/i.test(manifest.description), 'manifest honest description');
// 10. Banned vocabulary + honest labels, no production claims
for (const f of publicHtml) {
  const t = read(f);
  ok(!/\b(angel|devil)\b/i.test(t), `${f} banned vocabulary`);
  ok(!/production.ready|live AI is (now )?available|payments? (are )?live/i.test(t), `${f} no production claim`);
}
ok(/not connected/i.test(home), 'home functional honesty label');
// 11. Images: alt present, no generated image reused across pages
const seen = new Map();
for (const f of htmlFiles) {
  for (const m of read(f).matchAll(/<img[^>]+src="(assets\/generated\/[^"]+)"[^>]*>/g)) {
    ok(/alt="[^"]+"/.test(m[0]), `${f} img alt ${m[1]}`);
    if (seen.has(m[1]) && seen.get(m[1]) !== f) ok(false, `image reused ${m[1]} on ${seen.get(m[1])} and ${f}`);
    seen.set(m[1], f);
  }
}
// 12. Build must not require SITE_URL (Vercel deploy blocker)
ok(!/process\.exit\(1\)[\s\S]{0,80}SITE_URL|Set SITE_URL/.test(read('scripts/build-site.cjs')),
  'build defaults SITE_URL');


// 13. Founder phone fixes 2026-12-28: carousel, dropdown, messaging, header icons
ok(read('assets/events-carousel.css').includes('Carousel v5 mobile redesign'), 'mobile carousel v5');
ok(read('assets/site-ui.js').includes('ub-select-portal'), 'dropdown viewport clamp');
ok(!ai.includes('<h1 id="buddy-title">Buddy</h1>'), 'no duplicate Buddy label beside dropdown');
const msgs = read('messages.html');
ok(msgs.includes('ubMsgApp') && msgs.includes('not connected yet') && msgs.includes('same university'), 'messaging preview honest');
ok(disallowed.includes('/messages') && !sitemapPaths.includes('/messages'), 'messages private in robots/sitemap');
for (const f of ['index.html', 'ai.html', 'messages.html']) {
  ok(read(f).includes('ub-buddy-tab-icon'), `${f} canonical Buddy header icon`);
  ok(read(f).includes('ub-icon-tab" href="messages"'), `${f} messages header tab`);
  ok(!read(f).includes('ub-phone-only'), `${f} no duplicate header icons`);
}


// 14. Generalised homepage + dynamic preview context (founder 2026-12-28)
ok(!/AIUB plus 13|Search AIUB/.test(home), 'homepage not AIUB-only framed');
ok(/first pilot university/.test(home), 'AIUB as pilot example only');
const ctxJs = read('assets/user-context.js');
ok(ctxJs.includes('ub-preview-context') && ctxJs.includes('data-ub-context'), 'canonical context model');
ok(/own university|inside .* only/.test(ctxJs), 'context isolation wording');
for (const role of ['student', 'teacher', 'alumni']) ok(ctxJs.includes(role), `context role ${role}`);
for (const f of ['index.html', 'courses.html', 'library.html', 'community.html', 'messages.html', 'ai.html'])
  ok(read(f).includes('user-context.js'), `${f} context connected`);


// 15. Layered composition + creator (founder 2026-12-28 07:14)
for (const role of ['admin', 'basic']) ok(ctxJs.includes(role), `context role ${role}`);
ok(ctxJs.includes('ub-skin-accent') && ctxJs.includes('independent catalogue, not university-confirmed'), 'university skin fallback labelled');
ok(ctxJs.includes('data-plan-section') && ctxJs.includes('plan'), 'plan layer');
const earn = read('earn.html');
for (const s of ['Overview', 'Content', 'Audience and community', 'Earnings', 'Monetisation criteria', 'Creator settings', 'No real money'])
  ok(earn.includes(s), `creator section ${s}`);
ok(read('index.html').includes('ub-icon-tab" href="earn"'), 'creator header tab');
ok(!read('index.html').includes('ub-creator-phone'), 'no duplicate creator header icon');

// 16. Mobile chrome 2026-12-28 07:31: social-pattern icon bars, hide on
// downward scroll, return on upward scroll, UniBuddy brand only.
const chromeJs = read('assets/site-ui.js');
const chromeCss = read('assets/site-polish.css');
for (const marker of ['buildMobileChrome', 'ub-create-btn', 'ub-bottom-item',
  'ub-buddy-bottom-icon', 'ub-chrome-hidden', "matchMedia('(max-width: 760px)')",
  'y <= 8', 'y - anchorY >= 56', 'extremeY - y >= 24', "passive: true"])
  ok(chromeJs.includes(marker), `mobile chrome js ${marker}`);
for (const label of ['Home', 'Courses', 'UniDrive', 'Buddy', 'UniScholar', 'UniVerse', 'UniChat', 'UniStudio', 'Create'])
  ok(chromeJs.includes(`'${label}'`), `bottom bar ${label}`);
ok(chromeJs.includes('assets/brand/buddy-icon-v8.svg'), 'bottom Buddy canonical icon');
ok(chromeCss.includes('html.ub-chrome-hidden .site-header'), 'top bar hides on scroll down');
ok(chromeCss.includes('html.ub-chrome-hidden .bottom-nav'), 'bottom bar hides on scroll down');
ok(chromeCss.includes('env(safe-area-inset-bottom)'), 'safe-area insets');
ok(/prefers-reduced-motion:reduce\)\{\s*\.site-header,\.bottom-nav/.test(chromeCss), 'reduced motion chrome');
ok(!/facebook/i.test(chromeJs + chromeCss), 'no copied Facebook branding in chrome');
for (const f of ['index.html', 'courses.html', 'ai.html', 'messages.html', 'earn.html']) {
  ok(read(f).includes('site-ui.js?v=20261231-uni145'), `${f} mobile chrome js cache-bust`);
  ok(read(f).includes('site-polish.css?v=20261229-uni95'), `${f} mobile chrome css cache-bust`);
}
ok(read('public/assets/site-ui.js') === chromeJs, 'public site-ui parity');
ok(read('public/assets/site-polish.css') === chromeCss, 'public site-polish parity');

// 17. Checker 2026-12-28 07:33: variant flips stabilised, residual naming gone
ok(!read('assets/update.js').includes('Buddy Cascade'), 'no residual Cascade strip link');
ok(read('assets/update.js').includes("'Ask Buddy'"), 'strip link Ask Buddy');
ok(!read('public/assets/update.js').includes('Buddy Cascade'), 'public no residual Cascade');
ok(read('manifest.json') === read('manifest.webmanifest'), 'manifest.json identical, no 404');
ok(read('public/manifest.json') === read('public/manifest.webmanifest'), 'public manifest.json identical');
ok(sitemapPaths.length === 25, `sitemap stable 25 URLs, got ${sitemapPaths.length}`);
for (const f of ['index.html', 'courses.html', 'ai.html', 'messages.html', 'earn.html']) {
  ok(read(f).includes('rel="manifest"'), `${f} manifest linked`);
  ok(read(f).includes('update.js?v=20261228-uni54'), `${f} update cache-bust`);
}
ok(read('assets/events-carousel.css').includes('N-09 anti-ghost'), 'carousel anti-ghost rule');
ok(read('assets/site-polish.css').includes('07:33: floating Buddy'), 'floating Buddy phone size rule');
ok(read('assets/site-polish.css').includes('@media(max-width:380px)'), '360 exact-fit header rule');

// 18. Founder 2026-12-28 07:52: no preview section/banner on homepage only
ok(!home.includes('preview-notice'), 'homepage no preview banner block');
ok(!home.includes('Preview as'), 'homepage no Preview-as section markup');
ok(read('assets/user-context.js').includes('no preview section on any page'), 'panel excluded everywhere');
ok(home.includes('© UniBuddy') && !home.includes('© UniBuddy · Preview'), 'homepage footer small print honest');
ok(read('ai.html').includes('Chat not connected yet'), 'Buddy honesty remains');
ok(read('messages.html').includes('not connected yet'), 'messaging honesty remains');
ok(read('earn.html').includes('No real money'), 'creator honesty remains');
ok(!read('courses.html').includes('preview-notice'), 'courses no preview banner');

// 19. Founder 2026-12-28 07:55: no preview framing on any public page
for (const f of htmlFiles) {
  const t = read(f);
  ok(!t.includes('preview-notice'), `${f} no preview banner`);
  ok(!t.includes('Preview as'), `${f} no Preview-as section`);
  ok(!/early preview/i.test(t), `${f} no early-preview framing`);
}
ok(read('assets/user-context.js').includes('no preview section on any page'), 'panel removed everywhere');
ok(read('ai.html').includes('Chat not connected yet'), 'Buddy not-connected remains');
ok(read('messages.html').includes('not connected yet'), 'messaging not-connected remains');
ok(read('earn.html').includes('No real money'), 'creator no-real-money remains');
ok(read('privacy.html').includes('not connected yet'), 'legal honesty remains');

// 20. Founder 2026-12-28 07:59: mobile Buddy icon fills circle, safe inset
ok(read('assets/site-polish.css').includes('07:59: mobile Buddy'), 'buddy icon phone rule');
ok(read('assets/site-polish.css').includes('background-size:175%'), 'buddy icon zoom fills circle');
ok(read('assets/site-ui.js').includes('ub-buddy-bottom-icon'), 'bottom buddy icon span');


// 21. Founder 2026-12-28 20:57 + 21:15: canonical spelling is
// UniScholar (one word) everywhere public, stable, never flips
// back to the spaced form. Checker P2 variant-flip guard.
for (const f of htmlFiles) ok(!read(f).includes('Uni Scholar'), `${f} no spaced Uni Scholar`);
for (const f of fs.readdirSync(path.join(root, 'assets')).filter(f => /\.(js|css)$/.test(f)))
  ok(!read('assets/' + f).includes('Uni Scholar'), `assets/${f} no spaced Uni Scholar`);
ok(read('scholar.html').includes('UniScholar'), 'scholar.html canonical UniScholar');
ok(read('assets/site-ui.js').includes("'UniScholar'"), 'shell canonical UniScholar');
// 22. Founder 2026-12-28 21:05 uni44: sticky footer, short pages
// never let the footer float up from its bottom placement.
const polish = read('assets/site-polish.css');
ok(polish.includes('uni44: short pages'), 'uni44 sticky footer rule');
ok(polish.includes('body{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh'), 'body full-height column');
ok(polish.includes('body>footer,body>.site-footer{margin-top:auto'), 'footer pushed to bottom');


// 23. Founder 2026-12-28 21:18 uni45: exact casing UniScholar
// everywhere including kickers, back button relevant pages.
for (const f of htmlFiles) ok(!read(f).includes('UNISCHOLAR'), `${f} no all-caps UniScholar`);
ok(polish.includes('.ub-scholar-hero .section-kicker{text-transform:none!important'), 'kicker exact casing');
ok(polish.includes('.ub-back-btn'), 'back button style');
ok(read('assets/site-ui.js').includes('initBackButton'), 'back button init');
ok(read('assets/site-ui.js').includes("'Back to UniScholar'"), 'citations back to UniScholar');


// 24. Founder 2026-12-28 21:22 uni46: Buddy chat side menu
// precise place, full-height left drawer above chrome.
ok(polish.includes('body>.ub-buddy-rail{display:flex!important'), 'buddy rail precise place');
ok(polish.includes('z-index:140!important'), 'buddy rail above header and dock');
ok(read('assets/buddy-app.js').includes('placeRail'), 'buddy rail portal');


// 25. Founder 2026-12-28 21:26 uni47: footer column order
// Study, You, UniVerse, Support on mobile and desktop.
for (const f of htmlFiles) {
  const heads = [...read(f).matchAll(/<div class="ub-footer-col"><h3>(Study|You|UniVerse|Support)<\/h3>/g)].map(m => m[1]);
  if (heads.length) ok(heads.join(',') === 'Study,You,UniVerse,Support', `${f} footer order ${heads}`);
}


// 26. Founder 2026-12-28 21:30 uni48: empty pending message centred.
ok(polish.includes('.ub-empty-message{grid-column:1/-1!important;justify-self:center'), 'empty message centred');
ok(read('assets/hierarchy.js').includes('panel ub-empty-message'), 'hierarchy empty message class');
ok(read('assets/phase1-catalogue.js').includes('panel ub-empty-message'), 'catalogue empty message class');

// 27. Founder correction 2026-12-28 21:42 uni50: Buddy side
// menu opens from restored 3-dash; 3-dot opens settings menu.
ok(read('ai.html').includes('ub-rail-trigger'), 'buddy 3-dash trigger');
ok(read('ai.html').includes('aria-label="Open Buddy menu">☰'), 'buddy 3-dash opens side menu');
ok(read('ai.html').includes('data-open-settings aria-label="Open Buddy settings">•••'), 'buddy 3-dot opens settings');
ok(!read('ai.html').includes('aria-label="Open Buddy menu">•••'), 'buddy 3-dot does not open side menu');
ok(read('assets/buddy-workspace.css').includes('uni50: restored 3-dash'), 'anchored rail rule');
ok(read('assets/buddy-workspace.css').includes('transform-origin:var(--ub-rail-origin-x'), 'rail origin at 3-dash trigger');
ok(read('assets/buddy-app.js').includes('anchorRail'), 'rail anchor js');
ok(read('assets/brand/uni-scholar-icon.svg').includes('data-design="unischolar-v2"'), 'unischolar icon v2');
ok(!read('assets/brand/uni-scholar-icon.svg').includes('M48 15'), 'unischolar icon no old cap');

console.log(`phase1-invariants: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);

// 28. Founder 2026-12-28 21:49 uni54: Creator studio workspace.
// Tabs, planner, estimator and honest no-real-money status stay.
for (const s of ['ubcs-tab-overview', 'ubcs-tab-planner', 'ubcsIdeaForm',
  'ubcsEstimate', 'Sample data', 'Payments not connected',
  'assets/creator-studio.css', 'assets/creator-studio.js'])
  ok(earn.includes(s), `creator studio ${s}`);
ok(read('assets/creator-studio.js').includes('No real money'), 'creator studio honesty in script');
ok(!/angel|devil/i.test(earn), 'creator studio banned vocabulary clean');

// 29. Founder 2026-12-28 21:57 uni54: creator buttons fit screen,
// no scrolling tab row; goal, best time, templates, copy plan.
for (const s of ['ubcs-tab-icon', 'ubcsGoalPlus', 'Suggested posting windows',
  'Kind reply templates', 'ubcsCopyPlan', 'aria-label="Creator settings" title="Settings"><span class="ubcs-tab-icon"'])
  ok(earn.includes(s), `creator fit ${s}`);
ok(read('assets/creator-studio.css').includes('grid-template-columns:repeat(12,minmax(0,1fr))'), 'creator tabs fit grid');
ok(!read('assets/creator-studio.css').includes('.ubcs-tabs{display:flex;gap:8px;overflow-x:auto') || read('assets/creator-studio.css').includes('.ubcs-tabs{display:grid'), 'creator tabs no scroll row');
console.log(`phase1-invariants final: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);

// 30. Founder 2026-12-28 22:16 uni54: creator suggested features +
// WriteBuddy Integrity Studio, tiered honestly, on-device only.
for (const s of ['Creator health centre','Course demand in your university','ubcsCalendar','ubcsCreateBtn','ubcsExportContent','Accessibility checklist','Series and playlists','Illustration only'])
  ok(earn.includes(s), `creator uni54 ${s}`);
const integ = read('integrity.html');
for (const s of ['WriteBuddy Integrity Studio','Text never leaves this device','Tier 1','Tier 2','Tier 3','never a verdict','assets/integrity-studio.js'])
  ok(integ.includes(s), `integrity studio ${s}`);
ok(sitemapPaths.includes('/integrity'), 'integrity in sitemap');
ok(read('assets/integrity-studio.js').includes('nothing was sent') || read('assets/integrity-studio.js').includes('Nothing was sent'), 'integrity honesty in script');
ok(!/angel|devil/i.test(integ), 'integrity banned vocabulary clean');
console.log(`phase1-invariants uni54: ${checks - failures}/${checks} checks passed`);
if (failures) process.exit(1);
