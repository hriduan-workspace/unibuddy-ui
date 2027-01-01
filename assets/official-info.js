(() => {
  'use strict';
  const root = document.getElementById('officialInfo');
  if (!root) return;
  const DATA = window.UniBuddy_OFFICIAL_INFO || { universities: {} };
  const universities = window.UniBuddy_UNIVERSITIES || [];
  const uniId = item => item.isolation?.university_id || item.database_section || '';
  const el = (tag, text, cl) => { const n=document.createElement(tag); if(text!==undefined)n.textContent=text; if(cl)n.className=cl; return n; };
  const sections = [
    ['scholarships','Scholarships and waivers'],
    ['awards','Awards and medals'],
    ['grading','Grading structure'],
    ['structure','Academic structure'],
    ['fees','Department and program credit fees and other fees'],
    ['rankings','Recent rankings and achievements'],
    ['accreditations','UGC approval and status, BAETE and IEB accreditation'],
    ['partnerships','Partnerships and collaborations'],
    ['employment','Graduate employment and job rate']
  ];
  const tools = el('div', undefined, 'ub-official-tools');
  // Isolation: a student only ever sees their own university information.
  let ownId='aiub';
  try{ownId=JSON.parse(localStorage.getItem('ub-preview-context')||'{}').universityId||'aiub';}catch{}
  const ownName=(universities.find(u=>uniId(u)===ownId)||{}).name||DATA.universities[ownId]?.name||'Your university';
  const select={value:ownId};
  const note = el('p','Showing '+ownName+' only, based on your university information. Other universities are never shown. Official sources checked 29 December 2026. UniBuddy catalogue is independent and not university-confirmed.');
  tools.append(note);
  const grid = el('div', undefined, 'ub-official-grid');
  root.replaceChildren(tools,grid);
  function render(){
    grid.replaceChildren();
    const info = DATA.universities[select.value] || {};
    sections.forEach(([key,title])=>{
      const card=el('article',undefined,'ub-official-card');
      card.append(el('h3',title));
      const sec=info[key];
      if(sec?.confidential){ card.append(el('p','Confidential','ub-official-state')); }
      else if(sec?.items?.length){
        const ul=el('ul');
        sec.items.forEach(item=>ul.append(el('li',item)));
        card.append(ul);
      } else {
        card.append(el('p','No Official Sources','ub-official-state'));
      }
      if(sec?.source){
        const a=el('a','Official source ↗','ub-official-source');
        a.href=sec.source;a.target='_blank';a.rel='noopener noreferrer';card.append(a);
      }
      grid.append(card);
    });
  }
  render();
})();
