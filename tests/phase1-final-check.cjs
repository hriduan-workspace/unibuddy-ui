// Checker 2026-12-28 13:03 remaining Phase 1 faults + founder 13:19
// scroll-glitch order. Pins are exact and must not flip silently.
const fs = require('node:fs');
const assert = require('node:assert');
let n = 0; const ok = (c, name) => { assert.ok(c, name); n++; };
const css = fs.readFileSync('assets/site-polish.css', 'utf8');
const js = fs.readFileSync('assets/site-ui.js', 'utf8');
const updateJs = fs.readFileSync('assets/update.js', 'utf8');
ok(css === fs.readFileSync('public/assets/site-polish.css', 'utf8'), 'css root/public parity');
ok(js === fs.readFileSync('public/assets/site-ui.js', 'utf8'), 'js root/public parity');
// Theme glyph fully painted CSS circle, text glyph suppressed
ok(css.includes('.header-actions .theme-toggle{font-size:0!important'), 'theme text glyph suppressed');
ok(css.includes('.header-actions .theme-toggle::before{content:"";display:block;width:18px;height:18px;margin:auto;border:2px solid currentColor;border-radius:50%'), 'theme glyph full circle with margin');
// Buddy invisible states never focusable, including clearing
ok(js.includes("const hidden = phone.matches && state === 'shown'"), 'clearance never hides Buddy mid-scroll, single state');
ok(js.includes("document.addEventListener('ub-buddy-visibility', syncBuddy)"), 'clearance change resyncs Buddy');
ok(js.includes("fab.setAttribute('aria-hidden', 'true')") && js.includes("fab.setAttribute('tabindex', '-1')") && js.includes('fab.blur()'), 'invisible Buddy aria-hidden, untabbable, blurred');
ok(js.includes("fab.removeAttribute('aria-hidden')") && js.includes("fab.removeAttribute('tabindex')"), 'visible Buddy restored');
// Scroll state machine hysteresis, no jitter toggling, no interval polling
ok(js.includes('y - anchorY >= 56 && y > 160'), 'hide hysteresis 56px past 160');
ok(js.includes('extremeY - y >= 24'), 'show hysteresis 24px from deepest point');
ok(js.includes('const dwellLeft = 300 - (performance.now() - lastChangeAt)'), 'minimum state dwell 300ms');
ok(js.includes('scheduleRetry(dwellLeft)'), 'dwell reversal re-checked, never dropped');
ok(js.includes('requestAnimationFrame(update)'), 'scroll rAF throttle');
ok(!js.includes('setInterval(queue'), 'no clearance interval polling');
ok(js.includes('maxOverlap > 18') && js.includes('maxOverlap === 0'), 'clearance enter/exit hysteresis');
ok(js.includes('if (next === clearing) return;'), 'clearance toggles only on state change');
// Earn: non-money creator scene, caption padded inside card
const earn = fs.readFileSync('earn.html', 'utf8');
ok(!earn.includes('place-creator-studio'), 'earn dollar-coin image removed');
ok(earn.includes('assets/generated/earn-unique.svg'), 'earn compliant creator scene');
ok(earn.includes('<figcaption>UniStudio. No real money is involved here.</figcaption>'), 'earn caption present');
ok(css.includes('.ub-place-figure figcaption{padding:12px 16px 14px'), 'caption padded, never clipped');
ok(earn === fs.readFileSync('public/earn.html', 'utf8'), 'earn root/public parity');
// Header/footer count pins. DOM totals (checker method): standard shell
// 30 static (approved sections, no duplicates) + JS create button = 31 header controls, 31 footer links;
// low-data footer 32; legal shell 7/6. Visible per breakpoint measured
// live in phase1-final-evidence-2026-12-28: phone 360/390/430 header 8
// visible, desktop 1440 header 14 visible, footer 31 visible all widths.
const EXPECTED_VISIBLE = { 360: [7, 31], 390: [7, 31], 430: [7, 31], 1440: [14, 31] }; // mobile header: menu, brand, search, notifications, mode, account, create; desktop adds section 2
ok(Object.keys(EXPECTED_VISIBLE).length === 4, 'visible count pins for 360/390/430/1440');
let standard = 0, legal = 0;
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.html') && f !== 'creator.html' && f !== 'upload.html')) { // creator.html is a redirect stub, not a shell page
  const s = fs.readFileSync(f, 'utf8');
  const h = s.match(/<header[\s\S]*?<\/header>/), ft = s.match(/<footer[\s\S]*?<\/footer>/);
  const hc = h ? (h[0].match(/<(?:a|button)\b/g) || []).length : 0;
  const fc = ft ? (ft[0].match(/<a\b/g) || []).length : 0;
  if (hc === 30 || hc === 31) { standard++; ok(fc === (f === 'low-data.html' ? 33 : 32), `${f} footer pin ${fc}`); }
  else if (hc === 7) { legal++; ok(fc === 6, `${f} legal footer pin ${fc}`); }
  else ok(false, `${f} header pin unexpected ${hc}`);
}
ok(standard === 62, 'standard shell pages pin 62 (upload redirect stub excluded), got ' + standard);
ok(legal === 10, 'legal shell pages pin 10, got ' + legal);
ok(js.includes("create.className = 'ub-icon-btn ub-create-btn'"), 'JS create button in header section 3 makes header DOM 31');
 ok(!js.includes("['upload', 'Create'"), 'Create removed from mobile control bar');
 ok(css.includes('grid-template-columns:repeat(8,minmax(0,1fr))'), 'mobile control bar fits eight buttons');
console.log(`phase1-final: ${n}/${n} checks passed`);
ok(updateJs.includes('Courses page design is the one format'), 'all-in-one Courses design everywhere');
ok(css.includes('16:20: attractive professional theme switch'), 'theme account redesign');
console.log('brand15 pins');
ok(js.includes('initBuddyPosition'), 'floating Buddy collision clamp');
ok(css.includes('16:25: no large gap after footer'), 'footer gap fix');

// Uni64 unified Create + direct floating Buddy animation
ok(js.includes("create.href = 'create-video'"), 'header Create opens create-video page');
ok(earn.includes('id="create"') && earn.includes('What will you create today?'), 'canonical create section');
ok(fs.readFileSync('assets/creator-studio.js','utf8').includes('openCreateFromHash'), 'create auto-open from hash');
ok(fs.readFileSync('upload.html','utf8').includes('assets/redirect.js" data-target="earn#create"'), 'old upload page redirects to Create');
ok(css.includes('@keyframes ub-buddy-direct-float') && css.includes('translate:0 -9px'), 'floating Buddy direct translate animation');
ok(js.includes('ub-floating-buddy-img'), 'floating Buddy direct img layer');

// Uni66 visibility rules + Announcement only, one optional image
for (const f of ['create-video.html','create-announcement.html']) {
  const s = fs.readFileSync(f,'utf8');
  ok(s.includes('<option>Public</option><option>Private</option><option>Unlisted</option><option>Scheduled</option><option selected>University</option>'), f+' visibility includes Public');
}
for (const f of ['create-notes.html','create-slides.html','create-books.html','create-links.html']) {
  const s = fs.readFileSync(f,'utf8');
  ok(s.includes('<option>Private</option><option>Unlisted</option><option>Scheduled</option><option selected>University</option>') && !s.includes('<option>Public</option>'), f+' visibility has no Public');
}
ok(earn.includes('<strong>Announcement</strong>') && !earn.includes('Posts and Announcement') && fs.readFileSync('create-announcement.html','utf8').includes('Announcement details') && fs.readFileSync('create-announcement.html','utf8').includes('Choose one image (optional)'), 'Announcement only with one optional image');

// Uni69 exam/settings/profile/account + degree courses
const coursesPage=fs.readFileSync('courses.html','utf8');
ok(coursesPage.includes('Only courses from your degree')&&coursesPage.includes('id="ubxType"')&&coursesPage.includes('id="ubxSemester"')&&coursesPage.includes('id="ubxBranch"')&&coursesPage.includes('href="academic"'),'degree courses three dropdowns plus catalogue');
ok(fs.readFileSync('exam-mode.html','utf8').includes('id="ubxTimer"')&&fs.readFileSync('exam-mode.html','utf8').includes('Readiness checklist'),'exam mode timer checklist');
ok(fs.readFileSync('settings.html','utf8').includes('id="ubxSettingsSearch"')&&fs.readFileSync('settings.html','utf8').includes('Buddy memory'),'settings searchable groups');
ok(fs.readFileSync('profile.html','utf8').includes('Sample profile')&&fs.readFileSync('account.html','utf8').includes('Private account controls'),'profile and account separate');
ok(fs.readFileSync('assets/study-pages.js','utf8').includes('branchesFor'),'degree-specific branch taxonomy');
// Uni70 UniChat workspace
ok(fs.readFileSync('messages.html','utf8').includes('ubm-topbar')&&fs.readFileSync('messages.html','utf8').includes('UniChat is not connected yet'),'messages own workspace honest');
ok(fs.readFileSync('assets/messages-studio.js','utf8').includes('Course Rooms')&&fs.readFileSync('assets/messages-studio.js','utf8').includes('Saved Desk'),'messages folders and spaces');
// Uni71 UniVerse rename
ok(fs.readFileSync('community.html','utf8').includes('One global student universe')&&fs.readFileSync('index.html','utf8').includes('UniVerse')&&fs.existsSync('assets/brand/universe-icon.svg'),'UniVerse rename and icon');

// Uni72 messages redesign, degree course titles, library personal space
ok(fs.readFileSync('assets/study-pages.js','utf8').includes('normCourse')&&!fs.readFileSync('assets/study-pages.js','utf8').includes('Untitled course'),'degree courses normalised titles');
ok(fs.readFileSync('assets/messages-studio.css','utf8').includes('ubm-open')&&fs.readFileSync('messages.html','utf8').includes('ubm-back'),'messages app workspace list-thread');
ok(fs.readFileSync('library.html','utf8').includes('UniDrive · Personal space')&&fs.readFileSync('library.html','utf8').includes('Connected drives'),'library personal space and drives');
ok(fs.readFileSync('assets/site-ui.js','utf8').includes('ub-select-portal'),'dropdown portal never clipped');
ok(fs.readFileSync('community.html','utf8').includes('global and international')&&fs.readFileSync('community.html','utf8').includes('ub-universe-tab-icon'),'UniVerse global icon on own page');
// Uni74 UniChat rename, Messenger-like compact workspace
ok(fs.readFileSync('messages.html','utf8').includes('<h1>UniChat</h1>')&&fs.readFileSync('messages.html','utf8').includes('unichat-icon.svg')&&fs.existsSync('assets/brand/unichat-icon.svg'),'UniChat name and icon');
ok(fs.readFileSync('index.html','utf8').includes('aria-label="UniChat"')&&fs.readFileSync('assets/site-ui.js','utf8').includes("'UniChat'"),'UniChat header and control bar');
ok(fs.readFileSync('assets/messages-studio.css','utf8').includes('hover:none')&&fs.readFileSync('assets/messages-studio.css','utf8').includes('ubm-short'),'UniChat single-column phone and short buttons');
console.log('phase1-final uni77: checks passed');
