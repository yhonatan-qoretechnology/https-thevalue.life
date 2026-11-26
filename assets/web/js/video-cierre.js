(function(){
  var v=document.getElementById('pg-end-v'); if(!v) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Yoga al atardecer (mixkit 4420); si falla, meditación al atardecer (4800, el mismo del inicio)
  var SRC=['https://assets.mixkit.co/videos/4420/4420-720.mp4','https://assets.mixkit.co/videos/4800/4800-720.mp4'], k=0, box=v.parentNode;
  function load(){ if(k>=SRC.length) return; v.src=SRC[k++]; v.load(); var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
  v.addEventListener('error',load);
  v.addEventListener('playing',function(){ v.classList.add('on'); box.classList.add('has-v'); });
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ if(!v.src) load(); else v.play().catch(function(){}); } else if(v.src){ v.pause(); } }); },{rootMargin:'200px'});
    io.observe(box);
  } else load();
})();
