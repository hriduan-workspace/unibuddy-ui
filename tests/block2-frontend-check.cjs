const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
for(const base of [R,path.join(R,'public')]){
 const idx=fs.readFileSync(path.join(base,'index.html'),'utf8');
 const js=fs.readFileSync(path.join(base,'assets/events-carousel.js'),'utf8');
 const css=fs.readFileSync(path.join(base,'assets/events-carousel.css'),'utf8');
 const acad=fs.readFileSync(path.join(base,'academic.html'),'utf8');
 const fac=fs.readFileSync(path.join(base,'faculties.html'),'utf8');
 ok(idx.includes('role="group" aria-label="Choose slide"'),'dots group not tablist '+base);
 ok(!idx.includes('aria-current="false"'),'no aria-current false');
 ok(idx.includes('uni121'),'cache bust uni121');
 ok(js.includes('announce')&&js.includes("go(index+1,false)"),'auto advance does not announce');
 ok(js.includes('suspended=true')&&js.includes('syncPauseBtn'),'hover/focus suspend keeps pause label');
 ok(js.includes("'Home'")&&js.includes("'End'"),'Home End keys');
 ok(js.includes("removeAttribute('aria-current')"),'aria-current removed inactive');
 ok(css.includes('.ub-dot{position:relative;width:28px;height:28px'),'dot hit area 28');
 ok(css.includes('.ub-carousel-btn{width:44px;height:44px'),'carousel buttons 44');
 ok(css.includes('font-size:.8rem'),'mobile slide body readable');
 ok(!acad.includes('aria-live="polite" id="hierarchy"'),'catalogue hierarchy not live region');
 ok(fs.readFileSync(path.join(base,'assets/inline-extracted.css'),'utf8').includes('min-height:48px;font-size:16px'),'faculty search 48px 16px extracted');
 // invariants preserved
 for(const n of ['Pulse','Sparks','Waves','Signals']) ok(fs.readFileSync(path.join(base,'community.html'),'utf8').includes(n),'format '+n);
 ok(idx.includes('data-ub-count="courses"') && !idx.includes('14,484'),'dynamic counts, no hard-coded total');
}
console.log(`block2-frontend ${pass}/${pass+fail}`);process.exit(fail?1:0);
