/* ==== 3 dic · Parte 8: Visualización con los mismos vídeos de Abundancia ====
   Las 4 meditaciones de Visualización (Tareas diarias, ICP › Visualización y la biblioteca de
   Meditaciones) toman el título, las partes y la duración de las 4 de Abundancia: mismos vídeos
   y audios de app/dev/Assets/meditaciones/. Conservan su descripción, su progreso y su registro. */
var MED_VZM_ABUNDANCIA = {vzm_m1:"abundancia_v1", vzm_m2:"abundancia_v2", vzm_m3:"abundancia_v3", vzm_m4:"abundancia_v4"};
var _medpVzmOrig = vzmActMeds;
vzmActMeds = function(){
  var L = _medpVzmOrig();
  L.forEach(function(g){
    var P = MED_PARTES && MED_PARTES[MED_VZM_ABUNDANCIA[g.id]];
    if(!P) return;
    g.partes = P; g.title = P.titulo; g.minutes = medpTotalMin(P); g.guion = medpGuion(P); g.video = null;
  });
  return L;
};
/* El reproductor busca la meditación por su id: se añaden las de Visualización a la lista común. */
var _medpAllListsOrig = MED_ALL_LISTS;
MED_ALL_LISTS = function(){ return _medpAllListsOrig().concat(vzmActMeds()); };

