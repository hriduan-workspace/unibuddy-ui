const fs = require('node:fs');
const path = require('node:path');

const publicDir = path.resolve(__dirname, '../public');
const rootDir = path.resolve(__dirname, '..');
const rawSiteUrl = process.env.SITE_URL || process.env.PUBLIC_SITE_URL || 'https://unibuddy-bd.vercel.app';

const siteUrl = rawSiteUrl || 'http://localhost:8765';
let base;
try {
  base = new URL(siteUrl);
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== '/') throw new Error();
  if (base.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw new Error();
} catch {
  console.error('SITE_URL must be an origin such as https://unibuddy.example (HTTPS in production).');
  process.exit(1);
}
const origin = base.origin;

// Only substantive, intentionally public pages belong in search results.
const publicRoutes = ["/", "/welcome", "/courses", "/library", "/scholar", "/cite", "/integrity", "/universities", "/faculties", "/community", "/ai", "/videos", "/alumni", "/events", "/ambassadors", "/help", "/privacy", "/terms", "/policies", "/transparency", "/brand", "/academic", "/shortcuts", "/low-data", "/exam-mode"];
const xmlEscape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...publicRoutes.map(route => `  <url><loc>${xmlEscape(new URL(route, origin).toString())}</loc></url>`),
  '</urlset>',
  ''
].join('\n');
const robots = [
  'User-agent: *',
  'Allow: /',
  ...['/admin', '/admin-money', '/login', '/signup', '/reset-password', '/verify-email', '/dashboard', '/messages', '/notifications', '/profile', '/settings', '/saved', '/file-viewer', '/post', '/report', '/upload', '/earn', '/create-video', '/create-notes', '/create-slides', '/create-books', '/create-links', '/create-announcement', '/search', '/prelaunch', '/account', '/storage', '/api/', '/admin.html', '/admin-money.html', '/login.html', '/signup.html', '/reset-password.html', '/verify-email.html', '/dashboard.html', '/messages.html', '/notifications.html', '/profile.html', '/settings.html', '/saved.html', '/file-viewer.html', '/post.html', '/report.html', '/upload.html', '/earn.html', '/create-video.html', '/create-notes.html', '/create-slides.html', '/create-books.html', '/create-links.html', '/create-announcement.html', '/search.html', '/prelaunch.html'].map(route => `Disallow: ${route}`),
  `Sitemap: ${origin}/sitemap.xml`,
  ''
].join('\n');

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
fs.writeFileSync(path.join(rootDir, 'sitemap.xml'), sitemap);
fs.writeFileSync(path.join(rootDir, 'robots.txt'), robots);

const routeNames = fs.readdirSync(publicDir)
  .filter(name => name.endsWith('.html') && name !== '404.html')
  .map(name => name.slice(0, -5))
  .sort();
// Cloudflare Pages serves extensionless clean URLs natively and
// redirects .html URLs to them. Rewriting /ai to /ai.html here makes
// Pages canonicalise the destination back to /ai, a self-redirect
// loop on every subroute, so _redirects must carry only the one
// rule Pages cannot infer. The build must also keep /creator: a
// hand-edited _redirects is overwritten by this generator.
const redirectRules = [
  '/creator /earn 302',
  '/upload /earn#create 302',
  '/upload.html /earn#create 302',
  ''
].join('\n');
fs.writeFileSync(path.join(publicDir, '_redirects'), redirectRules);
fs.writeFileSync(path.join(rootDir, '_redirects'), redirectRules);

const securityHeaders = [
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['X-Frame-Options', 'DENY'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=()'],
  ['Strict-Transport-Security', 'max-age=31536000'],
  ['Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://api.crossref.org https://api.openalex.org https://openlibrary.org; media-src 'self' blob:; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"]
];
const netlifyHeaders = ['/*', ...securityHeaders.map(([name, value]) => `  ${name}: ${value}`), ''].join('\n');
fs.writeFileSync(path.join(publicDir, '_headers'), netlifyHeaders);
fs.writeFileSync(path.join(rootDir, '_headers'), netlifyHeaders);
// RFC 9116 security contact. URL only, no invented email; founder supplies a
// real security mailbox before launch.
const securityTxt = [
  `Contact: ${origin}/security`,
  'Expires: 2027-06-30T00:00:00.000Z',
  `Canonical: ${origin}/.well-known/security.txt`,
  'Preferred-Languages: en, bn',
  ''
].join('\n');
for (const dir of [publicDir, rootDir]) {
  fs.mkdirSync(path.join(dir, '.well-known'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.well-known', 'security.txt'), securityTxt);
}

const vercelConfig = {
  buildCommand: 'npm run build',
  outputDirectory: 'public',
  framework: null,
  headers: [{
    source: '/(.*)',
    headers: securityHeaders.map(([key, value]) => ({ key, value }))
  }],
  redirects: [
    { source: '/creator', destination: '/earn', permanent: false },
    { source: '/upload', destination: '/earn#create', permanent: false },
    { source: '/upload.html', destination: '/earn#create', permanent: false },
    { source: '/index.html', destination: '/', permanent: true },
    ...routeNames.filter(name => name !== 'index' && name !== 'creator' && name !== 'upload').map(name => ({ source: `/${name}.html`, destination: `/${name}`, permanent: true }))
  ],
  rewrites: [
    { source: '/', destination: '/index.html' },
    ...routeNames.filter(name => name !== 'index' && name !== 'creator' && name !== 'upload').map(name => ({ source: `/${name}`, destination: `/${name}.html` }))
  ]
};
// Guard: every sitemap route must resolve through a clean-route rewrite
// to a real page, so a linked public page can never ship as a 404 with a
// stale sitemap again (uni54 /integrity).
for (const route of publicRoutes) {
  const name = route === '/' ? 'index' : route.slice(1);
  if (!fs.existsSync(path.join(publicDir, `${name}.html`))) {
    console.error(`Public route ${route} has no public/${name}.html page.`);
    process.exit(1);
  }
  if (!vercelConfig.rewrites.some(rule => rule.source === route)) {
    console.error(`Public route ${route} has no Vercel clean-route rewrite.`);
    process.exit(1);
  }
}
fs.writeFileSync(path.resolve(__dirname, '../vercel.json'), `${JSON.stringify(vercelConfig, null, 2)}\n`);

console.log(`Generated ${routeNames.length} clean routes, deployment headers, robots.txt and sitemap.xml for ${origin}.`);