'use strict';
/* Founder 29 Dec 2026 18:01: Exam mode stays in Study where it was,
   one more relevant You button (My requests), footer icons correct,
   side menu mirrors footer columns exactly: same buttons, same
   order, same icons. Checked root and public. */
const assert = require('assert'); const fs = require('fs'); const glob = require('fs').readdirSync;
let n = 0; const ok = (cond, m) => { assert(cond, m); n++; };

const footerCols = {
  Study: [['Home','./'],['Courses','courses'],['UniDrive','library'],['UniScholar','scholar'],
    ['Citations','cite'],['Listed Institutions','universities'],['Faculties','faculties'],
    ['Academic catalogue','academic'],['Exam mode','exam-mode']],
  You: [['Dashboard','dashboard'],['Saved','saved'],['My requests','request-board'],
    ['Create','create-video'],['UniStudio','earn'],['Notifications','notifications'],
    ['Profile','profile'],['Account','login'],['Settings','settings']],
  UniVerse: [['UniVerse','community'],['UniChat','messages'],['Videos','videos'],
    ['Events','events'],['Alumni and mentors','alumni'],['Ask Buddy','ai']],
  Support: [['Help','help'],['Report an issue','report'],['Launch checklist','prelaunch'],
    ['Shortcuts','shortcuts'],['Welcome','welcome'],['Search','search']],
};
// Static HTML carries every footer button except the three site-ui.js
// inserts (Home in Study, UniStudio and Account in You).
const jsInserted = new Set(['./', 'earn', 'login']);
for (const prefix of ['', 'public/']) {
  const pages = glob(prefix || '.').filter(f => f.endsWith('.html'));
  let footerPages = 0;
  for (const page of pages) {
    const html = fs.readFileSync(prefix + page, 'utf8');
    if (!html.includes('ub-footer-col')) continue;
    footerPages++;
    for (const [col, items] of Object.entries(footerCols)) {
      const seg = html.split(`<h3>${col}</h3>`)[1];
      ok(seg, `${prefix}${page} footer column ${col}`);
      const body = seg.split('</div>')[0];
      let last = -1;
      for (const [label, href] of items) {
        if (jsInserted.has(href) && col !== 'UniVerse') continue;
        const needle = `<a href="${href}">${label}</a>`;
        const i = body.indexOf(needle);
        ok(i > last, `${prefix}${page} ${col} has ${label} in order`);
        last = i;
      }
    }
    ok(!html.split('<h3>You</h3>')[1].split('</div>')[0].includes('exam-mode'),
      `${prefix}${page} Exam mode not under You`);
  }
  ok(footerPages >= 60, `${prefix}footer pages ${footerPages}`);

  const js = fs.readFileSync(prefix + 'assets/site-ui.js', 'utf8');
  // Drawer groups mirror footer: same labels, hrefs, order, icons.
  const drawer = {
    Study: [['Home','./','homeimg'],['Courses','courses','coursesimg'],['UniDrive','library','uniarchiveimg'],
      ['UniScholar','scholar','scholarimg'],['Citations','cite','cite'],['Listed Institutions','universities','uni'],
      ['Faculties','faculties','grid'],['Academic catalogue','academic','list'],['Exam mode','exam-mode','exam']],
    You: [['Dashboard','dashboard','dash'],['Saved','saved','save'],['My requests','request-board','inbox'],
      ['Create','create-video','createimg'],['UniStudio','earn','uniforgeimg'],['Notifications','notifications','notificationsimg'],
      ['Profile','profile','user'],['Account','login','accountimg'],['Settings','settings','gear']],
    UniVerse: [['UniVerse','community','universeimg'],['UniChat','messages','unichatimg'],['Videos','videos','video'],
      ['Events','events','cal'],['Alumni and mentors','alumni','heart'],['Ask Buddy','ai','buddyimg']],
    Support: [['Help','help','help'],['Report an issue','report','flag'],['Launch checklist','prelaunch','check'],
      ['Shortcuts','shortcuts','bolt'],['Welcome','welcome','wave'],['Search','search','searchimg']],
    Legal: [['Privacy','privacy','shield'],['Terms','terms','doc'],['Policies','policies','scale'],
      ['Transparency','transparency','layers']],
  };
  for (const [col, items] of Object.entries(drawer)) {
    const line = js.split('\n').find(l => l.includes(`['${col}', [`));
    ok(line, `${prefix}drawer group ${col}`);
    let last = -1;
    for (const [label, href, icon] of items) {
      const needle = `['${label}','${href}','${icon}']`;
      const i = line.indexOf(needle);
      ok(i > last, `${prefix}drawer ${col} ${label} exact icon in order`);
      last = i;
      // Footer icon map agrees with drawer icon for the same href.
      const map = js.match(/const footerIcons = \{([^}]*)\}/)[1];
      const key = href.includes('-') || href.includes('#') || href === './' ? `'${href}'` : href;
      ok(map.includes(`${key}:'${icon}'`), `${prefix}footer icon for ${href} is ${icon}`);
    }
  }
  ok(js.includes("inbox:'M22 12h-6"), `${prefix}inbox icon path defined`);
  // No two different buttons share one icon inside a column.
  for (const [col, items] of Object.entries(drawer)) {
    const icons = items.map(i => i[2]);
    ok(new Set(icons).size === icons.length, `${prefix}${col} icons all distinct`);
  }
}

// Founder footer Create order: header, footer and drawer Create share
// one destination (create-video) and one icon, on every page.
for (const prefix of ['', 'public/']) {
  const js = fs.readFileSync(prefix + 'assets/site-ui.js', 'utf8');
  ok(js.includes("create.href = 'create-video'"), `${prefix}header Create destination create-video`);
  ok(js.includes("['Create','create-video','createimg']"), `${prefix}drawer Create matches header destination`);
  ok(js.includes("'create-video':'createimg'"), `${prefix}footer Create matches header destination`);
  ok((js.match(/assets\/brand\/create-icon\.svg\?v=20261229-uni77/g) || []).length >= 3,
    `${prefix}header footer drawer share the Create icon`);
  ok(!js.includes("['Create','earn#create'") && !js.includes("'earn#create':'upload'"),
    `${prefix}no stale Create destination in site-ui`);
  for (const page of glob(prefix || '.').filter(f => f.endsWith('.html'))) {
    const html = fs.readFileSync(prefix + page, 'utf8');
    ok(!html.includes('<a href="earn#create">Create</a>'), `${prefix}${page} footer Create not earn#create`);
    ok(!/<a href="help">\s*Help\s*<\/a>\s*<a href="earn#create">\s*Create\s*<\/a>/.test(html),
      `${prefix}${page} menu Create not earn#create`);
    if (html.includes('site-ui.js')) ok(html.includes('site-ui.js?v=20261231-uni145'),
      `${prefix}${page} site-ui cache-bust uni121`);
  }
}

console.log(`footer-drawer-check PASS ${n}/${n}`);
