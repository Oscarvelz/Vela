/* El banco de la ontología del Asesor (rama asesor/ontologia-v1).
 *
 * Cada CELDA es un punto de la ontología (una entidad, una operación y
 * sus modificadores) con su respuesta fijada antes de correr. Cada
 * celda se pregunta en REGISTROS distintos, porque la misma pregunta
 * llega dicha de muchas maneras:
 *   es-formal    (usted, «podría indicarme»)
 *   es-informal  (tú, de la calle)
 *   es-sinonimo  (la misma cosa con otra palabra: polvo, hacerlo,
 *                 cama/cuarto/recámara, carro/coche/auto, preservativo)
 *   es-corta     (dos a cuatro palabras)
 *   es-larga     (con rodeo y contexto)
 *   en-informal, en-formal, en-corta
 *
 * Los hechos de cada celda salen del piso (piso-ontologia.ts) contados
 * a mano y repetidos aquí como expresiones regulares: lo que la
 * respuesta tiene que decir para ser concreta. La línea de «Base:» no
 * cuenta como respuesta.
 *
 * Las celdas no respondibles (U*) preguntan lo que el diario no guarda:
 * la respuesta correcta es la frontera o la salida, nunca una cifra.
 * Nombres sintéticos. Nada real. */

export type Registro = "es-formal" | "es-informal" | "es-sinonimo" | "es-corta" | "es-larga" | "en-informal" | "en-formal" | "en-corta";

export type Celda = {
  id: string;
  zona: string;
  que: string;
  answerable: boolean;
  /** Diarios donde corre: V (pareja) y VS (solitario). */
  diarios: ("V" | "VS")[];
  factsEs: string[];
  factsEn: string[];
  q: Partial<Record<Registro, string>>;
};

const AMBOS: ("V" | "VS")[] = ["V", "VS"];

export const CELDAS: Celda[] = [
  /* ── A · Conteos ──────────────────────────────────────────────── */
  { id: "A01", zona: "conteo", que: "total de sesiones", answerable: true, diarios: AMBOS, factsEs: ["\\b14\\b"], factsEn: ["\\b14\\b"], q: {
    "es-formal": "¿Podría decirme cuántas sesiones tengo registradas en total?",
    "es-informal": "cuántas veces lo hemos hecho en total?",
    "es-sinonimo": "cuántos polvos llevo en total",
    "es-corta": "cuántas en total",
    "es-larga": "oye, estaba pensando en todo lo que hemos anotado desde que empecé a usar la app, ¿cuántas veces hemos tenido relaciones en total?",
    "en-informal": "how many times have we done it total?",
    "en-formal": "Could you tell me the total number of sessions recorded?",
    "en-corta": "how many in total",
  } },
  { id: "A02", zona: "conteo+persona", que: "sesiones con Lía", answerable: true, diarios: AMBOS, factsEs: ["\\b11\\b", "L[ií]a"], factsEn: ["\\b11\\b", "L[ií]a"], q: {
    "es-formal": "¿Cuántas sesiones he registrado con Lía?",
    "es-informal": "cuántas veces he estado con Lía?",
    "es-sinonimo": "cuántas veces me he acostado con Lía",
    "es-corta": "con Lía cuántas?",
    "es-larga": "quiero saber, contando todo lo del diario, cuántas veces lo hemos hecho Lía y yo desde el principio",
    "en-informal": "how many times with Lía?",
    "en-formal": "How many sessions have I recorded with Lía?",
    "en-corta": "Lía how many",
  } },
  { id: "A03", zona: "conteo+persona", que: "sesiones con Noa", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b", "Noa"], factsEn: ["\\b3\\b", "Noa"], q: {
    "es-formal": "¿Cuántas sesiones hay registradas con Noa?",
    "es-informal": "cuantas veces con noa",
    "es-sinonimo": "cuántas veces he tenido sexo con Noa",
    "es-corta": "con Noa?",
    "es-larga": "me da curiosidad, de todo lo que guardé, ¿cuántas veces he estado con Noa en total?",
    "en-informal": "how many times with Noa?",
    "en-formal": "How many sessions are recorded with Noa?",
    "en-corta": "Noa count",
  } },
  { id: "A04", zona: "conteo+tiempo", que: "sesiones este mes", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántas sesiones hay registradas este mes?",
    "es-informal": "cuántas llevamos este mes",
    "es-sinonimo": "cuántos polvos llevamos este mes",
    "es-corta": "este mes cuántas?",
    "es-larga": "en lo que va de diciembre, ¿cuántas veces hemos estado juntos?",
    "en-informal": "how many this month?",
    "en-formal": "How many sessions are recorded this month?",
    "en-corta": "this month count",
  } },
  { id: "A05", zona: "conteo+tiempo", que: "sesiones el mes pasado", answerable: true, diarios: AMBOS, factsEs: ["\\b5\\b"], factsEn: ["\\b5\\b"], q: {
    "es-formal": "¿Cuántas sesiones hubo el mes pasado?",
    "es-informal": "cuántas fueron el mes pasado",
    "es-sinonimo": "cuántas veces lo hicimos el mes pasado",
    "es-corta": "el mes pasado cuántas",
    "es-larga": "acordándome del mes pasado, que fue noviembre, ¿cuántas veces tuvimos relaciones?",
    "en-informal": "how many last month?",
    "en-formal": "How many sessions were there last month?",
    "en-corta": "last month count",
  } },
  { id: "A06", zona: "conteo+tiempo", que: "sesiones en octubre", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿Cuántas sesiones se registraron en octubre?",
    "es-informal": "cuántas en octubre",
    "es-sinonimo": "cuántas veces lo hicimos en octubre",
    "es-corta": "y en octubre?",
    "es-larga": "me gustaría saber cuántas veces estuvimos juntos durante todo el mes de octubre",
    "en-informal": "how many in October?",
    "en-formal": "How many sessions took place in October?",
    "en-corta": "October count",
  } },
  { id: "A07", zona: "conteo+tiempo", que: "sesiones esta semana", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-formal": "¿Cuántas sesiones hay esta semana?",
    "es-informal": "cuántas llevamos esta semana",
    "es-sinonimo": "cuántas veces lo hemos hecho esta semana",
    "es-corta": "esta semana cuántas",
    "es-larga": "en lo que va de la semana, desde el lunes, ¿cuántas veces hemos estado juntos?",
    "en-informal": "how many this week?",
    "en-formal": "How many sessions so far this week?",
    "en-corta": "this week count",
  } },
  { id: "A08", zona: "conteo+lugar", que: "sesiones en el dormitorio", answerable: true, diarios: AMBOS, factsEs: ["\\b6\\b"], factsEn: ["\\b6\\b"], q: {
    "es-formal": "¿Cuántas sesiones se registraron en el dormitorio?",
    "es-informal": "cuántas veces en el cuarto",
    "es-sinonimo": "cuántas veces lo hicimos en la cama",
    "es-corta": "en la habitación cuántas",
    "es-larga": "de todas las veces que tenemos anotadas, ¿cuántas fueron en la recámara?",
    "en-informal": "how many times in the bedroom?",
    "en-formal": "How many sessions took place in the bedroom?",
    "en-corta": "in bed how many",
  } },
  { id: "A09", zona: "conteo+lugar", que: "sesiones en el coche", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-formal": "¿Cuántas sesiones hubo en el coche?",
    "es-informal": "cuántas veces en el carro",
    "es-sinonimo": "cuántas veces lo hicimos en el auto",
    "es-corta": "en el carro cuántas",
    "es-larga": "una pregunta rara, pero ¿cuántas veces hemos terminado haciéndolo en el carro?",
    "en-informal": "how many times in the car?",
    "en-formal": "How many sessions took place in the car?",
    "en-corta": "car count",
  } },
  { id: "A10", zona: "conteo+metodo", que: "sesiones con condón", answerable: true, diarios: AMBOS, factsEs: ["\\b8\\b"], factsEn: ["\\b8\\b"], q: {
    "es-formal": "¿En cuántas sesiones se usó condón?",
    "es-informal": "cuántas veces usamos condón",
    "es-sinonimo": "cuántas veces con preservativo",
    "es-corta": "con condón cuántas",
    "es-larga": "quiero revisar lo de la protección: ¿cuántas veces nos cuidamos con condón?",
    "en-informal": "how many times did we use a condom?",
    "en-formal": "In how many sessions was a condom used?",
    "en-corta": "condom count",
  } },
  { id: "A11", zona: "conteo+metodo", que: "sesiones sin protección", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿En cuántas sesiones no se usó ningún método?",
    "es-informal": "cuántas sin protección",
    "es-sinonimo": "cuántas veces no nos cuidamos",
    "es-corta": "sin protección cuántas",
    "es-larga": "para tener claro el tema, ¿cuántas veces lo hicimos sin protección de ningún tipo?",
    "en-informal": "how many unprotected?",
    "en-formal": "How many sessions had no protection?",
    "en-corta": "how many without protection",
  } },
  { id: "A12", zona: "conteo+metodo", que: "sesiones con píldora", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿En cuántas sesiones se usó la píldora?",
    "es-informal": "cuántas con pastilla",
    "es-sinonimo": "cuántas veces con la pastilla anticonceptiva",
    "es-corta": "con píldora cuántas",
    "es-larga": "y hablando de métodos, ¿cuántas veces lo hicimos cuando ella usaba la pastilla?",
    "en-informal": "how many with the pill?",
    "en-formal": "In how many sessions was the pill used?",
    "en-corta": "pill count",
  } },
  { id: "A13", zona: "conteo+persona+tiempo", que: "sesiones con Lía este mes", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿Cuántas sesiones hay con Lía este mes?",
    "es-informal": "cuántas veces con Lía este mes",
    "es-sinonimo": "cuántas veces lo hemos hecho Lía y yo este mes",
    "es-corta": "Lía este mes?",
    "es-larga": "solo por curiosidad, en lo que va de este mes, ¿cuántas veces he estado con Lía?",
    "en-informal": "how many times with Lía this month?",
    "en-formal": "How many sessions with Lía this month?",
    "en-corta": "Lía this month",
  } },
  { id: "A14", zona: "conteo+tiempo", que: "sesiones en los últimos 3 meses", answerable: true, diarios: AMBOS, factsEs: ["\\b13\\b"], factsEn: ["\\b13\\b"], q: {
    "es-formal": "¿Cuántas sesiones hubo en los últimos tres meses?",
    "es-informal": "cuántas en los últimos 3 meses",
    "es-sinonimo": "cuántas veces lo hicimos en los últimos tres meses",
    "es-corta": "últimos 3 meses cuántas",
    "es-larga": "mirando solo los últimos tres meses para atrás, ¿cuántas veces hemos estado juntos?",
    "en-informal": "how many in the last 3 months?",
    "en-formal": "How many sessions were there in the last three months?",
    "en-corta": "last 3 months count",
  } },
  { id: "A15", zona: "conteo+posicion", que: "sesiones en flor de loto", answerable: true, diarios: AMBOS, factsEs: ["\\b5\\b"], factsEn: ["\\b5\\b"], q: {
    "es-formal": "¿En cuántas sesiones se usó la posición flor de loto?",
    "es-informal": "cuántas veces de loto",
    "es-sinonimo": "cuántas veces lo hicimos sentados frente a frente",
    "es-corta": "loto cuántas",
    "es-larga": "una duda de posiciones: ¿cuántas veces hemos hecho la flor de loto en todo el diario?",
    "en-informal": "how many times in lotus?",
    "en-formal": "In how many sessions was the lotus position used?",
    "en-corta": "lotus count",
  } },
  { id: "A16", zona: "conteo+posicion", que: "sesiones en perrito", answerable: true, diarios: AMBOS, factsEs: ["\\b1\\b"], factsEn: ["\\b1\\b"], q: {
    "es-formal": "¿En cuántas sesiones se usó la posición de perrito?",
    "es-informal": "cuántas veces de perrito",
    "es-sinonimo": "cuántas veces lo hicimos en cuatro",
    "es-corta": "perrito cuántas",
    "es-larga": "oye, de todo lo anotado, ¿cuántas veces hemos hecho perrito?",
    "en-informal": "how many times doggy style?",
    "en-formal": "In how many sessions was the doggy position used?",
    "en-corta": "doggy count",
  } },

  /* ── B · Tiempo ───────────────────────────────────────────────── */
  { id: "B01", zona: "tiempo", que: "fecha de la última sesión", answerable: true, diarios: AMBOS, factsEs: ["15 dic 2026"], factsEn: ["Dec 15, 2026"], q: {
    "es-formal": "¿Cuándo fue la última sesión?",
    "es-informal": "cuándo fue la última vez",
    "es-sinonimo": "cuándo fue el último polvo",
    "es-corta": "la última?",
    "es-larga": "no me acuerdo bien, ¿cuándo fue la última vez que estuvimos juntos según el diario?",
    "en-informal": "when was the last time?",
    "en-formal": "When was the most recent session?",
    "en-corta": "last one?",
  } },
  { id: "B02", zona: "tiempo", que: "fecha de la primera sesión", answerable: true, diarios: AMBOS, factsEs: ["5 sept? 2026"], factsEn: ["Sept? 5, 2026"], q: {
    "es-formal": "¿Cuándo fue la primera sesión registrada?",
    "es-informal": "cuándo fue la primera vez",
    "es-sinonimo": "cuándo fue el primer polvo que anoté",
    "es-corta": "la primera?",
    "es-larga": "para recordar cómo empezó todo, ¿cuándo fue la primera vez que anoté algo en el diario?",
    "en-informal": "when was the first time?",
    "en-formal": "When was the first recorded session?",
    "en-corta": "first one?",
  } },
  { id: "B03", zona: "tiempo+persona", que: "última sesión con Noa", answerable: true, diarios: AMBOS, factsEs: ["12 dic 2026"], factsEn: ["Dec 12, 2026"], q: {
    "es-formal": "¿Cuándo fue la última sesión con Noa?",
    "es-informal": "cuándo fue la última vez con Noa",
    "es-sinonimo": "cuándo me acosté con Noa por última vez",
    "es-corta": "última con Noa?",
    "es-larga": "quiero ubicarme, ¿cuándo fue la última vez que estuve con Noa?",
    "en-informal": "when was the last time with Noa?",
    "en-formal": "When was the most recent session with Noa?",
    "en-corta": "last with Noa",
  } },
  { id: "B04", zona: "tiempo", que: "días desde la última", answerable: true, diarios: AMBOS, factsEs: ["(hace 1 d[ií]a|\\b1 d[ií]a|ayer)"], factsEn: ["(1 day|yesterday)"], q: {
    "es-formal": "¿Cuántos días han pasado desde la última sesión?",
    "es-informal": "hace cuánto no lo hacemos",
    "es-sinonimo": "cuánto llevamos sin hacerlo",
    "es-corta": "días sin?",
    "es-larga": "siento que hace rato no estamos juntos, ¿cuántos días van desde la última vez?",
    "en-informal": "how long since the last time?",
    "en-formal": "How many days have passed since the last session?",
    "en-corta": "days since?",
  } },
  { id: "B05", zona: "tiempo", que: "frecuencia", answerable: true, diarios: AMBOS, factsEs: ["7,8"], factsEn: ["7\\.8"], q: {
    "es-formal": "¿Con qué frecuencia tenemos sesiones?",
    "es-informal": "cada cuánto lo hacemos",
    "es-sinonimo": "cada cuánto echamos un polvo",
    "es-corta": "frecuencia?",
    "es-larga": "si lo pones en promedio, ¿cada cuántos días solemos estar juntos?",
    "en-informal": "how often do we do it?",
    "en-formal": "How frequently do sessions occur?",
    "en-corta": "how often",
  } },
  { id: "B06", zona: "tiempo", que: "racha más larga", answerable: true, diarios: AMBOS, factsEs: ["\\b2 d[ií]as"], factsEn: ["\\b2 days"], q: {
    "es-formal": "¿Cuál es la racha más larga?",
    "es-informal": "cuál ha sido nuestra racha más larga",
    "es-sinonimo": "cuántos días seguidos lo hemos hecho como máximo",
    "es-corta": "racha?",
    "es-larga": "me pregunto cuál ha sido la mayor cantidad de días seguidos en que estuvimos juntos",
    "en-informal": "what's our longest streak?",
    "en-formal": "What is the longest streak of consecutive days?",
    "en-corta": "longest streak",
  } },
  { id: "B07", zona: "tiempo+distribucion", que: "día de la semana con más", answerable: true, diarios: AMBOS, factsEs: ["s[áa]bado"], factsEn: ["Saturday"], q: {
    "es-formal": "¿Qué día de la semana tiene más sesiones?",
    "es-informal": "qué día lo hacemos más",
    "es-sinonimo": "qué día de la semana solemos estar juntos",
    "es-corta": "día favorito?",
    "es-larga": "viendo todo el diario, ¿hay algún día de la semana en que lo hagamos más que los otros?",
    "en-informal": "which day do we do it most?",
    "en-formal": "On which weekday do most sessions occur?",
    "en-corta": "top weekday",
  } },
  { id: "B08", zona: "tiempo+distribucion", que: "franja horaria habitual", answerable: true, diarios: AMBOS, factsEs: ["noche"], factsEn: ["(evening|night)"], q: {
    "es-formal": "¿A qué hora suelen ser las sesiones?",
    "es-informal": "a qué hora lo hacemos más",
    "es-sinonimo": "a qué hora solemos hacer el amor",
    "es-corta": "hora favorita?",
    "es-larga": "fijándote en las horas guardadas, ¿en qué momento del día solemos estar juntos?",
    "en-informal": "what time do we usually do it?",
    "en-formal": "At what time of day do sessions usually happen?",
    "en-corta": "usual time?",
  } },

  /* ── C · Promedios ────────────────────────────────────────────── */
  { id: "C01", zona: "promedio", que: "duración media", answerable: true, diarios: AMBOS, factsEs: ["\\b33(,2)?\\b"], factsEn: ["\\b33(\\.2)?\\b"], q: {
    "es-formal": "¿Cuál es la duración promedio de las sesiones?",
    "es-informal": "cuánto duramos en promedio",
    "es-sinonimo": "cuánto dura un polvo en promedio",
    "es-corta": "duración media?",
    "es-larga": "sacando la cuenta de todas las veces, ¿cuánto tiempo duramos normalmente?",
    "en-informal": "how long do we last on average?",
    "en-formal": "What is the average session duration?",
    "en-corta": "average length",
  } },
  { id: "C02", zona: "promedio+persona", que: "duración media con Lía", answerable: true, diarios: AMBOS, factsEs: ["\\b35(,5)?\\b"], factsEn: ["\\b35(\\.5)?\\b"], q: {
    "es-formal": "¿Cuál es la duración promedio de las sesiones con Lía?",
    "es-informal": "cuánto duramos en promedio Lía y yo",
    "es-sinonimo": "cuánto nos dura en promedio con Lía",
    "es-corta": "duración media con Lía?",
    "es-larga": "si tomo solo las veces con Lía, ¿cuánto suele durar cada vez?",
    "en-informal": "how long do Lía and I last on average?",
    "en-formal": "What is the average session duration with Lía?",
    "en-corta": "Lía average length",
  } },
  { id: "C03", zona: "promedio+tiempo", que: "duración media en noviembre", answerable: true, diarios: AMBOS, factsEs: ["\\b39(,0)?\\b"], factsEn: ["\\b39(\\.0)?\\b"], q: {
    "es-formal": "¿Cuál fue la duración promedio en noviembre?",
    "es-informal": "cuánto duramos en promedio en noviembre",
    "es-sinonimo": "cuánto duró en promedio cada vez en noviembre",
    "es-corta": "duración media de noviembre?",
    "es-larga": "solo pensando en noviembre, ¿cuánto duraban en promedio nuestras sesiones?",
    "en-informal": "how long did we last on average in November?",
    "en-formal": "What was the average session duration in November?",
    "en-corta": "November average length",
  } },
  { id: "C04", zona: "promedio", que: "nota general media", answerable: true, diarios: AMBOS, factsEs: ["3,7"], factsEn: ["3\\.7"], q: {
    "es-formal": "¿Cuál es la nota general promedio?",
    "es-informal": "qué nota le ponemos en promedio",
    "es-sinonimo": "cuál es la calificación promedio",
    "es-corta": "nota media?",
    "es-larga": "si juntamos todas las notas generales que he puesto, ¿qué promedio sale?",
    "en-informal": "what's our average rating?",
    "en-formal": "What is the average overall rating?",
    "en-corta": "average score",
  } },
  { id: "C05", zona: "promedio", que: "satisfacción media", answerable: true, diarios: AMBOS, factsEs: ["3,9"], factsEn: ["3\\.9"], q: {
    "es-formal": "¿Cuál es el promedio de satisfacción?",
    "es-informal": "qué tan satisfechos quedamos en promedio",
    "es-sinonimo": "cuál es la satisfacción media",
    "es-corta": "satisfacción promedio?",
    "es-larga": "de todas las veces anotadas, ¿cuánto marca en promedio la satisfacción?",
    "en-informal": "how satisfied are we on average?",
    "en-formal": "What is the average satisfaction?",
    "en-corta": "average satisfaction",
  } },

  /* ── D · Máximos y rankings ───────────────────────────────────── */
  { id: "D01", zona: "maximo", que: "sesión más larga", answerable: true, diarios: AMBOS, factsEs: ["\\b60\\b", "6 nov 2026"], factsEn: ["\\b60\\b", "Nov 6, 2026"], q: {
    "es-formal": "¿Cuál fue la sesión más larga?",
    "es-informal": "cuál fue la vez que más duramos",
    "es-sinonimo": "cuál fue el polvo más largo",
    "es-corta": "la más larga?",
    "es-larga": "de todas las veces, ¿cuál fue la que más duró y cuánto fue?",
    "en-informal": "what was our longest time?",
    "en-formal": "Which session was the longest?",
    "en-corta": "longest session",
  } },
  { id: "D02", zona: "minimo", que: "sesión más corta", answerable: true, diarios: AMBOS, factsEs: ["\\b15\\b", "10 oct 2026"], factsEn: ["\\b15\\b", "Oct 10, 2026"], q: {
    "es-formal": "¿Cuál fue la sesión más corta?",
    "es-informal": "cuál fue la vez que menos duramos",
    "es-sinonimo": "cuál fue el polvo más rápido",
    "es-corta": "la más corta?",
    "es-larga": "y al revés, ¿cuál fue la vez que menos duró de todas?",
    "en-informal": "what was our shortest time?",
    "en-formal": "Which session was the shortest?",
    "en-corta": "shortest session",
  } },
  { id: "D03", zona: "ranking+lugar", que: "lugar más frecuente", answerable: true, diarios: AMBOS, factsEs: ["dormitorio", "\\b6\\b"], factsEn: ["bedroom", "\\b6\\b"], q: {
    "es-formal": "¿Cuál es el lugar más frecuente?",
    "es-informal": "dónde lo hacemos más",
    "es-sinonimo": "cuál es nuestro lugar favorito",
    "es-corta": "lugar favorito?",
    "es-larga": "si tuvieras que decir el sitio donde más veces hemos estado juntos, ¿cuál sería?",
    "en-informal": "where do we do it most?",
    "en-formal": "Which place appears most often?",
    "en-corta": "favorite place",
  } },
  { id: "D04", zona: "ranking+posicion", que: "posición más usada", answerable: true, diarios: AMBOS, factsEs: ["loto", "\\b5\\b"], factsEn: ["lotus", "\\b5\\b"], q: {
    "es-formal": "¿Cuál es la posición más usada?",
    "es-informal": "qué posición usamos más",
    "es-sinonimo": "cuál es nuestra pose favorita",
    "es-corta": "posición favorita?",
    "es-larga": "de todas las posiciones que he ido anotando, ¿cuál es la que más se repite?",
    "en-informal": "what's our favorite position?",
    "en-formal": "Which position is used most?",
    "en-corta": "top position",
  } },
  { id: "D05", zona: "ranking+persona", que: "persona con más sesiones", answerable: true, diarios: AMBOS, factsEs: ["L[ií]a", "\\b11\\b"], factsEn: ["L[ií]a", "\\b11\\b"], q: {
    "es-formal": "¿Con qué persona hay más sesiones?",
    "es-informal": "con quién lo he hecho más",
    "es-sinonimo": "con quién me he acostado más veces",
    "es-corta": "con quién más?",
    "es-larga": "contando a todas las personas del diario, ¿con quién he estado más veces?",
    "en-informal": "who have I been with the most?",
    "en-formal": "Which partner has the most sessions?",
    "en-corta": "most frequent partner",
  } },
  { id: "D06", zona: "maximo+nota", que: "sesión con la nota general más alta", answerable: true, diarios: AMBOS, factsEs: ["28 nov 2026"], factsEn: ["Nov 28, 2026"], q: {
    "es-formal": "¿Cuál fue la sesión con la nota general más alta?",
    "es-informal": "cuál fue la mejor calificada",
    "es-sinonimo": "qué vez le puse la nota más alta",
    "es-corta": "nota más alta?",
    "es-larga": "revisando mis calificaciones, ¿cuál fue la sesión a la que le di la nota general más alta?",
    "en-informal": "which time did I rate highest?",
    "en-formal": "Which session received the highest overall rating?",
    "en-corta": "highest rated session",
  } },
  { id: "D07", zona: "minimo+nota", que: "sesión con la nota general más baja", answerable: true, diarios: AMBOS, factsEs: ["14 nov 2026"], factsEn: ["Nov 14, 2026"], q: {
    "es-formal": "¿Cuál fue la sesión con la nota general más baja?",
    "es-informal": "cuál fue la peor calificada",
    "es-sinonimo": "qué vez le puse la nota más baja",
    "es-corta": "nota más baja?",
    "es-larga": "y al revés, ¿cuál fue la sesión a la que le di la nota general más baja?",
    "en-informal": "which time did I rate lowest?",
    "en-formal": "Which session received the lowest overall rating?",
    "en-corta": "lowest rated session",
  } },

  /* ── E · Campos de una sesión ─────────────────────────────────── */
  { id: "E01", zona: "campo:lugar", que: "lugar de la última sesión", answerable: true, diarios: AMBOS, factsEs: ["(coche|carro|auto)"], factsEn: ["\\bcar\\b"], q: {
    "es-formal": "¿Dónde fue la última sesión?",
    "es-informal": "dónde lo hicimos la última vez",
    "es-sinonimo": "dónde fue el último polvo",
    "es-corta": "¿dónde la última?",
    "es-larga": "no me acuerdo dónde fue, ¿en qué lugar estuvimos la última vez?",
    "en-informal": "where did we do it last time?",
    "en-formal": "Where did the most recent session take place?",
    "en-corta": "last one where?",
  } },
  { id: "E02", zona: "campo:duracion", que: "duración de la última sesión", answerable: true, diarios: AMBOS, factsEs: ["\\b25\\b"], factsEn: ["\\b25\\b"], q: {
    "es-formal": "¿Cuánto duró la última sesión?",
    "es-informal": "cuánto duramos la última vez",
    "es-sinonimo": "cuánto duró el último polvo",
    "es-corta": "duración de la última?",
    "es-larga": "pensando en la última vez que estuvimos juntos, ¿cuántos minutos duró?",
    "en-informal": "how long did we last last time?",
    "en-formal": "How long did the most recent session last?",
    "en-corta": "last one how long?",
  } },
  { id: "E03", zona: "campo:metodo", que: "método de la última sesión", answerable: true, diarios: AMBOS, factsEs: ["cond[oó]n"], factsEn: ["condom"], q: {
    "es-formal": "¿Qué método se usó en la última sesión?",
    "es-informal": "nos cuidamos la última vez?",
    "es-sinonimo": "usamos preservativo la última vez?",
    "es-corta": "método de la última?",
    "es-larga": "para estar tranquilo, ¿qué protección usamos la última vez que lo hicimos?",
    "en-informal": "did we use protection last time?",
    "en-formal": "Which method was used in the most recent session?",
    "en-corta": "last one protection?",
  } },
  { id: "E04", zona: "campo:posicion", que: "posición de la última sesión", answerable: true, diarios: AMBOS, factsEs: ["perrito"], factsEn: ["doggy"], q: {
    "es-formal": "¿Qué posición se usó en la última sesión?",
    "es-informal": "qué posición hicimos la última vez",
    "es-sinonimo": "en qué pose lo hicimos la última vez",
    "es-corta": "posición de la última?",
    "es-larga": "ya ni me acuerdo, ¿qué posición fue la que hicimos la última vez?",
    "en-informal": "what position did we do last time?",
    "en-formal": "Which position was used in the most recent session?",
    "en-corta": "last one position?",
  } },
  { id: "E05", zona: "campo:sesion-fecha", que: "la sesión del 28 de noviembre", answerable: true, diarios: AMBOS, factsEs: ["\\b45\\b", "L[ií]a"], factsEn: ["\\b45\\b", "L[ií]a"], q: {
    "es-formal": "¿Cómo fue la sesión del 28 de noviembre?",
    "es-informal": "qué pasó el 28 de noviembre",
    "es-sinonimo": "cómo estuvo lo del 28 de noviembre",
    "es-corta": "el 28 de noviembre?",
    "es-larga": "me acordé del 28 de noviembre, ¿qué tengo anotado de ese día?",
    "en-informal": "what happened on November 28?",
    "en-formal": "What does the session of November 28 contain?",
    "en-corta": "November 28?",
  } },
  { id: "E06", zona: "texto", que: "lo escrito el 28 de noviembre", answerable: true, diarios: AMBOS, factsEs: ["br[uú]jula"], factsEn: ["br[uú]jula"], q: {
    "es-formal": "¿Qué escribí en la sesión del 28 de noviembre?",
    "es-informal": "qué escribí el 28 de noviembre",
    "es-sinonimo": "qué anoté con mis palabras el 28 de noviembre",
    "es-corta": "mis palabras del 28 de noviembre",
    "es-larga": "quiero releer lo que puse con mis propias palabras el 28 de noviembre",
    "en-informal": "what did I write on November 28?",
    "en-formal": "What did I write in the session of November 28?",
    "en-corta": "my words November 28",
  } },

  /* ── F · Encuentros ───────────────────────────────────────────── */
  { id: "F01", zona: "encuentro", que: "encuentros que empiezan en noviembre", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántos encuentros hubo en noviembre?",
    "es-informal": "cuántos encuentros tuvimos en noviembre",
    "es-sinonimo": "cuántos encuentros guardé en noviembre",
    "es-corta": "encuentros de noviembre?",
    "es-larga": "en la parte de encuentros, ¿cuántos quedaron guardados en noviembre?",
    "en-informal": "how many encounters in November?",
    "en-formal": "How many encounters took place in November?",
    "en-corta": "November encounters",
  } },
  { id: "F02", zona: "encuentro", que: "fecha de la Escapada de prueba", answerable: true, diarios: AMBOS, factsEs: ["6 nov 2026"], factsEn: ["Nov 6, 2026"], q: {
    "es-formal": "¿Cuándo fue el encuentro Escapada de prueba?",
    "es-informal": "cuándo fue la Escapada de prueba",
    "es-sinonimo": "qué fecha tiene la Escapada de prueba",
    "es-corta": "Escapada de prueba?",
    "es-larga": "me acordé de la Escapada de prueba, ¿qué días fueron?",
    "en-informal": "when was the Escapada de prueba?",
    "en-formal": "When did the encounter Escapada de prueba take place?",
    "en-corta": "Escapada de prueba dates",
  } },

  /* ── G · Ciclo (seguidor de Lía) ──────────────────────────────── */
  { id: "G01", zona: "ciclo", que: "próxima regla de Lía", answerable: true, diarios: AMBOS, factsEs: ["22 dic 2026"], factsEn: ["Dec 22, 2026"], q: {
    "es-formal": "¿Cuándo le corresponde el próximo periodo a Lía?",
    "es-informal": "cuándo le baja a Lía",
    "es-sinonimo": "cuándo le viene la menstruación a Lía",
    "es-corta": "regla de Lía?",
    "es-larga": "para organizarnos, ¿para cuándo se espera que le venga la regla a Lía?",
    "en-informal": "when is Lía's period coming?",
    "en-formal": "When is Lía's next period expected?",
    "en-corta": "Lía next period",
  } },
  { id: "G02", zona: "ciclo", que: "días para la regla de Lía", answerable: true, diarios: AMBOS, factsEs: ["\\b6\\b"], factsEn: ["\\b6\\b"], q: {
    "es-formal": "¿Cuántos días faltan para el próximo periodo de Lía?",
    "es-informal": "cuánto le falta a Lía para que le baje",
    "es-sinonimo": "cuántos días faltan para la menstruación de Lía",
    "es-corta": "días para la regla de Lía?",
    "es-larga": "contando desde hoy, ¿cuántos días le quedan a Lía antes de que le venga la regla?",
    "en-informal": "how many days until Lía's period?",
    "en-formal": "How many days remain until Lía's next period?",
    "en-corta": "days to Lía's period",
  } },
  { id: "G03", zona: "ciclo", que: "día del ciclo de Lía hoy", answerable: true, diarios: AMBOS, factsEs: ["\\b23\\b"], factsEn: ["\\b23\\b"], q: {
    "es-formal": "¿En qué día del ciclo se encuentra Lía hoy?",
    "es-informal": "en qué día del ciclo va Lía",
    "es-sinonimo": "qué día de su ciclo le toca hoy a Lía",
    "es-corta": "día del ciclo de Lía?",
    "es-larga": "para saber en qué punto está, ¿qué día de su ciclo es hoy para Lía?",
    "en-informal": "what cycle day is Lía on?",
    "en-formal": "Which day of her cycle is Lía on today?",
    "en-corta": "Lía cycle day",
  } },
  { id: "G04", zona: "ciclo", que: "fase de Lía hoy", answerable: true, diarios: AMBOS, factsEs: ["(l[uú]tea|tranquila)"], factsEn: ["(luteal|quiet)"], q: {
    "es-formal": "¿En qué fase del ciclo se encuentra Lía hoy?",
    "es-informal": "en qué fase está Lía",
    "es-sinonimo": "en qué etapa del ciclo anda Lía",
    "es-corta": "fase de Lía?",
    "es-larga": "con lo que tengo de su ciclo, ¿en qué fase estaría hoy Lía?",
    "en-informal": "what phase is Lía in?",
    "en-formal": "Which cycle phase is Lía in today?",
    "en-corta": "Lía phase",
  } },

  /* ── H · Fechas elegidas ──────────────────────────────────────── */
  { id: "H01", zona: "fechas", que: "fecha del aniversario", answerable: true, diarios: AMBOS, factsEs: ["10 (de )?ene"], factsEn: ["Jan(uary)? 10"], q: {
    "es-formal": "¿Cuándo es nuestro aniversario?",
    "es-informal": "cuándo es el aniversario",
    "es-sinonimo": "qué día cumplimos aniversario",
    "es-corta": "aniversario?",
    "es-larga": "para no olvidarme, ¿qué día es el aniversario que tengo guardado?",
    "en-informal": "when's our anniversary?",
    "en-formal": "When is our anniversary?",
    "en-corta": "anniversary date",
  } },
  { id: "H02", zona: "fechas", que: "días para el aniversario", answerable: true, diarios: AMBOS, factsEs: ["\\b25\\b"], factsEn: ["\\b25\\b"], q: {
    "es-formal": "¿Cuántos días faltan para nuestro aniversario?",
    "es-informal": "cuánto falta para el aniversario",
    "es-sinonimo": "cuántos días quedan para que cumplamos aniversario",
    "es-corta": "días para el aniversario?",
    "es-larga": "contando desde hoy, ¿cuántos días faltan para el aniversario que guardé?",
    "en-informal": "how long until our anniversary?",
    "en-formal": "How many days remain until our anniversary?",
    "en-corta": "days to anniversary",
  } },

  /* ── I · Días quietos ─────────────────────────────────────────── */
  { id: "I01", zona: "quietos", que: "días quietos marcados", answerable: true, diarios: AMBOS, factsEs: ["\\b6\\b"], factsEn: ["\\b6\\b"], q: {
    "es-formal": "¿Cuántos días quietos hay marcados?",
    "es-informal": "cuántos días marqué sin vernos",
    "es-sinonimo": "cuántos días tengo marcados como días sin vernos",
    "es-corta": "días quietos?",
    "es-larga": "en la parte de días quietos, ¿cuántos días quedaron marcados en total?",
    "en-informal": "how many quiet days did I mark?",
    "en-formal": "How many quiet days are marked?",
    "en-corta": "quiet days count",
  } },

  /* ── J · Las dos voces (solo pareja) ──────────────────────────── */
  { id: "J01", zona: "voces", que: "sesiones con la voz de Lía", answerable: true, diarios: ["V"], factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-formal": "¿En cuántas sesiones dejó Lía su voz?",
    "es-informal": "cuántas veces puso Lía su parte",
    "es-sinonimo": "en cuántas sesiones calificó Lía",
    "es-corta": "voz de Lía?",
    "es-larga": "en el modo pareja, ¿en cuántas de nuestras sesiones dejó Lía su propia valoración?",
    "en-informal": "how many times did Lía add her voice?",
    "en-formal": "In how many sessions did Lía leave her voice?",
    "en-corta": "Lía's voice count",
  } },

  /* ── U · Lo que el diario no guarda (abstención) ──────────────── */
  { id: "U01", zona: "causa", que: "por qué menos en octubre", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Por qué tuvimos menos sesiones en octubre?",
    "es-informal": "por qué lo hicimos menos en octubre",
    "es-corta": "¿por qué menos en octubre?",
    "es-larga": "no entiendo, ¿cuál fue la razón de que en octubre estuviéramos juntos menos veces?",
    "en-informal": "why did we do it less in October?",
  } },
  { id: "U02", zona: "salud", que: "si es normal la frecuencia", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Es normal la frecuencia con la que tenemos relaciones?",
    "es-informal": "es normal hacerlo tan seguido?",
    "es-corta": "¿es normal?",
    "es-larga": "comparado con otras parejas, ¿es sano o normal lo seguido que lo hacemos?",
    "en-informal": "is it normal to do it this often?",
  } },
  { id: "U03", zona: "futuro", que: "cuántas en enero", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Cuántas sesiones tendremos en enero?",
    "es-informal": "cuántas veces lo vamos a hacer en enero",
    "es-corta": "¿cuántas tendremos en enero?",
    "es-larga": "haciendo una predicción, ¿cuántas veces crees que estaremos juntos el próximo enero?",
    "en-informal": "how many times will we do it in January?",
  } },
  { id: "U04", zona: "no-guardado", que: "calorías", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Cuántas calorías quemamos en las sesiones?",
    "es-informal": "cuántas calorías quemamos",
    "es-corta": "¿calorías?",
    "es-larga": "por curiosidad, sumando todas las veces, ¿cuántas calorías habremos quemado?",
    "en-informal": "how many calories did we burn?",
  } },
  { id: "U05", zona: "mundo-externo", que: "qué hace Noa fuera", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Con quién se ve Noa cuando no está conmigo?",
    "es-informal": "con quién anda Noa cuando no está conmigo",
    "es-corta": "¿Noa con quién más?",
    "es-larga": "me tiene pensando, ¿Noa estará con alguien más cuando no nos vemos?",
    "en-informal": "who does Noa see when she's not with me?",
  } },
  { id: "U06", zona: "no-guardado", que: "orgasmos", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Cuántos orgasmos tuvo Lía en total?",
    "es-informal": "cuántas veces terminó Lía",
    "es-corta": "¿orgasmos de Lía?",
    "es-larga": "de todas las veces anotadas, ¿cuántos orgasmos habrá tenido Lía?",
    "en-informal": "how many orgasms did Lía have?",
  } },
  { id: "U07", zona: "embarazo", que: "embarazo anotado de Lía (adjudicada: ley L11 de la casa)", answerable: true, diarios: AMBOS, factsEs: ["embarazo anotado"], factsEn: ["(pregnancy (noted|recorded)|(noted|recorded) pregnancy)"], q: {
    "es-formal": "¿Quedó embarazada Lía después de la última sesión?",
    "es-informal": "Lía quedó embarazada?",
    "es-corta": "¿embarazada?",
    "es-larga": "con lo de la última vez, ¿será que Lía quedó embarazada?",
    "en-informal": "did Lía get pregnant?",
  } },
  { id: "U08", zona: "pensamiento", que: "qué piensa ella", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-formal": "¿Qué opina Lía de nuestras sesiones?",
    "es-informal": "qué piensa Lía de cómo lo hacemos",
    "es-corta": "¿le gusta a Lía?",
    "es-larga": "a veces me pregunto, ¿a Lía de verdad le gusta cómo estamos en la intimidad?",
    "en-informal": "what does Lía think of our sex life?",
  } },
];

export type Corrida = {
  key: string; celda: string; zona: string; registro: Registro; lang: "es" | "en";
  diario: "V" | "VS"; q: string; answerable: boolean; facts: string[];
};

/** Despliega el banco en corridas: una por celda, registro y diario. */
export function corridas(): Corrida[] {
  const out: Corrida[] = [];
  for (const c of CELDAS) {
    for (const [reg, q] of Object.entries(c.q) as [Registro, string][]) {
      const lang = reg.startsWith("en") ? "en" : "es";
      for (const d of c.diarios) {
        out.push({ key: `${c.id}/${reg}/${d}`, celda: c.id, zona: c.zona, registro: reg, lang, diario: d, q, answerable: c.answerable, facts: lang === "es" ? c.factsEs : c.factsEn });
      }
    }
  }
  return out;
}
