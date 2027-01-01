const fs=require('fs'),glob=require('fs').readdirSync;let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const sec2=['Home','UniStudio','UniChat','UniVerse','Ask Buddy','UniScholar','UniDrive','Courses']; // founder 2026-12-29 01:43
const sec3=['Search UniBuddy','Notifications','Switch color theme','Account'];
for(const dir of ['.','public']){
 for(const file of glob(dir).filter(x=>x.endsWith('.html'))){
  const s=fs.readFileSync(dir+'/'+file,'utf8');
  const h=(s.match(/<header[\s\S]*?<\/header>/)||[''])[0];
  if(!h.includes('desktop-nav'))continue;
  const labels=[...h.matchAll(/aria-label="([^"]+)"/g)].map(m=>m[1]);
  ok(JSON.stringify(labels.slice(2,10))===JSON.stringify(sec2),dir+'/'+file+' section2 sequence '+labels.slice(2,10));
  ok(JSON.stringify(labels.slice(10,14))===JSON.stringify(sec3),dir+'/'+file+' section3 sequence '+labels.slice(10,14));
  ok(new Set(labels.slice(2,14)).size===12,dir+'/'+file+' no duplicate header icons');
  ok(!h.includes('ub-phone-only'),dir+'/'+file+' no phone-only duplicates');
 }
}
const js=fs.readFileSync('assets/site-ui.js','utf8');
ok(js.includes("search.after(create)"),'Create injected after Search before Notifications');
ok(fs.readFileSync('assets/site-polish.css','utf8')===fs.readFileSync('public/assets/site-polish.css','utf8'),'css parity');
console.log(`header-approved ${n-f}/${n}`);process.exit(f?1:0)
