// Mobile Buddy icon = desktop animated icon regression.
const fs=require('node:fs'),assert=require('node:assert');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
for(const base of ['assets','public/assets']){
 const css=fs.readFileSync(`${base}/site-polish.css`,'utf8');
 const js=fs.readFileSync(`${base}/site-ui.js`,'utf8');
 ok(css.includes("--ub-buddy-animated:url('brand/buddy-icon-v8.svg"),base+' animated asset token');
 ok(css.includes('--ub-buddy-icon-scale:94%'),base+' desktop relative size token');
 ok(css.includes('--ub-buddy-icon-position:50% 50%'),base+' centred position token');
 ok(css.includes('.floating-ai{width:68.88px!important;height:68.88px!important;right:16px!important'),base+' mobile floating fixed shrink size/inset');
 ok(css.includes('.bottom-nav .ub-bottom-item .ub-buddy-bottom-icon{width:32px;height:32px;background-size:var(--ub-buddy-icon-scale)'),base+' bottom nav animated token');
 ok(css.includes('img.ub-buddy-tab-icon,.buddy-card-mark,.ub-buddy-hero-mark'),base+' header/Buddy page icons');
 ok(css.includes('.ai-bubble.buddy::before{background-image:var(--ub-buddy-animated)'),base+' chat avatar animated');
 ok(/prefers-reduced-motion:reduce\)\{\s*\.floating-ai::before/.test(css)&&css.includes('background-image:var(--ub-buddy-static)!important'),base+' reduced motion static');
 ok(js.includes("matchMedia('(prefers-reduced-motion: reduce)')")&&js.includes("replace('buddy-icon-v8.svg', 'buddy-icon-v7.svg')"),base+' reduced motion img swap');
 ok(!css.slice(css.indexOf('Founder 2026-12-28 08:04')).includes('175%'),base+' no over-zoom in final rules');
}
const ai=fs.readFileSync('ai.html','utf8');
ok((ai.match(/buddy-icon-v8\.svg/g)||[]).length>=6,'Buddy page animated imgs');
ok(fs.readFileSync('index.html','utf8').includes('site-polish.css?v=20261229-uni66'),'cache bust');
ok(!fs.readFileSync('index.html','utf8').includes('<rect x="3" y="5" width="18" height="14"'),'old creator icon gone');
ok(fs.readFileSync('index.html','utf8').includes('M19.5 2.5l.9 2.3'),'new creator spark badge header');
ok(fs.readFileSync('assets/site-ui.js','utf8').includes('M19.5 2.5l.9 2.3'),'new creator spark badge bottom nav');
ok(fs.readFileSync('earn.html','utf8').includes('M19.5 2.5l.9 2.3'),'new creator icon earn page');
console.log(`buddy-icon-mobile: ${n}/${n} checks passed`);
