/* ================= Lecciones de los cursos (ICP): diagramación =================
   Los 10 cursos (creencias, perdón, mapa de vida, valores, capacidades, emociones, propósito,
   gratitud, abundancia y visualización) pintan cada lección como una columna de tarjetas.
   Este bloque solo ordena la vista: marca cada tarjeta por su papel (introducción, temas,
   ejercicio, reflexión, tarea, evaluación, cierre), separa el número de cada tema y añade un
   índice «En esta lección» con el progreso. No cambia el contenido ni los datos del curso.
   Se aplica justo después de cada pintado (MutationObserver), antes de que el navegador
   dibuje, así que no hay saltos. */
var TV_LES_PRE = ['icr','ipd','imv','ivl','icf','iem','ipp','igr','iab','ivz'];
var TV_LES_SECS = [
  {k:'antes',      re:/^antes de empezar/i,              n:'Antes de empezar',  ic:'compass'},
  {k:'intro',      re:/^introducci/i,                    n:'Introducción',      ic:'bookOpen'},
  {k:'temas',      re:/^lo que aprender/i,               n:'Temas',             ic:'layers'},
  {k:'ejercicio',  re:/^ejercicio/i,                     n:'Ejercicio',         ic:'edit'},
  {k:'reflexion',  re:/^(preguntas|reflexi)/i,           n:'Reflexión',         ic:'message'},
  {k:'tarea',      re:/^tarea/i,                         n:'Tarea',             ic:'clock'},
  {k:'evaluacion', re:/^evaluaci/i,                      n:'Evaluación',        ic:'target'},
  {k:'cierre',     re:/^cierre/i,                        n:'Cierre',            ic:'flag'}
];
/* Partes que cuentan para completar la lección (etiquetas de la cabecera) */
var TV_LES_PARTS = {ejercicio:/ejercicio/i, tarea:/tarea/i, evaluacion:/evaluaci/i};
var tvLesIO = null;

function tvLesKids(el, sel){ return [].filter.call(el.children, function(c){ return c.matches(sel); }); }

/* ¿La vista muestra una lección? (enlace «Todas las lecciones» + cabecera «Lección N de M») */
function tvLesIsLesson(view){
  var first = view.firstElementChild;
  if(first && first.classList.contains('tv-les-nav')) first = first.nextElementSibling;
  if(!first || !first.matches('button.link')) return false;
  var head = tvLesKids(view, '.card')[0];
  if(!head || !tvLesKids(head, 'h2').length) return false;
  var st = tvLesKids(head, '.step')[0];
  return !!(st && /lecci[oó]n\s+\d+\s+de\s+\d+/i.test(st.textContent));
}

function tvLesEnhance(view){
  var cards = tvLesKids(view, '.card'), head = cards[0];
  view.classList.add('tv-les');
  if(view.parentElement) view.parentElement.classList.add('tv-les-root');
  head.classList.add('tv-les-head');
  /* Cabecera: objetivo destacado y fichas «Aprenderás / Por qué importa / Transformación…» */
  var tiles = 0, parts = {};
  [].forEach.call(head.children, function(c){
    if(c.matches('p.sub')) c.classList.add('tv-les-obj');
    else if(c.matches('p.msg') && c.firstElementChild && c.firstElementChild.tagName==='B' && c.firstChild===c.firstElementChild){
      c.classList.add('tv-les-tile'); tiles++;
      var b = c.firstElementChild; b.textContent = b.textContent.replace(/\s*:\s*$/, '');
    }
    else if(c.matches('.row') && c.querySelector('.tag')){
      c.classList.add('tv-les-parts');
      if(!c.querySelector('.tv-les-parts-l')) c.insertAdjacentHTML('afterbegin', '<span class="tv-les-parts-l">Para completar la lección</span>');
      [].forEach.call(c.querySelectorAll('.tag'), function(t){
        for(var k in TV_LES_PARTS) if(TV_LES_PARTS[k].test(t.textContent)) parts[k] = t.classList.contains('t-bien');
      });
    }
  });
  head.setAttribute('data-tiles', String(Math.min(tiles, 4)));
  /* Secciones */
  var secs = [], used = {};
  cards.slice(1).forEach(function(c){
    var lab = tvLesKids(c, '.step')[0] || tvLesKids(c, 'h3')[0];
    var t = lab ? lab.textContent.replace(/\s+/g, ' ').trim() : '', def = null;
    for(var i=0; i<TV_LES_SECS.length; i++) if(TV_LES_SECS[i].re.test(t)){ def = TV_LES_SECS[i]; break; }
    if(!def || used[def.k]) return;
    used[def.k] = true;
    c.classList.add('tv-les-sec', 'tv-les-sec--'+def.k);
    c.id = 'tv-les-'+def.k;
    lab.classList.add('tv-les-lab');
    if(!lab.querySelector('.tv-les-ic')) lab.insertAdjacentHTML('afterbegin', '<span class="tv-les-ic" aria-hidden="true">'+iconSVG(def.ic, 14)+'</span>');
    secs.push(def);
  });
  /* Temas: ficha por tema con su número aparte, y barra de progreso */
  var prog = null, tc = view.querySelector('.tv-les-sec--temas');
  if(tc){
    tvLesKids(tc, '.qz').forEach(function(q){
      q.classList.add('tv-les-topic');
      var b = tvLesKids(q, '.qt')[0];
      if(!b || b.querySelector('.tv-les-tn')) return;
      for(var n=b.firstChild; n; n=n.nextSibling){
        if(n.nodeType!==3 || !n.nodeValue.trim()) continue;
        var m = /^\s*(\d+\.\d+)\s+/.exec(n.nodeValue);
        if(m){
          var sp = document.createElement('span'); sp.className = 'tv-les-tn'; sp.textContent = m[1];
          n.nodeValue = n.nodeValue.slice(m[0].length); b.insertBefore(sp, n);
        }
        break;
      }
    });
    tvLesKids(tc, 'p.msg').forEach(function(p){
      var m = /(\d+)\s+de\s+(\d+)\s+temas explorados/.exec(p.textContent);
      if(!m) return;
      prog = {d:+m[1], t:+m[2]};
      p.classList.add('tv-les-tprog');
      if(!p.querySelector('.tv-les-bar')){
        var pc = prog.t ? Math.round(prog.d*100/prog.t) : 0;
        p.insertAdjacentHTML('afterbegin', '<span class="tv-les-bar" aria-hidden="true"><i style="width:'+pc+'%"></i></span>');
      }
    });
  }
  /* Índice «En esta lección» */
  var done = 0, total = 0;
  for(var k in parts){ total++; if(parts[k]) done++; }
  var nav = document.createElement('nav');
  nav.className = 'tv-les-nav';
  nav.setAttribute('aria-label', 'En esta lección');
  nav.innerHTML = '<div class="tv-les-nav-h">En esta lección</div><ol>'+secs.map(function(s){
      var x = '';
      if(s.k==='temas' && prog) x = '<span class="tv-les-nav-x">'+prog.d+'/'+prog.t+'</span>';
      else if(parts[s.k]) x = '<span class="tv-les-nav-ok" title="Hecho">'+iconSVG('check', 12)+'<span class="tv-les-sr">Hecho</span></span>';
      return '<li><button type="button" data-tv-les-go="'+s.k+'"><span class="tv-les-nav-ic" aria-hidden="true">'+iconSVG(s.ic, 14)+'</span><span class="tv-les-nav-t">'+s.n+'</span>'+x+'</button></li>';
    }).join('')+'</ol>'+
    (total ? '<div class="tv-les-nav-sum"><div class="tv-les-nav-sum-t"><span>Partes hechas</span><b>'+done+' de '+total+'</b></div><span class="tv-les-bar" aria-hidden="true"><i style="width:'+Math.round(done*100/total)+'%"></i></span></div>' : '');
  head.insertAdjacentElement('afterend', nav);
}

/* Resalta en el índice la sección que se está leyendo */
function tvLesSpy(view){
  if(tvLesIO){ tvLesIO.disconnect(); tvLesIO = null; }
  if(!('IntersectionObserver' in window)) return;
  var nav = tvLesKids(view, '.tv-les-nav')[0];
  if(!nav) return;
  tvLesIO = new IntersectionObserver(function(ents){
    ents.forEach(function(e){
      if(!e.isIntersecting) return;
      var k = e.target.id.replace('tv-les-', '');
      [].forEach.call(nav.querySelectorAll('[data-tv-les-go]'), function(b){
        var on = b.getAttribute('data-tv-les-go')===k;
        b.classList.toggle('is-on', on);
        if(on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current');
      });
    });
  }, {rootMargin:'-28% 0px -62% 0px'});
  tvLesKids(view, '.tv-les-sec').forEach(function(s){ tvLesIO.observe(s); });
}

function tvLesScan(){
  try{
    for(var i=0; i<TV_LES_PRE.length; i++){
      var v = document.getElementById(TV_LES_PRE[i]+'-view');
      if(!v) continue;
      if(tvLesIsLesson(v)){
        if(!tvLesKids(v, '.tv-les-nav').length){ tvLesEnhance(v); tvLesSpy(v); }
      } else if(v.classList.contains('tv-les')){
        v.classList.remove('tv-les');
        if(v.parentElement) v.parentElement.classList.remove('tv-les-root');
        if(tvLesIO){ tvLesIO.disconnect(); tvLesIO = null; }
      }
    }
  }catch(e){ /* la maqueta nunca debe romper la lección */ }
}

document.addEventListener('click', function(ev){
  var b = ev.target && ev.target.closest ? ev.target.closest('[data-tv-les-go]') : null;
  if(!b) return;
  var el = document.getElementById('tv-les-'+b.getAttribute('data-tv-les-go'));
  if(!el) return;
  ev.preventDefault();
  var reduce = false; try{ reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  var lab = el.querySelector('.tv-les-lab');
  if(lab){ lab.setAttribute('tabindex', '-1'); try{ lab.focus({preventScroll:true}); }catch(e){} }
});

(function(){
  if(!window.MutationObserver) return;
  function start(){ new MutationObserver(tvLesScan).observe(document.body, {childList:true, subtree:true}); tvLesScan(); }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();


