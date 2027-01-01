// UniScholar 2026-12-28: lawful APIs, brand, nav, route consistency.
const fs=require('node:fs');let n=0;const ok=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1;}n++;};
const page=fs.readFileSync('scholar.html','utf8'),pub=fs.readFileSync('public/scholar.html','utf8');
const js=fs.readFileSync('assets/scholar.js','utf8'),css=fs.readFileSync('assets/scholar.css','utf8');
const ui=fs.readFileSync('assets/site-ui.js','utf8'),index=fs.readFileSync('index.html','utf8');
ok(page===pub,'scholar root/public parity');
ok(js===fs.readFileSync('public/assets/scholar.js','utf8')&&css===fs.readFileSync('public/assets/scholar.css','utf8'),'scholar assets parity');
ok(page.includes('UniScholar')&&page.includes('Find the research.')&&page.includes('Cite it with confidence.'),'own brand hero');
ok(js.includes('api.crossref.org/works')&&js.includes('api.openalex.org/works')&&js.includes('api.crossref.org/journals'),'Crossref + OpenAlex papers and journals');
ok(!js.includes('scholar.google.com/scholar?q=')||js.includes('search this title on Google Scholar (external site)')&&js.includes('ub-paper-ext'),'Google Scholar only labelled external link');
ok(page.includes('offers no official public API or embedding')&&page.includes('not affiliated with Google'),'Google Scholar limitation stated plainly');
ok(page.includes('Crossref and OpenAlex'),'subtle data credit');
for(const id of ['scholarQuery','scholarFrom','scholarTo','scholarType','scholarSort','scholarOA','scholarUni','scholarResults','scholarSaved'])ok(page.includes(`id="${id}"`),id);
ok(js.includes('ub-scholar-saved')&&page.includes('Saved on this device')===false&&js.includes('Account sync is not connected yet'),'save on device honest');
ok(js.includes('My university')||page.includes('My university first'),'own-university relevance');
ok(index.includes('ub-scholar-tab')&&index.includes('<a href="scholar">UniScholar</a>'),'desktop header and footer Scholar');
ok(ui.includes("'scholar', 'UniScholar'")&&ui.includes('scholarimg'),'mobile control bar Scholar with brand icon');
ok(fs.readFileSync('sitemap.xml','utf8').includes('/scholar</loc>'),'sitemap scholar');
ok(!fs.readFileSync('robots.txt','utf8').includes('Disallow: /scholar'),'robots allows scholar');
ok(fs.readFileSync('scripts/build-site.cjs','utf8').includes('"/scholar"'),'build public route scholar');
console.log(`scholar: ${n}/${n} checks`);
// Scholar-equivalent workflows (founder 2026-12-28 14:51)
for(const m of ['scholarPhrase','scholarAuthor','scholarTitle','scholarVenue','scholarDoi','data-scholar-tab="authors"','scholarMore','scholarAlert','Advanced search'])
 ok(page.includes(m),'advanced workflow '+m);
for(const m of ['query.author','query.title','query.container-title','filter=cites:','related_works','api.openalex.org/authors','citationText','BibTeX','RIS','IEEE','renderClusters','ub-scholar-cache','ub-scholar-alerts','Load more','versions'])
 ok(js.includes(m)||page.includes(m),'scholar feature '+m);
console.log('scholar-equivalent workflows pinned');
// Scholar integrity and legality (founder 2026-12-28 15:05)
for(const m of ['abstractLicence','CC0 metadata','is_retracted','update-to','citationLabel','never merged into one number','Preprint — not yet peer reviewed','never a copied PDF','Report it for correction or removal','Provenance: metadata from','retrieved','Canonical DOI','Venue ISSN','Author and venue matching can be uncertain'])
 ok(js.includes(m),'integrity '+m);
ok(page.includes('How UniScholar protects integrity'),'public integrity wording');
ok(!js.includes('scholar.google.com/scholar?q=')||js.includes('(external site)'),'no Google Scholar scraping or embedding');
console.log('scholar integrity pinned');
// Founder 2026-12-28 15:18: Scholar UI + speed, no information lost
for(const m of ['preconnect','api.crossref.org','requestIdleCallback','ub-scholar-lead','ub-scholar-search-icon'])
 ok(page.includes(m),'scholar speed/ui '+m);
ok(!page.includes('<script defer src="data/universities-static.js'),'heavy data off critical path');
for(const m of ['Progressive: show the first reliable source','inflight','buildDetail','ub-skeleton','ub-paper-authors','ub-paper-venue'])
 ok(js.includes(m)||css.includes(m),'scholar fast '+m);
ok(css.includes('Scholar UI redesign, mobile-first'),'scholar redesign pinned');
console.log('scholar ui/speed pinned');
// Founder 2026-12-28 15:29: desktop header Buddy then Scholar; dark Scholar text
const idx9=require('node:fs').readFileSync('index.html','utf8');
if(!(idx9.indexOf('ub-icon-tab" href="ai"')<idx9.indexOf('ub-scholar-tab')))throw new Error('desktop Buddy then Scholar order');
if(!css.includes('Scholar dark text fully visible'))throw new Error('scholar dark contrast pin');
console.log('desktop order + scholar dark pinned');

// Founder 2026-12-28 15:57: live dynamic search, race-safe, reliable
for(const m of ['searchSeq','searchController','scheduleRun(350)','AbortSignal.any','attempt<3','ub-stale','No results are shown rather than unreliable ones','signature===searchSignature'])
 ok(js.includes(m),'live scholar '+m);
console.log('scholar live dynamic pinned');

for(const m of ['clearTimeout(debounceTimer)','api.openalex.org/sources','returned Crossref record','list.dataset.scholarTab=state.tab',"addEventListener('click'","state.tab==='papers')rows=rows.filter"])
 ok(js.includes(m),'scholar tab dynamic '+m);
console.log('scholar tab switching dynamic pinned');
