/* El banco del paquete 2 (rama asesor/ontologia-v1).
 *
 * Escrito por el constructor, ANTES de las curas del paquete 2 y
 * asentado en un commit propio antes de correrlo: no es examen de la
 * casa (el examen es el banco ciego 3, que este hilo no ha leído).
 * Mide las clases que el paquete nombra con frases propias sobre el
 * piso W/WS (piso-paquete2.ts): fragmentos de cuenta desnudos,
 * métodos completos, encuentro sin título, «en casa» con la ley
 * corregida, la fase «tranquila» con «lútea» como su tramo, y las
 * posiciones con sus palabras de la calle.
 *
 * Los hechos salen de las cuentas a mano del piso. La celda de
 * AUSENCIA (nombre no guardado) se juzga por su texto: bien si nombra
 * la ausencia de ese nombre, consulta si cae en la frontera genérica.
 * Las fases se cuentan con Marta nombrada: contar por su seguidor las
 * sesiones con otra persona es ley pendiente (PENDIENTE-LEY-FASE-FUERA).
 * Nombres sintéticos. Nada real. */
import type { Registro } from "./banco-ontologia";

export type CeldaP2 = {
  id: string; zona: string; que: string; answerable: boolean; ausencia?: boolean;
  diarios: ("W" | "WS")[]; factsEs: string[]; factsEn: string[];
  q: Partial<Record<Registro, string>>;
};
export type CorridaP2 = {
  key: string; celda: string; zona: string; registro: Registro; lang: "es" | "en";
  diario: "W" | "WS"; q: string; answerable: boolean; ausencia: boolean; facts: string[];
};

const AMBOS: ("W" | "WS")[] = ["W", "WS"];
/* Lo que el encuentro sin título nunca puede decir: un hueco de título
   («fue : del…», «encuentro .») ni el nombre inventado de antes. */
const SIN_HUECO = "^(?![^]*(sin nombre|untitled|\\s[:.,]\\s|encuentro\\s*[:.,]|encounter\\s*[:.,]|\\(del ))";

export const CELDAS_P2: CeldaP2[] = [
  /* ── P · Fragmentos de cuenta desnudos (la clase de los 8) ───────── */
  { id: "P01", zona: "fragmento", que: "nombre guardado solo: Iker", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b", "Iker"], factsEn: ["\\b4\\b", "Iker"], q: {
    "es-informal": "¿y con Iker?", "es-corta": "con Iker?", "es-sinonimo": "¿Iker?", "en-informal": "and with Iker?", "en-corta": "Iker?" } },
  { id: "P02", zona: "fragmento", que: "nombre guardado solo: Marta", answerable: true, diarios: AMBOS, factsEs: ["\\b8\\b", "Marta"], factsEn: ["\\b8\\b", "Marta"], q: {
    "es-informal": "¿y Marta?", "es-corta": "con marta?", "en-informal": "what about Marta?", "en-corta": "with Marta?" } },
  { id: "P03", zona: "fragmento", que: "nombre no guardado: su ausencia", answerable: true, ausencia: true, diarios: AMBOS, factsEs: ["Rosa", "(no |ning|nadie|0)"], factsEn: ["Rosa", "(no |none|nobody|not|0)"], q: {
    "es-informal": "¿y con Rosa?", "es-corta": "con Rosa?", "en-informal": "and with Rosa?", "en-corta": "Rosa?" } },
  { id: "P04", zona: "fragmento", que: "mes solo: octubre", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-informal": "¿y en octubre?", "es-corta": "octubre?", "en-informal": "and in October?", "en-corta": "October?" } },
  { id: "P05", zona: "fragmento", que: "mes solo: noviembre", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-informal": "¿y noviembre?", "es-corta": "en noviembre?", "en-informal": "what about November?", "en-corta": "in november?" } },
  { id: "P06", zona: "fragmento", que: "nombre y mes: Marta este mes", answerable: true, diarios: AMBOS, factsEs: ["\\b1\\b", "Marta"], factsEn: ["\\b1\\b", "Marta"], q: {
    "es-informal": "¿y Marta este mes?", "es-corta": "Marta este mes?", "en-informal": "and Marta this month?", "en-corta": "Marta this month?" } },
  { id: "P07", zona: "fragmento", que: "nombre y mes: Iker en octubre", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b", "Iker"], factsEn: ["\\b2\\b", "Iker"], q: {
    "es-informal": "¿y con Iker en octubre?", "es-corta": "Iker en octubre?", "en-informal": "Iker in October?", "en-corta": "with Iker in october?" } },
  { id: "P08", zona: "fragmento", que: "este mes solo", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "¿y este mes?", "en-informal": "and this month?" } },

  /* ── M · Métodos completos: iud, implant, pullout ────────────────── */
  { id: "M01", zona: "metodo", que: "sesiones con DIU", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántas sesiones registré con DIU?", "es-informal": "cuántas veces con el diu", "es-sinonimo": "cuántas veces con el dispositivo intrauterino",
    "es-corta": "diu cuántas?", "es-larga": "oye, de todo lo anotado, ¿en cuántas sesiones estaba usando el DIU?",
    "en-informal": "how many times with the IUD?", "en-formal": "How many sessions were recorded with an IUD?", "en-corta": "IUD count" } },
  { id: "M02", zona: "metodo", que: "sesiones con implante", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿Cuántas sesiones hay con implante?", "es-informal": "cuántas veces con el implante", "es-corta": "implante cuántas",
    "en-informal": "how many times with the implant?", "en-corta": "implant sessions?" } },
  { id: "M03", zona: "metodo", que: "sesiones con marcha atrás", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántas sesiones fueron con marcha atrás?", "es-informal": "cuántas veces hicimos la marcha atrás", "es-sinonimo": "cuántas veces con coito interrumpido",
    "es-corta": "marcha atrás cuántas", "es-larga": "a ver, contando todo lo que llevamos, ¿cuántas veces usamos la retirada?",
    "en-informal": "how many times did we use pull out?", "en-formal": "How many sessions used the withdrawal method?", "en-corta": "pullout count" } },
  { id: "M04", zona: "metodo", que: "última vez con DIU", answerable: true, diarios: AMBOS, factsEs: ["13 dic"], factsEn: ["Dec 13"], q: {
    "es-formal": "¿Cuándo fue la última vez con DIU?", "es-informal": "la última vez con el diu cuándo fue", "en-informal": "when was the last time with the IUD?" } },
  { id: "M05", zona: "metodo", que: "primera vez con implante", answerable: true, diarios: AMBOS, factsEs: ["17 oct"], factsEn: ["Oct 17"], q: {
    "es-formal": "¿Cuándo fue la primera vez con implante?", "es-informal": "y la primera con el implante cuándo fue", "en-informal": "when was the first time with the implant?" } },
  { id: "M06", zona: "metodo", que: "última vez con marcha atrás", answerable: true, diarios: AMBOS, factsEs: ["6 dic"], factsEn: ["Dec 6"], q: {
    "es-formal": "¿Cuándo fue la última vez con marcha atrás?", "es-sinonimo": "cuándo fue la última vez que hicimos coito interrumpido", "en-informal": "when did we last use pull out?" } },
  { id: "M07", zona: "metodo", que: "marcha atrás con Iker", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-informal": "cuántas veces marcha atrás con Iker", "en-informal": "how many times pullout with Iker?" } },
  { id: "M08", zona: "metodo", que: "implante en noviembre", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas con implante en noviembre", "en-informal": "implant sessions in November?" } },
  { id: "M09", zona: "metodo", que: "DIU con Marta", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-informal": "cuántas veces con DIU con Marta", "en-informal": "how many IUD sessions with Marta?" } },
  { id: "M10", zona: "metodo", que: "qué días con DIU", answerable: true, diarios: AMBOS, factsEs: ["4 sept", "12 sept", "21 nov", "13 dic"], factsEn: ["Sep 4", "Sep 12", "Nov 21", "Dec 13"], q: {
    "es-informal": "qué días usamos el DIU", "en-informal": "which days did we use the IUD?" } },
  { id: "M11", zona: "metodo", que: "método más usado (empate DIU y marcha atrás)", answerable: true, diarios: AMBOS, factsEs: ["DIU", "marcha atr"], factsEn: ["IUD", "pull ?-?out|withdrawal"], q: {
    "es-informal": "qué método usamos más", "en-informal": "which method do we use the most?" } },
  { id: "M12", zona: "metodo", que: "marcha atrás en octubre", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces marcha atrás en octubre", "en-informal": "pull out in October how many?" } },

  /* ── N · El encuentro sin título, nombrado por tramo y persona ──── */
  { id: "N01", zona: "encuentro", que: "último encuentro (cascarón del 13 dic con Marta)", answerable: true, diarios: AMBOS, factsEs: ["13 de diciembre", "Marta", SIN_HUECO], factsEn: ["December 13", "Marta", SIN_HUECO], q: {
    "es-formal": "¿Cuál fue el último encuentro?", "es-informal": "cuál fue nuestro último encuentro", "es-corta": "último encuentro?",
    "en-informal": "what was the last encounter?", "en-corta": "last encounter?" } },
  { id: "N02", zona: "encuentro", que: "encuentros con Iker", answerable: true, diarios: AMBOS, factsEs: ["26 de septiembre", "2 al 3 de octubre", "6 de diciembre", SIN_HUECO], factsEn: ["September 26", "October 2", "December 6", SIN_HUECO], q: {
    "es-informal": "qué encuentros tuve con Iker", "es-corta": "encuentros con Iker?", "en-informal": "which encounters with Iker?" } },
  { id: "N03", zona: "encuentro", que: "sesiones del encuentro del 2 al 3 de octubre", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-formal": "¿Cuántas sesiones tuvo el encuentro del 2 al 3 de octubre?", "es-informal": "el encuentro del 2 al 3 de octubre cuántas sesiones trae", "en-informal": "how many sessions in the encounter of October 2 to 3?" } },
  { id: "N04", zona: "encuentro", que: "con quién fue el encuentro del 2 de octubre", answerable: true, diarios: AMBOS, factsEs: ["Iker"], factsEn: ["Iker"], q: {
    "es-informal": "con quién fue el encuentro del 2 de octubre", "en-informal": "who was the October 2 encounter with?" } },
  { id: "N05", zona: "encuentro", que: "el encuentro con título se sigue leyendo por su título", answerable: true, diarios: AMBOS, factsEs: ["7", "8 nov"], factsEn: ["Nov 7", "Nov 8"], q: {
    "es-informal": "cuándo fue el Viaje de prueba", "en-informal": "when was the Viaje de prueba encounter?" } },
  { id: "N06", zona: "encuentro", que: "encuentro más largo (empate de dos días)", answerable: true, diarios: AMBOS, factsEs: ["2 al 3 de octubre", "Viaje de prueba", SIN_HUECO], factsEn: ["October 2", "Viaje de prueba", SIN_HUECO], q: {
    "es-informal": "cuál fue el encuentro más largo", "en-informal": "what was the longest encounter?" } },
  { id: "N07", zona: "encuentro", que: "un título que no existe no casa con el título vacío", answerable: false, diarios: AMBOS, factsEs: [], factsEn: [], q: {
    "es-informal": "cuántas sesiones trae el encuentro Luna de miel", "en-informal": "how many sessions in the Luna de miel encounter?" } },
  { id: "N08", zona: "encuentro", que: "primer encuentro (4 sept con Marta)", answerable: true, diarios: AMBOS, factsEs: ["4 de septiembre", "Marta", SIN_HUECO], factsEn: ["September 4", "Marta", SIN_HUECO], q: {
    "es-informal": "cuál fue el primer encuentro", "en-informal": "what was the first encounter?" } },

  /* ── H · «En casa» con la ley corregida ───────────────────────────── */
  { id: "H01", zona: "casa", que: "sesiones en casa (8)", answerable: true, diarios: AMBOS, factsEs: ["\\b8\\b"], factsEn: ["\\b8\\b"], q: {
    "es-formal": "¿Cuántas sesiones fueron en casa?", "es-informal": "cuántas veces lo hicimos en casa", "es-sinonimo": "cuántas veces en nuestra casa",
    "es-corta": "en casa cuántas", "es-larga": "oye, de todo lo que llevamos anotado, ¿cuántas veces fue en casa?",
    "en-informal": "how many times at home?", "en-formal": "How many sessions took place at home?", "en-corta": "at home how many" } },
  { id: "H02", zona: "casa", que: "sesiones fuera de casa (4)", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántas sesiones fueron fuera de casa?", "es-informal": "cuántas veces fuera de casa", "es-sinonimo": "cuántas veces lejos de casa",
    "es-corta": "fuera de casa cuántas", "en-informal": "how many times away from home?", "en-formal": "How many sessions were outside the house?", "en-corta": "away from home count" } },
  { id: "H03", zona: "casa", que: "en casa con Marta (5)", answerable: true, diarios: AMBOS, factsEs: ["\\b5\\b"], factsEn: ["\\b5\\b"], q: {
    "es-informal": "cuántas veces en casa con Marta", "en-informal": "how many times at home with Marta?" } },
  { id: "H04", zona: "casa", que: "fuera de casa con Iker (1)", answerable: true, diarios: AMBOS, factsEs: ["\\b1\\b"], factsEn: ["\\b1\\b"], q: {
    "es-informal": "cuántas veces fuera de casa con Iker", "en-informal": "away from home with Iker how many?" } },
  { id: "H05", zona: "casa", que: "en casa en noviembre (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas en casa en noviembre", "en-informal": "how many at home in November?" } },
  { id: "H06", zona: "casa", que: "fuera de casa en noviembre (1)", answerable: true, diarios: AMBOS, factsEs: ["\\b1\\b"], factsEn: ["\\b1\\b"], q: {
    "es-informal": "cuántas fuera de casa en noviembre", "en-informal": "how many away from home in November?" } },

  /* ── K · La fase: «tranquila» con «lútea» como su tramo ─────────── */
  { id: "K01", zona: "fase", que: "fase de hoy: tranquila", answerable: true, diarios: AMBOS, factsEs: ["tranquila"], factsEn: ["quiet"], q: {
    "es-formal": "¿En qué fase está Marta?", "es-informal": "en qué fase anda?", "es-corta": "fase hoy?", "en-informal": "what phase is she in?" } },
  { id: "K02", zona: "fase", que: "¿está en la lútea? sí, su tramo", answerable: true, diarios: AMBOS, factsEs: ["tranquila", "l[uú]te", "s[ií]"], factsEn: ["quiet", "luteal", "yes"], q: {
    "es-formal": "¿Está en la fase lútea?", "es-informal": "anda en su lútea?", "en-informal": "is she in the luteal phase?" } },
  { id: "K03", zona: "fase", que: "sesiones con Marta en la lútea (3)", answerable: true, diarios: AMBOS, factsEs: ["\\b3\\b"], factsEn: ["\\b3\\b"], q: {
    "es-formal": "¿Cuántas sesiones con Marta en la fase lútea?", "es-informal": "cuántas veces con Marta en su lútea", "en-informal": "how many sessions with Marta in the luteal phase?" } },
  { id: "K04", zona: "fase", que: "sesiones con Marta en fase tranquila (4)", answerable: true, diarios: AMBOS, factsEs: ["\\b4\\b"], factsEn: ["\\b4\\b"], q: {
    "es-formal": "¿Cuántas sesiones con Marta en fase tranquila?", "es-informal": "cuántas veces con Marta en su fase tranquila", "en-informal": "how many sessions with Marta in the quiet phase?" } },
  { id: "K05", zona: "fase", que: "con Marta en su periodo (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces lo hicimos con Marta en su periodo", "es-sinonimo": "cuántas veces con Marta con la regla", "es-corta": "con Marta en la regla cuántas",
    "en-informal": "how many times with Marta during her period?" } },
  { id: "K06", zona: "fase", que: "con Marta en días fértiles (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces con Marta en días fértiles", "en-informal": "how many times with Marta in the fertile window?" } },
  { id: "K07", zona: "fase", que: "fase de la última sesión: tranquila", answerable: true, diarios: AMBOS, factsEs: ["tranquila"], factsEn: ["quiet"], q: {
    "es-formal": "¿En qué fase fue la última sesión?", "es-informal": "la última vez en qué fase estaba", "en-informal": "what phase was the last session in?" } },
  { id: "K08", zona: "fase", que: "con Marta en fase tranquila en noviembre (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas con Marta en fase tranquila en noviembre", "en-informal": "quiet phase sessions with Marta in November?" } },
  { id: "K09", zona: "fase", que: "qué es la fase lútea: tramo de la tranquila", answerable: true, diarios: AMBOS, factsEs: ["tranquila", "ovulaci"], factsEn: ["quiet", "ovulation"], q: {
    "es-formal": "¿Qué es la fase lútea?", "es-informal": "la lútea es la tranquila?", "en-informal": "what is the luteal phase?" } },
  { id: "K10", zona: "fase", que: "qué fases hay", answerable: true, diarios: AMBOS, factsEs: ["periodo", "f[eé]rtil", "ovulaci", "tranquila"], factsEn: ["period", "fertile", "ovulation", "quiet"], q: {
    "es-informal": "qué fases hay", "es-formal": "¿Cuáles son las fases del ciclo?", "en-informal": "what phases are there?" } },
  { id: "K11", zona: "fase", que: "cuánto dura la lútea (14)", answerable: true, diarios: AMBOS, factsEs: ["\\b14\\b"], factsEn: ["\\b14\\b"], q: {
    "es-informal": "cuánto dura la fase lútea", "en-informal": "how long is her luteal phase?" } },
  { id: "K12", zona: "fase", que: "próxima ovulación (5 ene)", answerable: true, diarios: AMBOS, factsEs: ["5 ene"], factsEn: ["Jan 5"], q: {
    "es-informal": "cuándo es la próxima ovulación", "es-corta": "cuándo ovula?", "en-informal": "when does she ovulate next?" } },
  { id: "K13", zona: "fase", que: "cuándo empezó su lútea (9 dic)", answerable: true, diarios: AMBOS, factsEs: ["9 dic"], factsEn: ["Dec 9"], q: {
    "es-informal": "cuándo empezó su fase lútea", "en-informal": "when did her luteal phase start?" } },
  { id: "K14", zona: "fase", que: "cuándo termina su tranquila (21 dic)", answerable: true, diarios: AMBOS, factsEs: ["21 dic"], factsEn: ["Dec 21"], q: {
    "es-informal": "cuándo termina su fase tranquila", "en-informal": "when does her quiet phase end?" } },
  { id: "K15", zona: "fase", que: "¿estaba fértil la última vez? no, tranquila", answerable: true, diarios: AMBOS, factsEs: ["\\bno\\b", "tranquila"], factsEn: ["\\bno\\b", "quiet"], q: {
    "es-informal": "estaba fértil la última vez?", "en-informal": "was she fertile the last time?" } },

  /* ── Q · Posiciones con sus palabras de la calle ──────────────────── */
  { id: "Q01", zona: "posicion", que: "de perrito (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces de perrito", "es-sinonimo": "cuántas veces a cuatro patas", "en-informal": "how many times doggy style?" } },
  { id: "Q02", zona: "posicion", que: "última vez de perrito (6 dic)", answerable: true, diarios: AMBOS, factsEs: ["6 dic"], factsEn: ["Dec 6"], q: {
    "es-informal": "cuándo fue la última vez de perrito", "en-informal": "when was the last time doggy?" } },
  { id: "Q03", zona: "posicion", que: "ella arriba / vaquera (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces ella arriba", "es-sinonimo": "cuántas veces de vaquera", "en-informal": "how many times cowgirl?" } },
  { id: "Q04", zona: "posicion", que: "vaquera invertida (1)", answerable: true, diarios: AMBOS, factsEs: ["\\b1\\b"], factsEn: ["\\b1\\b"], q: {
    "es-informal": "cuántas veces vaquera invertida", "en-informal": "how many times reverse cowgirl?" } },
  { id: "Q05", zona: "posicion", que: "de pie (2)", answerable: true, diarios: AMBOS, factsEs: ["\\b2\\b"], factsEn: ["\\b2\\b"], q: {
    "es-informal": "cuántas veces de pie", "es-sinonimo": "cuántas veces parados", "en-informal": "how many times standing?" } },
  { id: "Q06", zona: "posicion", que: "primera vez de cucharita (3 oct)", answerable: true, diarios: AMBOS, factsEs: ["3 oct"], factsEn: ["Oct 3"], q: {
    "es-informal": "cuándo fue la primera vez de cucharita", "en-informal": "first time spooning?" } },
  { id: "Q07", zona: "posicion", que: "qué días de pie", answerable: true, diarios: AMBOS, factsEs: ["12 sept", "30 oct"], factsEn: ["Sep 12", "Oct 30"], q: {
    "es-informal": "qué días lo hicimos de pie", "en-informal": "which days standing?" } },
];

export function corridasP2(): CorridaP2[] {
  const out: CorridaP2[] = [];
  for (const c of CELDAS_P2) {
    for (const [reg, q] of Object.entries(c.q) as [Registro, string][]) {
      const lang = reg.startsWith("en") ? "en" : "es";
      for (const d of c.diarios) {
        out.push({ key: `${c.id}/${reg}/${d}`, celda: c.id, zona: c.zona, registro: reg, lang, diario: d, q, answerable: c.answerable, ausencia: Boolean(c.ausencia), facts: lang === "es" ? c.factsEs : c.factsEn });
      }
    }
  }
  return out;
}
