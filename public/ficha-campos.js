// Definición de la ficha de paciente, por bloques. La usan la página (ficha.js) y el worker (src/ficha.js).
// Las listas de opciones son las mismas del Panel de Pacientes: si cambian allá, cámbialas aquí.

export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
export const COMIDAS = ["Desayuno", "Colación", "Almuerzo", "Colación PM", "Cena", "Colación nocturna"];

const OBJETIVOS = ["Recomposición corporal", "Optimización de masa muscular", "Rendimiento deportivo", "Salud cardiometabólica", "Salud digestiva", "Salud ósea", "Mejora de hábitos alimentarios", "Organización de la alimentación", "Aumento de ingesta proteica", "Mejorar calidad de la alimentación", "Mejorar hidratación", "Educación nutricional", "Alimentación en menopausia", "Otro objetivo"];
const ALERGIAS = ["Leche / proteína láctea", "Huevo", "Maní", "Frutos secos", "Mariscos", "Pescado", "Soya", "Trigo / gluten", "Sésamo", "Sulfitos"];
const INTOLERANCIAS = ["Lactosa", "Gluten (no celíaca)", "Fructosa", "FODMAPs", "Cafeína", "Histamina", "Sorbitol / polioles"];
const REACCIONES = ["Urticaria", "Picazón / prurito", "Hinchazón / angioedema", "Dificultad respiratoria", "Síntomas gastrointestinales", "Anafilaxia", "Otra"];
const ACTIVIDADES = ["Descanso", "Entrenamiento de fuerza", "Entrenamiento funcional", "Crossfit", "Running / trote", "Caminata", "Ciclismo", "Natación", "Yoga", "Pilates", "Baile", "Fútbol", "Básquetbol", "Tenis / pádel", "HIIT", "Spinning"];
const ESTRES_ACT = ["Leer un libro", "Mindfulness", "Meditación", "Respiración", "Yoga", "Caminar", "Escuchar música", "Pasar tiempo con amigos/familia", "Actividad física", "Pasatiempos"];
const ESTRES_ESTR = ["Organización del tiempo", "Pausas durante el día", "Hablar con alguien de confianza", "Terapia psicológica", "Ejercicios de respiración", "Desconexión de pantallas", "Contacto con la naturaleza", "Rutina de sueño"];
const DIGESTION = ["Distensión abdominal", "Gases", "Dolor abdominal", "Reflujo / acidez", "Náuseas", "Estreñimiento", "Diarrea", "Saciedad precoz"];

// El id de cada señal es el del panel; el texto está escrito para que lo responda la persona
const SIGNOS = [
  ["sg_pelo", "Caída del cabello"], ["sg_piel", "Piel seca o escamosa"], ["sg_unas", "Uñas quebradizas o estriadas"],
  ["sg_palidez", "Palidez"], ["sg_queilitis", "Grietas en las comisuras de los labios"], ["sg_glositis", "Lengua lisa o inflamada"],
  ["sg_encias", "Sangrado de encías"], ["sg_fatiga", "Fatiga o debilidad persistente"], ["sg_calambres", "Calambres musculares frecuentes"],
  ["sg_cicatriz", "Las heridas me cicatrizan lento"], ["sg_vision", "Me cuesta ver de noche u ojos secos"], ["sg_oseo", "Dolor o debilidad en los huesos"],
];

const BRISTOL = [
  ["1", "Tipo 1 · Trozos duros separados"], ["2", "Tipo 2 · Forma de salchicha, grumosa"], ["3", "Tipo 3 · Salchicha con grietas"],
  ["4", "Tipo 4 · Lisa y blanda"], ["5", "Tipo 5 · Trozos blandos de bordes definidos"], ["6", "Tipo 6 · Pastosa, bordes irregulares"], ["7", "Tipo 7 · Líquida"],
];

// Barreras (modelo COM-B), mismo orden que el panel: la clave guardada es "dimensión|categoría_grupo|opción"
const COMB = [
  ["Capacidad", [
    ["Síntomas físicos que interfieren", ["Reflujo", "Fatiga", "Dolor articular", "Sueño fragmentado", "Otros síntomas físicos"]],
    ["Limitación funcional para cocinar/entrenar", ["Poca energía", "Falta de tiempo físico", "Dolor", "Limitación funcional", "Otro"]],
    ["Déficit de conocimiento o mitos", ["Información contradictoria", "Creencias erróneas", "Confusión sobre alimentación", "Exceso de información", "Otro"]],
    ["Dificultad de planificación/organización", ["Carga mental", "Olvidos", "Falta de estructura", "Dificultad para planificar compras", "Dificultad para organizar comidas", "Otro"]],
  ]],
  ["Oportunidad", [
    ["Falta de tiempo y carga de roles", ["Trabajo", "Cuidado de hijos", "Cuidado de padres/familiares", "Doble/triple jornada", "Horarios variables", "Poco tiempo para cocinar", "Otro"]],
    ["Limitación geográfica", ["Pocas opciones de alimentos", "Viajes largos", "Falta de vehículo", "Dificultad para acceder a supermercados", "Dificultad para acceder a ferias", "Otro"]],
    ["Entorno alimentario poco favorable", ["Ultraprocesados disponibles en casa", "Poco apoyo familiar", "Familia/pareja no acompaña cambios", "Alimentación del hogar dificulta el cambio", "Otro"]],
    ["Presión social y cultural", ["Comidas fuera de casa", "Celebraciones", "Eventos sociales", "Presión familiar", "Comidas no iniciadas por el paciente", "Otro"]],
  ]],
  ["Motivación", [
    ["Expectativas o jerarquía de valores en conflicto", ["Metas poco realistas", "Metas que compiten con otras prioridades", "Falta de tiempo para priorizar el cambio", "Expectativas diferentes a las necesidades actuales", "Otro"]],
    ["Baja autoeficacia", ["Poca confianza en lograr cambios", "Experiencias previas de fracaso", "Dificultad para mantener hábitos", "Miedo a no poder sostener el cambio", "Otro"]],
    ["Hábitos y disparadores automáticos", ["Comer por rutina", "Comer frente a pantallas", "Comer por horarios establecidos", "Comer por señales del entorno", "Picoteo automático", "Otro"]],
    ["Regulación emocional y antojos", ["Estrés", "Ansiedad", "Ánimo bajo", "Cansancio", "Comer sin hambre física", "Antojos frecuentes", "Otro"]],
  ]],
  ["Socioeconómico", [
    ["Acceso a recursos y red de apoyo profesional", ["Presupuesto limitado", "Dificultad para comprar determinados alimentos", "Dificultad de acceso a profesionales", "Dificultad para acceder a red multidisciplinaria", "Otro"]],
    ["Delegación del control alimentario", ["Compra otra persona", "Cocina otra persona", "Alimentación depende de pareja/familia", "Servicio de alimentación", "Viajes laborales", "Comidas laborales", "Horarios laborales variables", "Otro"]],
  ]],
];

const BARRERAS = COMB.flatMap(([dim, grupos], ci) =>
  grupos.map(([titulo, opts], gi) => ({ titulo, opciones: opts.map((o) => [`${dim}|${ci}_${gi}|${o}`, o]) }))
);

const actividad = DIAS.flatMap((dia, i) => [
  { id: `act_${i}_tipo`, label: `${dia}: actividad`, tipo: "select", opciones: ACTIVIDADES, fila: true },
  { id: `act_${i}_hora`, label: `${dia}: hora`, tipo: "time", fila: true },
  { id: `act_${i}_min`, label: `${dia}: minutos`, tipo: "number", min: 0, maxv: 600, fila: true },
]);

const comidas = COMIDAS.flatMap((c, i) => [
  { id: `com_${i}_na`, label: `No tengo ${c.toLowerCase()}`, tipo: "check", grupo: c },
  { id: `com_${i}_hora`, label: `${c}: hora`, tipo: "time" },
  { id: `com_${i}_txt`, label: `${c}: qué comiste y bebiste (con cantidades aproximadas)`, tipo: "textarea", max: 500 },
]);

export const BLOQUES = [
  { id: "datos", titulo: "Tus datos", campos: [
    { id: "nombre", label: "Nombre y apellido", tipo: "text", req: true, max: 80, auto: "name" },
    { id: "rut", label: "RUT", tipo: "text", max: 15 },
    { id: "email", label: "Correo", tipo: "email", req: true, max: 120, auto: "email" },
    { id: "telefono", label: "Teléfono (WhatsApp)", tipo: "tel", req: true, max: 30, auto: "tel" },
    { id: "fecha_nac", label: "Fecha de nacimiento", tipo: "date", req: true },
    { id: "sexo", label: "Sexo", tipo: "select", opciones: ["Femenino", "Masculino", "Otro"] },
    { id: "ocupacion", label: "Ocupación", tipo: "text", max: 100 },
  ] },
  { id: "objetivos", titulo: "Motivo y objetivos", campos: [
    { id: "motivo", label: "¿Por qué quieres consultar hoy?", tipo: "textarea", req: true, max: 600 },
    { id: "objetivos", label: "Tus objetivos", tipo: "multi", opciones: OBJETIVOS },
    { id: "obj_otro", label: "Si marcaste otro objetivo, ¿cuál?", tipo: "text", max: 150 },
    { id: "meta_3m", label: "¿Qué te gustaría haber logrado en 3 meses?", tipo: "textarea", max: 400 },
  ] },
  { id: "salud", titulo: "Antecedentes de salud", campos: [
    { id: "diagnosticos", label: "Diagnósticos médicos actuales", tipo: "textarea", max: 600 },
    { id: "medicamentos", label: "Medicamentos y suplementos que tomas (con dosis si la sabes)", tipo: "textarea", max: 600 },
    { id: "familiares", label: "Enfermedades en tu familia", tipo: "textarea", max: 400 },
    { id: "cirugias", label: "Cirugías previas", tipo: "textarea", max: 400 },
  ] },
  { id: "alergias", titulo: "Alergias e intolerancias", campos: [
    { id: "sin_nada", label: "No tengo alergias ni intolerancias alimentarias", tipo: "check" },
    { id: "intolerancias", label: "Intolerancias", tipo: "multi", opciones: INTOLERANCIAS },
    { id: "alergias", label: "Alergias", tipo: "multi", opciones: ALERGIAS },
    { id: "reacciones", label: "¿Qué reacción tienes?", tipo: "multi", opciones: REACCIONES },
    { id: "alergia_detalle", label: "Detalle", tipo: "textarea", max: 400 },
  ] },
  { id: "preferencias", titulo: "Preferencias alimentarias", campos: [
    { id: "no_gustan", label: "Alimentos que NO te gustan", tipo: "textarea", max: 400 },
    { id: "favoritos", label: "Alimentos favoritos", tipo: "textarea", max: 400 },
    { id: "frecuentes", label: "Comidas que repites seguido", tipo: "textarea", max: 400 },
  ] },
  { id: "signos", titulo: "Señales que has notado", intro: "Marca solo lo que te esté pasando.", campos: [
    { id: "signos", label: "Señales", tipo: "multi", opciones: SIGNOS },
    { id: "signo_otro", label: "Otra señal", tipo: "text", max: 150 },
  ] },
  { id: "actividad", titulo: "Actividad física", intro: "Una semana normal. Elige «Descanso» si ese día no te mueves.", campos: actividad },
  { id: "sueno", titulo: "Sueño y descanso", campos: [
    { id: "dormir", label: "Hora en que te duermes", tipo: "time" },
    { id: "despertar", label: "Hora en que despiertas", tipo: "time" },
    { id: "calidad", label: "Calidad del sueño", tipo: "select", opciones: ["Mala", "Regular", "Buena", "Muy buena"] },
    { id: "descanso", label: "¿Despiertas con sensación de descanso?", tipo: "select", opciones: ["Sí", "Parcial", "No"] },
    { id: "fatiga", label: "Fatiga durante el día", tipo: "select", opciones: ["Nunca", "Ocasional", "Frecuente", "Diaria"] },
  ] },
  { id: "estres", titulo: "Estrés", campos: [
    { id: "estres", label: "Tu nivel de estrés diario (1 muy bajo, 10 muy alto)", tipo: "select", opciones: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] },
    { id: "estres_act", label: "Actividades que te ayudan a bajarlo", tipo: "multi", opciones: ESTRES_ACT },
    { id: "estres_estr", label: "Estrategias que usas para manejarlo", tipo: "multi", opciones: ESTRES_ESTR },
  ] },
  { id: "digestion", titulo: "Digestión", campos: [
    { id: "bristol", label: "Tu deposición habitual (escala de Bristol)", tipo: "select", opciones: BRISTOL },
    { id: "digestion", label: "Molestias frecuentes", tipo: "multi", opciones: DIGESTION },
  ] },
  { id: "comidas", titulo: "Lo que comiste en las últimas 24 horas", intro: "Sin juicios: mientras más real, más útil.", campos: comidas },
  { id: "habitos", titulo: "Hábitos del día a día", campos: [
    { id: "agua", label: "Vasos de agua al día", tipo: "number", min: 0, maxv: 40 },
    { id: "fuera", label: "¿Cuántas veces a la semana comes fuera o pides comida?", tipo: "number", min: 0, maxv: 40 },
    { id: "alcohol", label: "Alcohol: frecuencia y cantidad", tipo: "text", max: 150 },
    { id: "cafe", label: "Café, té o mate: cuánto al día", tipo: "text", max: 150 },
    { id: "cocina", label: "¿Quién compra y cocina en tu casa?", tipo: "text", max: 150 },
    { id: "conocimiento", label: "¿Cuánto sabes de nutrición?", tipo: "select", opciones: ["Bajo conocimiento", "Conocimiento básico", "Conocimiento intermedio", "Buen conocimiento", "Alto conocimiento"] },
  ] },
  { id: "barreras", titulo: "Qué te lo hace difícil", intro: "Elige hasta 3 cosas que hoy más te complican.", campos: [
    { id: "barreras", label: "Barreras", tipo: "grupos", grupos: BARRERAS, maximo: 3 },
    { id: "barreras_obs", label: "¿Quieres contar algo más sobre esto?", tipo: "textarea", max: 600 },
  ] },
];
