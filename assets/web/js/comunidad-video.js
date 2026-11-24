(function(){
  /* Pon aquí la URL de tu vídeo (mp4) */
  var SRC = '';
  var v=document.getElementById('cm-v'), b=document.getElementById('cm-play'), mk=document.getElementById('cm-mock'); if(!v||!b) return;
  /* Sin vídeo se ve la comunidad de ejemplo; con vídeo, el botón de reproducir. */
  if(SRC){ b.hidden=false; if(mk) mk.hidden=true; }
  b.addEventListener('click',function(){ if(!SRC) return; v.src=SRC; v.hidden=false; b.hidden=true; v.play(); });
})();
