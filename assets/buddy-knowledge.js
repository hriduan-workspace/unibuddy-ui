// Buddy study-notes preview: synthetic notes only, page-local, sends nothing.
(function(){
 var NOTES=[
  {id:'buddy-steps',university:'aiub',title:'Buddy steps',course:'UniBuddy guide',page:1,body:'Buddy is designed to check safety first, then instant tools, then cited university documents, then a specialist. Hard questions reach expert reasoning with a verifier.'},
  {id:'library',university:'aiub',title:'Library Mid and Final folders',course:'Library guide',page:2,body:'Each course has two folders, Mid and Final. Inside each are Handwritten, Slides, Books, Links, Other and Classes. Classes holds class videos uploaded only by the owner or teachers. Files stay inside your own university.'},
  {id:'upload',university:'aiub',title:'Upload rights check',course:'Upload guide',page:3,body:'Upload only your own notes or material you have permission to share. Buddy reads approved files and never changes them.'},
  {id:'other',university:'other',title:'Other university note',course:'Elsewhere',page:1,body:'Notes from another university must never appear in your results.'}];
 function search(q,uni){
   var words=q.toLowerCase().split(/\W+/).filter(function(w){return w.length>2});
   return NOTES.filter(function(n){return n.university===uni}).map(function(n){
     var text=(n.title+' '+n.body).toLowerCase();var score=0;
     words.forEach(function(w){if(text.indexOf(w)>-1)score++});return{n:n,score:score};
   }).filter(function(x){return x.score>0}).sort(function(a,b){return b.score-a.score});
 }
 document.addEventListener('DOMContentLoaded',function(){
  var form=document.getElementById('vaultSearch');if(!form)return;
  var out=document.getElementById('vaultResult');
  form.addEventListener('submit',function(e){e.preventDefault();
   var q=document.getElementById('vaultQuery').value;
   var uni=document.getElementById('vaultUniversity').value;
   var hits=search(q,uni);
   if(window.UniBuddyBuddyState)window.UniBuddyBuddyState.set('thinking');
   setTimeout(function(){
    if(!hits.length){out.innerHTML='<strong>No verified answer in these university study notes yet.</strong> Buddy would say unknown instead of guessing.';
      if(window.UniBuddyBuddyState)window.UniBuddyBuddyState.set('error');return;}
    out.innerHTML=hits.map(function(h){return '<article class="ub-vault-hit"><strong>'+h.n.title+'</strong><p>'+h.n.body+'</p><span class="ub-cite-chip">['+h.n.title+', p. '+h.n.page+', '+h.n.course+']</span></article>'}).join('');
    if(window.UniBuddyBuddyState)window.UniBuddyBuddyState.set('success');
   },450);
  });
 });
})();
