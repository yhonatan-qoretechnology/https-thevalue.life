/* ---------- State ---------- */
var state = {
  db:null, dbPromise:null, dbUnavailable:false, dbErrors:{}, subscribeStartedAt:null, autoRefreshStarted:false,
  days:{},            // dateISO -> raw stored data (possibly partial)
  purpose:[],           // [{id,category,subcategory,title,status}]
  purposeLoaded:false,
  valuesHistory:[],     // [{id(date), ratings:{}}] sorted asc by id
  valuesLoaded:false,
  valueDefinitions:{},   // {valueName: definition text}
  valueDefinitionsLoaded:false,
  valoresEval:null, valoresEvalLoaded:false, valoresEvalLocalAt:0,
  creenciasIcp:null, creenciasIcpLoaded:false, creenciasIcpLocalAt:0,
  perdonIcpProg:null, perdonIcpProgLoaded:false, perdonIcpProgLocalAt:0,
  mapaVidaProg:null, mapaVidaProgLoaded:false, mapaVidaProgLocalAt:0,
  valoresProg:null, valoresProgLoaded:false, valoresProgLocalAt:0,
  capacidadesProg:null, capacidadesProgLoaded:false, capacidadesProgLocalAt:0,
  emocionesProg:null, emocionesProgLoaded:false, emocionesProgLocalAt:0,
  gratitudProg:null, gratitudProgLoaded:false, gratitudProgLocalAt:0,
  abundanciaProg:null, abundanciaProgLoaded:false, abundanciaProgLocalAt:0,
  visualizacionProg:null, visualizacionProgLoaded:false, visualizacionProgLocalAt:0,
  propositoProg:null, propositoProgLoaded:false, propositoProgLocalAt:0,
  fortalezas:null, fortalezasLoaded:false, fortalezasLocalAt:0, fzCk:null, fzNm:null, fzSort:"score", emocionesMem:null, emocionesMemLoaded:false, propositoMod:null, propositoModLoaded:false, agradecimiento:null, agradecimientoLoaded:false, abundanciaMod:null, abundanciaModLoaded:false, visualizacionMod:null, visualizacionModLoaded:false, pensamientosMod:null, pensamientosModLoaded:false, valoresDiario:null, valoresDiarioLoaded:false, perdonMod:null, perdonModLoaded:false, perdonModLocalAt:0, pdmCk:null, creenciasMod:null, creenciasModLoaded:false, creenciasModLocalAt:0, crmCk:null, valoresDiarioLocalAt:0, vdCk:null, pensamientosModLocalAt:0, ptCk:null, ptNm:null, ptSort:"freq", ptLibreCat:false, visualizacionModLocalAt:0, vzmCk:null, vzmUi:null, vzmMp:null, vzmGd:null, abundanciaModLocalAt:0, abmCk:null, abmUi:null, abmSort:"nota", agradecimientoLocalAt:0, grCk:null, grUi:null, grSort:"nota", propositoModLocalAt:0, ppCk:null, ppUi:null, ppSort:"nota", emocionesMemLocalAt:0, emCk:null, emNm:null, emSort:"freq",   // Capacidades (modelo de fortalezas): config/fortalezas   // Valores: importancia, foco, evaluación y plan
  valoresMeses:{}, valoresMesesLoaded:false, valoresMesesLocalAt:0,  // foto de cada evaluación mensual
  valoresSemanas:{}, valoresSemanasLoaded:false, valoresSemanasLocalAt:0, // registro semanal
  valArea:null, valDetail:false, valOpen:{}, valMoreOpen:{}, valFocusOpen:false, valWasDone:false,
  principlesHistory:[],  // [{id(date), ratings:{}}] sorted asc by id
  principlesLoaded:false,
  icpWorkshops:[],        // [{id,name,description,institution,category,startDate,endDate,status,baseHours,targetHours,rating,learnings,dailyLog:[{date,hours,description}]}]
  icpWorkshopsLoaded:false,
  icpWorkshopOpen:{},     // transient UI state: {workshopId: true} when its detail panel is expanded
  icpBeliefRatings:{},    // {beliefId: {value:1-10, log:[{date,value}]}} — config doc, creencias fijas
  icpBeliefsLoaded:false,
  icpBeliefsList:[],      // [{id,cat,text}] — lista editable de creencias; arranca con las 78 fijas y el usuario puede agregar/editar/borrar
  icpBeliefsListLoaded:false,
  icpBeliefCatsOpen:{identidad:true},   // transient: {catId:true} — categorías desplegadas en Actividad
  icpThoughts:[],         // [{id,text,datetime,category,context,intensity,emotion,relatedBeliefId,reframe}]
  icpThoughtsLoaded:false,
  icpBeliefTransforms:[],   // [{id,cat,text,transformed,createdAt,governs:{value:0-10,log:[{date,value}]},avance:{value:0-10,log:[{date,value}]}}] — ICP "Creencias" → "Mis creencias": registro, seguimiento y evolución de cada creencia
  icpBeliefTransformsLoaded:false,
  icpBeliefTransformSelected:null,  // transient: id de la creencia abierta en la vista de detalle ("Mis creencias"); null = vista resumen
  icpBeliefTransformCatsOpen:{},    // transient: {catId:true} — categorías desplegadas en el resumen de "Mis creencias"
  icpMeditationCounts:{},   // {catId: {count, lastAt}} — config doc, veces practicada cada meditación de "Actividad"
  icpMeditationCountsLoaded:false,
  icpMeditationNotes:{},    // {medId: {text, updatedAt}} — config doc, respuestas privadas de "Al terminar, escribe"
  icpMeditationNotesLoaded:false,
  icpMeditationNotesLocalAt:0,
  medNotesOpen:{},
  icpMeditationChecked:{},  // transient: {catId:true} — casilla marcada antes de pulsar "Enviar"
  emotions:[],              // [{id,situacion,emocion,tipo,intensidad,datetime,log:[{date,value}]}] — Tareas diarias "Emociones" (tipo: "positiva"|"negativa")
  emotionsLoaded:false,
  emNewTipo:"positiva",     // transient: positiva|negativa — selección activa en el formulario de "Registrar una emoción"
  forgivenessItems:[],      // [{id,text,who,valueAfectado,emocionesNegativas,level,log:[{date,value}],createdAt}] — Tareas diarias "Perdón"
  forgivenessItemsLoaded:false,
  perdonNewDraft: {text:"", who:"", valueAfectado:"", emocionesNegativas:[], level:5},  // formulario "+ Añadir" de Perdón, antes de crear el registro — en state para que no se pierda si un re-render cae a mitad de edición
  visualizations:[],        // [{id(date),experiencias,crecimiento,contribucion,date}] — Tareas diarias "Visualización"
  visualizationsLoaded:false,
  journalEntries:[],        // [{id(date),text,createdAt,updatedAt}] — "Mi diario": una página de texto libre por día, ligada al selector de fecha global
  journalEntriesLoaded:false,
  journalNotes:[],          // [{id,date,time,text,at,source:"whatsapp"}] — notas que llegan por WhatsApp (ver tvWaCardHTML)
  journalNotesLoaded:false,
  journalSubtab:"escribir",  // escribir | calendario | buscar
  journalCalMonth:null,      // "YYYY-MM" del mes mostrado en el calendario; null = usa el mes de la fecha seleccionada
  journalSearchQuery:"",
  icpNegCategories: ICP_NEG_CATEGORIES_DEFAULT.slice(),
  icpNegCategoriesLoaded:false,
  mapaVidaItems:[],           // [{id,nombre,anio,edad,descripcion,aprendizaje,nivel(1-5),sentimientoHoy,valores:[],influencia,fuente:"propio"|"aportado",personaAportante,createdAt}]
  mapaVidaItemsLoaded:false,
  mapaVidaContribuciones:[],  // compartida (no por-usuario): [{id,forUid,fromUid,fromName,nombre,anio,texto,status:"pendiente"|"aceptado"|"rechazado",createdAt}]
  mapaVidaContribucionesLoaded:false,
  mapaVidaInvites:[],         // [{id(token),forUid,forName,invitado,canal,createdAt,respuestas,revoked}] — mapaVidaInvitaciones, enlaces para pedir recuerdos
  mapaVidaInvitesLoaded:false,
  mvInviteForm:{nombre:"", canal:"whatsapp", destino:""},
  mvTriedSave:false,
  mapaVidaActividad:{},       // config/mapaVidaActividad: {id: {count, lastAt, note, noteAt}} — Mapa de tu vida → Actividad
  mapaVidaActividadLoaded:false, mapaVidaActividadLocalAt:0, mvActNotesOpen:{},
  mapaVidaCats:{list:[]},     // config/mapaVidaCategorias: {list:[{id,label,color}]} — categorías propias (p. ej. «Mamá») de Mapa de tu vida
  mapaVidaCatsLocalAt:0, mvCatAdding:false, mvLineaCatAdding:false, mvLineaModo:"cats", mvLineaOcultas:{},
  mapaVidaWhatsappForm:{open:false, nombre:"", telefono:""},
  mapaVidaWhatsappRequests:[],  // [{id,nombre,telefono,createdAt}] — mapaVidaWhatsappRequests, pedidos de recuerdo pendientes por WhatsApp
  mapaVidaWhatsappRequestsLoaded:false,
  mapaVidaSubtab:"inicio",      // inicio | comunidad | registrar | linea | aprendizajes | recuerdos | consolidado — vista dentro de Tareas diarias → Mapa de tu vida (el curso de Lecciones vive aparte, del lado de ICP)
  diarioPropositoSubtab:"inicio",  // inicio | experiencias | crecimiento | ayudar_mundo | consolidado | comunidad — vista dentro de Tareas diarias → Propósito (el curso de Lecciones vive aparte, del lado de ICP; ICP → Propósito → Recursos solo redirige aquí)
  mapaVidaLineaFiltro:"todo",        // todo | decadas | etapas | nivel | valores
  mapaVidaAprendizajesQuery:"",
  mapaVidaAprendizajesSoloNivel5:false,
  mapaVidaOpenItemId:null,
  mapaVidaFormOpen:false,
  mapaVidaEditingId:null,
  mapaVidaFormDraft:null,     // copia de trabajo del formulario "Registrar" — sobrevive a un re-render (p.ej. el refresco automático de datos cada 15s) sin perder lo ya escrito
  mapaVidaFormDraftKey:null,  // a qué entrada corresponde el draft actual: el id que se está editando, o "__new__"
  mapaVidaContribForm:{open:false, toUid:"", toName:""},
  capacidadesItems:[],          // [{id,nombre,categoria,descripcion,nivel(1-10),evidencias,fortalezas,mejorar,fechaEvaluacion,nivelHistory:[{date,value}],createdAt}]
  capacidadesItemsLoaded:false,
  capacidadesNuevas:[],         // [{id,nombre,categoria,porQue,comoContribuye,nivelActual,nivelObjetivo,conocimientos,actividades,recursos,fechaInicio,fechaObjetivo,estado,plan:{etapas,accionesPracticas,frecuencia,evidenciasProgreso},nivelHistory,createdAt}]
  capacidadesNuevasLoaded:false,
  capacidadesCategorias: [],
  capacidadesCategoriasLoaded:false,
  capacidadesSubtab:"descripcion",       // descripcion | lecciones | recursos
  capacidadesIcpRecursosView:null,       // menú (null) | actuales | nuevas | plan | categorias | consolidado — vista interna de ICP > Capacidades > Recursos
  capacidadesLessonProgress:{},          // {leccionId:{tasksDone:[],answers:[]}} — capacidadesLessonProgress
  capacidadesLessonProgressLoaded:false,
  capacidadesLeccionActiva:null,
  capacidadesModulosAbiertos:{},
  capacidadesConceptoActivo:{}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  capacidadesEditingId:null,
  capacidadesFormOpen:false,
  capacidadesNuevaEditingId:null,
  capacidadesNuevaFormOpen:false,
  capacidadesOpenItemId:null,
  capacidadesOpenNuevaId:null,
  capacidadesPlanActivoId:null,
  icpSubtab: "inicio",
  purposeSubtab: "descripcion",  // sub-navegación interna de "Mi propósito": inicio|descripcion|lecciones|recursos|comunidad — "recursos" es una redirección a Tareas diarias → Propósito (ver diarioPropositoSubtab)
  purposeLeccionActiva: null,    // dentro de "Lecciones": id de la lección abierta, o null para ver el listado
  purposeModulosAbiertos: {m1:true},    // {moduloId: true} — qué módulos están expandidos en el listado de lecciones
  purposeLessonProgress: {},     // {leccionId: {tasksDone:[bool,...], answers:[string,...]}}
  purposeLessonProgressLoaded: false,
  purposeConceptoActivo: {},     // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho
  principiosSubtab: "descripcion",  // sub-navegación interna de "Nivel de conciencia": descripcion|lecciones|recursos|comunidad
  principiosLeccionActiva: null,
  principiosModulosAbiertos: {m1:true},
  principiosLessonProgress: {},
  principiosLessonProgressLoaded: false,
  principiosConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  valoresSubtab: "descripcion",     // sub-navegación interna de "Valores": descripcion|lecciones|recursos|comunidad
  valoresLeccionActiva: null,
  valoresModulosAbiertos: {m1:true},
  valoresLessonProgress: {},
  valoresLessonProgressLoaded: false,
  valoresConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  creenciasSubtab: "descripcion",   // sub-navegación interna de "Creencias": descripcion|lecciones|recursos|comunidad
  creenciasLeccionActiva: null,
  creenciasModulosAbiertos: {m1:true},
  creenciasLessonProgress: {},
  creenciasLessonProgressLoaded: false,
  creenciasConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que "Mi propósito")
  gratitudIcpSubtab: "descripcion",     // sub-navegación interna de "Gratitud" (sección Mentalidad en ICP): descripcion|lecciones|recursos|comunidad
  gratitudIcpLeccionActiva: null,
  gratitudIcpModulosAbiertos: {m1:true},
  gratitudIcpLessonProgress: {},
  gratitudIcpLessonProgressLoaded: false,
  gratitudIcpConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  abundanciaIcpSubtab: "descripcion",     // sub-navegación interna de "Abundancia" (sección Mentalidad en ICP): descripcion|lecciones|recursos|comunidad
  abundanciaIcpLeccionActiva: null,
  abundanciaIcpModulosAbiertos: {m1:true},
  abundanciaIcpLessonProgress: {},
  abundanciaIcpLessonProgressLoaded: false,
  abundanciaIcpConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  emocionesIcpSubtab: "descripcion",     // sub-navegación interna de "Emociones" (sección Mentalidad en ICP): descripcion|lecciones|recursos|comunidad
  emocionesIcpLeccionActiva: null,
  emocionesIcpModulosAbiertos: {m1:true},
  emocionesIcpLessonProgress: {},
  emocionesIcpLessonProgressLoaded: false,
  emocionesIcpConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  visualizacionIcpSubtab: "descripcion",     // sub-navegación interna de "Visualización" (sección Mentalidad en ICP): descripcion|lecciones|recursos|comunidad
  visualizacionIcpLeccionActiva: null,
  visualizacionIcpModulosAbiertos: {m1:true},
  visualizacionIcpLessonProgress: {},
  visualizacionIcpLessonProgressLoaded: false,
  visualizacionIcpConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  perdonIcpSubtab: "descripcion",     // sub-navegación interna de "Perdón" (programa ICP, sección Origen): descripcion|lecciones|recursos|comunidad
  perdonIcpLeccionActiva: null,
  perdonIcpModulosAbiertos: {m1:true},
  perdonIcpLessonProgress: {},
  perdonIcpLessonProgressLoaded: false,
  perdonIcpConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  mapaVidaIcpSubtab: "descripcion",     // sub-navegación interna del curso de ICP "Mapa de tu vida": descripcion|lecciones|comunidad (sin "recursos" — la práctica vive en Tareas diarias → Mapa de tu vida)
  mapaVidaLeccionActiva: null,
  mapaVidaModulosAbiertos: {m1:true},
  mapaVidaLessonProgress: {},
  mapaVidaLessonProgressLoaded: false,
  mapaVidaConceptoActivo: {}, // {leccionId: conceptoIndex} — qué nota "Conoce más" se muestra en el panel derecho (diseño de lecciones en cuadros, igual que Creencias)
  caminoNivelActivo: null,  // nivel (1-31) abierto en detalle dentro de "Camino de 31 niveles", o null para ver el recorrido
  caminoCompromisosText: "",   // nivel 16: compromisos personales, uno por línea — único nivel sin sección existente a la que mapear
  caminoCompromisosLoaded: false,
  caminoPotencial: {fortalezas:"", debilidades:"", habilidades:"", oportunidades:""},  // nivel 22
  caminoPotencialLoaded: false,
  caminoBarrerasText: "",   // nivel 25: barreras personales, una por línea
  caminoBarrerasLoaded: false,
  caminoRelacionesText: "",   // nivel 28: relaciones + acción, una por línea
  caminoRelacionesLoaded: false,
  caminoContribucionText: "", // nivel 29: formas de contribuir, una por línea
  caminoContribucionLoaded: false,
  caminoProyecto: {nombre:"", beneficiarios:"", plan:"", indicadores:""},  // nivel 30
  caminoProyectoLoaded: false,
  caminoReflexionFinalText: "",  // nivel 31
  caminoReflexionFinalLoaded: false,
  caminoLevelsCompleted: {},     // {n: {completedAt}} — snapshot persistido la primera vez que cada nivel se completa; nunca retrocede aunque se borre el dato original
  caminoLevelsCompletedLoaded: false,
  icpThoughtFilter: {period:"all", category:""},
  icpNewThoughtDraft: {category:"", emotion:"", intensity:5, text:"", context:"", beliefId:"", reframe:"", detailsOpen:false}, // borrador del composer de Pensamientos (transitorio, no se persiste)
  pensamientoAnalisis:null,      // {text,generatedAt} — último análisis de patrones de pensamiento generado, en Mi evolución → Pensamiento
  pensamientoAnalisisLoaded:false,
  pensamientoAnalisisBusy:false,
  pensamientoAnalisisUnavailable:false,
  icpCatalogFilter: {status:"", category:"", q:"", tipo:""},
  fisicoEntrenamientos:[],    // [{id,date,exercises:[{name,sets,group}]}]
  fisicoEntrenamientosLoaded:false,
  fisicoMedidas:[],           // [{id,date,weight,chest,arm,forearm,shoulders,waist,abdomen,hip,thigh,calf,bodyFat}]
  fisicoMedidasLoaded:false,
  nutriProfile:null,          // {sex,age,height,weight,activity,goal}
  onboarding:null,            // bienvenida: {v, at, maxAt, answers, startedAt, updatedAt, completedAt}
  onboardingLoaded:false, onboardingLocalAt:0, onbAt:"intro", onbDir:0, onbFinishing:false,
  nutriLog:{},                // {"AAAA-MM-DD": {items:[{id,name,meal,kcal,p,c,f,recipeId?,servings?,plan?,dietId?,dietMeal?}], water}}
  nutriDiets:[],              // dietas personalizadas [{id,name,meals:[{id,meal,title,items:[{id,food,name,per:{kcal,p,c,f},g,qty,unit,u,ug}]}]}]
  nutriDietActive:null,       // id de la dieta que se usa como tareas diarias
  nutriIngredients:[],        // ingredientes creados por la persona (valores por 100 g)
  nutriDietsLoaded:false, dietDraft:null, dietViewId:null,
  fisicoSubtab: "dashboard",
  fisicoSessionOpen:{},       // transient UI: {sessionId:true} expanded
  fisicoMedidaOpen:{},        // transient UI: {medidaId:true} expanded
  fisicoDraftDate: (todayISO() < START_DATE ? START_DATE : todayISO()),
  fisicoDraftExercises:[],    // transient: [{name,sets,group}] for the new-session form
  fisicoMedDraftDate: (todayISO() < START_DATE ? START_DATE : todayISO()),
  fisicoMedDraft:{},          // transient: {fieldKey:value} for the new-measurement form
  fisicoCompareFrom:"", fisicoCompareTo:"",
  affirmationRatings:{},      // {affirmationId: {value:1-10, log:[{date,value}]}} — config doc
  affirmationRatingsLoaded:false,
  affirmationsList:[],        // [{id,cat,text}] — lista editable de afirmaciones; arranca con las 30 fijas y el usuario puede agregar/editar/borrar/reordenar
  affirmationsListLoaded:false,
  abundanciaCatsOpen:{mentalidad:true},   // transient: {catId:true} — categorías desplegadas en Actividad
  gratitudeRatings:{},        // {gratitudeItemId: {value:1-10, log:[{date,value}]}} — config doc
  gratitudeRatingsLoaded:false,
  gratitudeList:[],           // [{id,cat,text}] — lista editable de agradecimientos; arranca con los 30 fijos y el usuario puede agregar/editar/borrar/reordenar
  gratitudeListLoaded:false,
  gratitudCatsOpen:{vivo:true},   // transient: {catId:true} — categorías desplegadas en Actividad
  diarioSubtab: "inicio",
  cuerpoSubtab: "inicio",
  selectedDate: (todayISO() < START_DATE ? START_DATE : todayISO()),
  activeTab: "home",
  homeSubtab: "inicio",   // inicio | actividad — submenú desplegable de la pestaña Inicio
  sidebarOpen: {},   // overrides manuales de expandir/contraer submenús del riel lateral; por defecto, abierto = pestaña activa
  renderedLogKey: null,  // "tab|date" last rendered form, to avoid nuking inputs mid-type
  settings: defaultSettings(),   // {profile,security,prefs,notifications,org} — config doc
  settingsLoaded: false,
  settingsJustSaved: {},  // {sectionKey: timestamp} transient, for "guardado" confirmations
  configSection: "perfil",
  lastAccessStamped: false,
  defaultHomeApplied: false,

  // ---- Análisis ----
  analisisSubtab: "resumen",
  analisisVarSelected: null,       // id de la variable abierta en detalle dentro del catálogo
  analisisVarFilterDim: "",        // filtro de dimensión en el catálogo de variables
  analisisCompareMode: "semana",   // "hoy_ayer" | "semana" | "mes" | "dia1_hoy" | "rango"
  analisisCompareVarMain: null,    // variable elegida para la comparación de periodos
  analisisCompareVarA: null,       // variable A de la herramienta de correlación
  analisisCompareVarB: null,       // variable B de la herramienta de correlación
  analisisCompareFrom: "",
  analisisCompareTo: "",
  analisisEspejoMessages: [],      // [{role:"user"|"assistant", content, pending?, error?}] — transitorio, no se persiste
  analisisEspejoBusy: false,
  analisisEspejoUnavailable: false, // true si claude.use("sample") devolvió null (no concedido / no disponible)
  analisisReports: [],             // [{id,kind,label,rangeFrom,rangeTo,generatedAt,text}] — persistido en config/analisisReports
  analisisReportsLoaded: false,
  analisisReportBusy: null,        // "semana" | "mes" | "300dias" | null mientras se genera un informe

  // ---- Mi evolución (gamificación) ----
  gamSubtab: "inicio",
  gamVidaEmocionalRango: "todo", // todo | 5y | 1y — filtro de periodo en Mi evolución → Mi vida emocional
  gamProfile: null,                // {xp,level,streakDaily:{current,best,hadBreakAfter7},streakWeekly:{...},streakMonthly:{...},restDays:[],milestonesHit:[],badges:[], madrugador:false, nocturno:false} — config/gamificationProfile
  gamProfileLoaded: false,
  gamAwardedKeys: {},
  expInflight: {},                 // claves de EXP enviadas al servidor y aún sin respuesta
  expMigrationAsked: false,
  expBudget: null, expBudgetHit: false,               // {activityKey:true} índice local de lo ya otorgado (anti-duplicados) — gamificationXp
  gamXpHistory: [],                 // [{id,source,amount,label,at}] — gamificationXp, para el historial de movimientos
  gamXpHistoryLoaded: false,
  gamChallenges: [],                // [{id,catalogId,title,desc,category,modality,metric,goalValue,progress,status,xpReward,startedAt,deadline,completedAt,custom}]
  gamChallengesLoaded: false,
  gamConfig: null,                  // config/gamificationConfig — catálogo admin-editable (niveles, valores XP, insignias y retos EXTRA sobre los de base)
  gamConfigLoaded: false,
  gamLevelUpPending: null,          // {level,name} transitorio, dispara la animación de subida de nivel y se limpia al verla
  gamBadgeUnlockPending: [],        // [{id,label,...}] insignias recién desbloqueadas pendientes de mostrar
  gamChallengeFilterCategory: "",
  gamChallengeFilterModality: "",
  retosSubtab: "sugeridos",         // "sugeridos" | "crear" | "aceptados" — sub-navegación interna de Retos
  retoPersonal: null,                // config/retoPersonal — compromiso personalizado de "Diseña tu propio reto": {crecimiento,ejercicio,nutricion,sueno,generatedIds,createdAt}
  retoCompromiso: null, retoCompromisoLoaded: false,   // config/retoCompromiso — respuestas de las 7 preguntas del plan de 300 días
  retosPlan: [], retosPlanLoaded: false,               // retosPlan/{id} — retos generados por el motor (historial incluido)
  rtForm: null, rtView: "hoy", rtHistFilter: "todos", rtMsg: null, rtJustCreated: false,
  retoPersonalLoaded: false,
  retoWizardStep: 0,                 // 0=intro, 1=crecimiento, 2=ejercicio, 3=nutrición, 4=sueño, 5=resumen — pasos de "Diseña tu propio reto"
  retoWizardDraft: null,             // copia editable del compromiso mientras se recorre el asistente
  gamLeaderboardScope: "historico", // "historico" | "amigos" — ver nota de diseño sobre por qué no hay semanal/mensual/por-categoría
  gamAdminTab: "niveles",           // dentro del panel de administración de gamificación

  // ---- Comunidad ----
  userApi:null, userApiLoaded:false,
  me:{id:null, name:"", avatarUrl:"", color:"#6B6A74", email:null, isOwner:false, canEdit:false},
  communitySubtab: "muro",
  communityProfiles:{}, communityProfilesLoaded:false,        // uid -> {bio,interests,personalGoals,joinedAt,blockedUids,shareDefaults}
  communityFollows:{}, communityFollowsLoaded:false,            // uid -> {following:[uid,...]}
  communityReactions:{}, communityReactionsLoaded:false,        // uid -> {byPost:{postId:type}}
  communityPosts:[], communityPostsLoaded:false,
  communityComments:[], communityCommentsLoaded:false,
  communityGroups:[], communityGroupsLoaded:false,
  communityChallenges:[], communityChallengesLoaded:false,
  communityChallengeProgress:[], communityChallengeProgressLoaded:false,
  communityDmThreads:[], communityDmThreadsLoaded:false,
  communityNotifications:{items:[]}, communityNotificationsLoaded:false, notifTrashView:false,
  communityGroupSearch:"", communityChallengePrefillGroupId:null,
  communityProfileCache:{},         // uid -> {name,avatarUrl,color} resolved via user.profiles(), refreshed on render
  communityFeedOrder:"recientes",
  communityFeedGroupFilter:null,
  communityComposerOpen:false,
  communityOpenComments:{},          // transient: {postId:true}
  communityActiveGroupId:null,       // transient: viewing a group's detail
  communityActiveChallengeId:null,
  communityViewProfileUid:null,      // transient: viewing someone's public profile
  communityActiveConvUid:null,       // transient: open DM thread (the OTHER participant's uid)
  communityMentionQuery:null,        // transient: {forField, query} while an @mention dropdown is open
  communityMentionResults:[],
  communitySharePending:null,        // transient: {sourceId,label,text,category} awaiting confirmation
  communityShareOpen:false,
  communityShareEmptyNote:null,      // transient: aviso inline cuando una fuente para compartir no tiene datos todavía
  communityReportOpenFor:null,       // transient: id de publicación cuyo mini-formulario de reporte está abierto
  lpAyudaBusy:{},                    // transient: {"leccionId|índice": true} — qué botón "Ayuda" de una tarea de lección está generando un borrador
  appVisitStreak:{lastVisitDate:null, streak:0}, appVisitStreakLoaded:false, // días consecutivos abriendo la app (ver appStreakDays())
  _appVisitChecked:false,            // transient: evita recalcular/escribir la racha de visitas en cada pasada de subscribeAll()
  diarioModuleViewBySubtab:{},       // transient: {subtabId: "actividad"|"comunidad"} — qué pestaña del encabezado está activa por sección de Tareas diarias
};
applyResolvedTab(resolveTabFromHash(location.hash));

/* ---------- Day doc helpers ---------- */
function blankDay(dateISO){
  var type = dayType(dateISO);
  var exercises = [];
  if(type==="gym"){
    for(var i=0;i<8;i++){ exercises.push({name:"Ejercicio "+(i+1), done:false}); }
  }
  return {
    date: dateISO,
    workout: {
      type: type,
      exercises: exercises,
      cardioDone:false, cardioMinutes: type==="cardio"?20:20, cardioType: type==="cardio"?"Caminar":"",
      cardioKm:""
    },
    nutrition: { healthy:null, note:"" },
    sleep: { hours:null, quality:null, note:"" },
    gratitudeRead: {},     // {gratitudeItemId: true} — agradecimientos fijos leídos ese día
    affirmationsRead: {},  // {affirmationId: true} — afirmaciones de abundancia leídas ese día
    icpBeliefsRead: {},    // {beliefId: true} — creencias fijas leídas ese día
    visualizacionDone: {}  // {exerciseId: true} — ejercicios de visualización realizados ese día
  };
}
function getDay(dateISO){
  var stored = state.days[dateISO];
  var blank = blankDay(dateISO);
  if(!stored) return blank;
  // shallow+1-level merge so missing nested fields fall back safely
  var out = {date:dateISO};
  ["workout","nutrition","sleep","gratitudeRead","affirmationsRead","icpBeliefsRead","visualizacionDone"].forEach(function(k){
    out[k] = Object.assign({}, blank[k], stored[k]||{});
  });
  if(stored.workout && stored.workout.exercises) out.workout.exercises = stored.workout.exercises;
  return out;
}
function isWorkoutDone(day){
  if(day.workout.type==="rest") return true;
  if(day.workout.type==="cardio") return !!day.workout.cardioDone;
  var allEx = day.workout.exercises.length>0 && day.workout.exercises.every(function(e){return e.done;});
  return allEx && !!day.workout.cardioDone;
}
function saveDay(dateISO, fullDayObj){
  state.days[dateISO] = fullDayObj;
  if(typeof gamOnDaySaved==="function") gamOnDaySaved(dateISO, fullDayObj);
  if(!state.db) return;
  uColl("days").doc(dateISO).set(fullDayObj).catch(function(e){ console.error("save day failed",e); });
}
function mutateDay(dateISO, mutator){
  var day = getDay(dateISO);
  mutator(day);
  saveDay(dateISO, day);
  return day;
}

/* ---------- DB bootstrap ---------- */
function setDbBanner(show, detail){
  state.dbUnavailable = show;
  var el = document.getElementById("db-banner");
  if(el) el.hidden = !show;
  var detailEl = document.getElementById("db-banner-detail");
  if(detailEl) detailEl.textContent = (show && detail) ? ("("+detail+")") : "";
}
function initDb(){
  // Sin Claude (o sin acceso a su base de datos) la app ya no muestra un aviso: pasa al
  // modo independiente, que guarda en este navegador y pide iniciar sesión (ver tvStartLocal).
  if(!window.claude || !window.claude.use){ tvStartLocal(); return; }
  var api = window.claude;
  window.claude.use("db").then(function(db){
    if(window.claude!==api) return;
    if(!db){ if(!api.__local) tvStartLocal(); return; }
    state.db = db;
    setDbBanner(false);
    subscribeAll();
  }).catch(function(err){
    console.warn("[The Value] Sin acceso a la base de datos de Claude; se usa el modo independiente.", err);
    if(window.claude===api && !api.__local) tvStartLocal();
  });
  initUser();
}
function initUser(){
  if(!window.claude || !window.claude.use){ state.userApiLoaded = true; return; }
  var api = window.claude;
  window.claude.use("user").then(function(user){
    if(window.claude!==api) return;   // se cambió al modo independiente mientras tanto
    state.userApi = user;
    state.userApiLoaded = true;
    if(!user){ renderAll(); return; }
    user.me().then(function(viewer){
      state.me = viewer || state.me;
      // Mi id suele llegar un instante después de que subscribeAll() ya corrió una vez
      // (initDb/initUser son paralelos) — sin esto, mi bandeja de notificaciones (que
      // depende de conocer mi uid) tendría que esperar hasta el siguiente ciclo de 15s.
      if(state.db) subscribeAll();
      else if(state.activeTab==="comunidad" || state.activeTab==="notificaciones") renderAll();
    }).catch(function(){});
  }).catch(function(){ state.userApiLoaded = true; });
}
/* Resuelve nombre/avatar/color EN VIVO (nunca se guardan) para un conjunto de ids;
   actualiza la caché local y vuelve a pintar cuando llegan nombres nuevos. */
function communityResolveProfiles(ids, onReady){
  ids = (ids||[]).filter(function(id){ return id && !state.communityProfileCache[id]; });
  if(!state.userApi || ids.length===0){ if(onReady) onReady(); return; }
  state.userApi.profiles(ids).then(function(map){
    Object.keys(map).forEach(function(id){ state.communityProfileCache[id] = map[id]; });
    if(onReady) onReady();
    else if(state.activeTab==="comunidad") renderAll();
  }).catch(function(){ if(onReady) onReady(); });
}
function communityDisplayFor(uid){
  if(!uid) return {name:"Alguien", avatarUrl:"", color:"#6B6A74", isMe:false};
  if(state.me.id && uid===state.me.id) return {name: state.me.name||"Tú", avatarUrl: tvMyAvatar(), color: state.me.color, isMe:true};
  var p = state.communityProfileCache[uid];
  if(p) return {name: p.name || "Alguien", avatarUrl: p.avatarUrl, color: p.color, isMe:false, guest: p.guest};
  communityResolveProfiles([uid]);
  return {name:"Cargando…", avatarUrl:"", color:"#9B99A3", isMe:false};
}
function subscribeOne(name, fn){
  try{
    fn();
  }catch(e){
    state.dbErrors[name] = "throw:"+(e && e.message ? e.message : e);
    console.error(name+" subscribe threw", e);
    onDataChange();
  }
}

/* ---------- Datos por usuario (multiusuario) ----------
   Cada persona que abre The Value tiene su propio Diario, Cuerpo, ICP y Análisis,
   completamente separados de los de cualquier otra persona — ni siquiera el dueño del
   artefacto puede leer los de otra persona. Esto usa el espacio reservado y privado por
   diseño "data/users/<id>/" de la capacidad db (ver artifact-capabilities): no hace falta
   declarar reglas de permisos para él, la plataforma ya lo aísla por persona. Los
   catálogos compartidos (comunidad, configuración de gamificación del panel de admin,
   etc.) NO pasan por aquí — siguen usando state.db.doc/collection directamente.
   (myUid() ya existe más abajo, junto al resto de helpers de Comunidad — se reutiliza
   tal cual, sin redeclararla aquí, para no tener dos definiciones de lo mismo.)

   IMPORTANTE sobre las rutas: la capacidad db real exige que toda ruta tenga paridad
   par/impar estricta (collection() solo acepta un número IMPAR de segmentos, doc() solo
   un número PAR) y lanza una excepción síncrona si no se cumple. "data/users/<uid>/days"
   tiene 4 segmentos (par) — inválido para collection(). Este bug estuvo presente toda la
   sesión y nunca se notó porque el stub de desarrollo (claude-stub.js) no valida esto, así
   que todo "funcionaba" en local pero NINGUNA lectura/escritura personal llegó jamás a
   completarse en el artifact real — de ahí que las secciones se quedaran cargando para
   siempre. Arreglo: todo cuelga de un documento ancla fijo (data/users/<uid>/app, 4
   segmentos, válido), y uColl/uDoc arman la ruta desde ahí alternando collection/doc para
   mantener la paridad correcta sin importar la profundidad. */
function uRoot(){ return state.db.collection("data/users/"+myUid()).doc("app"); }
function uColl(name){ return uRoot().collection(name); }
function uDoc(path){
  var parts = String(path).split("/");
  if(parts.length===1) return uRoot().collection("_flags").doc(parts[0]);
  return uRoot().collection(parts[0]).doc(parts.slice(1).join("/"));
}

var LEGACY_PERSONAL_COLLECTIONS = ["days","purpose","igpHistory","valuesHistory","principlesHistory","icpWorkshops","icpThoughts","fisicoEntrenamientos","fisicoMedidas"];
var LEGACY_PERSONAL_DOCS = ["config/affirmationRatings","config/gratitudeRatings","config/icpBeliefRatings","config/icpBeliefsList","config/icpNegCategories","config/valueDefinitions","config/settings","config/analisisReports"];
/* La primera vez que el dueño original del artefacto (quien ya tenía datos guardados en
   las rutas antiguas y planas, de antes de que The Value fuera multiusuario) entra con su
   identidad, copiamos todo su historial existente a su propio espacio privado por usuario,
   para no perder ni un solo registro. Se marca con un documento bandera para que esto
   corra una única vez; nunca se ejecuta para alguien que no sea el dueño (las rutas
   antiguas son de solo lectura/escritura para el dueño de todas formas). */
function migrateLegacyOwnerDataIfNeeded(onDone){
  try{
    if(!state.db || !state.me.isOwner || !myUid()){ if(onDone) onDone(); return; }
    var flagDoc = uDoc("_legacyMigrated");
    flagDoc.get().then(function(snap){
      if(snap.exists){ if(onDone) onDone(); return; }
      var tasks = [];
      LEGACY_PERSONAL_COLLECTIONS.forEach(function(name){
        tasks.push(state.db.collection(name).get().then(function(snap2){
          return Promise.all(snap2.docs.map(function(d){ return uColl(name).doc(d.id).set(d.data()); }));
        }).catch(function(e){ console.error("migración "+name+" falló",e); }));
      });
      LEGACY_PERSONAL_DOCS.forEach(function(path){
        tasks.push(state.db.doc(path).get().then(function(snap2){
          if(snap2.exists) return uDoc(path).set(snap2.data());
        }).catch(function(e){ console.error("migración "+path+" falló",e); }));
      });
      Promise.all(tasks).then(function(){
        flagDoc.set({done:true, at:new Date().toISOString()}).catch(function(){});
        if(onDone) onDone();
      });
    }).catch(function(e){ console.error("no se pudo comprobar la migración",e); if(onDone) onDone(); });
  }catch(e){
    // Una ruta "config/_legacyMigrated" inválida (u otro throw síncrono aquí) no debe
    // bloquear el resto de subscribeAll(): sin este catch, el error se propaga hasta
    // romper la carga de TODAS las secciones, no solo la migración.
    console.error("migración heredada: error síncrono", e);
    if(onDone) onDone();
  }
}
/* 30 dic: un documento que llega tarde del servidor no pisa lo que ya guardaste en este dispositivo.
   Si lo local tiene una fecha de guardado (updatedAt) más nueva que la del servidor, se queda lo local.
   Así una lección marcada como hecha no «se deshace» sola y no hay que volver a pulsar «Registrar». */
function tvLocalNewer(local, snap){
  try{
    if(!local || typeof local!=="object" || !local.updatedAt) return false;
    var srv = snap && snap.exists ? (snap.data()||{}) : null;
    if(!srv) return true;
    return !!srv.updatedAt ? String(local.updatedAt) > String(srv.updatedAt) : true;
  }catch(e){ return false; }
}
function loadOnce(name, queryFn, onOk){
  try{
    queryFn().get().then(function(snap){
      onOk(snap);
      delete state.dbErrors[name];
      onDataChange();
    }).catch(function(e){
      state.dbErrors[name] = (e && e.code) ? e.code : ("err:"+(e&&e.message?e.message:e));
      console.error(name+" get error",e);
      onDataChange();
    });
  }catch(e){
    state.dbErrors[name] = "throw:"+(e && e.message ? e.message : e);
    console.error(name+" get threw", e);
    onDataChange();
  }
}
function subscribeAll(){
  var db = state.db;
  state.dbErrors = {};
  state.subscribeStartedAt = Date.now();
  tvCmsRefresh();

  // Los datos personales (días, propósito, ICP, físico, ajustes, informes) viven bajo
  // data/users/<uid>/... — privado por persona. Mientras la identidad (myUid()) no haya
  // resuelto todavía, nos saltamos esta parte por completo (sin construir rutas
  // "data/users/null/..."): subscribeAll() se vuelve a llamar automáticamente en cuanto
  // state.me.id llega (ver initUser()), y esa segunda pasada sí entra aquí.
  if(myUid()){
    // Si este visitante es el propietario original y todavía no se migraron sus datos
    // históricos (guardados antes de este cambio a arquitectura multiusuario) desde las
    // rutas planas antiguas a su espacio personal nuevo, los copiamos una sola vez. No
    // encadenamos un subscribeAll() desde aquí (evitaríamos un bucle, ya que esta función
    // se re-ejecuta sola cada 15s): el refresco automático recogerá los datos migrados en
    // la siguiente pasada.
    migrateLegacyOwnerDataIfNeeded();

  // "Racha" general que se muestra en toda la app (icp-streak-pill): días CALENDARIO
  // consecutivos en los que se abrió la app, sin exigir ninguna tarea concreta completada
  // ese día — antes cada pantalla mostraba una racha distinta (lectura de creencias,
  // valores/principios con historial, etc.) y ninguna coincidía con "entré a la app",
  // que es lo único que el usuario puede observar a simple vista. state._appVisitChecked
  // evita recalcular/escribir en cada pasada de los 15s de subscribeAll(), solo la primera
  // vez que esta sesión confirma la identidad y los datos.
  loadOnce("appVisitStreak", function(){ return uDoc("config/appVisitStreak"); }, function(snap){
    var data = snap.exists ? (snap.data()||{}) : {lastVisitDate:null, streak:0};
    if(!state._appVisitChecked){
      state._appVisitChecked = true;
      var today = todayISO();
      if(data.lastVisitDate !== today){
        var streak = (data.lastVisitDate === addDaysISO(today,-1)) ? (data.streak||0)+1 : 1;
        data = {lastVisitDate: today, streak: streak};
        uDoc("config/appVisitStreak").set(data).catch(function(e){console.error("appVisitStreak write failed",e);});
      }
    }
    state.appVisitStreak = data;
    state.appVisitStreakLoaded = true;
  });

  loadOnce("days", function(){ return uColl("days").limit(400); }, function(snap){
    snap.docs.forEach(function(d){ state.days[d.id] = d.data(); });
  });

  loadOnce("purpose", function(){ return uColl("purpose"); }, function(snap){
    state.purpose = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.purposeLoaded = true;
  });

  loadOnce("valuesHistory", function(){ return uColl("valuesHistory").orderBy("date","asc").limit(400); }, function(snap){
    state.valuesHistory = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.valuesLoaded = true;
  });
  /* Valores (documento «Tareas valores»): lo recién tocado aquí se conserva frente a la recarga. */
  loadOnce("fortalezas", function(){ return uDoc("config/fortalezas"); }, function(snap){
    if(!(state.fortalezasLocalAt && Date.now()-state.fortalezasLocalAt < 25000) && !tvLocalNewer(state.fortalezas, snap)) state.fortalezas = snap.exists ? (snap.data()||{}) : {};
    state.fortalezasLoaded = true;
  });
  loadOnce("emocionesMem", function(){ return uDoc("config/emociones"); }, function(snap){
    if(!(state.emocionesMemLocalAt && Date.now()-state.emocionesMemLocalAt < 25000) && !tvLocalNewer(state.emocionesMem, snap)) state.emocionesMem = snap.exists ? (snap.data()||{}) : {};
    state.emocionesMemLoaded = true;
  });
  loadOnce("propositoMod", function(){ return uDoc("config/propositoMod"); }, function(snap){
    if(!(state.propositoModLocalAt && Date.now()-state.propositoModLocalAt < 25000) && !tvLocalNewer(state.propositoMod, snap)) state.propositoMod = snap.exists ? (snap.data()||{}) : {};
    state.propositoModLoaded = true;
  });
  loadOnce("agradecimiento", function(){ return uDoc("config/agradecimiento"); }, function(snap){
    if(!(state.agradecimientoLocalAt && Date.now()-state.agradecimientoLocalAt < 25000) && !tvLocalNewer(state.agradecimiento, snap)) state.agradecimiento = snap.exists ? (snap.data()||{}) : {};
    state.agradecimientoLoaded = true;
  });
  loadOnce("abundanciaMod", function(){ return uDoc("config/abundancia"); }, function(snap){
    if(!(state.abundanciaModLocalAt && Date.now()-state.abundanciaModLocalAt < 25000) && !tvLocalNewer(state.abundanciaMod, snap)) state.abundanciaMod = snap.exists ? (snap.data()||{}) : {};
    state.abundanciaModLoaded = true;
  });
  loadOnce("visualizacionMod", function(){ return uDoc("config/visualizacion"); }, function(snap){
    if(!(state.visualizacionModLocalAt && Date.now()-state.visualizacionModLocalAt < 25000) && !tvLocalNewer(state.visualizacionMod, snap)) state.visualizacionMod = snap.exists ? (snap.data()||{}) : {};
    state.visualizacionModLoaded = true;
  });
  loadOnce("pensamientosMod", function(){ return uDoc("config/pensamientos"); }, function(snap){
    if(!(state.pensamientosModLocalAt && Date.now()-state.pensamientosModLocalAt < 25000) && !tvLocalNewer(state.pensamientosMod, snap)) state.pensamientosMod = snap.exists ? (snap.data()||{}) : {};
    state.pensamientosModLoaded = true;
  });
  loadOnce("valoresDiario", function(){ return uDoc("config/valoresDiario"); }, function(snap){
    if(!(state.valoresDiarioLocalAt && Date.now()-state.valoresDiarioLocalAt < 25000) && !tvLocalNewer(state.valoresDiario, snap)) state.valoresDiario = snap.exists ? (snap.data()||{}) : {};
    state.valoresDiarioLoaded = true;
  });
  loadOnce("perdonMod", function(){ return uDoc("config/perdon"); }, function(snap){
    if(!(state.perdonModLocalAt && Date.now()-state.perdonModLocalAt < 25000) && !tvLocalNewer(state.perdonMod, snap)) state.perdonMod = snap.exists ? (snap.data()||{}) : {};
    state.perdonModLoaded = true;
  });
  loadOnce("propositoPrograma", function(){ return uDoc("config/propositoPrograma"); }, function(snap){
    if(!(state.propositoProgLocalAt && Date.now()-state.propositoProgLocalAt < 25000) && !tvLocalNewer(state.propositoProg, snap)) state.propositoProg = snap.exists ? (snap.data()||{}) : {};
    state.propositoProgLoaded = true;
  });
  loadOnce("visualizacionPrograma", function(){ return uDoc("config/visualizacionPrograma"); }, function(snap){
    if(!(state.visualizacionProgLocalAt && Date.now()-state.visualizacionProgLocalAt < 25000) && !tvLocalNewer(state.visualizacionProg, snap)) state.visualizacionProg = snap.exists ? (snap.data()||{}) : {};
    state.visualizacionProgLoaded = true;
  });
  loadOnce("abundanciaPrograma", function(){ return uDoc("config/abundanciaPrograma"); }, function(snap){
    if(!(state.abundanciaProgLocalAt && Date.now()-state.abundanciaProgLocalAt < 25000) && !tvLocalNewer(state.abundanciaProg, snap)) state.abundanciaProg = snap.exists ? (snap.data()||{}) : {};
    state.abundanciaProgLoaded = true;
  });
  loadOnce("gratitudPrograma", function(){ return uDoc("config/gratitudPrograma"); }, function(snap){
    if(!(state.gratitudProgLocalAt && Date.now()-state.gratitudProgLocalAt < 25000) && !tvLocalNewer(state.gratitudProg, snap)) state.gratitudProg = snap.exists ? (snap.data()||{}) : {};
    state.gratitudProgLoaded = true;
  });
  loadOnce("emocionesPrograma", function(){ return uDoc("config/emocionesPrograma"); }, function(snap){
    if(!(state.emocionesProgLocalAt && Date.now()-state.emocionesProgLocalAt < 25000) && !tvLocalNewer(state.emocionesProg, snap)) state.emocionesProg = snap.exists ? (snap.data()||{}) : {};
    state.emocionesProgLoaded = true;
  });
  loadOnce("capacidadesPrograma", function(){ return uDoc("config/capacidadesPrograma"); }, function(snap){
    if(!(state.capacidadesProgLocalAt && Date.now()-state.capacidadesProgLocalAt < 25000) && !tvLocalNewer(state.capacidadesProg, snap)) state.capacidadesProg = snap.exists ? (snap.data()||{}) : {};
    state.capacidadesProgLoaded = true;
  });
  loadOnce("valoresPrograma", function(){ return uDoc("config/valoresPrograma"); }, function(snap){
    if(!(state.valoresProgLocalAt && Date.now()-state.valoresProgLocalAt < 25000) && !tvLocalNewer(state.valoresProg, snap)) state.valoresProg = snap.exists ? (snap.data()||{}) : {};
    state.valoresProgLoaded = true;
  });
  loadOnce("mapaVidaPrograma", function(){ return uDoc("config/mapaVidaPrograma"); }, function(snap){
    if(!(state.mapaVidaProgLocalAt && Date.now()-state.mapaVidaProgLocalAt < 25000) && !tvLocalNewer(state.mapaVidaProg, snap)) state.mapaVidaProg = snap.exists ? (snap.data()||{}) : {};
    state.mapaVidaProgLoaded = true;
  });
  loadOnce("perdonIcpPrograma", function(){ return uDoc("config/perdonIcpPrograma"); }, function(snap){
    if(!(state.perdonIcpProgLocalAt && Date.now()-state.perdonIcpProgLocalAt < 25000) && !tvLocalNewer(state.perdonIcpProg, snap)) state.perdonIcpProg = snap.exists ? (snap.data()||{}) : {};
    state.perdonIcpProgLoaded = true;
    if(state.activeTab==="icp" && state.icpSubtab==="perdonIcp") renderAll();
  });
  loadOnce("creenciasIcp", function(){ return uDoc("config/creenciasIcp"); }, function(snap){
    if(!(state.creenciasIcpLocalAt && Date.now()-state.creenciasIcpLocalAt < 25000) && !tvLocalNewer(state.creenciasIcp, snap)) state.creenciasIcp = snap.exists ? (snap.data()||{}) : {};
    state.creenciasIcpLoaded = true;
  });
  loadOnce("creenciasMod", function(){ return uDoc("config/creencias"); }, function(snap){
    if(!(state.creenciasModLocalAt && Date.now()-state.creenciasModLocalAt < 25000) && !tvLocalNewer(state.creenciasMod, snap)) state.creenciasMod = snap.exists ? (snap.data()||{}) : {};
    state.creenciasModLoaded = true;
  });
  loadOnce("valoresEval", function(){ return uDoc("config/valoresEval"); }, function(snap){
    if(!(state.valoresEvalLocalAt && Date.now()-state.valoresEvalLocalAt < 25000) && !tvLocalNewer(state.valoresEval, snap)) state.valoresEval = snap.exists ? (snap.data()||{}) : {};
    state.valoresEvalLoaded = true;
  });
  loadOnce("valoresMeses", function(){ return uColl("valoresMeses").limit(120); }, function(snap){
    var m = {}; snap.docs.forEach(function(d){ m[d.id] = d.data(); });
    if(state.valoresMesesLocalAt && Date.now()-state.valoresMesesLocalAt < 25000) Object.keys(state.valoresMeses||{}).forEach(function(k){ m[k] = state.valoresMeses[k]; });
    state.valoresMeses = m; state.valoresMesesLoaded = true;
  });
  loadOnce("valoresSemanas", function(){ return uColl("valoresSemanas").limit(260); }, function(snap){
    var m = {}; snap.docs.forEach(function(d){ m[d.id] = d.data(); });
    if(state.valoresSemanasLocalAt && Date.now()-state.valoresSemanasLocalAt < 25000) Object.keys(state.valoresSemanas||{}).forEach(function(k){ var w = state.valoresSemanas[k]; if(w && (w.at || Object.keys(w.items||{}).length || Object.keys(w.plans||{}).length)) m[k] = w; });
    state.valoresSemanas = m; state.valoresSemanasLoaded = true;
  });

  loadOnce("valueDefinitions", function(){ return uDoc("config/valueDefinitions"); }, function(snap){
    state.valueDefinitions = snap.exists ? (snap.data()||{}) : {};
    state.valueDefinitionsLoaded = true;
  });
  loadOnce("caminoCompromisos", function(){ return uDoc("config/caminoCompromisos"); }, function(snap){
    state.caminoCompromisosText = snap.exists ? ((snap.data()||{}).text||"") : "";
    state.caminoCompromisosLoaded = true;
  });
  loadOnce("caminoPotencial", function(){ return uDoc("config/caminoPotencial"); }, function(snap){
    state.caminoPotencial = snap.exists ? Object.assign({fortalezas:"",debilidades:"",habilidades:"",oportunidades:""}, snap.data()||{}) : {fortalezas:"",debilidades:"",habilidades:"",oportunidades:""};
    state.caminoPotencialLoaded = true;
  });
  loadOnce("caminoBarreras", function(){ return uDoc("config/caminoBarreras"); }, function(snap){
    state.caminoBarrerasText = snap.exists ? ((snap.data()||{}).text||"") : "";
    state.caminoBarrerasLoaded = true;
  });
  loadOnce("caminoRelaciones", function(){ return uDoc("config/caminoRelaciones"); }, function(snap){
    state.caminoRelacionesText = snap.exists ? ((snap.data()||{}).text||"") : "";
    state.caminoRelacionesLoaded = true;
  });
  loadOnce("caminoContribucion", function(){ return uDoc("config/caminoContribucion"); }, function(snap){
    state.caminoContribucionText = snap.exists ? ((snap.data()||{}).text||"") : "";
    state.caminoContribucionLoaded = true;
  });
  loadOnce("caminoProyecto", function(){ return uDoc("config/caminoProyecto"); }, function(snap){
    state.caminoProyecto = snap.exists ? Object.assign({nombre:"",beneficiarios:"",plan:"",indicadores:""}, snap.data()||{}) : {nombre:"",beneficiarios:"",plan:"",indicadores:""};
    state.caminoProyectoLoaded = true;
  });
  loadOnce("caminoReflexionFinal", function(){ return uDoc("config/caminoReflexionFinal"); }, function(snap){
    state.caminoReflexionFinalText = snap.exists ? ((snap.data()||{}).text||"") : "";
    state.caminoReflexionFinalLoaded = true;
  });
  loadOnce("caminoLevelsCompleted", function(){ return uDoc("config/caminoLevelsCompleted"); }, function(snap){
    state.caminoLevelsCompleted = snap.exists ? (snap.data()||{}) : {};
    state.caminoLevelsCompletedLoaded = true;
  });
  loadOnce("affirmationRatings", function(){ return uDoc("config/affirmationRatings"); }, function(snap){
    state.affirmationRatings = snap.exists ? (snap.data()||{}) : {};
    state.affirmationRatingsLoaded = true;
  });
  loadOnce("affirmationsList", function(){ return uDoc("config/affirmationsList"); }, function(snap){
    var items = snap.exists ? (snap.data()||{}).items : null;
    state.affirmationsList = (Array.isArray(items) && items.length) ? items : AFFIRMATIONS.slice();
    state.affirmationsListLoaded = true;
    if(!snap.exists && state.db) uDoc("config/affirmationsList").set({items: state.affirmationsList}).catch(function(e){console.error(e);});
  });
  loadOnce("gratitudeList", function(){ return uDoc("config/gratitudeList"); }, function(snap){
    var items = snap.exists ? (snap.data()||{}).items : null;
    state.gratitudeList = (Array.isArray(items) && items.length) ? items : GRATITUDE_ITEMS.slice();
    state.gratitudeListLoaded = true;
    if(!snap.exists && state.db) uDoc("config/gratitudeList").set({items: state.gratitudeList}).catch(function(e){console.error(e);});
  });
  loadOnce("gratitudeRatings", function(){ return uDoc("config/gratitudeRatings"); }, function(snap){
    state.gratitudeRatings = snap.exists ? (snap.data()||{}) : {};
    state.gratitudeRatingsLoaded = true;
  });

  loadOnce("principlesHistory", function(){ return uColl("principlesHistory").orderBy("date","asc").limit(400); }, function(snap){
    state.principlesHistory = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.principlesLoaded = true;
  });

  loadOnce("icpWorkshops", function(){ return uColl("icpWorkshops"); }, function(snap){
    var fromServer = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    var byId = {}; fromServer.forEach(function(w){ byId[w.id]=w; });
    // Si acabamos de crear/editar un taller aquí mismo, lo conservamos un rato aunque el
    // servidor todavía no lo refleje (evita que un registro recién hecho "desaparezca"
    // por una recarga de datos que llega antes de que el guardado se propague).
    var RECENT_MS = 25000, now = Date.now();
    (state.icpWorkshops||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.icpWorkshops = Object.keys(byId).map(function(id){return byId[id];});
    state.icpWorkshopsLoaded = true;
  });

  loadOnce("icpBeliefRatings", function(){ return uDoc("config/icpBeliefRatings"); }, function(snap){
    state.icpBeliefRatings = snap.exists ? (snap.data()||{}) : {};
    state.icpBeliefsLoaded = true;
  });

  loadOnce("icpMeditationCounts", function(){ return uDoc("config/icpMeditationCounts"); }, function(snap){
    state.icpMeditationCounts = snap.exists ? (snap.data()||{}) : {};
    state.icpMeditationCountsLoaded = true;
  });
  loadOnce("icpMeditationNotes", function(){ return uDoc("config/icpMeditationNotes"); }, function(snap){
    // Si acabas de escribir, no se pisa con lo que llega del servidor.
    if(!(state.icpMeditationNotesLocalAt && Date.now()-state.icpMeditationNotesLocalAt < 25000) && !tvLocalNewer(state.icpMeditationNotes, snap)) state.icpMeditationNotes = snap.exists ? (snap.data()||{}) : {};
    state.icpMeditationNotesLoaded = true;
  });

  loadOnce("icpBeliefsList", function(){ return uDoc("config/icpBeliefsList"); }, function(snap){
    var items = snap.exists ? (snap.data()||{}).items : null;
    state.icpBeliefsList = (Array.isArray(items) && items.length) ? items : ICP_BELIEFS_FIXED.slice();
    state.icpBeliefsListLoaded = true;
    // Si todavía no existe el documento (primera vez), lo creamos con la lista fija de partida.
    if(!snap.exists && state.db) uDoc("config/icpBeliefsList").set({items: state.icpBeliefsList}).catch(function(e){console.error(e);});
  });

  loadOnce("icpThoughts", function(){ return uColl("icpThoughts").limit(1000); }, function(snap){
    state.icpThoughts = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.icpThoughtsLoaded = true;
  });

  loadOnce("icpBeliefTransforms", function(){ return uColl("icpBeliefTransforms").limit(1000); }, function(snap){
    state.icpBeliefTransforms = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.icpBeliefTransformsLoaded = true;
  });

  loadOnce("purposeLessonProgress", function(){ return uColl("purposeLessonProgress").limit(50); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.purposeLessonProgress = map;
    state.purposeLessonProgressLoaded = true;
  });

  loadOnce("principiosLessonProgress", function(){ return uColl("principiosLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.principiosLessonProgress = map;
    state.principiosLessonProgressLoaded = true;
  });

  loadOnce("valoresLessonProgress", function(){ return uColl("valoresLessonProgress").limit(50); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.valoresLessonProgress = map;
    state.valoresLessonProgressLoaded = true;
  });

  loadOnce("creenciasLessonProgress", function(){ return uColl("creenciasLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.creenciasLessonProgress = map;
    state.creenciasLessonProgressLoaded = true;
  });

  loadOnce("gratitudIcpLessonProgress", function(){ return uColl("gratitudIcpLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.gratitudIcpLessonProgress = map;
    state.gratitudIcpLessonProgressLoaded = true;
  });

  loadOnce("abundanciaIcpLessonProgress", function(){ return uColl("abundanciaIcpLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.abundanciaIcpLessonProgress = map;
    state.abundanciaIcpLessonProgressLoaded = true;
  });

  loadOnce("emocionesIcpLessonProgress", function(){ return uColl("emocionesIcpLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.emocionesIcpLessonProgress = map;
    state.emocionesIcpLessonProgressLoaded = true;
  });

  loadOnce("visualizacionIcpLessonProgress", function(){ return uColl("visualizacionIcpLessonProgress").limit(200); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.visualizacionIcpLessonProgress = map;
    state.visualizacionIcpLessonProgressLoaded = true;
  });

  loadOnce("perdonIcpLessonProgress", function(){ return uColl("perdonIcpLessonProgress").limit(50); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.perdonIcpLessonProgress = map;
    state.perdonIcpLessonProgressLoaded = true;
  });

  loadOnce("emotions", function(){ return uColl("emotions").limit(1000); }, function(snap){
    state.emotions = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.emotionsLoaded = true;
  });

  loadOnce("forgivenessItems", function(){ return uColl("forgivenessItems").limit(1000); }, function(snap){
    state.forgivenessItems = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.forgivenessItemsLoaded = true;
  });

  loadOnce("visualizations", function(){ return uColl("visualizations").limit(1000); }, function(snap){
    state.visualizations = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.visualizationsLoaded = true;
  });

  loadOnce("journalEntries", function(){ return uColl("journalEntries").limit(1000); }, function(snap){
    state.journalEntries = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.journalEntriesLoaded = true;
  });
  // Notas que llegan desde WhatsApp (las guarda el servidor; aquí se ven, se pasan al texto o se borran).
  loadOnce("journalNotes", function(){ return uColl("journalNotes").limit(500); }, function(snap){
    state.journalNotes = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.journalNotesLoaded = true;
  });

  loadOnce("icpNegCategories", function(){ return uDoc("config/icpNegCategories"); }, function(snap){
    state.icpNegCategories = (snap.exists && snap.data() && snap.data().list && snap.data().list.length) ? snap.data().list : ICP_NEG_CATEGORIES_DEFAULT.slice();
    state.icpNegCategoriesLoaded = true;
  });
  loadOnce("pensamientoAnalisis", function(){ return uDoc("config/pensamientoAnalisis"); }, function(snap){
    state.pensamientoAnalisis = snap.exists ? snap.data() : null;
    state.pensamientoAnalisisLoaded = true;
  });

  loadOnce("mapaVidaItems", function(){ return uColl("mapaVidaItems").limit(1000); }, function(snap){
    state.mapaVidaItems = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.mapaVidaItemsLoaded = true;
  });
  loadOnce("mapaVidaCategorias", function(){ return uDoc("config/mapaVidaCategorias"); }, function(snap){
    if(!(state.mapaVidaCatsLocalAt && Date.now()-state.mapaVidaCatsLocalAt < 25000)){ var d = snap.exists ? (snap.data()||{}) : {}; state.mapaVidaCats = {list: Array.isArray(d.list) ? d.list : []}; }
  });
  loadOnce("mapaVidaActividad", function(){ return uDoc("config/mapaVidaActividad"); }, function(snap){
    if(!(state.mapaVidaActividadLocalAt && Date.now()-state.mapaVidaActividadLocalAt < 25000) && !tvLocalNewer(state.mapaVidaActividad, snap)) state.mapaVidaActividad = snap.exists ? (snap.data()||{}) : {};
    state.mapaVidaActividadLoaded = true;
  });
  loadOnce("mapaVidaLessonProgress", function(){ return uColl("mapaVidaLessonProgress").limit(50); }, function(snap){
    var map = {};
    snap.docs.forEach(function(d){ map[d.id] = d.data(); });
    state.mapaVidaLessonProgress = map;
    state.mapaVidaLessonProgressLoaded = true;
  });
  loadOnce("mapaVidaWhatsappRequests", function(){ return uColl("mapaVidaWhatsappRequests").limit(200); }, function(snap){
    state.mapaVidaWhatsappRequests = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.mapaVidaWhatsappRequestsLoaded = true;
  });
  // Recuerdos aportados por otras personas: ruta compartida (no por-usuario) porque alguien
  // tiene que poder escribir un recuerdo sobre OTRA persona — igual que communityPosts.
  mvImportLocalInbox(db);   // sin servidor: recuerdos que llegaron por enlace en este navegador
  loadOnce("mapaVidaInvitaciones", function(){ return db.collection("mapaVidaInvitaciones").limit(500); }, function(snap){ mvSetInvitesFromSnap(snap); });
  loadOnce("mapaVidaContribuciones", function(){ return db.collection("mapaVidaContribuciones").limit(1000); }, function(snap){
    state.mapaVidaContribuciones = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.mapaVidaContribucionesLoaded = true;
  });

  loadOnce("capacidadesItems", function(){ return uColl("capacidadesItems").limit(1000); }, function(snap){
    state.capacidadesItems = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.capacidadesItemsLoaded = true;
  });
  loadOnce("capacidadesNuevas", function(){ return uColl("capacidadesNuevas").limit(1000); }, function(snap){
    state.capacidadesNuevas = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.capacidadesNuevasLoaded = true;
  });
  loadOnce("capacidadesCategorias", function(){ return uDoc("config/capacidadesCategorias"); }, function(snap){
    state.capacidadesCategorias = (snap.exists && snap.data() && snap.data().list && snap.data().list.length) ? snap.data().list : CAPACIDADES_CATEGORIAS_DEFAULT.slice();
    state.capacidadesCategoriasLoaded = true;
  });
  loadOnce("capacidadesLessonProgress", function(){ return uColl("capacidadesLessonProgress").limit(200); }, function(snap){
    var mapCap = {};
    snap.docs.forEach(function(d){ mapCap[d.id] = d.data(); });
    state.capacidadesLessonProgress = mapCap;
    state.capacidadesLessonProgressLoaded = true;
  });

  loadOnce("analisisReports", function(){ return uDoc("config/analisisReports"); }, function(snap){
    var items = snap.exists ? (snap.data()||{}).items : null;
    state.analisisReports = Array.isArray(items) ? items : [];
    state.analisisReportsLoaded = true;
  });

  loadOnce("fisicoEntrenamientos", function(){ return uColl("fisicoEntrenamientos"); }, function(snap){
    var fromServer = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    var byId = {}; fromServer.forEach(function(e){ byId[e.id]=e; });
    // Igual que con los talleres: si acabamos de crear/editar un entrenamiento aquí mismo,
    // lo conservamos un rato aunque el servidor todavía no lo refleje, para que una recarga
    // periódica no borre un cambio recién hecho (p.ej. un ejercicio agregado) antes de que
    // el guardado se propague.
    var RECENT_MS = 25000, now = Date.now();
    (state.fisicoEntrenamientos||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.fisicoEntrenamientos = Object.keys(byId).map(function(id){return byId[id];});
    state.fisicoEntrenamientosLoaded = true;
  });

  loadOnce("fisicoMedidas", function(){ return uColl("fisicoMedidas"); }, function(snap){
    state.fisicoMedidas = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    state.fisicoMedidasLoaded = true;
  });

  // Nutrición: objetivos (perfil) y registro diario de comidas y agua. Igual que en
  // Físico, si se acaba de tocar algo aquí mismo se conserva un rato frente a la recarga.
  loadOnce("onboarding", function(){ return uDoc("config/onboarding"); }, function(snap){
    /* Con la bienvenida abierta no se pisa lo que estás respondiendo. */
    if(!(state.onboardingLocalAt && Date.now()-state.onboardingLocalAt < 25000) && !document.getElementById('onb')) state.onboarding = snap.exists ? (snap.data()||{}) : {};
    state.onboardingLoaded = true;
  });
  loadOnce("nutritionProfile", function(){ return uDoc("config/nutritionProfile"); }, function(snap){
    if(!(state.nutriProfileLocalAt && Date.now()-state.nutriProfileLocalAt < 25000)) state.nutriProfile = snap.exists ? (snap.data()||null) : null;
    state.nutriProfileLoaded = true;
  });
  loadOnce("nutritionLog", function(){ return uColl("nutritionLog").limit(400); }, function(snap){
    var fresh = {}, now = Date.now(), local = state.nutriLog || {}, touched = state.nutriLocalDays || {};
    snap.docs.forEach(function(d){ fresh[d.id] = d.data(); });
    Object.keys(touched).forEach(function(k){ if(now - touched[k] < 25000) fresh[k] = local[k]; });
    state.nutriLog = fresh;
    state.nutriLogLoaded = true;
  });
  loadOnce("nutritionDiets", function(){ return uDoc("config/nutritionDiets"); }, function(snap){
    if(!(state.nutriDietsLocalAt && Date.now()-state.nutriDietsLocalAt < 25000)){
      var dd = snap.exists ? (snap.data()||{}) : {};
      state.nutriDiets = Array.isArray(dd.items) ? dd.items : [];
      state.nutriDietActive = dd.active || null;
      state.nutriIngredients = Array.isArray(dd.ingredients) ? dd.ingredients : [];
    }
    state.nutriDietsLoaded = true;
  });

  loadOnce("workoutCustom", function(){ return uDoc("config/workoutCustom"); }, function(snap){
    if(!(state.wkCustomLocalAt && Date.now()-state.wkCustomLocalAt < 25000)){
      var wc = snap.exists ? (snap.data()||{}) : {};
      state.wkCustom = Array.isArray(wc.items) ? wc.items : [];
    }
    state.wkCustomLoaded = true;
  });
  // Teléfono del coach: conversación y recordatorios (mismo criterio de "recién tocado aquí").
  loadOnce("coachThread", function(){ return uDoc("config/coachThread"); }, function(snap){
    if(!(state.coachLocalAt && Date.now()-state.coachLocalAt < 25000) && !tvLocalNewer(state.coachThread, snap)) state.coachThread = snap.exists ? (snap.data()||{}) : {};
    state.coachThreadLoaded = true;
  });
  // Módulos propios: tareas marcadas y respuestas de cada persona.
  loadOnce("moduleProgress", function(){ return uColl("moduleProgress").limit(200); }, function(snap){
    var fresh = {}, now = Date.now(), local = state.modProgress || {}, touched = state.modProgressTouched || {};
    snap.docs.forEach(function(d){ fresh[d.id] = d.data(); });
    Object.keys(touched).forEach(function(k){ if(now - touched[k] < 25000 && local[k]) fresh[k] = local[k]; });
    state.modProgress = fresh;
    state.modProgressLoaded = true;
  });
  // IA de Value: historial de conceptos.
  loadOnce("valueConcepts", function(){ return uDoc("config/valueConcepts"); }, function(snap){
    if(!(state.conceptLocalAt && Date.now()-state.conceptLocalAt < 25000) && !tvLocalNewer(state.valueConcepts, snap)) state.valueConcepts = snap.exists ? (snap.data()||{}) : {};
    state.valueConceptsLoaded = true;
  });
  loadOnce("tvMotor", function(){ return uDoc("config/motor"); }, function(snap){
    if(!(state.tvMotorLocalAt && Date.now()-state.tvMotorLocalAt < 25000) && !tvLocalNewer(state.tvMotor, snap)) state.tvMotor = snap.exists ? (snap.data()||{}) : {};
    state.tvMotorLoaded = true;
  });
  loadOnce("concienciaDiario", function(){ return uDoc("config/concienciaDiario"); }, function(snap){
    if(!(state.concienciaDiarioLocalAt && Date.now()-state.concienciaDiarioLocalAt < 25000) && !tvLocalNewer(state.concienciaDiario, snap)) state.concienciaDiario = snap.exists ? (snap.data()||{}) : {};
    state.concienciaDiarioLoaded = true;
  });
  loadOnce("mapaVidaAuto", function(){ return uDoc("config/mapaVidaAuto"); }, function(snap){
    if(!(state.mapaVidaAutoLocalAt && Date.now()-state.mapaVidaAutoLocalAt < 25000) && !tvLocalNewer(state.mapaVidaAuto, snap)) state.mapaVidaAuto = snap.exists ? (snap.data()||{}) : {};
    state.mapaVidaAutoLoaded = true;
  });
  loadOnce("coachReminders", function(){ return uDoc("config/coachReminders"); }, function(snap){
    if(!(state.coachRemLocalAt && Date.now()-state.coachRemLocalAt < 25000) && !tvLocalNewer(state.coachReminders, snap)) state.coachReminders = snap.exists ? (snap.data()||{}) : {};
    state.coachRemindersLoaded = true;
  });

  loadOnce("settings", function(){ return uDoc("config/settings"); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var justSaved = state.settings && state.settings._localUpdatedAt && (now-state.settings._localUpdatedAt)<RECENT_MS;
    if(!justSaved){
      var existed = snap.exists;
      state.settings = mergeSettingsDefaults(snap.exists ? snap.data() : {});
      if(!existed){
        state.settings.profile.accountCreatedAt = todayISO();
        if(state.db) uDoc("config/settings").set(state.settings).catch(function(e){console.error(e);});
      }
    }
    if(!state.lastAccessStamped){
      state.lastAccessStamped = true;
      state.settings.profile.lastAccessAt = todayISO();
      if(state.db) uDoc("config/settings").update({profile: state.settings.profile}).catch(function(e){});
    }
    var localTheme = tvStoredTheme();
    if(localTheme && state.settings.prefs.theme!==localTheme){
      state.settings.prefs.theme = localTheme;
      if(state.db) uDoc("config/settings").update({prefs: state.settings.prefs}).catch(function(e){});
    }
    tvProfilePrefill();
    state.settingsLoaded = true;
    applySettingsSideEffects();
    if(!state.profilePromptChecked) setTimeout(tvProfilePromptMaybe, 1800);
    setTimeout(function(){ tvSyncAvatar(false); }, 1200);
    if(!state.defaultHomeApplied){
      state.defaultHomeApplied = true;
      var dh = state.settings.prefs.defaultHome;
      if(dh && dh!=="home" && (!location.hash || location.hash==="#" || location.hash==="#home")){
        location.hash = "#"+dh;
      }
    }
  });

  loadOnce("gamProfile", function(){ return uDoc("config/gamificationProfile"); }, function(snap){
    state.gamProfile = snap.exists ? gamMergeProfileDefaults(snap.data()) : gamDefaultProfile();
    state.gamProfileLoaded = true;
  });
  loadOnce("gamXpHistory", function(){ return uColl("gamificationXp"); }, function(snap){
    state.gamXpHistory = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    var idx = {}; state.gamXpHistory.forEach(function(x){ if(x.source) idx[x.source]=true; });
    state.gamAwardedKeys = idx;
    state.gamXpHistoryLoaded = true;
  });
  loadOnce("gamChallenges", function(){ return uColl("gamificationChallenges").limit(500); }, function(snap){
    var fromServer = snap.docs.map(function(d){ var v=Object.assign({},d.data()); v.id=d.id; return v; });
    var byId = {}; fromServer.forEach(function(c){ byId[c.id]=c; });
    var RECENT_MS = 25000, now = Date.now();
    (state.gamChallenges||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.gamChallenges = Object.keys(byId).map(function(id){ return byId[id]; });
    state.gamChallengesLoaded = true;
  });
  loadOnce("retoPersonal", function(){ return uDoc("config/retoPersonal"); }, function(snap){
    state.retoPersonal = snap.exists ? snap.data() : null;
    state.retoPersonalLoaded = true;
  });
  loadOnce("retoCompromiso", function(){ return uDoc("config/retoCompromiso"); }, function(snap){
    var local = state.retoCompromiso;
    if(!(local && local.updatedAt && snap.exists && String(local.updatedAt) > String((snap.data()||{}).updatedAt||""))) state.retoCompromiso = snap.exists ? snap.data() : null;
    state.retoCompromisoLoaded = true;
  });
  loadOnce("retosPlan", function(){ return uColl("retosPlan").limit(2000); }, function(snap){
    var byId = {};
    snap.docs.forEach(function(d){ var v = Object.assign({}, d.data()); v.id = d.id; byId[v.id] = v; });
    var now = Date.now();
    (state.retosPlan||[]).forEach(function(l){ if(l._localUpdatedAt && (now-l._localUpdatedAt)<25000) byId[l.id] = l; });
    state.retosPlan = Object.keys(byId).map(function(id){ return byId[id]; });
    state.retosPlanLoaded = true;
  });
  } // fin if(myUid()) — datos personales

  // Catálogo de gamificación (niveles, valores de XP, insignias y retos EXTRA añadidos
  // desde el panel de administración) — compartido/global, por eso usa state.db.doc
  // directamente (NO uDoc) y la regla ya existente "config" (lectura/escritura admin).
  loadOnce("gamConfig", function(){ return state.db.doc("config/gamificationConfig"); }, function(snap){
    state.gamConfig = snap.exists ? (snap.data()||{}) : {};
    state.gamConfigLoaded = true;
  });

  loadOnce("communityProfiles", function(){ return db.collection("communityProfiles").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var fresh = {};
    snap.docs.forEach(function(d){ fresh[d.id] = d.data(); });
    Object.keys(state.communityProfiles||{}).forEach(function(uid){
      var local = state.communityProfiles[uid];
      if(local && local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ fresh[uid] = local; }
    });
    state.communityProfiles = fresh;
    state.communityProfilesLoaded = true;
  });
  loadOnce("communityFollows", function(){ return db.collection("communityFollows").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var fresh = {};
    snap.docs.forEach(function(d){ fresh[d.id] = d.data(); });
    Object.keys(state.communityFollows||{}).forEach(function(uid){
      var local = state.communityFollows[uid];
      if(local && local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ fresh[uid] = local; }
    });
    state.communityFollows = fresh;
    state.communityFollowsLoaded = true;
  });
  loadOnce("communityReactions", function(){ return db.collection("communityReactions").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var fresh = {};
    snap.docs.forEach(function(d){ fresh[d.id] = d.data(); });
    Object.keys(state.communityReactions||{}).forEach(function(uid){
      var local = state.communityReactions[uid];
      if(local && local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ fresh[uid] = local; }
    });
    state.communityReactions = fresh;
    state.communityReactionsLoaded = true;
  });
  loadOnce("communityPosts", function(){ return db.collection("communityPosts").limit(1000); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityPosts||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityPosts = Object.keys(byId).map(function(id){ return byId[id]; }).filter(function(p){ return !p._localDeleted; });
    state.communityPostsLoaded = true;
  });
  loadOnce("communityComments", function(){ return db.collection("communityComments").limit(1000); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityComments||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityComments = Object.keys(byId).map(function(id){ return byId[id]; }).filter(function(c){ return !c._localDeleted; });
    state.communityCommentsLoaded = true;
  });
  loadOnce("communityGroups", function(){ return db.collection("communityGroups").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityGroups||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityGroups = Object.keys(byId).map(function(id){ return byId[id]; });
    state.communityGroupsLoaded = true;
  });
  loadOnce("communityChallenges", function(){ return db.collection("communityChallenges").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityChallenges||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityChallenges = Object.keys(byId).map(function(id){ return byId[id]; });
    state.communityChallengesLoaded = true;
  });
  loadOnce("communityChallengeProgress", function(){ return db.collection("communityChallengeProgress").limit(1000); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityChallengeProgress||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityChallengeProgress = Object.keys(byId).map(function(id){ return byId[id]; });
    state.communityChallengeProgressLoaded = true;
  });
  loadOnce("communityDmThreads", function(){ return db.collection("communityDmThreads").limit(500); }, function(snap){
    var RECENT_MS = 25000, now = Date.now();
    var byId = {};
    snap.docs.forEach(function(d){ var v=Object.assign({},d.data()); v.id=d.id; byId[d.id]=v; });
    (state.communityDmThreads||[]).forEach(function(local){
      if(local._localUpdatedAt && (now-local._localUpdatedAt)<RECENT_MS){ byId[local.id] = local; }
    });
    state.communityDmThreads = Object.keys(byId).map(function(id){ return byId[id]; });
    state.communityDmThreadsLoaded = true;
  });
  if(state.me.id){
    loadOnce("communityNotifications", function(){ return db.doc("communityNotifications/"+state.me.id); }, function(snap){
      var RECENT_MS = 25000, now = Date.now();
      var justSaved = state.communityNotifications && state.communityNotifications._localUpdatedAt && (now-state.communityNotifications._localUpdatedAt)<RECENT_MS;
      if(!justSaved){ state.communityNotifications = snap.exists ? snap.data() : {items:[]}; }
      state.communityNotificationsLoaded = true;
    });
  }

  // paint empty/loading state immediately, lights up as each get() resolves — but never while the user is typing, or this wipes their input every 15s
  if(isTypingInMain()){ setTimeout(function(){ if(!isTypingInMain()) tvRenderAllKeep(); }, 2000); } else { tvRenderAllKeep(); }
  if(!state.autoRefreshStarted){
    state.autoRefreshStarted = true;
    // Si state.db nunca llegó a resolverse (p.ej. un fallo transitorio de
    // window.claude.use("db") al abrir la vista), reintentar subscribeAll() aquí no
    // serviría de nada — hay que volver a llamar initDb() para pedir la capacidad de
    // nuevo. Sin esto, una falla de arranque dejaba TODO (Comunidad, Notificaciones,
    // cada módulo personal) cargando para siempre, sin ningún reintento automático.
    setInterval(function(){ if(state.db) subscribeAll(); else initDb(); }, 15000);
  }
}
function isTypingInMain(){
  var ae = document.activeElement;
  if(!ae) return false;
  var tag = ae.tagName;
  // Incluye SELECT además de INPUT/TEXTAREA: mientras se completa un formulario de varios
  // campos (p. ej. "Registrar pensamiento negativo"), el foco pasa brevemente por desplegables
  // entre un campo de texto y otro — si el refresco automático de 15s cae justo ahí, antes
  // no se consideraba "escribiendo" y se perdían en silencio los demás campos ya rellenados.
  if(tag!=="INPUT" && tag!=="TEXTAREA" && tag!=="SELECT") return false;
  var main = document.getElementById("main");
  return !!(main && main.contains(ae));
}
var onDataChangeDebounced = debounce(function(){
  if(isTypingInMain()){ setTimeout(onDataChange, 2000); return; }
  tvRenderAllKeep();
}, 120);
function onDataChange(){ onDataChangeDebounced(); }

