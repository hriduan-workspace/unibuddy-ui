
/* UniScholar 2026-12-28.
   In-platform scholarly search in UniBuddy brand. Lawful free APIs only:
   Crossref (primary, keyless, CORS) merged with OpenAlex when it answers.
   Google Scholar has no official public API and does not allow automated
   access or embedding, so it is offered only as a clearly labelled
   external search link, never scraped, iframed or miscredited. */
(() => {
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeHttps=u=>{try{const x=new URL(String(u||''));return x.protocol==='https:'?x.href:'';}catch{return '';}};
const state={tab:'papers',results:[],page:1,query:'',saved:JSON.parse(localStorage.getItem('ub-scholar-saved')||'[]'),alerts:JSON.parse(localStorage.getItem('ub-scholar-alerts')||'[]')};
const uniName=()=>{try{const c=JSON.parse(localStorage.getItem('ub-user-context')||'{}');return c.universityName||c.university||'American International University-Bangladesh';}catch{return 'American International University-Bangladesh';}};
function saveList(){localStorage.setItem('ub-scholar-saved',JSON.stringify(state.saved));renderSaved();}
function yearOfCrossref(it){const p=it.published||it['published-print']||it['published-online']||it.created;return p?.['date-parts']?.[0]?.[0]||null;}
function stripJats(s){return s?String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim():'';}
function abstractFromOpenAlex(inv){if(!inv)return '';const words=[];for(const[w,idx]of Object.entries(inv))for(const i of idx)words[i]=w;return words.join(' ');}
const inflight=new Map();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function fetchJson(url,signal){
  // Dedupe identical in-flight requests; a caller whose search was
  // superseded is stopped by the search token before rendering, so a
  // shared request can never paint mismatched results.
  if(inflight.has(url)){
   try{return await inflight.get(url);}
   catch(e){
    // A shared request started by a superseded Papers search may be
    // aborted when the user clicks Journals/Authors. That abort must
    // never poison the new tab: retry once as a fresh request.
    if(signal?.aborted||e.name!=='AbortError')throw e;
    inflight.delete(url);return fetchJson(url,signal);
   }
  }
  const job=fetchJsonInner(url,signal);inflight.set(url,job);
  try{return await job;}finally{if(inflight.get(url)===job)inflight.delete(url);}}
async function fetchJsonInner(url,signal){
  // Short session cache plus polite reuse: repeated identical searches
  // do not hammer the free scholarly APIs.
  try{const hit=JSON.parse(sessionStorage.getItem('ub-scholar-cache:'+url)||'null');if(hit&&Date.now()-hit.at<600000)return hit.data;}catch{}
  let lastError;
  for(let attempt=0;attempt<3;attempt++){
   const timeout=new AbortController();const timer=setTimeout(()=>timeout.abort(),12000);
   const signals=[timeout.signal,signal].filter(Boolean);
   const combined=signals.length>1&&AbortSignal.any?AbortSignal.any(signals):signals[0];
   try{
    const r=await fetch(url,{headers:{Accept:'application/json'},signal:combined});
    if(!r.ok){const e=new Error(r.status);e.status=r.status;throw e;}
    const data=await r.json();
    try{sessionStorage.setItem('ub-scholar-cache:'+url,JSON.stringify({at:Date.now(),data}));}catch{}
    return data;
   }catch(e){
    lastError=e;
    if(signal?.aborted)throw e;
    const retryable=!e.status||e.status>=500||e.name==='AbortError'; // 429 = busy source: fall back at once, never stall results
    if(!retryable||attempt===2)throw e;
    await sleep(450*Math.pow(2,attempt)+Math.random()*250);
   }finally{clearTimeout(timer);}
  }
  throw lastError;}
async function searchCrossref(q,f,signal){
 const params=new URLSearchParams({query:f.phrase?`"${f.phrase}" ${q}`:q,rows:'20',offset:String(((f.page||1)-1)*20),select:'DOI,title,author,published,published-print,published-online,created,container-title,is-referenced-by-count,URL,type,abstract,publisher,ISSN,license,update-to,relation'});
 if(f.type)params.set('filter',`type:${f.type}`);
 if(f.from||f.to){const parts=[];if(f.from)parts.push(`from-pub-date:${f.from}-01-01`);if(f.to)parts.push(`until-pub-date:${f.to}-12-31`);params.append('filter',parts.join(','));}
 if(f.author)params.set('query.author',f.author);
 if(f.title)params.set('query.title',f.title);
 if(f.venue)params.set('query.container-title',f.venue);
 if(f.sort==='newest'){params.set('sort','published');params.set('order','desc');}
 if(f.sort==='citations'){params.set('sort','is-referenced-by-count');params.set('order','desc');}
 const d=await fetchJson('https://api.crossref.org/works?'+params,signal);
 return (d.message.items||[]).map(it=>({
  id:'doi:'+(it.DOI||'').toLowerCase(),title:(it.title||[])[0]||'Untitled',
  authors:(it.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).filter(Boolean),
  affiliations:(it.author||[]).flatMap(a=>(a.affiliation||[]).map(x=>x.name)).filter(Boolean),
  year:yearOfCrossref(it),venue:(it['container-title']||[])[0]||it.publisher||'',
  citations:it['is-referenced-by-count']??null,doi:it.DOI||'',type:it.type||'',
  abstract:stripJats(it.abstract),abstractLicence:(it.license||[]).map(l=>l.URL).find(u=>/creativecommons/i.test(u||''))||'',
  licence:(it.license||[]).map(l=>l.URL).filter(Boolean)[0]||'',
  integrity:(it['update-to']||[]).map(u=>u.type).filter(Boolean),
  issn:(it.ISSN||[])[0]||'',oa:false,pdf:'',url:it.DOI?`https://doi.org/${it.DOI}`:(it.URL||''),
  source:'Crossref'}));
}
async function searchOpenAlex(q,f,signal){
 const params=new URLSearchParams({search:[q,f.phrase?`"${f.phrase}"`:'',f.author||'',f.title||'',f.venue||''].filter(Boolean).join(' '),'per-page':'20',page:String(f.page||1),select:'id,title,publication_year,cited_by_count,doi,authorships,primary_location,open_access,type,abstract_inverted_index,best_oa_location,locations,related_works,cited_by_api_url,is_retracted,open_access'});
 const filters=[];if(f.from)filters.push(`from_publication_date:${f.from}-01-01`);if(f.to)filters.push(`to_publication_date:${f.to}-12-31`);
 if(f.oa)filters.push('is_oa:true');if(filters.length)params.set('filter',filters.join(','));
 if(f.sort==='newest')params.set('sort','publication_date:desc');
 if(f.sort==='citations')params.set('sort','cited_by_count:desc');
 const d=await fetchJson('https://api.openalex.org/works?'+params,signal);
 return (d.results||[]).map(w=>({
  id:'doi:'+(w.doi||'').replace('https://doi.org/','').toLowerCase()||w.id,title:w.title||'Untitled',
  authors:(w.authorships||[]).map(a=>a.author?.display_name).filter(Boolean),
  affiliations:(w.authorships||[]).flatMap(a=>(a.institutions||[]).map(i=>i.display_name)).filter(Boolean),
  year:w.publication_year||null,venue:w.primary_location?.source?.display_name||'',
  citations:w.cited_by_count??null,doi:(w.doi||'').replace('https://doi.org/',''),type:w.type||'',
  abstract:abstractFromOpenAlex(w.abstract_inverted_index),abstractLicence:'CC0 metadata (OpenAlex)',
  licence:w.best_oa_location?.license||w.open_access?.oa_status||'',
  integrity:w.is_retracted?['retracted']:[],
  version:w.primary_location?.version||'',issn:w.primary_location?.source?.issn_l||'',
  oa:!!w.open_access?.is_oa,
  pdf:w.best_oa_location?.pdf_url||'',url:w.doi||w.id,source:'OpenAlex',openAlexId:w.id,related:w.related_works||[],versions:(w.locations||[]).map(l=>({name:l.source?.display_name||'Version',url:l.landing_page_url||l.pdf_url||'',pdf:l.pdf_url||''})).filter(v=>v.url)}));
}
async function searchJournals(q,signal){
 const query=q||'';
 try{
  const params=new URLSearchParams({query,rows:'20'});
  const d=await fetchJson('https://api.crossref.org/journals?'+params,signal);
  const rows=(d.message.items||[]).map(j=>({id:'issn:'+((j.ISSN||[])[0]||j.title),title:j.title||'Untitled journal',
   authors:[],affiliations:[],year:null,venue:j.publisher||'',citations:null,doi:'',type:'journal',
   abstract:`${(j.counts?.['total-dois']??'').toLocaleString?.()||j.counts?.['total-dois']||''} indexed articles. ISSN: ${(j.ISSN||[]).join(', ')||'not listed'}.`,
   oa:false,pdf:'',url:'',source:'Crossref',journal:true,issn:(j.ISSN||[])[0]||''}));
  if(rows.length)return rows;
  throw new Error('no journal rows');
 }catch(e){
  if(signal?.aborted)throw e;
  // Fallback source so a Journals click still updates when Crossref
  // is busy or returns nothing for a valid journal query.
  const d=await fetchJson('https://api.openalex.org/sources?'+new URLSearchParams({search:query,'per-page':'20',select:'id,display_name,host_organization_name,works_count,cited_by_count,issn_l,issn,type,homepage_url'}),signal);
  return (d.results||[]).filter(s=>!s.type||s.type==='journal').map(s=>({id:'issn:'+(s.issn_l||s.id),title:s.display_name||'Untitled journal',
   authors:[],affiliations:[],year:null,venue:s.host_organization_name||'',citations:s.cited_by_count??null,doi:'',type:'journal',
   abstract:`${(s.works_count??'').toLocaleString?.()||s.works_count||''} indexed works. ISSN: ${(s.issn||[]).join(', ')||s.issn_l||'not listed'}.`,
   oa:false,pdf:'',url:s.homepage_url||'',source:'OpenAlex',journal:true,issn:s.issn_l||(s.issn||[])[0]||''}));
 }
}
function citationLabel(r){
 const today=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 if(r.citationCounts&&Object.keys(r.citationCounts).length)
  return Object.entries(r.citationCounts).map(([src,n])=>`${n} citations (${src}, ${today})`).join(' · ');
 return r.citations!==null&&r.citations!==undefined?`${r.citations} citations (${r.source}, ${today})`:'';
}
function versionLabel(r){
 if(r.type==='posted-content'||r.version==='submittedVersion')return 'Preprint — not yet peer reviewed';
 if(r.version==='acceptedVersion')return 'Accepted manuscript';
 if(r.version==='publishedVersion'||r.type==='journal-article')return 'Published version';
 return '';
}
function merge(a,b){const map=new Map();for(const r of[...a,...b]){const k=r.id&&r.id!=='doi:'?r.id:r.title.toLowerCase();const old=map.get(k);if(!old)map.set(k,r);else map.set(k,{...old,...Object.fromEntries(Object.entries(r).filter(([,v])=>v!==''&&v!==null&&(!Array.isArray(v)||v.length))),source:old.source===r.source?old.source:old.source+' + '+r.source,oa:old.oa||r.oa,pdf:old.pdf||r.pdf,
 abstract:(r.abstractLicence?r.abstract:old.abstract)||old.abstract||'',
 abstractLicence:(r.abstractLicence?r.abstractLicence:old.abstractLicence)||'',
 licence:old.licence||r.licence||'',integrity:[...new Set([...(old.integrity||[]),...(r.integrity||[])])],
 citationCounts:{...(old.citationCounts||(old.citations!==null&&old.citations!==undefined?{[old.source]:old.citations}:{})),...(r.citationCounts||(r.citations!==null&&r.citations!==undefined?{[r.source]:r.citations}:{}))},affiliations:[...new Set([...(old.affiliations||[]),...(r.affiliations||[])])]});}return[...map.values()];}
function isOwnUni(r){const u=uniName().toLowerCase();const short=u.includes('american international')?'aiub':'';return (r.affiliations||[]).some(a=>a.toLowerCase().includes(u)||(short&&a.toLowerCase().includes(short)));}
function detailHtml(r,i){return `
   ${r.abstract&&r.abstractLicence?`<h4>Abstract</h4><p>${esc(r.abstract)}</p><p class="ub-paper-meta">Abstract shown in full as provided, under: ${esc(r.abstractLicence)}. It is never shortened or rewritten by UniBuddy.</p>`:r.abstract?`<h4>Abstract</h4><p>The abstract for this work is held by its publisher and its licence does not clearly allow republication here, so UniBuddy does not copy it. <a href="${esc(safeHttps(r.url))}" target="_blank" rel="noopener">Read it at the publisher</a>.</p>`:'<p>No abstract is available from the data source for this record.</p>'}
   ${r.pdf?`<p class="ub-paper-meta">Open-access full text licence: ${esc(r.licence||'stated at the source')}. The file stays with its host; UniBuddy links to it and does not copy it.</p>`:r.doi?`<p class="ub-paper-meta">No open-access copy was found in the sources checked. UniBuddy shows metadata and the publisher link only, never a copied PDF.</p>`:''}
   ${(r.integrity||[]).length?`<p class="ub-paper-meta"><strong>Integrity notice:</strong> the record source flags this work as ${esc(r.integrity.join(', '))}. Check the publisher record before citing it.</p>`:''}
   ${r.affiliations?.length?`<h4>Affiliations</h4><p>${esc([...new Set(r.affiliations)].slice(0,8).join('; '))}</p>`:''}
   ${r.versions?.length?`<h4>Versions and full-text locations</h4><p>${r.versions.slice(0,6).map(v=>`<a href="${esc(safeHttps(v.pdf||v.url))}" target="_blank" rel="noopener">${esc(v.name)}${v.pdf?' (PDF)':''}</a>`).join(' · ')}</p>`:''}
   <div class="ub-subresults" id="sub-${i}"></div>
   <p class="ub-paper-meta">Provenance: metadata from ${esc(r.source)}, retrieved ${esc(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))}.${r.doi?` Canonical DOI: <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">https://doi.org/${esc(r.doi)}</a>.`:''}${r.issn?` Venue ISSN: ${esc(r.issn)}.`:''} Citation counts are labelled by source and date because services count differently; they are never merged into one number.</p>
   <p class="ub-paper-meta">Author and venue matching can be uncertain when names are shared. Check affiliations, ORCID and ISSN before relying on identity. Spotted an error, a retraction we missed, or content that should not be shown? <a href="report">Report it for correction or removal</a>.</p>
  `;}
function buildDetail(i){const d=$('#detail-'+i);if(d&&!d.dataset.built){d.innerHTML=detailHtml(state._rows[i],i);d.dataset.built='1';}return d;}
function render(){
 const list=$('#scholarResults');const f=filters();
 let rows=[...state.results];
 if(f.oa&&state.tab==='papers')rows=rows.filter(r=>r.oa||r.pdf);
 if(f.uniFirst)rows.sort((x,y)=>Number(isOwnUni(y))-Number(isOwnUni(x)));
 if(f.sort==='citations')rows.sort((x,y)=>(y.citations||0)-(x.citations||0));
 if(f.sort==='newest')rows.sort((x,y)=>(y.year||0)-(x.year||0));
 state._rows=rows;
 renderClusters(rows);
 const tabLabel={papers:'Papers',journals:'Journals',authors:'Authors'}[state.tab];
 list.dataset.scholarTab=state.tab;
 $('#scholarStatus').dataset.scholarTab=state.tab;
 $('#scholarStatus').textContent=rows.length?`${tabLabel}: ${rows.length} result${rows.length===1?'':'s'} inside UniScholar. Open a result for details, save it on this device, or follow its DOI to the publisher.`:`${tabLabel}: no results matched. Try fewer words, a wider year range, or another type.`;
 list.innerHTML=rows.map((r,i)=>`<li class="ub-paper">
  <div class="ub-paper-badges"><span class="ub-badge-chip">${esc(r.type||'work')}</span>${r.oa||r.pdf?'<span class="ub-badge-chip oa">Open access</span>':''}${isOwnUni(r)?'<span class="ub-badge-chip uni">Your university</span>':''}${citationLabel(r)?`<span class="ub-badge-chip">${esc(citationLabel(r))}</span>`:''}${versionLabel(r)?`<span class="ub-badge-chip uni">${esc(versionLabel(r))}</span>`:''}${(r.integrity||[]).length?`<span class="ub-badge-chip" style="background:#fde2e2;color:#8c1d1d">${esc(r.integrity.join(', '))} — check publisher record</span>`:''}</div>
  <h3>${r.url?`<a href="${esc(safeHttps(r.url))}" target="_blank" rel="noopener">${esc(r.title)}</a>`:esc(r.title)}</h3>
  ${r.authors.length?`<p class="ub-paper-authors">${esc(r.authors.slice(0,6).join(', '))}${r.authors.length>6?' and others':''}</p>`:''}
  <p class="ub-paper-venue">${esc([r.venue,r.year].filter(Boolean).join(' · '))}${r.doi?`${r.venue||r.year?' · ':''}DOI: ${esc(r.doi)}`:''}</p>
  <div class="ub-paper-actions">
   <button type="button" data-detail="${i}">Details</button>
   <button type="button" data-save="${i}">${state.saved.some(s=>s.id===r.id)?'Saved':'Save'}</button>
   <button type="button" data-share="${i}">Share</button>
   ${!r.journal&&!r.authorProfile?`<button type="button" data-cite="${i}">Cite</button>`:''}
   ${r.openAlexId?`<button type="button" data-cited="${i}">Cited by (${esc(r.citations??0)})</button><button type="button" data-related="${i}">Related papers</button>`:''}
   ${r.journal&&r.issn?`<button type="button" data-journal-works="${i}">Browse journal articles</button>`:''}
   ${r.authorProfile?`<button type="button" data-author-works="${i}">View author papers</button>`:''}
   ${r.pdf?`<a class="primary" href="${esc(safeHttps(r.pdf))}" target="_blank" rel="noopener">Open full text</a>`:''}
   ${r.url?`<a href="${esc(safeHttps(r.url))}" target="_blank" rel="noopener">${r.doi?'Publisher page (DOI)':'Open'}</a>`:''}
  </div>
  ${!r.journal?`<p class="ub-paper-ext">Optional external check: <a href="https://scholar.google.com/scholar?q=${encodeURIComponent(r.title)}" target="_blank" rel="noopener">search this title on Google Scholar (external site)</a></p>`:''}
  <div class="ub-paper-detail" id="detail-${i}" hidden></div></li>`).join('');
 list.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{const d=buildDetail(+b.dataset.detail);d.hidden=!d.hidden;b.textContent=d.hidden?'Details':'Hide details';});
 list.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{const r=rows[+b.dataset.save];const at=state.saved.findIndex(s=>s.id===r.id);if(at>=0)state.saved.splice(at,1);else state.saved.push(r);saveList();render();});
 list.querySelectorAll('[data-share]').forEach(b=>b.onclick=async()=>{const r=rows[+b.dataset.share];const text=`${r.title}${r.doi?' — https://doi.org/'+r.doi:''}`;try{if(navigator.share)await navigator.share({title:r.title,text,url:safeHttps(r.url)||location.href});else{await navigator.clipboard.writeText(text);b.textContent='Copied';}}catch{}});
 wireExtraActions(rows);
}
function renderSaved(){
 const box=$('#scholarSaved');if(!box)return;
 box.innerHTML=state.saved.length?`<h2>Saved on this device</h2><p class="ub-paper-meta">Saved papers stay in this browser only. Account sync is not connected yet.</p><ul class="ub-scholar-results">${state.saved.map(r=>`<li class="ub-paper"><h3>${esc(r.title)}</h3><p class="ub-paper-meta">${esc(r.authors?.slice(0,4).join(', ')||'')}${r.year?' · '+esc(r.year):''}${r.doi?'<br>DOI: '+esc(r.doi):''}</p></li>`).join('')}</ul>`:'';
}
function filters(){return{from:$('#scholarFrom').value,to:$('#scholarTo').value,type:$('#scholarType').value,sort:$('#scholarSort').value,oa:$('#scholarOA').checked,uniFirst:$('#scholarUni').checked,phrase:$('#scholarPhrase')?.value.trim()||'',author:$('#scholarAuthor')?.value.trim()||'',title:$('#scholarTitle')?.value.trim()||'',venue:$('#scholarVenue')?.value.trim()||'',doi:$('#scholarDoi')?.value.trim()||'',page:state.page};}
let searchSeq=0;let searchController=null;let debounceTimer=0;
function searchSignature(){const f=filters();return JSON.stringify({tab:state.tab,q:$('#scholarQuery').value.trim(),...f,page:state.page});}
function setStatus(text,mode){const el=$('#scholarStatus');el.textContent=text;el.dataset.state=mode||'';el.setAttribute('aria-busy',mode==='busy'?'true':'false');}
async function run(ev){
 ev?.preventDefault();
 clearTimeout(debounceTimer);
 const q=$('#scholarQuery').value.trim();const f0=filters();
 const token=++searchSeq;
 searchController?.abort();searchController=new AbortController();const signal=searchController.signal;
 const signature=searchSignature();
 const current=()=>token===searchSeq&&signature===searchSignature();
 if(!q&&!f0.doi&&!f0.author&&!f0.title){state.results=[];state._rows=[];$('#scholarResults').innerHTML='';renderClusters([]);setStatus('Type a topic, title, author or DOI to search. Results update as you type.');const m=$('#scholarMore');if(m)m.hidden=true;return;}
 state.query=q;
 const started=performance.now();
 setStatus(`${{papers:'Papers',journals:'Journals',authors:'Authors'}[state.tab]}: searching for \u201c${q||f0.doi||f0.author||f0.title||f0.venue}\u201d\u2026`,'busy');
 const list=$('#scholarResults');list.setAttribute('aria-busy','true');list.classList.add('ub-stale');
 if(state.page===1&&!state.results.length)list.innerHTML='<li class="ub-skeleton" aria-hidden="true"><span></span><span></span><span></span></li>'.repeat(3);
 const f=filters();
 try{
  if(state.tab==='journals'){const rows=await searchJournals(q||f.venue||f.title||f.author,signal);if(!current())return;state.results=rows;}
  else if(state.tab==='authors'){const rows=await searchAuthors(q||f.author||f.title,signal);if(!current())return;state.results=rows;}
  else if(f.doi||/^10\.\d{4,9}\//.test(q)){
   const doi=(f.doi||q).replace(/^https?:\/\/doi\.org\//,'');
   const settled=await Promise.allSettled([fetchJson('https://api.crossref.org/works/'+encodeURIComponent(doi),signal),searchOpenAlex(doi,f,signal)]);
   if(!current())return;
   const cr=settled[0].status==='fulfilled'?settled[0].value.message:null;
   const fromCr=cr?[{id:'doi:'+doi.toLowerCase(),title:(cr.title||[])[0]||'Untitled',authors:(cr.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')),affiliations:[],year:yearOfCrossref(cr),venue:(cr['container-title']||[])[0]||cr.publisher||'',citations:cr['is-referenced-by-count']??null,doi:cr.DOI||doi,type:cr.type||'',abstract:stripJats(cr.abstract),oa:false,pdf:'',url:cr.URL||('https://doi.org/'+doi),source:'Crossref'}]:[];
   const fromOa=settled[1].status==='fulfilled'?settled[1].value.filter(r=>r.doi.toLowerCase()===doi.toLowerCase()):[];
   if(!fromCr.length&&!fromOa.length)throw new Error('doi not found');
   state.results=merge(fromCr,fromOa);
  }
  else{
   // Progressive: show the first reliable source the moment it
   // answers, then merge the second in. Every paint is guarded by
   // token + signature, so a slower earlier query can never
   // overwrite newer results.
   const base=state.page>1?state.results:[];
   const parts=[null,null];let failed=0;
   await Promise.all([searchCrossref(q,f,signal),searchOpenAlex(q,f,signal)].map((job,idx)=>job.then(v=>{
     if(!current())return;
     parts[idx]=v;const merged=merge(parts[0]||[],parts[1]||[]);
     state.results=state.page>1?merge(base,merged):merged;render();
     setStatus(`${state.results.length} result${state.results.length===1?'':'s'} for \u201c${q}\u201d so far. Checking the other source\u2026`,'busy');
   }).catch(e=>{if(!signal.aborted)failed++;})));
   if(!current())return;
   if(parts.every(v=>v===null))throw new Error('all sources failed');
   if(failed)$('#scholarStatus').dataset.note='One data source is busy right now, so these results come from the other source only.';
  }
  if(!current())return;
  render();
  const more=$('#scholarMore');if(more)more.hidden=!(state.tab==='papers'&&state.results.length>=20);
  const secs=((performance.now()-started)/1000).toFixed(1);
  const note=$('#scholarStatus').dataset.note;delete $('#scholarStatus').dataset.note;
  setStatus($('#scholarStatus').textContent+` Updated in ${secs}s.`+(note?' '+note:''));
 }catch(e){
  if(!current()||signal.aborted)return;
  state.results=[];state._rows=[];list.innerHTML='';renderClusters([]);
  setStatus('Scholarly search could not reach its data sources right now. No results are shown rather than unreliable ones. Check your connection, then press Search to retry.','error');
 }finally{
  if(token===searchSeq){list.removeAttribute('aria-busy');list.classList.remove('ub-stale');}
 }
}
function scheduleRun(delay){
 clearTimeout(debounceTimer);
 const q=$('#scholarQuery').value.trim();const f=filters();
 if(q.length>0&&q.length<3&&!/^10\.\d{4,9}\//.test(q)&&!f.doi){setStatus('Keep typing \u2014 results update automatically from three characters.');return;}
 if(state.results.length)setStatus('Updating results\u2026','busy');
 debounceTimer=setTimeout(()=>{state.page=1;run();},delay??350);
}
function renderClusters(rows){
 const box=$('#scholarClusters');if(!box)return;
 if(!rows.length){box.innerHTML='';return;}
 const countBy=key=>{const m=new Map();rows.forEach(r=>{const k=key(r);if(k)m.set(k,(m.get(k)||0)+1);});return[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6);};
 const groups=[...countBy(r=>r.type).map(([k,v])=>['Type',k,v]),...countBy(r=>r.year&&String(Math.floor(r.year/10)*10)+'s').map(([k,v])=>['Decade',k,v]),...countBy(r=>r.venue).slice(0,3).map(([k,v])=>['Venue',k,v])];
 box.innerHTML='<span class="ub-paper-meta">Groups in these results:</span>'+groups.map(([g,k,v])=>`<button type="button" data-cluster="${esc(k)}">${esc(g)}: ${esc(k)} (${v})</button>`).join('');
 box.querySelectorAll('[data-cluster]').forEach(b=>b.onclick=()=>{$('#scholarQuery').value=(state.query+' '+b.dataset.cluster).trim();state.page=1;run();});
}
function citationText(r,style){
 const authors=r.authors||[];const year=r.year||'n.d.';const title=r.title||'Untitled';const venue=r.venue||'';const doi=r.doi||'';
 const key=((authors[0]||'anon').split(' ').pop()||'anon').replace(/[^A-Za-z]/g,'')+(r.year||'');
 if(style==='BibTeX')return `@article{${key},\n  title = {${title}},\n  author = {${authors.join(' and ')}},\n  journal = {${venue}},\n  year = {${year}}${doi?`,\n  doi = {${doi}}`:''}\n}`;
 if(style==='RIS')return ['TY  - JOUR',`TI  - ${title}`,...authors.map(a=>`AU  - ${a}`),venue?`JO  - ${venue}`:'',`PY  - ${year}`,doi?`DO  - ${doi}`:'','ER  - '].filter(Boolean).join('\n');
 if(style==='APA')return `${authors.join(', ')} (${year}). ${title}. ${venue}${doi?`. https://doi.org/${doi}`:''}`;
 if(style==='MLA')return `${authors[0]||''}${authors.length>1?', et al':''}. "${title}." ${venue}, ${year}${doi?`, doi:${doi}`:''}.`;
 return `${authors.join(', ')}, "${title}," ${venue}, ${year}${doi?`, doi: ${doi}`:''}.`;
}
async function searchAuthors(q,signal){
 let d;
 try{
  d=await fetchJson('https://api.openalex.org/authors?'+new URLSearchParams({search:q,'per-page':'20',select:'id,display_name,works_count,cited_by_count,last_known_institutions,topics,orcid'}),signal);
 }catch(e){
  if(signal?.aborted)throw e;
  // Reliable fallback: aggregate real Crossref records for this
  // author query. Counts are labelled as returned-record counts,
  // never presented as complete author totals.
  const works=await searchCrossref(q,{...filters(),author:q,page:1},signal);
  const byName=new Map();
  for(const w of works)for(const name of w.authors){
   if(!name.toLowerCase().includes(q.toLowerCase().split(' ').pop()))continue;
   const old=byName.get(name)||{id:'author:'+name.toLowerCase(),title:name,authors:[],affiliations:[],year:null,venue:'',citations:null,doi:'',type:'author',abstract:'',oa:false,pdf:'',url:'',source:'Crossref',authorProfile:true,_works:0,_cites:0};
   old._works++;old._cites+=w.citations||0;
   old.affiliations=[...new Set([...old.affiliations,...(w.affiliations||[])])];
   byName.set(name,old);
  }
  const rows=[...byName.values()].sort((a,b)=>b._cites-a._cites).slice(0,20);
  rows.forEach(r=>{r.venue=r.affiliations.slice(0,2).join(', ');r.abstract=`${r._works} returned Crossref record${r._works===1?'':'s'} for this search, ${r._cites} citations across those returned records. Complete author totals need the author source, which is busy right now.`;delete r._works;delete r._cites;});
  if(rows.length)return rows;
  throw e;
 }
 return (d.results||[]).map(a=>({id:a.id,title:a.display_name,authors:[],affiliations:(a.last_known_institutions||[]).map(i=>i.display_name),year:null,
  venue:(a.last_known_institutions||[]).map(i=>i.display_name).join(', '),citations:a.cited_by_count,doi:'',type:'author',
  abstract:`${a.works_count} works · ${a.cited_by_count} citations${a.topics?.length?'. Topics: '+a.topics.slice(0,4).map(t=>t.display_name).join(', '):''}${a.orcid?'. ORCID: '+a.orcid:''}`,
  oa:false,pdf:'',url:a.id,source:'OpenAlex',authorProfile:true,openAlexId:a.id}));
}
function subList(el,rows,label){
 el.innerHTML=`<h4>${esc(label)}</h4>`+(rows.length?rows.slice(0,10).map(r=>`<div class="ub-paper"><h3>${esc(r.title)}</h3><p class="ub-paper-meta">${esc((r.authors||[]).slice(0,4).join(', '))}${r.year?' · '+esc(r.year):''}${r.venue?' · '+esc(r.venue):''}${r.doi?'<br>DOI: '+esc(r.doi):''}</p>${r.url?`<p><a href="${esc(safeHttps(r.url))}" target="_blank" rel="noopener">Open record</a></p>`:''}</div>`).join(''):'<p>No records returned by the data source.</p>');
}
function wireExtraActions(rows){
 const list=$('#scholarResults');
 list.querySelectorAll('[data-cite]').forEach(b=>b.onclick=()=>{
  const r=rows[+b.dataset.cite];const d=buildDetail(+b.dataset.cite);d.hidden=false;
  let box=d.querySelector('.ub-cite-area');
  if(!box){box=document.createElement('div');box.className='ub-cite-area';d.append(box);}
  box.innerHTML=`<h4>Citation export</h4><div class="ub-paper-actions">${['BibTeX','RIS','APA','MLA','IEEE'].map(s=>`<button type="button" data-style="${s}">${s}</button>`).join('')}<button type="button" data-download>Download .bib</button></div><p class="ub-cite-box"></p>`;
  const show=style=>{box.querySelector('.ub-cite-box').textContent=citationText(r,style);};
  box.querySelectorAll('[data-style]').forEach(x=>x.onclick=async()=>{show(x.dataset.style);try{await navigator.clipboard.writeText(citationText(r,x.dataset.style));x.textContent=x.dataset.style+' copied';}catch{}});
  box.querySelector('[data-download]').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([citationText(r,'BibTeX')],{type:'text/plain'}));a.download='unibuddy-scholar-citation.bib';a.click();URL.revokeObjectURL(a.href);};
  show('APA');
 });
 const loadSub=async(b,label,fn)=>{const d=$('#detail-'+b.dataset.cited||b.dataset.related||b.dataset.journalWorks||b.dataset.authorWorks);};
 list.querySelectorAll('[data-cited]').forEach(b=>b.onclick=async()=>{
  const r=rows[+b.dataset.cited];buildDetail(+b.dataset.cited).hidden=false;const el=$('#sub-'+b.dataset.cited);el.innerHTML='<p>Loading citing papers…</p>';
  try{const id=r.openAlexId.split('/').pop();const d=await fetchJson(`https://api.openalex.org/works?filter=cites:${id}&per-page=10&select=id,title,publication_year,doi,authorships,primary_location`);
   subList(el,(d.results||[]).map(w=>({title:w.title,authors:(w.authorships||[]).map(a=>a.author?.display_name).filter(Boolean),year:w.publication_year,venue:w.primary_location?.source?.display_name||'',doi:(w.doi||'').replace('https://doi.org/',''),url:w.doi||w.id})),'Papers citing this work');
  }catch{el.innerHTML='<p>Cited-by browsing is unavailable right now because its data source is busy. The citation count above still comes from the record source.</p>';}
 });
 list.querySelectorAll('[data-related]').forEach(b=>b.onclick=async()=>{
  const r=rows[+b.dataset.related];buildDetail(+b.dataset.related).hidden=false;const el=$('#sub-'+b.dataset.related);el.innerHTML='<p>Loading related papers…</p>';
  try{const ids=(r.related||[]).slice(0,5);const got=await Promise.allSettled(ids.map(id=>fetchJson(id.replace('https://openalex.org/','https://api.openalex.org/works/')+'?select=id,title,publication_year,doi,authorships,primary_location')));
   subList(el,got.filter(g=>g.status==='fulfilled').map(g=>g.value).map(w=>({title:w.title,authors:(w.authorships||[]).map(a=>a.author?.display_name).filter(Boolean),year:w.publication_year,venue:w.primary_location?.source?.display_name||'',doi:(w.doi||'').replace('https://doi.org/',''),url:w.doi||w.id})),'Related papers');
  }catch{el.innerHTML='<p>Related papers are unavailable right now because their data source is busy.</p>';}
 });
 list.querySelectorAll('[data-journal-works]').forEach(b=>b.onclick=async()=>{
  const r=rows[+b.dataset.journalWorks];buildDetail(+b.dataset.journalWorks).hidden=false;const el=$('#sub-'+b.dataset.journalWorks);el.innerHTML='<p>Loading journal articles…</p>';
  try{const rows2=await searchCrossref('',{...filters(),page:1});subList(el,rows2,'Recent articles from this journal');}
  catch{try{const d=await fetchJson(`https://api.crossref.org/journals/${encodeURIComponent(r.issn)}/works?rows=10&sort=published&order=desc&select=DOI,title,author,published,container-title,is-referenced-by-count,URL,type`);
   subList(el,(d.message.items||[]).map(it=>({title:(it.title||[])[0],authors:(it.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')),year:yearOfCrossref(it),venue:(it['container-title']||[])[0]||'',doi:it.DOI,url:it.URL})),'Recent articles from this journal');
  }catch{el.innerHTML='<p>Journal articles could not be loaded right now.</p>';}}
 });
 list.querySelectorAll('[data-author-works]').forEach(b=>b.onclick=async()=>{
  const r=rows[+b.dataset.authorWorks];buildDetail(+b.dataset.authorWorks).hidden=false;const el=$('#sub-'+b.dataset.authorWorks);el.innerHTML='<p>Loading author papers…</p>';
  try{const id=r.openAlexId.split('/').pop();const d=await fetchJson(`https://api.openalex.org/works?filter=authorships.author.id:${id}&per-page=10&sort=cited_by_count:desc&select=id,title,publication_year,doi,authorships,primary_location,cited_by_count`);
   subList(el,(d.results||[]).map(w=>({title:w.title,authors:(w.authorships||[]).map(a=>a.author?.display_name).filter(Boolean),year:w.publication_year,venue:w.primary_location?.source?.display_name||'',doi:(w.doi||'').replace('https://doi.org/',''),url:w.doi||w.id})),'Most cited papers by this author');
  }catch{el.innerHTML='<p>Author papers are unavailable right now because their data source is busy.</p>';}
 });
}

document.addEventListener('DOMContentLoaded',()=>{
 $('#scholarForm').addEventListener('submit',ev=>{state.page=1;run(ev);});
 $('#scholarMore')?.addEventListener('click',()=>{state.page++;run();});
 const renderAlerts=()=>{const ul=$('#scholarAlertList');if(ul)ul.innerHTML=state.alerts.map(a=>`<li>${esc(a)} <span class="ub-paper-meta">(saved on this device, not connected)</span></li>`).join('');};
 $('#scholarAlert')?.addEventListener('click',()=>{const q=$('#scholarQuery').value.trim();if(!q)return;if(!state.alerts.includes(q))state.alerts.push(q);localStorage.setItem('ub-scholar-alerts',JSON.stringify(state.alerts));renderAlerts();});
 renderAlerts();
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')){e.preventDefault();$('#scholarQuery').focus();}});
 document.querySelectorAll('[data-scholar-tab]').forEach(t=>t.addEventListener('click',()=>{
  clearTimeout(debounceTimer);
  state.tab=t.dataset.scholarTab;
  document.querySelectorAll('[data-scholar-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===t)));
  $('#scholarType').disabled=state.tab!=='papers';
  state.page=1;state.results=[];state._rows=[];
  const list=$('#scholarResults');list.innerHTML='';list.dataset.scholarTab=state.tab;renderClusters([]);
  const more=$('#scholarMore');if(more)more.hidden=true;
  run();
 }));
 // Live dynamic search: typing, advanced fields, filters, sort and
 // checkboxes all update immediately (debounced, race-guarded).
 ['scholarQuery','scholarPhrase','scholarAuthor','scholarTitle','scholarVenue','scholarDoi'].forEach(id=>$('#'+id)?.addEventListener('input',()=>scheduleRun(350)));
 ['scholarFrom','scholarTo'].forEach(id=>$('#'+id).addEventListener('input',()=>scheduleRun(450)));
 ['scholarType','scholarSort'].forEach(id=>$('#'+id).addEventListener('change',()=>{if(state.results.length)render();scheduleRun(120);}));
 ['scholarOA','scholarUni'].forEach(id=>$('#'+id).addEventListener('change',()=>{if(state.results.length)render();scheduleRun(120);}));
 const q=new URLSearchParams(location.search).get('q');if(q){$('#scholarQuery').value=q;run();}
 renderSaved();
});
})();
