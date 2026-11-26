/* =====================================================================
   Tareas diarias → Valores: sistema integral de valores (catálogo, fichas, práctica diaria, escala 1–10
   y programa de 90 días). Mantiene la evaluación anterior (Importancia, foco, coherencia, consistencia y
   bajo presión; config/valoresEval) en «Evaluación», «Mi mapa», «Plan» y «Seguimiento».
   Las 40 fichas (VD_FICHAS) amplían VALORES_CATALOGO con: ámbito (10), objetivo, por qué importa, qué cambia,
   6 prácticas diarias, reflexión, desafío, situación real, obstáculos, creencias a cuestionar, habilidades,
   valores complementarios, errores habituales, indicadores y referencias (tipo: f filosofía, c investigación,
   e enseñanza espiritual, o divulgación u opinión).
   Datos (privados): config/valoresDiario = {logs:[{date,val,prac:[i],done:[i],ev,score,refl}],
   prog:{start,vals:[id×3],semanas:{n:{reto,refl}},evals:{"0"|"30"|"60"|"90":{id:{v,ev}}}},
   fichas:{id:{b1,b2,b3,b4,c1}}, niveles:{id:[{date,v,ev}]}, hoyVal, updatedAt}.
   ===================================================================== */
var VD_TABS = [{id:"inicio", label:"Inicio"}, {id:"descripcion", label:"Descripción"}, {id:"actividades", label:"Meditaciones"}, {id:"actividad", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"fichas", label:"Mis valores"}, {id:"resultados", label:"Resultados"}, {id:"mapa", label:"Mi mapa"}, {id:"plan", label:"Plan"}, {id:"seguimiento", label:"Seguimiento"}];
var VD_ANALISIS = ["fichas", "resultados", "mapa", "plan", "seguimiento"];
var VD_OCULTAS = [];   // David (2026-11-22): se quitó el programa de 90 días
var VD_CATS = [
  {id:"identidad", l:"Personales e identidad", d:"Cómo te defines, te cuidas y diriges tu vida."},
  {id:"emocional", l:"Emocionales", d:"Cómo te relacionas con lo que sientes y con lo que vives."},
  {id:"sabiduria", l:"Intelectuales y sabiduría", d:"Cómo piensas, aprendes y decides."},
  {id:"conciencia", l:"Espirituales y conciencia", d:"Tu relación con el sentido, la trascendencia y tus raíces."},
  {id:"etica", l:"Éticos y morales", d:"Lo que consideras correcto y cómo tratas a los demás."},
  {id:"relacional", l:"Relacionales y familiares", d:"Cómo cuidas a las personas cercanas."},
  {id:"social", l:"Sociales y comunitarios", d:"Cómo convives con personas distintas y con las normas comunes."},
  {id:"liderazgo", l:"Liderazgo y responsabilidad", d:"Cómo asumes, diriges e influyes."},
  {id:"superacion", l:"Disciplina y superación", d:"Cómo sostienes el esfuerzo y creces."},
  {id:"contribucion", l:"Contribución y humanidad", d:"Lo que aportas a otros y al mundo."}
];
var VD_CAT = {}; VD_CATS.forEach(function(c, i){ VD_CAT[c.id] = c; c.n = i+1; });
var VD_FICHAS = {"honestidad":{"cat":"etica","obj":"Decir la verdad y no crear impresiones falsas, tampoco con silencios ni medias verdades.","porque":"Sin honestidad no hay confianza, y sin confianza ninguna relación, equipo o acuerdo se sostiene. También te ahorra el esfuerzo de mantener versiones distintas de la realidad.","cambia":"La gente sabe a qué atenerse contigo. Hablas con más calma porque no tienes nada que recordar ni que ocultar.","practicas":["Antes de responder a algo incómodo, pregúntate «¿esto es verdad?» y di solo lo que lo sea.","Corrige hoy un malentendido que te favorezca.","Cuando no sepas algo, dilo: «no lo sé, lo compruebo».","Cambia una excusa por el motivo real, con tacto.","Revisa un dato que vayas a compartir (cifra, hora, fuente) antes de darlo.","Por la noche, anota si hoy exageraste, omitiste o maquillaste algo."],"reflexion":"¿En qué conversación de hoy dije algo distinto de lo que pensaba, y qué temía que pasara si decía la verdad?","desafio":"Durante 7 días, cero «mentiras piadosas»: cuando aparezca una, busca una forma verdadera y amable de decirlo.","situacion":"Alguien te pregunta qué opinas de su trabajo y no te convence del todo.","obstaculos":["Miedo al conflicto o al rechazo.","Querer quedar bien o proteger la imagen.","Costumbre de exagerar para hacer las historias más interesantes."],"creencias":["«Una mentira pequeña no hace daño a nadie».","«Si digo la verdad, me van a dejar de querer»."],"habilidades":["Comunicación asertiva.","Dar feedback con tacto."],"complementa":["respeto","valentia","integridad"],"errores":["Confundir honestidad con decir todo lo que se piensa sin tacto.","Usar «yo soy así, muy sincero» para justificar la crueldad."],"indicadores":["Has corregido algún malentendido a tu favor.","Has admitido un error sin que te lo descubrieran.","No has puesto excusas falsas esta semana."],"refs":[["Kant, Fundamentación de la metafísica de las costumbres","f"],["Confucio, Analectas","f"],["La deshonestidad de la gente honesta (Mazar, Amir y Ariely, 2008)","c"]]},"integridad":{"cat":"etica","obj":"Que tus actos coincidan con los principios que dices tener, también cuando nadie mira.","porque":"La integridad es el valor que mide a todos los demás: une lo que declaras con lo que haces. Sin ella, los demás valores son solo palabras.","cambia":"Duermes tranquilo, tomas decisiones más rápido porque sabes qué es negociable y qué no, y los demás te confían lo importante.","practicas":["Escribe por la mañana un principio que hoy quieres respetar pase lo que pase.","Cumple una promesa pequeña que nadie va a comprobar.","Ante una decisión, pregúntate: «¿lo haría igual si esto se publicara?».","Di «no» a algo que va contra tus principios, aunque cueste.","Cuando descubras una incoherencia tuya, corrígela hoy mismo.","Por la noche, compara lo que dijiste que valoras con lo que hiciste."],"reflexion":"¿Dónde hay hoy distancia entre lo que digo valorar y lo que hago? ¿Qué la explica?","desafio":"Durante una semana, elige un principio y cúmplelo en todas las situaciones, incluidas las que nadie ve.","situacion":"Te ofrecen una ventaja pequeña que nadie notaría, pero que sabes que no es correcta.","obstaculos":["Ceder ante la presión del grupo.","Justificar excepciones «solo esta vez».","No tener claros los propios principios."],"creencias":["«Todo el mundo lo hace».","«Si nadie se entera, no cuenta»."],"habilidades":["Clarificar los propios principios.","Poner límites."],"complementa":["honestidad","responsabilidad","valentia"],"errores":["Confundir integridad con rigidez o perfeccionismo moral.","Exigir a otros una coherencia que uno no se exige."],"indicadores":["Has actuado igual con y sin testigos.","Has rechazado algo que iba contra tus principios.","Has corregido una incoherencia propia."],"refs":[["Marco Aurelio, Meditaciones","f"],["Aristóteles, Ética a Nicómaco","f"],["Disonancia cognitiva (Festinger, 1957)","c"]]},"responsabilidad":{"cat":"liderazgo","obj":"Asumir tus compromisos y las consecuencias de tus actos sin culpar a otros ni a las circunstancias.","porque":"Responsabilizarte es lo que te da poder para cambiar las cosas: si todo es culpa de otros, nada depende de ti.","cambia":"Pasas de quejarte a actuar. Los demás pueden contar contigo y tú ganas sensación de control sobre tu vida.","practicas":["Termina hoy una tarea que te comprometiste a hacer.","Cuando algo salga mal, di primero qué parte depende de ti.","Cambia una queja por una acción concreta.","Avisa con antelación si no vas a poder cumplir algo.","Revisa tus compromisos pendientes y elige uno para cerrarlo hoy.","Por la noche, anota una decisión de la que te hiciste cargo."],"reflexion":"¿Qué situación de mi vida estoy atribuyendo a otros y qué parte sí depende de mí?","desafio":"Durante 7 días, cero excusas: ante cada fallo, di «esto es lo que haré distinto».","situacion":"Un proyecto en el que participas se retrasa y en parte es por tu culpa.","obstaculos":["Miedo a quedar mal.","Sobrecarga de compromisos.","Hábito de buscar culpables."],"creencias":["«Las cosas me pasan, no las elijo».","«Reconocer un error es mostrar debilidad»."],"habilidades":["Gestión del tiempo y de los compromisos.","Análisis de causas sin culpa."],"complementa":["integridad","perseverancia","honestidad"],"errores":["Cargar con responsabilidades que no son tuyas.","Confundir responsabilidad con culpa."],"indicadores":["Has cumplido lo que prometiste.","Has reconocido tu parte en un error.","Has avisado a tiempo cuando no pudiste cumplir."],"refs":[["Epicteto, Enquiridión (lo que depende y no depende de mí)","f"],["Frankl, El hombre en busca de sentido","f"],["Locus de control (Rotter, 1966)","c"]]},"valentia":{"cat":"superacion","obj":"Actuar según lo que consideras correcto o importante a pesar del miedo, el riesgo o el rechazo.","porque":"Casi todo lo valioso (decir una verdad, empezar algo, defender a alguien) da miedo. Sin valentía, los demás valores se quedan en intenciones.","cambia":"Tu vida deja de estar dirigida por lo que temes. Ganas confianza cada vez que actúas a pesar del miedo.","practicas":["Haz hoy una cosa pequeña que llevas tiempo evitando.","Di en voz alta una opinión distinta a la del grupo, con respeto.","Pide ayuda o feedback cuando te dé vergüenza.","Pon nombre a tu miedo antes de una conversación difícil.","Defiende a alguien que está siendo tratado injustamente.","Por la noche, anota en qué momento actuaste aunque tuvieras miedo."],"reflexion":"¿Qué estoy evitando por miedo y qué me costaría seguir evitándolo un año más?","desafio":"Una acción incómoda al día durante 7 días, de menor a mayor dificultad.","situacion":"En una reunión ves un error importante y nadie lo menciona.","obstaculos":["Miedo al rechazo o al ridículo.","Perfeccionismo.","Experiencias pasadas de castigo por hablar."],"creencias":["«Ser valiente es no tener miedo».","«Si me equivoco, será un desastre»."],"habilidades":["Tolerancia a la incomodidad.","Exposición gradual."],"complementa":["autenticidad","integridad","perseverancia"],"errores":["Confundir valentía con temeridad.","Creer que hay que dejar de sentir miedo para actuar."],"indicadores":["Has hecho algo que evitabas.","Has expresado un desacuerdo con respeto.","Has pedido algo que te daba vergüenza."],"refs":[["Aristóteles, Ética a Nicómaco (el término medio entre cobardía y temeridad)","f"],["Brown, Frágiles / Daring Greatly (2012)","o"],["Fortaleza de valentía en VIA (Peterson y Seligman, 2004)","c"]]},"humildad":{"cat":"conciencia","obj":"Verte con realismo, reconocer tus límites y la contribución de los demás.","porque":"La humildad te mantiene abierto a aprender y evita que el ego decida por ti. Facilita las relaciones y el trabajo en equipo.","cambia":"Escuchas más, aprendes más rápido y pides perdón con naturalidad. Los demás se sienten valorados a tu lado.","practicas":["Reconoce en público el mérito de otra persona.","Pregunta «¿qué se me está escapando?» antes de decidir algo.","Admite un error sin justificarte.","Escucha una conversación entera sin hablar de ti.","Pide feedback sobre algo que crees que haces bien.","Por la noche, anota algo que aprendiste de alguien."],"reflexion":"¿En qué momento de hoy necesité tener razón o quedar por encima? ¿Qué temía perder?","desafio":"Durante 7 días, pide a una persona distinta cada día qué podrías hacer mejor.","situacion":"Un compañero más joven te corrige algo delante de otros.","obstaculos":["Necesidad de aprobación.","Inseguridad que se disfraza de arrogancia.","Entornos muy competitivos."],"creencias":["«Si reconozco que no sé, perderé autoridad».","«Ser humilde es pensar que valgo poco»."],"habilidades":["Escucha activa.","Autoevaluación realista."],"complementa":["aprendizaje","gratitud","respeto"],"errores":["Confundir humildad con baja autoestima o falsa modestia.","Rechazar todo reconocimiento."],"indicadores":["Has reconocido un mérito ajeno.","Has admitido no saber algo.","Has cambiado de opinión ante un buen argumento."],"refs":[["Sócrates, Apología («solo sé que no sé nada»)","f"],["Dalai Lama, El arte de la felicidad","e"],["Humildad intelectual (Leary et al., 2017)","c"]]},"bondad":{"cat":"contribucion","obj":"Procurar el bienestar de otras personas mediante actos concretos de ayuda y cuidado, sin esperar nada a cambio.","porque":"La bondad mejora la vida de quien la recibe y también la de quien la practica: ayudar a otros se asocia con más bienestar y sentido.","cambia":"Te vuelves más atento a lo que necesitan los demás y tus relaciones ganan calidez.","practicas":["Haz un acto amable a alguien que no lo espera.","Pregunta a una persona cómo está y escucha la respuesta de verdad.","Ofrece tu ayuda en algo concreto, sin que te la pidan.","Trata con amabilidad a alguien que te atiende (camarero, repartidor, teleoperador).","Háblate a ti mismo con la amabilidad con la que hablarías a un amigo.","Por la noche, anota un acto de bondad que hiciste y uno que recibiste."],"reflexion":"¿A quién podría hacerle hoy la vida un poco más fácil, y qué me lo impide?","desafio":"Cinco actos de bondad en un mismo día, una vez por semana.","situacion":"Ves a alguien con dificultades y tienes prisa.","obstaculos":["Prisa y falta de atención.","Miedo a molestar o a parecer ingenuo.","Cansancio emocional."],"creencias":["«Si soy bueno, se aprovecharán de mí».","«Ayudar solo sirve si es algo grande»."],"habilidades":["Empatía.","Atención al otro."],"complementa":["generosidad","respeto","perdon"],"errores":["Confundir bondad con no saber decir que no.","Ayudar para recibir reconocimiento."],"indicadores":["Has hecho actos amables sin que te los pidan.","Has tratado bien a alguien que no podía darte nada.","Te has hablado con amabilidad tras un error."],"refs":[["Dalai Lama, compasión y bondad","e"],["Actos de bondad y bienestar (Lyubomirsky, Sheldon y Schkade, 2005)","c"],["Confucio, ren (humanidad)","f"]]},"lealtad":{"cat":"relacional","obj":"Ser fiel a las personas y grupos con los que tienes un vínculo, también cuando no están delante.","porque":"La lealtad crea relaciones seguras: las personas saben que no las abandonarás ni hablarás mal de ellas a sus espaldas.","cambia":"Construyes vínculos profundos y duraderos, y te conviertes en alguien de confianza.","practicas":["Defiende a alguien ausente cuando se hable mal de él.","Guarda una confidencia aunque sea tentador contarla.","Cumple un compromiso con un amigo aunque surja un plan mejor.","Llama a alguien que está pasando un mal momento.","Di a la cara lo que te molesta en vez de comentarlo con otros.","Por la noche, anota un gesto de lealtad que tuviste."],"reflexion":"¿A quién le soy leal, y en qué casos la lealtad me está pidiendo callar algo que no está bien?","desafio":"Durante 7 días, cero críticas a personas ausentes.","situacion":"En una comida, el grupo empieza a criticar a un amigo común que no está.","obstaculos":["Ganas de encajar con el grupo.","Resentimientos no hablados.","Confundir lealtad con obediencia."],"creencias":["«Ser leal es callar aunque algo esté mal».","«Si me fallaron una vez, ya no merecen lealtad»."],"habilidades":["Comunicación directa.","Gestión de conflictos."],"complementa":["honestidad","cercania-afectiva","familia"],"errores":["Mantener la lealtad a quien te daña o hace daño a otros.","Lealtad ciega que tapa injusticias."],"indicadores":["Has defendido a alguien ausente.","Has guardado una confidencia.","Has cumplido un compromiso con alguien cercano."],"refs":[["Confucio, Analectas (lealtad, zhong)","f"],["Teoría de los fundamentos morales (Haidt y Graham, 2007)","c"],["Schwartz, benevolencia-fiabilidad (2012)","c"]]},"generosidad":{"cat":"contribucion","obj":"Compartir lo tuyo (tiempo, dinero, conocimiento, atención) en beneficio de otros.","porque":"La generosidad fortalece las comunidades y las relaciones. Dar de forma proporcionada se asocia con más felicidad que gastar en uno mismo.","cambia":"Sales de la mentalidad de escasez y descubres que tienes más para dar de lo que creías.","practicas":["Dedica 15 minutos a ayudar a alguien con algo que sabes hacer.","Comparte un recurso útil (libro, contacto, idea) con quien lo necesita.","Da algo sin anunciarlo.","Invita, regala o paga algo pequeño a alguien sin motivo.","Ofrece tu atención completa a alguien durante una conversación.","Por la noche, anota qué diste hoy y cómo te sentiste."],"reflexion":"¿Qué tengo en abundancia (tiempo, saber, recursos) que podría compartir esta semana?","desafio":"Durante 7 días, da algo cada día: tiempo, conocimiento, atención o un objeto.","situacion":"Un compañero te pide que le enseñes algo que te costó años aprender.","obstaculos":["Mentalidad de escasez.","Miedo a que se aprovechen.","Falta de tiempo percibida."],"creencias":["«Si doy, me quedaré sin».","«Solo merece la pena dar cosas grandes»."],"habilidades":["Detectar necesidades ajenas.","Poner límites sanos al dar."],"complementa":["bondad","gratitud","compromiso-social"],"errores":["Dar para comprar afecto o crear deuda.","Dar más de lo que uno puede, hasta agotarse."],"indicadores":["Has compartido tiempo o conocimiento.","Has dado algo sin esperar nada.","Has dado de forma proporcionada a tus recursos."],"refs":[["Séneca, De los beneficios","f"],["Gastar en otros y felicidad (Dunn, Aknin y Norton, 2008)","c"],["Aristóteles, liberalidad","f"]]},"gratitud":{"cat":"emocional","obj":"Reconocer y apreciar lo positivo de tu vida y lo que recibes de otros.","porque":"La gratitud entrena la atención para ver lo que funciona. Las prácticas de gratitud se asocian con más bienestar y mejores relaciones.","cambia":"Notas más lo bueno, te quejas menos y las personas a tu alrededor se sienten valoradas.","practicas":["Identifica tres cosas por las que estás agradecido.","Reconoce a una persona que haya contribuido positivamente a tu día.","Expresa agradecimiento genuino a alguien.","Dedica un momento a apreciar algo que normalmente das por sentado.","Antes de dormir, identifica algo positivo que hayas experimentado.","Reconoce una dificultad que te haya dejado un aprendizaje."],"reflexion":"¿Qué doy por sentado que echaría mucho de menos si lo perdiera mañana?","desafio":"Escribe y entrega (o lee) una carta de agradecimiento a alguien importante para ti.","situacion":"Un día malo en el que todo parece ir en tu contra.","obstaculos":["Comparación con otros.","Sesgo hacia lo negativo.","Creer que agradecer es conformarse."],"creencias":["«Si agradezco lo que tengo, dejaré de mejorar».","«No tengo nada que agradecer»."],"habilidades":["Atención plena a lo positivo.","Expresar reconocimiento."],"complementa":["humildad","generosidad","apreciacion-de-la-belleza"],"errores":["Usar la gratitud para negar problemas reales.","Agradecer de forma automática, sin sentirlo."],"indicadores":["Has expresado gratitud a alguien.","Has anotado cosas buenas del día.","Has encontrado algo valioso en una dificultad."],"refs":[["Emmons y McCullough, 2003 (diario de gratitud)","c"],["Séneca, De los beneficios","f"],["Thich Nhat Hanh, atención plena","e"]]},"perdon":{"cat":"emocional","obj":"Soltar el resentimiento y el deseo de venganza hacia quien te dañó, sin negar el daño.","porque":"El resentimiento te ata al pasado y desgasta tu salud y tus relaciones. Perdonar es liberarte tú, no justificar al otro.","cambia":"Recuperas energía emocional, piensas menos en lo que te hicieron y tienes más libertad para decidir cómo relacionarte.","practicas":["Identifica una ofensa pequeña de hoy y decide soltarla.","Escribe lo que te dolió sin enviarlo a nadie.","Intenta entender qué llevó a la otra persona a actuar así.","Perdónate un error pequeño hablándote con amabilidad.","Pide perdón por algo que hiciste.","Por la noche, revisa si te llevas algún rencor a la cama."],"reflexion":"¿Qué resentimiento sigo cargando y qué me está costando mantenerlo?","desafio":"Usa el método REACH (recordar, empatizar, regalo altruista, comprometerse, mantener) con una ofensa concreta.","situacion":"Alguien cercano te falla en algo importante y te pide perdón.","obstaculos":["Confundir perdonar con aprobar.","Sentir que perdonar es perder.","Heridas que aún no se han procesado."],"creencias":["«Si perdono, le doy la razón».","«Perdonar significa volver a confiar como antes»."],"habilidades":["Regulación emocional.","Toma de perspectiva."],"complementa":["bondad","humildad","autocuidado"],"errores":["Perdonar rápido para no sentir el dolor.","Creer que perdonar obliga a reconciliarse o a seguir expuesto al daño."],"indicadores":["Has soltado una ofensa pequeña.","Has pedido perdón.","Has pensado menos en un agravio antiguo."],"refs":[["Worthington, modelo REACH","c"],["Metaanálisis de intervenciones de perdón (Wade et al., 2014)","c"],["Thich Nhat Hanh y Dalai Lama, compasión","e"]]},"cercania-afectiva":{"cat":"relacional","obj":"Cuidar tus relaciones íntimas (pareja, amistades) con presencia, afecto y reciprocidad.","porque":"La calidad de las relaciones cercanas es uno de los predictores más sólidos de bienestar y salud a lo largo de la vida.","cambia":"Las personas importantes se sienten vistas por ti, y tú tienes una red de apoyo real cuando la necesitas.","practicas":["Escribe o llama a una persona querida solo para saber de ella.","Durante una comida o charla, deja el móvil fuera de la vista.","Expresa a alguien algo que valoras de él o ella.","Haz una pregunta profunda («¿cómo estás de verdad?») y escucha.","Planifica un rato de calidad con alguien importante esta semana.","Por la noche, anota un momento de conexión real del día."],"reflexion":"¿Con quién quiero estar más cerca y qué pequeño gesto lo haría posible?","desafio":"Una conversación sin pantallas de al menos 30 minutos con una persona importante, tres veces esta semana.","situacion":"Llegas cansado a casa y tu pareja o un amigo quiere contarte su día.","obstaculos":["Falta de tiempo y prisa.","Miedo a mostrarse vulnerable.","Distracciones digitales."],"creencias":["«Las relaciones buenas se mantienen solas».","«Si muestro lo que siento, me harán daño»."],"habilidades":["Escucha empática.","Expresar afecto y necesidades."],"complementa":["lealtad","familia","consideracion"],"errores":["Confundir cercanía con dependencia o control.","Dar por hecho que el otro sabe que lo quieres."],"indicadores":["Has tenido conversaciones sin pantallas.","Has expresado afecto en voz alta.","Has contactado con alguien sin motivo práctico."],"refs":[["Estudio de Harvard sobre el desarrollo adulto (Waldinger y Schulz, 2023)","c"],["Brown, vulnerabilidad y conexión","o"],["Rogers, aceptación incondicional","c"]]},"respeto":{"cat":"etica","obj":"Reconocer la dignidad de toda persona y tratarla en consecuencia, piense como piense y sea quien sea.","porque":"El respeto es la base mínima de cualquier convivencia: permite discrepar sin destruir la relación.","cambia":"Discutes sin herir, la gente se siente segura contigo y tus desacuerdos se resuelven mejor.","practicas":["Escucha a alguien sin interrumpir hasta que termine.","Trata con el mismo respeto a quien puede darte algo y a quien no.","Pide permiso antes de dar un consejo.","Discrepa sin descalificar a la persona: habla de la idea.","Sé puntual con alguien que te espera.","Por la noche, revisa si faltaste al respeto a alguien y repáralo."],"reflexion":"¿Con quién me cuesta más ser respetuoso y qué dice eso de mí?","desafio":"Durante 7 días, ni un comentario despectivo ni una burla, ni en persona ni en redes.","situacion":"Alguien defiende con vehemencia una opinión que te parece absurda.","obstaculos":["Enfado y reactividad.","Jerarquías y prejuicios.","Cultura de la burla en redes."],"creencias":["«El respeto hay que ganárselo» (para la dignidad básica).","«Si no estoy de acuerdo, no le debo respeto»."],"habilidades":["Autocontrol emocional.","Comunicación no violenta."],"complementa":["tolerancia","consideracion","justicia"],"errores":["Confundir respeto con miedo o sumisión.","Creer que respetar es estar de acuerdo."],"indicadores":["Has escuchado sin interrumpir.","Has discrepado sin descalificar.","Has tratado igual a personas de distinto estatus."],"refs":[["Kant, dignidad humana","f"],["Confucio, li (cortesía)","f"],["Rosenberg, Comunicación no violenta","o"]]},"justicia":{"cat":"etica","obj":"Tratar a las personas con equidad, dando a cada una lo que le corresponde, sin favoritismos.","porque":"La justicia sostiene la confianza en grupos, familias y sociedades. Sin ella, aparece el resentimiento.","cambia":"Tus decisiones son más ecuánimes y las personas aceptan mejor tus resultados, aunque no les favorezcan.","practicas":["Antes de juzgar un conflicto, escucha a las dos partes.","Reparte una tarea o un recurso con criterios claros.","Reconoce el mérito de quien lo tiene, aunque no te caiga bien.","Detecta un sesgo propio en una decisión de hoy.","Habla si ves que a alguien se le trata injustamente.","Por la noche, revisa si hoy aplicaste dos varas de medir."],"reflexion":"¿Dónde estoy aplicando reglas distintas a personas distintas sin una buena razón?","desafio":"Durante una semana, explica en voz alta el criterio de cada decisión que afecte a otros.","situacion":"Tienes que decidir quién de tu equipo lleva un proyecto atractivo y uno de los candidatos es tu amigo.","obstaculos":["Sesgos inconscientes.","Favoritismo hacia los cercanos.","Miedo a enfrentarse a una injusticia."],"creencias":["«Ser justo es tratar a todos exactamente igual».","«La vida es injusta, no merece la pena intentarlo»."],"habilidades":["Toma de perspectiva.","Argumentar con criterios."],"complementa":["respeto","prudencia","valentia"],"errores":["Confundir justicia con venganza o castigo.","Igualdad mecánica que ignora necesidades distintas."],"indicadores":["Has escuchado a todas las partes antes de decidir.","Has explicado tus criterios.","Has señalado una injusticia."],"refs":[["Platón, La República","f"],["Aristóteles, justicia distributiva","f"],["Justicia procedimental (Tyler, 2006)","c"]]},"tolerancia":{"cat":"social","obj":"Aceptar y comprender a personas con creencias, culturas y modos de vida distintos de los tuyos.","porque":"Vivimos en sociedades diversas: la tolerancia permite convivir y aprender de la diferencia en lugar de temerla.","cambia":"Amplías tu mirada, discutes con menos rigidez y te relacionas con más tipos de personas.","practicas":["Escucha o lee una opinión contraria a la tuya intentando entenderla.","Haz una pregunta curiosa en vez de juzgar.","Detecta una etiqueta que usas sobre un grupo y cuestiónala.","Habla con alguien de otra generación, cultura o ideología.","Evita reenviar contenidos que ridiculizan a un colectivo.","Por la noche, anota una diferencia que hoy aceptaste."],"reflexion":"¿Qué tipo de persona me cuesta más tolerar y qué sé realmente de su experiencia?","desafio":"Durante 7 días, una conversación o lectura diaria con un punto de vista distinto al tuyo.","situacion":"Un familiar expresa ideas políticas opuestas a las tuyas en una cena.","obstaculos":["Prejuicios y estereotipos.","Burbuja informativa.","Miedo a lo desconocido."],"creencias":["«Tolerar es aceptar cualquier cosa».","«Los que piensan distinto son malas personas»."],"habilidades":["Escucha sin juicio.","Pensamiento crítico."],"complementa":["respeto","libertad-de-pensamiento","humildad"],"errores":["Confundir tolerancia con indiferencia o relativismo absoluto.","Tolerar conductas que dañan a otros."],"indicadores":["Has escuchado opiniones contrarias.","Has cuestionado un estereotipo propio.","Has convivido sin conflicto con una diferencia."],"refs":[["Schwartz, universalismo-tolerancia","c"],["Hipótesis del contacto (Allport, 1954)","c"],["Voltaire, Tratado sobre la tolerancia","f"]]},"compromiso-social":{"cat":"contribucion","obj":"Contribuir de forma activa al bienestar de tu comunidad y de personas que no conoces.","porque":"Lo que cada uno aporta mantiene vivas las comunidades. Contribuir también da sentido y pertenencia.","cambia":"Sientes que tu vida suma a algo más grande que tú y conectas con personas con propósito.","practicas":["Dedica tiempo a una causa o asociación, aunque sea poco.","Infórmate a fondo sobre un problema de tu barrio o ciudad.","Compra a un comercio local o de comercio justo.","Ayuda a un vecino con algo concreto.","Comparte tu conocimiento de forma gratuita con quien lo necesita.","Por la noche, anota qué aportaste hoy a tu comunidad."],"reflexion":"¿Qué problema de mi entorno me importa de verdad y qué podría hacer este mes?","desafio":"Participa en una acción comunitaria (voluntariado, recogida, mentoría) esta semana.","situacion":"Tu barrio organiza una iniciativa y te piden ayuda un sábado.","obstaculos":["Sensación de que uno solo no cambia nada.","Falta de tiempo.","Desconocer por dónde empezar."],"creencias":["«Eso le toca a otros (al gobierno, a las ONG)».","«Mi aportación es demasiado pequeña»."],"habilidades":["Organización.","Trabajo con otros."],"complementa":["generosidad","cooperacion","justicia"],"errores":["Activismo de postureo en redes sin acción real.","Descuidar lo propio por salvar el mundo."],"indicadores":["Has dedicado tiempo a tu comunidad.","Has ayudado a alguien fuera de tu círculo.","Te has informado antes de opinar."],"refs":[["Frankl, sentido y contribución","f"],["Voluntariado y bienestar (Jenkinson et al., 2013)","c"],["Maslow, autotrascendencia","c"]]},"cuidado-de-la-naturaleza":{"cat":"contribucion","obj":"Proteger el medio natural y reducir el daño que tus hábitos le causan.","porque":"Dependemos de la naturaleza para vivir. Además, el contacto con ella mejora el bienestar físico y mental.","cambia":"Consumes con más conciencia, desperdicias menos y te sientes más conectado con tu entorno.","practicas":["Lleva tu bolsa, botella o táper para evitar un envase.","Camina, ve en bici o en transporte público en un trayecto.","Separa bien los residuos de hoy.","Aprovecha restos de comida en lugar de tirarlos.","Pasa 15 minutos en un espacio natural, con atención.","Por la noche, anota un gesto de cuidado ambiental que hiciste."],"reflexion":"¿Qué hábito mío tiene más impacto ambiental y cuál sería un primer paso realista para cambiarlo?","desafio":"Una semana sin plásticos de un solo uso.","situacion":"Tienes prisa y lo más cómodo es coger el coche para un trayecto corto.","obstaculos":["Comodidad y costumbre.","Sensación de impotencia.","Coste o falta de opciones."],"creencias":["«Lo que yo haga no cambia nada».","«Ser ecológico es caro y complicado»."],"habilidades":["Planificación del consumo.","Conocer el impacto de los hábitos."],"complementa":["moderacion","compromiso-social","apreciacion-de-la-belleza"],"errores":["Culpabilizarse por todo, lo que paraliza.","Gestos simbólicos que ocultan impactos grandes."],"indicadores":["Has evitado envases desechables.","Has elegido un transporte de menor impacto.","Has pasado tiempo en la naturaleza."],"refs":[["Schwartz, universalismo-naturaleza","c"],["Contacto con la naturaleza y salud (White et al., 2019)","c"],["Thich Nhat Hanh, interser","e"]]},"cooperacion":{"cat":"social","obj":"Trabajar con otros por un objetivo común, poniendo el resultado del grupo por delante del lucimiento propio.","porque":"Los grandes logros humanos son colectivos. Cooperar multiplica lo que una persona sola podría hacer.","cambia":"Trabajas mejor en equipo, generas confianza y los proyectos avanzan con menos fricción.","practicas":["Ofrece ayuda a un compañero que va atrasado.","Comparte información útil en lugar de guardártela.","Pregunta a tu equipo qué necesita de ti.","Reconoce públicamente la aportación de otros.","Cede en algo secundario para desbloquear un acuerdo.","Por la noche, anota qué aportaste a un objetivo común."],"reflexion":"¿En qué proyecto estoy compitiendo cuando debería estar colaborando?","desafio":"Esta semana, propón y lidera una tarea en la que el mérito sea de todo el grupo.","situacion":"Un compañero propone una idea que compite con la tuya.","obstaculos":["Competitividad y ego.","Desconfianza.","Malas experiencias de trabajo en grupo."],"creencias":["«Si quieres algo bien hecho, hazlo tú solo».","«Si ayudo, me quitan el mérito»."],"habilidades":["Comunicación en equipo.","Negociación."],"complementa":["humildad","responsabilidad","compromiso-social"],"errores":["Confundir cooperar con no aportar criterio propio.","Cooperar con quien busca un fin dañino."],"indicadores":["Has ayudado a alguien del equipo.","Has compartido información útil.","Has reconocido el trabajo de otros."],"refs":[["Teoría de juegos y cooperación (Axelrod, 1984)","c"],["Confucio, armonía","f"],["Seguridad psicológica en equipos (Edmondson, 1999)","c"]]},"libertad-de-pensamiento":{"cat":"sabiduria","obj":"Formarte tus propias ideas a partir de la reflexión y la evidencia, sin adoptarlas por presión o costumbre.","porque":"Pensar por ti mismo te protege de la manipulación y te permite decidir con criterio propio.","cambia":"Opinas con más fundamento, cambias de idea cuando hay razones y te dejas arrastrar menos por la masa.","practicas":["Antes de compartir una noticia, busca la fuente original.","Pregúntate «¿por qué creo esto?» sobre una opinión tuya.","Lee un argumento sólido de la postura contraria.","Separa en una discusión hechos de interpretaciones.","Di «no lo tengo claro» cuando sea verdad.","Por la noche, anota una idea que revisaste hoy."],"reflexion":"¿Qué creencia importante tengo solo porque la tiene mi entorno?","desafio":"Durante 7 días, antes de opinar sobre un tema, busca dos fuentes distintas.","situacion":"Todo tu grupo comparte una opinión y tú no estás seguro.","obstaculos":["Presión social.","Sesgo de confirmación.","Exceso de información rápida."],"creencias":["«Si mucha gente lo cree, será verdad».","«Cambiar de opinión es de débiles»."],"habilidades":["Pensamiento crítico.","Evaluar fuentes."],"complementa":["aprendizaje","autonomia","tolerancia"],"errores":["Confundirla con llevar la contraria siempre.","Rechazar el conocimiento experto por sistema."],"indicadores":["Has contrastado una información.","Has cambiado de opinión con razones.","Has expresado una idea propia en un grupo."],"refs":[["Sócrates, examen de la propia vida","f"],["Kant, ¿Qué es la Ilustración? («atrévete a saber»)","f"],["Experimentos de conformidad (Asch, 1951)","c"]]},"autonomia":{"cat":"identidad","obj":"Decidir y dirigir tu propia vida según tus criterios, asumiendo las consecuencias.","porque":"La autonomía es una necesidad psicológica básica: cuando sientes que eliges, aumentan la motivación y el bienestar.","cambia":"Vives más según tus decisiones que según expectativas ajenas, y tu motivación nace de dentro.","practicas":["Toma hoy una decisión pequeña sin pedir opinión.","Detecta un «tengo que» y conviértelo en «elijo» o en «no quiero».","Di que no a una petición que no encaja contigo.","Dedica tiempo a algo que elegiste tú, no por obligación.","Resuelve un problema antes de pedir ayuda.","Por la noche, anota una decisión que tomaste por ti mismo."],"reflexion":"¿Qué parte de mi vida está decidida por lo que otros esperan de mí?","desafio":"Esta semana, toma una decisión importante que llevas tiempo posponiendo esperando aprobación.","situacion":"Tu familia espera que elijas un camino distinto al que quieres.","obstaculos":["Necesidad de aprobación.","Miedo a equivocarse.","Dependencia económica o emocional."],"creencias":["«Si decido yo y sale mal, será culpa mía».","«No sé lo suficiente para decidir»."],"habilidades":["Toma de decisiones.","Asertividad."],"complementa":["responsabilidad","autenticidad","libertad-de-pensamiento"],"errores":["Confundir autonomía con aislamiento o con no pedir nunca ayuda.","Usarla para ignorar a quienes te afectan."],"indicadores":["Has tomado decisiones propias.","Has dicho que no cuando no encajaba.","Has resuelto algo sin depender de otros."],"refs":[["Teoría de la autodeterminación (Deci y Ryan, 2000)","c"],["Epicteto, libertad interior","f"],["Schwartz, autodirección","c"]]},"aprendizaje":{"cat":"sabiduria","obj":"Ampliar de forma continua tus conocimientos y tu comprensión del mundo.","porque":"Aprender te mantiene adaptable y curioso. Ver las capacidades como algo que crece con práctica favorece el esfuerzo y la resiliencia.","cambia":"Los errores se vuelven información, te aburres menos y te adaptas mejor a los cambios.","practicas":["Dedica 20 minutos a aprender algo que te interese.","Haz una pregunta en lugar de fingir que entiendes.","Explica a alguien lo que aprendiste hoy.","Analiza un error: qué pasó, qué aprendes, qué harás distinto.","Pide feedback sobre algo que hiciste.","Por la noche, anota una cosa nueva que sabes."],"reflexion":"¿Qué quiero aprender este año y qué me lo está impidiendo?","desafio":"Aprende una habilidad nueva y concreta en 7 días (por ejemplo, una receta, una función de Excel o 50 palabras de otro idioma).","situacion":"Te asignan una tarea que no sabes hacer.","obstaculos":["Miedo a parecer ignorante.","Falta de tiempo.","Creer que ya es tarde para aprender."],"creencias":["«No se me da bien, nunca aprenderé».","«A mi edad ya no se aprende»."],"habilidades":["Práctica deliberada.","Gestión de la frustración."],"complementa":["humildad","perseverancia","creatividad"],"errores":["Acumular cursos sin aplicar nada.","Aprender para aparentar, no para comprender."],"indicadores":["Has dedicado tiempo a aprender.","Has aplicado algo aprendido.","Has pedido feedback."],"refs":[["Mentalidad de crecimiento (Dweck, 2006)","c"],["Práctica deliberada (Ericsson, 1993)","c"],["Sócrates, autoconocimiento","f"]]},"creatividad":{"cat":"sabiduria","obj":"Buscar formas nuevas y útiles de hacer, pensar o expresar.","porque":"La creatividad permite resolver problemas, adaptarse y expresar lo que eres. No es solo cosa de artistas.","cambia":"Ves más opciones donde antes veías un callejón sin salida y disfrutas más de lo que haces.","practicas":["Escribe 10 ideas para un problema, sin juzgarlas.","Haz una tarea rutinaria de forma distinta.","Dedica 15 minutos a crear algo (escribir, dibujar, cocinar, tocar).","Combina dos ideas que no tengan relación.","Comparte una idea incompleta y pide aportaciones.","Por la noche, anota una idea nueva del día."],"reflexion":"¿Dónde me estoy limitando a hacer las cosas como siempre se han hecho?","desafio":"Crea algo pequeño cada día durante 7 días y enséñalo a alguien al final.","situacion":"Un problema en el trabajo o en casa no se resuelve con la solución de siempre.","obstaculos":["Miedo al juicio.","Perfeccionismo.","Rutina y falta de estímulos."],"creencias":["«Yo no soy creativo».","«Si no es original del todo, no vale»."],"habilidades":["Pensamiento divergente.","Tolerancia al error."],"complementa":["aprendizaje","autenticidad","aventura"],"errores":["Confundir creatividad con ocurrencias sin utilidad.","Esperar la inspiración para empezar."],"indicadores":["Has generado varias ideas.","Has probado una forma nueva de hacer algo.","Has terminado algo creado por ti."],"refs":[["VIA, creatividad (Peterson y Seligman, 2004)","c"],["Csikszentmihalyi, Creatividad (1996)","c"],["Nietzsche, crear valores propios","f"]]},"autenticidad":{"cat":"identidad","obj":"Vivir y mostrarte de acuerdo con lo que eres, sin fingir para agradar o encajar.","porque":"Fingir agota y aleja. Ser auténtico permite relaciones reales y decisiones alineadas contigo.","cambia":"Te sientes más ligero y las personas que te rodean te quieren por quien eres.","practicas":["Di lo que prefieres cuando te pregunten, en lugar de «me da igual».","Detecta un momento en que actúas para agradar y cámbialo.","Comparte una opinión o gusto que sueles callar.","Viste, habla o actúa hoy de una forma que te represente.","Reconoce una emoción en voz alta cuando sea oportuno.","Por la noche, anota un momento en el que fuiste tú."],"reflexion":"¿En qué ambiente me pongo una máscara y qué temo que pase si me la quito?","desafio":"Durante 7 días, un acto diario de autenticidad: decir una preferencia, un límite o una emoción.","situacion":"Tu grupo hace bromas que no te gustan y todos se ríen.","obstaculos":["Miedo al rechazo.","Necesidad de aprobación.","No saber bien quién eres."],"creencias":["«Si me muestro como soy, no gustaré».","«Ser auténtico es decir todo lo que pienso»."],"habilidades":["Autoconocimiento.","Asertividad."],"complementa":["valentia","honestidad","autonomia"],"errores":["Usar «soy así» para no cambiar nada.","Confundir autenticidad con impulsividad."],"indicadores":["Has expresado preferencias reales.","Has puesto un límite.","Has dejado de fingir en alguna situación."],"refs":[["Rogers, El proceso de convertirse en persona (1961)","c"],["Nietzsche, «llega a ser el que eres»","f"],["Brown, Los dones de la imperfección (2010)","o"]]},"perseverancia":{"cat":"superacion","obj":"Sostener el esfuerzo hacia lo que te propones a pesar de los obstáculos y el cansancio.","porque":"Casi todo lo que merece la pena tarda más de lo que esperamos. La perseverancia convierte intentos en resultados.","cambia":"Terminas lo que empiezas y confías más en tu capacidad para lograr objetivos a largo plazo.","practicas":["Avanza hoy en un objetivo a largo plazo, aunque sean 10 minutos.","Cuando quieras abandonar, haz cinco minutos más.","Divide una tarea grande en un primer paso pequeño y hazlo.","Registra tu progreso en algo que te importa.","Ante un fallo, anota qué ajustar y vuelve a intentarlo.","Por la noche, anota qué hiciste aunque no te apeteciera."],"reflexion":"¿Qué abandoné recientemente y fue por decisión o por cansancio?","desafio":"No rompas la cadena: 7 días seguidos avanzando en un mismo objetivo.","situacion":"Llevas semanas con un proyecto personal y no ves resultados.","obstaculos":["Esperar resultados rápidos.","Objetivos demasiado grandes.","Desmotivación tras un fallo."],"creencias":["«Si cuesta tanto, es que no es para mí».","«Hay que estar motivado para empezar»."],"habilidades":["Planificación por pasos.","Gestión de la frustración."],"complementa":["excelencia","responsabilidad","orden"],"errores":["Insistir en un camino que claramente no funciona.","Confundir perseverancia con no descansar nunca."],"indicadores":["Has avanzado en un objetivo varios días seguidos.","Has retomado algo tras un fallo.","Has terminado algo que empezaste."],"refs":[["Grit (Duckworth, 2016)","c"],["Séneca, Cartas a Lucilio","f"],["Formación de hábitos (Lally et al., 2010)","c"]]},"excelencia":{"cat":"superacion","obj":"Hacer las cosas bien, con calidad y competencia, buscando mejorar de forma continua.","porque":"Buscar la excelencia da orgullo por el trabajo bien hecho y hace que los demás confíen en tu competencia.","cambia":"Tu trabajo gana calidad, aprendes más rápido y disfrutas del oficio.","practicas":["Elige una tarea de hoy y hazla con atención total.","Revisa tu trabajo una vez más antes de entregarlo.","Pide a alguien experto que te diga qué mejorar.","Mejora un 1 % un proceso que repites a menudo.","Termina una tarea pendiente en vez de dejarla «casi».","Por la noche, anota algo que hiciste mejor que ayer."],"reflexion":"¿En qué ámbito me conformo con «suficiente» cuando podría hacerlo excelente?","desafio":"Esta semana elige una tarea y llévala al máximo nivel que puedas, cuidando cada detalle.","situacion":"Tienes que entregar algo y está «aceptable», pero sabes que puede quedar mejor.","obstaculos":["Prisa.","Perfeccionismo que paraliza.","Falta de feedback."],"creencias":["«Si no es perfecto, no vale».","«Total, nadie lo va a notar»."],"habilidades":["Atención al detalle.","Mejora continua."],"complementa":["perseverancia","aprendizaje","orden"],"errores":["Confundir excelencia con perfeccionismo.","Medir tu valor personal por tus resultados."],"indicadores":["Has revisado tu trabajo antes de entregarlo.","Has pedido feedback de calidad.","Has mejorado algo concreto."],"refs":[["Aristóteles, areté («somos lo que hacemos repetidamente», según la paráfrasis de Durant)","f"],["Práctica deliberada (Ericsson, 1993)","c"],["Kaizen, mejora continua","o"]]},"influencia":{"cat":"liderazgo","obj":"Tener un impacto positivo sobre personas y situaciones, dirigiendo y decidiendo cuando hace falta.","porque":"Saber influir te permite movilizar a otros hacia objetivos que importan. Usada con ética, es la base del liderazgo.","cambia":"Das dirección en lugar de esperar a que otros decidan, y tus ideas llegan más lejos.","practicas":["Propón una solución concreta en una reunión o conversación.","Explica el porqué de una petición, no solo el qué.","Escucha qué le importa a alguien antes de intentar convencerle.","Da ejemplo con una conducta que pides a otros.","Ayuda a alguien a tomar una decisión sin decidir por él.","Por la noche, anota en qué influiste hoy y para qué."],"reflexion":"¿Para qué quiero influir: para mi imagen o para el bien común?","desafio":"Lidera esta semana una pequeña iniciativa en tu casa, trabajo o comunidad.","situacion":"Tu equipo está bloqueado y nadie toma la iniciativa.","obstaculos":["Miedo a destacar.","Confundir influir con imponer.","Falta de habilidades de comunicación."],"creencias":["«Liderar es mandar».","«No tengo autoridad para opinar»."],"habilidades":["Comunicación persuasiva y ética.","Escucha."],"complementa":["responsabilidad","humildad","justicia"],"errores":["Manipular en lugar de persuadir.","Buscar poder por el poder."],"indicadores":["Has propuesto soluciones.","Has dado ejemplo.","Has movilizado a otros hacia un objetivo común."],"refs":[["Schwartz, poder-dominio","c"],["Liderazgo de servicio (Greenleaf, 1970)","o"],["Robbins, estándares personales","o"]]},"prosperidad":{"cat":"liderazgo","obj":"Generar, administrar y hacer crecer recursos materiales con criterio y responsabilidad.","porque":"Los recursos dan seguridad, libertad de elección y capacidad de ayudar a otros. Gestionarlos bien reduce el estrés.","cambia":"Tomas decisiones económicas más conscientes y vives con menos angustia por el dinero.","practicas":["Anota todos tus gastos de hoy.","Revisa una suscripción o gasto recurrente y decide si lo necesitas.","Aparta una cantidad para ahorro, aunque sea pequeña.","Dedica 20 minutos a aprender algo de finanzas personales.","Valora tu trabajo y cobra lo que vale.","Por la noche, revisa si tus gastos de hoy fueron coherentes con tus prioridades."],"reflexion":"¿Qué relación tengo con el dinero y qué creencias heredé sobre él?","desafio":"Una semana registrando cada gasto y eligiendo un recorte que no te quite bienestar.","situacion":"Te ofrecen una compra impulsiva con «descuento» que no habías planificado.","obstaculos":["Impulsividad.","Creencias negativas sobre el dinero.","Desconocimiento financiero."],"creencias":["«El dinero es sucio».","«Nunca tendré suficiente»."],"habilidades":["Presupuesto.","Negociación."],"complementa":["moderacion","responsabilidad","generosidad"],"errores":["Medir el valor de las personas por su dinero.","Sacrificar salud o relaciones por acumular."],"indicadores":["Has registrado tus gastos.","Has ahorrado algo.","Has tomado una decisión económica meditada."],"refs":[["Schwartz, poder-recursos","c"],["Ingresos y bienestar (Killingsworth, 2021; Kahneman y Deaton, 2010)","c"],["Aristóteles, liberalidad y crematística","f"]]},"reconocimiento":{"cat":"liderazgo","obj":"Cuidar tu imagen y tu reputación de forma sana, obteniendo aprecio por lo que aportas.","porque":"Una buena reputación abre puertas y genera confianza. Querer reconocimiento es humano; el reto es buscarlo por aportar, no por aparentar.","cambia":"Muestras tu trabajo sin falsa modestia y sin depender del aplauso para sentirte valioso.","practicas":["Comparte un logro tuyo de forma sencilla, sin exagerar.","Reconoce públicamente el trabajo de otra persona.","Cumple un compromiso visible que refuerce tu palabra.","Detecta una acción que haces solo para que te vean y pregúntate si la harías igual sin público.","Pide una referencia o testimonio por un trabajo bien hecho.","Por la noche, anota qué aportaste hoy, te lo reconocieran o no."],"reflexion":"¿Cuánto depende mi autoestima de lo que otros piensan de mí?","desafio":"Durante 7 días, haz algo valioso cada día sin contárselo a nadie.","situacion":"Otra persona presenta como suyo un trabajo en el que tú participaste mucho.","obstaculos":["Dependencia de la aprobación.","Falsa modestia.","Comparación en redes sociales."],"creencias":["«Si no me reconocen, no valgo».","«Hablar de mis logros es de creídos»."],"habilidades":["Comunicar logros con naturalidad.","Autoestima estable."],"complementa":["humildad","excelencia","integridad"],"errores":["Vivir para la imagen.","Rechazar todo reconocimiento por miedo a parecer vanidoso."],"indicadores":["Has mostrado tu trabajo con naturalidad.","Has reconocido a otros.","Has actuado igual con y sin público."],"refs":[["Schwartz, imagen pública (face)","c"],["Maslow, necesidad de estima","c"],["Epicteto, no depender de la opinión ajena","f"]]},"seguridad":{"cat":"identidad","obj":"Procurar estabilidad y protección para ti y los tuyos frente a riesgos evitables.","porque":"Sentirse seguro es una necesidad básica: sin una base estable, es difícil crecer, crear o ayudar.","cambia":"Vives con menos ansiedad porque has previsto lo importante, y puedes arriesgarte con cabeza en lo demás.","practicas":["Revisa un riesgo de tu casa o tu salud y actúa (detector, chequeo, cerradura).","Aparta dinero para un fondo de emergencia.","Haz una copia de seguridad de tus documentos importantes.","Ten un plan B para un compromiso clave.","Cuida tu descanso y tus rutinas básicas.","Por la noche, anota qué hiciste hoy por tu estabilidad."],"reflexion":"¿Qué riesgo importante estoy ignorando y qué paso pequeño reduciría mi preocupación?","desafio":"Esta semana resuelve un tema de seguridad que llevas tiempo posponiendo (seguro, revisión, documento).","situacion":"Te ofrecen un cambio de trabajo atractivo pero inestable.","obstaculos":["Ansiedad que lleva a evitar.","Exceso de control.","Falta de previsión."],"creencias":["«Nunca estaré seguro del todo, así que da igual».","«Si me arriesgo, todo saldrá mal»."],"habilidades":["Planificación de riesgos.","Tolerancia a la incertidumbre."],"complementa":["prudencia","orden","autocuidado"],"errores":["Confundir seguridad con evitar todo riesgo.","Controlar a otros para sentirse seguro."],"indicadores":["Has resuelto un riesgo pendiente.","Has ahorrado para imprevistos.","Has cuidado tus rutinas básicas."],"refs":[["Maslow, necesidades de seguridad","c"],["Schwartz, seguridad personal y social","c"],["Séneca, premeditatio malorum","f"]]},"prudencia":{"cat":"sabiduria","obj":"Pensar antes de actuar, sopesando consecuencias y evitando riesgos innecesarios.","porque":"La prudencia es la sabiduría práctica: elegir bien en cada situación concreta. Aristóteles la consideraba la virtud que guía a las demás.","cambia":"Te arrepientes menos, decides con más calma y reaccionas menos en caliente.","practicas":["Antes de responder un mensaje que te enfada, espera 10 minutos.","Ante una decisión, escribe pros, contras y consecuencias a un año.","Pide la opinión de alguien sensato antes de un paso importante.","Lee la letra pequeña antes de firmar o aceptar algo.","Pregúntate «¿qué podría salir mal?» y prepara una respuesta.","Por la noche, anota una decisión que tomaste con calma."],"reflexion":"¿Qué decisión reciente tomé en caliente y qué habría hecho con más calma?","desafio":"Durante 7 días, aplica la regla de las 24 horas a cualquier compra o decisión no urgente.","situacion":"Recibes un correo que te indigna y quieres contestar de inmediato.","obstaculos":["Impulsividad.","Prisa.","Exceso de confianza."],"creencias":["«Si lo pienso mucho, perderé la oportunidad».","«Ser prudente es ser cobarde»."],"habilidades":["Pausa antes de reaccionar.","Análisis de consecuencias."],"complementa":["moderacion","justicia","seguridad"],"errores":["Confundir prudencia con indecisión o miedo.","Analizar tanto que no se actúa nunca."],"indicadores":["Has esperado antes de reaccionar.","Has valorado consecuencias.","Has pedido consejo antes de decidir."],"refs":[["Aristóteles, phronesis","f"],["Kahneman, Pensar rápido, pensar despacio (2011)","c"],["Séneca, Sobre la ira","f"]]},"moderacion":{"cat":"superacion","obj":"Mantener el equilibrio en deseos, consumos y reacciones, sin dejarte llevar por los excesos.","porque":"La templanza protege la salud, el dinero y las relaciones. Te deja elegir en lugar de reaccionar a cada impulso.","cambia":"Disfrutas más de las cosas porque no las consumes en exceso, y tienes más control sobre tus hábitos.","practicas":["Elige de antemano cuánto vas a consumir (pantallas, comida, alcohol) y cúmplelo.","Detén una reacción de enfado contando hasta diez.","Haz una pausa antes de una compra no planificada.","Termina una comida antes de sentirte lleno.","Pasa una hora sin móvil.","Por la noche, anota un impulso que supiste gestionar."],"reflexion":"¿En qué área de mi vida (pantallas, comida, trabajo, gasto) se me va la mano y qué busco ahí?","desafio":"Una semana con un límite claro en el hábito que más se te desborda.","situacion":"Después de un día duro te apetece pedir comida, ver series hasta tarde y no parar de mirar el móvil.","obstaculos":["Estrés y cansancio.","Entornos diseñados para el exceso.","Usar el consumo para gestionar emociones."],"creencias":["«Me lo merezco» como permiso para todo.","«Moderarse es aburrido»."],"habilidades":["Autocontrol.","Diseño del entorno."],"complementa":["prudencia","autocuidado","disfrute"],"errores":["Confundir moderación con prohibición total.","Rigidez que termina en atracones."],"indicadores":["Has respetado tus propios límites.","Has gestionado un impulso.","Has reaccionado con calma ante algo que te enfadó."],"refs":[["Aristóteles, templanza (sophrosyne)","f"],["Séneca, Cartas a Lucilio","f"],["Autocontrol y resultados vitales (Moffitt et al., 2011)","c"]]},"autocuidado":{"cat":"identidad","obj":"Atender tu salud física y mental como base para vivir todo lo demás.","porque":"Sin energía, sueño ni salud, el resto de valores se resienten. Cuidarte no es egoísmo: es lo que te permite cuidar a otros.","cambia":"Tienes más energía, gestionas mejor el estrés y estás más disponible para lo que te importa.","practicas":["Muévete al menos 20 minutos.","Acuéstate a una hora que te permita dormir siete u ocho horas.","Come al menos una comida tranquila y sin pantallas.","Haz una pausa de cinco minutos para respirar.","Di que no a algo que te sobrecarga.","Por la noche, anota cómo te cuidaste hoy."],"reflexion":"¿Qué señales me da mi cuerpo o mi mente de que me estoy descuidando?","desafio":"Durante 7 días, cumple tres básicos: sueño suficiente, movimiento diario y una pausa sin pantallas.","situacion":"Una semana de mucho trabajo en la que dejas de dormir y hacer ejercicio.","obstaculos":["Sentir que cuidarse es egoísta.","Falta de tiempo percibida.","Poner siempre a los demás primero."],"creencias":["«Descansar es perder el tiempo».","«Primero los demás, yo después»."],"habilidades":["Escuchar las señales del cuerpo.","Poner límites."],"complementa":["moderacion","seguridad","perdon"],"errores":["Confundir autocuidado con darse caprichos.","Usarlo como excusa para evitar responsabilidades."],"indicadores":["Has dormido lo suficiente.","Te has movido a diario.","Has hecho pausas reales."],"refs":[["ACT, valores y acción comprometida (Hayes et al.)","c"],["Autocompasión (Neff, 2003)","c"],["Thich Nhat Hanh, cuidar el propio cuerpo","e"]]},"orden":{"cat":"superacion","obj":"Organizar tu entorno, tu tiempo y tus tareas de forma clara y previsible.","porque":"El orden reduce la carga mental, ahorra tiempo y facilita cumplir compromisos.","cambia":"Encuentras lo que buscas, olvidas menos cosas y sientes más calma.","practicas":["Planifica por la noche las tres prioridades de mañana.","Ordena un espacio pequeño durante 10 minutos.","Termina una tarea antes de empezar otra innecesariamente.","Respeta el horario que te has comprometido a cumplir.","Vacía tu bandeja de entrada o lista de pendientes.","Por la noche, revisa si tu día siguió el plan."],"reflexion":"¿Qué desorden (físico, digital o de agenda) me está quitando más energía?","desafio":"Durante 7 días, planifica cada noche el día siguiente y revisa al acabar cuánto cumpliste.","situacion":"Tienes muchas tareas a la vez y no sabes por cuál empezar.","obstaculos":["Sobrecarga de tareas.","Procrastinación.","Rigidez cuando algo cambia."],"creencias":["«Soy desordenado por naturaleza».","«Ordenar es perder el tiempo»."],"habilidades":["Priorización.","Planificación."],"complementa":["perseverancia","responsabilidad","excelencia"],"errores":["Obsesionarse con el orden y no tolerar imprevistos.","Ordenar para evitar lo importante."],"indicadores":["Has planificado tus días.","Has terminado tareas antes de empezar otras.","Tu entorno está más ordenado."],"refs":[["Intenciones de implementación (Gollwitzer, 1999)","c"],["Schwartz, seguridad y orden","c"],["Confucio, armonía y orden","f"]]},"tradicion":{"cat":"conciencia","obj":"Respetar y mantener vivas las costumbres e ideas de tu cultura, familia o religión que consideras valiosas.","porque":"Las tradiciones dan raíces, identidad y continuidad entre generaciones.","cambia":"Te sientes parte de una historia más larga y transmites lo que valoras a quienes vienen detrás.","practicas":["Pregunta a un mayor por una costumbre familiar y su sentido.","Participa con atención en un ritual o celebración.","Cocina una receta familiar.","Cuenta a alguien más joven una historia de tus raíces.","Reflexiona sobre una tradición que quieras mantener y otra que quieras revisar.","Por la noche, anota qué te conectó hoy con tus raíces."],"reflexion":"¿Qué tradiciones mantengo por convicción y cuáles por costumbre u obligación?","desafio":"Esta semana recupera una tradición familiar o cultural que se esté perdiendo.","situacion":"Tu familia quiere celebrar una fiesta tradicional y a ti te da pereza.","obstaculos":["Ritmo de vida acelerado.","Distancia con la familia.","Rechazo a lo impuesto."],"creencias":["«Lo tradicional es anticuado».","«Si cambio una tradición, traiciono a los míos»."],"habilidades":["Transmisión de historias.","Pensamiento crítico respetuoso."],"complementa":["familia","respeto","espiritualidad"],"errores":["Mantener tradiciones que dañan a alguien.","Imponer las propias tradiciones a otros."],"indicadores":["Has participado en un ritual con sentido.","Has transmitido una historia o costumbre.","Has revisado una tradición con criterio."],"refs":[["Schwartz, tradición","c"],["Confucio, li (ritos)","f"],["Haidt, fundamentos morales","c"]]},"cumplimiento-de-normas":{"cat":"social","obj":"Respetar las leyes, reglas y obligaciones que regulan la convivencia.","porque":"Las normas compartidas permiten la confianza entre desconocidos y protegen a los más vulnerables.","cambia":"Eres alguien fiable en cualquier organización y contribuyes a una convivencia más justa.","practicas":["Cumple una norma que sueles saltarte (velocidad, ruido, colas).","Paga o declara algo correctamente aunque nadie lo compruebe.","Lee las normas de un sitio antes de usarlo.","Si una norma te parece injusta, cuestiónala por la vía adecuada.","Cumple un plazo administrativo pendiente.","Por la noche, anota una norma que cumpliste aunque te costara."],"reflexion":"¿Qué norma me salto con facilidad y qué pasaría si todo el mundo hiciera lo mismo?","desafio":"Una semana sin pequeñas infracciones (aparcar mal, saltarse colas, conducir con el móvil).","situacion":"Llegas tarde y podrías aparcar en un sitio prohibido «solo cinco minutos».","obstaculos":["Prisa.","Sensación de impunidad.","Normas que parecen absurdas."],"creencias":["«Las normas están para saltárselas».","«Si no me pillan, no pasa nada»."],"habilidades":["Autocontrol.","Cuestionar normas por vías legítimas."],"complementa":["responsabilidad","consideracion","justicia"],"errores":["Obediencia ciega a normas injustas.","Juzgar con dureza a quien se salta una norma menor."],"indicadores":["Has cumplido normas que solías saltarte.","Has cumplido plazos.","Has cuestionado una norma por la vía adecuada."],"refs":[["Schwartz, conformidad con las normas","c"],["Sócrates, Critón (respeto a las leyes)","f"],["Kant, deber","f"]]},"consideracion":{"cat":"relacional","obj":"Evitar molestar o dañar a otros con tu conducta, teniendo en cuenta cómo les afecta.","porque":"La consideración hace la convivencia diaria más fácil y amable, en casa, en el trabajo y en la calle.","cambia":"Los demás se sienten tenidos en cuenta y los pequeños conflictos se reducen.","practicas":["Avisa si vas a llegar tarde.","Baja el volumen (móvil, música, voz) en espacios compartidos.","Pregunta antes de tomar una decisión que afecta a otros.","Deja un espacio común mejor de como lo encontraste.","Ten en cuenta el estado de ánimo del otro antes de pedirle algo.","Por la noche, anota un gesto de consideración que tuviste."],"reflexion":"¿A quién afecta mi conducta diaria sin que yo me dé cuenta?","desafio":"Durante 7 días, antes de cada decisión compartida, pregunta «¿cómo te afecta esto?».","situacion":"Compartes casa u oficina y tienes una llamada larga.","obstaculos":["Ir con prisa.","Centrarse solo en uno mismo.","No conocer las necesidades de los demás."],"creencias":["«Si no me dicen nada, es que no les molesta».","«Cada uno que se preocupe de lo suyo»."],"habilidades":["Empatía.","Observación."],"complementa":["respeto","cercania-afectiva","cumplimiento-de-normas"],"errores":["Anularse por no molestar.","Ser considerado solo con quien interesa."],"indicadores":["Has avisado de retrasos.","Has preguntado antes de decidir por otros.","Has cuidado espacios comunes."],"refs":[["Schwartz, conformidad interpersonal","c"],["Confucio, regla de oro","f"],["Kant, tratar a los demás como fines","f"]]},"familia":{"cat":"relacional","obj":"Dar prioridad a los vínculos familiares y al bienestar de tu familia, tal como tú la defines.","porque":"La familia es, para muchas personas, la principal fuente de apoyo, identidad y sentido.","cambia":"Tus relaciones familiares ganan calidad y presencia, más allá de las obligaciones.","practicas":["Comparte una comida o un rato sin pantallas con tu familia.","Llama a un familiar con el que hablas poco.","Pregunta a alguien de tu familia cómo está y escucha.","Ayuda en una tarea de casa sin que te lo pidan.","Expresa a un familiar algo que agradeces de él o ella.","Por la noche, anota un momento familiar valioso del día."],"reflexion":"¿Cómo quiero que me recuerde mi familia y qué hago hoy para que sea así?","desafio":"Esta semana organiza un momento especial con tu familia (comida, paseo, juego).","situacion":"El trabajo te pide quedarte hasta tarde el día del cumpleaños de un familiar.","obstaculos":["Conflictos pasados.","Falta de tiempo.","Distancia física."],"creencias":["«La familia siempre estará ahí, no hace falta cuidarla».","«Mi familia es como es, no puedo hacer nada»."],"habilidades":["Comunicación afectiva.","Gestión de conflictos familiares."],"complementa":["cercania-afectiva","lealtad","tradicion"],"errores":["Sacrificarlo todo por la familia hasta anularse.","Tolerar relaciones familiares dañinas por obligación."],"indicadores":["Has pasado tiempo de calidad en familia.","Has contactado con familiares.","Has ayudado en casa."],"refs":[["Confucio, piedad filial","f"],["Estudio de Harvard sobre el desarrollo adulto","c"],["Teoría del apego (Bowlby)","c"]]},"disfrute":{"cat":"emocional","obj":"Valorar el placer, la diversión y el juego como parte legítima de una buena vida.","porque":"Disfrutar recarga energía y da color a la vida. Saborear los buenos momentos aumenta las emociones positivas.","cambia":"Vives con más ligereza, te recuperas mejor del estrés y aprecias lo que tienes.","practicas":["Haz algo solo porque te gusta, sin culpa.","Saborea con atención un momento agradable (comida, música, sol).","Ríete con alguien.","Planifica algo que te ilusione.","Juega a algo, aunque sea cinco minutos.","Por la noche, anota el mejor momento del día."],"reflexion":"¿Cuándo fue la última vez que disfruté sin culpa y sin mirar el reloj?","desafio":"Durante 7 días, reserva cada día 20 minutos solo para disfrutar.","situacion":"Tienes una tarde libre y sientes que deberías aprovecharla para trabajar.","obstaculos":["Culpa por descansar.","Productividad constante.","Placeres automáticos que no se disfrutan."],"creencias":["«Primero el deber, luego (nunca) el placer».","«Disfrutar es de irresponsables»."],"habilidades":["Saborear (savoring).","Atención plena."],"complementa":["moderacion","gratitud","apreciacion-de-la-belleza"],"errores":["Confundir disfrute con exceso.","Buscar placer para evitar emociones difíciles."],"indicadores":["Has dedicado tiempo al disfrute.","Has saboreado momentos.","Has disfrutado sin culpa."],"refs":[["Epicuro, Carta a Meneceo","f"],["Saborear (Bryant y Veroff, 2007)","c"],["Schwartz, hedonismo","c"]]},"aventura":{"cat":"superacion","obj":"Buscar novedad, emoción y retos que te saquen de la rutina y te hagan crecer.","porque":"La novedad estimula el aprendizaje y la vitalidad. Salir de la zona de confort amplía lo que crees posible.","cambia":"Te sientes más vivo, te adaptas mejor a los cambios y descubres capacidades nuevas.","practicas":["Prueba algo que nunca hayas hecho (comida, ruta, actividad).","Haz un camino distinto al de siempre.","Habla con alguien a quien no conoces.","Apúntate a un reto con fecha.","Di que sí a una propuesta que normalmente rechazarías.","Por la noche, anota qué hiciste hoy por primera vez."],"reflexion":"¿Qué aventura llevo años posponiendo y qué primer paso podría dar este mes?","desafio":"Una «primera vez» cada día durante 7 días.","situacion":"Te proponen un viaje o actividad que te da algo de vértigo.","obstaculos":["Miedo a lo desconocido.","Rutina cómoda.","Responsabilidades."],"creencias":["«La aventura es para gente joven o sin cargas».","«Si salgo de mi zona de confort, lo pasaré mal»."],"habilidades":["Tolerancia a la incertidumbre.","Planificar riesgos."],"complementa":["valentia","creatividad","prudencia"],"errores":["Buscar emociones fuertes sin medir riesgos.","Huir de los problemas con novedades constantes."],"indicadores":["Has probado cosas nuevas.","Has salido de tu rutina.","Has aceptado un reto."],"refs":[["Schwartz, estimulación","c"],["VIA, vitalidad y entusiasmo","c"],["Lakhiani, El código de las mentes extraordinarias","o"]]},"apreciacion-de-la-belleza":{"cat":"emocional","obj":"Detenerte a percibir y valorar la belleza y la excelencia en la naturaleza, el arte y las personas.","porque":"La capacidad de asombro amplía la mirada, reduce el estrés y aumenta la sensación de conexión.","cambia":"Tu día está lleno de pequeños momentos de asombro que antes pasaban desapercibidos.","practicas":["Detente un minuto a observar algo bello (cielo, árbol, luz).","Escucha una pieza de música con atención plena.","Visita un lugar bonito o una exposición.","Admira en voz alta una habilidad de alguien.","Fotografía o dibuja algo que te parezca bello.","Por la noche, anota algo bello que viste hoy."],"reflexion":"¿Qué belleza tengo cerca cada día y no estoy mirando?","desafio":"Durante 7 días, un «paseo de asombro» de 15 minutos fijándote en lo que te sorprenda.","situacion":"Vas con prisa por un parque o una calle bonita.","obstaculos":["Prisa.","Pantallas.","Costumbre de no mirar."],"creencias":["«Eso es perder el tiempo».","«La belleza es solo para artistas o entendidos»."],"habilidades":["Atención plena.","Contemplación."],"complementa":["gratitud","disfrute","espiritualidad"],"errores":["Elitismo estético.","Contemplar para evitar actuar."],"indicadores":["Has dedicado tiempo a contemplar.","Has expresado admiración.","Has visitado lugares o expresiones artísticas."],"refs":[["VIA, apreciación de la belleza","c"],["Paseos de asombro (Sturm et al., 2022)","c"],["Platón, la belleza como camino al bien","f"]]},"espiritualidad":{"cat":"conciencia","obj":"Buscar sentido, propósito y conexión con algo que trasciende a ti mismo, sea religioso o no.","porque":"Tener un marco de sentido ayuda a afrontar la adversidad y orienta las decisiones importantes.","cambia":"Vives con más presencia, das sentido a lo que te ocurre y te sientes conectado con algo mayor.","practicas":["Dedica 10 minutos a meditar, orar o estar en silencio.","Practica la atención plena en una actividad cotidiana.","Lee un texto que te inspire y reflexiona sobre él.","Pregúntate para qué haces lo que haces hoy.","Conecta con la naturaleza de forma consciente.","Por la noche, anota un momento de presencia o de sentido."],"reflexion":"¿Qué da sentido a mi vida cuando las cosas van mal?","desafio":"Siete días seguidos de práctica de silencio o meditación de al menos 10 minutos.","situacion":"Una pérdida o un fracaso que te hace cuestionarte todo.","obstaculos":["Ruido y prisa.","Rechazo a lo religioso.","Buscar respuestas rápidas."],"creencias":["«La espiritualidad es solo religión».","«No tengo tiempo para eso»."],"habilidades":["Meditación.","Reflexión sobre el sentido."],"complementa":["humildad","gratitud","apreciacion-de-la-belleza"],"errores":["Usar la espiritualidad para evitar problemas reales (bypass espiritual).","Imponer las propias creencias."],"indicadores":["Has practicado silencio o meditación.","Has reflexionado sobre el sentido.","Has vivido momentos de presencia."],"refs":[["Frankl, El hombre en busca de sentido","f"],["Tolle, El poder del ahora","e"],["Mindfulness y bienestar (Khoury et al., 2015)","c"]]}};
var VD_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var VD_ESCALA = [
  {a:1, b:2, t:"No lo reconoces o prácticamente no lo practicas."},
  {a:3, b:4, t:"Lo comprendes, pero lo aplicas de vez en cuando."},
  {a:5, b:6, t:"Lo practicas en determinadas circunstancias."},
  {a:7, b:8, t:"Lo incorporas habitualmente en tu comportamiento."},
  {a:9, b:10, t:"Lo demuestras de forma constante, incluso en situaciones difíciles."}
];
var VD_FASES = [
  {d0:1, d1:7, t:"Evaluación inicial", d:"Haz la evaluación, elige tus 3 valores prioritarios y puntúa tu nivel de partida."},
  {d0:8, d1:35, t:"Valor 1", d:"Cuatro semanas centradas en tu primer valor: prácticas diarias, un reto por semana y una reflexión el domingo.", v:0},
  {d0:36, d1:63, t:"Valor 2", d:"Cuatro semanas con tu segundo valor. Mantienes una práctica al día del primero.", v:1},
  {d0:64, d1:90, t:"Valor 3", d:"Cuatro semanas con tu tercer valor, sin soltar los anteriores. El día 90 haces la evaluación final.", v:2}
];
var VD_HITOS = [{k:"0", d:1, t:"Inicial"}, {k:"30", d:30, t:"Día 30"}, {k:"60", d:60, t:"Día 60"}, {k:"90", d:90, t:"Final"}];
var VD_B = [
  "¿En qué situaciones lo practico?",
  "¿En qué situaciones dejo de practicarlo?",
  "¿Qué pensamientos o emociones me impiden aplicarlo?",
  "¿Qué experiencias han condicionado mi relación con este valor?"
];
var VD_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#F2C7B8"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#E9A895"},
  {id:"actividad", label:"Registro", icon:"compass", color:"#DB7891"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#C95F7B"},
  {id:"fichas", label:"Mis valores", icon:"book", color:"#B34F6B"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#86304A"}
];

/* ---- Datos ---- */
function vdMem(){
  var m = state.valoresDiario = state.valoresDiario || {};
  if(!Array.isArray(m.logs)) m.logs = [];
  if(!m.fichas || typeof m.fichas!=="object") m.fichas = {};
  if(!m.niveles || typeof m.niveles!=="object") m.niveles = {};
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, vals:[], semanas:{}, evals:{}};
  m.prog.vals = m.prog.vals || []; m.prog.semanas = m.prog.semanas || {}; m.prog.evals = m.prog.evals || {};
  return m;
}
function vdPersist(){
  var m = vdMem(); m.updatedAt = nowISO();
  state.valoresDiarioLocalAt = Date.now();
  if(state.db) uDoc("config/valoresDiario").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("valoresDiario write failed", x); });
}
var vdPersistSoon = (function(){ var d = debounce(vdPersist, 450); return function(){ state.valoresDiarioLocalAt = Date.now(); d(); }; })();
function vdName(id){ return VAL_IDX[id] ? VAL_IDX[id].name : id; }
function vdCat(id){ return VD_CAT[(VD_FICHAS[id]||{}).cat] || VD_CATS[0]; }
function vdBand(v){ return VD_ESCALA.find(function(e){ return v>=e.a && v<=e.b; }); }
function vdCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function vdDay(){ var s = vdMem().prog.start; if(!s) return 0; return Math.max(1, Math.min(90, fzDaysAgo(s)+1)); }
/* David (2026-11-22): sin programa de 90 días. Los datos de quien lo empezó se conservan, pero ya no se usan. */
function vdProgActive(){ return false; }
function vdFase(){ var d = vdDay(); if(!d) return null; for(var i=VD_FASES.length-1; i>=0; i--) if(d>=VD_FASES[i].d0) return VD_FASES[i]; return VD_FASES[0]; }
function vdWeek(){ var d = vdDay(); return d ? Math.min(13, Math.floor((d-1)/7)+1) : 0; }
function vdFocoVal(){
  var p = vdMem().prog, f = vdFase();
  if(vdProgActive() && f && f.v!==undefined) return p.vals[f.v] || p.vals[0];
  if(vdProgActive()) return p.vals[0];
  return null;
}
function vdHoyVal(){
  var m = vdMem();
  if(state.vdHoyPick && VD_FICHAS[state.vdHoyPick]) return state.vdHoyPick;
  return vdFocoVal() || (m.hoyVal && VD_FICHAS[m.hoyVal] ? m.hoyVal : null);
}
function vdSuggest(){
  /* Sugerencia de prioritarios: el plan anterior, después los del foco con más distancia entre importancia y vivencia */
  var e = valE(), out = [];
  (e.planValues||[]).forEach(function(id){ if(VD_FICHAS[id] && out.indexOf(id)<0) out.push(id); });
  var f = valFocus().filter(valEvalDone).slice().sort(function(a, b){ return (valBOf(b)||0) - (valBOf(a)||0); });
  f.forEach(function(id){ if(VD_FICHAS[id] && out.indexOf(id)<0) out.push(id); });
  return out.slice(0, 3);
}
function vdLogsOf(id){ return vdMem().logs.filter(function(l){ return l.val===id; }); }
function vdTodayLog(id){ var h = fzToday(); return vdMem().logs.find(function(l){ return l.date===h && l.val===id; }); }
function vdStreak(){
  var days = {}; vdMem().logs.forEach(function(l){ days[l.date] = 1; });
  var n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function vdAvg(arr){ return arr.length ? arr.reduce(function(t, x){ return t+x; }, 0)/arr.length : null; }
function vdStats(id){
  var L = vdLogsOf(id).slice().sort(function(a, b){ return a.date<b.date ? -1 : 1; });
  var sc = L.filter(function(l){ return l.score; }).map(function(l){ return l.score; });
  var hoy = fzToday(), last7 = L.filter(function(l){ return l.score && fzDaysAgo(l.date, hoy)<7; }).map(function(l){ return l.score; });
  var prac = 0, done = 0; L.forEach(function(l){ prac += (l.prac||[]).length; done += (l.done||[]).length; });
  var cnt = {}; L.forEach(function(l){ (l.done||[]).forEach(function(i){ cnt[i] = (cnt[i]||0)+1; }); });
  var top = Object.keys(cnt).sort(function(a, b){ return cnt[b]-cnt[a]; }).slice(0, 3).map(function(i){ return {i:+i, n:cnt[i]}; });
  var niv = (vdMem().niveles[id]||[]);
  return {logs:L, n:L.length, first:vdAvg(sc.slice(0, 7)), last:vdAvg(sc.slice(-7)), last7:vdAvg(last7), pct: prac ? Math.round(done*100/prac) : null, top:top, scores:sc, nivel: niv.length ? niv[niv.length-1] : null};
}
function vdValsConDatos(){
  var ids = []; vdMem().logs.forEach(function(l){ if(ids.indexOf(l.val)<0) ids.push(l.val); });
  Object.keys(vdMem().niveles).forEach(function(id){ if(ids.indexOf(id)<0 && vdMem().niveles[id].length) ids.push(id); });
  return ids;
}
function vdDiasCount(){ var d = {}; vdMem().logs.forEach(function(l){ d[l.date] = 1; }); return Object.keys(d).length; }

/* ---- Cabecera ---- */
function vdView(){
  var v = diarioModuleView();
  if(v!=="comunidad" && VD_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function vdTabLabel(id){ var t = VD_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function vdHeadHTML(view){
  var inAn = VD_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(vdTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = VD_TABS.filter(function(t){ return VD_ANALISIS.indexOf(t.id)<0 && VD_OCULTAS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+VD_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(vdTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Valores</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Valores">'+main+dd+'</div>'+
  '</div>';
}
function vdKpisHTML(){
  var m = vdMem(), hoy = fzToday(), last = m.logs.filter(function(l){ return l.score && fzDaysAgo(l.date, hoy)<7; }).map(function(l){ return l.score; });
  var a = vdAvg(last);
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+vdStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+vdDiasCount()+'</b><span>días practicados</span></div>'+
    '<div><b>'+vdValsConDatos().length+'</b><span>valores practicados</span></div>'+
    '<div><b>'+(a ? fzNum(a) : '—')+'</b><span>nivel demostrado (7 días)</span></div>'+
  '</div>';
}

/* ---- Inicio ---- */
/* Inicio con las mismas tarjetas limpias que Creencias y Perdón (David, 2026-11-22). */
function vdInicioCardsHTML(){
  var IMG = "dev/Assets/Valores.jpg", ph = valPhase(), act = vdProgActive(), d = act ? vdDay() : 0;
  var hv = vdHoyVal(), hoyOk = !!(hv && vdTodayLog(hv)), st = vdStreak(), dias = vdDiasCount(), conDatos = vdValsConDatos().length;
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Vive tus valores", img:IMG, pos:"30% 50%", bg:"#F2C7B8",
      meta:"Cómo funciona", pct:null, k:"Paso 1", t:"Entiende el sistema", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"Meditación", img:IMG, pos:"60% 40%", bg:"#E9A895",
      meta:"4 meditaciones guiadas", pct:null, k:"Paso 2", t:VALORES_MEDITACIONES[0].title, s:VALORES_MEDITACIONES.reduce(function(a,g){ return a+g.minutes; },0)+" min en total", foot:"Hazlas en orden: descubrir, comprender, integrar y contribuir"},
    {id:"actividad", title:"Registro", cover:"Lo que importa", img:IMG, pos:"50% 64%", bg:"#DB7891",
      meta:ph>=4 ? "Registro completo" : ("Parte "+ph+" de 4"), pct:Math.round((ph-1)*100/3), k:"Paso 3", t:ph>=4 ? "Revisa tu registro" : "Haz tu registro de valores", s:"Unos 40 min la primera vez", foot:"Qué te importa y cuánto lo vives"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG, pos:"40% 70%", bg:"#C95F7B",
      meta:st ? ("Racha de "+st+(st===1?" día":" días")) : "Sin racha todavía", pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya practicaste" : (hv ? ("Practica "+vdName(hv)) : "Practica un valor hoy"), s:"2 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "1 a 3 acciones y una nota del 1 al 10"},
    {id:"fichas", title:"Mis valores", cover:"40 valores", img:IMG, pos:"70% 45%", bg:"#B34F6B",
      meta:"Definiciones", pct:null, k:"Explora", t:"Qué significa cada valor", s:"10 ámbitos", foot:"Está en Biblioteca"},
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:IMG, pos:"50% 85%", bg:"#86304A",
      meta:dias ? (dias+(dias===1?" día practicado":" días practicados")) : "Se llena con tus prácticas", pct:conDatos ? Math.min(100, Math.round(conDatos*100/3)) : 0, k:"Mira", t:"Cómo vas avanzando", s:conDatos+(conDatos===1?" valor con datos":" valores con datos"), foot:"Los datos salen de tus Tareas diarias"}
  ]);
}
function vdInicioHTML(){
  var cards = vdInicioCardsHTML();
  var hv = vdHoyVal(), done = hv && vdTodayLog(hv);
  var next = valPhase()<4 ? {t:'Empieza por el registro', d:'Descubre qué valores son más importantes para ti y cuánto los vives de verdad.', go:'actividad', b:'Ir al registro'}
    : !done ? {t:'Tu práctica de hoy: '+vdName(hv), d:'Elige 1 a 3 acciones concretas, márcalas al hacerlas y puntúa del 1 al 10 cuánto demostraste el valor con tus actos.', go:'hoy', b:'Practicar hoy'}
    : {t:'Práctica de hoy completada', d:'Mira cómo evoluciona lo que demuestras con tus actos, valor a valor.', go:'resultados', b:'Ver mis resultados'};
  return diarioInicioCarouselHTML(cards, "valores")+
    '<div class="val-page fz-page vd-page"><section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>'+
    '<section class="card">'+vdKpisHTML()+'</section></div>';
}

/* ---- Descripción ---- */
function vdDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  var difs = [["Valor","Lo que consideras importante y quieres que guíe tu vida. Lo eliges tú. Ejemplo: la honestidad."],
    ["Virtud","Un valor convertido en carácter: lo practicas tanto que te sale de forma natural (la tradición aristotélica)."],
    ["Principio","Una regla de conducta que se deriva de un valor. Ejemplo: «no prometo lo que no puedo cumplir»."],
    ["Fortaleza","Una capacidad psicológica que se te da bien y te llena (por ejemplo, la curiosidad). Se mide en Capacidades."],
    ["Hábito","Una conducta automática. Los hábitos son la forma de demostrar un valor cada día."],
    ["Objetivo","Algo que se consigue y se tacha. Un valor nunca se termina: es una dirección, no un destino."]];
  var refs = [
    ["Filosofía clásica y moderna","f","Aristóteles (virtud, prudencia, justicia, templanza y valentía), Sócrates (examen de la propia vida), Platón (justicia y armonía), Marco Aurelio, Séneca y Epicteto (dominio de uno mismo y responsabilidad), Confucio (humanidad, rectitud, respeto), Kant (dignidad y deber) y Nietzsche (autenticidad y superación)."],
    ["Psicología e investigación","c","Teoría de los valores básicos de Schwartz (1992, 2012), fortalezas del carácter VIA de Peterson y Seligman (2004), autodeterminación de Deci y Ryan, terapia de aceptación y compromiso (Hayes), intenciones de implementación (Gollwitzer, 1999), formación de hábitos (Lally, 2010), gratitud (Emmons y McCullough, 2003) y autocompasión (Neff)."],
    ["Psicología humanista","c","Maslow (autorrealización), Rogers (autenticidad y aceptación), Frankl (sentido y responsabilidad) y Goleman (inteligencia emocional). Son marcos muy influyentes; algunas de sus ideas tienen más respaldo empírico que otras."],
    ["Espiritualidad","e","Dalai Lama (compasión y bondad), Thich Nhat Hanh (atención plena), Eckhart Tolle (presencia) y Neale Donald Walsch (amor y conciencia). Son enseñanzas, no resultados científicos."],
    ["Divulgación y crecimiento personal","o","Brené Brown (vulnerabilidad y valentía), Tony Robbins (estándares y acción), Vishen Lakhiani (crecimiento consciente) y Wayne Dyer (intención y responsabilidad). Son propuestas útiles para reflexionar, basadas en experiencia y opinión."]
  ];
  var por = {}; Object.keys(VD_FICHAS).forEach(function(id){ var c = VD_FICHAS[id].cat; (por[c] = por[c] || []).push(vdName(id)); });
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Demuestra con tus actos la persona que quieres ser</h2>'+
      '<p>Decir que valoras la honestidad, la familia o la disciplina es fácil. Lo difícil es que se note en lo que haces cada día. Este sistema convierte 40 valores humanos en acciones concretas, te ayuda a practicarlos uno a uno y mide tu progreso por lo que haces, no por lo que crees de ti.</p>'+
      '<div class="val-hero-stats"><div><b>40</b><span>valores</span></div><div><b>240</b><span>prácticas diarias</span></div><div><b>4</b><span>meditaciones</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(valPhase()<4 ? 'actividad' : 'hoy')+'">'+iconSVG('play',14)+'<span>'+(valE().startedAt ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Puntúa la importancia de los 40 valores, elige tu foco y evalúa cómo vives cada uno con ejemplos reales del último mes. La primera vez lleva unos 40 minutos.", "actividad")+
        step(2, "Tareas diarias", "Cada día, en dos minutos: elige 1 a 3 prácticas del valor del momento, márcalas al hacerlas, anota la evidencia y puntúa del 1 al 10.", "hoy")+
        step(3, "Mis valores", "La definición de cada uno de los 40 valores, en Biblioteca.", "fichas")+
        step(4, "Mi mapa", "Una gráfica con lo que has hecho en el Registro: lo que valoras y lo que vives, valor a valor.", "mapa")+
        step(5, "Resultados", "Cómo evoluciona lo que demuestras con tus actos y qué prácticas te funcionan.", "resultados")+
      '</ol></section>'+
      '<section class="card"><h3>Cómo se mide</h3><p class="sub">No medimos cuánto crees que tienes un valor, sino cuánto lo demuestras. Por eso, para puntuar 7 o más hay que escribir una evidencia concreta.</p>'+
        '<ul class="vd-escala">'+VD_ESCALA.map(function(e){ return '<li><span class="vd-esc-n" style="background:'+vdCol(e.b)+'">'+e.a+'–'+e.b+'</span><span>'+esc(e.t)+'</span></li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Los 10 ámbitos</h3><ul class="vd-cats">'+VD_CATS.map(function(c){ return '<li><b>'+c.n+'. '+esc(c.l)+'</b><span class="sub">'+esc((por[c.id]||[]).join(' · '))+'</span></li>'; }).join('')+'</ul></section>'+
      '<section class="card"><h3>Valores, virtudes, principios…</h3><dl class="val-dims">'+difs.map(function(d){ return '<div><dt>'+esc(d[0])+'</dt><dd>'+esc(d[1])+'</dd></div>'; }).join('')+'</dl></section>'+
      '<section class="card"><h3>De dónde sale</h3><p class="sub">Cada ficha indica el tipo de fuente para que distingas lo que está investigado de lo que es filosofía, enseñanza espiritual u opinión.</p>'+
        refs.map(function(r){ return '<div class="vd-ref-b"><span class="vd-ref '+VD_REF_T[r[1]][1]+'">'+esc(VD_REF_T[r[1]][0])+'</span><b>'+esc(r[0])+'</b><p class="sub">'+esc(r[2])+'</p></div>'; }).join('')+'</section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>No hay valores mejores ni peores ni una única jerarquía moral verdadera. Tú decides qué te importa.</li>'+
        '<li>Es una herramienta para conocerte y crecer, no un diagnóstico ni un test validado.</li>'+
        '<li>Tus respuestas son privadas y solo las ves tú.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escala 1–10 ---- */
function vdScaleHTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+vdCol(n)+';border-color:'+vdCol(n)+';':'')+'" data-vd="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  var band = cur ? vdBand(cur) : null;
  return '<div class="vd-s10">'+b+'</div><div class="abm-s10l"><span>1 · No lo practico</span><span>5 · A veces</span><span>10 · Siempre</span></div>'+
    (band ? '<p class="em-msg vd-band">'+esc(band.t)+'</p>' : '');
}

/* ---- Hoy ---- */
function vdCk(){ return state.vdCk = state.vdCk || {val:null, prac:[], done:[], ev:"", score:null, refl:"", editing:false}; }
function vdPickerHTML(sel, act){
  return VD_CATS.map(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id && !valExcluded(id); });
    if(!ids.length) return '';
    return '<div class="fz-dom">'+esc(c.l)+'</div><div class="fz-chips">'+ids.map(function(id){
      var on = sel.indexOf(id)>=0;
      return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-vd="'+act+':'+id+'" aria-pressed="'+on+'">'+esc(vdName(id))+'</button>';
    }).join('')+'</div>';
  }).join('');
}
function vdHoyHTML(){
  var id = vdHoyVal(), m = vdMem();
  if(!id || state.vdHoyChange){
    var sug = vdSuggest();
    return '<section class="card"><span class="fz-stepk">Elige el valor</span><h3>¿Qué valor quieres practicar hoy?</h3>'+
      '<p class="sub">'+'Elige el valor que quieres trabajar hoy. Puedes cambiarlo cuando quieras.'+'</p>'+
      (sug.length ? '<div class="fz-dom">Sugeridos por tu evaluación</div><div class="fz-chips">'+sug.map(function(x){ return '<button type="button" class="val-fchip fz-chip" data-vd="hoyval:'+x+'">'+esc(vdName(x))+'</button>'; }).join('')+'</div>' : '')+
      vdPickerHTML(id ? [id] : [], "hoyval")+
      (state.vdHoyChange && id ? '<button type="button" class="fz-link" data-vd="hoycancel:0">Cancelar</button>' : '')+
    '</section>';
  }
  var F = VD_FICHAS[id], log = vdTodayLog(id), ck = vdCk();
  if(ck.val!==id){ state.vdCk = ck = {val:id, prac:[], done:[], ev:"", score:null, refl:"", editing:false}; }
  var head = '<section class="card vd-hoy-head"><div class="row between" style="gap:12px;align-items:flex-start;flex-wrap:wrap;"><div>'+
      '<span class="fz-stepk">'+esc(vdCat(id).l)+''+'</span><h3>'+esc(vdName(id))+'</h3><p class="sub">'+esc(F.obj)+'</p></div>'+
      '<div class="row" style="gap:8px;"><button type="button" class="btn" data-vd="ficha:'+id+'">'+iconSVG('book',14)+'<span>Ver ficha</span></button><button type="button" class="btn ghost" data-vd="hoychange:0">Cambiar valor</button></div></div></section>';
  if(log && !ck.editing){
    var band = log.score ? vdBand(log.score) : null;
    return head + '<section class="card val-empty fz-done">'+iconSVG('check',30)+'<h3>Práctica de hoy completada</h3>'+
      '<p class="sub">Hiciste '+(log.done||[]).length+' de '+(log.prac||[]).length+' prácticas y te diste un <b>'+(log.score||'—')+'</b>'+(band ? ': '+esc(band.t.toLowerCase()) : '')+'</p>'+
      (log.ev ? '<p class="em-msg"><b>Tu evidencia:</b> '+esc(log.ev)+'</p>' : '')+
      '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="resultados">Ver mis resultados</button><button type="button" class="btn" data-vd="edit:0">Editar</button></div></section>'+
      vdRetoHTML(id);
  }
  var h = head;
  h += '<section class="card"><span class="fz-stepk">Paso 1 de 3 · Por la mañana</span><h3>Elige de 1 a 3 prácticas para hoy</h3><p class="sub">Acciones concretas que puedes hacer hoy. Cuantas menos, más fácil cumplirlas.</p><div class="vd-pracs">'+
    F.practicas.map(function(p, i){ var on = ck.prac.indexOf(i)>=0; return '<button type="button" class="vd-prac'+(on?' is-on':'')+'" data-vd="prac:'+i+'" aria-pressed="'+on+'"'+(!on && ck.prac.length>=3 ? ' disabled' : '')+'><span class="vd-prac-n">'+(i+1)+'</span><span>'+esc(p)+'</span></button>'; }).join('')+'</div>'+
    '<div class="med-more vd-hoy-txt"><p class="fz-q">Escríbelo con tus palabras (opcional)</p><textarea class="fz-input vd-ta" id="vd-hoy-txt" maxlength="1500" rows="3" placeholder="Qué vas a hacer hoy para vivir '+esc(vdName(id).toLowerCase())+', o cualquier cosa que quieras anotar">'+esc(state.vdHoyTxt||"")+'</textarea>'+
    '<div class="med-diary"><button type="button" class="btn primary med-diary-btn" data-diary-send data-diary-title="'+esc('Valores · '+vdName(id))+'">'+iconSVG('send',14)+'<span>Enviar a mi diario</span></button><span class="med-diary-st" role="status"></span></div></div></section>';
  if(ck.prac.length){
    h += '<section class="card"><span class="fz-stepk">Paso 2 de 3 · A lo largo del día</span><h3>Marca las que hiciste</h3><div class="vd-checks">'+
      ck.prac.map(function(i){ var on = ck.done.indexOf(i)>=0; return '<button type="button" class="vd-check'+(on?' is-on':'')+'" data-vd="done:'+i+'" aria-pressed="'+on+'"><span class="vd-box">'+(on?iconSVG('check',14):'')+'</span><span>'+esc(F.practicas[i])+'</span></button>'; }).join('')+'</div>'+
      '<p class="fz-q">Evidencia: ¿qué hiciste exactamente?</p><textarea class="fz-input vd-ta" id="vd-ev" maxlength="400" rows="2" placeholder="Ej.: le dije a mi jefe que no llegaba al plazo, en vez de poner una excusa">'+esc(ck.ev)+'</textarea></section>';
    h += '<section class="card"><span class="fz-stepk">Paso 3 de 3 · Por la noche</span><h3>¿Cuánto demostraste hoy '+esc(vdName(id).toLowerCase())+' con tus actos?</h3>'+
      '<p class="sub">Puntúa lo que hiciste, no lo que te gustaría ser. Para 7 o más, escribe la evidencia.</p>'+vdScaleHTML(ck.score, "score")+
      '<p class="vd-err" id="vd-err" role="alert"></p>'+
      '<p class="fz-q">Reflexión (opcional): '+esc(F.reflexion)+'</p><textarea class="fz-input vd-ta" id="vd-refl" maxlength="600" rows="2">'+esc(ck.refl)+'</textarea></section>';
    var ok = !!ck.score;
    h += '<div class="fz-savebar"><button type="button" class="btn primary" data-vd="save:0"'+(ok?'':' disabled')+'>'+iconSVG('check',15)+'<span>Guardar práctica de hoy</span></button>'+(ok?'':'<span class="sub">Puntúa el día para guardar</span>')+'</div>';
  }
  return h + vdRetoHTML(id);
}
function vdRetoHTML(id){
  var F = VD_FICHAS[id], w = vdWeek(), sem = vdProgActive() && vdFocoVal()===id ? (vdMem().prog.semanas[w] || {}) : null;
  return '<section class="card"><h3>Reto de la semana</h3><p>'+esc(F.desafio)+'</p><p class="sub"><b>Situación para practicar:</b> '+esc(F.situacion)+'</p>'+
    (sem ? '<button type="button" class="vd-check'+(sem.reto?' is-on':'')+'" data-vd="reto:'+w+'" aria-pressed="'+!!sem.reto+'"><span class="vd-box">'+(sem.reto?iconSVG('check',14):'')+'</span><span>Reto de la semana '+w+' cumplido</span></button>' : '')+
  '</section>';
}

/* ---- Mis valores (fichas) ---- */
/* Mis valores (David, 2026-11-22): solo las definiciones, en un acordeón por ámbito. Abrir y buscar
   no repinta la página (así no salta); lo abierto se recuerda en state.vdDefOpen. */
function vdFichasHTML(){
  var open = state.vdDefOpen || {}, rich = typeof valRich==="function" ? valRich : esc;
  var h = '<section class="card vd-defs-head"><h3>Mis valores: qué significa cada uno</h3><p class="sub">Las definiciones de los 40 valores, agrupadas en 10 ámbitos. Toca un valor para leer su definición.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="vd-def-q" placeholder="Buscar un valor…" value="'+esc(state.vdQ||"")+'" aria-label="Buscar un valor"></label>'+
    '<p class="sub vd-def-none" id="vd-def-none" hidden>No hay ningún valor con ese nombre.</p></section>';
  VD_CATS.forEach(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id; });
    if(!ids.length) return;
    h += '<section class="card vd-def-cat" data-vd-def-cat><div class="fz-dom">'+c.n+'. '+esc(c.l)+'</div><p class="sub" style="margin-top:0;">'+esc(c.d)+'</p><div class="vd-defs">'+ids.map(function(id){
      var F = VD_FICHAS[id], V = VAL_IDX[id] || {};
      var concepto = V.concepto ? V.concepto.charAt(0).toUpperCase()+V.concepto.slice(1) : '';
      return '<details class="vd-def" id="vd-def-'+id+'" data-vd-def="'+id+'" data-vd-def-txt="'+esc(fzNorm(vdName(id)+' '+F.obj))+'"'+(open[id]?' open':'')+'>'+
        '<summary><span class="vd-def-t"><b>'+esc(vdName(id))+'</b><span class="sub">'+esc(F.obj)+'</span></span>'+iconSVG('chevronDown',16)+'</summary>'+
        '<div class="vd-def-b">'+
          (concepto ? '<p><b>Qué significa.</b> '+rich(concepto)+'</p>' : '')+
          (V.operativa ? '<p><b>En la vida cotidiana.</b> '+rich(V.operativa)+'</p>' : '')+
          (F.porque ? '<p><b>Por qué es importante.</b> '+esc(F.porque)+'</p>' : '')+
          (V.ejemplo ? '<p class="em-msg"><b>Ejemplo.</b> '+rich(V.ejemplo)+'</p>' : '')+
          (V.diferencia ? '<p class="sub"><b>No confundir.</b> '+rich(V.diferencia)+'</p>' : '')+
          (F.complementa && F.complementa.length ? '<p class="fz-q">Lo complementan</p><div class="fz-chips">'+F.complementa.map(function(x){ return '<button type="button" class="val-fchip fz-chip" data-vd-def-go="'+x+'">'+esc(vdName(x))+'</button>'; }).join('')+'</div>' : '')+
        '</div></details>';
    }).join('')+'</div></section>';
  });
  return h;
}
function wireVdDefs(root){
  function filtrar(qv){
    var q = fzNorm(qv||""), any = false;
    root.querySelectorAll('[data-vd-def-cat]').forEach(function(sec){
      var vis = 0;
      sec.querySelectorAll('[data-vd-def]').forEach(function(d){ var ok = !q || d.getAttribute('data-vd-def-txt').indexOf(q)>=0; d.hidden = !ok; if(ok) vis++; });
      sec.hidden = !vis; if(vis) any = true;
    });
    var none = root.querySelector('#vd-def-none'); if(none) none.hidden = any;
  }
  var q = root.querySelector('#vd-def-q');
  if(q){ q.addEventListener('input', function(){ state.vdQ = q.value; filtrar(q.value); }); if(q.value) filtrar(q.value); }
  root.querySelectorAll('details[data-vd-def]').forEach(function(d){ d.addEventListener('toggle', function(){
    var o = state.vdDefOpen = Object.assign({}, state.vdDefOpen||{}), id = d.getAttribute('data-vd-def');
    if(d.open) o[id] = true; else delete o[id];
  }); });
  root.querySelectorAll('[data-vd-def-go]').forEach(function(b){ b.addEventListener('click', function(){
    var id = b.getAttribute('data-vd-def-go'), d = root.querySelector('#vd-def-'+id); if(!d) return;
    if(q && q.value){ q.value = ""; state.vdQ = ""; filtrar(""); }
    d.open = true; d.scrollIntoView({behavior: tvReducedMotion() ? 'auto' : 'smooth', block:'center'});
  }); });
}
function vdFichasLegacyHTML(){
  if(state.vdFicha && VD_FICHAS[state.vdFicha]) return vdFichaHTML(state.vdFicha);
  var q = fzNorm(state.vdQ||""), stats = {};
  vdValsConDatos().forEach(function(id){ stats[id] = vdStats(id); });
  var h = '<section class="card"><h3>Los 40 valores</h3><p class="sub">Cada ficha tiene cinco partes: comprensión, autoconocimiento, desarrollo, práctica diaria y evaluación.</p>'+
    '<label class="fz-search">'+iconSVG('search',15)+'<input type="search" id="vd-q" placeholder="Buscar un valor…" value="'+esc(state.vdQ||"")+'" aria-label="Buscar un valor"></label></section>';
  VD_CATS.forEach(function(c){
    var ids = Object.keys(VD_FICHAS).filter(function(id){ return VD_FICHAS[id].cat===c.id && (!q || fzNorm(vdName(id)+" "+VD_FICHAS[id].obj).indexOf(q)>=0); });
    if(!ids.length) return;
    h += '<section class="card"><div class="fz-dom">'+c.n+'. '+esc(c.l)+'</div><p class="sub" style="margin-top:0;">'+esc(c.d)+'</p><div class="fz-cap-grid">'+ids.map(function(id){
      var s = stats[id], lv = s && (s.nivel ? s.nivel.v : s.last ? Math.round(s.last) : null), prio = vdMem().prog.vals.indexOf(id)>=0;
      return '<button type="button" class="fz-cap vd-card" data-vd="ficha:'+id+'"><div class="fz-cap-h"><b>'+esc(vdName(id))+'</b>'+(lv ? '<span class="fz-score" style="color:'+vdCol(lv)+'">'+lv+'</span>' : '')+'</div>'+
        '<p class="sub">'+esc(VD_FICHAS[id].obj)+'</p>'+
        '<div class="fz-tags">'+(prio ? '<span class="fz-tag is-fort">Prioritario</span>' : '')+(s && s.n ? '<span class="fz-tag is-conf">'+s.n+' '+(s.n===1?'día':'días')+'</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function vdFichaHTML(id){
  var F = VD_FICHAS[id], V = VAL_IDX[id], ans = vdMem().fichas[id] || {}, s = vdStats(id), niv = vdMem().niveles[id] || [];
  var open = state.vdFichaSec || "a";
  function sec(k, t, body){ return '<details class="card vd-sec" data-vd-sec="'+k+'"'+(open===k?' open':'')+'><summary><span class="vd-sec-k">'+k.toUpperCase()+'</span><h3>'+esc(t)+'</h3>'+iconSVG('chevronDown',16)+'</summary><div class="vd-sec-b">'+body+'</div></details>'; }
  function li(arr){ return '<ul class="val-list">'+arr.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
  function ta(k, q, ph){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-vd-ans="'+id+':'+k+'" rows="2" maxlength="600" placeholder="'+esc(ph||"Escribe con ejemplos reales…")+'">'+esc(ans[k]||"")+'</textarea>'; }
  var rich = typeof valRich==="function" ? valRich : esc;
  var A = '<p><b>¿Qué significa?</b> '+rich(V.concepto.charAt(0).toUpperCase()+V.concepto.slice(1))+'</p>'+
    '<p><b>En la vida cotidiana:</b> '+rich(V.operativa)+'</p>'+
    '<p><b>¿Por qué es importante?</b> '+esc(F.porque)+'</p>'+
    '<p><b>¿Qué cambia en quien lo desarrolla?</b> '+esc(F.cambia)+'</p>'+
    '<p class="em-msg"><b>Ejemplo:</b> '+rich(V.ejemplo)+'</p>'+
    '<p class="sub"><b>No confundir:</b> '+rich(V.diferencia)+'</p>'+
    '<p class="fz-q">Errores e interpretaciones equivocadas</p>'+li(F.errores)+
    '<p class="fz-q">Valores que lo complementan</p><div class="fz-chips">'+F.complementa.map(function(c){ return '<button type="button" class="val-fchip fz-chip" data-vd="ficha:'+c+'">'+esc(vdName(c))+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">Referencias</p><div class="vd-refs">'+F.refs.map(function(r){ return '<div><span class="vd-ref '+VD_REF_T[r[1]][1]+'">'+esc(VD_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>';
  var B = '<p class="sub">Tus respuestas son privadas y se guardan solas.</p>'+VD_B.map(function(q, i){ return ta('b'+(i+1), q); }).join('');
  var C = '<p class="fz-q">Qué debes aprender</p>'+li(F.habilidades.map(function(x){ return x; }))+
    '<p class="fz-q">Creencias que conviene cuestionar</p>'+li(F.creencias)+
    '<p class="fz-q">Obstáculos habituales</p>'+li(F.obstaculos)+
    '<p class="fz-q">Señales de que falta</p>'+li(V.ausencia)+
    ta('c1', '¿Qué comportamiento concreto voy a modificar?', 'Ej.: dejar de poner excusas cuando llego tarde');
  var D = '<p class="sub"><b>Objetivo:</b> '+esc(F.obj)+'</p><ol class="vd-ol">'+F.practicas.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol>'+
    '<p><b>Ejercicio de reflexión:</b> '+esc(F.reflexion)+'</p><p><b>Desafío conductual:</b> '+esc(F.desafio)+'</p><p><b>Situación real para practicarlo:</b> '+esc(F.situacion)+'</p>'+
    '<button type="button" class="btn primary" data-vd="practicar:'+id+'">'+iconSVG('play',14)+'<span>Practicarlo hoy</span></button>';
  var lv = state.vdNivel && state.vdNivel.id===id ? state.vdNivel : {id:id, v:null, ev:""};
  var E = '<p class="fz-q">Indicadores de progreso</p>'+li(F.indicadores)+
    '<p class="fz-q">Evidencias de que lo practicas</p>'+li(V.presencia)+
    '<p class="fz-q">Pregunta de autoevaluación</p><p class="em-msg">'+esc(V.pregunta)+'</p>'+
    '<p class="fz-q">Escala de desarrollo</p><ul class="vd-escala">'+VD_ESCALA.map(function(e){ return '<li><span class="vd-esc-n" style="background:'+vdCol(e.b)+'">'+e.a+'–'+e.b+'</span><span>'+esc(e.t)+'</span></li>'; }).join('')+'</ul>'+
    '<div class="vd-nivel"><h4>Mi nivel ahora</h4>'+vdScaleHTML(lv.v, "nivel")+
      '<textarea class="fz-input vd-ta" id="vd-nivel-ev" rows="2" maxlength="400" placeholder="Evidencia: un hecho concreto de las últimas semanas">'+esc(lv.ev)+'</textarea>'+
      '<p class="vd-err" id="vd-nivel-err" role="alert"></p>'+
      '<button type="button" class="btn" data-vd="nivelsave:'+id+'"'+(lv.v?'':' disabled')+'>Guardar mi nivel</button>'+
      (niv.length ? '<div class="vd-hist">'+niv.slice(-6).reverse().map(function(n){ return '<div><b style="color:'+vdCol(n.v)+'">'+n.v+'</b> <span class="sub">'+esc(fzFDate(n.date))+'</span>'+(n.ev ? ' · '+esc(n.ev) : '')+'</div>'; }).join('')+'</div>' : '')+
    '</div>';
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-vd="fichaback:0">'+iconSVG('chevronLeft',13)+' Todos los valores</button></div>'+
    '<section class="card val-hero vd-fhero"><span class="fz-stepk">'+esc(vdCat(id).n+'. '+vdCat(id).l)+'</span><h2 class="val-hero-t">'+esc(vdName(id))+'</h2><p>'+esc(F.obj)+'</p>'+
      '<div class="val-hero-stats"><div><b>'+s.n+'</b><span>días practicado</span></div><div><b>'+(s.last ? fzNum(s.last) : s.nivel ? s.nivel.v : '—')+'</b><span>'+(s.last ? 'nivel demostrado' : 'mi nivel')+'</span></div><div><b>'+(s.pct!==null ? s.pct+' %' : '—')+'</b><span>prácticas cumplidas</span></div></div></section>'+
    sec("a", "Comprensión", A)+sec("b", "Autoconocimiento", B)+sec("c", "Desarrollo", C)+sec("d", "Práctica diaria", D)+sec("e", "Evaluación", E);
}

/* ---- Programa de 90 días ---- */
function vdProgramaHTML(){
  var m = vdMem(), p = m.prog;
  if(!vdProgActive()){
    var sel = state.vdProgSel || vdSuggest();
    state.vdProgSel = sel;
    return '<section class="card val-hero"><h2 class="val-hero-t">Programa de 90 días</h2>'+
        '<p>Intentar desarrollar todos los valores a la vez no funciona. Elige 3 valores prioritarios y trabájalos uno a uno, cuatro semanas cada uno, sin soltar los anteriores. Formar un hábito lleva de media unos dos meses (Lally y otros, 2010), por eso el programa es progresivo.</p></section>'+
      '<section class="card"><h3>Las fases</h3><ol class="fz-steps">'+VD_FASES.map(function(f, i){ return '<li class="fz-step"><span class="val-step-n">'+(i+1)+'</span><div><b>'+esc(f.t)+' · días '+f.d0+'–'+f.d1+'</b><p class="sub">'+esc(f.d)+'</p></div></li>'; }).join('')+'</ol>'+
        '<p class="sub">Cada semana: un reto conductual y una reflexión. Los días 30, 60 y 90 vuelves a puntuar del 1 al 10 tus valores con evidencias, y al final comparas con tu punto de partida.</p></section>'+
      '<section class="card"><h3>Elige tus 3 valores prioritarios</h3><p class="sub">'+(valPhase()>=4 ? 'Te sugerimos los de tu plan y los de mayor distancia entre lo que te importa y lo que haces. ' : 'Si haces antes la evaluación, te sugeriremos los más útiles. ')+'Elige en el orden en que quieres trabajarlos.</p>'+
        (sel.length ? '<div class="vd-orden">'+sel.map(function(id, i){ return '<span class="fz-tag is-fort">'+(i+1)+'. '+esc(vdName(id))+'</span>'; }).join('')+'</div>' : '')+
        vdPickerHTML(sel, "psel")+
        '<div class="fz-savebar"><button type="button" class="btn primary" data-vd="pstart:0"'+(sel.length===3?'':' disabled')+'>'+iconSVG('play',15)+'<span>Empezar el programa</span></button><span class="sub">'+sel.length+' de 3 elegidos</span></div></section>';
  }
  var d = vdDay(), f = vdFase(), w = vdWeek();
  var h = '<section class="card val-hero"><span class="fz-stepk">Día '+d+' de 90 · Semana '+w+' de 13</span><h2 class="val-hero-t">'+esc(f.t)+(f.v!==undefined ? ': '+esc(vdName(p.vals[f.v])) : '')+'</h2><p>'+esc(f.d)+'</p>'+
    '<div class="vd-prog"><i style="width:'+Math.round(d*100/90)+'%"></i></div></section>';
  h += '<section class="card"><h3>Tus valores prioritarios</h3><div class="fz-cap-grid">'+p.vals.map(function(id, i){
    var ph = VD_FASES[i+1], st = d>ph.d1 ? "Trabajado" : d>=ph.d0 ? "Ahora" : "Próximo";
    var s = vdStats(id);
    return '<div class="fz-cap"><div class="fz-cap-h"><b>'+(i+1)+'. '+esc(vdName(id))+'</b><span class="fz-tag '+(st==="Ahora"?'is-fort':'is-conf')+'">'+st+'</span></div><p class="sub">Días '+ph.d0+'–'+ph.d1+' · '+s.n+' '+(s.n===1?'día':'días')+' practicado'+(s.last ? ' · nivel '+fzNum(s.last) : '')+'</p>'+
      '<button type="button" class="fz-link" data-vd="ficha:'+id+'">Ver definición '+iconSVG('chevronRight',13)+'</button></div>';
  }).join('')+'</div></section>';
  /* Evaluaciones periódicas */
  h += '<section class="card"><h3>Evaluaciones</h3><p class="sub">Puntúa del 1 al 10 cuánto demuestras cada valor, con una evidencia. La inicial se hace la primera semana; las demás, a partir de los días 30, 60 y 90.</p><div class="vd-evals">'+
    VD_HITOS.map(function(H){
      var ev = p.evals[H.k], disp = d>=H.d, done = ev && p.vals.every(function(id){ return ev[id] && ev[id].v; });
      return '<div class="vd-eval'+(done?' is-done':'')+'"><b>'+esc(H.t)+'</b><span class="sub">'+(done ? p.vals.map(function(id){ return esc(vdName(id))+' '+ev[id].v; }).join(' · ') : disp ? 'Disponible' : 'Desde el día '+H.d)+'</span>'+
        (disp ? '<button type="button" class="btn'+(done?'':' primary')+'" data-vd="evalopen:'+H.k+'">'+(done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
    }).join('')+'</div>';
  if(state.vdEvalK){
    var k = state.vdEvalK, cur = state.vdEvalCk = state.vdEvalCk || JSON.parse(JSON.stringify(p.evals[k] || {}));
    h += '<div class="vd-evalform"><h4>Evaluación '+esc(VD_HITOS.find(function(x){ return x.k===k; }).t.toLowerCase())+'</h4>'+p.vals.map(function(id){
      var c = cur[id] || {};
      return '<div class="fz-rate"><h4>'+esc(vdName(id))+'</h4><p class="em-msg">'+esc(VAL_IDX[id].pregunta)+'</p>'+vdScaleHTML(c.v||null, "ev:"+k+":"+id)+
        '<textarea class="fz-input vd-ta" data-vd-evev="'+id+'" rows="2" maxlength="400" placeholder="Evidencia concreta (obligatoria para 7 o más)">'+esc(c.ev||"")+'</textarea></div>';
    }).join('')+'<p class="vd-err" id="vd-eval-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-vd="evalsave:'+k+'">Guardar evaluación</button><button type="button" class="btn ghost" data-vd="evalclose:0">Cerrar</button></div></div>';
  }
  h += '</section>';
  /* Semanas */
  var fv = vdFocoVal();
  var sem = p.semanas[w] || {};
  h += '<section class="card"><h3>Semana '+w+'</h3>'+(fv ? '<p><b>Reto:</b> '+esc(VD_FICHAS[fv].desafio)+'</p>' : '<p class="sub">Esta semana: completa la evaluación inicial y familiarízate con las fichas de tus valores.</p>')+
    (fv ? '<button type="button" class="vd-check'+(sem.reto?' is-on':'')+'" data-vd="reto:'+w+'" aria-pressed="'+!!sem.reto+'"><span class="vd-box">'+(sem.reto?iconSVG('check',14):'')+'</span><span>Reto cumplido</span></button>' : '')+
    '<p class="fz-q">Reflexión de la semana: '+esc(fv ? VD_B[(w-2+VD_B.length)%VD_B.length] : '¿Por qué elegí estos tres valores y qué cambiaría en mi vida si los viviera de verdad?')+'</p>'+
    '<textarea class="fz-input vd-ta" data-vd-semrefl="'+w+'" rows="3" maxlength="800">'+esc(sem.refl||"")+'</textarea>'+
    '<div class="vd-weeks">'+Array.apply(null, Array(13)).map(function(_, i){ var n = i+1, s = p.semanas[n]||{}; return '<span class="vd-wk'+(n===w?' is-now':'')+(s.reto?' is-reto':'')+(s.refl?' is-refl':'')+'" title="Semana '+n+'">'+n+'</span>'; }).join('')+'</div>'+
    '<p class="sub vd-wk-l"><span class="vd-wk is-reto"></span> reto cumplido <span class="vd-wk is-refl"></span> reflexión escrita</p></section>';
  h += '<section class="card"><button type="button" class="fz-link is-danger" data-vd="preset:0">Reiniciar el programa</button></section>';
  return h;
}

/* ---- Resultados ---- */
function vdResultadosHTML(){
  var ids = vdValsConDatos(), m = vdMem();
  if(!ids.length) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Haz tu primera práctica en «Hoy» o puntúa tu nivel en la ficha de un valor.</p>'+
    '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="hoy">Practicar hoy</button><button type="button" class="btn" data-diario-module-tab="actividad">Registro</button></div></section>';
  var h = '<section class="card">'+vdKpisHTML()+'</section>';
  var p = m.prog;
  if(vdProgActive() && p.evals["0"]){
    var last = ["90","60","30"].find(function(k){ return p.evals[k]; });
    h += '<section class="card"><h3>Tu evolución en el programa</h3><p class="sub">Evaluación inicial frente a la más reciente'+(last ? ' ('+esc(VD_HITOS.find(function(x){ return x.k===last; }).t.toLowerCase())+')' : '')+'.</p>'+
      p.vals.map(function(id){
        var a = (p.evals["0"][id]||{}).v, b = last ? (p.evals[last][id]||{}).v : null;
        return '<div class="fz-bars vd-evo"><span>'+esc(vdName(id))+'</span><div class="fz-bar"><i style="width:'+((b||a||0)*10)+'%;background:'+vdCol(b||a||1)+'"></i>'+(a ? '<em style="left:'+(a*10)+'%" title="Inicial"></em>' : '')+'</div><b>'+(a||'—')+' → '+(b||'—')+'</b></div>';
      }).join('')+'</section>';
  }
  h += '<section class="card"><h3>Lo que demuestras, valor a valor</h3><p class="sub">Media de tus puntuaciones diarias. La barra pequeña son tus últimos 14 días.</p><div class="fz-cap-grid">'+
    ids.map(function(id){ return {id:id, s:vdStats(id)}; }).sort(function(a, b){ return b.s.n-a.s.n; }).map(function(x){
      var s = x.s, F = VD_FICHAS[x.id], trend = s.first && s.last && s.n>=8 ? (s.last-s.first) : null;
      var spark = s.scores.slice(-14).map(function(v){ return '<i style="height:'+(v*10)+'%;background:'+vdCol(v)+'"></i>'; }).join('');
      return '<div class="fz-cap"><div class="fz-cap-h"><b>'+esc(vdName(x.id))+'</b><span class="fz-score" style="color:'+vdCol(s.last||(s.nivel&&s.nivel.v)||5)+'">'+(s.last ? fzNum(s.last) : s.nivel ? s.nivel.v : '—')+'</span></div>'+
        (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
        '<div class="fz-tags"><span class="fz-tag is-conf">'+s.n+' '+(s.n===1?'día':'días')+'</span>'+(s.pct!==null ? '<span class="fz-tag is-conf">'+s.pct+' % de prácticas cumplidas</span>' : '')+
          (trend!==null ? '<span class="fz-tag '+(trend>=0.5?'is-fort':trend<=-0.5?'is-des':'is-eme')+'">'+(trend>=0.5?'Subiendo':trend<=-0.5?'Bajando':'Estable')+'</span>' : '')+'</div>'+
        (s.top.length ? '<p class="sub"><b>Te funciona:</b> '+esc(F.practicas[s.top[0].i])+'</p>' : '')+
        (s.last && s.last<5 && s.n>=5 ? '<p class="em-msg">Te está costando. Mira en la ficha qué creencias y obstáculos lo frenan, y elige prácticas más pequeñas.</p>' : '')+
      '</div>';
    }).join('')+'</div></section>';
  h += '<section class="card"><h3>Tu mapa de valores</h3><p class="sub">La importancia que das a cada valor frente a cómo lo vives, según tu evaluación.</p><button type="button" class="btn" data-diario-module-tab="mapa">Ver mi mapa</button></section>';
  return h;
}

/* ---- Render ---- */
function renderValoresDiario(){
  var view = vdView();
  if(view==="programa"){
    state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {};
    state.diarioModuleViewBySubtab["diarioSubtab:valores"] = "descripcion";
    view = "descripcion";
  }
  var head = vdHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderValoresDiario); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("valores");
    wireHead(); wireDiarioModuleComunidad("valores","Valores",renderValoresDiario);
    return;
  }
  if(view==="actividades"){
    if(!state.icpMeditationCountsLoaded){
      $("#main").innerHTML = head + loadingOrStuckCard("Meditaciones", true); wireHead();
      setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && vdView()==="actividades") renderValoresDiario(); }, 1500);
      return;
    }
    if(!VALORES_MEDITACIONES.some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = VALORES_MEDITACIONES[0].id;
    $("#main").innerHTML = head + valoresActividadesHTML();
    wireHead(); wireCreenciasActividades(vdRerender);
    return;
  }
  if(!valLoaded() || !state.valoresDiarioLoaded){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Valores", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="valores" && (!valLoaded() || !state.valoresDiarioLoaded)) renderValoresDiario(); }, 1500);
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + vdInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view==="actividad" || view==="mapa" || view==="plan" || view==="seguimiento"){
    /* La evaluación anterior, con su mismo funcionamiento */
    state.valWasDone = valAllDone();
    var lb = view==="mapa" ? vdMapaChartHTML() : view==="plan" ? valPlanHTML() : view==="seguimiento" ? valSeguimientoHTML() : valActividadHTML();
    $("#main").innerHTML = head + '<div class="val-page is-'+view+'">'+lb+'</div>';
    wireHead(); wireValores();
    return;
  }
  var body = view==="descripcion" ? vdDescripcionHTML() : view==="fichas" ? vdFichasHTML() : view==="programa" ? vdProgramaHTML() : view==="resultados" ? vdResultadosHTML() : vdHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page vd-page is-'+view+'">'+body+'</div>';
  wireHead(); wireValoresDiario();
  if(state.vdScrollProg){
    state.vdScrollProg = false;
    setTimeout(function(){ var a = document.getElementById('vd-programa'); if(a) a.scrollIntoView({block:'start'}); }, 60);
  }
  if(state.vdDefScroll){
    var dsid = state.vdDefScroll; state.vdDefScroll = null;
    setTimeout(function(){ var a = document.getElementById('vd-def-'+dsid); if(a) a.scrollIntoView({block:'center'}); }, 60);
  }
}
function vdRerender(focusSel){
  var y = window.scrollY;
  renderValoresDiario();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function vdGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:valores"] = tab; renderValoresDiario(); window.scrollTo(0, 0); }
function vdErr(id, msg){ var e = document.getElementById(id); if(e){ e.textContent = msg; e.classList.toggle('is-on', !!msg); } }

/* ---- Acciones ---- */
function vdAct(a, b, c, d){
  var m = vdMem(), ck = vdCk(), sel = '[data-vd="'+[a, b, c, d].filter(function(x){ return x!==undefined; }).join(':')+'"]';
  switch(a){
    case "hoyval": state.vdHoyPick = b; state.vdHoyChange = false; m.hoyVal = b; vdPersistSoon(); state.vdCk = null; vdRerender(); window.scrollTo(0, 0); return;
    case "hoychange": state.vdHoyChange = true; break;
    case "hoycancel": state.vdHoyChange = false; break;
    case "prac":
      var i = +b, k = ck.prac.indexOf(i);
      if(k>=0){ ck.prac.splice(k, 1); var j = ck.done.indexOf(i); if(j>=0) ck.done.splice(j, 1); } else if(ck.prac.length<3) ck.prac.push(i);
      ck.prac.sort(function(x, y){ return x-y; });
      break;
    case "done": var i2 = +b, k2 = ck.done.indexOf(i2); if(k2>=0) ck.done.splice(k2, 1); else ck.done.push(i2); break;
    case "score": ck.score = +b; break;
    case "save":
      if(!ck.score) return;
      if(ck.score>=7 && String(ck.ev||"").trim().length<10){ vdErr("vd-err", "Para puntuar 7 o más, escribe la evidencia: qué hiciste exactamente."); var t = document.getElementById('vd-ev'); if(t) try{ t.focus(); }catch(x){} return; }
      var hoy = fzToday();
      m.logs = m.logs.filter(function(l){ return !(l.date===hoy && l.val===ck.val); });
      m.logs.push({date:hoy, val:ck.val, prac:ck.prac.slice(), done:ck.done.slice(), ev:String(ck.ev||"").trim(), score:ck.score, refl:String(ck.refl||"").trim()});
      ck.editing = false; vdPersist(); tvToast("Práctica guardada", "ok");
      vdRerender(); window.scrollTo(0, 0); return;
    case "edit":
      var l = vdTodayLog(vdHoyVal()); if(!l) break;
      state.vdCk = {val:l.val, prac:(l.prac||[]).slice(), done:(l.done||[]).slice(), ev:l.ev||"", score:l.score||null, refl:l.refl||"", editing:true};
      break;
    case "reto":
      var s = m.prog.semanas[b] = m.prog.semanas[b] || {}; s.reto = !s.reto; vdPersistSoon(); if(s.reto) tvToast("Reto cumplido", "ok");
      break;
    case "ficha": state.vdDefOpen = Object.assign({}, state.vdDefOpen||{}); state.vdDefOpen[b] = true; state.vdQ = ""; state.vdDefScroll = b; return vdGo("fichas");
    case "fichaback": state.vdFicha = null; vdRerender(); window.scrollTo(0, 0); return;
    case "practicar": state.vdHoyPick = b; state.vdHoyChange = false; m.hoyVal = b; state.vdCk = null; vdPersistSoon(); return vdGo("hoy");
    case "nivel": state.vdNivel = state.vdNivel && state.vdNivel.id===state.vdFicha ? state.vdNivel : {id:state.vdFicha, v:null, ev:""}; state.vdNivel.v = +b; state.vdFichaSec = "e"; break;
    case "nivelsave":
      var N = state.vdNivel; if(!N || !N.v) return;
      if(N.v>=7 && String(N.ev||"").trim().length<10){ vdErr("vd-nivel-err", "Para puntuar 7 o más, escribe una evidencia concreta."); return; }
      (m.niveles[b] = m.niveles[b] || []).push({date:fzToday(), v:N.v, ev:String(N.ev||"").trim()});
      state.vdNivel = null; state.vdFichaSec = "e"; vdPersist(); tvToast("Nivel guardado", "ok");
      break;
    case "psel":
      var ps = state.vdProgSel = (state.vdProgSel || []).slice(), pk = ps.indexOf(b);
      if(pk>=0) ps.splice(pk, 1); else if(ps.length<3) ps.push(b); else { tvToast("Ya elegiste 3. Quita uno para cambiarlo.", "warn"); return; }
      break;
    case "pstart":
      var sv = state.vdProgSel || []; if(sv.length!==3) return;
      m.prog = {start:fzToday(), vals:sv.slice(), semanas:{}, evals:{}};
      state.vdEvalK = "0"; state.vdEvalCk = null; state.vdHoyPick = null;
      vdPersist(); tvToast("Programa empezado: día 1 de 90", "ok");
      break;
    case "preset":
      m.prog = {start:null, vals:[], semanas:{}, evals:{}}; state.vdProgSel = null; state.vdEvalK = null; vdPersist(); tvToast("Programa reiniciado", "ok");
      vdRerender(); window.scrollTo(0, 0); return;
    case "evalopen": state.vdEvalK = b; state.vdEvalCk = null; break;
    case "evalclose": state.vdEvalK = null; state.vdEvalCk = null; break;
    case "ev":
      var E = state.vdEvalCk = state.vdEvalCk || {}; (E[c] = E[c] || {}).v = +d; break;
    case "evalsave":
      var E2 = state.vdEvalCk || {}, vals = m.prog.vals;
      if(!vals.every(function(id){ return E2[id] && E2[id].v; })){ vdErr("vd-eval-err", "Puntúa los tres valores."); return; }
      var bad = vals.find(function(id){ return E2[id].v>=7 && String(E2[id].ev||"").trim().length<10; });
      if(bad){ vdErr("vd-eval-err", "Para puntuar 7 o más en "+vdName(bad)+", escribe una evidencia concreta."); return; }
      vals.forEach(function(id){ E2[id].ev = String(E2[id].ev||"").trim(); });
      m.prog.evals[b] = JSON.parse(JSON.stringify(E2)); m.prog.evals[b].at = fzToday();
      state.vdEvalK = null; state.vdEvalCk = null; vdPersist(); tvToast("Evaluación guardada", "ok");
      break;
  }
  vdRerender(sel);
}
function wireValoresDiario(){
  var root = document.querySelector('.vd-page'); if(!root) return;
  var htx = root.querySelector('#vd-hoy-txt'); if(htx) htx.addEventListener('input', function(){ state.vdHoyTxt = htx.value; });
  root.querySelectorAll('[data-vd]').forEach(function(btn){ btn.addEventListener('click', function(ev){
    var p = btn.getAttribute('data-vd').split(':');
    if(p[0]==="preset"){ armDangerButton(btn, '¿Reiniciar el programa?', function(){ vdAct("preset"); }); return; }
    if(btn.tagName==="SUMMARY") return;
    vdAct(p[0], p[1], p[2], p[3]);
  }); });
  wireVdDefs(root);
  var q = root.querySelector('#vd-q');
  if(q) q.addEventListener('input', debounce(function(){ state.vdQ = q.value; vdRerender('#vd-q'); var f = document.getElementById('vd-q'); if(f){ var n = f.value.length; try{ f.setSelectionRange(n, n); }catch(x){} } }, 250));
  var ev = root.querySelector('#vd-ev'); if(ev) ev.addEventListener('input', function(){ vdCk().ev = ev.value; vdErr("vd-err", ""); });
  var rf = root.querySelector('#vd-refl'); if(rf) rf.addEventListener('input', function(){ vdCk().refl = rf.value; });
  var nv = root.querySelector('#vd-nivel-ev'); if(nv) nv.addEventListener('input', function(){
    state.vdNivel = state.vdNivel && state.vdNivel.id===state.vdFicha ? state.vdNivel : {id:state.vdFicha, v:null, ev:""}; state.vdNivel.ev = nv.value;
  });
  root.querySelectorAll('[data-vd-ans]').forEach(function(t){ t.addEventListener('input', function(){
    var p = t.getAttribute('data-vd-ans').split(':'), f = vdMem().fichas[p[0]] = vdMem().fichas[p[0]] || {}; f[p[1]] = t.value; vdPersistSoon();
  }); t.addEventListener('change', function(){ tvToast("Guardado", "ok"); }); });
  root.querySelectorAll('[data-vd-evev]').forEach(function(t){ t.addEventListener('input', function(){
    var E = state.vdEvalCk = state.vdEvalCk || {}, id = t.getAttribute('data-vd-evev'); (E[id] = E[id] || {}).ev = t.value;
  }); });
  root.querySelectorAll('[data-vd-semrefl]').forEach(function(t){ t.addEventListener('input', function(){
    var w = t.getAttribute('data-vd-semrefl'), s = vdMem().prog.semanas[w] = vdMem().prog.semanas[w] || {}; s.refl = t.value; vdPersistSoon();
  }); t.addEventListener('change', function(){ tvToast("Reflexión guardada", "ok"); }); });
  root.querySelectorAll('details[data-vd-sec]').forEach(function(dt){ dt.addEventListener('toggle', function(){ if(dt.open) state.vdFichaSec = dt.getAttribute('data-vd-sec'); }); });
}


/* =====================================================================
   Tareas diarias → Perdón: programa integral del perdón (perdonarte, perdonar a otros y aceptar la vida).
   Fundamentos (15 preguntas), catálogo de heridas con 7 preguntas de introspección, 3 fichas de desarrollo,
   24 ejercicios, 4 meditaciones guiadas, evaluación en 9 aspectos (1–10) y programa de 30 días en 4 semanas.
   El registro anterior (forgivenessItems) se conserva en Biblioteca › Registro anterior y Consolidado anterior.
   Datos (privados): config/perdon = {heridas:[{id,dim,tipo,quien,que,emos,int,ant,rep,prof,estado,resp:{},
   log:[{date,int,vueltas}],created}], ejs:[{id,ej,date,herida,resp:[]}], meds:{id:n},
   prog:{start,days:{n:{done,resp:[],eval,accion,date}}}, evals:[{date,v:{dim:n}}], updatedAt}.
   ===================================================================== */
var PDM_N = 300;   // duración del programa (David, 2026-11-21): 10 etapas de 30 días
/* David, 2026-11-22: sin programa de 300 días; Ejercicios y Test (antes Evaluación) en el menú principal. */
var PDM_TABS = [{id:"inicio", label:"Inicio"}, {id:"actividades", label:"Meditaciones"}, {id:"descripcion", label:"Descripción"}, {id:"heridas", label:"Registro"}, {id:"hoy", label:"Tareas diarias"},
  {id:"ejercicios", label:"Ejercicios"}, {id:"evaluacion", label:"Test"}, {id:"dimensiones", label:"Las 3 dimensiones"}, {id:"resultados", label:"Resultados"}];
var PDM_ANALISIS = ["dimensiones", "resultados"];
var PDM = {"faq":[{"q":"¿Qué es realmente perdonar?","a":"Perdonar es un proceso interno por el que reduces el resentimiento y el deseo de venganza hacia quien te dañó (o hacia ti), y das paso, poco a poco, a una actitud más neutral o incluso compasiva. Reconoces el daño, no lo niegas. Enright lo describe como renunciar al resentimiento al que uno tendría derecho; Worthington distingue entre decidir perdonar y que las emociones cambien después."},{"q":"¿Por qué nos cuesta perdonar?","a":"Porque el resentimiento cumple funciones: protege de volver a ser herido, mantiene viva la sensación de injusticia y a veces sostiene la identidad («soy a quien le hicieron esto»). También influyen la gravedad del daño, que el otro no reconozca lo ocurrido, la rumiación y creencias como «si perdono, pierdo»."},{"q":"¿Qué diferencia hay entre perdonar, olvidar, aceptar y reconciliarse?","a":"Perdonar es soltar el resentimiento. Olvidar es perder el recuerdo, y no es necesario ni deseable: recordar te protege. Aceptar es reconocer que algo ocurrió y no puede cambiarse, sin aprobarlo. Reconciliarse es restablecer una relación, y requiere que el otro sea de fiar. Reparar es lo que hace quien causó el daño para compensarlo."},{"q":"¿Se puede perdonar sin volver a relacionarse con esa persona?","a":"Sí. El perdón ocurre dentro de ti; la reconciliación es una decisión aparte que depende de la seguridad y de la conducta del otro. Puedes perdonar y mantener la distancia, o perdonar a alguien que ya no está."},{"q":"¿Por qué algunas personas necesitan conservar el resentimiento?","a":"Porque a veces parece la única forma de que el daño importe, de mantener a raya al otro o de no sentir la tristeza que hay debajo del enfado. Mientras el resentimiento cumpla una función, soltarlo da miedo. Por eso conviene preguntarse qué protege."},{"q":"¿Qué relación hay entre el orgullo, el ego y no poder perdonar?","a":"El orgullo herido convierte la ofensa en una cuestión de valía personal: perdonar se vive como perder o como darle la razón al otro. Cuando separas tu valor de lo que te hicieron, perdonar deja de sentirse como una humillación."},{"q":"¿Cómo influye la interpretación en el sufrimiento?","a":"Los hechos duelen, pero las interpretaciones que añadimos («lo hizo para humillarme», «nunca le importé») pueden multiplicar y prolongar el dolor. Esta idea está en Epicteto y en la terapia cognitiva de Beck. Revisar la interpretación no significa negar el daño, sino ver si lo que te cuentas es exacto."},{"q":"¿Qué relación hay entre el perdón y la libertad emocional?","a":"Mientras el resentimiento manda, la otra persona sigue ocupando espacio en tu mente y condiciona tus reacciones. Perdonar te devuelve la capacidad de decidir cómo vivir el presente, aunque el pasado no cambie."},{"q":"¿Cómo afecta el resentimiento a las relaciones y al bienestar?","a":"La rumiación y el rencor se asocian con más estrés, ansiedad y síntomas depresivos, y con peor calidad de las relaciones. Las intervenciones de perdón muestran mejoras moderadas en bienestar y reducción de la depresión y la ansiedad (Wade y otros, 2014). Son asociaciones y efectos medios, no garantías."},{"q":"¿Se puede perdonar a alguien que nunca ha pedido perdón?","a":"Sí. El perdón no depende de que el otro se disculpe; si dependiera, tu paz quedaría en sus manos. Una disculpa facilita el proceso, pero no es imprescindible."},{"q":"¿Es posible perdonar sin recibir explicaciones?","a":"Sí, aunque cuesta más. Parte del trabajo es aceptar que quizá nunca entenderás del todo por qué ocurrió, y construir una explicación suficiente para seguir adelante."},{"q":"¿Cómo saber si he perdonado?","a":"Señales habituales: puedes recordar sin quedarte atrapado, piensas menos en ello, ya no deseas que al otro le vaya mal, hablas del tema con menos carga y tomas decisiones sin que lo ocurrido las dirija. Puede seguir habiendo tristeza o enfado puntual."},{"q":"¿Qué pasa si creo haber perdonado y sigo sintiendo dolor?","a":"Es normal. Worthington distingue el perdón decisional (decidir no vengarte y tratar al otro sin hostilidad) del emocional (que cambien los sentimientos), que llega más despacio. El dolor puede volver con recuerdos o fechas; no significa que hayas fracasado."},{"q":"¿Cuánto tiempo puede llevar el proceso?","a":"No hay un plazo. Las ofensas pequeñas pueden trabajarse en días; las heridas profundas, en meses o años. En los estudios, más horas de trabajo se asocian con más perdón. Forzar el ritmo suele ser contraproducente."},{"q":"¿Qué papel tienen la empatía y la comprensión?","a":"Entender las circunstancias, limitaciones o historia de quien te dañó ayuda a ver a una persona y no solo una ofensa. Es uno de los pasos centrales del modelo REACH. Comprender no es justificar: puedes entender por qué ocurrió y seguir considerando que estuvo mal."}],"noes":["Perdonar no es justificar el abuso ni decir que no fue para tanto.","No es renunciar a la justicia: puedes perdonar y denunciar o pedir reparación.","No es olvidar lo ocurrido.","No es quitar los límites que te protegen.","No es obligatorio volver a la relación.","No es una obligación moral: es una opción que puede ayudarte, cuando y si tú quieres."],"tipos":{"decisional":"Perdón decisional: decides no buscar venganza y tratar a la otra persona sin hostilidad. Puede ocurrir en un momento.","emocional":"Perdón emocional: tus emociones hacia la persona o la experiencia cambian, del resentimiento hacia algo más neutral o compasivo. Suele llevar tiempo."},"dims":{"a":{"t":"Perdonarte a ti","short":"A ti","col":"#8E6AD6","d":"Liberarte de la culpa, la vergüenza, el arrepentimiento y el juicio permanente sobre tu pasado, sin dejar de asumir tu responsabilidad.","incluye":["Culpa por decisiones equivocadas","Vergüenza por comportamientos pasados","Arrepentimiento por oportunidades perdidas","Errores cometidos contra otras personas","Decisiones tomadas por desconocimiento o inmadurez","Expectativas personales incumplidas","Autocastigo y autocrítica excesiva","Dificultad para aceptar quién fuiste","Necesidad de reparar el daño causado"],"clave":"Responsabilidad auténtica frente a autocastigo. La responsabilidad mira al daño y a cómo repararlo; el autocastigo mira a tu valor como persona y no repara nada. La culpa sana dice «hice algo mal»; la vergüenza dice «soy malo». La investigación sobre autocompasión (Neff) muestra que tratarse con comprensión no reduce la responsabilidad: facilita reconocer errores y cambiar.","pasos":["Reconocer el error con precisión, sin agrandarlo ni minimizarlo.","Asumir tu parte, sin cargar con la de otros.","Reparar cuando sea posible y seguro (pedir perdón, compensar, cambiar la conducta).","Extraer el aprendizaje: qué harías distinto hoy.","Tratarte como tratarías a un amigo que hizo lo mismo.","Dejar de usar el pasado como condena: el castigo no repara, el cambio sí."],"senales":["Recuerdas el error sin hundirte.","Has reparado lo que se podía reparar.","Te hablas con más amabilidad.","Has cambiado algo concreto en tu conducta."],"refs":[["Neff, autocompasión (2003, 2011)","c"],["Tangney y Dearing, culpa y vergüenza (2002)","c"],["Gilbert, terapia centrada en la compasión","c"],["Cornish y Wade, perdón a uno mismo (2015)","c"],["Louise Hay, autoaceptación","o"]]},"b":{"t":"Perdonar a otros","short":"A otros","col":"#6A47B8","d":"Trabajar el daño que te causaron otras personas: comprender qué te dolió, soltar el resentimiento y decidir libremente qué relación quieres tener.","incluye":["Traición","Mentiras","Abandono","Rechazo","Humillación","Injusticia","Deslealtad","Falta de respeto","Manipulación","Expectativas incumplidas","Daño de familiares, pareja o amistades"],"clave":"Comprender sin justificar. Puedes entender por qué alguien actuó como actuó y seguir sosteniendo que estuvo mal. Puedes perdonar y poner límites, y aceptar que quizá nunca recibas una disculpa. Si hubo abuso o violencia, tu seguridad va primero y conviene acompañamiento profesional.","pasos":["Identificar exactamente qué te dolió.","Separar el hecho de la interpretación.","Reconocer las emociones que siguen ahí.","Comprender el contexto del otro sin justificarlo.","Dejar de alimentar el resentimiento (rumiación, conversaciones repetidas).","Poner límites saludables.","Aceptar que quizá no habrá disculpa.","Decidir libremente si mantienes o terminas la relación."],"senales":["Piensas menos en lo ocurrido.","Ya no deseas que le vaya mal.","Tus límites están claros.","Has decidido qué relación quieres, sin que el rencor decida por ti."],"refs":[["Enright, modelo de 4 fases (descubrir, decidir, trabajar, profundizar)","c"],["Worthington, modelo REACH","c"],["Luskin, Forgive for Good (2002)","c"],["Séneca, Sobre la ira","f"],["Dalai Lama, compasión","e"]]},"c":{"t":"Aceptar la vida","short":"La vida","col":"#432A86","d":"Dejar de luchar mentalmente contra lo que ya ocurrió y no dependía de ti: pérdidas, fracasos, injusticias o cambios inesperados.","incluye":["Pérdidas personales","Oportunidades que no llegaron","Fracasos","Experiencias injustas","Situaciones familiares difíciles","Cambios inesperados","Decisiones de otros que afectaron tu vida","Expectativas que no se cumplieron","Situaciones que no puedes cambiar"],"clave":"Aceptar no es resignarse. Aceptar es reconocer la realidad tal como es para poder actuar desde ahí; resignarse es rendirse y dejar de actuar. No hace falta encontrar algo positivo en todo sufrimiento: algunas cosas solo duelen, y basta con que dejen de decidir tu futuro.","pasos":["Distinguir lo que depende de ti de lo que no (Epicteto).","Nombrar la pérdida y permitir el duelo.","Notar los «debería haber sido» y soltarlos poco a poco.","Elegir qué haces hoy con lo que sí depende de ti.","Si surge, reconocer un aprendizaje, sin forzarlo."],"senales":["Hablas de lo ocurrido como algo pasado.","Has dejado de buscar culpables.","Has vuelto a hacer planes.","Sientes tristeza sin desesperación."],"refs":[["Epicteto, Enquiridión","f"],["Marco Aurelio, Meditaciones","f"],["Terapia de aceptación y compromiso (Hayes)","c"],["Frankl, El hombre en busca de sentido","f"],["Thich Nhat Hanh y Eckhart Tolle, aceptación y presencia","e"]]}},"emos":["Enfado","Tristeza","Rencor","Culpa","Vergüenza","Miedo","Decepción","Humillación","Impotencia","Ansiedad","Soledad","Nostalgia"],"ant":[["semanas","Semanas"],["meses","Meses"],["1-5","1 a 5 años"],["5+","Más de 5 años"]],"rep":["Casi nada","Algo","Bastante","Mucho","Lo condiciona todo"],"preguntas":[["esperaba","¿Qué esperaba de esa persona o situación?"],["necesidad","¿Qué necesidad emocional no fue atendida?"],["pensamientos","¿Qué pensamientos repito cuando lo recuerdo?"],["perdi","¿Qué siento que perdí?"],["sigo","¿Qué sigo esperando todavía?"],["condiciona","¿Qué parte de mi vida sigue condicionada por esto?"],["necesitaria","¿Qué necesitaría para empezar a liberarme?"]],"evdims":[{"id":"reconocer","n":"Reconocer el dolor","b":["Niego o evito lo que me dolió.","Lo intuyo pero me cuesta nombrarlo.","Sé qué me dolió en algunas situaciones.","Nombro con claridad lo que me dolió y lo que siento.","Reconozco mi dolor incluso cuando es incómodo, sin exagerarlo ni minimizarlo."]},{"id":"aceptar","n":"Aceptar lo sucedido","b":["Lucho constantemente contra lo que pasó.","A ratos lo acepto, pero vuelvo a pelearme con ello.","Acepto los hechos, aunque me cuesta.","Lo acepto la mayor parte del tiempo y actúo desde ahí.","Lo acepto sin resignarme y decido qué hacer con mi vida."]},{"id":"resentimiento","n":"Libre de resentimiento","b":["El rencor me ocupa casi todo el tiempo.","El rencor aparece a menudo y con fuerza.","Aparece a veces, con menos intensidad.","Aparece poco y se va pronto.","Apenas aparece y no dirige mis decisiones."]},{"id":"autocritica","n":"Libre de autocastigo","b":["Me castigo constantemente por el pasado.","Me juzgo con dureza a menudo.","Alterno la autocrítica con algo de comprensión.","Me trato con comprensión la mayor parte del tiempo.","Asumo mis errores sin castigarme."]},{"id":"responsabilidad","n":"Asumir responsabilidades","b":["Culpo a otros o me culpo de todo.","Me cuesta ver qué parte era mía.","Distingo mi parte en algunas situaciones.","Asumo mi parte y reparo cuando puedo.","Asumo lo que me toca, reparo y no cargo con lo ajeno."]},{"id":"limites","n":"Poner límites","b":["Permito que se repita lo que me dañó.","Sé qué no quiero, pero no lo digo.","Pongo algunos límites, con dificultad.","Pongo límites claros la mayoría de las veces.","Mantengo mis límites con calma, sin culpa."]},{"id":"rumiacion","n":"Menos vueltas al pasado","b":["Le doy vueltas casi todo el día.","Le doy vueltas varias veces al día.","Aparece a diario, pero puedo cortarlo.","Aparece algunas veces por semana.","Rara vez le doy vueltas."]},{"id":"recordar","n":"Recordar sin quedar atrapado","b":["Recordarlo me desborda.","Recordarlo me afecta durante horas.","Me afecta, pero me recupero en un rato.","Lo recuerdo con algo de tristeza que pasa pronto.","Lo recuerdo con serenidad, aunque a veces duela."]},{"id":"compasion","n":"Compasión hacia mí y hacia otros","b":["No siento compasión por nadie implicado, ni por mí.","Siento algo de compasión, solo a ratos.","Puedo comprender a alguna de las partes.","Siento compasión por mí y empiezo a comprender al otro.","Me trato con compasión y puedo comprender al otro sin justificarlo."]}],"refs":[["Enright y Fitzgibbons, Forgiveness Therapy (2015)","c"],["Worthington, Forgiveness and Reconciliation (2006); modelo REACH","c"],["Wade, Hoyt, Kidwell y Worthington, metaanálisis de intervenciones de perdón (2014)","c"],["Luskin, Forgive for Good (2002)","c"],["McCullough, rumiación y perdón (2007)","c"],["Neff, autocompasión (2003)","c"],["Beck, terapia cognitiva","c"],["Arendt, La condición humana (1958): el perdón como posibilidad de comenzar de nuevo","f"],["Nietzsche, La genealogía de la moral: el resentimiento","f"],["Séneca, Sobre la ira; Epicteto, Enquiridión; Marco Aurelio, Meditaciones","f"],["Confucio, Analectas (shu, reciprocidad)","f"],["Thich Nhat Hanh, La ira (2001)","e"],["Dalai Lama y Tutu, El libro de la alegría (2016)","e"],["Tolle, El poder del ahora","e"],["Robbins, Dyer, Walsch y Hay: propuestas de crecimiento personal","o"]]};
var PDM_EJ = [{"id":"reconocer","n":"Reconocer el dolor","dim":"t","dur":10,"obj":"Identificar una experiencia que todavía te genera malestar y nombrar las emociones que siguen ahí.","desc":"No se puede soltar lo que no se ha mirado. Este ejercicio pone nombre a lo que duele, sin juzgarlo.","pasos":["Elige una experiencia de intensidad tolerable (empieza por algo de 3 a 6 sobre 10).","Describe en pocas frases qué ocurrió, como si lo contara una cámara.","Escribe las emociones que aparecen ahora al recordarlo.","Puntúa del 0 al 10 cuánto te pesa hoy."],"preguntas":["¿Qué ocurrió?","¿Qué emociones aparecen al recordarlo?","¿Dónde lo noto en el cuerpo?"],"resultado":"Una descripción clara de lo que te pesa y de lo que sientes, que será el punto de partida.","precaucion":"Si el recuerdo te desborda, para, respira y elige una experiencia más leve. Ante trauma, abuso o violencia, trabájalo con un profesional."},{"id":"hechos","n":"Separar los hechos de las interpretaciones","dim":"t","dur":12,"obj":"Distinguir lo que ocurrió objetivamente del significado que le has dado.","desc":"Basado en la terapia cognitiva (Beck) y en Epicteto: no nos perturban solo los hechos, sino lo que pensamos de ellos.","pasos":["Escribe solo los hechos observables: quién, qué, cuándo, qué palabras.","Escribe ahora tu interpretación: qué crees que significa, qué crees que pensaba el otro.","Pregúntate qué otras interpretaciones serían posibles.","Valora cuál es más probable con los datos que tienes."],"preguntas":["Solo los hechos:","Mi interpretación:","Otra interpretación posible:"],"resultado":"Ver qué parte del dolor viene del hecho y qué parte de lo que te cuentas sobre él.","precaucion":"Revisar la interpretación no es negar el daño. Si el hecho fue grave, la interpretación «me hicieron daño» es correcta."},{"id":"expectativas","n":"Reconocer las expectativas","dim":"b","dur":10,"obj":"Identificar qué esperabas de la otra persona y por qué su conducta te afectó tanto.","desc":"Gran parte del dolor viene de la distancia entre lo que esperábamos y lo que ocurrió. Algunas expectativas eran justas; otras, quizá nunca se acordaron.","pasos":["Escribe qué esperabas de esa persona.","Pregúntate si esa expectativa era explícita o la diste por hecha.","Identifica la necesidad que había detrás (respeto, cuidado, lealtad…).","Decide si esa expectativa sigue teniendo sentido hoy."],"preguntas":["¿Qué esperaba?","¿Qué necesidad había detrás?","¿Sigo esperando algo de esa persona?"],"resultado":"Entender por qué te dolió y qué necesidad tuya merece atención, con o sin esa persona.","precaucion":"No se trata de culparte por haber esperado algo: muchas expectativas eran legítimas."},{"id":"control","n":"Lo que dependía de mí","dim":"t","dur":12,"obj":"Diferenciar qué dependía de ti, qué dependía de otros y qué estaba fuera de control.","desc":"Inspirado en la dicotomía del control de Epicteto. Pone cada parte del peso en su sitio.","pasos":["Dibuja tres columnas: Dependía de mí · Dependía de otros · Nadie lo controlaba.","Reparte en ellas los elementos de la situación.","Revisa la columna «de mí»: ¿qué podías saber o hacer de verdad en ese momento?","Escribe qué depende de ti hoy."],"preguntas":["Dependía de mí:","Dependía de otros:","Nadie lo controlaba:","¿Qué depende de mí hoy?"],"resultado":"Una responsabilidad proporcionada: ni cargar con todo ni negar tu parte.","precaucion":"Si sufriste abuso, la responsabilidad del daño no era tuya."},{"id":"autocompasion","n":"Pausa de autocompasión","dim":"a","dur":5,"obj":"Tratarte con comprensión sin negar tus errores ni evitar tus responsabilidades.","desc":"Basada en la autocompasión de Kristin Neff: atención plena, humanidad compartida y amabilidad hacia uno mismo.","pasos":["Piensa en algo de lo que te culpas. Nota el malestar.","Dite: «Esto es un momento difícil» (atención plena).","Dite: «Equivocarse es humano; no soy el único» (humanidad compartida).","Ponte una mano en el pecho y dite: «Que pueda tratarme con amabilidad» (amabilidad).","Pregúntate qué te diría alguien que te quiere."],"preguntas":["¿Qué me diría alguien que me quiere?","¿Qué necesito ahora?"],"resultado":"Bajar el volumen de la autocrítica para poder mirar el error con claridad.","precaucion":"Si te resulta muy difícil ser amable contigo, empieza imaginando que hablas a un amigo."},{"id":"carta","n":"Carta de liberación","dim":"t","dur":20,"obj":"Expresar lo que sientes por escrito, sin necesidad de enviarlo.","desc":"La escritura expresiva (Pennebaker) ayuda a ordenar y procesar experiencias dolorosas.","pasos":["Dirige la carta a la persona (o a ti, o a la vida).","Escribe qué pasó y cómo te afectó.","Escribe lo que necesitabas y no recibiste.","Escribe qué quieres hacer ahora con esto (soltarlo, poner límites, tomar distancia).","Guárdala o destrúyela. No hace falta enviarla."],"preguntas":["Mi carta:"],"resultado":"Sacar fuera lo que estaba dentro y ver con más claridad lo que necesitas.","precaucion":"No la envíes en caliente. Si decides comunicar algo, hazlo días después y solo si es seguro."},{"id":"resentimiento","n":"Transformar el resentimiento","dim":"b","dur":10,"obj":"Identificar los pensamientos que mantienen vivo el dolor y relacionarte con ellos de otra manera.","desc":"La rumiación mantiene el rencor (McCullough). Aquí aprendes a notar el pensamiento sin seguirlo.","pasos":["Escribe las frases que te repites cuando lo recuerdas.","Detecta cuál es la más frecuente.","Cuando aparezca, nómbrala: «Ahí está otra vez la historia de…».","Pregúntate si darle vueltas te está ayudando a algo.","Redirige la atención a una acción concreta del presente."],"preguntas":["Las frases que me repito:","¿Qué me aporta darle vueltas? ¿Qué me cuesta?"],"resultado":"Que el pensamiento aparezca con menos fuerza y durante menos tiempo.","precaucion":"No intentes suprimir el pensamiento a la fuerza: suele volver más."},{"id":"limites","n":"Establecer límites","dim":"b","dur":15,"obj":"Identificar qué comportamientos no quieres volver a permitir y qué decisiones protegen tu bienestar.","desc":"Perdonar no es exponerse de nuevo al daño. Los límites hacen posible el perdón.","pasos":["Escribe qué conductas no aceptarás más.","Decide qué harás si vuelven a ocurrir.","Escribe cómo lo comunicarías, si es seguro hacerlo, en una frase clara y sin ataques.","Elige una primera decisión concreta."],"preguntas":["Lo que no volveré a permitir:","Qué haré si ocurre:","Mi primera decisión:"],"resultado":"Sentirte más seguro y menos obligado a vigilar o a guardar rencor.","precaucion":"Si la relación es peligrosa, prioriza tu seguridad y busca apoyo profesional o llama al 016 (violencia de género) o al 112."},{"id":"aprendizaje","n":"Lo que aprendí","dim":"t","dur":10,"obj":"Reconocer qué has aprendido y qué harías distinto en el futuro.","desc":"Extraer un aprendizaje ayuda a integrar la experiencia, sin obligarte a ver algo positivo en todo.","pasos":["Escribe qué sabes hoy que no sabías entonces.","Escribe qué harías distinto si ocurriera algo parecido.","Si no encuentras nada, está bien: escribe solo qué necesitas ahora."],"preguntas":["Lo que sé ahora:","Lo que haría distinto:"],"resultado":"Que la experiencia te deje algo útil en lugar de solo una herida.","precaucion":"No es obligatorio agradecer lo que te hizo daño."},{"id":"liberacion","n":"Liberación consciente","dim":"t","dur":8,"obj":"Reconocer que el pasado no puede cambiarse, pero sí tu relación actual con él.","desc":"Práctica de reflexión inspirada en la aceptación (ACT) y en la idea de Arendt del perdón como comienzo.","pasos":["Siéntate, respira tres veces despacio.","Di en voz baja: «Esto ocurrió. No puedo cambiarlo».","Di: «Puedo elegir cómo vivo a partir de hoy».","Escribe una cosa que harás hoy que no esté decidida por lo que pasó."],"preguntas":["Lo que elijo hacer hoy:"],"resultado":"Una sensación de margen de decisión en el presente.","precaucion":"Si aparecen emociones intensas, permítelas; no tienes que soltarlo hoy."},{"id":"reach","n":"Los 5 pasos REACH","dim":"b","dur":25,"obj":"Recorrer el modelo REACH de Worthington con una ofensa concreta.","desc":"Uno de los modelos de perdón con más investigación. R: recordar el daño; E: empatizar; A: regalo altruista; C: comprometerse; H: mantener.","pasos":["Recordar el daño de forma objetiva, sin culparte ni demonizar al otro.","Empatizar: imagina qué pensaba y sentía la otra persona, sin justificarla.","Regalo altruista: recuerda una vez en que tú fuiste perdonado y cómo te sentiste.","Comprométete: escribe «hoy decido trabajar el perdón hacia…».","Mantén: cuando vuelvan las dudas, relee lo que escribiste."],"preguntas":["Recordar:","Empatizar:","Una vez en que me perdonaron:","Mi compromiso:"],"resultado":"Pasar del perdón decisional al inicio del emocional.","precaucion":"Si aún estás en peligro o el daño continúa, este no es el momento: primero, protegerte."},{"id":"enright","n":"Descubrir el coste del rencor","dim":"b","dur":12,"obj":"Ver cómo el resentimiento afecta a tu vida, primera fase del modelo de Enright.","desc":"Enright propone empezar por descubrir el impacto de la ofensa en uno mismo; muchas personas deciden perdonar al ver cuánto les cuesta no hacerlo.","pasos":["Escribe cuánto tiempo y energía dedicas a esto.","Escribe cómo afecta a tu salud, a tu sueño y a otras relaciones.","Escribe qué harías con esa energía si la recuperaras."],"preguntas":["Lo que me cuesta el rencor:","Qué haría con esa energía:"],"resultado":"Una motivación propia, no impuesta, para trabajar el perdón.","precaucion":"No se trata de culparte por sentir rencor: es una reacción comprensible."},{"id":"reparar","n":"Plan de reparación","dim":"a","dur":15,"obj":"Pasar de la culpa a la acción: reparar cuando sea posible y seguro.","desc":"La culpa sana impulsa a reparar. El autocastigo, en cambio, no repara nada.","pasos":["Escribe a quién afectó tu error y cómo.","Piensa qué reparación sería útil para esa persona (no para aliviarte a ti).","Valora si contactar es oportuno y seguro para ella.","Si no es posible reparar directamente, elige una reparación simbólica o hacia otros."],"preguntas":["A quién afectó y cómo:","Qué reparación haré:","Cuándo:"],"resultado":"Sentir que has hecho lo que estaba en tu mano.","precaucion":"Respeta si la otra persona no quiere contacto."},{"id":"culpa","n":"Culpa o vergüenza","dim":"a","dur":10,"obj":"Distinguir entre «hice algo mal» (culpa) y «soy malo» (vergüenza).","desc":"La culpa se centra en la conducta y se asocia con reparar; la vergüenza se centra en la identidad y se asocia con esconderse (Tangney).","pasos":["Escribe la frase que te dices sobre lo que hiciste.","Detecta si habla de tu conducta o de tu persona.","Reescríbela hablando solo de la conducta.","Añade qué harás distinto."],"preguntas":["Lo que me digo:","Reescrito sobre la conducta:"],"resultado":"Asumir el error sin que defina quién eres.","precaucion":"Si la vergüenza es muy intensa y constante, habla con un profesional."},{"id":"quienfui","n":"Carta a quien fui","dim":"a","dur":15,"obj":"Aceptar a la persona que fuiste, con lo que sabías entonces.","desc":"Muchos errores se tomaron con menos información, experiencia o recursos de los que tienes hoy.","pasos":["Escribe a tu yo de entonces.","Describe lo que vivía, lo que sabía y lo que no.","Dile lo que hoy comprendes de por qué actuó así.","Dile qué te llevas de él o ella."],"preguntas":["Mi carta a quien fui:"],"resultado":"Más comprensión hacia tu historia, sin justificar lo que estuvo mal.","precaucion":"Si aparece mucho dolor de infancia, considera hacerlo acompañado."},{"id":"expectpropias","n":"Mis expectativas incumplidas","dim":"a","dur":10,"obj":"Revisar las metas o expectativas sobre ti mismo que no se cumplieron.","desc":"A veces lo que no nos perdonamos es no haber llegado a donde esperábamos.","pasos":["Escribe qué esperabas haber logrado.","Escribe de dónde venía esa expectativa (tú, tu familia, la sociedad).","Pregúntate si sigue siendo tuya.","Escribe qué quieres hoy, desde tu situación real."],"preguntas":["Lo que esperaba de mí:","De dónde venía:","Lo que quiero hoy:"],"resultado":"Soltar metas que ya no son tuyas y elegir otras posibles.","precaucion":"Ajustar una expectativa no es rendirse."},{"id":"duelo","n":"Nombrar la pérdida","dim":"c","dur":15,"obj":"Reconocer lo que perdiste para poder hacer el duelo.","desc":"Las pérdidas no nombradas se quedan sin procesar. Este ejercicio da espacio a la tristeza.","pasos":["Escribe qué perdiste (una persona, una oportunidad, una etapa, una idea de cómo sería tu vida).","Escribe qué echas de menos de ello.","Escribe qué te gustaría conservar (un recuerdo, un valor, una costumbre).","Haz un pequeño gesto simbólico de despedida, si te ayuda."],"preguntas":["Lo que perdí:","Lo que echo de menos:","Lo que quiero conservar:"],"resultado":"Sentir la tristeza con menos lucha.","precaucion":"El duelo no tiene plazos. Si la tristeza te impide funcionar durante semanas, pide ayuda."},{"id":"deberia","n":"Soltar los «debería haber sido»","dim":"c","dur":10,"obj":"Detectar la lucha mental contra lo que ya ocurrió.","desc":"Frases como «esto no debería haber pasado» son comprensibles, pero mantienen la pelea con la realidad (ACT).","pasos":["Escribe tus «debería» y «no debería» sobre lo ocurrido.","Al lado de cada uno escribe: «Ocurrió así, y me duele que…».","Nota si cambia algo en el cuerpo al leerlo."],"preguntas":["Mis «debería»:","Reescritos:"],"resultado":"Menos tensión al pensar en lo ocurrido.","precaucion":"Aceptar no significa estar de acuerdo con lo que pasó."},{"id":"aceptarresignar","n":"Aceptar sin resignarme","dim":"c","dur":10,"obj":"Diferenciar lo que hay que aceptar de lo que todavía puedes cambiar.","desc":"Aceptar es el punto de partida para actuar; resignarse es dejar de actuar.","pasos":["Escribe lo que no puedes cambiar de esta situación.","Escribe lo que sí puedes hacer a partir de ahora.","Elige una acción pequeña para esta semana."],"preguntas":["Lo que acepto:","Lo que sí puedo hacer:","Mi acción de esta semana:"],"resultado":"Pasar de la queja o la parálisis a una acción posible.","precaucion":"Algunas situaciones requieren tiempo antes de poder actuar."},{"id":"sentido","n":"Buscar sentido, sin forzarlo","dim":"c","dur":12,"obj":"Explorar si la experiencia puede tener algún significado para ti hoy.","desc":"Frankl propuso que podemos elegir nuestra actitud ante lo que no podemos cambiar. No es obligatorio encontrar un sentido.","pasos":["Pregúntate qué te importa más desde que ocurrió.","Pregúntate si esta experiencia podría servir para ayudar a alguien.","Si no encuentras nada, escribe: «Todavía no, y está bien»."],"preguntas":["Lo que me importa más ahora:","¿Podría servir a alguien?"],"resultado":"Abrir la puerta a un significado, si llega.","precaucion":"Nadie debe decirte qué sentido tiene tu sufrimiento."},{"id":"humanidad","n":"Ver a la persona, no solo la ofensa","dim":"b","dur":10,"obj":"Ampliar la imagen de quien te dañó para comprender sin justificar.","desc":"Enright y Worthington incluyen la empatía y la «replanteamiento» de la persona como pasos centrales.","pasos":["Escribe tres datos de la historia o las circunstancias de esa persona.","Escribe qué heridas o limitaciones podían influir en su conducta.","Escribe: «Comprendo que…, y aun así no estuvo bien que…»."],"preguntas":["Lo que sé de su historia:","Comprendo que… y aun así…"],"resultado":"Pasar de ver un enemigo a ver a una persona limitada que te dañó.","precaucion":"Si es alguien que te sigue dañando, prioriza tus límites antes que la empatía."},{"id":"sindisculpa","n":"Aceptar que no habrá disculpa","dim":"b","dur":10,"obj":"Dejar de esperar la disculpa o la explicación del otro para recuperar tu paz.","desc":"Mientras esperas la disculpa, tu tranquilidad depende del otro. Aquí escribes la disculpa que necesitabas.","pasos":["Escribe la disculpa que te habría gustado recibir.","Léela despacio.","Escribe: «Puede que nunca la reciba. Mi paz no depende de ello»."],"preguntas":["La disculpa que necesitaba:"],"resultado":"Recuperar la sensación de que tu bienestar depende de ti.","precaucion":"Puede traer tristeza; es parte del proceso."},{"id":"diario","n":"Registro de rumiación","dim":"t","dur":3,"obj":"Medir cuántas veces vuelve el recuerdo y qué lo dispara.","desc":"Observar la rumiación es el primer paso para reducirla.","pasos":["Cada vez que vuelva el pensamiento, anota la hora y qué lo disparó.","Por la noche, cuenta cuántas veces apareció.","Busca patrones: lugares, personas, momentos del día."],"preguntas":["Veces hoy y qué lo disparó:"],"resultado":"Conocer tus disparadores para prepararte ante ellos.","precaucion":"Si las vueltas son constantes y te impiden dormir o trabajar, consulta con un profesional."},{"id":"decidir","n":"Decidir sobre la relación","dim":"b","dur":15,"obj":"Decidir libremente si mantienes, cambias o terminas una relación.","desc":"Perdonar y reconciliarse son decisiones distintas. Esta se toma con la cabeza fría.","pasos":["Escribe qué te aporta la relación y qué te cuesta.","Escribe si la otra persona ha reconocido el daño y ha cambiado.","Elige una opción: mantener, mantener con límites, distanciarte o terminar.","Escribe el primer paso."],"preguntas":["Lo que aporta y lo que cuesta:","Mi decisión:","Primer paso:"],"resultado":"Una decisión propia, no dictada por la culpa ni por el rencor.","precaucion":"Nunca es recomendable retomar una relación en la que corres peligro."}];
var PDM_MED = [{"id":"m1","n":"Perdonarme a mí","min":12,"obj":"Tratarte con compasión ante un error del pasado, sin negarlo ni castigarte.","fund":"Basada en la autocompasión de Kristin Neff y en la terapia centrada en la compasión de Paul Gilbert. Hay investigación que asocia la autocompasión con menos autocrítica y rumiación.","prep":"Siéntate cómodo en un lugar tranquilo. Elige un error de intensidad moderada, no el más doloroso. Puedes parar cuando quieras.","guion":[{"t":"Cierra los ojos o deja la mirada baja. Respira despacio tres veces y nota el apoyo del cuerpo en la silla.","s":45},{"t":"Trae a la mente el error que has elegido. No hace falta revivirlo con detalle; basta con recordarlo. Nota qué sientes y dónde lo notas en el cuerpo.","s":60},{"t":"Reconoce en silencio: «Esto me duele. Me equivoqué y me importa». Deja que la emoción esté, sin empujarla.","s":60},{"t":"Recuerda que equivocarse es humano. Millones de personas han sentido esta misma culpa. No estás solo en esto.","s":60},{"t":"Imagina a tu yo de entonces. Mira lo que vivía, lo que sabía y lo que no. Si puedes, míralo con la misma comprensión que tendrías con un amigo.","s":75},{"t":"Pon una mano en el pecho. Dite despacio: «Que pueda asumir mi responsabilidad sin castigarme. Que pueda aprender. Que pueda tratarme con amabilidad».","s":75},{"t":"Pregúntate: ¿hay algo que pueda reparar? No hace falta responder ahora; deja que la pregunta repose.","s":60},{"t":"Vuelve a la respiración. Nota cómo está ahora el cuerpo. Mueve los dedos y, cuando quieras, abre los ojos.","s":45}],"reflex":["¿Qué sentí al hablarme con amabilidad?","¿Hay algo que pueda reparar?"],"frases":["Me equivoqué, y no soy solo mi error.","Puedo asumir mi responsabilidad sin castigarme.","Hoy sé cosas que entonces no sabía."],"cierre":"Bebe agua y anota una frase de lo que te llevas. Si ha aparecido mucho malestar, haz algo que te calme (caminar, hablar con alguien)."},{"id":"m2","n":"Perdonar a otra persona","min":15,"obj":"Reducir el resentimiento hacia alguien que te hizo daño, comprendiendo sin justificar y manteniendo tus límites.","fund":"Inspirada en el modelo REACH de Worthington y en la meditación de bondad amorosa (metta) de la tradición budista. La bondad amorosa tiene investigación sobre emociones positivas; las frases de buenos deseos son una práctica espiritual, no un tratamiento.","prep":"Elige a alguien que te haya dañado de forma moderada. No elijas a quien te maltrató o abusó de ti para esta práctica. Puedes parar en cualquier momento.","guion":[{"t":"Respira despacio. Siente los pies en el suelo y el peso del cuerpo. Estás a salvo, aquí y ahora.","s":45},{"t":"Empieza por ti. Dite: «Que esté en paz. Que me libere del sufrimiento». Repítelo dos veces.","s":60},{"t":"Trae a la mente a la persona, a una distancia cómoda, como si la vieras lejos. Si te incomoda, imagínala aún más lejos o detrás de un cristal.","s":60},{"t":"Recuerda lo que ocurrió sin entrar en detalles. Reconoce: «Me hiciste daño. Me dolió». Tu dolor es válido.","s":60},{"t":"Ahora mira a esa persona con más perspectiva. ¿Qué miedos, heridas o limitaciones podía tener? No para justificarla, sino para ver a una persona completa.","s":75},{"t":"Recuerda una vez en que tú hiciste daño a alguien y fuiste perdonado. Nota cómo te sentiste.","s":60},{"t":"Si te sientes preparado, dile en silencio: «Elijo no cargar más con este rencor. Mantengo mis límites. Que puedas encontrar tu camino». Si no estás preparado, dite: «Todavía no, y está bien».","s":75},{"t":"Deja ir la imagen de la persona. Vuelve a ti: «Que esté en paz. Que esté a salvo».","s":45},{"t":"Respira tres veces. Nota el cuerpo. Abre los ojos cuando quieras.","s":30}],"reflex":["¿Cómo cambió lo que siento al ver a la persona completa?","¿Qué límite quiero mantener?"],"frases":["Comprendo, y no justifico.","Mi paz no depende de su disculpa.","Puedo perdonar y mantener mis límites."],"cierre":"Anota cómo está tu resentimiento del 0 al 10. No esperes que desaparezca en una sesión: el perdón emocional lleva tiempo."},{"id":"m3","n":"Soltar el resentimiento y el dolor","min":10,"obj":"Relacionarte de otra manera con los pensamientos y emociones que mantienen vivo el dolor.","fund":"Basada en la atención plena (mindfulness) y en la defusión de la terapia de aceptación y compromiso. La investigación asocia el mindfulness con menos rumiación.","prep":"No necesitas elegir un recuerdo concreto. Trabajarás con lo que aparezca, a una intensidad tolerable.","guion":[{"t":"Siéntate con la espalda recta y relajada. Lleva la atención a la respiración, sin cambiarla.","s":60},{"t":"Deja que aparezca un pensamiento relacionado con lo que te dolió. Obsérvalo como si fuera una frase escrita en una pantalla.","s":60},{"t":"Añádele delante: «Estoy teniendo el pensamiento de que…». Nota cómo cambia un poco la distancia.","s":60},{"t":"Busca en el cuerpo dónde está la emoción: pecho, garganta, estómago. Respira hacia esa zona, como si le hicieras espacio.","s":75},{"t":"Imagina que tus pensamientos son hojas que caen en un río. Pon cada pensamiento sobre una hoja y deja que el agua se la lleve. Si vuelve, déjalo en otra hoja.","s":90},{"t":"Si aparece mucho malestar, abre los ojos, mira a tu alrededor y nombra cinco cosas que ves. Puedes volver o terminar aquí.","s":30},{"t":"Vuelve a la respiración. Dite: «Los pensamientos van y vienen. Yo no soy mis pensamientos».","s":45},{"t":"Estira el cuerpo y abre los ojos.","s":20}],"reflex":["¿Qué pensamiento apareció más?","¿Cambió algo al verlo como un pensamiento?"],"frases":["Estoy teniendo el pensamiento de que…","No tengo que seguir cada pensamiento.","Puedo sentir sin quedarme atrapado."],"cierre":"Haz una actividad que te conecte con el presente: caminar, ducharte, cocinar con atención."},{"id":"m4","n":"Aceptar el pasado","min":12,"obj":"Dejar de luchar contra lo que ocurrió y no dependía de ti, y abrir espacio a lo que puedes elegir hoy.","fund":"Inspirada en la aceptación de la terapia de aceptación y compromiso, en la dicotomía del control de Epicteto y en la presencia de Eckhart Tolle (esto último, enseñanza espiritual).","prep":"Piensa en una situación que no podías controlar (una pérdida, un cambio, una oportunidad que no llegó). Elige algo que puedas sostener.","guion":[{"t":"Respira despacio. Nota los sonidos a tu alrededor y la temperatura del aire. Estás en el presente.","s":45},{"t":"Trae a la mente la situación. Reconoce: «Esto ocurrió. Ojalá no hubiera sido así».","s":60},{"t":"Nota la lucha: los «debería», el deseo de que fuera distinto. Obsérvala sin juzgarla; es comprensible.","s":60},{"t":"Imagina que sostienes esa situación entre las manos. Siente su peso. No tienes que soltarla; solo deja de apretar un poco.","s":75},{"t":"Dite: «No puedo cambiar lo que pasó. Puedo elegir qué hago hoy».","s":45},{"t":"Imagina un día de tu vida dentro de un año en el que esto ya no decide por ti. ¿Qué estás haciendo? ¿Con quién estás?","s":90},{"t":"Elige un pequeño paso hacia esa vida que puedas dar esta semana.","s":45},{"t":"Respira tres veces y abre los ojos cuando quieras.","s":30}],"reflex":["¿Qué parte de esto acepto ya?","¿Qué paso daré esta semana?"],"frases":["Acepto lo que ocurrió; no me rindo.","El pasado no cambia; mi relación con él, sí.","Elijo qué hago hoy."],"cierre":"Anota el paso que elegiste y cuándo lo darás."}];
var PDM_PROG = {"sems":[{"n":1,"t":"Reconocimiento y comprensión","d":"Identificar experiencias, emociones, resentimientos y culpas pendientes."},{"n":2,"t":"Aceptación y responsabilidad","d":"Comprender lo sucedido, distinguir responsabilidades y trabajar las expectativas."},{"n":3,"t":"Compasión y liberación","d":"Desarrollar autocompasión, empatía y otra forma de relacionarte con los recuerdos."},{"n":4,"t":"Integración y evolución","d":"Consolidar lo aprendido, poner límites, tomar decisiones y construir una relación más sana con el pasado."}],"dias":[{"sem":1,"tema":"Qué es perdonar","conc":"Perdonar es soltar el resentimiento, no olvidar, ni justificar, ni volver a la relación. Es una opción, no una obligación.","ej":"","pregs":["¿Qué creía que significaba perdonar?","¿Qué me frenaba de esa idea?"],"accion":"Lee en Descripción las preguntas frecuentes y lo que el perdón no es.","min":10},{"sem":1,"tema":"Mi mapa de perdones","conc":"Antes de trabajar el perdón conviene saber qué hay pendiente: hacia ti, hacia otros y hacia la vida.","ej":"","pregs":["¿A quién siento que todavía no he perdonado?","¿De qué me culpo todavía?"],"accion":"Registra en «Registro» al menos dos experiencias, empezando por las menos intensas.","min":15},{"sem":1,"tema":"Reconocer el dolor","conc":"Nombrar lo que duele reduce su carga. No se puede soltar lo que no se ha mirado.","ej":"reconocer","pregs":["¿Qué fue exactamente lo que me dolió?"],"accion":"Haz el ejercicio con un perdón de intensidad media.","min":10},{"sem":1,"tema":"Las emociones que quedan","conc":"Debajo del enfado suele haber tristeza, miedo o humillación. Todas son legítimas.","ej":"","pregs":["¿Qué emoción hay debajo de mi enfado?"],"accion":"Marca en tu perdón las emociones que siguen presentes y su intensidad.","min":8},{"sem":1,"tema":"El coste del rencor","conc":"El resentimiento consume tiempo, energía y salud. Verlo ayuda a decidir si quieres seguir cargándolo.","ej":"enright","pregs":["¿Qué me está costando esto?"],"accion":"Haz el ejercicio «Descubrir el coste del rencor».","min":12},{"sem":1,"tema":"Cuánto le doy vueltas","conc":"La rumiación mantiene vivo el dolor. Medirla es el primer paso para reducirla.","ej":"diario","pregs":["¿Qué dispara el recuerdo?"],"accion":"Anota hoy cada vez que vuelva el pensamiento.","min":5},{"sem":1,"tema":"Evaluación inicial","conc":"Medimos tu punto de partida en nueve aspectos. Avanzar no es dejar de sentir: es dejar de estar atrapado.","ej":"","pregs":["¿Qué he descubierto esta semana?"],"accion":"Haz tu evaluación inicial en Biblioteca › Evaluación.","min":10},{"sem":2,"tema":"Hechos e interpretaciones","conc":"Los hechos duelen, pero lo que nos contamos sobre ellos puede multiplicar el dolor (Epicteto, Beck).","ej":"hechos","pregs":["¿Qué parte es hecho y qué parte es interpretación?"],"accion":"Haz el ejercicio con el perdón que más te pesa.","min":12},{"sem":2,"tema":"Lo que esperaba","conc":"El dolor nace muchas veces de la distancia entre lo que esperábamos y lo que ocurrió.","ej":"expectativas","pregs":["¿Qué necesidad mía no fue atendida?"],"accion":"Haz el ejercicio «Reconocer las expectativas».","min":10},{"sem":2,"tema":"Lo que dependía de mí","conc":"Poner cada parte del peso en su sitio: ni cargar con todo ni negar tu parte.","ej":"control","pregs":["¿Qué depende de mí hoy?"],"accion":"Haz el ejercicio de las tres columnas.","min":12},{"sem":2,"tema":"Culpa o vergüenza","conc":"La culpa dice «hice algo mal» y empuja a reparar. La vergüenza dice «soy malo» y empuja a esconderse.","ej":"culpa","pregs":["¿Qué me digo sobre lo que hice?"],"accion":"Reescribe una frase de vergüenza en frase de culpa sana.","min":10},{"sem":2,"tema":"Reparar","conc":"La responsabilidad auténtica busca reparar el daño; el autocastigo no repara nada.","ej":"reparar","pregs":["¿Qué reparación sería útil para la otra persona?"],"accion":"Haz tu plan de reparación (o una reparación simbólica).","min":15},{"sem":2,"tema":"Aceptar no es resignarse","conc":"Aceptar es reconocer la realidad para actuar desde ella; resignarse es dejar de actuar.","ej":"aceptarresignar","pregs":["¿Qué acepto y qué puedo cambiar?"],"accion":"Elige una acción pequeña para esta semana.","min":10},{"sem":2,"tema":"Los «debería»","conc":"Luchar mentalmente contra lo que ya pasó prolonga el sufrimiento.","ej":"deberia","pregs":["¿Qué «debería» me repito más?"],"accion":"Haz el ejercicio y escucha la meditación «Aceptar el pasado».","min":20},{"sem":3,"tema":"Autocompasión","conc":"Tratarte con comprensión no te vuelve irresponsable: te ayuda a mirar el error y cambiar (Neff).","ej":"autocompasion","pregs":["¿Qué me diría alguien que me quiere?"],"accion":"Haz la pausa de autocompasión dos veces hoy.","min":10},{"sem":3,"tema":"Perdonarme","conc":"Puedes reconocer el error, reparar y, aun así, dejar de condenarte.","ej":"m1","pregs":["¿Qué sentí al hablarme con amabilidad?"],"accion":"Escucha la meditación «Perdonarme a mí».","min":12},{"sem":3,"tema":"Quien fui","conc":"Tomaste decisiones con lo que sabías y tenías entonces.","ej":"quienfui","pregs":["¿Qué comprendo hoy de quien fui?"],"accion":"Escribe la carta a quien fuiste.","min":15},{"sem":3,"tema":"Ver a la persona completa","conc":"Comprender las circunstancias del otro no es justificarle: es ver a una persona, no solo una ofensa.","ej":"humanidad","pregs":["Comprendo que… y aun así…"],"accion":"Haz el ejercicio con alguien que te dañó de forma moderada.","min":10},{"sem":3,"tema":"El modelo REACH","conc":"Recordar, empatizar, recordar que te perdonaron, comprometerte y mantenerlo (Worthington).","ej":"reach","pregs":["¿Qué compromiso hago hoy?"],"accion":"Recorre los cinco pasos con una ofensa concreta.","min":25},{"sem":3,"tema":"Perdonar a otro","conc":"El perdón decisional puede ocurrir hoy; el emocional llega con el tiempo.","ej":"m2","pregs":["¿Cómo está mi resentimiento ahora?"],"accion":"Escucha la meditación «Perdonar a otra persona».","min":15},{"sem":3,"tema":"Soltar el resentimiento","conc":"No tienes que creerte cada pensamiento ni seguir cada recuerdo.","ej":"resentimiento","pregs":["¿Qué frase me repito más?"],"accion":"Haz el ejercicio y la meditación «Soltar el resentimiento».","min":20},{"sem":4,"tema":"La carta de liberación","conc":"Escribir lo que sientes ayuda a ordenarlo (Pennebaker).","ej":"carta","pregs":["¿Qué necesitaba decir?"],"accion":"Escribe tu carta. No hace falta enviarla.","min":20},{"sem":4,"tema":"Sin disculpa","conc":"Tu paz no puede depender de que el otro se disculpe.","ej":"sindisculpa","pregs":["¿Qué disculpa necesitaba?"],"accion":"Escribe la disculpa que te habría gustado recibir.","min":10},{"sem":4,"tema":"Mis límites","conc":"Perdonar no es exponerse de nuevo al daño. Los límites hacen posible el perdón.","ej":"limites","pregs":["¿Qué no volveré a permitir?"],"accion":"Define un límite y tu primera decisión.","min":15},{"sem":4,"tema":"Decidir sobre la relación","conc":"Perdonar y reconciliarse son decisiones distintas.","ej":"decidir","pregs":["¿Qué relación quiero tener con esa persona?"],"accion":"Toma una decisión y escribe el primer paso.","min":15},{"sem":4,"tema":"La pérdida","conc":"Algunas heridas son pérdidas que necesitan duelo.","ej":"duelo","pregs":["¿Qué quiero conservar?"],"accion":"Haz el ejercicio «Nombrar la pérdida».","min":15},{"sem":4,"tema":"El aprendizaje","conc":"Reconocer lo aprendido integra la experiencia, sin obligarte a agradecer el daño.","ej":"aprendizaje","pregs":["¿Qué haría distinto hoy?"],"accion":"Haz el ejercicio «Lo que aprendí».","min":10},{"sem":4,"tema":"El sentido","conc":"Podemos elegir nuestra actitud ante lo que no podemos cambiar (Frankl). No es obligatorio encontrar un sentido.","ej":"sentido","pregs":["¿Qué me importa más ahora?"],"accion":"Haz el ejercicio y escribe una frase de lo que te llevas.","min":12},{"sem":4,"tema":"Liberación consciente","conc":"El pasado no cambia; tu relación con él, sí (Arendt: el perdón permite comenzar de nuevo).","ej":"liberacion","pregs":["¿Qué elijo hacer hoy que no decida el pasado?"],"accion":"Haz la práctica y realiza esa acción.","min":10},{"sem":4,"tema":"Evaluación final","conc":"Compara con tu punto de partida. Avanzar no es no sentir nada: es que el pasado decida menos tu presente.","ej":"","pregs":["¿Qué ha cambiado en estos 30 días?","¿Qué quiero seguir trabajando?"],"accion":"Haz la evaluación final en Biblioteca › Evaluación y revisa tu Registro.","min":15}]};
/* Programa de 300 días: diez etapas de 30 días (cuatro fases cada una) sobre la base de 30 días.
   Cada etapa pone el foco en un tipo de perdón; el primer día la presenta, el 7 revisa la semana
   y el 30 es una evaluación de seguimiento (la del día 300, la final). */
(function(){
  var base = PDM_PROG.dias.slice(0, 30), bs = PDM_PROG.sems.slice(0, 4), sems = [], dias = [];
  var E = [
    ["Tu primer perdón", "Aprendes el método completo con algo de intensidad tolerable.", ""],
    ["Perdonarte a ti", "Aplicas el método a algo de lo que todavía te culpas.", "Elige en Registro algo de lo que te culpas y rellena su ficha."],
    ["Perdonar a otros", "Trabajas el daño que te hizo otra persona, comprendiendo sin justificar.", "Elige en Registro a una persona a la que te cuesta perdonar."],
    ["Aceptar la vida", "Trabajas algo que ocurrió y no dependía de ti: una pérdida, un fracaso o un cambio.", "Elige en Registro algo de la vida que te cuesta aceptar."],
    ["Lo que más pesa", "Vuelves a lo que todavía tiene más intensidad, con lo aprendido hasta ahora.", "Mira en Registro qué sigue pesando más y elígelo para esta etapa."],
    ["Límites y relaciones", "Te centras en los límites que te protegen y en qué relación quieres tener.", "Elige en Registro una relación en la que necesitas poner límites."],
    ["Lo que viene de lejos", "Miras experiencias antiguas, de la familia o de otras épocas, que todavía influyen.", "Elige en Registro algo antiguo que todavía influye en ti. Si es muy doloroso, hazlo acompañado."],
    ["Compasión", "Profundizas en la compasión hacia ti y la comprensión hacia los demás.", "Elige en Registro el perdón en el que más te cuesta sentir compasión."],
    ["Consolidar", "Repasas todo tu Registro y afianzas lo que ya has soltado.", "Relee tu Registro y marca en qué punto está cada perdón."],
    ["Integrar y seguir", "Conviertes lo aprendido en una forma de vivir y preparas cómo seguir.", "Relee tu Registro y elige qué prácticas quieres mantener."]
  ];
  E.forEach(function(cy, ci){
    bs.forEach(function(s0){ sems.push({n:ci*4+s0.n, t:s0.t, d:s0.d, ciclo:ci+1, ct:"Etapa "+(ci+1)+": "+cy[0]}); });
    base.forEach(function(d0, i){
      var x = JSON.parse(JSON.stringify(d0)); x.sem = ci*4+d0.sem;
      if(ci>0 && i===0){ x.tema = "Etapa "+(ci+1)+": "+cy[0]; x.ej = ""; x.conc = cy[1]+" Usas el mismo método que en la primera etapa.";
        x.pregs = ["¿Qué quiero trabajar en esta etapa?", "¿Qué he aprendido en la etapa anterior?"]; x.accion = cy[2]; }
      else if(ci>0 && i===6){ x.tema = "Revisión de la semana"; x.ej = ""; x.conc = "Mirar atrás una semana ayuda a ver cambios que en el día a día no se notan.";
        x.pregs = ["¿Qué ha cambiado esta semana?"]; x.accion = "Compara en Registro cuánto te pesa hoy con hace una semana."; }
      else if(ci===9 && i===28){ x.tema = "Mi plan para seguir"; x.ej = ""; x.conc = "Terminar el programa no es dejar de practicar. Elegir pocas prácticas y mantenerlas es lo que sostiene el cambio.";
        x.pregs = ["¿Qué prácticas mantendré después de los 300 días?"]; x.accion = "Escribe las dos o tres prácticas que vas a mantener."; }
      else if(i===29 && ci<9){ x.tema = "Evaluación de seguimiento"; x.ej = ""; x.conc = "Mide cómo vas en los nueve aspectos y compáralo con tu punto de partida. Perdonar es un proceso con altibajos.";
        x.pregs = ["¿Qué ha cambiado en esta etapa?", "¿Qué quiero trabajar en la siguiente?"]; x.accion = "Haz una evaluación en Biblioteca › Evaluación."; }
      else if(i===29 && ci===9){ x.pregs = ["¿Qué ha cambiado en estos 300 días?", "¿Qué quiero seguir practicando?"]; }
      else if(ci>0 && x.conc){ x.conc = "Con lo que trabajas en esta etapa: "+x.conc.charAt(0).toLowerCase()+x.conc.slice(1); }
      dias.push(x);
    });
  });
  PDM_PROG.sems = sems; PDM_PROG.dias = dias;
})();
var PDM_EJ_IDX = {}; PDM_EJ.forEach(function(e){ PDM_EJ_IDX[e.id] = e; });
var PDM_MED_IDX = {}; PDM_MED.forEach(function(m){ PDM_MED_IDX[m.id] = m; m.min = Math.max(1, Math.round(m.guion.reduce(function(t, g){ return t+g.s; }, 0)/60)); });
var PDM_DIM_T = {t:"Todas", a:"A ti", b:"A otros", c:"La vida"};
var PDM_VUELTAS = ["Nada","Pocas veces","Varias veces","Muchas veces"];
var PDM_ESTADOS = [["activa","Me pesa"],["trabajando","La estoy trabajando"],["liberada","Ya no me ata"]];
var PDM_REF_T = {f:["Filosofía","is-f"], c:["Investigación","is-c"], e:["Espiritual","is-e"], o:["Divulgación","is-o"]};
var PDM_INICIO_CARDS = [
  {id:"descripcion", label:"Descripción", icon:"info", color:"#D3C5F1"},
  {id:"actividades", label:"Meditaciones", icon:"play", color:"#BFA9EA"},
  {id:"heridas", label:"Registro", icon:"heart", color:"#A98BE0"},
  {id:"hoy", label:"Tareas diarias", icon:"edit", color:"#8E6AD6"},
  {id:"ejercicios", label:"Ejercicios", icon:"book", color:"#7A56C8"},
  {id:"resultados", label:"Resultados", icon:"trophy", color:"#432A86"}
];

/* ---- Datos ---- */
function pdmMem(){
  var m = state.perdonMod = state.perdonMod || {};
  if(!Array.isArray(m.heridas)) m.heridas = [];
  if(!Array.isArray(m.ejs)) m.ejs = [];
  if(!Array.isArray(m.evals)) m.evals = [];
  if(!m.meds || typeof m.meds!=="object") m.meds = {};
  if(!m.prog || typeof m.prog!=="object") m.prog = {start:null, days:{}};
  m.prog.days = m.prog.days || {};
  return m;
}
function pdmPersist(){
  var m = pdmMem(); m.updatedAt = nowISO();
  state.perdonModLocalAt = Date.now();
  if(state.db) uDoc("config/perdon").set(JSON.parse(JSON.stringify(m))).catch(function(x){ console.error("perdon write failed", x); });
}
var pdmPersistSoon = (function(){ var d = debounce(pdmPersist, 450); return function(){ state.perdonModLocalAt = Date.now(); d(); }; })();
function pdmUid(){ return "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function pdmHerida(id){ return pdmMem().heridas.find(function(h){ return h.id===id; }); }
function pdmIntNow(h){ var l = h.log && h.log.length ? h.log[h.log.length-1] : null; return l ? l.int : h.int; }
function pdmIntCol(v){ return v>=8 ? "#c0473a" : v>=6 ? "#d9822b" : v>=4 ? "#c9a227" : v>=2 ? "#4f9a5f" : "#2f7d4f"; }
function pdmScoreCol(v){ return v>=9 ? "#2f7d4f" : v>=7 ? "#4f9a5f" : v>=5 ? "#c9a227" : v>=3 ? "#d9822b" : "#c0473a"; }
function pdmNeedsProf(h){ return !!(h.prof || pdmIntNow(h)>=9); }
function pdmProgActive(){ return !!pdmMem().prog.start; }
function pdmAvail(){ var s = pdmMem().prog.start; return s ? Math.max(1, Math.min(PDM_N, fzDaysAgo(s)+1)) : 0; }
function pdmDoneCount(){ var d = pdmMem().prog.days; return Object.keys(d).filter(function(k){ return d[k] && d[k].done; }).length; }
function pdmCurDay(){
  var d = pdmMem().prog.days, av = pdmAvail();
  for(var n=1; n<=PDM_N; n++){ if(!(d[n] && d[n].done)) return n<=av ? n : -n; }
  return PDM_N+1;
}
function pdmDiasCount(){
  var days = {}, m = pdmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.heridas.forEach(function(h){ (h.log||[]).forEach(function(l){ if(l.vueltas!==undefined) days[l.date] = 1; }); });
  return Object.keys(days).length;
}
function pdmStreak(){
  var days = {}, m = pdmMem();
  m.ejs.forEach(function(e){ days[e.date] = 1; });
  Object.keys(m.prog.days).forEach(function(k){ var x = m.prog.days[k]; if(x && x.done && x.date) days[x.date] = 1; });
  m.heridas.forEach(function(h){ (h.log||[]).forEach(function(l){ days[l.date] = 1; }); });
  var n = 0, d = fzToday(); if(!days[d]) d = toISO(new Date(Date.parse(d+"T00:00")-864e5));
  while(days[d]){ n++; d = toISO(new Date(Date.parse(d+"T00:00")-864e5)); }
  return n;
}
function pdmBandText(dim, v){ return dim.b[Math.min(4, Math.floor((v-1)/2))]; }

/* ---- Cabecera ---- */
function pdmView(){
  var v = diarioModuleView();
  if(v==="actividad") v = "actividades";
  if(v==="registro") v = "heridas";
  if(v==="consolidado") v = "resultados";
  if(v!=="comunidad" && PDM_TABS.every(function(t){ return t.id!==v; })) v = "inicio";
  return v;
}
function pdmTabLabel(id){ var t = PDM_TABS.find(function(x){ return x.id===id; }); return t ? t.label : ""; }
function pdmHeadHTML(view){
  var inAn = PDM_ANALISIS.indexOf(view)>=0;
  var where = view==="inicio" || view==="comunidad" ? '' : ' · '+(inAn ? 'Biblioteca › ' : '')+esc(pdmTabLabel(view));
  function tab(t){ return '<button type="button" class="text-tab'+(view===t.id?' active':'')+'" data-diario-module-tab="'+t.id+'" role="tab" aria-selected="'+(view===t.id)+'">'+esc(t.label)+'</button>'; }
  var main = PDM_TABS.filter(function(t){ return PDM_ANALISIS.indexOf(t.id)<0; }).map(tab).join('');
  var dd = '<div class="fz-dd'+(inAn?' is-active':'')+'">'+
      '<button type="button" class="text-tab fz-dd-btn'+(inAn?' active':'')+'" data-fz-dd aria-haspopup="true" aria-expanded="false">Biblioteca '+iconSVG('chevronDown',13)+'</button>'+
      '<div class="fz-dd-menu" role="menu">'+PDM_ANALISIS.map(function(id){
        return '<button type="button" role="menuitem" class="fz-dd-item'+(view===id?' is-on':'')+'" data-diario-module-tab="'+id+'">'+esc(pdmTabLabel(id))+'</button>';
      }).join('')+'</div>'+
    '</div>';
  return '<div class="card icp-greeting-card">'+
    '<div class="row between" style="align-items:flex-start;gap:14px;">'+
      '<div><h1 class="icp-greeting-title">Hola, '+esc(profileDisplayName())+'</h1>'+
        '<p class="sub fz-where" style="margin:6px 0 0;">Estás en <b>Perdón</b>'+where+'</p></div>'+
      '<div class="row" style="gap:8px;align-items:center;flex:none;">'+
        '<button type="button" class="icp-head-cta-info icp-comunidad-btn" data-diario-module-tab="comunidad" aria-label="Comunidad" title="Comunidad">'+iconSVG('users',14)+'</button>'+
        '<span class="icp-streak-pill">'+iconSVG('flame',14)+'<span>'+tvDaysLabel(diarioStreakDays())+' de racha</span></span>'+
      '</div>'+
    '</div>'+
    '<div class="text-tabs val-tabs fz-tabs" style="padding:0;margin-top:18px;" role="tablist" aria-label="Perdón">'+main+dd+'</div>'+
  '</div>';
}
function pdmKpisHTML(){
  var m = pdmMem();
  return '<div class="val-kpis fz-kpis">'+
    '<div><b>'+pdmStreak()+'</b><span>días seguidos</span></div>'+
    '<div><b>'+m.heridas.length+'</b><span>perdones registrados</span></div>'+
    '<div><b>'+m.ejs.length+'</b><span>ejercicios hechos</span></div>'+
    '<div><b>'+m.evals.length+'</b><span>'+(m.evals.length===1?'test hecho':'tests hechos')+'</span></div>'+
  '</div>';
}
function pdmSupportHTML(title){
  return '<section class="card em-support"><h3>'+esc(title || 'No tienes que hacerlo solo')+'</h3><p>Algunas heridas, sobre todo si hubo trauma, abuso o violencia, no se trabajan bien solo con ejercicios. Un psicólogo puede acompañarte con seguridad. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). Si sufres violencia de género, al <b>016</b>. En una emergencia, al <b>112</b>.</p></section>';
}
function pdmRefsHTML(refs){ return '<div class="vd-refs">'+refs.map(function(r){ return '<div><span class="vd-ref '+PDM_REF_T[r[1]][1]+'">'+esc(PDM_REF_T[r[1]][0])+'</span> '+esc(r[0])+'</div>'; }).join('')+'</div>'; }

/* ---- Inicio ---- */
function pdmInicioCardsHTML(){
  var m = pdmMem(), n = m.heridas.length, hoy = fzToday();
  var lib = m.heridas.filter(function(h){ return h.estado==="liberada"; }).length;
  var hoyOk = m.heridas.some(function(h){ return (h.log||[]).some(function(l){ return l.date===hoy && l.vueltas!==undefined; }); });
  var st = pdmStreak(), mc = perdonIcpMeds().reduce(function(t, g){ return t+(((state.icpMeditationCounts||{})[g.id]||{}).count||0); }, 0);
  var IMG = "dev/Assets/Perdon.jpg", IMG2 = "dev/Assets/PerdonIcp.webp";
  return dccNavCardsHTML([
    {id:"descripcion", title:"Descripción", cover:"Soltar es libertad", img:IMG, pos:"30% 40%", bg:"#D3C5F1",
      meta:"Cómo funciona el sistema", pct:n?100:0, k:"Paso 1", t:"Entiende qué es perdonar", s:"5 min de lectura", foot:"Empieza aquí si es tu primera vez"},
    {id:"actividades", title:"Meditaciones", cover:"4 meditaciones", img:IMG2, pos:"62% 42%", bg:"#B79CEA",
      meta:"Meditaciones guiadas", pct:null, k:"Paso 2", t:"Elige una meditación", s:mc ? ('Hechas '+mc+(mc===1?' vez':' veces')) : "8 a 10 min · para cualquier día", foot:"Te ayuda a mirar lo que te pesa con calma"},
    {id:"heridas", title:"Registro", cover:"Mis perdones", img:IMG, pos:"50% 50%", bg:"#A98BE0",
      meta:n ? (n+(n===1?' perdón en trabajo':' perdones en trabajo')) : 'Aún sin perdones', pct:n?Math.round(lib*100/n):0, k:"Paso 3", t:n ? "Revisa tus perdones" : "Registra tu primer perdón", s:n ? (lib+' de '+n+' ya no te atan') : 'Empieza por lo menos intenso', foot:"Lo que registres aquí pasa a Tareas diarias"},
    {id:"hoy", title:"Tareas diarias", cover:"Hoy cuenta", img:IMG2, pos:"40% 60%", bg:"#8E6AD6",
      meta:st ? ('Racha de '+st+(st===1?' día':' días')) : 'Sin racha todavía', pct:hoyOk?100:0, k:"Paso 4", t:hoyOk ? "Hoy ya anotaste" : "Haz tu registro de hoy", s:"2 a 5 min al día", foot:hoyOk ? "Vuelve mañana para seguir la racha" : "Cuánto te pesa hoy y cuántas vueltas le das"},
    {id:"ejercicios", title:"Ejercicios", cover:"24 ejercicios", img:IMG, pos:"70% 45%", bg:"#7A56C8",
      meta:"Paso a paso", pct:null, k:"Explora", t:"Elige un ejercicio", s:m.ejs.length+(m.ejs.length===1?' hecho':' hechos'), foot:"Para ti, para otros y para la vida"},
    {id:"evaluacion", title:"Test", cover:"Nueve aspectos", img:IMG2, pos:"80% 50%", bg:"#6A47B8",
      meta:m.evals.length ? (m.evals.length+(m.evals.length===1?' test hecho':' tests hechos')) : 'Sin hacer', pct:m.evals.length?100:0, k:"Mide", t:m.evals.length ? "Repite el test" : "Haz tu test inicial", s:"3 min · 9 aspectos del 1 al 10", foot:"Para ver tu avance con el tiempo"},
    {id:"resultados", title:"Resultados", cover:"Tu evolución", img:IMG, pos:"50% 75%", bg:"#432A86",
      meta:lib ? (lib+(lib===1?' perdón liberado':' perdones liberados')) : 'Se llena con tus registros', pct:n?Math.round(lib*100/n):0, k:"Mira", t:"Cómo vas avanzando", s:m.evals.length+(m.evals.length===1?' test':' tests'), foot:"Los datos salen de tu Registro y Tareas diarias"}
  ]);
}
function pdmInicioHTML(){
  var m = pdmMem(), cards = pdmInicioCardsHTML();
  var next = !m.heridas.length ? {t:'Empieza por «Registro»', d:'Registra lo que todavía te pesa: algo de lo que te culpas, alguien a quien no has perdonado o algo de la vida que te cuesta aceptar. Empieza por lo menos intenso.', go:'heridas', b:'Registrar un perdón'}
    : !m.evals.length ? {t:'Haz tu test inicial', d:'Nueve aspectos del 1 al 10, en unos 3 minutos. Te servirá de punto de partida para ver tu avance.', go:'evaluacion', b:'Hacer el test'}
    : null;
  return diarioInicioCarouselHTML(cards, "perdon")+
    '<div class="val-page fz-page pdm-page">'+(next ? '<section class="card fz-next">'+
      '<div class="fz-next-t"><h3>'+esc(next.t)+'</h3><p class="sub">'+esc(next.d)+'</p></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+next.go+'">'+esc(next.b)+'</button>'+
    '</section>' : '')+
    '<section class="card">'+pdmKpisHTML()+'</section></div>';
}

/* ---- Descripción ---- */
function pdmDescripcionHTML(){
  function step(n, t, d, go){ return '<li class="fz-step"><span class="val-step-n">'+n+'</span><div><b>'+esc(t)+'</b><p class="sub">'+esc(d)+'</p><button type="button" class="fz-link" data-diario-module-tab="'+go+'">Ir a '+esc(t)+' '+iconSVG('chevronRight',13)+'</button></div></li>'; }
  return '<section class="card val-hero">'+
      '<h2 class="val-hero-t">Que el pasado deje de decidir tu presente</h2>'+
      '<p>Perdonar no es olvidar ni justificar lo que te hicieron, ni volver con quien te dañó. Es un proceso para soltar el resentimiento, la culpa o la lucha contra lo que ya ocurrió, y recuperar tu libertad emocional. Este programa te acompaña en tres dimensiones: perdonarte, perdonar a otros y aceptar las experiencias de la vida.</p>'+
      '<div class="val-hero-stats"><div><b>24</b><span>ejercicios</span></div><div><b>4</b><span>meditaciones</span></div><div><b>9</b><span>aspectos en el test</span></div></div>'+
      '<button type="button" class="btn primary" data-diario-module-tab="'+(pdmMem().heridas.length ? 'hoy' : 'heridas')+'">'+iconSVG('play',14)+'<span>'+(pdmMem().heridas.length ? 'Seguir' : 'Empezar')+'</span></button>'+
    '</section>'+
    '<div class="val-desc-grid">'+
      '<section class="card"><h3>Qué vas a hacer</h3><ol class="fz-steps">'+
        step(1, "Registro", "Registra lo que te pesa, clasificado por tipo, intensidad, antigüedad y cuánto condiciona tu vida, y responde a siete preguntas de introspección.", "heridas")+
        step(2, "Tareas diarias", "Un registro rápido, de 2 a 5 minutos, de cuánto te pesa hoy cada perdón y cuántas vueltas le has dado.", "hoy")+
        step(3, "Ejercicios", "24 ejercicios paso a paso para perdonarte, perdonar a otros y aceptar la vida, con lo que escribas guardado en tu historial.", "ejercicios")+
        step(4, "Meditaciones", "Cuatro meditaciones guiadas: Reconocer mis heridas y emociones, Comprender y liberar lo que me duele, Perdonar a quienes me hicieron daño y Perdonarme y comenzar de nuevo.", "actividades")+
        step(5, "Test", "Nueve aspectos del 1 al 10. Hazlo al empezar y repítelo cada cierto tiempo para ver tu avance en Biblioteca › Resultados.", "evaluacion")+
      '</ol></section>'+
      '<section class="card"><h3>Lo que el perdón no es</h3><ul class="val-list">'+PDM.noes.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'+
        '<p class="sub"><b>Dos tipos de perdón.</b> '+esc(PDM.tipos.decisional)+' '+esc(PDM.tipos.emocional)+'</p></section>'+
      '<section class="card pdm-faq"><h3>Preguntas para comprender el perdón</h3>'+PDM.faq.map(function(f){ return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'; }).join('')+'</section>'+
      '<section class="card"><h3>Las tres dimensiones</h3>'+['a','b','c'].map(function(k){ var d = PDM.dims[k]; return '<div class="pdm-dimrow"><span class="pdm-dot" style="background:'+d.col+'"></span><div><b>'+esc(d.t)+'</b><p class="sub">'+esc(d.d)+'</p></div></div>'; }).join('')+
        '<button type="button" class="fz-link" data-diario-module-tab="dimensiones">Ver las fichas de desarrollo '+iconSVG('chevronRight',13)+'</button></section>'+
      '<section class="card"><h3>De dónde sale</h3><p class="sub">Distinguimos lo que tiene respaldo de investigación de lo que es filosofía, enseñanza espiritual o propuesta de divulgación. Las enseñanzas espirituales no son evidencia clínica.</p>'+pdmRefsHTML(PDM.refs)+'</section>'+
      '<section class="card"><h3>Antes de empezar</h3><ul class="val-list is-muted">'+
        '<li>Perdonar es una opción, no una obligación. Tú decides si, cuándo y a quién.</li>'+
        '<li>Empieza por experiencias de intensidad tolerable. No hace falta revivir nada doloroso.</li>'+
        '<li>Avanzar no significa dejar de sentir. Puedes avanzar mucho y seguir sintiendo tristeza o enfado a veces.</li>'+
        '<li>Ante trauma, abuso o violencia, trabaja estos perdones con un profesional. Tu seguridad va primero.</li>'+
        '<li>Si lo estás pasando mal, habla con un profesional. Si en algún momento piensas en hacerte daño, llama al <b>024</b> (gratuito, 24 horas). En una emergencia, al <b>112</b>.</li>'+
      '</ul></section>'+
    '</div>';
}

/* ---- Escalas ---- */
function pdmS11HTML(cur, act){
  var b = '';
  for(var n=0; n<=10; n++) b += '<button type="button" class="abm-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+pdmIntCol(n)+';border-color:'+pdmIntCol(n)+';':'')+'" data-pdm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="abm-s10">'+b+'</div><div class="abm-s10l"><span>0 · Nada</span><span>5 · Bastante</span><span>10 · Me desborda</span></div>';
}
function pdmS10HTML(cur, act){
  var b = '';
  for(var n=1; n<=10; n++) b += '<button type="button" class="vd-s10-b'+(cur===n?' is-on':'')+'" style="'+(cur===n?'background:'+pdmScoreCol(n)+';border-color:'+pdmScoreCol(n)+';':'')+'" data-pdm="'+act+':'+n+'" aria-pressed="'+(cur===n)+'">'+n+'</button>';
  return '<div class="vd-s10">'+b+'</div>';
}

/* ---- Hoy ---- */
function pdmHoyHTML(){
  return pdmCheckinHTML();
}
function pdmDiaHTML(n){
  var D = PDM_PROG.dias[n-1], S = PDM_PROG.sems[D.sem-1], st = pdmMem().prog.days[n] || {}, ck = state.pdmDia && state.pdmDia.n===n ? state.pdmDia : (state.pdmDia = {n:n, resp:(st.resp||[]).slice(), eval:st.eval||null, accion:!!st.accion});
  var ej = D.ej ? (PDM_EJ_IDX[D.ej] || PDM_MED_IDX[D.ej]) : null, isMed = D.ej && !!PDM_MED_IDX[D.ej];
  return '<section class="card pdm-dia"><span class="fz-stepk">Día '+n+' de '+PDM_N+' · '+esc(S.ct||'')+' · Fase: '+esc(S.t)+' · '+D.min+' min</span><h3>'+esc(D.tema)+'</h3><p>'+esc(D.conc)+'</p>'+
    (ej ? (isMed
      ? '<div class="pdm-ejlink"><span>'+iconSVG('play',15)+' <b>Meditación:</b> El perdón</span><button type="button" class="btn" data-diario-module-tab="actividades">Ir a la meditación</button></div>'
      : '<div class="pdm-ejlink"><span>'+iconSVG('edit',15)+' <b>Ejercicio:</b> '+esc(ej.n)+'</span><button type="button" class="btn" data-pdm="ej:'+D.ej+'">Hacer el ejercicio</button></div>') : '')+
    D.pregs.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-pdm-dia="'+i+'" rows="2" maxlength="800">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
    '<button type="button" class="vd-check'+(ck.accion?' is-on':'')+'" data-pdm="accion:'+n+'" aria-pressed="'+ck.accion+'"><span class="vd-box">'+(ck.accion?iconSVG('check',14):'')+'</span><span><b>Acción de hoy:</b> '+esc(D.accion)+'</span></button>'+
    '<p class="fz-q">Evaluación personal: ¿cuánto te ha ayudado el día de hoy?</p>'+pdmS10HTML(ck.eval, "diaeval")+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="diasave:'+n+'"'+(ck.eval?'':' disabled')+'>'+iconSVG('check',15)+'<span>Completar el día '+n+'</span></button>'+(ck.eval?'':'<span class="sub">Puntúa el día para completarlo</span>')+'</div>'+
  '</section>';
}
function pdmCheckinHTML(){
  var m = pdmMem(), act = m.heridas.filter(function(h){ return h.estado!=="liberada"; });
  if(!act.length) return '<section class="card"><h3>¿Cómo está hoy tu perdón?</h3><p class="sub">Cuando registres un perdón, aquí podrás anotar cada día cuánto te pesa y cuántas veces le diste vueltas.</p><button type="button" class="btn" data-pdm="nueva:0">Registrar un perdón</button></section>';
  var sel = state.pdmCk && pdmHerida(state.pdmCk.id) ? state.pdmCk : (state.pdmCk = {id:act[0].id, int:null, v:null});
  var H = pdmHerida(sel.id), hoy = fzToday(), done = (H.log||[]).find(function(l){ return l.date===hoy && l.vueltas!==undefined; });
  var h = '<section class="card"><span class="fz-stepk">Registro rápido · 30 segundos</span><h3>¿Cómo está hoy tu perdón?</h3>'+
    (act.length>1 ? '<div class="fz-chips">'+act.map(function(x){ var on = x.id===sel.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="cksel:'+x.id+'" aria-pressed="'+on+'">'+esc(pdmHeridaTitulo(x))+'</button>'; }).join('')+'</div>' : '<p class="sub"><b>'+esc(pdmHeridaTitulo(H))+'</b></p>');
  if(done && !sel.edit) return h + '<p class="em-msg">Hoy ya anotaste: te pesa <b>'+done.int+'</b> de 10 y le diste vueltas: <b>'+esc(PDM_VUELTAS[done.vueltas].toLowerCase())+'</b>.</p><button type="button" class="fz-link" data-pdm="ckedit:0">Cambiar</button></section>';
  return h + '<p class="fz-q">¿Cuánto te pesa hoy?</p>'+pdmS11HTML(sel.int, "ckint")+
    '<p class="fz-q">¿Cuántas veces le diste vueltas hoy?</p><div class="fz-pair pdm-v4">'+PDM_VUELTAS.map(function(l, i){ return '<button type="button" class="fz-pair-b'+(sel.v===i?' is-on':'')+'" data-pdm="ckv:'+i+'">'+esc(l)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="btn primary fz-mt" data-pdm="cksave:0"'+(sel.int!==null && sel.v!==null ? '' : ' disabled')+'>Guardar</button></section>';
}

/* ---- Registro (antes «Mis heridas») ---- */
function pdmHeridaTitulo(h){ return (h.quien ? h.quien+' · ' : '') + (h.tipo || PDM.dims[h.dim].t); }
function pdmHeridasHTML(){
  if(state.pdmNew) return pdmNuevaHTML();
  if(state.pdmHer && pdmHerida(state.pdmHer)) return pdmHeridaHTML(pdmHerida(state.pdmHer));
  var m = pdmMem(), h = '<section class="card"><div class="row between" style="gap:12px;flex-wrap:wrap;align-items:flex-end;"><div><h3>Registro</h3><p class="sub">Lo que todavía te pesa, hacia ti, hacia otros o hacia la vida. Empieza por lo menos intenso.</p></div><button type="button" class="btn primary" data-pdm="nueva:0">'+iconSVG('plus',15)+'<span>Nuevo perdón</span></button></div></section>';
  if(!m.heridas.length) return h + '<section class="card val-empty">'+iconSVG('heart',30)+'<h3>Aún no has registrado nada</h3><p class="sub">Piensa en algo de lo que te culpas, alguien a quien no has perdonado o algo que te cuesta aceptar.</p></section>';
  if(m.heridas.some(pdmNeedsProf)) h += pdmSupportHTML('Alguno de tus perdones merece acompañamiento');
  ['a','b','c'].forEach(function(k){
    var list = m.heridas.filter(function(x){ return x.dim===k; }); if(!list.length) return;
    var D = PDM.dims[k];
    h += '<section class="card"><div class="fz-dom"><span class="pdm-dot" style="background:'+D.col+'"></span>'+esc(D.t)+'</div><div class="fz-cap-grid">'+list.map(function(x){
      var now = pdmIntNow(x), est = PDM_ESTADOS.find(function(e){ return e[0]===(x.estado||"activa"); });
      var spark = (x.log||[]).slice(-14).map(function(l){ return '<i style="height:'+Math.max(6, l.int*10)+'%;background:'+pdmIntCol(l.int)+'"></i>'; }).join('');
      return '<button type="button" class="fz-cap vd-card" data-pdm="her:'+x.id+'"><div class="fz-cap-h"><b>'+esc(pdmHeridaTitulo(x))+'</b><span class="fz-score" style="color:'+pdmIntCol(now)+'">'+now+'</span></div>'+
        (x.que ? '<p class="sub">'+esc(x.que.length>120 ? x.que.slice(0, 118)+'…' : x.que)+'</p>' : '')+
        (spark ? '<div class="vd-spark">'+spark+'</div>' : '')+
        '<div class="fz-tags"><span class="fz-tag '+(est[0]==="liberada"?'is-fort':est[0]==="trabajando"?'is-eme':'is-des')+'">'+esc(est[1])+'</span>'+
          '<span class="fz-tag is-conf">'+esc((PDM.ant.find(function(a){ return a[0]===x.ant; })||["",""])[1])+'</span>'+
          '<span class="fz-tag is-conf">Condiciona: '+esc((PDM.rep[(x.rep||1)-1]||"").toLowerCase())+'</span>'+
          (pdmNeedsProf(x) ? '<span class="fz-tag is-des">Mejor con apoyo</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
  });
  return h;
}
function pdmNuevaHTML(){
  var n = state.pdmNew;
  var D = n.dim ? PDM.dims[n.dim] : null;
  var h = '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="nuevacancel:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card"><span class="fz-stepk">Nuevo perdón</span><h3>¿Qué te pesa?</h3><div class="pdm-dimpick">'+['a','b','c'].map(function(k){ var d = PDM.dims[k], on = n.dim===k; return '<button type="button" class="pdm-dimb'+(on?' is-on':'')+'" data-pdm="ndim:'+k+'" aria-pressed="'+on+'"><span class="pdm-dot" style="background:'+d.col+'"></span><b>'+esc(d.t)+'</b><small>'+esc(d.d)+'</small></button>'; }).join('')+'</div></section>';
  if(!D) return h;
  h += '<section class="card"><p class="fz-q">Tipo de dolor</p><div class="fz-chips">'+D.incluye.map(function(t){ var on = n.tipo===t; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="ntipo:'+esc(t)+'" aria-pressed="'+on+'">'+esc(t)+'</button>'; }).join('')+'</div>'+
    (n.dim==="b" ? '<p class="fz-q">¿Quién? (puedes poner solo una inicial)</p><input type="text" class="fz-input" id="pdm-n-quien" maxlength="60" value="'+esc(n.quien||"")+'" placeholder="Ej.: mi hermano, una expareja, M.">' : '')+
    '<p class="fz-q">¿Qué ocurrió? Solo lo esencial</p><textarea class="fz-input vd-ta" id="pdm-n-que" maxlength="600" rows="3" placeholder="Describe los hechos en pocas frases. No hace falta entrar en detalles dolorosos.">'+esc(n.que||"")+'</textarea>'+
    '<p class="fz-q">Emociones que siguen presentes</p><div class="fz-chips">'+PDM.emos.map(function(e){ var on = (n.emos||[]).indexOf(e)>=0; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="nemo:'+esc(e)+'" aria-pressed="'+on+'">'+esc(e)+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">Intensidad: ¿cuánto te pesa hoy?</p>'+pdmS11HTML(n.int===undefined?null:n.int, "nint")+
    '<p class="fz-q">Antigüedad</p><div class="fz-pair pdm-v4">'+PDM.ant.map(function(a){ return '<button type="button" class="fz-pair-b'+(n.ant===a[0]?' is-on':'')+'" data-pdm="nant:'+a[0]+'">'+esc(a[1])+'</button>'; }).join('')+'</div>'+
    '<p class="fz-q">¿Cuánto condiciona tu vida hoy?</p><div class="fz-pair pdm-v5">'+PDM.rep.map(function(r, i){ return '<button type="button" class="fz-pair-b'+(n.rep===i+1?' is-on':'')+'" data-pdm="nrep:'+(i+1)+'">'+esc(r)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="vd-check'+(n.prof?' is-on':'')+'" data-pdm="nprof:0" aria-pressed="'+!!n.prof+'"><span class="vd-box">'+(n.prof?iconSVG('check',14):'')+'</span><span>Hubo trauma, abuso o violencia</span></button>'+
    (n.prof || n.int>=9 ? '<p class="em-msg">Puedes registrarla, pero te recomendamos trabajarla con un profesional y no hacer con ella los ejercicios de revivir recuerdos. Tu seguridad va primero.</p>' : '')+
    '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="nsave:0"'+(n.tipo && n.int!==undefined && n.int!==null && n.ant && n.rep ? '' : ' disabled')+'>'+iconSVG('check',15)+'<span>Guardar perdón</span></button><span class="sub">Tipo, intensidad, antigüedad y cuánto condiciona</span></div></section>';
  return h;
}
function pdmHeridaHTML(x){
  var D = PDM.dims[x.dim], now = pdmIntNow(x), resp = x.resp || {};
  var ejs = PDM_EJ.filter(function(e){ return e.dim===x.dim || e.dim==="t"; }).slice(0, 6);
  var hecho = pdmMem().ejs.filter(function(e){ return e.herida===x.id; });
  var first = x.int, h = '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="herback:0">'+iconSVG('chevronLeft',13)+' Volver al registro</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(D.t)+' · '+esc(x.tipo||"")+'</span><h2 class="val-hero-t">'+esc(pdmHeridaTitulo(x))+'</h2>'+(x.que ? '<p>'+esc(x.que)+'</p>' : '')+
      '<div class="val-hero-stats"><div><b style="color:'+pdmIntCol(first)+'">'+first+'</b><span>intensidad al registrarla</span></div><div><b style="color:'+pdmIntCol(now)+'">'+now+'</b><span>intensidad ahora</span></div><div><b>'+hecho.length+'</b><span>ejercicios hechos</span></div></div>'+
      ((x.emos||[]).length ? '<div class="fz-tags">'+x.emos.map(function(e){ return '<span class="fz-tag is-conf">'+esc(e)+'</span>'; }).join('')+'</div>' : '')+'</section>';
  if(pdmNeedsProf(x)) h += pdmSupportHTML();
  h += '<section class="card"><h3>¿En qué punto estás?</h3><div class="fz-pair pdm-v3">'+PDM_ESTADOS.map(function(e){ return '<button type="button" class="fz-pair-b'+((x.estado||"activa")===e[0]?' is-on':'')+'" data-pdm="hest:'+x.id+':'+e[0]+'">'+esc(e[1])+'</button>'; }).join('')+'</div>'+
    '<p class="sub">«Ya no me ata» no significa no sentir nada: significa que puedes recordarlo sin quedarte atrapado.</p></section>';
  h += '<section class="card"><h3>Preguntas de introspección</h3><p class="sub">Responde a tu ritmo; se guarda solo.</p>'+
    PDM.preguntas.map(function(q){ return '<p class="fz-q">'+esc(q[1])+'</p><textarea class="fz-input vd-ta" data-pdm-resp="'+x.id+':'+q[0]+'" rows="2" maxlength="800">'+esc(resp[q[0]]||"")+'</textarea>'; }).join('')+'</section>';
  h += '<section class="card"><h3>Ejercicios para este perdón</h3><div class="pdm-ejlist">'+ejs.map(function(e){ var n = hecho.filter(function(z){ return z.ej===e.id; }).length;
    return '<button type="button" class="pdm-ejrow" data-pdm="ejh:'+e.id+':'+x.id+'"><b>'+esc(e.n)+'</b><span class="sub">'+e.dur+' min'+(n ? ' · hecho '+n+' '+(n===1?'vez':'veces') : '')+'</span>'+iconSVG('chevronRight',15)+'</button>'; }).join('')+'</div>'+
    '<button type="button" class="fz-link" data-diario-module-tab="ejercicios">Ver los 24 ejercicios '+iconSVG('chevronRight',13)+'</button></section>';
  h += '<section class="card"><button type="button" class="fz-link is-danger" data-pdm="hdel:'+x.id+'">Eliminar este perdón</button></section>';
  return h;
}

/* ---- Ejercicios ---- */
function pdmEjerciciosHTML(){
  if(state.pdmEj && PDM_EJ_IDX[state.pdmEj]) return pdmEjHTML(PDM_EJ_IDX[state.pdmEj]);
  var f = state.pdmEjF || "todas", m = pdmMem();
  var list = PDM_EJ.filter(function(e){ return f==="todas" || e.dim===f; });
  return '<section class="card"><h3>24 ejercicios</h3><p class="sub">Cada ejercicio tiene objetivo, pasos, duración, preguntas, resultado esperado y precauciones. Elige uno para empezar.</p>'+
      '<div class="seg fz-seg" role="group" aria-label="Dimensión">'+[["todas","Todos"],["a","A ti"],["b","A otros"],["c","La vida"],["t","Para todo"]].map(function(o){ return '<button type="button" class="fz-seg-b'+(f===o[0]?' is-on':'')+'" data-pdm="ejf:'+o[0]+'">'+o[1]+'</button>'; }).join('')+'</div></section>'+
    '<section class="card"><div class="fz-cap-grid">'+list.map(function(e){
      var n = m.ejs.filter(function(z){ return z.ej===e.id; }).length;
      return '<button type="button" class="fz-cap vd-card" data-pdm="ej:'+e.id+'"><div class="fz-cap-h"><b>'+esc(e.n)+'</b><span class="fz-tag is-conf">'+e.dur+' min</span></div><p class="sub">'+esc(e.obj)+'</p>'+
        '<div class="fz-tags"><span class="fz-tag is-eme">'+esc(PDM_DIM_T[e.dim])+'</span>'+(n ? '<span class="fz-tag is-fort">Hecho '+n+' '+(n===1?'vez':'veces')+'</span>' : '')+'</div></button>';
    }).join('')+'</div></section>';
}
function pdmEjHTML(e){
  var ck = state.pdmEjCk && state.pdmEjCk.ej===e.id ? state.pdmEjCk : (state.pdmEjCk = {ej:e.id, herida:state.pdmEjHer||null, resp:[]});
  var m = pdmMem(), prev = m.ejs.filter(function(z){ return z.ej===e.id; }).slice(-3).reverse();
  var her = m.heridas.filter(function(x){ return e.dim==="t" || x.dim===e.dim; });
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="ejback:0">'+iconSVG('chevronLeft',13)+' Todos los ejercicios</button></div>'+
    '<section class="card val-hero"><span class="fz-stepk">'+esc(PDM_DIM_T[e.dim])+' · '+e.dur+' min</span><h2 class="val-hero-t">'+esc(e.n)+'</h2><p><b>Objetivo:</b> '+esc(e.obj)+'</p><p class="sub">'+esc(e.desc)+'</p></section>'+
    '<section class="card"><h3>Paso a paso</h3><ol class="vd-ol">'+e.pasos.map(function(p){ return '<li>'+esc(p)+'</li>'; }).join('')+'</ol>'+
      '<p class="em-msg"><b>Precaución:</b> '+esc(e.precaucion)+'</p></section>'+
    '<section class="card"><h3>Tu ejercicio</h3>'+
      (her.length ? '<p class="fz-q">¿Sobre qué perdón? (opcional)</p><div class="fz-chips">'+her.map(function(x){ var on = ck.herida===x.id; return '<button type="button" class="val-fchip fz-chip'+(on?' is-on':'')+'" data-pdm="ejher:'+x.id+'" aria-pressed="'+on+'">'+esc(pdmHeridaTitulo(x))+'</button>'; }).join('')+'</div>' : '')+
      e.preguntas.map(function(q, i){ return '<p class="fz-q">'+esc(q)+'</p><textarea class="fz-input vd-ta" data-pdm-ej="'+i+'" rows="'+(e.preguntas.length===1?6:2)+'" maxlength="3000">'+esc(ck.resp[i]||"")+'</textarea>'; }).join('')+
      '<p class="sub"><b>Resultado esperado:</b> '+esc(e.resultado)+'</p>'+
      '<div class="fz-savebar"><button type="button" class="btn primary" data-pdm="ejsave:'+e.id+'">'+iconSVG('check',15)+'<span>Guardar ejercicio</span></button></div></section>'+
    (prev.length ? '<section class="card"><h3>Tus veces anteriores</h3>'+prev.map(function(z){ return '<details class="pdm-prev"><summary>'+esc(fzFDate(z.date))+(z.herida && pdmHerida(z.herida) ? ' · '+esc(pdmHeridaTitulo(pdmHerida(z.herida))) : '')+'</summary>'+(z.resp||[]).map(function(r, i){ return r ? '<p><b>'+esc(e.preguntas[i]||"")+'</b> '+esc(r)+'</p>' : ''; }).join('')+'</details>'; }).join('')+'</section>' : '');
}

/* ---- Dimensiones ---- */
function pdmDimensionesHTML(){
  return ['a','b','c'].map(function(k){
    var D = PDM.dims[k], ejs = PDM_EJ.filter(function(e){ return e.dim===k; });
    function li(a){ return '<ul class="val-list">'+a.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'; }
    return '<details class="card vd-sec"'+(state.pdmDimOpen===k?' open':'')+' data-pdm-dim="'+k+'"><summary><span class="vd-sec-k" style="background:'+D.col+';color:#fff">'+k.toUpperCase()+'</span><h3>'+esc(D.t)+'</h3>'+iconSVG('chevronDown',16)+'</summary><div class="vd-sec-b">'+
      '<p>'+esc(D.d)+'</p><p class="fz-q">Qué incluye</p><div class="fz-tags">'+D.incluye.map(function(x){ return '<span class="fz-tag is-conf">'+esc(x)+'</span>'; }).join('')+'</div>'+
      '<p class="em-msg">'+esc(D.clave)+'</p><p class="fz-q">El proceso</p><ol class="vd-ol">'+D.pasos.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol>'+
      '<p class="fz-q">Señales de avance</p>'+li(D.senales)+
      '<p class="fz-q">Ejercicios</p><div class="fz-chips">'+ejs.map(function(e){ return '<button type="button" class="val-fchip fz-chip" data-pdm="ej:'+e.id+'">'+esc(e.n)+'</button>'; }).join('')+'</div>'+
      '<p class="fz-q">Referencias</p>'+pdmRefsHTML(D.refs)+'</div></details>';
  }).join('');
}

/* ---- Programa ---- */
function pdmProgramaHTML(){
  var m = pdmMem(), p = m.prog;
  var h = '<section class="card val-hero"><h2 class="val-hero-t">Programa de 300 días</h2><p>Diez etapas de 30 días; cada una pasa por cuatro fases: reconocer, aceptar, liberar e integrar. Cada día: un tema, su explicación, un ejercicio, preguntas de reflexión, una acción concreta y una evaluación personal. Puedes ir más despacio: un día nuevo se abre cada día, pero no se pierde nada si te saltas alguno.</p>'+
    (pdmProgActive() ? '<div class="vd-prog"><i style="width:'+Math.round(pdmDoneCount()*100/PDM_N)+'%"></i></div><p class="sub" style="margin-top:8px;">'+pdmDoneCount()+' de '+PDM_N+' días completados · empezaste el '+esc(fzFDate(p.start))+'</p>' : '<button type="button" class="btn primary" data-pdm="pstart:0">'+iconSVG('play',14)+'<span>Empezar hoy</span></button>')+'</section>';
  var av = pdmAvail();
  var lastCy = 0;
  PDM_PROG.sems.forEach(function(S){
    if(S.ciclo!==lastCy){ lastCy = S.ciclo; h += '<h3 class="pdm-etapa">'+esc(S.ct)+'</h3>'; }
    h += '<section class="card"><span class="fz-stepk">Fase '+(((S.n-1)%4)+1)+' de 4</span><h3>'+esc(S.t)+'</h3><p class="sub">'+esc(S.d)+'</p><div class="pdm-days">'+
      PDM_PROG.dias.map(function(D, i){ return {D:D, n:i+1}; }).filter(function(x){ return x.D.sem===S.n; }).map(function(x){
        var st = p.days[x.n] || {}, open = pdmProgActive() && x.n<=av;
        return '<div class="pdm-day'+(st.done?' is-done':'')+(open && !st.done?' is-open':'')+'"><span class="pdm-dn">'+(st.done?iconSVG('check',13):x.n)+'</span><div><b>'+esc(x.D.tema)+'</b><span class="sub">'+x.D.min+' min'+(st.eval ? ' · te ayudó '+st.eval+'/10' : '')+'</span></div>'+
          (open ? '<button type="button" class="fz-link" data-pdm="dia:'+x.n+'">'+(st.done?'Revisar':'Hacer')+'</button>' : '')+'</div>';
      }).join('')+'</div></section>';
  });
  if(pdmProgActive()) h += '<section class="card"><button type="button" class="fz-link is-danger" data-pdm="preset:0">Reiniciar el programa</button></section>';
  return h;
}
function pdmDiaViewHTML(n){
  return '<div class="vd-fhead"><button type="button" class="fz-link" data-pdm="diaback:0">'+iconSVG('chevronLeft',13)+' Volver al programa</button></div>'+pdmDiaHTML(n);
}

/* ---- Evaluación ---- */
function pdmEvaluacionHTML(){
  var m = pdmMem(), ck = state.pdmEv = state.pdmEv || {};
  var last = m.evals.length ? m.evals[m.evals.length-1] : null;
  var h = '<section class="card"><h3>Test del perdón</h3><p class="sub">Puntúa del 1 al 10 cada aspecto, pensando en las últimas dos semanas. En todos, 10 es el mayor avance.</p>'+
    '<p class="em-msg">Avanzar no es dejar de sentir. Puedes haber avanzado mucho y seguir sintiendo tristeza, dolor o enfado a veces.</p>'+
    (last ? '<p class="sub">Último test: '+esc(fzFDate(last.date))+'. Repítelo cada cierto tiempo para ver tu avance.</p>' : '')+'</section>';
  h += '<section class="card">'+PDM.evdims.map(function(d){
    var v = ck[d.id] || null;
    return '<div class="fz-rate"><h4>'+esc(d.n)+'</h4>'+pdmS10HTML(v, "ev:"+d.id)+
      (v ? '<p class="em-msg vd-band">'+esc(pdmBandText(d, v))+'</p>' : '<details class="pdm-bands"><summary>Ver qué significa cada nivel</summary><ul class="vd-escala">'+d.b.map(function(t, i){ return '<li><span class="vd-esc-n" style="background:'+pdmScoreCol(i*2+2)+'">'+(i*2+1)+'–'+(i*2+2)+'</span><span>'+esc(t)+'</span></li>'; }).join('')+'</ul></details>')+'</div>';
  }).join('')+
  '<p class="vd-err" id="pdm-ev-err" role="alert"></p><div class="fz-savebar"><button type="button" class="btn primary" data-pdm="evsave:0">'+iconSVG('check',15)+'<span>Guardar test</span></button><span class="sub">'+Object.keys(ck).length+' de 9</span></div></section>';
  return h;
}

/* ---- Resultados ---- */
function pdmResultadosHTML(){
  var m = pdmMem();
  if(!m.heridas.length && !m.evals.length && !m.ejs.length) return '<section class="card val-empty">'+iconSVG('trophy',30)+'<h3>Aún no hay datos</h3><p class="sub">Registra un perdón, haz un ejercicio o tu test inicial.</p><div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;"><button type="button" class="btn primary" data-diario-module-tab="heridas">Registro</button><button type="button" class="btn" data-diario-module-tab="evaluacion">Test</button></div></section>';
  var h = '<section class="card">'+pdmKpisHTML()+'</section>';
  if(m.evals.length){
    var a = m.evals[0], b = m.evals[m.evals.length-1];
    h += '<section class="card"><h3>Tu evolución</h3><p class="sub">'+(m.evals.length>1 ? 'Primer test ('+esc(fzFDate(a.date))+') frente al último ('+esc(fzFDate(b.date))+'). La marca es tu punto de partida.' : 'Tu punto de partida. Repite el test más adelante para ver el cambio.')+'</p>'+
      PDM.evdims.map(function(d){ var x = a.v[d.id], y = b.v[d.id];
        return '<div class="fz-bars vd-evo"><span>'+esc(d.n)+'</span><div class="fz-bar"><i style="width:'+((y||0)*10)+'%;background:'+pdmScoreCol(y||1)+'"></i>'+(m.evals.length>1 && x ? '<em style="left:'+(x*10)+'%"></em>' : '')+'</div><b>'+(m.evals.length>1 ? (x||'—')+' → ' : '')+(y||'—')+'</b></div>'; }).join('')+'</section>';
  }
  if(m.heridas.length){
    h += '<section class="card"><h3>Tus perdones</h3><p class="sub">Intensidad al registrarlas y ahora (0 a 10).</p>'+m.heridas.map(function(x){ var now = pdmIntNow(x);
      var vs = (x.log||[]).filter(function(l){ return l.vueltas!==undefined; }).slice(-7), vAvg = vs.length ? vs.reduce(function(t, l){ return t+l.vueltas; }, 0)/vs.length : null;
      return '<div class="fz-bars vd-evo"><span>'+esc(pdmHeridaTitulo(x))+'</span><div class="fz-bar"><i style="width:'+(now*10)+'%;background:'+pdmIntCol(now)+'"></i><em style="left:'+(x.int*10)+'%"></em></div><b>'+x.int+' → '+now+'</b></div>'+
        (vAvg!==null ? '<p class="sub pdm-vu">Vueltas en tus últimos registros: '+esc(PDM_VUELTAS[Math.round(vAvg)].toLowerCase())+'</p>' : '');
    }).join('')+'</section>';
    var est = {}; m.heridas.forEach(function(x){ est[x.estado||"activa"] = (est[x.estado||"activa"]||0)+1; });
    h += '<section class="card"><h3>En qué punto están</h3><div class="fz-tags">'+PDM_ESTADOS.map(function(e){ return '<span class="fz-tag '+(e[0]==="liberada"?'is-fort':e[0]==="trabajando"?'is-eme':'is-des')+'">'+esc(e[1])+': '+(est[e[0]]||0)+'</span>'; }).join('')+'</div></section>';
  }
  var cnt = {}; m.ejs.forEach(function(e){ cnt[e.ej] = (cnt[e.ej]||0)+1; });
  var top = Object.keys(cnt).sort(function(x, y){ return cnt[y]-cnt[x]; }).slice(0, 5);
  if(top.length) h += '<section class="card"><h3>Tus ejercicios más hechos</h3>'+top.map(function(id){ return '<div class="pdm-ejrow is-static"><b>'+esc(PDM_EJ_IDX[id].n)+'</b><span class="sub">'+cnt[id]+' '+(cnt[id]===1?'vez':'veces')+'</span></div>'; }).join('')+'</section>';
  var md = Object.keys(m.meds).filter(function(k){ return m.meds[k]; });
  if(md.length) h += '<section class="card"><h3>Meditaciones completadas</h3><div class="fz-tags">'+md.map(function(k){ return '<span class="fz-tag is-conf">'+esc(PDM_MED_IDX[k] ? PDM_MED_IDX[k].n : k)+': '+m.meds[k]+'</span>'; }).join('')+'</div></section>';
  if(m.heridas.some(pdmNeedsProf)) h += pdmSupportHTML();
  return h;
}

/* ---- Actividades: meditaciones guiadas ---- */
function pdmActividadesHTML(){
  if(!perdonIcpMeds().some(function(g){ return g.id===state.creenciasActividadSel; })) state.creenciasActividadSel = perdonIcpMeds()[0].id;
  return perdonActividadesHTML();
}
function pdmGuiaOpen(id){
  var md = PDM_MED_IDX[id]; if(!md) return;
  state.pdmG = {id:id, i:0, left:md.guion[0].s, paused:false, fin:false};
  var ov = document.getElementById('pdm-guia'); if(!ov){ ov = document.createElement('div'); ov.id = 'pdm-guia'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov); }
  document.body.classList.add('vzm-lock');
  pdmGuiaPaint();
  clearInterval(state.pdmGTm);
  state.pdmGTm = setInterval(function(){
    var g = state.pdmG; if(!g || !document.getElementById('pdm-guia')){ clearInterval(state.pdmGTm); return; }
    if(g.paused || g.fin) return;
    g.left--;
    if(g.left<=0){ pdmGuiaNext(); return; }
    var t = document.getElementById('pdm-g-t'); if(t) t.textContent = Math.floor(g.left/60)+':'+('0'+(g.left%60)).slice(-2);
  }, 1000);
}
function pdmGuiaNext(){
  var g = state.pdmG, md = PDM_MED_IDX[g.id];
  if(g.i < md.guion.length-1){ g.i++; g.left = md.guion[g.i].s; } else { g.fin = true; }
  pdmGuiaPaint();
}
function pdmGuiaClose(){
  clearInterval(state.pdmGTm); state.pdmG = null;
  var ov = document.getElementById('pdm-guia'); if(ov) ov.remove();
  document.body.classList.remove('vzm-lock');
}
function pdmGuiaPaint(){
  var g = state.pdmG, md = PDM_MED_IDX[g.id], ov = document.getElementById('pdm-guia'); if(!ov) return;
  var body;
  if(g.fin){
    body = '<span class="vzm-gk">Has terminado</span><h2 class="vzm-gtxt">'+esc(md.n)+'</h2>'+
      '<div class="pdm-gfr">'+md.frases.map(function(f){ return '<p>«'+esc(f)+'»</p>'; }).join('')+'</div>'+
      '<p class="vzm-gsub">'+esc(md.reflex.join(' '))+'</p><p class="vzm-gsub">'+esc(md.cierre)+'</p>'+
      '<div class="vzm-vctl"><button type="button" class="btn primary" data-pdmg="done">Terminar</button></div>';
  } else {
    var ph = md.guion[g.i];
    body = '<span class="vzm-gk">'+esc(md.n)+' · paso '+(g.i+1)+' de '+md.guion.length+'</span>'+
      '<p class="vzm-gtxt pdm-gtxt">'+esc(ph.t)+'</p>'+
      '<div class="vzm-gbar"><i style="width:'+Math.round(g.i*100/md.guion.length)+'%"></i></div>'+
      '<p class="vzm-gnum" id="pdm-g-t">'+Math.floor(g.left/60)+':'+('0'+(g.left%60)).slice(-2)+'</p>'+
      '<div class="vzm-vctl"><button type="button" class="btn" data-pdmg="pause">'+(g.paused?'Seguir':'Pausa')+'</button><button type="button" class="btn primary" data-pdmg="next">Siguiente</button></div>'+
      '<button type="button" class="vzm-glink" data-pdmg="stop">Parar: esto me está generando malestar</button>';
  }
  ov.innerHTML = '<div class="vzm-gbox pdm-gbox"><button type="button" class="pdm-gx" data-pdmg="close" aria-label="Cerrar">×</button>'+body+'</div>';
  ov.querySelectorAll('[data-pdmg]').forEach(function(b){ b.addEventListener('click', function(){
    var a = b.getAttribute('data-pdmg');
    if(a==="pause"){ state.pdmG.paused = !state.pdmG.paused; pdmGuiaPaint(); }
    else if(a==="next") pdmGuiaNext();
    else if(a==="close") pdmGuiaClose();
    else if(a==="stop"){
      ov.innerHTML = '<div class="vzm-gbox pdm-gbox"><span class="vzm-gk">Has parado, y está bien</span><p class="vzm-gtxt pdm-gtxt">Abre los ojos. Nombra cinco cosas que ves, cuatro que oyes y tres que tocas. Respira despacio.</p><p class="vzm-gsub">Puedes volver otro día con un recuerdo más leve. Si el malestar no baja, habla con alguien de confianza o con un profesional. Si piensas en hacerte daño, llama al 024.</p><div class="vzm-vctl"><button type="button" class="btn primary" data-pdmg2="close">Cerrar</button></div></div>';
      clearInterval(state.pdmGTm);
      ov.querySelector('[data-pdmg2]').addEventListener('click', pdmGuiaClose);
    }
    else if(a==="done"){ var m = pdmMem(); m.meds[g.id] = (m.meds[g.id]||0)+1; pdmPersist(); tvToast("Meditación completada", "ok"); pdmGuiaClose(); if(state.activeTab==="diario" && state.diarioSubtab==="perdon") pdmRerender(); }
  }); });
}

/* ---- Render ---- */
function renderPerdon(){
  var view = pdmView(), head = pdmHeadHTML(view);
  function wireHead(){ wireSubnavDropdowns(); wireDiarioModuleTabs(renderPerdon); wireFzDropdown(); }
  if(view==="comunidad"){
    $("#main").innerHTML = head + diarioModuleComunidadHTML("perdon");
    wireHead(); wireDiarioModuleComunidad("perdon","Perdón",renderPerdon);
    return;
  }
  if(view==="descripcion"){
    $("#main").innerHTML = head + '<div class="val-page fz-page pdm-page is-descripcion">'+pdmDescripcionHTML()+'</div>';
    wireHead(); wirePerdonMod();
    return;
  }
  var needLegacy = view==="registro" || view==="consolidado";
  if((needLegacy && !state.forgivenessItemsLoaded) || (!needLegacy && !state.perdonModLoaded)){
    var el = state.subscribeStartedAt ? (Date.now()-state.subscribeStartedAt) : 0;
    $("#main").innerHTML = head + loadingOrStuckCard("Perdón", el<=10000); wireHead();
    var rb = $('#retry-db-load'); if(rb) rb.addEventListener('click', function(){ initDb(); });
    if(el<=10000) setTimeout(function(){ if(state.activeTab==="diario" && state.diarioSubtab==="perdon") renderPerdon(); }, 1500);
    return;
  }
  if(view==="registro"){
    $("#main").innerHTML = head + '<div class="val-page"><section class="card"><p class="sub" style="margin:0;">Tu registro anterior de perdón, tal como lo tenías.</p></section></div>' + perdonListHTML();
    wireHead(); wirePerdon();
    return;
  }
  if(view==="consolidado"){
    $("#main").innerHTML = head + '<div class="pd-cons" style="grid-column:1 / -1;">'+perdonConsolidadoHTML()+'</div>';
    wireHead();
    return;
  }
  if(view==="inicio"){
    $("#main").innerHTML = head + pdmInicioHTML();
    wireHead(); wireDiarioInicioCarousels();
    return;
  }
  if(view==="actividades"){
    $("#main").innerHTML = head + pdmActividadesHTML();
    wireHead(); wireCreenciasActividades(renderPerdon);
    return;
  }
  var body = view==="heridas" ? pdmHeridasHTML() : view==="dimensiones" ? pdmDimensionesHTML() : view==="ejercicios" ? pdmEjerciciosHTML()
    : view==="programa" ? (state.pdmDiaView ? pdmDiaViewHTML(state.pdmDiaView) : pdmProgramaHTML()) : view==="evaluacion" ? pdmEvaluacionHTML() : view==="resultados" ? pdmResultadosHTML() : pdmHoyHTML();
  $("#main").innerHTML = head + '<div class="val-page fz-page pdm-page is-'+view+'">'+body+'</div>';
  wireHead(); wirePerdonMod();
}
function pdmRerender(focusSel){
  var y = window.scrollY;
  renderPerdon();
  tvScrollNow(y);
  if(focusSel){ var f = document.querySelector(focusSel); if(f) try{ f.focus({preventScroll:true}); }catch(x){} }
}
function pdmGo(tab){ state.diarioModuleViewBySubtab = state.diarioModuleViewBySubtab || {}; state.diarioModuleViewBySubtab["diarioSubtab:perdon"] = tab; renderPerdon(); window.scrollTo(0, 0); }

