const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const css=fs.readFileSync('assets/site-polish.css','utf8'),pub=fs.readFileSync('public/assets/site-polish.css','utf8'),idx=fs.readFileSync('index.html','utf8');
ok(css.includes('aspect-ratio:1/1!important'),'round aspect');ok(css===pub,'root public css parity');
ok(/account-icon\.svg/.test(idx)||idx.includes('cx="12" cy="8"'),'account centred');ok(!idx.includes('cx="10.5"'),'no shifted account');
ok(idx.includes('site-polish.css?v=20261229-uni95'),'cache bust');
ok(css.includes('approved desktop header restored'),'approved header guard');ok(!idx.includes('ub-phone-only'),'no duplicate phone-only icons in header');
console.log(`header-round ${n-f}/${n}`);process.exit(f?1:0)
