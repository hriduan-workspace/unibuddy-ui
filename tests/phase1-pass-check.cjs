const fs=require('node:fs'),assert=require('node:assert');
let n=0;const ok=(c,name)=>{assert.ok(c,name);n++};
const css=fs.readFileSync('assets/site-polish.css','utf8');
const js=fs.readFileSync('assets/site-ui.js','utf8');
ok(css.includes('@media(max-width:380px)')&&css.includes('.header-actions .ub-icon-btn,.header-actions .theme-toggle{width:36px'),'360 header icons fit');
ok(js.includes('initBuddyClearance')&&css.includes('html.ub-buddy-clearing .floating-ai'),'buddy clearance logic');
ok(css.includes('html[data-theme=dark] .faculty-stat strong{color:#cfc9ff!important}'),'dark faculties numeral contrast');
const seen=new Map();
for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){const s=fs.readFileSync(f,'utf8');
 for(const m of s.matchAll(/<img[^>]+src="(assets\/generated\/[^"]+)"[^>]*>/g)){
  const alt=(m[0].match(/alt="([^"]*)"/)||[])[1];
  ok(alt&&alt.length>10,`${f} ${m[1]} descriptive alt`);
  const before=s.slice(Math.max(0,m.index-400),m.index);
  const inLink=before.includes('<a ')&&before.lastIndexOf('<a ')>before.lastIndexOf('</a>');
  const inSlide=/ub-slide/.test(s.slice(Math.max(0,m.index-600),m.index));
  ok(inLink||inSlide,`${f} ${m[1]} clickable`);
  if(!seen.has(m[1]))seen.set(m[1],f); else ok(false,`content image reused ${m[1]}`);
 }}
ok(seen.size>=40,'content image count '+seen.size);
for(const p of ['assets/site-polish.css','assets/site-ui.js'])
 ok(fs.readFileSync(p,'utf8')===fs.readFileSync('public/'+p,'utf8'),'root/public parity '+p);

ok(css.includes('.floating-ai{width:84px!important;height:84px!important;right:16px!important'),'floating Buddy founder 84px size');
ok(css.includes('approved desktop header restored'),'approved header no duplicates');
ok(!fs.readFileSync('index.html','utf8').includes('ub-phone-only'),'no duplicate Buddy Messages Creator header icons');
const vercel=JSON.parse(fs.readFileSync('vercel.json','utf8'));
ok(vercel.redirects.some(r=>r.source==='/creator'&&r.destination==='/earn'),'/creator redirects to /earn');
ok(fs.readFileSync('_redirects','utf8')==='/creator /earn 302\n/upload /earn#create 302\n/upload.html /earn#create 302\n','pages _redirects creator and upload-to-create rules, no pretty-url loop');
ok(fs.readFileSync('public/_redirects','utf8')==='/creator /earn 302\n/upload /earn#create 302\n/upload.html /earn#create 302\n','public _redirects creator and upload-to-create rules');
const buildSrc=fs.readFileSync('scripts/build-site.cjs','utf8');
ok(buildSrc.includes("'/creator /earn 302'")&&!buildSrc.includes('/${name} /${name}.html 200'),'build generator keeps creator, no .html rewrite loop');
ok(vercel.redirects[0].source==='/creator'&&vercel.redirects[0].destination==='/earn','vercel creator redirect first');
ok(!vercel.rewrites.some(r=>r.source==='/creator'),'vercel no creator rewrite conflict');
const creatorStub=fs.readFileSync('creator.html','utf8');
ok(creatorStub.includes('url=earn')&&creatorStub.includes('noindex'),'github pages creator stub refreshes to earn');
ok(creatorStub===fs.readFileSync('public/creator.html','utf8'),'creator stub root/public parity');
ok(!fs.readFileSync('sitemap.xml','utf8').includes('/creator<'),'creator not in sitemap');
ok(vercel.rewrites.some(r=>r.source==='/integrity'&&r.destination==='/integrity.html'),'/integrity clean-route rewrite');
ok(vercel.redirects.some(r=>r.source==='/integrity.html'&&r.destination==='/integrity'),'/integrity.html redirects to clean route');
ok(buildSrc.includes('"/integrity"'),'build generator publicRoutes includes /integrity so sitemap keeps it');


const carCss=fs.readFileSync('assets/events-carousel.css','utf8');
const carJs=fs.readFileSync('assets/events-carousel.js','utf8');
const home=fs.readFileSync('index.html','utf8');
ok(carCss.includes('Carousel v6 premium')&&carCss.includes('object-fit:contain'),'carousel v6 image fully visible');
ok(carCss.includes('.ub-counter')&&home.includes('data-ub-counter'),'carousel counter');
ok(carCss.includes('.ub-slide.is-leaving{opacity:0!important'),'carousel anti-ghost exactly one slide');
ok(carJs.includes('pointercancel')&&carJs.includes('data-ub-counter'),'carousel swipe + counter js');
ok(home.includes('events-carousel.css?v=20261230-uni121'),'carousel cache version');
for(const p of ['assets/events-carousel.css','assets/events-carousel.js','index.html'])
 ok(fs.readFileSync(p,'utf8')===fs.readFileSync('public/'+p,'utf8'),'root/public parity '+p);


// uni56 creator Create section and pages
const earnHtml=fs.readFileSync('earn.html','utf8');
ok(earnHtml.indexOf('ubcs-create-section')<earnHtml.indexOf('ubcs-hero'),'create section below header before hero');
ok(earnHtml.includes('id="ubcsCreateOptions" hidden'),'create options hidden until click');
ok(!earnHtml.includes('ubcs-create-wrap'),'floating create removed no overlap');
for(const slug of ['create-video','create-notes','create-slides','create-books','create-links','create-announcement']){
 ok(earnHtml.includes(`href="${slug}"`),'earn links '+slug);
 ok(fs.existsSync(slug+'.html')&&fs.readFileSync(slug+'.html','utf8')===fs.readFileSync('public/'+slug+'.html','utf8'),'page parity '+slug);
 ok(vercel.rewrites.some(r=>r.source==='/'+slug),'clean rewrite '+slug);
 const page=fs.readFileSync(slug+'.html','utf8');
 ok(page.includes('Draft stays on this device')&&page.includes('Uploads not connected yet')&&page.includes('Ready checklist')&&page.includes('href="integrity"'),'honest tools '+slug);
}
ok(fs.readFileSync('assets/creator-studio.js','utf8').includes("createOptions.hidden = !open"),'create toggle click again hides');

// uni57 creator active glow
for(const f of ['earn.html','create-video.html','create-notes.html','create-slides.html','create-books.html','create-links.html','create-announcement.html'])
 ok(fs.readFileSync(f,'utf8').includes('href="earn" aria-label="UniStudio" title="UniStudio" aria-current="page"'),'creator active static '+f);
ok(css.includes('uni57: active header shortcut glow'),'active glow css');
ok(js.includes("routeName.startsWith('create-') ? 'earn'"),'creator family active route');

console.log(`phase1-pass: ${n}/${n} checks passed`);
