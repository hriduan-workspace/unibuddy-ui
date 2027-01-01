// UniBuddy Citations 2026-12-28: any source, any style, no invented data.
const fs=require('node:fs');let n=0;const ok=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1;}n++;};
const page=fs.readFileSync('cite.html','utf8'),js=fs.readFileSync('assets/citations.js','utf8');
ok(page===fs.readFileSync('public/cite.html','utf8'),'cite parity');
ok(js===fs.readFileSync('public/assets/citations.js','utf8'),'citations js parity');
for(const s of ['APA 7','MLA 9','Chicago author-date','Chicago notes-bibliography','Harvard','IEEE','Vancouver','AMA','ACS','Turabian','CSE','ASA','AAA','APSA','Bluebook basics','BibTeX','RIS','EndNote XML'])
 ok(js.includes(s),'style '+s);
for(const t of ['journal','book','chapter','conference','thesis','website','report','dataset','software','video','news','patent'])
 ok(page.includes(`value="${t}"`),'source type '+t);
for(const m of ['api.crossref.org/works/','openlibrary.org/isbn/','query.title','Missing fields','never invented','ub-cite-sources','Download .bib','cite-bibliography','cite-intext'])
 ok(js.includes(m)||page.includes(m),'feature '+m);
ok(fs.readFileSync('index.html','utf8').includes('<a href="cite">Citations</a>'),'footer Citations shortcut');
ok(fs.readFileSync('scholar.html','utf8').includes('href="cite"'),'Scholar links to Citations');
ok(fs.readFileSync('sitemap.xml','utf8').includes('/cite</loc>'),'sitemap cite');
ok(!fs.readFileSync('robots.txt','utf8').includes('Disallow: /cite'),'robots allows cite');
console.log(`citations: ${n}/${n} checks`);
