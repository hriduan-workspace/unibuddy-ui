
(()=>{'use strict';
const $=id=>document.getElementById(id), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function toast(m){const t=document.createElement('div');t.className='ubx-toast';t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)}
window.UniBuddyStudyToast=toast;
/* ---- catalogue model ---- */
function normCourse(c,semester){
 if(Array.isArray(c))return{semester:c[0]??semester,code:c[1]||'',title:c[2]||'',credits:c[3],prerequisite:c[4]};
 const o={...c};o.title=o.title||o.name||o.course_title||'';o.code=o.code||o.course_code||'';
 o.credits=o.credits??o.credit;o.semester=o.semester??semester;return o;}
function buildPrograms(){
 const out=[];const cat=window.UniBuddy_CATALOGUE;
 if(cat)cat.faculties.forEach(f=>{const fname=typeof f.faculty==='string'?f.faculty:(f.faculty?.name||'Faculty');
  (f.programs||[]).forEach(p=>{let courses=[];
   (p.semesters||[]).forEach(s=>(s.courses||[]).forEach((c,ci)=>courses.push({...normCourse(c,s.number),semester:s.number,href:`course?program=${encodeURIComponent(p.id)}&item=s${(p.semesters||[]).indexOf(s)}-${ci}`})));
   (p.electives||[]).forEach((c,ci)=>{if(Array.isArray(c.courses))c.courses.forEach((n,ni)=>courses.push({...normCourse(n),semester:c.specialization||'Elective',href:`course?program=${encodeURIComponent(p.id)}&item=e${ci}-${ni}`}));else if(c.title||c.name||Array.isArray(c))courses.push({...normCourse(c),semester:'Elective',href:`course?program=${encodeURIComponent(p.id)}&item=e${ci}`})});
   if(p.id==='bsc-eee'&&!courses.length&&window.UniBuddy_EEE){courses=window.UniBuddy_EEE.courses.map(c=>normCourse(c));
    (window.UniBuddy_EEE.electives||[]).forEach(c=>{if(Array.isArray(c.courses))c.courses.forEach(n=>courses.push({...normCourse(n),semester:c.specialization||'Elective'}));else courses.push({...normCourse(c),semester:'Elective'})});
    courses.forEach((c,i)=>c.href=`course?program=bsc-eee&item=${encodeURIComponent(c.code||i)}`);}
   out.push({key:'aiub|'+p.id,universityId:'aiub',university:'American International University-Bangladesh (AIUB)',faculty:fname,department:p.department||'Department pending',name:p.name,courses});});});
 (window.UniBuddy_UNIVERSITIES||[]).forEach(u=>{const id=u.isolation?.university_id||u.database_section||'';if(!id||id==='aiub')return;
  (u.faculties||[]).forEach((f,fi)=>{const add=(p,dept,di,pi)=>out.push({key:`${id}|${fi}|${di}|${pi}`,universityId:id,university:u.name,faculty:f.name,department:dept,name:p.name,
   courses:(p.courses||[]).map(c=>({...normCourse(c),href:`academic?university=${encodeURIComponent(id)}&faculty=${fi}&department=${di}&program=${pi}`}))});
   (f.departments||[]).forEach((d,di)=>(d.programs||[]).forEach((p,pi)=>add(p,d.name,di,pi)));
   (f.programs||[]).forEach((p,pi)=>add(p,'Department mapping pending','none',pi));});});
 return out;
}
const BRANCHES=[
 [/electrical|electronic|eee/i,[['Electrical',/circuit|electrical|machine|measurement|instrument/i],['Electronics',/electronic|semiconductor|device|analog|vlsi/i],['Digital Electronics',/digital|logic|microprocessor|embedded|fpga/i],['Power',/power|energy conversion|transmission|distribution/i],['Renewable Energy',/renewable|solar|wind|photovoltaic/i],['Telecommunication',/telecom|communication|antenna|microwave|optical/i],['Biomedical',/biomedical|medical|bio/i],['Robotics',/robot|control|automation|mechatronic/i],['Coding and Computing',/programming|computer|software|data structure|algorithm/i],['Signal Processing',/signal|dsp|image processing/i],['Machine Learning and AI',/machine learning|artificial intelligence|neural/i]]],
 [/computer|software|cse/i,[['Programming',/programming|java|python|c\+\+/i],['Algorithms',/algorithm|data structure|theory of comput/i],['Databases',/database|sql/i],['Networks',/network|internet/i],['Cybersecurity',/security|cryptograph/i],['Artificial Intelligence',/artificial|machine learning|neural/i],['Software Engineering',/software|project management/i],['Systems',/operating system|architecture|compiler/i]]],
 [/business|bba|management/i,[['Accounting',/accounting|audit/i],['Finance',/finance|banking|investment/i],['Marketing',/marketing|brand/i],['Management',/management|organis|organiz/i],['Human Resources',/human resource|hrm/i],['Supply Chain',/supply|logistics|operations/i],['Entrepreneurship',/entrepreneur|business plan/i]]],
 [/pharmacy/i,[['Pharmaceutics',/pharmaceutic/i],['Pharmacology',/pharmacology/i],['Pharmaceutical Chemistry',/chemistry/i],['Clinical Pharmacy',/clinical|hospital/i]]],
 [/architecture/i,[['Design',/design|studio/i],['Structures',/structure|construction/i],['Urban Planning',/urban|planning/i],['Landscape',/landscape/i]]]
];
function branchesFor(prog){for(const[re,list]of BRANCHES)if(re.test(prog.name+' '+prog.department))return list;return[]}
function branchOf(prog,c){const hit=branchesFor(prog).find(([,re])=>re.test((c.title||'')+' '+(c.code||'')));return hit?hit[0]:'General or Core'}
function typeOf(prog,c){const prefix=String(c.code||'').trim().split(/[\s-]/)[0].toUpperCase();if(!prefix||/pending/i.test(prefix))return'pending';
 const counts={};prog.courses.forEach(x=>{const p=String(x.code||'').trim().split(/[\s-]/)[0].toUpperCase();if(p)counts[p]=(counts[p]||0)+1});
 const core=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0];return prefix===core?'departmental':'non-departmental'}
const CTX='ub-degree-context';
function degreeSelectors(uniSel,degSel,onChange){
 const programs=buildPrograms();const unis=[...new Map(programs.map(p=>[p.universityId,p.university])).entries()];
 const saved=store.get(CTX,{});
 unis.forEach(([id,name])=>{const o=document.createElement('option');o.value=id;o.textContent=name;uniSel.append(o)});
 uniSel.value=unis.some(([id])=>id===saved.universityId)?saved.universityId:'aiub';
 function fillDegrees(){const list=programs.filter(p=>p.universityId===uniSel.value);degSel.replaceChildren();
  list.forEach(p=>{const o=document.createElement('option');o.value=p.key;o.textContent=p.name;degSel.append(o)});
  degSel.value=list.some(p=>p.key===saved.degreeKey)?saved.degreeKey:(list.find(p=>/Electrical and Electronic/i.test(p.name))||list[0]||{}).key||'';}
 fillDegrees();
 const current=()=>programs.find(p=>p.key===degSel.value);
 const save=()=>store.set(CTX,{universityId:uniSel.value,degreeKey:degSel.value});
 uniSel.addEventListener('change',()=>{saved.degreeKey='';fillDegrees();save();onChange(current())});
 degSel.addEventListener('change',()=>{save();onChange(current())});
 save();return{programs,current};
}
/* ---- Courses ---- */
if($('ubxCourseGrid')){
 const type=$('ubxType'),sem=$('ubxSemester'),branch=$('ubxBranch'),q=$('ubxSearch'),sort=$('ubxSort'),grid=$('ubxCourseGrid');
 let prog=null,page=1,savedOnly=false;const SIZE=12;const savedSet=()=>new Set(store.get('ub-saved-courses',[]));
 function fillFilters(){const sems=[...new Set(prog.courses.map(c=>String(c.semester??'').trim()))].filter(Boolean)
   .sort((a,b)=>(/^\d+$/.test(a)?+a:999)-(/^\d+$/.test(b)?+b:999));
  sem.replaceChildren(new Option('All semesters',''));sems.forEach(s=>sem.append(new Option(/^\d+$/.test(s)?'Semester '+s:s,s)));
  const names=[...new Set(prog.courses.map(c=>branchOf(prog,c)))].sort();
  branch.replaceChildren(new Option('All branches',''));names.forEach(n=>branch.append(new Option(`${n} (${prog.courses.filter(c=>branchOf(prog,c)===n).length})`,n)));}
 function render(){const text=q.value.trim().toLowerCase();
  let list=prog.courses.filter(c=>(!type.value||typeOf(prog,c)===type.value)&&(!sem.value||String(c.semester??'').trim()===sem.value)
   &&(!branch.value||branchOf(prog,c)===branch.value)&&(!savedOnly||savedSet().has((c.code||'')+'|'+(c.title||'')))&&text.split(/\s+/).filter(Boolean).every(w=>((c.code||'')+' '+(c.title||'')).toLowerCase().includes(w)));
  list.sort((a,b)=>sort.value==='code'?String(a.code||'').localeCompare(String(b.code||'')):sort.value==='semester'
   ?((/^\d+$/.test(a.semester)?+a.semester:999)-(/^\d+$/.test(b.semester)?+b.semester:999))||String(a.code||'').localeCompare(String(b.code||''))
   :String(a.title||'').localeCompare(String(b.title||'')));
  const max=Math.max(1,Math.ceil(list.length/SIZE));page=Math.min(page,max);grid.replaceChildren();
  if(!list.length)grid.innerHTML='<div class="ubx-card ubx-empty"><h2>No courses match</h2><p>Try clearing a filter. No course is invented where the official list is pending.</p></div>';
  list.slice((page-1)*SIZE,page*SIZE).forEach(c=>{const el=document.createElement('article');el.className='ubx-card ubx-course';
   const t=typeOf(prog,c);
   el.innerHTML=`<span class="ubx-badge">${c.code||'Code pending'}</span><span class="ubx-badge teal">${t==='departmental'?'Departmental':t==='non-departmental'?'Non-departmental':'Classification pending'}</span><span class="ubx-badge amber">${branchOf(prog,c)}</span>
   <h3></h3><p class="ubx-meta">${/^\d+$/.test(c.semester)?'Semester '+c.semester:(c.semester||'Semester not specified')}${c.credits?' · '+c.credits+' credits':''}</p>
   <p class="ubx-meta">Mid and Final material opens after accounts and UniDrive connect.</p>
   <div class="ubx-actions"><a class="ubx-btn primary" href="${c.href}">Open course</a><a class="ubx-btn" href="exam-mode">Exam Mode</a><a class="ubx-btn" href="ai">Ask Buddy</a><button class="ubx-btn ubx-save-course" type="button" aria-pressed="${savedSet().has((c.code||'')+'|'+(c.title||''))}">${savedSet().has((c.code||'')+'|'+(c.title||''))?'Saved':'Save'}</button></div>`;
   el.querySelector('h3').textContent=c.title||c.name||'Course title pending official import';
   el.querySelector('.ubx-save-course').addEventListener('click',ev=>{const key=(c.code||'')+'|'+(c.title||'');const set=savedSet();
    set.has(key)?set.delete(key):set.add(key);store.set('ub-saved-courses',[...set]);
    ev.currentTarget.textContent=set.has(key)?'Saved':'Save';ev.currentTarget.setAttribute('aria-pressed',set.has(key));
    $('ubxStatSaved').textContent=set.size;toast(set.has(key)?'Course saved on this device.':'Course removed from saved.');if(savedOnly)render()});
   grid.append(el);});
  $('ubxCount').textContent=`${list.length.toLocaleString()} of ${prog.courses.length.toLocaleString()} courses in your degree`;
  $('ubxPageLabel').textContent=`Page ${page} of ${max}`;$('ubxPrev').disabled=page===1;$('ubxNext').disabled=page===max;
  $('ubxDegreeName').textContent=prog.name;$('ubxDegreeMeta').textContent=`${prog.university} · ${prog.faculty} · ${prog.department}`;
  $('ubxStatTotal').textContent=prog.courses.length;
  $('ubxStatDept').textContent=prog.courses.filter(c=>typeOf(prog,c)==='departmental').length;
  $('ubxStatNon').textContent=prog.courses.filter(c=>typeOf(prog,c)==='non-departmental').length;
  $('ubxStatSem').textContent=new Set(prog.courses.map(c=>String(c.semester))).size;
  $('ubxStatCredits').textContent=prog.courses.reduce((n,c)=>n+(parseFloat(c.credits)||0),0);
  $('ubxStatSaved').textContent=savedSet().size;
  const chips=[];if(type.value)chips.push(type.options[type.selectedIndex].text);
  if(sem.value)chips.push(sem.options[sem.selectedIndex].text);
  if(branch.value)chips.push(branch.value);if(savedOnly)chips.push('Saved only');
  if(q.value.trim())chips.push('Search: '+q.value.trim());
  $('ubxActiveFilters').innerHTML=chips.map(c=>'<span class="ubx-chip static"></span>').join('');
  [...$('ubxActiveFilters').children].forEach((el,i)=>el.textContent=chips[i]);}
 const initialQuery=new URLSearchParams(location.search).get('q');if(initialQuery)q.value=initialQuery;
 const sel=degreeSelectors($('ubxUniversity'),$('ubxDegree'),p=>{prog=p;page=1;fillFilters();render()});
 prog=sel.current();fillFilters();render();
 [type,sem,branch,sort].forEach(el=>el.addEventListener('change',()=>{page=1;render()}));
 q.addEventListener('input',()=>{page=1;render()});
 $('ubxClear').addEventListener('click',()=>{type.value='';sem.value='';branch.value='';q.value='';savedOnly=false;$('ubxSavedOnly').setAttribute('aria-pressed','false');page=1;render()});
 $('ubxSavedOnly').addEventListener('click',ev=>{savedOnly=!savedOnly;ev.currentTarget.setAttribute('aria-pressed',savedOnly);page=1;render()});
 $('ubxPrev').addEventListener('click',()=>{page--;render()});$('ubxNext').addEventListener('click',()=>{page++;render()});
}
/* ---- Exam Mode ---- */
if($('ubxTimer')){
 let prog=null,term='Mid',seconds=25*60,left=seconds,timer=null;
 const sel=degreeSelectors($('ubxUniversity'),$('ubxDegree'),p=>{prog=p;fillCourses()});
 prog=sel.current();
 function fillCourses(){const c=$('ubxExamCourse');c.replaceChildren();
  prog.courses.forEach(x=>c.append(new Option(`${x.code||''} ${x.title||''}`.trim(),x.title||'')));
  if(!prog.courses.length)c.append(new Option('Course list pending official import',''));
  $('ubxExamDegree').textContent=prog.name+' · '+prog.university;renderChecklist();renderFlash();}
 function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
 function draw(){$('ubxTimer').textContent=fmt(left)}
 $$('.ubx-term').forEach(b=>b.addEventListener('click',()=>{term=b.dataset.term;$$('.ubx-term').forEach(x=>x.setAttribute('aria-selected',x===b));renderChecklist()}));
 $$('.ubx-focus').forEach(b=>b.addEventListener('click',()=>{seconds=+b.dataset.min*60;left=seconds;clearInterval(timer);timer=null;draw()}));
 $('ubxStart').addEventListener('click',()=>{if(timer){clearInterval(timer);timer=null;$('ubxStart').textContent='Start focus';return}
  $('ubxStart').textContent='Pause';timer=setInterval(()=>{left=Math.max(0,left-1);draw();if(!left){clearInterval(timer);timer=null;$('ubxStart').textContent='Start focus';toast('Focus session complete. Take a short break.')}},1000)});
 $('ubxResetTimer').addEventListener('click',()=>{clearInterval(timer);timer=null;left=seconds;$('ubxStart').textContent='Start focus';draw()});
 const KEY='ub-exam-checklist';
 function items(){return store.get(KEY,{})}
 function renderChecklist(){const course=$('ubxExamCourse').value||'Your course';const key=course+'|'+term;const state=items();
  const base=[`Review ${term} syllabus topics for ${course}`,`Revise class slides and handwritten notes`,`Solve previous ${term} questions from your university`,`Write formula and definition sheet`,`Attempt one timed mock test`,`Review mistakes and weak topics`,`Pack admit card, ID and stationery`];
  const root=$('ubxChecklist');root.replaceChildren();let done=0;
  base.forEach((label,i)=>{const row=document.createElement('label');row.className='ubx-check';
   const box=document.createElement('input');box.type='checkbox';box.checked=!!state[key+'|'+i];if(box.checked)done++;
   box.addEventListener('change',()=>{const s=items();s[key+'|'+i]=box.checked;store.set(KEY,s);renderChecklist()});
   row.append(box,document.createTextNode(label));root.append(row);});
  $('ubxProgress').textContent=`${done} of ${base.length} ready · saved on this device only`;}
 $('ubxExamCourse').addEventListener('change',()=>{renderChecklist();renderFlash()});
 let flashSide=false;
 function renderFlash(){flashSide=false;const c=$('ubxExamCourse').value||'your course';
  $('ubxFlash').textContent=`Tap to flip: explain the most important ${term} topic of ${c} in your own words.`}
 $('ubxFlash').addEventListener('click',()=>{flashSide=!flashSide;if(flashSide)$('ubxFlash').textContent='Now check your notes, add one example, and mark the weak point in your checklist.';else renderFlash()});
 const notes=$('ubxFormula');notes.value=store.get('ub-exam-formula','');
 notes.addEventListener('input',()=>store.set('ub-exam-formula',notes.value));
 document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(e.key===' '&&document.activeElement.id==='ubxTimer'){e.preventDefault();$('ubxStart').click()}});
 fillCourses();draw();
}
/* ---- Settings ---- */
if($('ubxSettings')){
 const KEY='ub-settings-device';let state=store.get(KEY,{});
 $$('[data-setting]').forEach(el=>{const k=el.dataset.setting;
  if(el.type==='checkbox')el.checked=!!state[k];else if(state[k]!==undefined)el.value=state[k];
  el.addEventListener('change',()=>{state[k]=el.type==='checkbox'?el.checked:el.value;store.set(KEY,state);
   if(k==='theme'){document.documentElement.dataset.theme=el.value==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):el.value}
   toast('Saved on this device. Accounts are not connected yet.')});});
 $('ubxSettingsSearch').addEventListener('input',e=>{const t=e.target.value.toLowerCase();
  $$('.ubx-setting-group').forEach(g=>g.style.display=g.textContent.toLowerCase().includes(t)?'':'none')});
 $('ubxResetSettings').addEventListener('click',()=>{localStorage.removeItem(KEY);location.reload()});
}
/* ---- Profile ---- */
if($('ubxProfileForm')){
 const KEY='ub-profile-device';let state=store.get(KEY,{name:'Sample Student',bio:'Sample profile shown until verified accounts connect.',visibility:'university',semester:'',branches:''});
 const sel=degreeSelectors($('ubxUniversity'),$('ubxDegree'),p=>{$('ubxProfileDegree').textContent=p.name;$('ubxProfileUni').textContent=p.university+' · '+p.department});
 const p=sel.current();$('ubxProfileDegree').textContent=p.name;$('ubxProfileUni').textContent=p.university+' · '+p.department;
 $$('[data-profile]').forEach(el=>{el.value=state[el.dataset.profile]||'';
  el.addEventListener('input',()=>{state[el.dataset.profile]=el.value;store.set(KEY,state);drawProfile()})});
 function drawProfile(){$('ubxProfileName').textContent=state.name||'Sample Student';$('ubxProfileBio').textContent=state.bio||'';
  $('ubxAvatar').textContent=(state.name||'S').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()}
 drawProfile();
 $$('.ubx-profile-tab').forEach(b=>b.addEventListener('click',()=>{$$('.ubx-profile-tab').forEach(x=>x.setAttribute('aria-selected',x===b));
  $('ubxProfilePanel').innerHTML=`<h2>${b.textContent}</h2><p>Nothing real is shown here yet. This section opens with verified accounts, university isolation proof and your own activity. Sample data is never presented as real.</p>`}));
}
/* ---- Account ---- */
if($('ubxAccount')){
 const sel=degreeSelectors($('ubxUniversity'),$('ubxDegree'),p=>{$('ubxAccountDegree').textContent=p.name+' · '+p.university});
 const p=sel.current();$('ubxAccountDegree').textContent=p.name+' · '+p.university;
 $$('[data-not-connected]').forEach(b=>b.addEventListener('click',()=>toast('Not connected yet. Nothing was sent or changed.')));
 $('ubxExportDevice').addEventListener('click',()=>{const data={};
  ['ub-degree-context','ub-settings-device','ub-profile-device','ub-exam-checklist','ub-exam-formula'].forEach(k=>data[k]=store.get(k,null));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='unibuddy-device-data.json';a.click();URL.revokeObjectURL(a.href)});
 $('ubxClearDevice').addEventListener('click',()=>{if(confirm('Clear UniBuddy data saved on this device?')){['ub-degree-context','ub-settings-device','ub-profile-device','ub-exam-checklist','ub-exam-formula'].forEach(k=>localStorage.removeItem(k));toast('Device data cleared.')}});
}
})();

/* ---- uni78 productive additions (device only) ---- */
(()=>{'use strict';
const $=id=>document.getElementById(id),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const toast=m=>window.UniBuddyStudyToast&&window.UniBuddyStudyToast(m);
/* Exam dashboard */
if($('ubxExamDate')){
 const dateEl=$('ubxExamDate'),target=$('ubxDailyTarget');
 dateEl.value=store.get('ub-exam-date','');target.value=store.get('ub-exam-target','4');
 const today=new Date().toISOString().slice(0,10);
 const sessions=()=>store.get('ub-exam-sessions',{})[today]||0;
 function drawDash(){
  if(dateEl.value){const days=Math.ceil((new Date(dateEl.value+'T00:00:00')-new Date(today+'T00:00:00'))/864e5);
   $('ubxCountdown').textContent=days>0?days+' days':days===0?'Today':'Date passed';}
  $('ubxSessions').textContent=sessions()+' / '+target.value;
  const boxes=$$('#ubxChecklist input[type=checkbox]');const done=boxes.filter(b=>b.checked).length;
  const pct=boxes.length?Math.round(done/boxes.length*100):0;
  $('ubxReadyPct').textContent=pct+'%';$('ubxReadyBar').style.width=pct+'%';}
 dateEl.addEventListener('change',()=>{store.set('ub-exam-date',dateEl.value);drawDash()});
 target.addEventListener('change',()=>{store.set('ub-exam-target',target.value);drawDash()});
 new MutationObserver(drawDash).observe($('ubxChecklist'),{childList:true,subtree:true,attributes:true});
 document.addEventListener('change',e=>{if(e.target.closest('#ubxChecklist'))setTimeout(drawDash,50)});
 /* count a session when timer reaches 00:00 */
 new MutationObserver(()=>{if($('ubxTimer').textContent==='00:00'&&!$('ubxTimer').dataset.counted){
   $('ubxTimer').dataset.counted='1';const s=store.get('ub-exam-sessions',{});s[today]=(s[today]||0)+1;store.set('ub-exam-sessions',s);drawDash();}
  if($('ubxTimer').textContent!=='00:00')delete $('ubxTimer').dataset.counted;})
  .observe($('ubxTimer'),{childList:true});
 $('ubxBreak').addEventListener('click',()=>{const b=$$('.ubx-focus')[0];$('ubxTimer').textContent='05:00';
  toast('Break timer set to 5 minutes. Press Start focus when ready.');});
 $('ubxCopyPlan').addEventListener('click',async()=>{
  const course=$('ubxExamCourse').value||'Course';const weak=store.get('ub-weak-topics',[]);
  const plan=`Revision plan: ${course}\nExam date: ${dateEl.value||'not set'}\nDaily target: ${target.value} focus sessions\nWeak topics: ${weak.join(', ')||'none added'}\nChecklist: ${$('ubxProgress').textContent}`;
  try{await navigator.clipboard.writeText(plan);toast('Revision plan copied.')}catch{toast(plan)}});
 /* weak topics */
 const renderWeak=()=>{const list=store.get('ub-weak-topics',[]);const root=$('ubxWeakList');root.replaceChildren();
  if(!list.length)root.innerHTML='<span class="ubx-meta">No weak topics yet.</span>';
  list.forEach((t,i)=>{const c=document.createElement('button');c.type='button';c.className='ubx-chip';
   c.textContent=t+' ×';c.title='Remove '+t;c.addEventListener('click',()=>{const l=store.get('ub-weak-topics',[]);l.splice(i,1);store.set('ub-weak-topics',l);renderWeak()});root.append(c)});};
 $('ubxWeakAdd').addEventListener('click',()=>{const v=$('ubxWeakInput').value.trim();if(!v)return;
  const l=store.get('ub-weak-topics',[]);if(!l.includes(v))l.push(v);store.set('ub-weak-topics',l);
  $('ubxWeakInput').value='';renderWeak();toast('Weak topic saved on this device.')});
 $('ubxWeakInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('ubxWeakAdd').click()}});
 renderWeak();drawDash();
}
/* Settings jump chips + status */
if($('ubxSettingsJump')){
 const jump=$('ubxSettingsJump');
 $$('.ubx-setting-group').forEach((g,i)=>{g.id='ubx-setting-'+i;const b=document.createElement('button');
  b.type='button';b.className='ubx-chip';b.textContent=g.querySelector('h2').textContent;
  b.addEventListener('click',()=>g.scrollIntoView({behavior:'smooth',block:'start'}));jump.append(b)});
 document.addEventListener('change',e=>{if(e.target.matches('[data-setting]'))
  $('ubxSettingsStatus').textContent='Saved on this device just now. Accounts are not connected yet.'});
 const search=$('ubxSettingsSearch');
 search.addEventListener('input',()=>setTimeout(()=>{
  const any=$$('.ubx-setting-group').some(g=>g.style.display!=='none');
  $('ubxSettingsStatus').textContent=any?'Changes save on this device immediately.':'No setting matches that search.';},30));
}
/* Profile completeness */
if($('ubxProfilePct')){
 const draw=()=>{const s=store.get('ub-profile-device',{});
  const fields=[s.name&&s.name!=='Sample Student',s.bio&&!/Sample profile/.test(s.bio),s.semester,s.branches,s.visibility];
  const pct=Math.round(fields.filter(Boolean).length/fields.length*100);
  $('ubxProfilePct').textContent=pct+'%';$('ubxProfileBar').style.width=pct+'%';
  $('ubxProfileHint').textContent=pct===100?'Device profile complete. Verification opens with accounts.':
   'Add name, biography, semester and interested branches to complete this device profile.';};
 document.addEventListener('input',e=>{if(e.target.matches('[data-profile]'))setTimeout(draw,30)});
 $('ubxCopyProfile').addEventListener('click',async()=>{const s=store.get('ub-profile-device',{});
  const text=`${s.name||'Sample Student'} · ${$('ubxProfileDegree').textContent}\n${$('ubxProfileUni').textContent}\n${s.bio||''}`;
  try{await navigator.clipboard.writeText(text);toast('Profile summary copied.')}catch{toast(text)}});
 draw();
}
/* Account device summary */
if($('ubxDataKeys')){
 const keys=['ub-degree-context','ub-settings-device','ub-profile-device','ub-exam-checklist','ub-exam-formula','ub-weak-topics','ub-saved-courses'];
 $('ubxDataKeys').textContent=keys.filter(k=>localStorage.getItem(k)!==null).length+' / '+keys.length;
 $('ubxSavedCourses').textContent=store.get('ub-saved-courses',[]).length;
 $('ubxWeakCount').textContent=store.get('ub-weak-topics',[]).length;
}
})();
