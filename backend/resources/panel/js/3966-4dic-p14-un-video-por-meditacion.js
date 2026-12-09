/* ==== 4 dic · Parte 14: un vídeo por meditación (voz de Claire) ====
   Cada una de las 37 meditaciones tiene un vídeo, un audio y sus subtítulos, con el nombre del listado:
   app/dev/Assets/meditaciones/<módulo>/<código-título>.mp4 · .mp3 · .vtt
   Sustituye a los 38 vídeos por etapas del 3 de diciembre (abundancia-N-NN, perdon-NN), que ya no se usan.
   Si un archivo no está en el servidor, esa meditación muestra «Vídeo en preparación». */
var MED_MEDIA = {"fz_m1":{"f":"meditaciones/I-fortalezas/I-1-descubrir-mis-fortalezas","s":842},"fz_m2":{"f":"meditaciones/I-fortalezas/I-2-comprender-mi-potencial-y-mis-capacidades","s":754},"fz_m3":{"f":"meditaciones/I-fortalezas/I-3-convertir-mis-fortalezas-en-mi-identidad","s":759},"fz_m4":{"f":"meditaciones/I-fortalezas/I-4-utilizar-mis-fortalezas-para-contribuir-al-mundo","s":671},"gratitud_v1":{"f":"meditaciones/II-gratitud/II-1-reconocer-y-agradecer-lo-que-tengo","s":665},"gratitud_v2":{"f":"meditaciones/II-gratitud/II-2-agradecer-quien-soy-y-mi-camino","s":573},"gratitud_v3":{"f":"meditaciones/II-gratitud/II-3-encontrar-gratitud-en-las-experiencias-de-la-vid","s":609},"gratitud_v4":{"f":"meditaciones/II-gratitud/II-4-vivir-desde-la-gratitud-y-compartirla","s":592},"mapa_v1":{"f":"meditaciones/III-mi-historia/III-1-un-viaje-por-mi-historia-recordar-mi-vida","s":795},"mapa_v2":{"f":"meditaciones/III-mi-historia/III-2-las-personas-y-experiencias-que-dejaron-huella","s":726},"mapa_v3":{"f":"meditaciones/III-mi-historia/III-3-los-momentos-que-cambiaron-mi-vida","s":740},"mapa_v4":{"f":"meditaciones/III-mi-historia/III-4-comprender-mi-historia-y-reconocer-quien-soy","s":732},"em_m1":{"f":"meditaciones/IV-emociones/IV-1-reconocer-mis-emociones","s":697},"em_m2":{"f":"meditaciones/IV-emociones/IV-2-comprender-mis-emociones","s":630},"em_m3":{"f":"meditaciones/IV-emociones/IV-3-aceptar-y-gestionar-mis-emociones","s":756},"em_m4":{"f":"meditaciones/IV-emociones/IV-4-vivir-en-equilibrio-emocional","s":638},"frase":{"f":"meditaciones/V-creencias/V-1-la-frase-escondida","s":791},"banquillo":{"f":"meditaciones/V-creencias/V-2-la-creencia-en-el-banquillo","s":892},"parte":{"f":"meditaciones/V-creencias/V-3-la-parte-que-te-frena","s":807},"nueva":{"f":"meditaciones/V-creencias/V-4-un-dia-con-la-creencia-nueva","s":852},"perdon_v1":{"f":"meditaciones/VI-perdon/VI-1-reconocer-mis-heridas-y-emociones","s":652},"perdon_v2":{"f":"meditaciones/VI-perdon/VI-2-comprender-y-liberar-lo-que-me-duele","s":663},"perdon_v3":{"f":"meditaciones/VI-perdon/VI-3-perdonar-a-quienes-me-hicieron-dano","s":797},"perdon_v4":{"f":"meditaciones/VI-perdon/VI-4-perdonarme-y-comenzar-de-nuevo","s":704},"perdon_meditacion":{"f":"meditaciones/VI-perdon/VI-5-el-tribunal-interior-sesion-extendida","s":1727},"val_m1":{"f":"meditaciones/VII-valores/VII-1-descubriendo-mis-verdaderos-valores","s":776},"val_m2":{"f":"meditaciones/VII-valores/VII-2-comprendiendo-y-profundizando-en-mis-valores","s":678},"val_m3":{"f":"meditaciones/VII-valores/VII-3-transformando-mis-valores-en-mi-identidad","s":659},"val_m4":{"f":"meditaciones/VII-valores/VII-4-viviendo-mis-valores-y-contribuyendo-al-mundo","s":699},"abundancia_v1":{"f":"meditaciones/VIII-abundancia/VIII-1-abrir-la-mente-a-nuevas-posibilidades","s":751},"abundancia_v2":{"f":"meditaciones/VIII-abundancia/VIII-2-permitirte-imaginar","s":660},"abundancia_v3":{"f":"meditaciones/VIII-abundancia/VIII-3-dar-direccion-a-tus-deseos","s":742},"abundancia_v4":{"f":"meditaciones/VIII-abundancia/VIII-4-la-vida-no-siempre-ocurre-como-esperamos","s":744},"pp_m1":{"f":"meditaciones/IX-proposito/IX-1-descubrir-las-experiencias-que-quiero-vivir","s":737},"pp_m2":{"f":"meditaciones/IX-proposito/IX-2-visualizar-la-persona-en-la-que-quiero-convertir","s":752},"pp_m3":{"f":"meditaciones/IX-proposito/IX-3-conectar-mi-crecimiento-con-mi-proposito","s":689},"pp_m4":{"f":"meditaciones/IX-proposito/IX-4-integrar-mi-proposito-y-comenzar-a-vivirlo","s":867}};
(function(){ ["vzm_m1","vzm_m2","vzm_m3","vzm_m4"].forEach(function(id, i){ MED_MEDIA[id] = MED_MEDIA["abundancia_v"+(i+1)]; }); })();
function p14Url(id, ext){ return "dev/Assets/"+MED_MEDIA[id].f+"."+ext; }
var _p14Apply = p13Apply;
p13Apply = function(g){
  if(g && MED_MEDIA[g.id]) g.partes = null;
  _p14Apply(g);
  if(g && MED_MEDIA[g.id]) g.minutes = Math.max(1, Math.round(MED_MEDIA[g.id].s/60));
  return g;
};
[CREENCIAS_MEDITACIONES.guiones, EMOCIONES_MEDITACIONES, VALORES_MEDITACIONES, FORTALEZAS_MEDITACIONES].forEach(function(L){ (L||[]).forEach(p13Apply); });
function p14Modo(){ try{ return localStorage.getItem('thevalue_p14_modo')==="audio" ? "audio" : "video"; }catch(e){ return "video"; } }
function p14PlayerHTML(sel){
  var id = sel.id, audio = p14Modo()==="audio";
  return '<div class="p14'+(audio?' is-audio':'')+'" data-p14="'+esc(id)+'">'+
    (audio ? '<div class="p14-audio"><span class="p14-audio-ic">'+iconSVG('play',26)+'</span><b>'+esc(sel.title)+'</b><audio data-p14-media controls preload="metadata" src="'+esc(p14Url(id,'mp3'))+'"></audio></div>'
           : '<video data-p14-media controls preload="metadata" playsinline src="'+esc(p14Url(id,'mp4'))+'"><track kind="captions" srclang="es" label="Español" src="'+esc(p14Url(id,'vtt'))+'"></video>')+
    '</div>';
}
function p14BarHTML(){
  var m = p14Modo();
  return '<div class="p14-bar" role="group" aria-label="Formato"><button type="button" class="p14-m'+(m==="video"?' is-on':'')+'" data-p14-modo="video" aria-pressed="'+(m==="video")+'">'+iconSVG('play',13)+'<span>Vídeo</span></button>'+
    '<button type="button" class="p14-m'+(m==="audio"?' is-on':'')+'" data-p14-modo="audio" aria-pressed="'+(m==="audio")+'">'+iconSVG('activity',13)+'<span>Solo audio</span></button></div>';
}
var _p14Act = medActividadesHTML;
medActividadesHTML = function(list, videos){
  var html = _p14Act(list, videos);
  var sel = list.filter(function(g){ return g.id===state.creenciasActividadSel; })[0] || list[0];
  if(!sel || !MED_MEDIA[sel.id]) return html;
  var t = document.createElement('template'); t.innerHTML = html;
  var pl = t.content.querySelector('.cra-player'); if(!pl) return html;
  pl.classList.add('p14-wrap'); pl.innerHTML = p14PlayerHTML(sel);
  pl.insertAdjacentHTML('afterend', p14BarHTML());
  var dur = t.content.querySelector('.p13-facts div:nth-child(2) dd'); if(dur) dur.textContent = p13Min(MED_MEDIA[sel.id].s)+' min';
  return t.innerHTML;
};
function p14Soon(box, audio){
  box.innerHTML = '<div class="cra-soon"><span class="cra-soon-ic">'+iconSVG('play',30)+'</span><b>'+(audio?'Audio':'Vídeo')+' en preparación</b><span>Muy pronto podrás '+(audio?'escucharlo':'verlo')+' aquí. Mientras tanto, puedes leer el guion.</span></div>';
}
document.addEventListener('error', function(e){
  var m = e.target; if(!m || !m.getAttribute || !m.hasAttribute('data-p14-media')) return;
  var box = m.closest('[data-p14]'); if(!box) return;
  var id = box.getAttribute('data-p14'), src = m.getAttribute('src') || '';
  if(m.tagName==="AUDIO" && /\.mp3$/.test(src) && !m.getAttribute('data-alt')){ m.setAttribute('data-alt', '1'); m.setAttribute('src', p14Url(id, 'mp4')); m.load(); return; }
  p14Soon(box, m.tagName==="AUDIO");
}, true);
document.addEventListener('ended', function(e){
  var m = e.target; if(!m || !m.hasAttribute || !m.hasAttribute('data-p14-media')) return;
  var box = m.closest('[data-p14]'), id = box && box.getAttribute('data-p14'), cur = id && state.icpMeditationCounts[id];
  if(!id || (cur && cur.lastAt && toISO(new Date(cur.lastAt))===todayISO())) return;
  var btn = document.querySelector('[data-med-done="'+id+'"]'); if(btn) btn.click();
}, true);
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest ? e.target.closest('[data-p14-modo]') : null; if(!b) return;
  var modo = b.getAttribute('data-p14-modo'); if(modo===p14Modo()) return;
  var box = document.querySelector('[data-p14]'), old = box && box.querySelector('[data-p14-media]'), at = old ? old.currentTime : 0, playing = old && !old.paused;
  try{ localStorage.setItem('thevalue_p14_modo', modo); }catch(e2){}
  if(!box) return;
  var sel = medById(box.getAttribute('data-p14')); if(!sel) return;
  var t = document.createElement('template'); t.innerHTML = p14PlayerHTML(sel);
  box.replaceWith(t.content.firstChild);
  document.querySelectorAll('[data-p14-modo]').forEach(function(x){ var on = x.getAttribute('data-p14-modo')===modo; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
  var nu = document.querySelector('[data-p14-media]');
  if(nu && at>0) nu.addEventListener('loadedmetadata', function(){ try{ nu.currentTime = at; if(playing) nu.play(); }catch(e3){} }, {once:true});
});

