/* ==========================================================================
   Curva del 1 %: manipulación directa. Con el ratón, pulsa y arrastra sobre la
   gráfica para elegir el día (sigue al cursor 1:1, aunque salgas de ella).
   Con el dedo, un deslizamiento horizontal recorre los días y uno vertical
   sigue moviendo la página; un toque elige ese día.
   ========================================================================== */
(function(){
  var plot = document.querySelector('.cur-plot'), range = document.getElementById('cur-r');
  if(!plot || !range) return;
  var N = +range.max || 300, pid = null, scrub = false, sx = 0, sy = 0, kind = '';
  function dayAt(x){
    var r = plot.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (x - r.left) / (r.width || 1)));
    return Math.max(1, Math.round(p * N));
  }
  function set(x){
    var d = dayAt(x);
    if(String(range.value) === String(d)) return;
    range.value = d;
    range.dispatchEvent(new Event('input', {bubbles:true}));
  }
  function begin(e){
    scrub = true; plot.classList.add('scrubbing');
    try{ plot.setPointerCapture(e.pointerId); }catch(_){}
    set(e.clientX);
  }
  plot.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    pid = e.pointerId; kind = e.pointerType; sx = e.clientX; sy = e.clientY; scrub = false;
    if(kind === 'mouse'){ e.preventDefault(); begin(e); }      // con ratón responde al pulsar, sin esperar
  });
  plot.addEventListener('pointermove', function(e){
    if(e.pointerId !== pid) return;
    if(!scrub){
      var dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
      if(dx > 8 && dx > dy) begin(e);                          // con el dedo, solo si el gesto es horizontal
      return;
    }
    set(e.clientX);
  });
  function end(e){
    if(e.pointerId !== pid) return;
    if(!scrub && e.type === 'pointerup' && Math.abs(e.clientX - sx) < 8 && Math.abs(e.clientY - sy) < 8) set(e.clientX);   // toque
    scrub = false; pid = null; plot.classList.remove('scrubbing');
    try{ plot.releasePointerCapture(e.pointerId); }catch(_){}
  }
  plot.addEventListener('pointerup', end);
  plot.addEventListener('pointercancel', end);
})();
