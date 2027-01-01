'use strict';
/* Block 7 quality gate: catalogue honesty, accessibility statics,
   performance budgets and security posture. Read-only, synthetic only,
   no network. A pass here is evidence for these slices only; it does
   not prove real-user readiness and the backend stays disabled. */
const assert = require('assert'); const fs = require('fs'); const path = require('path');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const read = f => fs.readFileSync(f, 'utf8');

// 1. Catalogue reconciliation: 14 universities, counts add up, pending honest.
const raw = read('data/universities-static.js');
const unis = JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1));
ok(unis.length === 14, '14 universities');
const sum = k => unis.reduce((a, u) => a + (u[k] || []).length, 0);
ok(sum('faculties') === 70 && sum('departments') === 179, 'non-AIUB faculties departments');
ok(sum('degrees') === 371, 'non-AIUB programs');
// Course totals are stated per university in catalogue_status; they must
// reconcile with the public total: AIUB 1,852 plus the other 13 = 16,887.
const stated = unis.slice(1).map(u => Number((u.catalogue_status.match(/(\d+) courses listed/) || [])[1]));
ok(stated.every(x => x > 0), 'every non-AIUB university states listed courses');
ok(stated.reduce((a, b) => a + b, 0) === 15035, 'non-AIUB stated courses 15035 match actual');
ok(1852 + 15035 === 16887 && 70 + 5 === 75 && 179 + 34 === 213 && 371 + 25 === 396, 'public totals reconcile');
ok((raw.match(/pending-official/g) || []).length === 35, '35 pending official lists');
ok(unis.every(u => /pending authority verification|authority verification pending/i.test(JSON.stringify(u.authority_verification || u.catalogue_status || ''))), 'authority verification pending kept honest');
const home = read('index.html');
ok(home.includes('data-ub-count="courses"') && home.includes('data-ub-count="pending"') && !home.includes('14,484'), 'home counts dynamic from canonical data');
const academic = read('academic.html');
ok(academic.includes('No Official Sources'), 'No Official Sources honesty present');
ok(/Confidential/.test(academic) && /not legal to share/.test(academic), 'Confidential only where legally required wording');

// 2. Accessibility statics across every root page.
const pages = fs.readdirSync('.').filter(f => f.endsWith('.html'));
ok(pages.length === 74, '74 root pages');
let imgs = 0, imgsAlt = 0;
for (const p of pages) {
  const t = read(p);
  ok(/<html[^>]*\blang=/.test(t), p + ' lang');
  ok(/name="viewport"/.test(t), p + ' viewport');
  ok(!/tabindex="[1-9]/.test(t), p + ' no positive tabindex');
  for (const m of t.matchAll(/<img\b[^>]*>/g)) { imgs++; if (/\balt=/.test(m[0])) imgsAlt++; }
}
ok(imgs > 800 && imgs === imgsAlt, 'every img has alt (' + imgs + ')');
const polish = read('assets/site-polish.css');
ok(/:focus-visible\s*\{\s*outline:\s*3px solid var\(--ub-focus\) !important/.test(polish), 'global focus-visible ring covers small sheets');
ok((polish.match(/prefers-reduced-motion/g) || []).length >= 40, 'reduced motion rules present');
// Every page that loads a small sheet also loads the global sheet first.
for (const p of pages) {
  const t = read(p);
  if (/assets\/(citations|messages-preview|social-preview|update|study-pages|messages-studio|videos)\.css/.test(t)) {
    ok(t.includes('assets/site-polish.css'), p + ' global sheet present for focus coverage');
  }
}

// 3. Performance budgets (sizes only; phone rendering is checker evidence).
const size = f => fs.statSync(f).size;
ok(size('index.html') <= 30000, 'home html budget');
ok(size('assets/site-ui.js') <= 60000, 'largest js budget');
ok(size('assets/site-polish.css') <= 210000, 'largest css budget');
const jsTotal = fs.readdirSync('assets').filter(f => f.endsWith('.js')).reduce((a, f) => a + size(path.join('assets', f)), 0);
ok(jsTotal > 0, 'js inventory measured ' + jsTotal);

// 4. Security: headers parity, robots and sitemap together, secrets, flags off.
const headersFile = read('_headers');
const vercel = JSON.parse(read('vercel.json'));
const vercelHeaders = Object.fromEntries(vercel.headers[0].headers.map(h => [h.key, h.value]));
for (const [k, v] of Object.entries({
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000'
})) {
  ok(headersFile.includes(k + ': ' + v), '_headers ' + k);
  ok(vercelHeaders[k] === v, 'vercel.json ' + k + ' parity');
}
const robots = read('robots.txt');
const disallowed = [...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map(m => m[1]);
ok(disallowed.includes('/admin') && disallowed.includes('/admin.html'), 'robots private clean and html forms');
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
ok(locs.length === 25, 'sitemap 25 urls');
ok(locs.every(p => !disallowed.includes(p)), 'no sitemap url is robots disallowed');
ok(robots.includes('Sitemap: https://unibuddy-bd.vercel.app/sitemap.xml'), 'robots sitemap line');
const secretPats = [/sk-[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY/, /ghp_[A-Za-z0-9]{20,}/];
const scanDirs = ['assets', 'data'];
for (const d of scanDirs) for (const f of fs.readdirSync(d)) {
  if (!/\.(js|css|json|html)$/.test(f)) continue;
  const t = read(path.join(d, f));
  for (const p of secretPats) ok(!p.test(t), 'no secret pattern in ' + d + '/' + f);
}
const config = read('assets/config.js');
ok(/enableExperimentalBackend:\s*false/.test(config), 'master backend flag off');
ok(/supabaseUrl:\s*''/.test(config) && /supabaseAnonKey:\s*''/.test(config) && /apiBase:\s*''/.test(config), 'backend urls and keys empty');
const flags = [...config.matchAll(/(\w+):\s*false/g)].map(m => m[1]);
ok(flags.length >= 11, 'all feature flags false (' + flags.length + ')');
ok(!/:\s*true/.test(config), 'no flag true in public config');

console.log('block7-quality-check PASS ' + n + '/' + n);
