// Next-72 Block 2 gate: enforcing CSP, extracted styles, source fallback,
// idle catalogue totals and accessibility guards (uni142).
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
for(const pre of ['', 'public/']){
  ok(fs.existsSync(path.join(root,pre+'assets/inline-extracted.css')),pre+'extracted css exists');
  const css=fs.readFileSync(path.join(root,pre+'assets/site-polish.css'),'utf8');
  ok(css.includes('forced-colors: active'),pre+'forced colours focus');
  ok(css.includes('prefers-reduced-motion: reduce'),pre+'reduced motion');
  ok(css.includes(':focus-visible'),pre+'keyboard focus visible');
  const totals=fs.readFileSync(path.join(root,pre+'assets/catalogue-totals.js'),'utf8');
  ok(totals.includes("const BUILD = 'uni143'"),pre+'build uni143');
  ok(totals.includes('requestIdleCallback'),pre+'catalogue totals idle lazy');
  const hier=fs.readFileSync(path.join(root,pre+'assets/hierarchy.js'),'utf8');
  ok(hier.includes('course.source_url || program.courses_source_url || program.source_url'),pre+'course source fallback');
  for(const name of fs.readdirSync(path.join(root,pre||'.')).filter(n=>n.endsWith('.html'))){
    const html=fs.readFileSync(path.join(root,pre+name),'utf8');
    ok(!/\sstyle\s*=/.test(html),pre+name+' no inline style');
    for(const m of html.matchAll(/<img\b[^>]*>/g)) ok(/\balt=/.test(m[0]),pre+name+' img alt present');
  }
}
const sandbox={window:{}};sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'data/universities-static.js'),'utf8'),sandbox);
let total=0,covered=0,perCourse=0;
for(const u of sandbox.UniBuddy_UNIVERSITIES)for(const f of u.faculties||[]){
  const programs=[...(f.programs||[])];for(const d of f.departments||[])programs.push(...(d.programs||[]));
  for(const p of programs)for(const c of p.courses||[]){total++;if(c.source_url)perCourse++;if(c.source_url||p.courses_source_url||p.source_url)covered++;}
}
ok(total===15035,'static courses 15035 got '+total);
ok(perCourse===14272,'per-course source 14272 got '+perCourse);
ok(covered===total,'program fallback source coverage complete '+covered+'/'+total);
console.log(`block2-next72 ${pass}/${pass+fail} source ${perCourse} per-course ${covered}/${total} with fallback`);
process.exit(fail?1:0);
