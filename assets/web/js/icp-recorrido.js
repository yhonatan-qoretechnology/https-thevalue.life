(function(){
  var tabs=[].slice.call(document.querySelectorAll('.jr-t')), panes=[].slice.call(document.querySelectorAll('.jr-p')); if(!tabs.length) return;
  var cur=0, t0=0, raf=0, playing=true, DUR=6000, arc=document.getElementById('jr-arc'), pct=document.getElementById('jr-pct'), list=document.querySelector('.jr-list');
  function go(i){
    cur=(i+8)%8; t0=performance.now();
    tabs.forEach(function(t,k){t.classList.toggle('on',k===cur);t.classList.toggle('done',k<cur);t.setAttribute('aria-selected',k===cur);var b=t.querySelector('.bar i');if(b)b.style.width='0';});
    panes.forEach(function(p,k){p.hidden=k!==cur;p.classList.toggle('on',k===cur);});
    var v=Math.round((cur+1)/8*100); if(window.tvTween) window.tvTween(pct,v,600); else pct.textContent=v; arc.style.strokeDashoffset=326.7*(1-v/100);
    if(getComputedStyle(list).gridAutoFlow.indexOf('column')>-1){var t=tabs[cur]; list.scrollTo({left:t.offsetLeft-16,behavior:'smooth'});}
  }
  function tick(now){ if(playing){var p=Math.min(1,(now-t0)/DUR), b=tabs[cur].querySelector('.bar i'); if(b) b.style.width=(p*100)+'%'; if(p>=1) go(cur+1);} raf=requestAnimationFrame(tick); }
  tabs.forEach(function(t,k){t.addEventListener('click',function(){go(k);});});
  document.getElementById('jr-next').addEventListener('click',function(){go(cur+1);});
  document.getElementById('jr-prev').addEventListener('click',function(){go(cur-1);});
  var pb=document.getElementById('jr-play'); pb.addEventListener('click',function(){playing=!playing; pb.textContent=playing?'Pausar':'Reproducir'; pb.setAttribute('aria-label',pb.textContent); if(playing) t0=performance.now()-(parseFloat(tabs[cur].querySelector('.bar i').style.width)||0)/100*DUR;});
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){playing=false;pb.textContent='Reproducir';}
  go(0); raf=requestAnimationFrame(tick);
})();
