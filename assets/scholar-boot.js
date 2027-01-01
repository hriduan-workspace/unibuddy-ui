// Scholar speed 2026-12-28: catalogue and user-context data (over
   // 1 MB) load after the search is usable, in the same order as
   // before, so no information or dynamic context is lost.
   (function(){var files=['data/catalogue.js','data/eee-curriculum.js','data/universities-static.js?v=20261228-phase1','assets/phase1-catalogue.js?v=20261228-uni54','assets/user-context.js?v=20261228-nopreview'];var i=0;function next(){if(i>=files.length)return;var s=document.createElement('script');s.src=files[i++];s.onload=next;s.onerror=next;document.body.appendChild(s);}function start(){if('requestIdleCallback' in window)requestIdleCallback(next,{timeout:2500});else setTimeout(next,600);}if(document.readyState==='complete')start();else window.addEventListener('load',start);})();
