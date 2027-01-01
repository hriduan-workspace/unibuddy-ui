(function(){
  var root=document.querySelector('[data-ub-carousel]'); if(!root) return;
  var slides=Array.prototype.slice.call(root.querySelectorAll('.ub-slide'));
  var dots=Array.prototype.slice.call(root.querySelectorAll('.ub-dot'));
  var status=root.querySelector('[data-ub-status]');
  var pauseBtn=root.querySelector('[data-ub-pause]');
  var counter=root.querySelector('[data-ub-counter]');
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var index=0,timer=null,playing=false,userPaused=reduced,suspended=false;
  function render(prev,announce){
    slides.forEach(function(s,i){
      var leaving=(i===prev&&prev!==index);
      s.classList.toggle('is-active',i===index);
      s.classList.toggle('is-leaving',leaving);
      if(leaving)setTimeout(function(){s.classList.remove('is-leaving');},60);
      s.setAttribute('aria-hidden',i===index?'false':'true');
      var a=s.querySelector('a');if(a)a.tabIndex=i===index?0:-1;
    });
    dots.forEach(function(d,i){if(i===index)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current');});
    root.dataset.index=index;
    if(counter)counter.textContent=(index+1)+' / '+slides.length;
    if(status&&announce)status.textContent='Slide '+(index+1)+' of '+slides.length+': '+slides[index].getAttribute('data-title');
    var bar=root.querySelector('.ub-progress span');
    if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';}
  }
  function syncPauseBtn(){
    if(!pauseBtn)return;
    pauseBtn.textContent=userPaused?'\u25B6':'\u275A\u275A';
    pauseBtn.setAttribute('aria-label',userPaused?'Play showcase':'Pause showcase');
    pauseBtn.setAttribute('aria-pressed',userPaused?'true':'false');
  }
  function clearTimer(){if(timer)clearInterval(timer);timer=null;playing=false;root.classList.remove('is-playing');}
  function start(){
    clearTimer(); syncPauseBtn();
    if(userPaused||suspended||document.hidden)return;
    playing=true;root.classList.add('is-playing');
    timer=setInterval(function(){go(index+1,false);},8000);
  }
  function go(i,announce){var prev=index;index=(i+slides.length)%slides.length;render(prev,announce!==false);if(playing||(!userPaused&&!suspended))start();}
  root.querySelector('[data-ub-prev]').addEventListener('click',function(){go(index-1,true);});
  root.querySelector('[data-ub-next]').addEventListener('click',function(){go(index+1,true);});
  dots.forEach(function(d,i){d.addEventListener('click',function(){go(i,true);});});
  if(pauseBtn)pauseBtn.addEventListener('click',function(){userPaused=!userPaused;start();});
  root.addEventListener('mouseenter',function(){suspended=true;clearTimer();});
  root.addEventListener('mouseleave',function(){suspended=false;start();});
  root.addEventListener('focusin',function(){suspended=true;clearTimer();});
  root.addEventListener('focusout',function(){if(!root.contains(document.activeElement)){suspended=false;start();}});
  document.addEventListener('visibilitychange',function(){if(document.hidden)clearTimer();else start();});
  root.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();go(index-1,true);}
    else if(e.key==='ArrowRight'){e.preventDefault();go(index+1,true);}
    else if(e.key==='Home'){e.preventDefault();go(0,true);}
    else if(e.key==='End'){e.preventDefault();go(slides.length-1,true);}
  });
  var startX=null;
  root.addEventListener('pointerdown',function(e){startX=e.clientX;});
  root.addEventListener('pointerup',function(e){if(startX===null)return;var dx=e.clientX-startX;startX=null;if(Math.abs(dx)>40)go(index+(dx<0?1:-1),true);});
  root.addEventListener('pointercancel',function(){startX=null;});
  render(-1,false); start();
})();
