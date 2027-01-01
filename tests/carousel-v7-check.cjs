const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=fs.readFileSync('assets/events-carousel.css','utf8'),pub=fs.readFileSync('public/assets/events-carousel.css','utf8');
const js=fs.readFileSync('assets/events-carousel.js','utf8'),idx=fs.readFileSync('index.html','utf8'),pidx=fs.readFileSync('public/index.html','utf8');
const polish=fs.readFileSync('assets/site-polish.css','utf8');
ok(css===pub,'root/public carousel css parity');
ok(css.includes('Carousel v8'),'v8 desktop-like mobile marker');ok(css.includes('height:clamp(308px,86vw,360px)'),'mobile desktop composition height');ok(css.includes('bottom:64px'),'glass panel above floating controls');
ok(css.includes('background:linear-gradient(145deg,rgba(18,20,56,.66)'),'dark glass copy panel like desktop');ok(css.includes('data-index="3"'),'per-slide accents');
ok(css.includes('.ub-counter{position:absolute'),'counter chip');ok(js.includes('root.dataset.index=index'),'accent index sync');
ok(idx.includes('uni54')&&pidx.includes('uni54'),'cache bust uni44');ok(!idx.includes('premium7'),'no premium7');
ok(polish.includes('theme glyph paint fix'),'theme glyph fix');ok(polish.includes('place-items:center'),'theme glyph centred');
ok(css.includes('prefers-reduced-motion'),'reduced motion');
console.log(`carousel-v7 ${n-f}/${n}`);process.exit(f?1:0);
// Founder 2026-12-28 15:24: mobile exactly like desktop, lighter blur
const css9=require('node:fs').readFileSync('assets/events-carousel.css','utf8');
if(!css9.includes('Carousel v9')||!css9.includes('backdrop-filter:blur(5px)'))throw new Error('carousel v9 light blur');
if(css9.split('Carousel v9')[1].includes('blur(14px)'))throw new Error('old heavy blur after v9');
console.log('carousel v9 desktop-like mobile + light blur pinned');

const css10=require('node:fs').readFileSync('assets/events-carousel.css','utf8');
if(!css10.includes('Carousel v10')||!css10.includes('width:54%')||!css10.includes('58vw'))throw new Error('carousel v10 exact desktop mobile');
console.log('carousel v10 exact desktop composition pinned');
