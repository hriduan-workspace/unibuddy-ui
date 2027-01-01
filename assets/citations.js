
/* UniBuddy Citations 2026-12-28. Own citation engine in UniBuddy brand.
   Metadata only from lawful free APIs (Crossref DOI/title, Open Library
   ISBN) or the user's own typing. Nothing is invented: missing fields
   are warned about and left out. URL metadata is attempted only from
   the public page itself and failure is reported honestly. */
(() => {
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STYLES=['APA 7','MLA 9','Chicago author-date','Chicago notes-bibliography','Harvard','IEEE','Vancouver','AMA','ACS','Turabian','CSE','ASA','AAA','APSA','Bluebook basics','BibTeX','RIS','EndNote XML'];
const state={sources:JSON.parse(localStorage.getItem('ub-cite-sources')||'[]')};
const fields=['type','authors','title','container','year','volume','issue','pages','publisher','place','doi','url','isbn','accessed','edition'];
function readForm(){const o={};fields.forEach(f=>o[f]=$('#cite-'+f).value.trim());return o;}
function fillForm(o){fields.forEach(f=>{$('#cite-'+f).value=o[f]||'';});}
function authorList(s){return (s.authors||'').split(/;|\n/).map(a=>a.trim()).filter(Boolean);}
function splitName(a){const p=a.replace(/,/g,' ').split(/\s+/).filter(Boolean);if(p.length<2)return{family:a,given:''};return{family:p[p.length-1],given:p.slice(0,-1).join(' ')};}
function initials(g){return g.split(/[\s-]+/).filter(Boolean).map(w=>w[0].toUpperCase()+'.').join(' ');}
function authorsAPA(s){const a=authorList(s).map(x=>{const n=splitName(x);return n.given?`${n.family}, ${initials(n.given)}`:n.family;});if(a.length>1)return a.slice(0,-1).join(', ')+', & '+a[a.length-1];return a[0]||'';}
function authorsFull(s,invertFirst){return authorList(s).map((x,i)=>{const n=splitName(x);return invertFirst&&i===0&&n.given?`${n.family}, ${n.given}`:x;}).join(', ');}
function authorsInitialsFirst(s){return authorList(s).map(x=>{const n=splitName(x);return n.given?`${initials(n.given)} ${n.family}`:n.family;}).join(', ');}
function authorsVancouver(s){return authorList(s).map(x=>{const n=splitName(x);return n.given?`${n.family} ${n.given.split(/[\s-]+/).map(w=>w[0].toUpperCase()).join('')}`:n.family;}).join(', ');}
function inText(s,style){
 const a=authorList(s).map(x=>splitName(x).family);const y=s.year||'n.d.';
 const who=a.length===0?'Anonymous':a.length===1?a[0]:a.length===2?`${a[0]} and ${a[1]}`:`${a[0]} et al.`;
 if(style==='IEEE'||style==='Vancouver'||style==='AMA'||style==='ACS'||style==='CSE')return '[1]';
 if(style==='MLA 9')return `(${a[0]||'Anonymous'}${s.pages?' '+s.pages.split('-')[0]:''})`;
 if(style==='Chicago notes-bibliography'||style==='Turabian')return `${who}, "${s.title}," ${s.container||s.publisher||''} (${y})${s.pages?', '+s.pages:''}.`;
 if(style==='Bluebook basics')return `${who}, ${s.title}, ${s.volume||''} ${s.container||''} ${s.pages?s.pages.split('-')[0]:''} (${y}).`.replace(/\s+/g,' ');
 return `(${who}, ${y})`;
}
function reference(s,style){
 const y=s.year||'n.d.',t=s.title||'Untitled',c=s.container||'',vol=s.volume||'',iss=s.issue?`(${s.issue})`:'',pg=s.pages||'',doi=s.doi?`https://doi.org/${s.doi}`:'',url=s.url||doi;
 const bookLike=['book','chapter','thesis','report'].includes(s.type);
 switch(style){
  case 'APA 7':return `${authorsAPA(s)} (${y}). ${bookLike?t:t+'.'}${c?` ${c}${vol?`, ${vol}${iss}`:''}${pg?`, ${pg}`:''}.`:''}${s.publisher&&bookLike?` ${s.publisher}.`:''}${doi?' '+doi:''}`.replace(/\.\./g,'.');
  case 'MLA 9':return `${authorsFull(s,true)}. "${t}." ${c?c+', ':''}${vol?'vol. '+vol+', ':''}${s.issue?'no. '+s.issue+', ':''}${y}${pg?', pp. '+pg:''}${url?', '+url:''}.`;
  case 'Chicago author-date':return `${authorsFull(s,true)}. ${y}. "${t}." ${c} ${vol}${iss}${pg?': '+pg:''}. ${doi}`.trim();
  case 'Chicago notes-bibliography':case 'Turabian':return `${authorsFull(s,true)}. "${t}." ${c} ${vol}${iss} (${y})${pg?': '+pg:''}. ${doi}`.trim();
  case 'Harvard':return `${authorsAPA(s)} (${y}) '${t}', ${c}${vol?', '+vol+iss:''}${pg?', pp. '+pg:''}. ${doi?'Available at: '+doi:''}`.trim();
  case 'IEEE':return `[1] ${authorsInitialsFirst(s)}, "${t}," ${c}${vol?', vol. '+vol:''}${s.issue?', no. '+s.issue:''}${pg?', pp. '+pg:''}, ${y}${doi?', doi: '+s.doi:''}.`;
  case 'Vancouver':case 'AMA':return `${authorsVancouver(s)}. ${t}. ${c}. ${y}${vol?';'+vol+iss:''}${pg?':'+pg:''}. ${doi?'doi:'+s.doi:''}`.trim();
  case 'ACS':return `${authorsVancouver(s)}. ${t}. ${c} ${y}, ${vol}${iss}${pg?', '+pg:''}. ${doi?'DOI:'+s.doi:''}`.trim();
  case 'CSE':return `${authorsFull(s,true)}. ${y}. ${t}. ${c}. ${vol}${iss}${pg?':'+pg:''}.`;
  case 'ASA':return `${authorsFull(s,true)}. ${y}. "${t}." ${c} ${vol}${iss}${pg?':'+pg:''}.`;
  case 'AAA':return `${authorsFull(s,true)} ${y} ${t}. ${c} ${vol}${iss}${pg?':'+pg:''}.`;
  case 'APSA':return `${authorsFull(s,true)}. ${y}. "${t}." ${c} ${vol}${iss}: ${pg}.`;
  case 'Bluebook basics':return `${authorsFull(s,false)}, ${t}, ${vol} ${c} ${pg} (${y}).`.replace(/\s+/g,' ');
  case 'BibTeX':{const key=((authorList(s)[0]||'anon').split(' ').pop()||'anon').replace(/[^A-Za-z]/g,'')+(s.year||'');
   const kind={journal:'article',book:'book',chapter:'incollection',conference:'inproceedings',thesis:'phdthesis',website:'misc',report:'techreport',dataset:'misc',software:'misc',video:'misc',news:'article',patent:'misc'}[s.type]||'misc';
   return `@${kind}{${key},\n  title = {${t}},\n  author = {${authorList(s).join(' and ')}},\n  ${bookLike?'publisher':'journal'} = {${bookLike?(s.publisher||c):c}},\n  year = {${y}}${vol?`,\n  volume = {${vol}}`:''}${pg?`,\n  pages = {${pg.replace('-','--')}}`:''}${s.doi?`,\n  doi = {${s.doi}}`:''}${s.isbn?`,\n  isbn = {${s.isbn}}`:''}\n}`;}
  case 'RIS':{const ty={journal:'JOUR',book:'BOOK',chapter:'CHAP',conference:'CONF',thesis:'THES',website:'ELEC',report:'RPRT',dataset:'DATA',software:'COMP',video:'VIDEO',news:'NEWS',patent:'PAT'}[s.type]||'GEN';
   return [`TY  - ${ty}`,`TI  - ${t}`,...authorList(s).map(a=>`AU  - ${a}`),c?`JO  - ${c}`:'',`PY  - ${y}`,vol?`VL  - ${vol}`:'',s.issue?`IS  - ${s.issue}`:'',pg?`SP  - ${pg.split('-')[0]}`:'',s.doi?`DO  - ${s.doi}`:'',s.isbn?`SN  - ${s.isbn}`:'',url?`UR  - ${url}`:'','ER  - '].filter(Boolean).join('\n');}
  case 'EndNote XML':return `<xml><records><record><ref-type name="${esc(s.type)}"/><contributors><authors>${authorList(s).map(a=>`<author>${esc(a)}</author>`).join('')}</authors></contributors><titles><title>${esc(t)}</title>${c?`<secondary-title>${esc(c)}</secondary-title>`:''}</titles><dates><year>${esc(y)}</year></dates>${vol?`<volume>${esc(vol)}</volume>`:''}${pg?`<pages>${esc(pg)}</pages>`:''}${s.doi?`<electronic-resource-num>${esc(s.doi)}</electronic-resource-num>`:''}${s.isbn?`<isbn>${esc(s.isbn)}</isbn>`:''}</record></records></xml>`;
  default:return `${authorsFull(s,true)} (${y}). ${t}. ${c}.`;
 }
}
function warnings(s){
 const w=[];if(!s.title)w.push('title');if(!s.authors)w.push('authors');if(!s.year)w.push('year');
 if(['journal','conference','news'].includes(s.type)&&!s.container)w.push('journal or venue');
 if(s.type==='book'&&!s.publisher)w.push('publisher');
 if(s.type==='website'&&!s.url)w.push('URL');
 return w;
}
function render(){
 const s=readForm(),style=$('#cite-style').value,w=warnings(s);
 $('#cite-warnings').textContent=w.length?`Missing fields: ${w.join(', ')}. They are left out, never invented. Fill them in if you know them.`:'';
 $('#cite-intext').textContent=inText(s,style);
 $('#cite-reference').textContent=reference(s,style);
 const sorted=[...state.sources].sort((a,b)=>(authorList(a)[0]||a.title).localeCompare(authorList(b)[0]||b.title));
 $('#cite-bibliography').textContent=sorted.length?sorted.map((x,i)=>reference(x,style).replace('[1]',`[${i+1}]`)).join('\n\n'):'Add sources to build a sorted bibliography here.';
 $('#cite-count').textContent=`${state.sources.length} source${state.sources.length===1?'':'s'} in your bibliography (saved on this device only).`;
}
function status(msg){$('#cite-status').textContent=msg;}
async function fetchJson(url){const r=await fetch(url,{headers:{Accept:'application/json'}});if(!r.ok)throw new Error(r.status);return r.json();}
function fromCrossref(it){
 return{type:it.type==='journal-article'?'journal':it.type==='book-chapter'?'chapter':it.type==='proceedings-article'?'conference':it.type==='dissertation'?'thesis':'journal',
 authors:(it.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')).join('; '),
 title:(it.title||[])[0]||'',container:(it['container-title']||[])[0]||'',
 year:String((it.published||it.created)?.['date-parts']?.[0]?.[0]||''),volume:it.volume||'',issue:it.issue||'',pages:it.page||'',
 publisher:it.publisher||'',place:'',doi:it.DOI||'',url:it.URL||'',isbn:(it.ISBN||[])[0]||'',accessed:'',edition:''};
}
async function lookup(){
 const q=$('#cite-lookup').value.trim();if(!q){status('Enter a DOI, ISBN, URL or title to look up.');return;}
 status('Looking up public metadata…');
 try{
  if(/^10\.\d{4,9}\//.test(q)||q.includes('doi.org/')){
   const doi=q.replace(/^https?:\/\/doi\.org\//,'');
   const d=await fetchJson('https://api.crossref.org/works/'+encodeURIComponent(doi));
   fillForm(fromCrossref(d.message));status('Found by DOI. Check and edit any field before generating.');
  }else if(/^(97[89])?[\d-]{9,17}$/.test(q.replace(/\s/g,''))){
   const isbn=q.replace(/[-\s]/g,'');
   const d=await fetchJson('https://openlibrary.org/isbn/'+isbn+'.json');
   let authors='';
   if(d.authors?.length){const got=await Promise.allSettled(d.authors.slice(0,6).map(a=>fetchJson('https://openlibrary.org'+a.key+'.json')));authors=got.filter(g=>g.status==='fulfilled').map(g=>g.value.name).join('; ');}
   fillForm({type:'book',authors,title:[d.title,d.subtitle].filter(Boolean).join(': '),container:'',year:(d.publish_date||'').match(/\d{4}/)?.[0]||'',volume:'',issue:'',pages:d.number_of_pages?String(d.number_of_pages):'',publisher:(d.publishers||[])[0]||'',place:(d.publish_places||[])[0]||'',doi:'',url:'https://openlibrary.org/isbn/'+isbn,isbn,accessed:'',edition:d.edition_name||''});
   status('Found by ISBN. Check and edit any field before generating.');
  }else if(/^https?:\/\//.test(q)){
   try{
    const r=await fetch(q);if(!r.ok)throw new Error(r.status);
    const html=await r.text();const doc=new DOMParser().parseFromString(html,'text/html');
    fillForm({type:'website',authors:doc.querySelector('meta[name="author"]')?.content||'',title:doc.querySelector('meta[property="og:title"]')?.content||doc.title||'',container:doc.querySelector('meta[property="og:site_name"]')?.content||new URL(q).hostname,year:'',volume:'',issue:'',pages:'',publisher:'',place:'',doi:'',url:q,isbn:'',accessed:new Date().toISOString().slice(0,10),edition:''});
    status('Read public metadata from that page. Check and edit any field before generating.');
   }catch{
    fillForm({...readForm(),type:'website',url:q,accessed:new Date().toISOString().slice(0,10)});
    status('That website would not share its metadata with UniBuddy, which is common. The URL and access date are filled in; add the title and author yourself. Nothing was invented.');
   }
  }else{
   const d=await fetchJson('https://api.crossref.org/works?query.title='+encodeURIComponent(q)+'&rows=1');
   const it=d.message.items?.[0];if(!it)throw new Error('none');
   fillForm(fromCrossref(it));status('Best title match found. Check it is the right source and edit any field before generating.');
  }
 }catch{status('Lookup could not find public metadata for that input. You can still type the details manually below.');}
 render();
}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;a.click();URL.revokeObjectURL(a.href);}
document.addEventListener('DOMContentLoaded',()=>{
 const sel=$('#cite-style');sel.innerHTML=STYLES.map(s=>`<option>${s}</option>`).join('');
 fields.forEach(f=>$('#cite-'+f).addEventListener('input',render));
 sel.addEventListener('change',render);
 $('#cite-lookup-btn').addEventListener('click',lookup);
 $('#cite-lookup').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();lookup();}});
 $('#cite-add').addEventListener('click',()=>{const s=readForm();if(!s.title){status('Add at least a title before adding this source.');return;}state.sources.push(s);localStorage.setItem('ub-cite-sources',JSON.stringify(state.sources));status('Source added to your bibliography.');render();});
 $('#cite-clear').addEventListener('click',()=>{state.sources=[];localStorage.removeItem('ub-cite-sources');render();});
 document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='Copied';setTimeout(()=>b.textContent=b.dataset.label,1500);}catch{status('Copy was blocked by the browser. Select the text and copy it manually.');}}));
 $('#cite-dl-bib').addEventListener('click',()=>download('unibuddy-references.bib',state.sources.length?state.sources.map(s=>reference(s,'BibTeX')).join('\n\n'):reference(readForm(),'BibTeX')));
 $('#cite-dl-ris').addEventListener('click',()=>download('unibuddy-references.ris',state.sources.length?state.sources.map(s=>reference(s,'RIS')).join('\n\n'):reference(readForm(),'RIS')));
 $('#cite-dl-txt').addEventListener('click',()=>download('unibuddy-references.txt',$('#cite-bibliography').textContent));
 const q=new URLSearchParams(location.search).get('doi');if(q){$('#cite-lookup').value=q;lookup();}
 render();
});
})();
