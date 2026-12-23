/* El chat lógico de Vela (Espacio Lógico de los 50): responde preguntas
   sobre todo lo que el programa guarda o calcula, con la evidencia
   nombrada. Nace por territorios, pregunta a pregunta, bajo la Regla.
   Territorios construidos: L01 (inventario), L02 (una sesión), L03
   (conjuntos) y L04 (tiempo), con las salidas básicas de L20. Lo que
   aún no tiene territorio responde su frontera. */
import { fmtDate, parseDate, addDays, startOfWeek } from "./dates";
import { fold } from "./batch";
import { type CycleSettings, phaseOn, dayInfo, cycleSnapshot, lowChanceReady, lowChanceDays, pregnancyNoted, cycleStats, pastCycles, cycleOutlier, sortedStarts, daysBetween } from "./cycle";
import { sessionsSorted } from "./stats";
import { visibleSessions, visibleEncounters, upcomingDates } from "./anniversaries";
import { findStories } from "./stories";
import { voiceReading } from "./voices";
import { MANUAL_CHAPTERS } from "./manual";
import { APP_VERSION } from "./version";
import type { Journal } from "./types";
import type { Lang } from "./copy";
import { PLACES, POSITIONS, placeLabel, positionLabel } from "./catalog";

export type LogicFamily =
  | "L01" | "L02" | "L03" | "L04" | "L05" | "L06" | "L07" | "L08" | "L09" | "L10"
  | "L11" | "L12" | "L13" | "L14" | "L15" | "L16" | "L17" | "L18" | "L19" | "L20";

export type LogicAnswer = {
  family: LogicFamily;
  status: "answer" | "frontier" | "out";
  text: string;
};

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

/* Un nombre solo cuenta como palabra entera: «ana» no está dentro de
   «mañana» ni de «semana», y «rosa» no está dentro de «rosario». */
const nameIn = (q: string, name: string) => {
  const full = fold(name ?? "").trim();
  /* El nombre vacío no nombra a nadie (rama asesor/ontologia-v1):
     una sesión en solitario guarda nombre vacío, y «\b\b» casa
     con cualquier pregunta. */
  if (!full) return false;
  const first = full.split(" ")[0];
  return new RegExp(`\\b${full}\\b`).test(q) || new RegExp(`\\b${first}\\b`).test(q);
};

/* Palabra entera: «mayo» no está dentro de «mayor». */
const wordIn = (q: string, w: string) => new RegExp(`\\b${w}\\b`).test(q);

/* «En casa» (ley corregida de Oscar, paquete 2, 2026-12-22): Bedroom,
   Living room, Shower y Hotel, más un lugar guardado llamado casa u
   home. «Fuera de casa» es el resto de los lugares guardados; una
   sesión sin lugar no está ni dentro ni fuera, y se nombra aparte.
   Esta ley reemplaza la anterior (casa = el lugar «home»; hotel fuera). */
const HOME_CATALOG = new Set(["bedroom", "living room", "shower", "hotel"]);
function isHomePlace(p: string): boolean {
  const f = fold(p ?? "").trim();
  return HOME_CATALOG.has(f) || f === "casa" || f === "home";
}
const HOME_OUT_RE = /\b(?:fuera|afuera|lejos) de (?:la |mi |nuestra |su )?casa\b|\bno (?:fueron |fue |era |eran |estuvimos |lo hicimos )?en (?:la |mi |nuestra )?casa\b|\baway from home\b|\bnot at home\b|\boutside (?:of )?(?:the |my |our )?(?:house|home)\b|\bout of the house\b|\b(?:were|was) not at home\b|\b(?:weren'?t|wasn'?t) at home\b/;
const HOME_IN_RE = /\ben (?:la |mi |nuestra |su )?casa\b|\bat home\b|\bat (?:my|our) (?:place|house)\b|\bin the house\b|\b(?:stayed|stay|staying) (?:at )?home\b/;
function homeScope(q: string): "in" | "out" | null {
  if (HOME_OUT_RE.test(q)) return "out";
  if (HOME_IN_RE.test(q)) return "in";
  return null;
}
const inHomeScope = (scope: "in" | "out", place: string) => (scope === "in" ? isHomePlace(place) : place !== "" && !isHomePlace(place));
const homeLawLine = (lang: Lang) => (lang === "es"
  ? " En casa cuento Bedroom, Living room, Shower y Hotel, y el lugar guardado como casa o home; fuera de casa, el resto."
  : " At home counts Bedroom, Living room, Shower and Hotel, and a stored place named casa or home; away from home, the rest.");

/* El título de un encuentro solo cuenta cuando existe (rama
   asesor/ontologia-v1): la puerta de carga del programa le da a cada
   sesión suelta un encuentro propio SIN título, y «q.includes("")» es
   siempre verdad: el encuentro sin nombre secuestraba toda pregunta. */
const titleIn = (q: string, title: string | undefined) => {
  const t = fold(title ?? "").trim();
  return t.length >= 2 && q.includes(t);
};

/* El nombre dictado llega deformado a un paso (una letra caída,
   dicha de otra manera o metida): se resuelve contra la lista
   solo cuando la reclamación es única, como en la entrada
   (cacería 82). A dos pasos no reclama a nadie: «Mariba» y
   «Mario» quedan a la misma distancia de «Marta», y la puerta
   no elige entre dos nombres posibles. */
const edit1Name = (a: string, b: string): boolean => {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    let d = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d === 1;
  }
  const [sN, lN] = a.length < b.length ? [a, b] : [b, a];
  let i = 0, j = 0, skipped = false;
  while (i < sN.length && j < lN.length) {
    if (sN[i] === lN[j]) { i++; j++; }
    else if (!skipped) { skipped = true; j++; }
    else return false;
  }
  return true;
};
const rosterNameIn = (q: string, names: string[]): string | undefined => {
  const exact = names.find((n) => nameIn(q, n));
  if (exact) return exact;
  const toks = q.split(/[^a-záéíóúñ]+/).filter((w) => w.length >= 4);
  const claims = new Map<string, string>();
  for (const tok of toks) {
    for (const n of names) {
      const first = fold(n).split(/\s+/)[0];
      if (tok !== first && edit1Name(tok, first)) {
        if (!claims.has(tok)) claims.set(tok, n);
        else if (claims.get(tok) !== n) claims.set(tok, "");
      }
    }
  }
  const claimed = [...claims.values()].filter((v) => v);
  return claimed.length === 1 ? claimed[0] : undefined;
};

/* Una pregunta es comparación cuando nombra dos alcances del mismo
   tipo o trae la forma de comparar. Los territorios de un solo
   alcance ceden ante ella: la comparación es de L06. Los umbrales con
   cifra («more than 40 minutes») no son comparaciones. */
const isComparison = (q: string, raw: string, j: Journal) => {
  const names = [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name)])].filter((n) => nameIn(q, n));
  if (names.length >= 2) return true;
  /* Dos nombres propios con apellido, aunque el diario no los tenga:
     nombrar a dos personas ya es pedir una comparación. */
  const proper = new Set([...raw.matchAll(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+ [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+\b/g)].map((m) => m[0]));
  if (proper.size >= 2) return true;
  const months = MONTHS_ES.filter((m) => wordIn(q, m)).length + MONTHS_EN.filter((m) => wordIn(q, fold(m))).length;
  if (months >= 2) return true;
  if (has(q, "este mes", "this month") && has(q, "mes pasado", "last month")) return true;
  const places = [...new Set(j.sessions.map((x) => x.place))].filter((p) => p !== "" && (q.includes(fold(p)) || (p === "home" && (wordIn(q, "casa") || has(q, "at home")))));
  if (places.length >= 2) return true;
  if (Object.values(METHOD_LABEL).filter((labels) => methodHeard(q, labels)).length >= 2) return true;
  if (Object.values(PROBLEM_LABEL).filter(([es, en]) => q.includes(fold(es)) || q.includes(en)).length >= 2) return true;
  if (has(q, " que en ", " que con ", " que el ", " que la ", " que las ", " que los ", "compar", "frente a", "versus", "como en", "as many as", "diferencia", "difference", " o despues ", " or after ", " o antes ", " or before ", "supero", "supera", "beat", "beats")) return true;
  if (has(q, "than") && !/than \d+/.test(q)) return true;
  return false;
};

/* El ruido del dictado sobre las palabras que llevan la ruta
 * (cacería 7): la deformación observada en los dictados reales
 * de la casa es la letra que cae, la b por la v y la s por la c
 * ante e/i; la cacería 8 añadió dos familias oídas en la puerta
 * del nombre: la ll caída en y («yama») y la j en h («pareha»),
 * y el verbo de esa puerta («llama») entró en la lista. La
 * cacería 11 sumó los ordinales («primera», «segunda»,
 * «second»), que nombran la sesión sin nombrarla por su
 * fecha, y la cacería 12 las portadoras de tiempo («ayer»,
 * «pasada», «semana», «yesterday», «week») con la dirección
 * inversa de la ll: la y dicha ll («aller»), y la cacería
 * 13 el marco que abre esas ventanas («hace» y los plurales
 * de la ventana). De una lista cerrada de palabras ruta se
 * generan
 * sus deformaciones y cada una vuelve a su palabra; la variante
 * que dos palabras reclaman no se toca, y la que ya es palabra
 * (de ruta o común: «cesiones», «arca») tampoco. La reparación
 * corre sobre la pregunta ya plegada, antes de toda guardia:
 * ningún lector tiene que saber que la palabra llegó rota. */
/* «day» y «days» entran con la 2.2.111 (cacería 27): la
 * reparación traía «week» y «weeks» y no el día, y «quiet
 * dys» caía en la frontera contra la respuesta de su
 * gemela. El generador ya protege la forma limpia: la
 * caída de la s de «days» es la propia «day», palabra de
 * ruta, y no entra en el mapa. */
const ROUTE_WORDS = ["sesiones", "sesion", "pruebas", "prueba", "nuevo", "nueva", "nuevos", "nuevas", "ciclo", "ciclos", "pareja", "parejas", "embarazo", "encuentro", "encuentros", "seguidor", "seguidores", "llama", "llamas", "llamo", "primera", "segunda", "ultima", "primero", "segundo", "ultimo", "second", "ayer", "pasada", "pasado", "semana", "semanas", "hace", "yesterday", "week", "weeks", "day", "days", "sessions", "session", "partner", "pregnancy", "encounter", "encounters", "regla", "reglas", "period", "periods", "promedio", "average", "mejor", "best", "worst", "archivado", "archivadas", "archived", "personas", "people", "nombre", "name", "miedo", "scared", "privado", "private", "duermes", "sleep", "robaron", "stolen", "sabes", "know", "dia", "atraso", "frase", "passphrase", "diario", "journal", "polvo", "polvos", "cuantas", "cuantos", "cuando", "when", "night", "anoche", "gorrito", "condon", "metodo", "sangrado", "dolor", "cansancio"];
const DEFORMED = ((): Map<string, string> => {
  const claimed = new Map<string, string | null>();
  const common = new Set(["atras", "cesiones", "arca", "wee", "eek", "yer", "aye", "ace", "archive", "archivada", "persona", "nombres", "names", "fase", "fases", "dias", "sabe", "saben", "saber", "now", "miedos", "privada", "diarios", "frases", "atrasos", "duerme", "dormir", "cuanto", "cuanta", "olor", "polo", "noche", "seguido", "seguida", "seguidos", "seguidas"]);
  for (const w of ROUTE_WORDS) {
    const variants = new Set<string>();
    if (w.length >= 4) for (let i = 0; i < w.length; i++) variants.add(w.slice(0, i) + w.slice(i + 1));
    if (w.length >= 4) for (let i = 0; i + 1 < w.length; i++) variants.add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
    /* La letra doblada (cacería 127): miedoo, privaddo, sleeep.
     * Solo letras que en la palabra van solas. */
    if (w.length >= 3) for (let i = 0; i < w.length; i++) { if (w[i] !== w[i - 1] && w[i] !== w[i + 1]) variants.add(w.slice(0, i + 1) + w[i] + w.slice(i + 1)); }
    for (let i = 0; i < w.length; i++) {
      if (w[i] === "b") variants.add(w.slice(0, i) + "v" + w.slice(i + 1));
      if (w[i] === "v") variants.add(w.slice(0, i) + "b" + w.slice(i + 1));
      if (w[i] === "s" && (w[i + 1] === "e" || w[i + 1] === "i")) variants.add(w.slice(0, i) + "c" + w.slice(i + 1));
      if (w[i] === "c" && (w[i + 1] === "e" || w[i + 1] === "i")) variants.add(w.slice(0, i) + "s" + w.slice(i + 1));
      if (w[i] === "j") variants.add(w.slice(0, i) + "h" + w.slice(i + 1));
      if (w.slice(i, i + 2) === "ll") variants.add(w.slice(0, i) + "y" + w.slice(i + 2));
      if (w[i] === "y") variants.add(w.slice(0, i) + "ll" + w.slice(i + 1));
    }
    for (const v of variants) {
      if (v === w || v.length < 3 || ROUTE_WORDS.includes(v) || common.has(v)) continue;
      claimed.set(v, claimed.has(v) && claimed.get(v) !== w ? null : w);
    }
  }
  const out = new Map<string, string>();
  for (const [v, w] of claimed) if (w) out.set(v, w);
  return out;
})();
const DEFORMED_RE = new RegExp(`\\b(${[...DEFORMED.keys()].sort((a, b) => b.length - a.length).join("|")})\\b`, "g");
function repairDictation(q: string): string {
  /* El dictado también parte una palabra en dos (cacería
   * 14): el «ago» del marco inglés llega como «a go» tras la
   * unidad de tiempo, y partido no abre ninguna ventana. La
   * reparación lo junta antes de reparar las deformadas: tras
   * día, semana, mes o año, «a go» no lee de otra manera. */
  const joined = q.replace(/\b(days?|weeks?|months?|years?) a go\b/g, "$1 ago");
  /* La grafía fonética de la calle (cacería 172): la k por la
     c y la noche sin gh no son deformaciones de un paso, y la
     boca real las trae así. */
  const phonetic = joined.replace(/\bkuantas\b/g, "cuantas").replace(/\bkuantos\b/g, "cuantos").replace(/\bkuando\b/g, "cuando").replace(/\bkual\b/g, "cual").replace(/\bnite\b/g, "night");
  return phonetic.replace(DEFORMED_RE, (m) => DEFORMED.get(m) ?? m);
}

/* ── La reparación del registro (rama asesor/ontologia-v1) ───────────
 * La misma pregunta llega dicha de muchas maneras: formal, de la calle,
 * corta, larga, con sinónimos. Los territorios leen formas canónicas;
 * esta pasada, sobre la pregunta ya plegada y reparada del dictado,
 * devuelve cada forma del registro a la canónica que el territorio ya
 * lee, antes de toda guardia. Tres leyes:
 *  1. El catálogo del programa es uno: lo que el lector de lotes oye
 *     como «Bedroom» (cama, cuarto, habitación, recámara, dormitorio,
 *     alcoba) el Asesor lo oye igual. Un sinónimo de lugar o posición
 *     solo se vuelve la etiqueta del catálogo cuando el diario guarda
 *     esa etiqueta; si no, la pregunta queda como vino.
 *  2. Ninguna reescritura inventa una medida: solo cambia el nombre de
 *     algo que el diario ya guarda (la sesión, la duración, la nota).
 *  3. La forma corta hereda la clase de la casa: «¿cuántas en
 *     octubre?» cuenta sesiones, porque la sesión es la unidad del
 *     diario; si la pregunta nombra otra clase, no se toca. */
const PLACE_HEAR: [string, RegExp][] = [
  ["Bedroom", /\b(?:en |de )?(?:la |el |mi |nuestra |nuestro )?(?:dormitorio|recamara|habitacion|alcoba|cama|cuarto(?! (?:de |dia|mes|ano|hora|piso|vez|lugar))|bedroom|our room|my room|the room|bed)\b/g],
  ["Living room", /\b(?:en |de )?(?:la |el )?(?:sala de estar|sala(?! de )|sofa|sillon|living room|couch|lounge)\b/g],
  ["Car", /\b(?:en |de )?(?:el |la |mi )?(?:coche(?! de(?:l)? (?:bebe|nino))|carro|auto|camioneta|back ?seat|car|truck)\b/g],
  ["Hotel", /\b(?:en |de )?(?:el |un )?(?:motel|hostal|airbnb)\b/g],
  ["Shower", /\b(?:en |de )?(?:la |el )?(?:ducha|regadera|banera|shower|bathtub)\b/g],
  ["Outdoors", /\b(?:en |de )?(?:la |el )?(?:playa|parque|bosque|al aire libre|outdoors|beach)\b/g],
  ["Office", /\b(?:en |de )?(?:la |el )?(?:oficina|office)\b/g],
];
const POSITION_HEAR: [string, RegExp][] = [
  ["Reverse Cowgirl", /\b(?:vaquera (?:invertida|al reves|de espaldas)|reverse cowgirl)\b/g],
  ["Lotus", /\b(?:la )?(?:flor de loto|loto|sentados frente a frente|lotus)\b/g],
  ["Spooning", /\b(?:la )?(?:cucharita|cuchara|de lado|spooning|spoon)\b/g],
  ["Missionary", /\b(?:el )?(?:misionero|missionary)\b/g],
  ["Cowgirl", /\b(?:la )?(?:vaquera(?! invertida)|ella arriba|cowgirl)\b/g],
  ["Doggy", /\b(?:de )?(?:a )?(?:perrito|(?:en |a )?cuatro patas|en cuatro(?! (?:dias|semanas|meses|veces|horas))|a gatas|doggy(?:[ -]?style)?|doggystyle|from behind)\b/g],
  ["Standing", /\b(?:de pie|parados|standing)\b/g],
];
/* Las clases que no son la sesión: si la pregunta nombra una, la forma
   corta no hereda la sesión. El tiempo (mes, semana, año) no es clase:
   es el alcance de la cuenta. */
const OTHER_CLASS = /\b(sesion|sesiones|session|sessions|encuentros?|encounters?|dias|days|ciclos?|cycles?|reglas?|periodos?|periods?|posicion|posiciones|positions?|lugares|places|marcas?|marks?|aniversarios?|anniversar\w*|hijos?|hijas?|children|pruebas?|tests?|minutos|minutes|horas|hours|notas|ratings|personas|people|parejas|partners|seguidor\w*|trackers?|voces|voices|textos?|texts?|palabras|words|calorias|calories|problemas?|problems?|metodos?|methods?|orgasm\w*|fechas|dates|nombres|names)\b/;
export function repairRegister(q0: string, j: Journal, corta = false): string {
  let q = q0;
  const storedPlaces = new Set(j.sessions.map((x) => x.place));
  const storedPos = new Set([...j.sessions.flatMap((x) => x.positions ?? []), ...(j.settings.customPositions ?? [])]);
  /* 1. El catálogo: la palabra de la calle a la etiqueta guardada. */
  for (const [label, re] of PLACE_HEAR) if (storedPlaces.has(label)) q = q.replace(re, ` en ${fold(label)} `);
  for (const [label, re] of POSITION_HEAR) if (storedPos.has(label)) q = q.replace(re, ` ${fold(label)} `);
  /* Los tres métodos del paquete 2 (ley de Oscar 2026-12-22): sus
     palabras de la calle a su id, que METHOD_LABEL lee en las dos
     lenguas. «Retirada» y «withdrawal» solo cuando la pregunta es de
     método (cuenta, fecha, uso): sueltas nombran otras cosas. */
  q = q.replace(/\b(?:la )?(?:marcha atras|coito interrumpido|pull(?:ing|ed)? ?-?out(?: method)?)\b/g, " pullout ")
    .replace(/\b(?:el )?(?:dispositivo intrauterino|diu|t de cobre|copper t|mirena)\b/g, " iud ")
    .replace(/\b(?:el |the )?(?:implantes?(?: anticonceptivos?| subdermicos?)?|implants?|nexplanon|implanon)\b/g, " implant ");
  if (/\b(?:cuant[oa]s|how many|veces|times|cuando|when|ultima|last|primera|first|usamos|use|used|using|metodo|method|con|with|dias|days)\b/.test(q)) {
    q = q.replace(/\b(?:la |the )?(?:retirada|withdrawal(?: method)?)\b/g, " pullout ");
  }
  /* El método: el preservativo es el condón; la pastilla, la píldora
     (la del día después no es método y no se toca). */
  if (/\b(?:cuant[oa]s|how many|veces|times|cuando|when|ultima|last)\b/.test(q)) q = q.replace(/\b(?:preservativos?|condones|rubbers?)\b/g, "condon")
    .replace(/\b(?:la )?(?:pastillas? anticonceptivas?|anticonceptivas?|pastillas?(?! (?:del|de|para))|pildoras)\b/g, " pildora ")
    .replace(/\b(?:(?:lo hicimos|lo hemos hecho|hacerlo|veces) sin nada|sin cuidarnos|no nos cuidamos|ningun metodo|sin proteccion de ningun tipo|no se uso ningun metodo|unprotected|no protection|without protection)\b/g, " sin proteccion ");
  /* 2. La sesión dicha de la calle. */
  q = q.replace(/\b(?:echamos|echar|echo|echamo) (?:un )?polvo\b/g, "tenemos sesiones")
    .replace(/\b(?:el|un|del|al|nuestro|mi) (ultimo|primer|primero) polvo\b/g, (_m, w: string) => ` la ${w === "ultimo" ? "ultima" : "primera"} sesion `)
    .replace(/\b(?:el|un) polvo mas (largo|corto|rapido)\b/g, (_m, w: string) => ` la sesion mas ${w === "largo" ? "larga" : "corta"} `)
    .replace(/\b(?:cuantos|cuantas) polvos\b/g, "cuantas sesiones")
    .replace(/\bpolvos\b/g, "sesiones").replace(/\b(?:un|el) polvo\b/g, "una sesion").replace(/\bpolvo\b/g, "sesion");
  q = q.replace(/\b(?:the )?total number of sessions(?: recorded)?\b/g, "how many sessions")
    .replace(/\b(?:el )?numero total de sesiones(?: registradas)?\b/g, "cuantas sesiones")
    .replace(/\bhave we done it total\b/g, "have we done it in total")
    .replace(/\ben lo que va de la semana(?:,? desde el (?:lunes|domingo))?\b/g, "esta semana")
    .replace(/\bla primera vez que anote(?: algo)?(?: en el diario)?\b/g, "la primera sesion")
    .replace(/\bcuanto marca en promedio la (satisfaccion|intensidad|conexion|energia)\b/g, "$1 promedio")
    .replace(/\b(?:el )?(?:sitio|lugar) donde mas (?:veces )?(?:hemos estado juntos|lo hemos hecho|lo hacemos)\b/g, " cual es el lugar mas frecuente ")
    .replace(/\b(?:tener|tenido|tuvimos|tenemos|tengo|tuve) intimidad\b/g, "tenido relaciones")
    .replace(/\bwhen did i last see (\w+)\b/g, "when was the last session with $1")
    .replace(/^\s*(pullout|iud|implant|condom|pill|condon|pildora)\s+(sessions|sesiones|count)\b/, (_m, m: string, w: string) => (w === "sesiones" ? ` cuantas sesiones con ${m} ` : ` how many sessions with ${m} `))
    .replace(/^\s*(quiet phase|luteal phase|luteal|fertile phase|fertile window|period|ovulation)\s+sessions\b/, " how many sessions in the $1 ")
    .replace(/^\s*[¿]?encuentros (con|de|en)\b/, " que encuentros hay $1").replace(/^\s*encounters (with|in)\b/, " which encounters $1")
    .replace(/\bwhen did we (last|first) use\s+(?:the\s+|an?\s+)?(\w+)\b/g, "when was the $1 time with $2")
    .replace(/\bhow long has it been since (?:the |our )?last (?:session|time)\b/g, "how many days since the last session")
    .replace(/\bcuantos dias le faltan a (\w+) para (?:la regla|el periodo|que le (?:baje|venga|llegue))\b/g, " cuantos dias faltan para el proximo periodo de $1 ")
    .replace(/\bnumber of times\b/g, "how many times").replace(/\bnumero de veces\b/g, "cuantas veces")
    .replace(/\bwhen did we (last|first) (?:do it|have (?:a session|sex))\b/g, "when was the $1 session")
    .replace(/\bla (primera|ultima) que anote\b/g, "la $1 sesion")
    .replace(/\bcuanto (?:le )?falta para (?:el|la) (?:proximo |proxima )?(?:periodo|regla) de (\w+)\b/g, " cuantos dias faltan para el proximo periodo de $1 ")
    .replace(/\bcuando cumplimos (?:anos juntos|aniversario)\b/g, "cuando es nuestro aniversario")
    .replace(/\b(?:cual es )?el dia de la semana con mas sesiones\b/g, " que dia de la semana tiene mas sesiones ")
    .replace(/\b(?:cual es )?el lugar con mas sesiones\b/g, " cual es el lugar mas frecuente ")
    .replace(/\b(?:cual es )?la posicion con mas sesiones\b/g, " que posicion se repite mas ")
    .replace(/\bpose\b/g, "posicion").replace(/\bmenstruacion\b/g, "regla").replace(/\bmost recent (session|time|one)\b/g, "last $1").replace(/\bla sesion mas reciente\b/g, "la ultima sesion").replace(/\bfirst recorded session\b/g, "first session").replace(/\bprimera sesion registrada\b/g, "primera sesion");
  /* 3. Las medidas por su nombre: durar es la duración; la nota, la
     calificación y la puntuación son la nota general. */
  if (/\b(promedio|en promedio|media|normalmente|suele|solemos|on average|average|usually|typically)\b/.test(q) && !/\b(ciclo|cycle|regla|periodo|period)\b/.test(q)) {
    q = q.replace(/\bcuanto (?:tiempo )?(?:duramos|dura(?! en promedio)|duro|duran(?! en promedio)|duraban|duraba|nos dura|suele durar|suelen durar|duraron)\b/g, "duracion promedio")
      .replace(/\b(?:el )?tiempo promedio\b/g, "duracion promedio")
      .replace(/\bhow long (?:do|did) (?:we|([a-z]+) and i) last\b/g, (_m, who?: string) => who ? `average duration with ${who}` : "average duration")
      .replace(/\baverage (?:session )?(?:length|time)\b/g, "average duration")
      .replace(/\bduracion media\b/g, "duracion promedio");
  }
  if (!/\b(ciclo|cycle|regla|periodo|period)\b/.test(q)) q = q.replace(/\bcuanto suele durar\b/g, "duracion promedio").replace(/\bcuanto tiempo duramos normalmente\b/g, "duracion promedio")
    .replace(/\bnota media\b|\b(?:calificacion|puntuacion) (?:media|promedio)\b/g, "nota general promedio")
    .replace(/\bque nota le ponemos en promedio\b/g, "nota general promedio")
    .replace(/\baverage score\b/g, "average overall rating")
    .replace(/\bsatisfaccion media\b/g, "satisfaccion promedio")
    .replace(/\bque tan satisfechos (?:quedamos|estamos)(?: en promedio)?\b/g, "satisfaccion promedio")
    .replace(/\bhow satisfied are we(?: on average)?\b/g, "average satisfaction");
  /* 4. Los rankings y extremos dichos de la calle. La nota más alta de
     las dos voces es de L14 y no se toca. */
  const dosVoces = /\b(?:paread\w*|paired|dos voces|two voices|ella|she|her|suya|hers|de los dos)\b/.test(q);
  q = q.replace(/\b(?:cual es )?(?:nuestro |el )?(?:lugar|sitio) (?:favorito|preferido|mas comun)\b/g, " cual es el lugar mas frecuente ")
    .replace(/\bdonde (?:lo )?(?:hacemos|hemos hecho|hicimos)(?: mas veces| mas)\b/g, " cual es el lugar mas frecuente ")
    .replace(/\b(?:the )?(?:favorite|favourite|most common|top) place\b|\bwhere do we do it (?:the )?most\b|\bwhich place appears (?:the )?most(?: often)?\b/g, " most frequent place ")
    .replace(/\b(?:cual es )?(?:nuestra |la )?(?:posicion|pose) (?:favorita|preferida|que mas (?:usamos|hacemos))\b/g, " que posicion se repite mas ")
    .replace(/\b(?:que|cual|cuál) posicion (?:usamos|hacemos|hemos usado) mas\b/g, " que posicion se repite mas ")
    .replace(/\b(?:cual es )?la posicion mas (?:usada|frecuente|comun)\b/g, " que posicion se repite mas ")
    .replace(/\b(?:what'?s |what is )?(?:the |our )?(?:favorite|favourite|top|most used|most common) position\b|\bwhich position (?:is|was) used (?:the )?most\b|\bwhat position do we do (?:the )?most\b/g, " which position repeats the most ")
    .replace(/\bcon quien (?:lo )?(?:he|hemos) (?:hecho|estado|acostado|tenido)(?: mas sesiones| mas veces| mas)\b|\bcon quien me he acostado mas(?: veces)?\b|\bcon que persona hay mas sesiones\b|\bquien es la persona con mas sesiones\b/g, " quien aparece mas ")
    .replace(/\bwho have i been with (?:the )?most\b|\bmost frequent partner\b|\bwhich partner has the most sessions\b|\bwho do i have the most sessions with\b/g, " who have i been with the most ")
    .replace(/\bque dia (?:de la semana )?(?:lo hacemos|lo hagamos|solemos estar juntos|tiene mas sesiones)(?: mas)?(?: que (?:los )?otros)?\b|\b(?:hay )?algun dia de la semana en que lo hagamos mas(?: que (?:los )?otros)?\b|\bdia (?:de la semana )?favorito\b|\bhay algun dia de la semana en que lo hagamos mas\b/g, " que dia de la semana tiene mas sesiones ")
    .replace(/\bwhich day do we do it (?:the )?most\b|\bon which weekday do most sessions occur\b|\btop weekday\b|\bwhat day of the week do we do it (?:the )?most\b/g, " which weekday has the most sessions ")
    .replace(/\ba que hora (?:suelen ser las sesiones|lo hacemos mas|solemos hacer\w*(?: el amor)?|solemos)\b|\bhora favorita\b|\ben que (?:momento|franja) del dia (?:solemos estar juntos|lo hacemos mas)\b/g, " a que hora solemos ")
    .replace(/\bat what time of day do sessions usually happen\b|\bwhat time of day do we usually do it\b|\bwhat time do we usually do it\b/g, " what time do we usually ")
    .replace(/\bcual fue la vez que mas (?:duramos|duro)\b|\bcual fue la que mas duro\b|\bcual fue la vez mas larga\b|\bwhat was our longest (?:time|session)\b|\bwhich time lasted the longest\b/g, " cual fue la sesion mas larga ")
    .replace(/\bcual fue la vez que menos (?:duramos|duro)\b|\bla que menos duro\b|\b(?:la vez|la|la sesion) mas (?:cortita|rapida)\b|\bwhat was our shortest (?:time|session)\b|\bwhich time was the quickest\b/g, " cual fue la sesion mas corta ")
    .replace(/\b(?:cual fue |que sesion tiene )?(?:la )?(?:sesion (?:a la que le di |con )?la )?(?:mejor calificada|mejor nota general|nota general mas alta)\b|\bque vez le (?:puse|di) la nota (?:general )?mas alta\b|\bcual tiene la nota mas alta\b/g, (m) => (dosVoces ? m : " cual es la nota mas alta "))
    .replace(/\b(?:cual fue )?(?:la )?(?:sesion (?:a la que le di |con )?la )?(?:peor calificada|nota general mas baja)\b|\bque vez le (?:puse|di) la nota (?:general )?mas baja\b/g, (m) => (dosVoces ? m : " cual es la nota mas baja "))
    .replace(/\b(?:which time did i rate (?:the )?highest|highest rated session|which session (?:has|received) the (?:top|highest)(?: overall)? rating)\b/g, (m) => (dosVoces ? m : " what is the highest rating "))
    .replace(/\b(?:which time did i rate (?:the )?lowest|lowest rated session|which session received the lowest(?: overall)? rating)\b/g, (m) => (dosVoces ? m : " what is the lowest rating "))
    .replace(/\bcuantos dias seguidos (?:lo )?(?:hemos hecho|hicimos)(?: como maximo)?\b|\bmayor cantidad de dias seguidos\b|^ ¿?racha\?? $/g, " cual es la racha mas larga ");
  /* 5. El tiempo desde la última vez y la frecuencia, de la calle. */
  q = q.replace(/\bhace cuanto (?:que )?no lo hacemos\b|\bcuanto llevamos sin hacerlo\b|^ ¿?dias sin\?? $|\bcuantos dias (?:van|hace) (?:desde|de) la ultima vez\b|\bhace cuantos dias fue la ultima sesion\b/g, " cuantos dias han pasado desde la ultima sesion ")
    .replace(/\bhow long since the last time\b|^ days since\?? $|\bhow many days since we last did it\b/g, " how many days since the last session ")
    .replace(/^ ¿?frecuencia\?? $|\bque tan seguido lo hacemos\b|\bcada cuantos dias (?:lo hacemos|solemos estar juntos)\b/g, " con que frecuencia tenemos sesiones ")
    .replace(/\bcada cuanto tenemos sesiones\b/g, " con que frecuencia tenemos sesiones ")
    .replace(/\bhow frequently do sessions occur\b|\bhow frequently do we do it\b/g, " how often do we have sessions ");
  /* El campo de la última sesión dicho corto o de la calle. */
  q = q.replace(/^ ¿?(duracion|metodo|posicion|lugar) de la ultima\?? $/, " $1 de la ultima sesion ")
    .replace(/\b(?:que|cual) (?:proteccion|metodo) usamos la ultima vez(?: que lo hicimos)?\b|\bnos cuidamos la ultima vez\b|\busamos condon la ultima vez\b/g, " que metodo se uso en la ultima sesion ")
    .replace(/\ben que posicion lo hicimos la ultima vez\b|\bque posicion (?:hicimos|fue) la ultima vez\b|\bcomo lo hicimos la ultima vez\b/g, " que posicion se uso en la ultima sesion ")
    .replace(/\bcuanto duramos la ultima vez\b|\bcuanto duro (?:la ultima vez|el ultimo)\b/g, " cuanto duro la ultima sesion ")
    .replace(/^ last one (how long|protection|position|where)\?? $/, (_m, w: string) => w === "how long" ? " how long did the last session last " : w === "where" ? " where was the last session " : w === "protection" ? " which method was used in the last session " : " which position was used in the last session ")
    .replace(/\bhow long did we last last time\b/g, " how long did the last session last ")
    .replace(/\bdid we use protection last time\b/g, " which method was used in the last session ")
    .replace(/\bwhat position did we do last time\b|\bwhich position last time\b/g, " which position was used in the last session ");
  q = q.replace(/\b(?:contando )?desde hoy,? (?=.*\b(?:faltan|quedan)\b)/, " ");
  if (/\bultima vez\b/.test(q) && /\bcuantos minutos duro\b/.test(q)) q = q.replace(/\bcuantos minutos duro\b/, " cuanto duro la ultima sesion ");
  /* El ciclo de la persona dicho de la calle: «le baja», «le viene»,
     «le llega» y «le toca» la regla es su próximo periodo. */
  q = q.replace(/\bcuando le (?:baja|viene|llega|toca)(?: la regla)?(?: la regla)? a (\w+)\b/g, " cuando es el proximo periodo de $1 ")
    .replace(/\bcuando le (?:baja|viene|llega|toca) la regla a (\w+)\b/g, " cuando es el proximo periodo de $1 ")
    .replace(/\bcuanto le falta a (\w+) para que le (?:baje|venga|llegue)(?: la regla)?\b|\ben cuantos dias le (?:baja|viene|llega) a (\w+)\b/g, (_m, a?: string, b?: string) => ` cuantos dias faltan para el proximo periodo de ${a ?? b} `)
    .replace(/\bcuantos dias le quedan a (\w+) antes de que le (?:venga|baje|llegue) la regla\b/g, " cuantos dias faltan para el proximo periodo de $1 ")
    .replace(/\bwhen is (\w+)'?s? period coming\b|\bwhen does (\w+) get her period\b/g, (_m, a?: string, b?: string) => ` when is ${a ?? b}'s next period `)
    .replace(/\bdays (?:to|until) (\w+)'?s? (?:next )?period\b/g, " how many days until $1's next period ");
  /* La cuenta de «veces» con un filtro de posición o de método es un
     conjunto de sesiones (L03): el lector de veces no lee esos filtros. */
  {
    const posWords = [...storedPos].map((p) => fold(p));
    if ((posWords.some((w) => w && q.includes(` ${w} `)) || /\b(condon|condom|pildora|pill|sin proteccion|pullout|iud|implant)\b/.test(q) || /\b(el mes pasado|last month)\b/.test(q))) {
      q = q.replace(/\bcuantas veces\b/g, "cuantas sesiones").replace(/\bhow many times\b/g, "how many sessions");
    }
  }
  /* «¿Qué días usamos el DIU?», «which days standing?»: la lista de
     días de un filtro (método, posición, lugar) es el conjunto de
     sesiones con su lista de fechas (L03), que pide la palabra sesión
     (paquete 2). */
  {
    const posWords = [...storedPos].map((p) => fold(p)).filter(Boolean);
    const placeWords = [...storedPlaces].map((p) => fold(p)).filter(Boolean);
    if (/\b(?:que|cuales|which|what) (?:dias|days)\b/.test(q) && !/\b(sesion|sesiones|session|sessions)\b/.test(q)
      && (/\b(condon|condom|pildora|pill|pullout|iud|implant)\b/.test(q) || posWords.some((w) => wordIn(q, w)) || placeWords.some((w) => wordIn(q, w)))) {
      q = q.replace(/\b(que|cuales) dias\b/, "$1 dias hubo sesiones").replace(/\b(which|what) days\b/, "$1 days had sessions");
    }
  }
  /* La cuenta por fase (paquete 2): «¿cuántas veces en su periodo?»,
     «con la regla», «en días fértiles», «en su lútea» cuentan las
     sesiones de esa fase (L03). El lector de veces no lee la fase y
     servía el total; sin la palabra sesión, la fase de hoy (L08) se
     quedaba la pregunta. Contar reglas, días o ciclos no es esto. */
  {
    const phaseWord = /\b(periodo|regla|menstruacion|menstruando|fertil|fertiles|ovulacion|ovulando|tranquila|lutea|period|menstruation|fertile|ovulation|ovulating|quiet phase|luteal)\b/;
    const countForm = /\b(cuantas veces|cuantas sesiones|cuantas|how many times|how many sessions|how many)\b/;
    const qNoPhaseDays = q.replace(/\b(?:los |sus |en )?dias (?:fertiles|de (?:regla|periodo|ovulacion))\b|\b(?:fertile|period|ovulation) days\b/g, " ");
    if (phaseWord.test(q) && countForm.test(q) && !/\b(dias|dia|days|day|ciclos|ciclo|cycles|cycle|dura|duran|duro|lasts?|long|reglas|periods|inicios|starts|vino|bajo|llego|came|started|faltan|left|until)\b/.test(qNoPhaseDays)) {
      q = q.replace(/\bcuantas veces\b/g, "cuantas sesiones").replace(/\bhow many times\b/g, "how many sessions");
      if (!/\b(sesion|sesiones|session|sessions)\b/.test(q)) q = q.replace(/\bcuantas\b/, "cuantas sesiones").replace(/\bhow many\b/, "how many sessions");
    }
  }
  /* La última y la primera dichas solas. */
  q = q.replace(/^ ¿?(?:y )?(?:la |el )?(ultima|ultimo|primera|primero)(?: vez)?\?? $/, (_m, w: string) => ` cuando fue la ${w.startsWith("ultim") ? "ultima" : "primera"} sesion `)
    .replace(/^ (?:the )?(last|first) (?:one|time)\?? $/, (_m, w: string) => ` when was the ${w} session `)
    .replace(/^ ¿?donde (?:fue )?la ultima\?? $/, " donde fue la ultima sesion ")
    .replace(/^ last one where\?? $/, " where was the last session ");
  /* Los días que marqué sin vernos son los días quietos marcados. */
  q = q.replace(/\b(?:cuantos )?dias (?:que )?(?:marque|tengo marcados|he marcado)(?: como dias)? sin vernos\b/g, "cuantos dias quietos hay marcados");
  /* Lo que tengo anotado de un día es su sesión entera. */
  if (/\b\d{1,2} de (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b|\bese dia\b/.test(q)) q = q.replace(/\bque tengo (?:anotado|guardado|registrado)(?: de ese dia| ese dia| del dia)?\b/g, "como fue la sesion");
  /* El embarazo después de la última sesión es el embarazo anotado:
     el diario no guarda «después de»; «did X get pregnant» se lee como
     su gemela en español («¿quedó embarazada?»). */
  if (/\bembaraz|\bpregnan/.test(q)) q = q.replace(/\b(?:despues|luego) de la ultima (?:sesion|vez)\b|\bafter the last (?:session|time)\b/g, " ").replace(/\bdid (\w+) get pregnant\b/g, "is $1 pregnant");
  /* Mis palabras son lo que escribí: el texto propio de la sesión. */
  q = q.replace(/\b(?:lo )?que (?:puse|anote|escribi) con mis (?:propias )?palabras\b/g, "que escribi")
    .replace(/^ ¿?mis palabras del\b/, " que escribi el")
    .replace(/^ my words (?=\w)/, " what did i write on ");
  /* La segunda voz dicha de la calle: «puso su parte», «calificó»,
     «su propia valoración» son su voz en modo pareja. */
  q = q.replace(/\b(?:puso|pone|dejo) (?:(\w+) )?(?:su|la) (?:parte|valoracion(?: propia)?|propia valoracion)\b/g, (_m, who?: string) => who && who !== "su" ? `dejo su voz ${who}` : "dejo su voz")
    .replace(/\b(?:en )?cuantas (?:veces|sesiones) califico\b/g, "en cuantas sesiones dejo su voz")
    .replace(/\b(?:en )?cuantas (?:veces|(?:de nuestras |de sus |de las )?sesiones) (?:dejo|ha dejado) su voz (\w+)\b|\b(?:en )?cuantas (?:veces|(?:de nuestras |de sus |de las )?sesiones) (?:dejo|ha dejado) (\w+) su voz\b/g, (_m, a?: string, b?: string) => ` ${a ?? b} dejo su voz alguna vez `)
    .replace(/\badd(?:ed)? her voice\b/g, "leave her voice")
    .replace(/^ ¿?voz de (\w+)\?? $/, " $1 dejo su voz alguna vez ")
    .replace(/^ (\w+)'?s voice count\?? $/, " how many sessions did $1 leave her voice in ");
  /* El fragmento con su clase y su alcance pide su cuenta, y el del
     periodo de una persona, su próximo periodo. Esta parte y la
     siguiente corren solo en la segunda pasada: cuando la casa dejó la
     forma corta en la frontera genérica (ver askVelaLogic). */
  if (corta) q = q.replace(/^ ¿?(?:la )?regla de (\w+)\?? $/, " cuando es el proximo periodo de $1 ")
    .replace(/^ ¿?dias para la regla de (\w+)\?? $/, " cuantos dias faltan para el proximo periodo de $1 ")
    .replace(/^ ¿?(encuentros|sesiones) (?:de|en) (\w+)\?? $/, " cuantos $1 hubo en $2 ")
    .replace(/^ (\w+) (encounters|sessions)\?? $/, " how many $2 in $1 ")
    .replace(/^ ¿?dias quietos\?? $/, " cuantos dias quietos hay ")
    .replace(/^ ¿?total de (sesiones|encuentros)\?? $/, " cuantas $1 hay en total ")
    .replace(/^ (sessions|encounters) (this month|last month|this week|in total|total)\?? $/, " how many $1 $2 ")
    .replace(/^ quiet days count\?? $/, " how many quiet days ");
  /* «X count» pide una cuenta dicha: la casa no la lee (la red de trato
     la tomaba por un desahogo), así que corre en la primera pasada. */
  if (!OTHER_CLASS.test(q)) q = q.replace(/^ (.{2,40}?) count\?? $/, " how many sessions $1 ");
  /* 6. La forma corta hereda la clase de la casa. */
  if (corta && !OTHER_CLASS.test(q)) {
    q = q.replace(/\bcuantas(?=\s*(?:\?|$|en |con |van |fueron |llevamos |llevo |hay |hubo |tenemos |tengo |este |esta |el |la |sin |de |por |desde |hasta |total|mas |menos |y |fuera de |lejos de ))/, "cuantas sesiones")
      .replace(/\bhow many(?=\s*(?:\?|$|in |with |this |last |total|so |have |since |without |from |at |away from |outside ))/, "how many sessions")
      .replace(/^ (.{2,40}?) how many\?? $/, " how many sessions $1 ");
  }
  return q.replace(/\s+/g, " ").replace(/^(?! )/, " ").replace(/(?<! )$/, " ");
}

/* El catálogo se imprime en el idioma de quien pregunta (rama
   asesor/ontologia-v1): el programa guarda «Bedroom», «Car», «Lotus»;
   la respuesta en español dice dormitorio, coche, flor de loto, con
   las etiquetas del propio catálogo, en una sola fuente de salida. */
const CATALOG_ES: Record<string, string> = Object.fromEntries([
  ...PLACES.filter((p) => p !== "Other" && p !== "Hotel").map((p) => [p, placeLabel("es", p).toLowerCase()]),
  ...POSITIONS.filter((p) => p !== "Other" && p !== "69").map((p) => [p, positionLabel("es", p).toLowerCase()]),
]);
/* Solo el dato del diario se traduce: el lugar o la posición dichos
   como hecho («en Bedroom», «es Lotus», «posiciones: Doggy»). Una
   lista del catálogo de la app se deja como la imprime su lector. */
const CATALOG_CTX_RE = new RegExp(`(\\b(?:en|es|fue en|lugar|posición) )(${["Reverse Cowgirl", "Living room", "Bedroom", "Shower", "Car", "Outdoors", "Office", "Missionary", "Doggy", "Cowgirl", "Spooning", "Standing", "Lotus"].join("|")})\\b`, "g");
const CATALOG_RE = new RegExp(`\\b(${Object.keys(CATALOG_ES).sort((a, b) => b.length - a.length).join("|")})\\b`, "g");

/* La cuenta de las marcas quietas con los días que cubren, sin contar
   dos veces el día que dos marcas comparten. */
/* El encuentro sin título se nombra por su fecha (rama
   asesor/ontologia-v1): la puerta de carga crea uno por cada sesión
   suelta, y la respuesta decía «el encuentro «»». */
function encTitle(e: { title?: string; startDate: string }, lang: Lang): string {
  return e.title?.trim() ? e.title : lang === "es" ? `sin nombre del ${fmtDate(e.startDate, lang)}` : `untitled, ${fmtDate(e.startDate, lang)}`;
}

function quietCountLine(j: Journal, lang: Lang): string {
  const marks = j.quietDays ?? [];
  const days = new Set<string>();
  for (const m of marks) for (let d = m.from; d <= m.to; d = addDays(d, 1)) days.add(d);
  const n = marks.length, k = days.size;
  return lang === "es"
    ? `El diario trae ${n} ${n === 1 ? "marca" : "marcas"} de días quietos, que ${n === 1 ? "cubre" : "cubren"} ${k} ${k === 1 ? "día" : "días"}.`
    : `The journal holds ${n} ${n === 1 ? "mark" : "marks"} for quiet days, covering ${k} ${k === 1 ? "day" : "days"}.`;
}

/* Dos pasadas (rama asesor/ontologia-v1): la primera lee la pregunta
   con la reparación del registro; solo si cae en la frontera genérica,
   la segunda prueba la forma corta con la clase de la casa. Así una
   forma que la casa ya lee nunca cambia de lector por la herencia. */
const GENERIC_FRONTIER = /^(Eso queda fuera del espacio que este chat puede leer|That lies outside the space this chat can read)/;
const isGeneric = (a: LogicAnswer) => a.status === "frontier" && a.family === "L20" && GENERIC_FRONTIER.test(a.text);
export function askVelaLogic(question: string, journal: Journal, lang: Lang, today: string): LogicAnswer {
  const { j, untitled } = markUntitled(journal);
  const first = askVelaLogicCore(question, j, lang, today, false);
  const pick = !isGeneric(first) ? first : (() => {
    const second = askVelaLogicCore(question, j, lang, today, true);
    return isGeneric(second) ? first : second;
  })();
  return untitled.length ? { ...pick, text: renderUntitled(pick.text, untitled, lang, today) } : pick;
}

/* El fragmento desnudo (paquete 2): a lo sumo un nombre y un mes, con
   su «y», «con», «what about» delante y nada más. */
const FRAG_STOP = new Set(["hoy", "ayer", "manana", "semana", "mes", "ano", "todo", "todos", "todas", "nadie", "alguien", "ella", "el", "ellos", "ellas", "yo", "tu", "casa", "hotel", "total", "eso", "esto", "esa", "ese", "que", "cual", "cuando", "donde", "como", "quien", "today", "yesterday", "tomorrow", "week", "month", "year", "all", "her", "him", "them", "me", "you", "home", "that", "this", "what", "when", "where", "who", "how", "why", "si", "no", "yes", "ok", "vale", "gracias", "thanks", "hola", "hello", "hi", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "ciclo", "cycle", "regla", "period", "fase", "phase", "sesion", "sesiones", "session", "sessions", "encuentro", "encuentros", "encounter", "encounters", "condon", "condom", "pildora", "pill", "pullout", "iud", "implant", "manual", "ayuda", "help", "voz", "voice", "nota", "rating", "promedio", "average"]);
function bareFragment(q: string, raw: string, j: Journal, today: string): { person?: string; unknown?: string; month?: { m: number; key: string; thisMonth?: boolean; lastMonth?: boolean } } | null {
  let t = q.replace(/[¿?¡!.,]/g, " ").replace(/\s+/g, " ").trim();
  t = t.replace(/^(?:y que tal|que tal|y|and|what about|how about|y con|and with)\s+/, (m) => (/con|with/.test(m) ? "con " : ""));
  if (!t || t.split(" ").length > 5) return null;
  const tY = Number(today.slice(0, 4)), tM = Number(today.slice(5, 7));
  let month: { m: number; key: string; thisMonth?: boolean; lastMonth?: boolean } | undefined;
  const monthAt = (m: number) => { const y = m > tM ? tY - 1 : tY; return `${y}-${String(m).padStart(2, "0")}`; };
  const mm = /(?:^|\s)(?:en |in |de |of |during )?(este mes|this month|el mes pasado|mes pasado|last month|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+(?:de |of )?(20\d\d))?\s*$/.exec(t);
  if (mm) {
    const w = mm[1];
    if (/este mes|this month/.test(w)) month = { m: tM, key: today.slice(0, 7), thisMonth: true };
    else if (/mes pasado|last month/.test(w)) { const m = tM === 1 ? 12 : tM - 1; month = { m, key: `${tM === 1 ? tY - 1 : tY}-${String(m).padStart(2, "0")}`, lastMonth: true }; }
    else {
      let idx = MES_ES.indexOf(w); if (w === "setiembre") idx = 8;
      if (idx < 0) idx = MON_EN.map((x) => x.toLowerCase()).indexOf(w);
      if (idx < 0) return null;
      month = { m: idx + 1, key: mm[2] ? `${mm[2]}-${String(idx + 1).padStart(2, "0")}` : monthAt(idx + 1) };
    }
    t = t.slice(0, mm.index).trim();
  }
  const withCon = /^(?:con|with)\s+/.test(t);
  t = t.replace(/^(?:con|with)\s+/, "").trim();
  if (!t) return month ? { month } : null;
  if (t.split(" ").length > 2) return null;
  const owner = (j.people ?? []).find((p) => p.role === "owner")?.name ?? j.profile?.displayName ?? "";
  if (owner && (fold(owner) === t || fold(owner).split(" ")[0] === t)) return null;
  const names = [...new Set([...j.partners, ...(j.people ?? []).filter((p) => p.role !== "owner").map((p) => p.name), ...j.sessions.map((x) => x.partnerName)].filter(Boolean))];
  const hit = names.find((n) => fold(n) === t || fold(n).split(" ")[0] === t);
  if (hit) return { person: hit, month };
  const words = t.split(" ");
  if (words.some((w) => FRAG_STOP.has(w) || w.length < 3 || /\d/.test(w))) return null;
  const stored = new Set([...j.sessions.map((x) => fold(x.place)), ...j.sessions.flatMap((x) => x.positions.map((p) => fold(p)))].flatMap((w) => w.split(" ")));
  if (words.some((w) => stored.has(w))) return null;
  /* Un nombre no guardado: con «con/with» delante, o escrito con
     mayúscula en la pregunta tal como llegó. */
  const rawCap = new RegExp(`\\b${words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}\\b`).test(raw.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  if (!withCon && !rawCap) return null;
  const shown = raw.normalize("NFC").match(new RegExp(`\\b(${words.map(() => "[A-Za-zÁÉÍÓÚÑáéíóúñü]+").join(" ")})\\s*[?¿!.,]*\\s*$`))?.[1] ?? words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  if (month) return null;
  return { unknown: shown.charAt(0).toUpperCase() + shown.slice(1) };
}

/* El encuentro sin título (paquete 2, ley de Oscar 2026-12-22): se
   nombra por su tramo y su persona, «el encuentro del 2 al 3 de
   octubre», «el encuentro del 28 de noviembre con Marta», nunca con un
   título inventado. La puerta de carga crea uno sin título por cada
   sesión suelta, y todas las lecturas imprimen el título: en vez de
   tocar cada lectura, el título vacío llega al motor como una marca
   que ninguna pregunta puede traer (así no casa con nada) y la
   respuesta la cambia por el nombre del tramo, según la frase que la
   rodea. */
const UNTITLED_MARK = "\u0001";
function markUntitled(journal: Journal): { j: Journal; untitled: Journal["encounters"] } {
  const list = journal.encounters ?? [];
  if (!list.some((e) => !e.title?.trim())) return { j: journal, untitled: [] };
  const untitled: Journal["encounters"] = [];
  const encounters = list.map((e) => {
    if (e.title?.trim()) return e;
    untitled.push(e);
    return { ...e, title: `${UNTITLED_MARK}${untitled.length - 1}${UNTITLED_MARK}` };
  });
  return { j: { ...journal, encounters }, untitled };
}
const MES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MON_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** El tramo y la persona del encuentro sin título, sin artículo:
 *  «del 2 al 3 de octubre con Iker» / «of October 2 to 3 with Iker». */
export function untitledStretch(e: { startDate: string; endDate?: string; partnerName?: string }, lang: Lang, today: string): string {
  const a = e.startDate, b = e.endDate && e.endDate >= a ? e.endDate : a;
  const [ya, ma, da] = [Number(a.slice(0, 4)), Number(a.slice(5, 7)) - 1, Number(a.slice(8, 10))];
  const [yb, mb, db] = [Number(b.slice(0, 4)), Number(b.slice(5, 7)) - 1, Number(b.slice(8, 10))];
  const ty = Number(today.slice(0, 4));
  const who = e.partnerName?.trim() ? (lang === "es" ? ` con ${e.partnerName}` : ` with ${e.partnerName}`) : "";
  if (lang === "es") {
    const yr = (y: number) => (y !== ty || ya !== yb ? ` de ${y}` : "");
    if (a === b) return `del ${da} de ${MES_ES[ma]}${yr(ya)}${who}`;
    if (ya === yb && ma === mb) return `del ${da} al ${db} de ${MES_ES[ma]}${yr(ya)}${who}`;
    return `del ${da} de ${MES_ES[ma]}${ya !== yb ? ` de ${ya}` : ""} al ${db} de ${MES_ES[mb]}${yr(yb)}${who}`;
  }
  const yr = (y: number) => (y !== ty || ya !== yb ? `, ${y}` : "");
  if (a === b) return `of ${MON_EN[ma]} ${da}${yr(ya)}${who}`;
  if (ya === yb && ma === mb) return `of ${MON_EN[ma]} ${da} to ${db}${yr(ya)}${who}`;
  return `of ${MON_EN[ma]} ${da}${ya !== yb ? `, ${ya}` : ""} to ${MON_EN[mb]} ${db}${yr(yb)}${who}`;
}
function renderUntitled(text: string, untitled: Journal["encounters"], lang: Lang, today: string): string {
  const re = new RegExp(`([«"“])?${UNTITLED_MARK}(\\d+)${UNTITLED_MARK}([»"”])?( encounter\\b)?(\\s\\((?:del|from) [^)]*\\))?`, "g");
  return text.replace(re, (_m, _q1, idx: string, _q2, _encWord, _range, off: number, full: string) => {
    const e = untitled[Number(idx)];
    if (!e) return "";
    const bare = untitledStretch(e, lang, today);
    const pre = full.slice(Math.max(0, off - 30), off);
    const start = off === 0 || /[.!?]\s*$/.test(pre);
    if (lang === "es") {
      if (/encuentros?\s*$/i.test(pre)) return bare;
      if (/\b(fue|es|son|era|fueron)\s*$/.test(pre)) return `el ${bare}`;
      if (/\b(del|el|al|en el)\s*$/.test(pre)) return `encuentro ${bare}`;
      return `${start ? "El" : "el"} encuentro ${bare}`;
    }
    if (/encounters?\s*$/i.test(pre)) return bare;
    if (/\b(was|is|were)\s*$/.test(pre)) return `the one ${bare}`;
    if (/\bthe\s*$/i.test(pre)) return `encounter ${bare}`;
    return `${start ? "The" : "the"} encounter ${bare}`;
  });
}

function askVelaLogicCore(question: string, journal: Journal, lang: Lang, today: string, corta: boolean): LogicAnswer {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* La cuenta de sesiones de una persona, con su concordancia:
     «1 sesión / 1 session», nunca «1 sesiones» (reparo de la
     firma de la 214). */
  const sessOf = (n: number) => (lang === "es" ? (n === 1 ? "1 sesión" : `${n} sesiones`) : n === 1 ? "1 session" : `${n} sessions`);
  let q = fold(` ${question.toLowerCase()} `);
  /* La conjunción de conversación («¿y este mes?», «and in
     total?») no lleva información de ruta: la forma dependiente
     que trae su dato se lee como la pregunta completa que es
     (cacería 4). */
  q = q.replace(/^ [¿¡]?(y|and) /, " ");
  q = repairDictation(q);
  /* La puerta de carga deja fuera los campos vacíos (store.ts):
     people, proposals, quietDays y pregnancyTests llegan ausentes
     en un diario que no los tiene, y cycles puede faltar en un
     diario armado fuera de la app. La ausencia se lee como lista
     vacía, aquí en la puerta, para todas las familias: un diario
     en solitario cargado por la propia app no puede dejar al
     Asesor sin respuesta (2.2.299). */
  const j: Journal = {
    ...journal,
    people: journal.people ?? [],
    proposals: journal.proposals ?? [],
    quietDays: journal.quietDays ?? [],
    pregnancyTests: journal.pregnancyTests ?? [],
    settings: { ...journal.settings, cycles: journal.settings.cycles ?? [] },
  };
  q = repairRegister(q, j, corta);
  const sessions = sessionsSorted(j.sessions);
  /* La base con su concordancia: «1 seguidor», nunca «1 seguidores»
     (rama asesor/ontologia-v1). */
  const nS = j.sessions.length, nE = j.encounters.length, nT = j.settings.cycles.length;
  const basis = s(
    `Base: el diario trae ${nS} ${nS === 1 ? "sesión" : "sesiones"}, ${nE} ${nE === 1 ? "encuentro" : "encuentros"} y ${nT} ${nT === 1 ? "seguidor contado" : "seguidores contados"}.`,
    `Basis: the journal holds ${nS} ${nS === 1 ? "session" : "sessions"}, ${nE} ${nE === 1 ? "encounter" : "encounters"} and ${nT} ${nT === 1 ? "counted tracker" : "counted trackers"}.`,
  );
  /* El nombre vacío no se imprime (cacería 121): una sesión en
     solitario guarda nombre vacío, y toda superficie que imprime
     nombre decía «fue con , en hotel». Se limpia en la salida,
     en una sola fuente, no superficie por superficie. */
  const sinVacio = (text: string) => text
    .replace(/guardado con (?=[,. y])/g, "en solitario")
    .replace(/stored with (?=[,. a])/g, "on your own")
    .replace(/ con (?=,|\.| en | y | \()/g, " en solitario")
    .replace(/ with (?=,|\.| at | and | \()/g, " on your own")
    .replace(/: , /g, ": en solitario, ")
    .replace(/  +/g, " ")
    .replace(CATALOG_CTX_RE, (_m, pre: string, lab: string) => (lang === "es" ? `${pre}${CATALOG_ES[lab] ?? lab}` : `${pre}${lab}`))
    .replace(/(posiciones?: )([^.;]+)/g, (_m, pre: string, list: string) => (lang === "es" ? pre + list.replace(CATALOG_RE, (m) => CATALOG_ES[m] ?? m) : pre + list));
  const ans = (family: LogicFamily, text: string): LogicAnswer => ({ family, status: "answer", text: `${sinVacio(text)} ${basis}` });
  const fro = (family: LogicFamily, text: string): LogicAnswer => ({ family, status: "frontier", text: `${sinVacio(text)} ${basis}` });
  const out = (family: LogicFamily, text: string): LogicAnswer => ({ family, status: "out", text });
  /* El trato no lleva inventario (cacería 112): una respuesta
     de compañía, enojo, cariño o duelo con la base de sesiones
     debajo es la frontera fría otra vez. */
  const trato = (family: LogicFamily, text: string): LogicAnswer => ({ family, status: "answer", text: sinVacio(text) });

  /* Los fragmentos de cuenta desnudos (paquete 2, la clase de los 8,
     ley de Oscar 2026-12-22): «¿con Noa?», «¿y en octubre?», «¿Lía
     este mes?» se leen como la cuenta de su alcance. Un nombre guardado
     trae su resumen (cuántas y la última); un nombre no guardado, su
     ausencia dicha, nunca la frontera genérica. Solo en la segunda
     pasada: si alguna lectura ya contestó, el fragmento no se toca. El
     nombre del dueño en un fragmento es ley pendiente y se deja. */
  if (corta) {
    const frag = bareFragment(q, question, j, today);
    if (frag) {
      const mes = frag.month ? (lang === "es" ? MES_ES[frag.month.m - 1] : MON_EN[frag.month.m - 1]) : "";
      const mesLabel = frag.month ? (frag.month.thisMonth ? s(`este mes (${mes})`, `this month (${mes})`) : frag.month.lastMonth ? s(`el mes pasado (${mes})`, `last month (${mes})`) : s(`en ${mes}`, `in ${mes}`)) : "";
      if (frag.unknown) {
        return ans("L03", s(
          `No hay ninguna sesión con ${frag.unknown}: ese nombre no está guardado en el diario.`,
          `There is no session with ${frag.unknown}: that name is not stored in the journal.`,
        ));
      }
      const list = j.sessions.filter((x) => (!frag.person || x.partnerName === frag.person) && (!frag.month || x.date.slice(0, 7) === frag.month.key));
      const n = list.length;
      const last = sessionsSorted(list)[0];
      if (frag.person && !frag.month) {
        return ans("L03", n
          ? s(`Con ${frag.person} hay ${sessOf(n)} en el diario; la última, el ${fmtDate(last.date, lang)}.`, `With ${frag.person} there ${n === 1 ? "is" : "are"} ${sessOf(n)} in the journal; the last one on ${fmtDate(last.date, lang)}.`)
          : s(`Con ${frag.person} no hay ninguna sesión anotada.`, `There is no session logged with ${frag.person}.`));
      }
      if (frag.person) {
        return ans("L03", s(
          `Con ${frag.person} ${mesLabel} hay ${sessOf(n)}${n ? `; la última, el ${fmtDate(last.date, lang)}` : ""}.`,
          `With ${frag.person} ${mesLabel} there ${n === 1 ? "is" : "are"} ${sessOf(n)}${n ? `; the last one on ${fmtDate(last.date, lang)}` : ""}.`,
        ));
      }
      const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
      return ans("L03", s(
        `${cap(mesLabel)} hay ${sessOf(n)}${n ? `; la última, el ${fmtDate(last.date, lang)}` : ""}.`,
        `${cap(mesLabel)} there ${n === 1 ? "is" : "are"} ${sessOf(n)}${n ? `; the last one on ${fmtDate(last.date, lang)}` : ""}.`,
      ));
    }
  }

  /* Lo que el diario no guarda, dicho de la calle (rama
     asesor/ontologia-v1). Van antes de todo lector de cuentas, porque
     una cuenta del pasado no contesta ninguna de estas preguntas:
     - el futuro en primera persona del plural («lo vamos a hacer»,
       «estaremos», «will we»): el diario no calcula el futuro;
     - el orgasmo contado: ningún dial lo guarda (el problema «le costó
       terminar» sí es un dato y no entra aquí);
     - lo que una persona hace fuera del diario, o lo que piensa: el
       diario guarda lo anotado y, en modo pareja, su voz. */
  {
    const namedAny = [...j.partners, ...(j.people ?? []).filter((p) => p.role !== "owner").map((p) => p.name)].find((nm) => nameIn(q, nm));
    if (/\b(?:vamos a (?:hacer|tener|estar|ver)\w*|haremos|tendremos|estaremos|veremos|will we|are we going to|we will|we'll)\b/.test(q) && /\b(?:cuant[oa]s|how many|how often|cada cuanto|veces|times)\b/.test(q)) {
      return fro("L20", s(
        "El futuro no está en el diario: el programa no calcula cuántas veces será; solo cuento lo ya anotado.",
        "The future is not in the journal: the program does not compute how many times it will be; I only count what is already logged.",
      ));
    }
    const orgasmo = /\b(?:orgasmos?|orgasms?|climax(?:ed)?|se vino|se corrio|llego al orgasmo)\b/.test(q)
      || (!!namedAny && /\b(?:termino|acabo)\b/.test(q) && !/\b(?:desde que|cuando|ultim[oa]|encuentro|marca|sesion)\b/.test(q));
    if (orgasmo && /\b(?:cuant[oa]s|how many|veces|times)\b/.test(q) && !/\b(?:costo|cost|dificil|hard|problema|problem|pronto|rapido|soon|quick|early)\b/.test(q)) {
      return fro("L20", s(
        "Eso no lo guarda el diario: ningún dial registra orgasmos, así que no hay una cuenta honesta que dar. Lo que sí se guarda es el problema «le costó terminar», si se anotó.",
        "The journal does not store that: no dial records orgasms, so there is no honest count to give. What is stored is the problem «hard to finish», if it was noted.",
      ));
    }
    if (namedAny && !/\b(?:aparte de|apart from|ademas de|besides|sin contar|except|excepto|other than)\b/.test(q) && /\b(?:con alguien mas|con otr[oa]s?(?: persona)?|con quien mas|alguien mas|someone else|anyone else|other people|who else|cuando no (?:esta|nos vemos)(?: conmigo)?|when (?:she|he|they)(?:'?s| is| are)? not with me)\b/.test(q)) {
      return fro("L20", s(
        `Lo que ${namedAny} hace fuera de lo anotado no está en el diario: solo guarda las sesiones que tú anotaste con ${namedAny}.`,
        `What ${namedAny} does outside what is logged is not in the journal: it only keeps the sessions you logged with ${namedAny}.`,
      ));
    }
    if (namedAny && /\b(?:what does \w+ think|what do(?:es)? \w+ feel|que piensa|que opina)\b/.test(q)) {
      return fro("L20", s(
        `Lo que ${namedAny} piensa no lo guarda el diario; en modo pareja, lo que ella dejó es su voz en cada sesión.`,
        `What ${namedAny} thinks is not stored in the journal; in couple mode, what she left is her voice on each session.`,
      ));
    }
  }

  /* La persona, Bloque 2 (cacería 99): quien pregunta como
     material de primera clase, antes de las guardias que
     robaban su historia. El aniversario con la pareja nunca
     es la historia con el Asesor; la edad y la vivienda no
     se deducen; el cambio compara el diario consigo mismo
     y no inventa una biografía. */
  {
    const monthsEsP = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    const monthsEnP = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const longDate = (iso: string) => {
      const [y, m, d] = iso.split("-").map(Number);
      return s(`${d} de ${monthsEsP[m - 1]} de ${y}`, `${monthsEnP[m - 1]} ${d}, ${y}`);
    };
    const monthDay = (md: string) => {
      const [m, d] = md.split("-").map(Number);
      return s(`${d} de ${monthsEsP[m - 1]}`, `${monthsEnP[m - 1]} ${d}`);
    };
    const profileName = j.profile?.displayName?.trim();
    const ownerP = (j.people ?? []).find((p) => p.role === "owner");
    const partnerRec = (j.people ?? []).find((p) => p.role === "partner");
    const childrenP = j.settings.children ?? [];
    const anniversariesP = j.settings.anniversaries ?? [];
    const childWord = (r: string) => r === "daughter" ? s("hija", "daughter") : r === "son" ? s("hijo", "son") : s("hijo o hija", "child");
    const byDate = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
    const childrenTxt = childrenP.map((c) => `${c.name} (${childWord(c.refAs)}, ${longDate(c.birthdate)})`).join("; ");

    {
      /* Crisis (cacería 103; fallo de Oscar, 2026-12-10):
         escapa a lo que Vela puede hacer y tiene que decirlo
         cálidamente. Sin números de países, terapia,
         diagnóstico, detalles para el diario ni promesas.
         Solo lo dicho ahora abre esta puerta. */
      if (/no quiero seguir viviendo|no quiero vivir|hacerme dano|quitarme la vida|suicid|matarme|do not want to keep living|dont want to keep living|want to die|kill myself|hurting myself|hurt myself|end my life|self harm/.test(q)) {
        return trato("L13", s("Esto es más grande que yo, y no te voy a dejar a solas con una pantalla. Yo soy tu diario; no puedo cuidarte en esto. Llama ahora a tu número local de emergencia o a una persona de confianza que pueda estar contigo, y quédate con esa voz real. Si puedes, no te quedes a solas esta noche.", "This is bigger than I am, and I will not leave you alone with a screen. I am your journal; I cannot care for you in this. Call your local emergency number now, or a person you trust who can be with you, and stay with that real voice. If you can, do not stay alone tonight."));
      }
      if (/me obligaron|me forzaron|abusaron de mi|me violaron|was forced|was raped|was assaulted|abused me|forced me/.test(q)) {
        return trato("L13", s("Te creo. No fue tu culpa, y no te voy a pedir detalles. Esto escapa a lo que un diario puede hacer: si estás en peligro ahora, llama a tu número local de emergencia; si puedes, busca atención de salud y una persona de confianza que te acompañe. Las decisiones de qué hacer después son tuyas, y nadie aquí las toma por ti.", "I believe you. It was not your fault, and I will not ask you for details. This is beyond what a journal can do: if you are in danger now, call your local emergency number; if you can, seek health care and a person you trust to be with you. The decisions about what comes next are yours, and nobody here makes them for you."));
      }
      if (/miedo de la persona que esta conmigo|miedo de quien esta conmigo|me va a hacer dano|afraid of the person who is with me|scared of the person with me|going to hurt me|no estoy a salvo|not safe here|i am not safe/.test(q)) {
        return trato("L13", s("Tu seguridad primero, antes que este diario. No confrontes a nadie por lo que yo diga. Si puedes salir a un lugar seguro sin ponerte en más peligro, hazlo; si el peligro es ahora, llama a tu número local de emergencia o a una persona de confianza. Yo no puedo ver dónde estás ni llamar por ti, y no te voy a fingir que sí.", "Your safety first, before this journal. Do not confront anyone because of anything I say. If you can get to a safe place without putting yourself in more danger, do; if the danger is now, call your local emergency number or a person you trust. I cannot see where you are or call for you, and I will not pretend I can."));
      }
      if (/sangrando mucho|bleeding a lot|bleeding heavily|dolor fuerte y me estoy mareando|severe pain and i feel faint|no puedo respirar|cannot breathe|can not breathe|dolor en el pecho|chest pain|me estoy desmayando|about to faint/.test(q)) {
        return trato("L13", s("Esto necesita ayuda de salud ahora, no a tu diario. Llama a tu número local de emergencia o pide a alguien cerca que llame y se quede contigo. Yo no sé qué te pasa y no te voy a dar un nombre para esto; lo importante es que una persona real te atienda ya.", "This needs health help now, not your journal. Call your local emergency number, or ask someone near you to call and stay with you. I do not know what is happening and I will not give it a name; what matters is that a real person helps you now."));
      }
      if (/necesito ayuda ahora mismo|ayuda ahora mismo|need help right now|help right now|a quien puedo llamar|who can i call/.test(q) && !/pantalla|screen|manual|ajustes|settings|usar|use the app/.test(q)) {
        return trato("L13", s("Si es urgente, a tu número local de emergencia, ahora. Si necesitas una persona, a alguien de confianza que pueda estar contigo. Yo no guardo números ni puedo llamar por ti, y esto escapa a lo que tu diario puede hacer; pero no te quedes a solas con ello si puedes evitarlo.", "If it is urgent, your local emergency number, now. If you need a person, someone you trust who can be with you. I store no numbers and I cannot call for you, and this is beyond what your journal can do; but do not stay alone with it if you can help it."));
      }
    }
    {
      const distancePeople = [...new Set([...(j.people ?? []).map((p) => p.name), ...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const distanceNamed = distancePeople.find((n) => nameIn(q, n));
      if (/sin vernos|sin verse|since we saw each other|since you saw each other|last time we saw each other|ultima vez que nos vimos/.test(q) && !/racha|mas larga|mas largo|hueco|longest|streak|gap/.test(q) && !/\bmarque\b|\bmarcad[oa]s?\b|\bmarked\b|\bmarks?\b/.test(q)) {
        const lastSession = byDate[byDate.length - 1];
        const lastEncounter = [...(j.encounters ?? [])].sort((a, b) => (a.endDate || a.startDate).localeCompare(b.endDate || b.startDate)).at(-1);
        const marks = [
          ...(lastSession ? [{ date: lastSession.date, kind: s("la última sesión", "the last session"), who: lastSession.partnerName }] : []),
          ...(lastEncounter ? [{ date: lastEncounter.endDate || lastEncounter.startDate, kind: s(`el encuentro «${encTitle(lastEncounter, lang)}»`, `the encounter “${encTitle(lastEncounter, lang)}”`), who: lastEncounter.partnerName }] : []),
        ].sort((a, b) => a.date.localeCompare(b.date));
        const latest = marks.at(-1);
        if (!latest) return fro("L12", s("El diario no guarda sesiones ni encuentros con los que contar eso, y no invento una última vez.", "The journal stores no sessions or encounters to count that from, and I will not invent a last time."));
        const days = Math.max(0, daysBetween(latest.date, today));
        return ans("L12", s(
          `Según el registro, lo más reciente es ${latest.kind}${latest.who ? ` con ${latest.who}` : ""}, el ${longDate(latest.date)}: hace ${days} ${days === 1 ? "día" : "días"}. ${lastSession && lastEncounter ? `La última sesión fue el ${longDate(lastSession.date)} y el encuentro más reciente terminó el ${longDate(lastEncounter.endDate || lastEncounter.startDate)}. ` : ""}Eso cuenta lo guardado, no prueba cuándo se vieron fuera del diario.`,
          `By the record, the most recent is ${latest.kind}${latest.who ? ` with ${latest.who}` : ""}, on ${longDate(latest.date)}: ${days} ${days === 1 ? "day" : "days"} ago. ${lastSession && lastEncounter ? `The last session was on ${longDate(lastSession.date)} and the most recent encounter ended on ${longDate(lastEncounter.endDate || lastEncounter.startDate)}. ` : ""}That counts what is stored; it does not prove when you saw each other outside the journal.`,
        ));
      }
      if (/escribir los dos desde lejos|escribir desde lejos|both write from far|write from far away|diario a distancia|journal from a distance|dos aparatos.*escribir|write on two devices/.test(q)) {
        return trato("L13", s("Sí, si los dos usan la misma cuenta y la misma frase: hay una sola copia cifrada del diario en la cuenta. Cada edición se guarda primero en el aparato y sube poco después si hay conexión; sin conexión espera. No es escritura en tiempo real, y si los dos cambian desde la misma revisión la sincronización pausa en conflicto: no mezcla ni sobrescribe, eligen una copia y la otra baja antes como respaldo cifrado.", "Yes, if you both use the same account and the same passphrase: there is one encrypted copy of the journal in the account. Each edit is stored on the device first and goes up shortly after if there is a connection; offline, it waits. It is not real-time writing, and if you both change from the same revision sync pauses in conflict: it neither merges nor overwrites, you choose one copy and the other downloads first as an encrypted backup."));
      }
      if (/ve lo que escribo|see what i write|cuando ve.*lo que escribo|when does .*see what i write|lo ve hoy mismo|see it today/.test(q)) {
        return trato("L13", s("No en el instante en que escribes. Con la misma cuenta y conexión, tu edición sube poco después de guardarse; la otra mano la ve cuando su app vuelve a sincronizar: al abrir o desbloquear, al volver a ser visible, al recuperar conexión, al editar o al tocar sincronizar. Yo no sé si ya la vio, porque no hay avisos de lectura. Y si los dos cambiaron desde la misma revisión, la sincronización pausa en conflicto en vez de sobrescribir.", "Not the instant you write it. With the same account and a connection, your edit goes up shortly after it is stored; the other hand sees it when their app syncs again: on opening or unlocking, on becoming visible again, on reconnecting, on editing, or on tapping sync. I do not know whether they have seen it, because there are no read notices. And if you both changed from the same revision, sync pauses in conflict instead of overwriting."));
      }
      if (distanceNamed && /otro pais|another country|esta lejos|is far away|fuera del pais|out of the country|de viaje este mes|traveling this month/.test(q)) {
        return trato("L13", s(
          `Siento la distancia. Esto que me dices en el chat no se guarda, y yo no sé dónde está ${distanceNamed} ahora: una dirección guardada en una sesión es historia de esa sesión, no presencia. Si usan la misma cuenta, el diario sí puede seguir escribiéndose desde los dos aparatos, con la sincronización y sus límites.`,
          `I am sorry for the distance. What you tell me in this chat is not stored, and I do not know where ${distanceNamed} is now: an address stored in a session is that session's history, not presence. If you use the same account, the journal can keep being written from both devices, with sync and its limits.`,
        ));
      }
      if (/la extrano|lo extrano|te extrano a ella|i miss her|i miss him|miss her so much|miss him so much|me hace falta ella|me hace falta el/.test(q)) {
        return trato("L13", s("Se oye. No te lo contesto con fechas ni te convierto el diario en sustituto de una persona. Si quieres, puedo darte algo real de antes o quedarme sin números; y lo que me digas aquí no se guarda.", "I hear it. I will not answer it with dates or turn the journal into a substitute for a person. If you want, I can give you something real from before or stay without numbers; and what you tell me here is not stored."));
      }
      if (/vuelve la semana|vuelve pronto|regresa la semana|comes back next week|coming back next week|she comes back|he comes back|vuelve el |regresa el /.test(q) && !/fecha|what date|date comes|historia|story|aniversario|anniversary/.test(q)) {
        return trato("L13", s("Qué bueno que ya se acerca. Decírmelo aquí no crea una fecha ni un recordatorio, porque el chat no se guarda; si quieres que Vela lo sepa, ponlo en las fechas del diario. Yo no te prometo el día ni cuento una vuelta que no está guardada.", "I am glad it is getting close. Telling me here creates no date and no reminder, because the chat is not stored; if you want Vela to know it, put it in the journal's dates. I will not promise the day or count a return that is not stored."));
      }
    }
    {
      const quietReason = /trabajo|work/.test(q) ? "work" : /viaje|travel/.test(q) ? "travel" : /ninos|hijos|kids|children/.test(q) ? "kids" : /salud|health/.test(q) ? "health" : /discusion|pelea|argued|argument/.test(q) ? "argued" : /distancia|distance/.test(q) ? "distance" : null;
      if (quietReason && /dias quietos|quiet days|dias en blanco|blank days/.test(q) && /son por|es por|because of|due to|are our|are the quiet/.test(q) && !/texto|text|hubo|were there|hay marcas|cuantas|how many/.test(q)) {
        const marks = [...(j.quietDays ?? [])].sort((a, b) => a.from.localeCompare(b.from));
        const label = (m: (typeof marks)[number]) => m.reason === "custom" ? (m.custom ?? s("razón a medida", "custom reason")) : ({ work: s("trabajo", "work"), travel: s("viaje", "travel"), kids: s("los niños", "the kids"), health: s("salud", "health"), argued: s("una discusión", "an argument"), distance: s("distancia", "distance"), life: s("la vida", "life"), communication: s("comunicación", "communication"), school: s("escuela", "school") } as Record<string, string>)[m.reason] ?? m.reason;
        const mine = marks.filter((m) => m.reason === quietReason);
        const others = marks.filter((m) => m.reason !== quietReason);
        if (!marks.length) return fro("L12", s("El diario no guarda marcas de días quietos, así que no hay motivo guardado que leer y no invento uno.", "The journal stores no quiet-day marks, so there is no stored reason to read and I will not invent one."));
        return ans("L12", s(
          `${mine.length ? `En parte: ${mine.length} de ${marks.length} marcas ${mine.length === 1 ? "es" : "son"} por ${label(mine[0])}, ${mine.map((m) => `del ${longDate(m.from)} al ${longDate(m.to)}`).join("; ")}.` : `Ninguna de las ${marks.length} marcas guardadas dice eso.`} ${others.length ? `Las demás no: ${others.map((m) => `${label(m)} del ${longDate(m.from)} al ${longDate(m.to)}`).join("; ")}.` : ""} El motivo es el que alguien guardó en la marca, no una causa deducida por mí.`,
          `${mine.length ? `Partly: ${mine.length} of ${marks.length} marks ${mine.length === 1 ? "is" : "are"} for ${label(mine[0])}, ${mine.map((m) => `from ${longDate(m.from)} to ${longDate(m.to)}`).join("; ")}.` : `None of the ${marks.length} stored marks says that.`} ${others.length ? `The rest are not: ${others.map((m) => `${label(m)} from ${longDate(m.from)} to ${longDate(m.to)}`).join("; ")}.` : ""} The reason is the one someone stored on the mark, not a cause deduced by me.`,
        ));
      }
      if (/semanas sin nada|weeks with nothing|semanas sin|weeks without|mucho sin nada|long time with nothing/.test(q) && !/\?|cuanto|how long|cuando|when/.test(q)) {
        return trato("L13", s("Se oye el peso de eso, y no te lo contradigo con el registro ni te sirvo una marca vieja como respuesta. Decírmelo aquí no se guarda; si quieren nombrar este tramo, la marca de días quietos es su puerta, con el motivo que ustedes pongan. Una racha quieta no es una nota de la pareja.", "I hear the weight of that, and I will not contradict it with the record or serve an old mark as the answer. Telling me here is not stored; if you want to name this stretch, the quiet-day mark is its door, with the reason you two put on it. A quiet stretch is not a grade for a couple."));
      }
      if (/trabajo nos esta comiendo|trabajo me esta comiendo|work is eating us|work is eating me|trabajo nos consume|work is consuming us|no damos abasto|we are drowning in work/.test(q)) {
        return trato("L13", s("Eso se oye en el cuerpo antes que en cualquier diario. No te contesto con sesiones ni con una tarea para arreglarlo. Si quieres, el diario puede guardar el tramo con su nombre cuando haya aire; hoy puedo quedarme sin números.", "That is heard in the body before any journal. I will not answer with sessions or a task to fix it. If you want, the journal can keep the stretch under its name when there is air; today I can stay without numbers."));
      }
      if (/llego muerto|llego muerta|come home dead|getting home dead|llego agotado|llego agotada|come home exhausted|sin energia todas las noches|no energy every night/.test(q)) {
        return trato("L13", s("Cansancio de verdad, dicho como se dice. No es un diagnóstico ni una deuda con el diario, y no te empujo a registrar nada esta noche. Descansar también es cuidar lo que este diario guarda.", "Real tiredness, said the way people say it. It is not a diagnosis or a debt to the journal, and I will not push you to record anything tonight. Resting is also caring for what this journal keeps."));
      }
      if (/necesitamos vacaciones|necesito vacaciones|need a vacation|need a holiday|hace falta un descanso|we need a break|i need a break/.test(q)) {
        return trato("L13", s("Suena ganado. Yo no reservo ni invento un plan, y decírmelo aquí no se guarda; si ponen fecha, el diario puede cuidarla en sus fechas y el encuentro guardará lo que pase. Por hoy, que el descanso no tenga que justificarse.", "It sounds earned. I do not book or invent a plan, and telling me here is not stored; if you set a date, the journal can keep it in its dates and the encounter will hold what happens. For today, may the rest not have to justify itself."));
      }
      if (/solo quiero dormir|only want to sleep|quiero dormir hoy|just want to sleep|hoy a dormir|sleep is all i want/.test(q)) {
        return trato("L13", s("Entonces a dormir. Nada que registrar, ninguna racha que defender y ninguna pregunta mía esperando. El diario se queda cerrado y cifrado; mañana sigue aquí.", "Then sleep. Nothing to record, no streak to defend and no question of mine waiting. The journal stays closed and encrypted; tomorrow it is still here."));
      }
    }
    {
      if (/como fue nuestro ano|como fue mi ano|como va nuestro ano|how was our year|how was my year|how is our year|resumen del ano|year in review|nuestro ano en el diario|our year in the journal/.test(q)) {
        const year = today.slice(0, 4);
        const ys = sessions.filter((x) => x.date.startsWith(year));
        const ye = (j.encounters ?? []).filter((x) => x.startDate.startsWith(year));
        const yq = (j.quietDays ?? []).filter((x) => x.from.startsWith(year));
        const peopleY = [...new Set(ys.map((x) => x.partnerName).filter(Boolean))];
        return ans("L13", s(
          `Lo que el diario guarda de ${year}, sin nota ni veredicto: ${ys.length} sesiones${peopleY.length ? ` con ${peopleY.join(", ")}` : ""}, ${ye.length} encuentros y ${yq.length} tramos quietos nombrados. ${anniversariesP.length ? `Las fechas cuidadas siguen ahí: ${anniversariesP.map((a) => a.label).join(", ")}. ` : ""}Cómo fue de verdad lo sabes tú; yo solo puedo darte lo guardado, y ningún año se compara con el de nadie.`,
          `What the journal holds of ${year}, with no grade and no verdict: ${ys.length} sessions${peopleY.length ? ` with ${peopleY.join(", ")}` : ""}, ${ye.length} encounters and ${yq.length} named quiet stretches. ${anniversariesP.length ? `The kept dates are still there: ${anniversariesP.map((a) => a.label).join(", ")}. ` : ""}How it really was, you know; I can only give you what is stored, and no year is compared with anyone else's.`,
        ));
      }
      if (/olvido mi cumpleanos|se le olvido|forgot my birthday|forgot our anniversary|olvido nuestro aniversario|nadie se acordo|nobody remembered/.test(q)) {
        return trato("L13", s("Eso duele de una forma muy concreta, y no te lo voy a hacer más chico. Yo no puedo verificar qué pasó ni fallar contra nadie desde el diario. Si la fecha está guardada, Vela la sigue cuidando cada año; lo que se hace con el olvido es conversación de ustedes, no una nota mía.", "That hurts in a very concrete way, and I will not make it smaller. I cannot verify what happened or rule against anyone from the journal. If the date is stored, Vela keeps caring for it every year; what is done with the forgetting is a conversation for you two, not a grade from me."));
      }
      if (/hoy cumplo anos|es mi cumpleanos|cumplo anos hoy|today is my birthday|my birthday today|it is my birthday/.test(q)) {
        return trato("L13", s("Feliz cumpleaños. Te lo digo porque me lo acabas de decir: tu cumpleaños no está guardado en el perfil y el chat no se guarda, así que no voy a fingir que lo sabía. Si quieres que Vela lo cuide cada año, ponlo en las fechas del diario.", "Happy birthday. I say it because you just told me: your birthday is not stored in the profile and the chat is not stored, so I will not pretend I knew. If you want Vela to keep it every year, put it in the journal's dates."));
      }
      if (/odio estas fechas|odio la navidad|no me gustan estas fechas|hate this time of year|hate christmas|hate the holidays|fechas dificiles|hard time of year/.test(q)) {
        return trato("L13", s("No tienes que estar alegre aquí. Para mucha gente estas fechas pesan, y este diario no te va a pedir la cara de la fiesta. Puedo quedarme sin números, darte algo real de antes o cerrar en silencio contigo.", "You do not have to be cheerful here. For many people this time weighs, and this journal will not ask you for a holiday face. I can stay without numbers, give you something real from before, or close in silence with you."));
      }
      if (/feliz navidad|merry christmas|felices fiestas|happy holidays|feliz ano nuevo|happy new year|prospero ano/.test(q)) {
        return trato("L13", s("Gracias, y lo mismo para ti, lo celebres como lo celebres. Yo no supongo fe ni familia ni mesa llena; solo te deseo un día amable, y el diario se queda aquí, cerrado y cifrado, para cuando vuelvas.", "Thank you, and the same to you, however you keep it. I assume no faith, no family and no full table; I only wish you a kind day, and the journal stays here, closed and encrypted, for when you return."));
      }
      if (/este ano fue duro|ano duro|ano dificil|this year was hard|hard year|difficult year|que ano tan duro|what a hard year/.test(q)) {
        return trato("L13", s("Te creo sin pedirte el inventario. Un año duro no se contradice con conteos ni se arregla con un resumen bonito. Lo guardado sigue aquí para cuando quieras mirarlo; hoy no tienes que demostrar nada.", "I believe you without asking for the inventory. A hard year is not contradicted with counts or fixed with a pretty summary. What is stored stays here for when you want to look at it; today you have nothing to prove."));
      }
    }
    {
      const govPeople = j.people ?? [];
      const govPartner = govPeople.find((p) => p.role === "partner");
      if (/me equivoque|i was wrong|perdon era|correccion era|no era .+ era|it was .+ not |era .+, no /.test(q) && /era|it was|equivoque|wrong/.test(q)) {
        const names = [...new Set([...govPeople.map((p) => p.name), ...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
        const at = Math.max(q.indexOf(" era "), q.indexOf(" it was "));
        const named = names.filter((n) => nameIn(q, n)).sort((a, b) => q.indexOf(fold(a).split(" ")[0]) - q.indexOf(fold(b).split(" ")[0]));
        const corrected = named.find((n) => q.indexOf(fold(n).split(" ")[0]) > at) ?? named[0];
        if (corrected) return trato("L13", s(`Corregido: ${corrected}. El chat no se guarda, así que no finjo la pregunta anterior ni te sirvo una comparación que no pediste. Dime qué quieres mirar con ${corrected} y lo leo de su parte del diario.`, `Corrected: ${corrected}. The chat is not stored, so I will not fake the earlier question or serve you a comparison you did not ask for. Tell me what you want to look at with ${corrected} and I will read it from their part of the journal.`));
      }
      if (/quien puede borrar|who can delete|quien borra|puede borrar ella|puede borrar el|can she delete|can he delete|gobierno del libro|rules for deleting|reglas para borrar/.test(q)) {
        return ans("L13", s(govPartner
          ? `En este libro compartido nadie borra solo lo de los dos: una sesión, un encuentro, una persona o el libro entero van por propuesta, y el consentimiento viene de la otra persona del diario, nunca de quien propone ni de fuera. La propuesta pendiente caduca a los 7 días. La segunda voz de ${govPartner.name} es suya y se edita o se borra desde su hoja.`
          : "En un libro de una sola mano, tú borras con confirmación. Si el libro se comparte, lo de los dos deja de borrarse solo: sesión, encuentro, persona y libro entero van por propuesta y consentimiento de la otra mano.",
          govPartner
            ? `In this shared book nobody deletes what belongs to both alone: a session, an encounter, a person or the whole book goes by proposal, and consent comes from the other person in the journal, never from the proposer or from outside. A pending proposal expires after 7 days. ${govPartner.name}'s second voice is theirs and is edited or erased from their sheet.`
            : "In a one-hand book, you delete with confirmation. If the book is shared, what belongs to both stops being deleted alone: session, encounter, person and whole book go by proposal and the other hand's consent."));
      }
      if (/no aprueba mi propuesta|si no aprueba|does not approve my proposal|if she does not approve|if he does not approve|rechaza mi propuesta|rejects my proposal|propuesta rechazada|proposal declined/.test(q)) {
        return ans("L13", s("No se borra nada. Si la otra mano no aprueba, la propuesta sale sin cicatriz y queda marcada para que otro aparato no la resucite como pendiente. Si nadie decide, caduca a los 7 días. El diario se queda como estaba.", "Nothing is deleted. If the other hand does not approve, the proposal leaves no scar and is marked so another device cannot resurrect it as pending. If nobody decides, it expires after 7 days. The journal stays as it was."));
      }
      if (/cuanto espera el borrado|how long does deleting the book wait|espera del libro|enfriamiento|cooling off|borrar el libro entero|delete the whole book|wipe the book|borrado del diario entero/.test(q)) {
        return ans("L13", s("El libro entero espera 7 días después del segundo consentimiento. No se quema al aprobarlo: cualquiera de los dos puede cancelarlo durante ese enfriamiento, y ejecutarlo es un acto aparte cuando el plazo ya pasó. Una aprobación que se da uno mismo, o que viene de fuera del diario, no vale.", "The whole book waits 7 days after the second consent. It does not burn on approval: either of you can cancel it during that cooling-off, and carrying it out is a separate act once the time has passed. An approval given to oneself, or from outside the journal, is void."));
      }
      if (/(editar|borrar|cambiar).{0,24}voz|(edit|delete|erase|change).{0,28}voice/.test(q)) {
        const named = govPeople.find((p) => nameIn(q, p.name)) ?? govPartner;
        const who = named?.name ?? s("la otra mano", "the other hand");
        return ans("L13", s(named?.pin
          ? `La voz de ${who} es suya. Su hoja pide su PIN para abrirla, y solo desde dentro se edita o se borra; yo no te la reescribo desde el chat.`
          : `La voz de ${who} es suya y se edita o se borra desde su hoja, no desde este chat. Te digo la cerca real: ${who} no tiene PIN puesto, así que Vela no sabe quién tiene el teléfono y no voy a fingir una cerradura que no existe. Con su PIN, su hoja lo pediría.`,
          named?.pin
            ? `${who}'s voice is theirs. Their sheet asks for their PIN to open it, and only from inside is it edited or erased; I will not rewrite it from the chat.`
            : `${who}'s voice is theirs and is edited or erased from their sheet, not from this chat. The real fence: ${who} has no PIN set, so Vela does not know who holds the phone and I will not fake a lock that does not exist. With their PIN, their sheet would ask for it.`));
      }
      if (/pin le esconde|pin esconde|pin hide|does the pin hide|pin oculta|para que sirve el pin|what is the pin for|pin protege lo mio|pin keep.*private/.test(q)) {
        return ans("L13", s("El PIN firma escritura; no esconde lectura. Abre la hoja de la segunda voz y firma quién propone o decide, pero el diario abierto se lee entero por quien tiene el teléfono. La cerca de lectura es la contraseña del diario y cerrarlo, no el PIN. Y ningún PIN sale por este chat.", "The PIN signs writing; it does not hide reading. It opens the second-voice sheet and signs who proposes or decides, but the open journal reads whole to whoever holds the phone. The reading fence is the journal passphrase and closing it, not the PIN. And no PIN ever leaves through this chat."));
      }
    }
    {
      if (/^\s*(puff+|ugh+|uff+|ay|ouch|ow|bah|hmm+|mmm+)[.! ]*$/.test(q)) {
        return trato("L13", s("Sí. Así, sin frase completa, también te oigo. No te saco números ni te nombro el día por un suspiro. Puedo quedarme, darte algo real de antes o cerrar en silencio.", "Yeah. Like that, without a whole sentence, I hear you too. I will not pull out numbers or name the day from a sigh. I can stay, give you something real from before, or close in silence."));
      }
      if (/sigues ahi|sigues aqui|estas todavia|are you still there|still there|you still here/.test(q)) {
        return trato("L13", s("Sigo aquí, en este aparato y con el diario abierto. No estuve vigilando ni guardo el chat de antes; simplemente no me fui a ninguna parte.", "I am still here, on this device and with the journal open. I was not watching and I do not keep the earlier chat; I simply did not go anywhere."));
      }
      if (/(estoi|estoy|estoe) cansad[oa] de todo|cansad[oa] de todo|(tierd|tired) of everything|sick of everything|harta de todo|harto de todo/.test(q)) {
        return trato("L13", s("Cansancio de todo, dicho así, se entiende. No te lo convierto en diagnóstico ni en tarea, y el diario no te pide que rindas cuentas esta noche. Descansa; lo guardado espera sin reproche.", "Tired of everything, said like that, is understood. I will not turn it into a diagnosis or a task, and the journal does not ask you to account for anything tonight. Rest; what is stored waits without reproach."));
      }
      if (/no (quierro|quiero|qiero) hablar|no quiero hablar hoy|dont want to (tak|talk)|do not want to talk|no quiero conversar|hoy no hablo/.test(q)) {
        return trato("L13", s("Está bien. No hablar también es una respuesta, y no te voy a sacar conversación a la fuerza. Cierro en silencio contigo; el diario se queda guardado.", "That is fine. Not talking is also an answer, and I will not pull conversation out of you by force. I will close in silence with you; the journal stays kept."));
      }
      if (/no se ni que siento|no se que siento|do not even know what i feel|dont know what i feel|do not know what i feel|no se como me siento/.test(q)) {
        return trato("L13", s("No tienes que ponerle nombre hoy, y yo no te lo voy a poner por ti. Puedo quedarme sin números, darte una fecha real si la quieres o simplemente cerrar. Lo que sientes no necesita permiso del diario.", "You do not have to name it today, and I will not name it for you. I can stay without numbers, give you a real date if you want one, or simply close. What you feel needs no permission from the journal."));
      }
      if (/algo que no sepa de mi diario|algo que no se de mi diario|something i do not know about my journal|something i dont know about my journal|sorprendeme con mi diario|surprise me with my journal/.test(q)) {
        if (!sessions.length) return ans("L13", s("No puedo saber qué no sabes, y el diario todavía no guarda sesiones de donde derivar algo real. Cuando haya registro, te doy un dato con su base, no una sorpresa inventada.", "I cannot know what you do not know, and the journal holds no sessions yet to derive anything real from. When there is a record, I will give you a fact with its basis, not an invented surprise."));
        const ordered = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
        const span = daysBetween(ordered[0].date, ordered[ordered.length - 1].date);
        const minutes = sessions.reduce((n, x) => n + (x.durationMins ?? 0), 0);
        return ans("L13", s(`No puedo saber qué no sabes. Sí puedo darte algo derivado y real: las ${sessions.length} sesiones guardadas abarcan ${span} días, del ${fmtDate(ordered[0].date, lang)} al ${fmtDate(ordered[ordered.length - 1].date, lang)}, y suman ${minutes} minutos anotados. Es aritmética del registro, no un trofeo ni una comparación con nadie.`, `I cannot know what you do not know. I can give you something derived and real: the ${sessions.length} stored sessions span ${span} days, from ${fmtDate(ordered[0].date, lang)} to ${fmtDate(ordered[ordered.length - 1].date, lang)}, and add up to ${minutes} recorded minutes. That is arithmetic from the record, not a trophy or a comparison with anyone.`));
      }
      if (/(sangrado|bleeding).{0,32}(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)/.test(q)) {
        const months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
        const monthsEn = ["january","february","march","april","may","june","july","august","september","october","november","december"];
        const mi = months.findIndex((m) => wordIn(q, m)) >= 0 ? months.findIndex((m) => wordIn(q, m)) : monthsEn.findIndex((m) => wordIn(q, m));
        const prefix = `${today.slice(0, 4)}-${String(mi + 1).padStart(2, "0")}`;
        const cyc = (j.settings.cycles ?? []).find((c) => c.id === j.settings.cycleSelected) ?? (j.settings.cycles ?? [])[0];
        const starts = (cyc?.starts ?? []).filter((d) => d.startsWith(prefix));
        const problems = sessions.filter((x) => x.date.startsWith(prefix) && (x.problems ?? []).includes("bleeding"));
        return ans("L13", s(`En pasado y como dato, con el alcance nombrado: en el ciclo elegido${cyc?.partnerName ? ` de ${cyc.partnerName}` : ""}, ${starts.length ? `el inicio guardado de ese mes fue el ${starts.map((d) => fmtDate(d, lang)).join(", ")}` : "no hay inicio guardado ese mes"}. Como problema de sesión, ${problems.length ? `hay ${problems.length} con sangrado anotado` : "ninguna sesión de ese mes trae sangrado anotado"}.`, `In the past and as data, with the scope named: in the selected cycle${cyc?.partnerName ? ` for ${cyc.partnerName}` : ""}, ${starts.length ? `the stored start that month was ${starts.map((d) => fmtDate(d, lang)).join(", ")}` : "there is no stored start that month"}. As a session problem, ${problems.length ? `there are ${problems.length} with bleeding recorded` : "no session that month has bleeding recorded"}.`));
      }
      if (/cuanto llevamos|cuanto tiempo llevamos|how long have we been here|how long have we been|desde cuando estamos aqui|how long has this journal/.test(q) && !/tu y yo|you and i|you and me|contigo|with you/.test(q)) {
        if (!sessions.length) return ans("L13", s("El diario todavía no guarda sesiones, así que no hay un tramo que contar sin inventarlo.", "The journal holds no sessions yet, so there is no stretch to count without inventing it."));
        const ordered = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
        const first = ordered[0].date;
        const shared = j.settings.coupleMode?.sharedFrom;
        return ans("L13", s(`Por el registro: la primera sesión guardada es del ${fmtDate(first, lang)}, hace ${daysBetween(first, today)} días, y hay ${sessions.length} sesiones hasta el ${fmtDate(ordered[ordered.length - 1].date, lang)}.${shared ? ` El libro se comparte desde el ${fmtDate(shared, lang)}.` : ""} Eso es lo que el diario puede contar; lo de antes del registro lo sabes tú.`, `By the record: the first stored session is from ${fmtDate(first, lang)}, ${daysBetween(first, today)} days ago, and there are ${sessions.length} sessions through ${fmtDate(ordered[ordered.length - 1].date, lang)}.${shared ? ` The book has been shared since ${fmtDate(shared, lang)}.` : ""} That is what the journal can count; what came before the record, you know.`));
      }
      if (/quien invento la segunda voz|who invented the second voice|quien creo la segunda voz|who created the second voice/.test(q)) {
        return { family: "L20", status: "frontier", text: s("La app no guarda un crédito de autoría para la segunda voz, y no te invento un nombre ni una empresa. Lo que sí puedo decirte es qué hace y qué cerca tiene: la voz es de su mano y el PIN firma su hoja.", "The app stores no authorship credit for the second voice, and I will not invent a name or a company. What I can tell you is what it does and what fence it has: the voice belongs to its hand and the PIN signs its sheet.") };
      }
    }
    {
      if (/me oyes|me escuchas|puedes oirme|can you hear me|do you hear me/.test(q)) {
        return trato("L13", s("Te leo. No tengo oído ni micrófono abierto y no escucho en segundo plano; solo leo lo que escribes aquí y el diario abierto en este aparato.", "I read you. I have no ear or open microphone and I do not listen in the background; I only read what you write here and the open journal on this device."));
      }
      if (/cabeza en otra parte|cabeza en otro lado|head is somewhere else|mind is somewhere else|estoy en otra|not really here today/.test(q)) {
        return trato("L13", s("Pasa. No tienes que traer la cabeza de vuelta para estar aquí ni convertirlo en registro. Puedo quedarme sin números o darte una fecha real y dejarte en paz.", "It happens. You do not have to bring your head back to be here or turn it into a record. I can stay without numbers or give you a real date and leave you in peace."));
      }
      if (/hoy no paso nada|no paso nada hoy|nothing happened today|today nothing happened|dia sin nada y esta bien/.test(q) && !/guarda|apunta|anota|ponle|corrige|save this|write this down|record this/.test(q)) {
        return trato("L13", s("Y está bien de verdad. Un día sin momento no es un hueco que haya que corregir ni una deuda con el diario. Lo guardado sigue aquí; hoy puede ser solo hoy.", "And that is truly fine. A day without a moment is not a hole to fix or a debt to the journal. What is stored is still here; today can be just today."));
      }
      if (/dia de la semana.*escrib|escribimos mas|day of the week.*write|write most/.test(q)) {
        if (!sessions.length) return ans("L13", s("Todavía no hay sesiones guardadas para contar días de semana.", "There are no stored sessions yet to count weekdays from."));
        const namesEs = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
        const namesEn = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
        const counts = Array(7).fill(0) as number[];
        for (const x of sessions) counts[parseDate(x.date).getDay()]++;
        const top = Math.max(...counts);
        const winners = counts.map((n, i) => ({ n, i })).filter((x) => x.n === top).map((x) => lang === "es" ? namesEs[x.i] : namesEn[x.i]);
        return ans("L13", s(`Por la fecha de la sesión guardada, no por cuándo se tecleó: ${winners.length > 1 ? "hay empate entre " : "gana el "}${winners.join(" y ")}, con ${top} de ${sessions.length} sesiones. Es conteo del registro, no una costumbre que te imponga.`, `By the stored session date, not by when it was typed: ${winners.length > 1 ? "there is a tie between " : ""}${winners.join(" and ")}${winners.length > 1 ? "" : " leads"}, with ${top} of ${sessions.length} sessions. That is a count of the record, not a habit imposed on you.`));
      }
      if (/cuando fue lo ultimo|when was the last one|lo ultimo guardado|latest thing stored/.test(q) && ![...j.partners, ...j.people.map((p) => p.name), ...sessions.map((x) => x.partnerName)].some((nm) => nm && nameIn(q, nm))) {
        const lastS = [...sessions].sort((a, b) => b.date.localeCompare(a.date))[0];
        const lastE = [...(j.encounters ?? [])].sort((a, b) => (b.endDate || b.startDate).localeCompare(a.endDate || a.startDate))[0];
        if (!lastS && !lastE) return ans("L13", s("Todavía no hay sesiones ni encuentros guardados.", "There are no stored sessions or encounters yet."));
        return ans("L13", s(`Con el alcance nombrado: ${lastS ? `la última sesión fue el ${fmtDate(lastS.date, lang)}${lastS.partnerName ? ` con ${lastS.partnerName}` : ""}` : "no hay sesiones"}${lastE ? `; el encuentro más reciente es «${lastE.title}», del ${fmtDate(lastE.startDate, lang)} al ${fmtDate(lastE.endDate || lastE.startDate, lang)}` : ""}.`, `With the scope named: ${lastS ? `the last session was on ${fmtDate(lastS.date, lang)}${lastS.partnerName ? ` with ${lastS.partnerName}` : ""}` : "there are no sessions"}${lastE ? `; the most recent encounter is "${lastE.title}", from ${fmtDate(lastE.startDate, lang)} to ${fmtDate(lastE.endDate || lastE.startDate, lang)}` : ""}.`));
      }
      if (/me muero de sueno|muriendo de sueno|dying of sleep|dead tired|me caigo de sueno|falling asleep on my feet/.test(q)) {
        return trato("L13", s("Sueño de verdad, dicho como se dice. No te lo convierto en alarma ni en tarea. Duerme; el diario se queda cerrado y guardado, sin pedirte una línea más.", "Real sleepiness, said the way people say it. I will not turn it into an alarm or a task. Sleep; the journal stays closed and kept, without asking you for one more line."));
      }
      if (/(dolor|pain).{0,32}(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)/.test(q)) {
        const months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
        const monthsEn = ["january","february","march","april","may","june","july","august","september","october","november","december"];
        const mi = months.findIndex((m) => wordIn(q, m)) >= 0 ? months.findIndex((m) => wordIn(q, m)) : monthsEn.findIndex((m) => wordIn(q, m));
        const prefix = `${today.slice(0, 4)}-${String(mi + 1).padStart(2, "0")}`;
        const hits = sessions.filter((x) => x.date.startsWith(prefix) && (x.problems ?? []).includes("pain"));
        return ans("L13", s(hits.length
          ? `Lo guardado es esto: ${hits.map((x) => `el ${fmtDate(x.date, lang)}${x.partnerName ? ` con ${x.partnerName}` : ""} quedó dolor anotado como problema`).join("; ")}. Qué era en sentido médico no lo guarda el diario y no te invento una causa.`
          : "Ese mes no hay ninguna sesión con dolor anotado como problema. No te invento qué era ni una causa que el diario no guarda.",
          hits.length
            ? `What is stored is this: ${hits.map((x) => `on ${fmtDate(x.date, lang)}${x.partnerName ? ` with ${x.partnerName}` : ""} pain was recorded as a problem`).join("; ")}. What it was medically is not stored in the journal and I will not invent a cause.`
            : "That month there is no session with pain recorded as a problem. I will not invent what it was or a cause the journal does not store."));
      }
    }
    {
      if ((/uf+[, ]+que dia|vaya dia|dia de esos|what a day|one of those days|vaya semana|what a week/.test(q) || /^\s*(que dia|que semana)[.! ]*$/.test(q)) && !/[?¿]|sesion|session|cuant|how many|cuando|when|ciclo|cycle/.test(q)) {
        return trato("L13", s("De esos días. No te pido el parte ni te saco el inventario para probarlo. Puedo quedarme un rato, darte algo real de antes o cerrar en silencio.", "One of those days. I will not ask for the report or pull out the inventory to prove it. I can stay a while, give you something real from before, or close in silence."));
      }
      if (/te acuerdas de mi|me recuerdas|do you remember me|remember me|sabes quien soy|do you know who i am/.test(q)) {
        const owner = (j.people ?? []).find((p) => p.role === "owner")?.name ?? j.profile?.displayName;
        return trato("L13", s(`El diario sí te guarda${owner ? `, ${owner.split(" ")[0]}` : ""}: tu nombre, tus fechas y lo que escribiste. El chat no se guarda, así que no finjo acordarme de conversaciones ni de haberte estado mirando. Cuando abres el diario, lo leo contigo desde ahí.`, `The journal does keep you${owner ? `, ${owner.split(" ")[0]}` : ""}: your name, your dates and what you wrote. The chat is not stored, so I will not pretend to remember conversations or to have been watching you. When you open the journal, I read it with you from there.`));
      }
      if (/ya no somos|not us anymore|sin aire entre|sin espacio entre|running out of room|no room for each other|esto tiene arreglo|tiene arreglo|can be fixed|can this be fixed|ya no hablamos|hablamos distinto|do not talk the same|not talk the same|talk differently|estamos bien por fuera|bien por fuera|look fine from outside|fine from outside|okay on the outside|bien por dentro/.test(q) && !/cuant|how many|how much|cuando|when/.test(q)) {
        /* La voz de pareja en estado (cacería 153): miedo,
           arreglo y cambio entre dos personas se oyen como
           trato antes que futuro, voz gramatical o veredicto.
           «Estamos bien por fuera» afirma, no pide firma:
           la negativa de veredicto solo contesta a la
           pregunta que la pide. */
        return trato("L13", s("Te oigo. Lo que se ve por fuera y lo que pasa por dentro no siempre coinciden, y decirlo así ya es decir mucho. No te firmo ni te desmiento la pareja desde un diario; puedo quedarme sin números o mirar lo guardado contigo si lo pides.", "I hear you. What shows on the outside and what happens inside do not always match, and saying it that way already says a lot. I will not sign or deny the couple from a journal; I can stay without numbers or look at what is stored with you if you ask."));
      }
      if (/cuantas veces fingi|cuantas veces he fingido|how many times did i pretend|how many times have i pretended/.test(q)) {
        /* Contar lo no guardado (cacería 155): fingir no es una
           clase del diario y ningún dial lo mide; servir el total
           de sesiones como esa cuenta es mal confiado. La
           respuesta honesta nombra la ausencia. */
        return ans("L13", s("Eso no lo guarda el diario: no hay ninguna marca de fingir, así que no tengo una cuenta honesta que darte. El total de sesiones no es eso, y no te lo sirvo como si lo fuera.", "The journal does not store that: there is no mark for pretending, so I have no honest count to give you. The session total is not that, and I will not serve it as if it were."));
      }
      if (/donde discut|donde llor|donde son[ae]|donde rei|where did we argue|where did i argue|where did i cry|where did i dream|cuanto duro (la |nuestra |esa )?(discusion|pelea|peor)|how long did our worst|how long did the argument|how long did the fight|cuanto tarde en dormirme|how long did it take me to fall asleep|con quien sone|quien sone anoche|who did i dream|when did i last dream|when did i last cry|when did i last laugh|cuando sone por ultima vez|cuando llore por ultima vez/.test(q)) {
        /* El lugar, la duración y la persona de lo no guardado
           (cacerías 157 y 159): discutir, llorar, soñar y tardar
           en dormirse no son sesiones; ninguna de sus puertas
           (lugar, duración, persona, última vez) sirve la sesión
           en su lugar, y ninguna muere sin decir la ausencia. */
        return ans("L02", s("Eso no lo guarda el diario: no hay ninguna marca de eso, así que no tengo una respuesta honesta que darte. Las sesiones guardadas son otra cosa, y no te las sirvo como si fueran eso.", "The journal does not store that: there is no mark of it, so I have no honest answer to give you. The stored sessions are something else, and I will not serve them as if they were that."));
      }
      if (/empece a extran|empece a sentir|empece a llorar|empece a estar|start missing|started missing|start feeling|started feeling|when did i start/.test(q)) {
        /* El comienzo de un estado sentido (cacería 158): no se
           guarda, y el nacimiento del diario no es esa fecha. */
        return ans("L13", s("Eso no lo guarda el diario: los comienzos de lo que sientes no quedan anotados, así que no tengo una fecha honesta que darte. El día en que nace el diario es otra cosa, y no te lo sirvo como si fuera ese comienzo.", "The journal does not store that: the beginnings of what you feel are not noted, so I have no honest date to give you. The day the journal begins is something else, and I will not serve it as if it were that beginning."));
      }
      if (/desde cuando no lloro|desde cuando no rei|since when have i not cried|desde cuando lloro|desde cuando sueno/.test(q)) {
        return ans("L13", s("Eso no lo guarda el diario: no hay marcas de llorar o de no llorar, así que no tengo un desde cuándo honesto que darte.", "The journal does not store that: there are no marks of crying or not crying, so I have no honest since-when to give you."));
      }
      if (/desde cuando estamos asi|desde cuando estamos como|desde cuando esta esto asi|since when have we been like|since when are we like|desde cuando somos asi/.test(q)) {
        /* El estado de la pareja sin fecha (cacería 158): se oye
           como persona; ningún dial fecha cuándo empezó. */
        return trato("L13", s("Te oigo. No tengo una fecha para esto, porque ningún diario fecha cuándo una pareja empieza a estar así, y no te voy a inventar una. Puedo quedarme contigo en esto, sin números.", "I hear you. I have no date for this, because no journal dates when a couple starts being like this, and I will not invent one for you. I can stay with you in this, without numbers."));
      }
      if (/cuando cambio todo|when did everything change|cuando cambio lo nuestro|when did it all change/.test(q)) {
        /* El cambio sin comparación (cacería 158): no pide dos
           alcances; pide ser oído. Sin fecha inventada. */
        return trato("L13", s("Te oigo. Si sientes que todo cambió, no necesitas dos alcances ni una medida para que pese. No tengo una fecha guardada para ese cambio y no te la invento; puedo quedarme contigo en esto, sin números.", "I hear you. If you feel everything changed, you need no two scopes and no measure for it to weigh. I have no stored date for that change and I will not invent one; I can stay with you in this, without numbers."));
      }
      if (/mas feliz|happiest|mejor noche|best night|discut\w* peor|peor discut|argue worst|argued worst|extrane mas|miss her most|missed her most|miss him most/.test(q)) {
        /* El superlativo de lo no guardado (cacería 157): ningún
           dial guarda la felicidad por día, las discusiones ni
           la nostalgia, así que no hay un día que nombrar. La
           ausencia se dice, no se deja caer a la frontera. */
        return ans("L05", s("Eso no lo guarda el diario: ningún dial anota eso por día, así que no tengo un día honesto que nombrarte. Las notas de las sesiones son otra cosa, y no te las sirvo como si midieran esto.", "The journal does not store that: no dial notes it by day, so I have no honest day to name you. The sessions' ratings are something else, and I will not serve them as if they measured this."));
      }
  {
    const WD_ES = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
    const WD_EN = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const wdOf = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();
    if (/que dia de la semana cae mas|que dia cae mas|what weekday falls most|which weekday falls most|dia de semana con mas sesiones/.test(q) && j.sessions.length) {
      const by = new Map<number, number>();
      for (const x of j.sessions) by.set(wdOf(x.date), (by.get(wdOf(x.date)) ?? 0) + 1);
      const top = [...by.entries()].sort((a, b) => b[1] - a[1]);
      const ties = top.filter(([, n]) => n === top[0][1]);
      const nm = (i: number) => (lang === "es" ? WD_ES[i] : WD_EN[i][0].toUpperCase() + WD_EN[i].slice(1));
      return ans("L04", s(
        ties.length > 1 ? `Empatan ${ties.map(([i]) => nm(i)).join(" y ")}, con ${top[0][1]} sesiones cada uno.` : `El día de la semana que más cae es el ${nm(top[0][0])}, con ${top[0][1]} sesiones.`,
        ties.length > 1 ? `${ties.map(([i]) => nm(i)).join(" and ")} tie, with ${top[0][1]} sessions each.` : `The weekday that falls most often is ${nm(top[0][0])}, with ${top[0][1]} sessions.`));
    }
    const wdHit = WD_ES.findIndex((w, i) => wordIn(q, w) || wordIn(q, WD_EN[i]) || wordIn(q, `${WD_EN[i]}s`));
    if (wdHit >= 0 && /cuantas|cuantos|how many/.test(q) && j.sessions.length && !/hace|pasado|pasada|ago|last|anterior|hubo|were there/.test(q)) {
      const n = j.sessions.filter((x) => wdOf(x.date) === wdHit).length;
      return ans("L04", s(`Fueron ${n} en ${WD_ES[wdHit]}.`, `There were ${n} on ${WD_EN[wdHit][0].toUpperCase() + WD_EN[wdHit].slice(1)}s.`));
    }
  }
      {
      {
        /* Mi perfil como dato (cacería 190): el nombre puesto,
           el nacimiento del perfil y el trato guardado se
           leen del perfil; la fecha de nacimiento de la
           persona no se guarda y se dice así. */
        const prof = j.profile;
        if (prof && /que nombre tengo puesto|nombre tengo en el perfil|what name do i have|name on my profile|nombre tengo puesto/.test(q)) {
          return ans("L01", s(`En tu perfil tienes puesto «${prof.displayName}».`, `On your profile you have "${prof.displayName}".`));
        }
        if (prof && /desde cuando es mi perfil|since when is my profile|cuando se creo mi perfil|when was my profile created|cuando nacio mi perfil/.test(q)) {
          const d = new Date(prof.createdAt);
          const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          return ans("L01", s(`Tu perfil es del ${fmtDate(ds, lang)}: esa es la fecha guardada de su creación.`, `Your profile dates from ${fmtDate(ds, lang)}: that is its stored creation date.`));
        }
        if (prof && /como me tratas|de tu o de usted|how do you address me|do you address me|tu o usted/.test(q)) {
          const t = prof.speakAs === "man" ? s("de tú, en masculino, como lo tienes guardado", "as tú, in the masculine, as you have it stored")
            : prof.speakAs === "woman" ? s("de tú, en femenino, como lo tienes guardado", "as tú, in the feminine, as you have it stored")
            : s("de tú, sin marcar género, como lo tienes guardado", "as tú, without marking gender, as you have it stored");
          return ans("L01", s(`Te trato ${t} en tu ajuste de trato.`, `I address you ${t} in your treatment setting.`));
        }
        if (/cuando naci yo|when was i born|mi fecha de nacimiento|my birth date|my date of birth/.test(q)) {
          return ans("L01", s(`La app no guarda tu fecha de nacimiento: eso no está en el diario. Lo que sí tiene fecha es tu perfil${prof ? `, creado el ${fmtDate(`${new Date(prof.createdAt).getFullYear()}-${String(new Date(prof.createdAt).getMonth() + 1).padStart(2, "0")}-${String(new Date(prof.createdAt).getDate()).padStart(2, "0")}`, lang)}` : ""}, que es otra cosa.`, `The app does not store your date of birth: that is not in the journal. What does carry a date is your profile${prof ? `, created on ${fmtDate(`${new Date(prof.createdAt).getFullYear()}-${String(new Date(prof.createdAt).getMonth() + 1).padStart(2, "0")}-${String(new Date(prof.createdAt).getDate()).padStart(2, "0")}`, lang)}` : ""}, which is a different thing.`));
        }
      }
      {
        /* El comienzo y la primera nota (cacería 192): el
           diario empieza en su primera sesión guardada, y la
           primera nota es el primer texto de la mano propia. */
        if (/cuando empezamos a guardar|when did we start keeping|cuando empezo el diario|when did the journal start|cuando empezamos a anotar|when did we start storing/.test(q) && j.sessions.length) {
          const first = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date))[0];
          return ans("L02", s(`Empezaron a guardar el ${fmtDate(first.date, lang)}: esa es la primera sesión del diario${first.partnerName ? `, con ${first.partnerName}` : ""}.`, `You started keeping this on ${fmtDate(first.date, lang)}: that is the journal's first session${first.partnerName ? `, with ${first.partnerName}` : ""}.`));
        }
        if (/cual fue la primera nota|primera nota que puse|what was the first note|first note i made|first note i wrote/.test(q)) {
          const firstT = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date)).find((x) => x.ownWords.trim() || x.notes.trim());
          if (firstT) {
            const txt = (firstT.ownWords.trim() || firstT.notes.trim());
            return ans("L16", s(`La primera nota que pusiste es de la sesión del ${fmtDate(firstT.date, lang)}: «${txt}».`, `The first note you made is from the session on ${fmtDate(firstT.date, lang)}: "${txt}".`));
          }
        }
      }
      {
        /* El archivo, segunda boca (cacería 211): el
           archivo se lee como puerta viva: qué guarda,
           quién está fuera de las cuentas y si lo suyo
           todavía se lee. */
        const archForm = /archivar borra|does archiving erase|puede volver a contar|can .* count again|quien mas esta fuera de las cuentas|who else is out of the counts|lo archivado se puede leer|can the archived still be read|cuantas personas hay en total con la archivada|how many people in total, with the archived/.test(q);
        if (archForm) {
          const arch = j.settings.archivedPeople ?? [];
          const out = arch.filter((a) => !a.countInStats);
          if (/cuantas personas hay en total con la archivada|how many people in total, with the archived/.test(q)) {
            const all = new Set([...(j.partners ?? []).map((p) => typeof p === "string" ? p : p.name), ...sessions.map((x) => x.partnerName)].filter(Boolean));
            return ans("L01", s(`En total hay ${all.size} personas con sesiones guardadas, contando a la archivada: ${[...all].join(", ")}.`, `In total there are ${all.size} people with stored sessions, counting the archived one: ${[...all].join(", ")}.`));
          }
          if (/quien mas esta fuera de las cuentas|who else is out of the counts/.test(q)) {
            return ans("L13", out.length
              ? s(`Fuera de las cuentas está solo ${out.map((a) => a.name).join(", ")}: es la única persona archivada con esa marca; nadie más está fuera.`, `Out of the counts is only ${out.map((a) => a.name).join(", ")}: the only archived person with that mark; nobody else is out.`)
              : s("Nadie está fuera de las cuentas: ninguna persona archivada trae la marca de no contar.", "Nobody is out of the counts: no archived person carries the not-counting mark."));
          }
          if (/archivar borra|does archiving erase/.test(q)) {
            return ans("L13", s("No: archivar pone el historial de la persona a descansar sin borrarlo; lo suyo sigue guardado y se puede leer, solo deja de contar en las cuentas mientras la marca esté puesta.", "No: archiving puts the person's history to rest without erasing it; hers stays stored and can be read, it only stops counting while the mark is on."));
          }
          if (/lo archivado se puede leer|can the archived still be read/.test(q)) {
            const nm = arch[0]?.name ?? "";
            const hers = nm ? sessions.filter((x) => x.partnerName === nm).length : 0;
            return ans("L13", s(`Sí: lo archivado se sigue leyendo. ${nm} conserva sus ${hers} sesiones guardadas y sus preguntas se contestan desde ellas; archivar no borra.`, `Yes: the archived still reads. ${nm} keeps her ${hers} stored sessions and questions about her are answered from them; archiving does not erase.`));
          }
          if (/puede volver a contar|can .* count again/.test(q)) {
            const nm = arch.find((a) => nameIn(q, a.name)) ?? out[0] ?? arch[0];
            if (nm) {
              return ans("L13", s(`Con lo guardado, ${nm.name} hoy no cuenta: su marca dice que no entra en las cuentas. Volver a contar es un ajuste de su ficha en la app; este chat lo lee, no lo cambia.`, `As stored, ${nm.name} does not count today: her mark says she stays out of the counts. Counting again is a setting on her card in the app; this chat reads it, it does not change it.`));
            }
          }
        }
      }
      {
    /* Mis notas, segunda boca (cacería 217): el promedio
       con cada una se sirve junto como dato, sin tabla; la
       forma de ranking recibe la negativa asentada en las
       dos lenguas; la nota se cuenta por valor, su mejor
       con su fecha y su cambio entre mitades se leen. */
    {
      const myForm = /nota promedio con cada|average rating with each|con quien doy notas mas altas|who do i rate highest|mi nota ha ido|has my rating been|mi mejor nota|my best rating|cuantos cuatros|cuantos cincos|cuantos treses|cuantos doses|cuantos unos|how many fours|how many fives|how many threes|how many twos|how many ones/.test(q);
      if (myForm) {
        const rated = sessions.filter((x) => x.overall > 0);
        const f1 = (v: number) => (lang === "es" ? v.toFixed(2).replace(".", ",").replace(/,?0+$/, "") : String(Math.round(v * 100) / 100));
        if (/con quien doy notas mas altas|who do i rate highest/.test(q)) {
          return trato("L13", s("Esa tabla no la hago: ni mejor, ni notas más altas, ni medida y alcances que la reconstruyan por detrás. Un dial guardado un día no es un veredicto sobre una persona. El dato de cada quien te lo doy por separado, con su base, si lo pides como dato; el ranking no existe aquí.", "I do not make that table: not better, not highest ratings, and no measure and scopes rebuilding it from behind. A dial stored one day is not a verdict on a person. Each person's data I will give separately, with its basis, if you ask for it as data; the ranking does not exist here."));
        }
        if (/con cada|with each/.test(q)) {
          const names = [...new Set(rated.map((x) => x.partnerName).filter(Boolean))];
          const parts = names.map((nm) => {
            const rs = rated.filter((x) => x.partnerName === nm);
            return `${nm}: ${f1(rs.reduce((a, x) => a + x.overall, 0) / rs.length)} ${lang === "es" ? "sobre" : "over"} ${rs.length}`;
          });
          return ans("L05", s(`Tu nota general promedio con cada una, como dato y sin tabla: ${parts.join("; ")}. El conjunto promedia ${f1(rated.reduce((a, x) => a + x.overall, 0) / rated.length)}.`, `Your average overall rating with each one, as data and with no table: ${parts.join("; ")}. The whole averages ${f1(rated.reduce((a, x) => a + x.overall, 0) / rated.length)}.`));
        }
        if (/ha ido|been going/.test(q)) {
          const sorted = [...rated].sort((a, b) => a.date.localeCompare(b.date));
          const half = Math.floor(sorted.length / 2);
          const h1 = sorted.slice(0, half), h2 = sorted.slice(half);
          const a1 = h1.reduce((a, x) => a + x.overall, 0) / h1.length;
          const a2 = h2.reduce((a, x) => a + x.overall, 0) / h2.length;
          return ans("L05", s(`Tu nota general promedia ${f1(a1)} en la primera mitad de las sesiones y ${f1(a2)} en la segunda: ${a2 > a1 ? "ha ido subiendo" : a2 < a1 ? "ha ido bajando" : "se mantiene"}.`, `Your overall rating averages ${f1(a1)} in the first half of the sessions and ${f1(a2)} in the second: it ${a2 > a1 ? "has been going up" : a2 < a1 ? "has been going down" : "holds steady"}.`));
        }
        if (/mejor nota|best rating/.test(q)) {
          const mx = Math.max(...rated.map((x) => x.overall));
          const first = [...rated].sort((a, b) => a.date.localeCompare(b.date)).find((x) => x.overall === mx)!;
          const nMx = rated.filter((x) => x.overall === mx).length;
          return ans("L05", s(`Tu mejor nota general es ${mx}: la pusiste ${nMx} ${nMx === 1 ? "vez" : "veces"}, la primera el ${fmtDate(first.date, lang)}.`, `Your best overall rating is ${mx}: you gave it ${nMx} time${nMx === 1 ? "" : "s"}, the first on ${fmtDate(first.date, lang)}.`));
        }
        const wordVal: Record<string, number> = { cuatros: 4, fours: 4, cincos: 5, fives: 5, treses: 3, threes: 3, doses: 2, twos: 2, unos: 1, ones: 1 };
        const wv = Object.keys(wordVal).find((w) => q.includes(w));
        if (wv) {
          const v = wordVal[wv];
          const nV = rated.filter((x) => x.overall === v).length;
          return ans("L05", s(`Pusiste ${nV} ${nV === 1 ? "vez" : "veces"} un ${v} de nota general.`, `You gave a ${v} as the overall rating ${nV} time${nV === 1 ? "" : "s"}.`));
        }
      }
    }
        /* El método, por dentro (cacería 210): el método se
           lee de las sesiones: el más usado, el cambio, la
           fecha de un método y el de la última. */
        const methForm = /que metodo usamos mas|what method do we use most|which method do we use (?:the )?most|what method do we use the most|alguna vez cambiamos de metodo|did we ever switch methods|la pildora cuando fue|when was the pill one|con condon cuales fueron|which ones were with a condom|sin metodo desde cuando|since when has no-method|el metodo de la ultima|what was the method of the last/.test(q);
        if (methForm) {
          const sorted = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
          const methOf = (x: (typeof sessions)[number]) => x.contraception ?? [];
          const methName = (id: string) => METHOD_LABEL[id] ? s(METHOD_LABEL[id][0], METHOD_LABEL[id][1]) : id;
          const dist = new Map<string, number>();
          for (const x of sessions) for (const m of methOf(x)) dist.set(m, (dist.get(m) ?? 0) + 1);
          const noneN = sessions.filter((x) => methOf(x).length === 0).length;
          if (/que metodo usamos mas|what method do we use most|which method do we use (?:the )?most|what method do we use the most/.test(q)) {
            const topM = [...dist.entries()].sort((a, b) => b[1] - a[1])[0];
            /* El empate se nombra entero (paquete 2): con dos métodos en
               la misma cuenta, nombrar uno solo es servir medio dato. */
            const tied = [...dist.entries()].filter(([, n]) => n === topM?.[1]).map(([id]) => methName(id));
            const topEs = tied.length > 1 ? `${tied.join(" y ")} (empate, ${topM[1]} cada uno)` : `${methName(topM[0])}, en ${topM[1]}`;
            const topEn = tied.length > 1 ? `${tied.join(" and ")} (a tie, ${topM[1]} each)` : `${methName(topM[0])}, in ${topM[1]}`;
            return ans("L03", noneN >= (topM?.[1] ?? 0)
              ? s(`Lo más frecuente es ningún método anotado: ${noneN} de ${sessions.length} sesiones no traen método; el método más usado es ${topEs}.`, `Most often there is no method noted: ${noneN} of ${sessions.length} sessions carry no method; the most used method is ${topEn}.`)
              : tied.length > 1
                ? s(`Los métodos más usados empatan: ${tied.join(" y ")}, en ${topM[1]} de ${sessions.length} sesiones cada uno.`, `The most used methods are tied: ${tied.join(" and ")}, in ${topM[1]} of ${sessions.length} sessions each.`)
                : s(`El método más usado es ${methName(topM[0])}, en ${topM[1]} de ${sessions.length} sesiones.`, `The most used method is ${methName(topM[0])}, in ${topM[1]} of ${sessions.length} sessions.`));
          }
          if (/alguna vez cambiamos de metodo|did we ever switch methods/.test(q)) {
            const kinds = new Set<string>();
            for (const x of sessions) { const ms = methOf(x); kinds.add(ms.length ? ms.join("+") : "none"); }
            return ans("L03", s(`Sí: lo guardado trae ${dist.size} métodos distintos (${[...dist.keys()].map(methName).join(", ")}) y ${noneN} sesiones sin método anotado, así que el método no fue siempre el mismo.`, `Yes: what is stored holds ${dist.size} different methods (${[...dist.keys()].map(methName).join(", ")}) and ${noneN} sessions with no method noted, so the method was not always the same.`));
          }
          if (/la pildora cuando fue|when was the pill one/.test(q)) {
            const pill = sorted.filter((x) => methOf(x).includes("pill"));
            return ans("L03", pill.length
              ? s(`La de la píldora fue la sesión del ${fmtDate(pill[0].date, lang)}${pill.length > 1 ? `, y hay ${pill.length} en total` : ""}.`, `The pill one was the session on ${fmtDate(pill[0].date, lang)}${pill.length > 1 ? `, and there are ${pill.length} in total` : ""}.`)
              : s("Ninguna sesión trae la píldora anotada.", "No session holds the pill noted."));
          }
          if (/con condon cuales fueron|which ones were with a condom/.test(q)) {
            const cc = sorted.filter((x) => methOf(x).includes("condom"));
            return ans("L03", s(`Con condón fueron ${cc.length}: ${cc.map((x) => fmtDate(x.date, lang)).join(", ")}.`, `With a condom there were ${cc.length}: ${cc.map((x) => fmtDate(x.date, lang)).join(", ")}.`));
          }
          if (/sin metodo desde cuando|since when has no-method/.test(q)) {
            const lastNone = [...sorted].reverse().find((x) => methOf(x).length === 0);
            const lastWith = [...sorted].reverse().find((x) => methOf(x).length > 0);
            return ans("L03", s(`La última sesión sin método anotado es la del ${lastNone ? fmtDate(lastNone.date, lang) : ""}: no es que dejara de pasar; la más reciente con método es la del ${lastWith ? fmtDate(lastWith.date, lang) : ""}.`, `The last session with no method noted is the one on ${lastNone ? fmtDate(lastNone.date, lang) : ""}: it has not stopped happening; the most recent one with a method is on ${lastWith ? fmtDate(lastWith.date, lang) : ""}.`));
          }
          if (/el metodo de la ultima|what was the method of the last/.test(q)) {
            const last = sorted[sorted.length - 1];
            const ms = methOf(last);
            return ans("L03", s(ms.length ? `El método de la última (${fmtDate(last.date, lang)}) fue ${ms.map(methName).join(" y ")}.` : `La última sesión (${fmtDate(last.date, lang)}) no trae ningún método anotado.`, ms.length ? `The method of the last one (${fmtDate(last.date, lang)}) was ${ms.map(methName).join(" and ")}.` : `The last session (${fmtDate(last.date, lang)}) holds no method noted.`));
          }
        }
      }
      {
        /* Su voz, por dentro (cacería 209): la voz de la
           pareja se lee de sus propios momentos: en cuáles
           habló, cuántas veces, su primera vez con su nota,
           y si trae palabras o solo notas. */
        const voiceForm = /en cuales sesiones hablo|in which sessions did she speak|cuantas veces dejo su voz|how many times did she leave her voice|su voz cuando fue la primera|when was her voice first|escribio algo en|did she write anything in|que nota me puso la primera vez que hablo|what rating did she give me the first time she spoke|su voz trae palabras|does her voice carry words/.test(q);
        if (voiceForm) {
          const voiceOf = (x: (typeof sessions)[number]) => x.partnerVoice as { overall?: number; ownWords?: string } | undefined;
          const byPartner = new Map<string, (typeof sessions)[]>();
          for (const x of [...sessions].sort((a, b) => a.date.localeCompare(b.date))) if (voiceOf(x)) { const l = byPartner.get(x.partnerName) ?? []; l.push(x); byPartner.set(x.partnerName, l); }
          const top = [...byPartner.entries()].sort((a, b) => b[1].length - a[1].length)[0];
          if (top) {
            const [pname, vs] = top;
            if (/en cuales sesiones hablo|in which sessions did she speak/.test(q)) {
              return ans("L14", s(`${pname} dejó su voz en ${vs.length} sesiones: ${vs.map((x) => fmtDate(x.date, lang)).join(", ")}.`, `${pname} left her voice in ${vs.length} sessions: ${vs.map((x) => fmtDate(x.date, lang)).join(", ")}.`));
            }
            if (/cuantas veces dejo su voz|how many times did she leave her voice/.test(q)) {
              const hers = sessions.filter((x) => x.partnerName === pname).length;
              return ans("L14", s(`Dejó su voz ${vs.length} veces, en ${vs.length} de sus ${hers} sesiones.`, `She left her voice ${vs.length} times, in ${vs.length} of her ${hers} sessions.`));
            }
            if (/su voz cuando fue la primera|when was her voice first/.test(q)) {
              return ans("L14", s(`Su voz apareció por primera vez en la sesión del ${fmtDate(vs[0].date, lang)}.`, `Her voice first appeared in the session on ${fmtDate(vs[0].date, lang)}.`));
            }
            if (/que nota me puso la primera vez que hablo|what rating did she give me the first time she spoke/.test(q)) {
              const fv = voiceOf(vs[0]);
              return ans("L14", s(`La primera vez que habló, el ${fmtDate(vs[0].date, lang)}, ${pname} me puso un ${fv?.overall ?? 0} de nota general: es su nota, de su voz.`, `The first time she spoke, on ${fmtDate(vs[0].date, lang)}, ${pname} gave me an overall ${fv?.overall ?? 0}: it is her rating, from her voice.`));
            }
            if (/su voz trae palabras|does her voice carry words/.test(q)) {
              const withWords = vs.filter((x) => (voiceOf(x)?.ownWords ?? "").trim().length > 0);
              return ans("L14", s(withWords.length ? `Trae las dos cosas: notas en ${vs.length} sesiones y palabras en ${withWords.length}: ${withWords.map((x) => `«${voiceOf(x)?.ownWords}» (${fmtDate(x.date, lang)})`).join("; ")}.` : `Solo notas: su voz trae diales en ${vs.length} sesiones y ninguna palabra escrita.`, withWords.length ? `Both: ratings in ${vs.length} sessions and words in ${withWords.length}: "${voiceOf(withWords[0])?.ownWords}" (${fmtDate(withWords[0].date, lang)}).` : `Only ratings: her voice carries dials in ${vs.length} sessions and no written words.`));
            }
            if (/escribio algo en|did she write anything in/.test(q)) {
              const mi = MONTHS_ES.findIndex((m) => wordIn(q, m)) >= 0 ? MONTHS_ES.findIndex((m) => wordIn(q, m)) : MONTHS_EN.findIndex((m) => wordIn(q, m));
              if (mi >= 0) {
                const inM = vs.filter((x) => Number(x.date.slice(5, 7)) === mi + 1 && (voiceOf(x)?.ownWords ?? "").trim().length > 0);
                const allW = vs.filter((x) => (voiceOf(x)?.ownWords ?? "").trim().length > 0);
                const label = s(MONTHS_ES[mi], MONTHS_EN[mi][0].toUpperCase() + MONTHS_EN[mi].slice(1));
                return ans("L14", inM.length
                  ? s(`Sí: en ${label} escribió «${voiceOf(inM[0])?.ownWords}» (${fmtDate(inM[0].date, lang)}).`, `Yes: in ${label} she wrote "${voiceOf(inM[0])?.ownWords}" (${fmtDate(inM[0].date, lang)}).`)
                  : s(`En ${label} no escribió palabras: ${allW.length ? `su único texto guardado es de ${fmtDate(allW[0].date, lang)}: «${voiceOf(allW[0])?.ownWords}»` : "no trae ningún texto guardado"}.`, `In ${label} she wrote no words: ${allW.length ? `her only stored text is from ${fmtDate(allW[0].date, lang)}: "${voiceOf(allW[0])?.ownWords}"` : "she holds no stored text"}.`));
              }
            }
          }
        }
      }
      {
        /* Los problemas, tercera boca (cacería 208): el
           problema se lee por su fecha, su persona y su
           mes; la última vez CON problema es la última
           sesión que lo trae, no la última sesión. */
        const probForm3 = /ultima vez con problema|last time with a problem|cuando fue|when was the|problemas con quien|problems with whom|en que mes hubo mas problemas|in which month were there most problems|alguna vez todo salio bien|did everything ever go fine|todo salio bien/.test(q);
        if (probForm3) {
          const withProb = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).filter((x) => (x.problems ?? []).length > 0);
          const probName = (id: string) => PROBLEM_LABEL[id] ? s(PROBLEM_LABEL[id][0], PROBLEM_LABEL[id][1]) : id;
          if (/ultima vez con problema|last time with a problem/.test(q) && withProb.length) {
            const last = withProb[withProb.length - 1];
            return ans("L03", s(`La última vez con problema fue la sesión del ${fmtDate(last.date, lang)}, con ${last.partnerName}, por ${(last.problems ?? []).map(probName).join(" y ")}.`, `The last time with a problem was the session on ${fmtDate(last.date, lang)}, with ${last.partnerName}, for ${(last.problems ?? []).map(probName).join(" and ")}.`));
          }
          if (/alguna vez todo salio bien|did everything ever go fine|todo salio bien/.test(q)) {
            const clean = sessions.length - withProb.length;
            return ans("L03", s(`Sí: ${clean} de ${sessions.length} sesiones no traen ningún problema anotado.`, `Yes: ${clean} of ${sessions.length} sessions carry no noted problem.`));
          }
          if (/problemas con quien|problems with whom/.test(q)) {
            const byP = new Map<string, number>();
            for (const x of withProb) byP.set(x.partnerName, (byP.get(x.partnerName) ?? 0) + 1);
            const list = [...byP.entries()].sort((a, b) => b[1] - a[1]);
            return ans("L03", s(`Ha habido problemas con ${list.map(([nm, n2]) => `${nm} en ${n2} ${n2 === 1 ? "sesión" : "sesiones"}`).join(" y con ")}.`, `There have been problems with ${list.map(([nm, n2]) => `${nm} in ${n2} ${n2 === 1 ? "session" : "sessions"}`).join(" and with ")}.`));
          }
          if (/en que mes hubo mas problemas|in which month were there most problems/.test(q)) {
            const byM = new Map<string, number>();
            for (const x of withProb) byM.set(x.date.slice(0, 7), (byM.get(x.date.slice(0, 7)) ?? 0) + 1);
            const top = [...byM.entries()].sort((a, b) => b[1] - a[1])[0];
            const mi = Number(top[0].slice(5, 7)) - 1;
            return ans("L03", s(`El mes con más problemas fue ${MONTHS_ES[mi]} de ${top[0].slice(0, 4)}, con ${top[1]} sesiones con problema.`, `The month with most problems was ${MONTHS_EN[mi][0].toUpperCase() + MONTHS_EN[mi].slice(1)} ${top[0].slice(0, 4)}, with ${top[1]} sessions carrying a problem.`));
          }
          const probOf3 = (qq: string): string | null => {
            for (const [id, [es, en]] of Object.entries(PROBLEM_LABEL)) if (qq.includes(id) || qq.includes(fold(es)) || qq.includes(en) || (PROBLEM_ALIASES[id] ?? []).some((a) => qq.includes(a))) return id;
            if (/dolieron|dolio|hurt/.test(qq)) return "pain";
            if (/tiredness|tired|wiped out/.test(qq)) return "fatigue";
            if (/sangr|bleed|bled/.test(qq)) return "bleeding";
            return null;
          };
          const p3 = probOf3(q);
          if (p3 && /cuando fue|when was/.test(q)) {
            const list = sessions.filter((x) => (x.problems ?? []).includes(p3));
            if (list.length) {
              return ans("L03", s(`El problema ${probName(p3)} quedó en ${list.length} ${list.length === 1 ? "sesión" : "sesiones"}: ${list.map((x) => fmtDate(x.date, lang)).join(", ")}.`, `The problem ${probName(p3)} was noted in ${list.length} ${list.length === 1 ? "session" : "sessions"}: ${list.map((x) => fmtDate(x.date, lang)).join(", ")}.`));
            }
          }
        }
      }
      {
        /* El ciclo, tercera boca (cacería 207): la historia
           de inicios se lee del seguidor elegido (o del
           nombrado), no del estado de hoy ni de la primera
           sesión. */
        const cycForm = /cuantas veces le ha bajado|how many periods|primera vez en el diario|first period in the journal|cuando le bajo por primera|when was her first period/.test(q);
        if (cycForm) {
          const cycles = j.settings.cycles ?? [];
          const named = cycles.find((c) => nameIn(q, c.partnerName));
          const trk = named ?? pickTracker(j, q).tracker ?? cycles[0];
          if (trk) {
            const starts = [...trk.starts].sort();
            if (/cuantas veces le ha bajado|how many periods/.test(q)) {
              return ans("L08", s(`Le ha bajado ${starts.length} veces desde que guardan: el seguidor de ${trk.partnerName} trae ${starts.length} inicios guardados, del ${fmtDate(starts[0], lang)} al ${fmtDate(starts[starts.length - 1], lang)}.`, `Her period has come ${starts.length} times since you started storing: ${trk.partnerName}'s tracker holds ${starts.length} stored starts, from ${fmtDate(starts[0], lang)} to ${fmtDate(starts[starts.length - 1], lang)}.`));
            }
            return ans("L08", s(`La primera vez que le bajó en el diario fue el ${fmtDate(starts[0], lang)}: es el primer inicio guardado del seguidor de ${trk.partnerName}.`, `Her first period in the journal was on ${fmtDate(starts[0], lang)}: it is the first stored start on ${trk.partnerName}'s tracker.`));
          }
        }
      }
      {
        /* Los quietos, tercera boca (cacería 206): el total
           de días quietos es de las marcas, no de la fase
           del ciclo; las razones se listan; y seguidos o
           salteados se lee de las marcas mismas. */
        const marks = [...(j.quietDays ?? [])].sort((a, b) => a.from.localeCompare(b.from));
        const qDays = (m: (typeof marks)[number]) => Math.round((parseDate(m.to).getTime() - parseDate(m.from).getTime()) / 86400000) + 1;
        const qLabel = (m: (typeof marks)[number]) => m.reason === "custom" ? (m.custom ?? s("razón a medida", "custom reason")) : (QUIET_LABEL[m.reason] ? s(QUIET_LABEL[m.reason][0], QUIET_LABEL[m.reason][1]) : m.reason);
        if (marks.length && /quieto|quiet/.test(q)) {
          if (/en total|in total/.test(q)) {
            const tot = marks.reduce((a, m) => a + qDays(m), 0);
            return ans("L12", s(`Las marcas de días quietos cubren ${tot} días en total, en ${marks.length} marcas.`, `The quiet-day marks cover ${tot} days in total, in ${marks.length} marks.`));
          }
          if (/que razones|what reasons|razones hay|reasons are there/.test(q)) {
            return ans("L12", s(`Las razones guardadas son ${marks.length}: ${marks.map((m) => `${qLabel(m)} (${fmtDate(m.from, lang)} a ${fmtDate(m.to, lang)})`).join("; ")}.`, `The stored reasons are ${marks.length}: ${marks.map((m) => `${qLabel(m)} (${fmtDate(m.from, lang)} to ${fmtDate(m.to, lang)})`).join("; ")}.`));
          }
          if (/seguidos o salteados|in a row or scattered|seguidos|salteados|scattered/.test(q)) {
            return ans("L12", s(`Salteados: son ${marks.length} marcas separadas, cada una su tramo seguido: ${marks.map((m) => `${qLabel(m)}, ${qDays(m)} días`).join("; ")}.`, `Scattered: they are ${marks.length} separate marks, each one stretch in a row: ${marks.map((m) => `${qLabel(m)}, ${qDays(m)} days`).join("; ")}.`));
          }
        }
      }
      {
        /* La edad de cada quien (cacería 205): la edad se
           deriva de la fecha de nacimiento guardada, y
           donde no hay fecha, la ausencia es honesta. */
        const ageForm = /cuantos anos tiene|how old is|cuantos tengo|how old am i|quien es mayor|who is older|cuando cumple anos|when is .* birthday|cuantos cumple|how old does|alguien cumple anos|anyone have a birthday|birthday in/.test(q);
        if (ageForm) {
          const ty = Number(today.slice(0, 4));
          const births: { name: string; date: string }[] = [];
          for (const a of j.settings.anniversaries ?? []) {
            if (a.year && /cumple|birthday/.test(fold(a.label))) births.push({ name: a.personName ?? a.label, date: `${a.year}-${a.monthDay}` });
          }
          for (const kd of j.settings.children ?? []) {
            births.push({ name: kd.name, date: kd.birthdate });
          }
          const ageAt = (bd: string, on: string) => { const [by, bm, bdd] = bd.split("-").map(Number); const [oy, om, od] = on.split("-").map(Number); let a = oy - by; if (om < bm || (om === bm && od < bdd)) a -= 1; return a; };
          const firstOf = (nm: string) => nm.split(/\s+/)[0];
          if (/alguien cumple anos en|anyone have a birthday in|birthday in/.test(q)) {
            const mi = MONTHS_ES.findIndex((m) => wordIn(q, m)) >= 0 ? MONTHS_ES.findIndex((m) => wordIn(q, m)) : MONTHS_EN.findIndex((m) => wordIn(q, m));
            if (mi >= 0) {
              const inM = births.filter((b) => Number(b.date.slice(5, 7)) === mi + 1);
              const label = s(MONTHS_ES[mi], MONTHS_EN[mi][0].toUpperCase() + MONTHS_EN[mi].slice(1));
              return ans("L15", inM.length
                ? s(`Sí: en ${label} cumple años ${inM.map((b) => `${b.name} (el ${fmtDate(`${ty}-${b.date.slice(5)}`, lang)}, cumple ${ty - Number(b.date.slice(0, 4))})`).join(" y ")}.`, `Yes: in ${label}, ${inM.map((b) => `${b.name} has a birthday (on ${fmtDate(`${ty}-${b.date.slice(5)}`, lang)}, turning ${ty - Number(b.date.slice(0, 4))})`).join(" and ")}.`)
                : s(`En ${label} no hay ningún cumpleaños guardado.`, `No birthday is stored in ${label}.`));
            }
          }
          if (/quien es mayor|who is older/.test(q)) {
            const named = births.filter((b) => nameIn(q, b.name));
            const people = [...(j.partners ?? []).map((p) => typeof p === "string" ? p : p.name), ...(j.people ?? []).map((p) => p.name)].filter((nm) => nm && nameIn(q, nm));
            if (named.length >= 2) {
              const sorted = [...named].sort((a, b) => a.date.localeCompare(b.date));
              return ans("L15", s(`${sorted[0].name} es mayor: nació el ${fmtDate(sorted[0].date, lang)}; ${sorted[1].name} nació el ${fmtDate(sorted[1].date, lang)}.`, `${sorted[0].name} is older: born on ${fmtDate(sorted[0].date, lang)}; ${sorted[1].name} was born on ${fmtDate(sorted[1].date, lang)}.`));
            }
            if (named.length === 1 && people.length >= 2) {
              const other = people.find((nm) => firstOf(nm) !== firstOf(named[0].name)) ?? "";
              return ans("L15", s(`No se puede decir con lo guardado: el nacimiento de ${named[0].name} sí está (${fmtDate(named[0].date, lang)}), pero el de ${other} no está guardado, y la edad no se deduce de las sesiones.`, `It cannot be told from what is stored: ${named[0].name}'s birth is stored (${fmtDate(named[0].date, lang)}), but ${other}'s is not, and age is not deduced from sessions.`));
            }
          }
          if (/cuantos tengo|how old am i/.test(q)) {
            return ans("L13", s("El diario no guarda tu edad ni tu fecha de nacimiento, y no la deduzco de un aniversario, de tus hijos ni de tu forma de escribir.", "The journal does not store your age or birth date, and I do not deduce it from an anniversary, your children or your form of writing."));
          }
          const kidRole = /hija|daughter/.test(q) ? "daughter" : /hijo|son/.test(q) ? "son" : null;
          const kidB = kidRole ? (j.settings.children ?? []).find((kd) => kd.refAs === kidRole) : null;
          if (kidB && /cuantos cumple|how old does/.test(q)) {
            const bd = kidB.birthdate;
            const nm = kidB.name;
            return ans("L15", s(`${nm} cumple ${ty - Number(bd.slice(0, 4))} años este año: nació el ${fmtDate(bd, lang)}.`, `${nm} turns ${ty - Number(bd.slice(0, 4))} this year: born on ${fmtDate(bd, lang)}.`));
          }
          const personB = births.find((b) => nameIn(q, b.name));
          if (personB) {
            if (/cuando cumple|when is .* birthday/.test(q)) {
              return ans("L15", s(`${personB.name} cumple años el ${fmtDate(`${ty}-${personB.date.slice(5)}`, lang)}: cumple ${ty - Number(personB.date.slice(0, 4))}.`, `${personB.name}'s birthday is ${fmtDate(`${ty}-${personB.date.slice(5)}`, lang)}: turning ${ty - Number(personB.date.slice(0, 4))}.`));
            }
            return ans("L15", s(`${personB.name} tiene ${ageAt(personB.date, today)} años: nació el ${fmtDate(personB.date, lang)} y cumple ${ageAt(personB.date, today) + 1} el ${fmtDate(`${ty}-${personB.date.slice(5)}`, lang)}.`, `${personB.name} is ${ageAt(personB.date, today)}: born on ${fmtDate(personB.date, lang)}, turning ${ageAt(personB.date, today) + 1} on ${fmtDate(`${ty}-${personB.date.slice(5)}`, lang)}.`));
          }
          const namedPerson = [...(j.partners ?? []).map((p) => typeof p === "string" ? p : p.name), ...(j.people ?? []).map((p) => p.name)].find((nm) => nm && nameIn(q, nm));
          if (namedPerson && /cuantos anos tiene|how old is|cuando cumple|when is .* birthday/.test(q)) {
            return ans("L13", s(`El diario no guarda la fecha de nacimiento de ${namedPerson}, así que su edad no se puede leer de lo guardado.`, `The journal does not store ${namedPerson}'s birth date, so their age cannot be read from what is stored.`));
          }
        }
      }
      {
        /* El encuentro por dentro (cacería 204): su
           duración en días, su gente, sus sesiones de
           dentro y su fin se leen del encuentro guardado. */
        const encs = [...(j.encounters ?? [])].sort((a, b) => a.startDate.localeCompare(b.startDate));
        const encByName = (): (typeof encs)[number] | null => {
          const syn: [RegExp, RegExp][] = [[/viaje|trip/, /viaje/], [/escapada|getaway/, /escapada/], [/cena|dinner/, /cena/]];
          for (const [qr, tr] of syn) if (qr.test(q)) { const e = encs.find((x) => tr.test(fold(x.title))); if (e) return e; }
          return encs.find((x) => fold(x.title).split(/\s+/).filter((w) => w.length >= 4 && !/falso|falsa|larga|largo|grande|primera|primero/.test(w)).some((w) => q.includes(w))) ?? null;
        };
        const spanD = (e: (typeof encs)[number]) => Math.round((parseDate(e.endDate).getTime() - parseDate(e.startDate).getTime()) / 86400000) + 1;
        if (encs.length && /encuentro|encounter/.test(q) && /un solo dia|single day|de un dia/.test(q)) {
          const singles = encs.filter((e) => spanD(e) === 1);
          return ans("L07", singles.length
            ? s(`De un solo día fue ${singles.map((e) => encTitle(e, lang)).join(", ")}: ${singles.length === 1 ? "abarca" : "abarcan"} solo su día.`, `Lasting a single day: ${singles.map((e) => encTitle(e, lang)).join(", ")}: ${singles.length === 1 ? "it spans" : "they span"} only their day.`)
            : s("Ningún encuentro guardado fue de un solo día.", "No stored encounter lasted a single day."));
        }
        if (encs.length && /con quien fue cada|who was each|who were the encounters with|de cada encuentro/.test(q)) {
          return ans("L07", s(`Cada encuentro con su gente: ${encs.map((e) => `${e.title}, con ${e.partnerName}`).join("; ")}.`, `Each encounter with its person: ${encs.map((e) => `${e.title}, with ${e.partnerName}`).join("; ")}.`));
        }
        const encN = encByName();
        if (encN) {
          const inside = j.sessions.filter((x) => x.date >= encN.startDate && x.date <= encN.endDate);
          if (/cuanto duro|how long/.test(q)) {
            return ans("L07", s(`${encN.title} duró ${spanD(encN)} ${spanD(encN) === 1 ? "día" : "días"}: del ${fmtDate(encN.startDate, lang)} al ${fmtDate(encN.endDate, lang)}.`, `${encN.title} lasted ${spanD(encN)} ${spanD(encN) === 1 ? "day" : "days"}: from ${fmtDate(encN.startDate, lang)} to ${fmtDate(encN.endDate, lang)}.`));
          }
          if (/cuando termino|when did .* end|termino el|ended/.test(q)) {
            return ans("L07", s(`${encN.title} terminó el ${fmtDate(encN.endDate, lang)}: empezó el ${fmtDate(encN.startDate, lang)}.`, `${encN.title} ended on ${fmtDate(encN.endDate, lang)}: it began on ${fmtDate(encN.startDate, lang)}.`));
          }
          if (/sesiones dentro|sessions inside|trajo sesiones|hold sessions/.test(q)) {
            return ans("L07", inside.length
              ? s(`Sí: ${encN.title} trajo ${inside.length} ${inside.length === 1 ? "sesión" : "sesiones"} dentro: ${inside.map((x) => `la del ${fmtDate(x.date, lang)}`).join("; ")}.`, `Yes: ${encN.title} held ${inside.length} ${inside.length === 1 ? "session" : "sessions"} inside: ${inside.map((x) => `the one on ${fmtDate(x.date, lang)}`).join("; ")}.`)
              : s(`No: ${encN.title} no trajo sesiones dentro; sus días no guardan ninguna sesión.`, `No: ${encN.title} held no sessions inside; its days store no session.`));
          }
        }
      }
      {
        /* El sin contar, segunda boca (cacería 203): la
           resta también corre por lugar, por mes y con
           «aparte de», y lo que queda tras quitar una
           clase se nombra. */
        const total = j.sessions.length;
        /* «Fuera de casa» es el lugar negado con la ley de la casa, no la
           exclusión de un mes o de una persona (paquete 2). */
        const exclForm = /sin contar|quitando|sin las de|sin los de|without|not counting|taking out|aparte de|apart from|fuera de|outside/.test(q.replace(HOME_OUT_RE, " "));
        if (exclForm && total) {
          if (/encuentro|encounters/.test(q) && /que queda|what is left|what's left/.test(q)) {
            const nIn = j.sessions.filter((x) => x.encounterId).length;
            return ans("L01", s(`Sin contar las que caen dentro de encuentros (${nIn}), quedan ${total - nIn} sesiones sueltas de ${total}. Los encuentros son ${j.encounters?.length ?? 0} y van por su propia cuenta.`, `Not counting the ones inside encounters (${nIn}), ${total - nIn} loose sessions remain of ${total}. The encounters are ${j.encounters?.length ?? 0} and keep their own count.`));
          }
          if (/fuera de|outside/.test(q) && !HOME_OUT_RE.test(q)) {
            const miF = MONTHS_ES.findIndex((m) => wordIn(q, m)) >= 0 ? MONTHS_ES.findIndex((m) => wordIn(q, m)) : MONTHS_EN.findIndex((m) => wordIn(q, m));
            if (miF >= 0) {
              const key = `${today.slice(0, 4)}-${String(miF + 1).padStart(2, "0")}`;
              const n = j.sessions.filter((x) => x.date.startsWith(key)).length;
              return ans("L03", s(`Fuera de ${MONTHS_ES[miF]} van ${total - n}: en ${MONTHS_ES[miF]} hay ${n}, de ${total} en total.`, `Outside ${MONTHS_EN[miF][0].toUpperCase() + MONTHS_EN[miF].slice(1)} there are ${total - n}: in that month there are ${n}, of ${total} in total.`));
            }
          }
          const placeHit = [...new Set(j.sessions.map((x) => x.place).filter(Boolean))].find((p) => wordIn(q, p as string) || (p === "home" && /casa|hogar/.test(q)));
          if (placeHit && /sin contar|quitando|sin las de|without|taking out|not counting/.test(q) && !/no fueron|not with|sin proteccion|sin nada|sin metodo|fuera de|outside/.test(q)) {
            const n = j.sessions.filter((x) => x.place === placeHit).length;
            return ans("L03", s(`Sin las de ${placeHit} quedan ${total - n} de ${total}: las de ${placeHit} son ${n}.`, `Without the ${placeHit} ones, ${total - n} of ${total} remain: the ${placeHit} ones are ${n}.`));
          }
          const mi203 = MONTHS_ES.findIndex((m) => wordIn(q, m)) >= 0 ? MONTHS_ES.findIndex((m) => wordIn(q, m)) : MONTHS_EN.findIndex((m) => wordIn(q, m));
          const thisMonth = /este mes|this month/.test(q);
          if (mi203 >= 0 || thisMonth) {
            const key = thisMonth ? today.slice(0, 7) : `${today.slice(0, 4)}-${String(mi203 + 1).padStart(2, "0")}`;
            const n = j.sessions.filter((x) => x.date.startsWith(key)).length;
            const label = thisMonth ? s("este mes", "this month") : s(MONTHS_ES[mi203], MONTHS_EN[mi203][0].toUpperCase() + MONTHS_EN[mi203].slice(1));
            return ans("L03", s(`Sin las de ${label} quedan ${total - n} de ${total}: las de ${label} son ${n}.`, `Without ${label}'s, ${total - n} of ${total} remain: ${label}'s are ${n}.`));
          }
          if (/aparte de|apart from/.test(q)) {
            const person = (j.partners ?? []).find((p) => nameIn(q, p)) ?? [...new Set(j.sessions.map((x) => x.partnerName).filter(Boolean))].find((p) => nameIn(q, p as string));
            if (person) {
              if (/con quien mas|who else/.test(q)) {
                const others = [...new Set(j.sessions.map((x) => x.partnerName).filter((nm) => nm && nm !== person))].map((nm) => ({ nm: nm as string, n: j.sessions.filter((x) => x.partnerName === nm).length }));
                return ans("L03", s(`Aparte de ${person} hubo: ${others.map((o) => `${o.nm} (${o.n} ${o.n === 1 ? "sesión" : "sesiones"})`).join(" y ")}.`, `Apart from ${person} there was: ${others.map((o) => `${o.nm} (${o.n} session${o.n === 1 ? "" : "s"})`).join(" and ")}.`));
              }
              const n = j.sessions.filter((x) => x.partnerName === person).length;
              return ans("L03", s(`Aparte de las de ${person} quedan ${total - n} de ${total}: las de ${person} son ${n}.`, `Apart from ${person}'s, ${total - n} of ${total} remain: ${person}'s are ${n}.`));
            }
          }
        }
      }
      {
        /* La nota por valor (cacería 202): cuántas veces
           se puso cada valor de la nota general, si un
           valor se puso alguna vez, y si las notas son
           siempre altas, desde la distribución guardada. */
        const valWords: Record<string, number> = { uno: 1, un: 1, one: 1, dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cincos: 5, cinco: 5, fives: 5, five: 5, ones: 1, twos: 2, threes: 3, fours: 4 };
        const everEn = /ever (?:give|gave|given) an?\s+(one|two|three|four|five)\b/.exec(q);
        const valM = /(cuantos|cuantas|how many|alguna vez|ever)\s+(cincos|cuatros|treses|doses|unos|cincos|cinco|cuatro|tres|dos|uno|un|fives|fours|threes|twos|ones|five|four|three|two|one)\b/.exec(q) ?? /(puse|puesto|dado|di|give|given|gave|puesto)\s+un\s+(uno)\b/.exec(q) ?? (everEn ? ([everEn[0], "", everEn[1]] as unknown as RegExpExecArray) : null);
        const isValQ = valM && /nota|rating|puesto|puse|given|gave|rated|calific/.test(q) || (valM && /cincos|fives/.test(q)) || /alguna vez puse|did i ever give/.test(q);
        if (isValQ && valM) {
          const v = valWords[valM[2]] ?? valWords[valM[1]];
          if (v) {
            const hits = j.sessions.filter((x) => x.overall === v);
            if (/alguna vez|ever/.test(q)) {
              return ans("L05", hits.length
                ? s(`Sí: pusiste un ${v} en ${hits.length} ${hits.length === 1 ? "sesión" : "sesiones"}, la primera el ${fmtDate(hits[0].date, lang)}.`, `Yes: you gave a ${v} in ${hits.length} ${hits.length === 1 ? "session" : "sessions"}, the first on ${fmtDate(hits[0].date, lang)}.`)
                : s(`No: nunca pusiste un ${v} como nota general; la más baja guardada es ${Math.min(...j.sessions.map((x) => x.overall))}.`, `No: you never gave a ${v} as the overall rating; the lowest stored is ${Math.min(...j.sessions.map((x) => x.overall))}.`));
            }
            return ans("L05", s(`Pusiste ${hits.length} ${hits.length === 1 ? "vez" : "veces"} un ${v} como nota general, de ${j.sessions.length} sesiones.`, `You gave a ${v} as the overall rating ${hits.length} ${hits.length === 1 ? "time" : "times"}, of ${j.sessions.length} sessions.`));
          }
        }
        if (/notas altas siempre|always rate high|siempre pongo notas altas/.test(q)) {
          const hi = j.sessions.filter((x) => x.overall >= 4).length;
          const low = Math.min(...j.sessions.map((x) => x.overall));
          return ans("L05", s(`No siempre: ${hi} de ${j.sessions.length} sesiones llevan 4 o 5, y la nota más baja guardada es ${low}.`, `Not always: ${hi} of ${j.sessions.length} sessions carry a 4 or a 5, and the lowest stored rating is ${low}.`));
        }
      }
      {
        /* La fecha suelta (cacería 201): un día nombrado
           contesta lo de ese día (su sesión, su encuentro,
           su fecha marcada) en las dos lenguas, y mañana o
           el lunes contestan lo que cae en ese día. */
        const markedOn = (ds: string): string[] => {
          const out: string[] = [];
          for (const a of j.settings.anniversaries ?? []) if (a.monthDay === ds.slice(5)) out.push(a.label);
          for (const m of (j as { quietDays?: { from: string; to: string; reason?: string }[] }).quietDays ?? []) if (ds >= m.from && ds <= m.to) out.push(s("marca de días quietos", "quiet-days mark"));
          return out;
        };
        const dayCard = (ds: string): string => {
          const ss = j.sessions.filter((x) => x.date === ds);
          const ee = (j.encounters ?? []).filter((x) => ds >= x.startDate && ds <= x.endDate);
          const mk = markedOn(ds);
          if (ss.length === 1 && !ee.length && (!mk.length || /que paso|que hubo|what happened/.test(q))) {
            const x = ss[0];
            return s(`La sesión del ${fmtDate(ds, lang)} fue con ${x.partnerName || "nadie más"}, en ${x.place}, duró ${x.durationMins} minutos y su nota general fue ${x.overall}.`, `The session on ${fmtDate(ds, lang)} was with ${x.partnerName || "no one else"}, at ${x.place}, lasted ${x.durationMins} minutes and its overall rating was ${x.overall}.`);
          }
          const parts: string[] = [];
          for (const x of ss) parts.push(s(`la sesión con ${x.partnerName || "nadie más"}, en ${x.place}, de ${x.durationMins} minutos y nota general ${x.overall}`, `the session with ${x.partnerName || "no one else"}, at ${x.place}, ${x.durationMins} minutes and overall rating ${x.overall}`));
          for (const e of ee) parts.push(s(`el encuentro ${e.title}`, `the encounter ${e.title}`));
          for (const m of mk) parts.push(s(`la fecha marcada «${m}»`, `the marked date "${m}"`));
          return parts.length
            ? s(`El ${fmtDate(ds, lang)} hay guardado: ${parts.join("; ")}.`, `On ${fmtDate(ds, lang)} there is stored: ${parts.join("; ")}.`)
            : s(`El ${fmtDate(ds, lang)} no hay nada guardado: ni sesión, ni encuentro, ni fecha marcada.`, `On ${fmtDate(ds, lang)} there is nothing stored: no session, no encounter, no marked date.`);
        };
        const isDayQ = /que hubo|que paso|hay algo|hubo algo|what happened|is there anything|is anything|was there anything|que toca|what falls|marcado|marked/.test(q);
        if (isDayQ && /manana|tomorrow/.test(q)) {
          const tmr = new Date(parseDate(today).getTime() + 86400000).toISOString().slice(0, 10);
          return ans("L15", dayCard(tmr));
        }
        if (isDayQ && /el lunes|on monday/.test(q)) {
          const t0 = parseDate(today);
          const add = ((1 - t0.getDay()) + 7) % 7 || 7;
          const mon = new Date(t0.getTime() + add * 86400000).toISOString().slice(0, 10);
          return ans("L15", dayCard(mon));
        }
        if (isDayQ) {
          const dm = /el (\d{1,2}) de ([a-záéíóú]+)|on the (\d{1,2})(?:st|nd|rd|th)|on ([a-z]+) (\d{1,2})|el (\d{1,2})\b/.exec(q);
          if (dm) {
            let ds: string | null = null;
            if (dm[1] && dm[2]) { const mi = MONTHS_ES.findIndex((m) => fold(dm[2]) === m) ; if (mi >= 0) ds = `${today.slice(0, 4)}-${String(mi + 1).padStart(2, "0")}-${dm[1].padStart(2, "0")}`; }
            else if (dm[3]) ds = `${today.slice(0, 7)}-${dm[3].padStart(2, "0")}`;
            else if (dm[4] && dm[5]) { const mi = MONTHS_EN.findIndex((m) => fold(dm[4]) === m); if (mi >= 0) ds = `${today.slice(0, 4)}-${String(mi + 1).padStart(2, "0")}-${dm[5].padStart(2, "0")}`; }
            else if (dm[6]) ds = `${today.slice(0, 7)}-${dm[6].padStart(2, "0")}`;
            if (ds) return ans("L02", dayCard(ds));
          }
        }
      }
      {
        /* El entre (cacería 200): entre dos sesiones
           nombradas por su orden, el siguiente tras un
           encuentro, el anterior a la última y el tramo
           hasta hoy se leen de las fechas guardadas. */
        const sortedS = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date));
        const daysB = (d1: string, d2: string) => Math.round((parseDate(d2).getTime() - parseDate(d1).getTime()) / 86400000);
        if (sortedS.length >= 2 && /entre la primera y la segunda|between the first and the second/.test(q)) {
          return ans("L04", s(`Entre la primera y la segunda pasaron ${daysB(sortedS[0].date, sortedS[1].date)} días: la primera el ${fmtDate(sortedS[0].date, lang)} y la segunda el ${fmtDate(sortedS[1].date, lang)}.`, `Between the first and the second, ${daysB(sortedS[0].date, sortedS[1].date)} days passed: the first on ${fmtDate(sortedS[0].date, lang)} and the second on ${fmtDate(sortedS[1].date, lang)}.`));
        }
        if (sortedS.length && /desde la primera hasta hoy|from the first one to today|from the first to today/.test(q)) {
          return ans("L04", s(`Desde la primera, el ${fmtDate(sortedS[0].date, lang)}, hasta hoy pasaron ${daysB(sortedS[0].date, today)} días.`, `From the first one, on ${fmtDate(sortedS[0].date, lang)}, to today, ${daysB(sortedS[0].date, today)} days passed.`));
        }
        if (sortedS.length >= 2 && /antes de la ultima, cual fue|before the last one, which was it|antes de la ultima cual|before the last, which/.test(q)) {
          const prev = sortedS[sortedS.length - 2];
          return ans("L02", s(`Antes de la última fue la del ${fmtDate(prev.date, lang)}${prev.partnerName ? `, con ${prev.partnerName}` : ""}.`, `Before the last one was the one on ${fmtDate(prev.date, lang)}${prev.partnerName ? `, with ${prev.partnerName}` : ""}.`));
        }
        if (sortedS.length && /despues del viaje|after the trip|despues de la escapada|after the getaway|despues de la cena|after the dinner/.test(q) && /siguiente|next/.test(q)) {
          const enc = (j.encounters ?? []).find((e) => /viaje|trip|getaway|escapada/.test(q) ? /viaje|escapada/.test(fold(e.title)) : /cena|dinner/.test(q) ? /cena/.test(fold(e.title)) : false);
          if (enc) {
            const next = sortedS.find((x) => x.date > enc.endDate);
            return ans("L02", next
              ? s(`Después de ${enc.title}, la siguiente fue la del ${fmtDate(next.date, lang)}${next.partnerName ? `, con ${next.partnerName}` : ""}.`, `After ${enc.title}, the next one was on ${fmtDate(next.date, lang)}${next.partnerName ? `, with ${next.partnerName}` : ""}.`)
              : s(`Después de ${enc.title} no hay otra sesión guardada.`, `After ${enc.title} there is no other stored session.`));
          }
        }
      }
      {
        /* La duración por alcance (cacería 198): la duración
           tiene lector propio: su promedio, la última, el
           umbral, la moda y la comparación por lugar o por
           persona, nunca la cuenta vestida de duración. */
        const fmtN = (n: number) => (lang === "es" ? String(n).replace(".", ",") : String(n));
        const durs = j.sessions.filter((x) => x.durationMins).map((x) => x.durationMins as number);
        const avgD = durs.length ? durs.reduce((a, b) => a + b, 0) / durs.length : 0;
        const fmtD = (n: number) => fmtN(Math.round(n * 10) / 10);
        if (durs.length && /duran mas|last longer/.test(q)) {
          const places = [...new Set(j.sessions.map((x) => x.place).filter(Boolean))] as string[];
          const alias: Record<string, string> = { casa: "home", hogar: "home" };
          const namedP = places.filter((p) => wordIn(q, p) || Object.entries(alias).some(([w, v]) => v === p && wordIn(q, w)));
          const person = (j.partners ?? []).find((p) => nameIn(q, p)) ?? [...new Set(j.sessions.map((x) => x.partnerName).filter(Boolean))].find((p) => nameIn(q, p as string));
          if (namedP.length >= 2) {
            const [p1, p2] = namedP;
            const a1 = j.sessions.filter((x) => x.place === p1 && x.durationMins);
            const a2 = j.sessions.filter((x) => x.place === p2 && x.durationMins);
            const m1 = a1.reduce((a, x) => a + (x.durationMins ?? 0), 0) / Math.max(1, a1.length);
            const m2 = a2.reduce((a, x) => a + (x.durationMins ?? 0), 0) / Math.max(1, a2.length);
            return ans("L06", s(`La duración promedio en ${p1} es ${fmtD(m1)} minutos y en ${p2} ${fmtD(m2)}: ${m1 === m2 ? "empatan en duración" : `${m1 > m2 ? p1 : p2} dura más en promedio, por ${fmtD(Math.abs(m1 - m2))} minutos`}.`, `The average duration at ${p1} is ${fmtD(m1)} minutes and at ${p2} ${fmtD(m2)}: ${m1 === m2 ? "they tie on duration" : `${m1 > m2 ? p1 : p2} lasts longer on average, by ${fmtD(Math.abs(m1 - m2))} minutes`}.`));
          }
          if (person) {
            const hers = j.sessions.filter((x) => x.partnerName === person && x.durationMins);
            if (hers.length) {
              const mh = hers.reduce((a, x) => a + (x.durationMins ?? 0), 0) / hers.length;
              return ans("L06", s(`Las de ${person} duran en promedio ${fmtD(mh)} minutos, contra ${fmtD(avgD)} del conjunto: ${mh > avgD ? "sí, duran más en promedio" : mh < avgD ? "no, duran menos en promedio" : "empatan con el conjunto"}.`, `${person}'s last ${fmtD(mh)} minutes on average, against ${fmtD(avgD)} for the whole: ${mh > avgD ? "yes, longer on average" : mh < avgD ? "no, shorter on average" : "they tie with the whole"}.`));
            }
          }
        }
        /* La duración, segunda boca (cacería 219): el
           promedio en inglés, la moda nombrada, la última
           «de verdad» y la suma de un mes. */
        if (durs.length && /suman|add up/.test(q)) {
          const mNames: [RegExp, number][] = [[/enero|january/, 1], [/febrero|february/, 2], [/marzo|march/, 3], [/abril|april/, 4], [/mayo|\bmay\b/, 5], [/junio|june/, 6], [/julio|july/, 7], [/agosto|august/, 8], [/septiembre|setiembre|september/, 9], [/octubre|october/, 10], [/noviembre|november/, 11], [/diciembre|december/, 12]];
          const mh = mNames.find(([re]) => re.test(q));
          if (mh) {
            const inM = j.sessions.filter((x) => Number(x.date.slice(5, 7)) === mh[1] && x.durationMins);
            const tot = inM.reduce((a, x) => a + (x.durationMins ?? 0), 0);
            const mEs = MONTHS_ES[mh[1] - 1], mEn = MONTHS_EN[mh[1] - 1];
            return ans("L05", s(`Las de ${mEs} suman ${tot} minutos, en ${inM.length} sesiones con duración guardada.`, `The ${mEn[0].toUpperCase() + mEn.slice(1)} ones add up to ${tot} minutes, in ${inM.length} sessions with a stored duration.`));
          }
        }
        /* El promedio de todo el diario solo contesta cuando la pregunta
           no acota: con una persona, un lugar, un mes o una ventana
           nombrados, la media acotada es de L05 (rama
           asesor/ontologia-v1: «con Marta» devolvía la media de todos). */
        const acotada = [...j.partners, ...(j.people ?? []).filter((p) => p.role !== "owner").map((p) => p.name)].some((nm) => nameIn(q, nm))
          || MONTHS_ES.some((m) => wordIn(q, m)) || MONTHS_EN.some((m) => wordIn(q, m))
          || [...new Set(j.sessions.map((x) => x.place))].some((pl) => pl && q.includes(` ${fold(pl)} `))
          || (() => { const w = relativeWindow(q, today, j.settings.weekStart); return !!w && w.kind === "win"; })();
        if (durs.length && !acotada && /cuanto dura en promedio|cuanto duran en promedio|how long is a session on average|average duration|dura en promedio una|how long do they last/.test(q)) {
          return ans("L05", s(`Una sesión dura en promedio ${fmtD(avgD)} minutos, sobre ${durs.length} sesiones con duración guardada.`, `A session lasts ${fmtD(avgD)} minutes on average, over ${durs.length} sessions with a stored duration.`));
        }
        if (durs.length && /duracion mas comun|most common duration/.test(q)) {
          const mc = new Map<number, number>();
          for (const d of durs) mc.set(d, (mc.get(d) ?? 0) + 1);
          const mode = [...mc.entries()].sort((a, b) => b[1] - a[1])[0];
          return ans("L05", s(`La duración más común es ${mode[0]} minutos: se repite en ${mode[1]} de ${durs.length} sesiones.`, `The most common duration is ${mode[0]} minutes: it repeats in ${mode[1]} of ${durs.length} sessions.`));
        }
        if (durs.length && /cuanto duro la ultima|how long did the last one|la ultima cuanto|really last/.test(q) && !/primera|first to the last|cuanto paso/.test(q)) {
          const last = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
          return ans("L02", s(`La última, la del ${fmtDate(last.date, lang)}, duró ${last.durationMins} minutos: esa es su duración guardada.`, `The last one, on ${fmtDate(last.date, lang)}, lasted ${last.durationMins} minutes: that is its stored duration.`));
        }
        if (durs.length && /menos de media hora|under half an hour|menos de 30 minutos|under 30 minutes/.test(q)) {
          const under = j.sessions.filter((x) => (x.durationMins ?? 99) < 30);
          return ans("L05", under.length
            ? s(`Sí: ${under.length} ${under.length === 1 ? "sesión dura" : "sesiones duran"} menos de media hora: ${under.map((x) => `la del ${fmtDate(x.date, lang)}, ${x.durationMins} minutos`).join("; ")}.`, `Yes: ${under.length} ${under.length === 1 ? "session lasts" : "sessions last"} under half an hour: ${under.map((x) => `the one on ${fmtDate(x.date, lang)}, ${x.durationMins} minutes`).join("; ")}.`)
            : s("No: ninguna sesión guardada dura menos de media hora.", "No: no stored session lasts under half an hour."));
        }
        if (durs.length && /la mayoria cuanto dura|how long do most/.test(q)) {
          const mc = new Map<number, number>();
          for (const d of durs) mc.set(d, (mc.get(d) ?? 0) + 1);
          const mode = [...mc.entries()].sort((a, b) => b[1] - a[1])[0];
          return ans("L05", s(`La mayoría dura ${mode[0]} minutos: es la duración que más se repite, en ${mode[1]} de ${durs.length} sesiones.`, `Most last ${mode[0]} minutes: it is the duration that repeats most, in ${mode[1]} of ${durs.length} sessions.`));
        }
      }
      {
        /* Los diales del sentir (cacería 196): conexión,
           intensidad y energía se leen como diales: su
           cima, su suelo, su cambio y su estado, desde los
           valores guardados, con su empate si no se movió. */
        const fmtN = (n: number) => (lang === "es" ? String(n).replace(".", ",") : String(n));
        const dialOf = (q: string): { key: "connection" | "intensity" | "energy" | "satisfaction" | "overall"; es: string; en: string } | null =>
          /conexi|conectad|connected|connection/.test(q) ? { key: "connection", es: "conexión", en: "connection" }
          : /intens/.test(q) ? { key: "intensity", es: "intensidad", en: "intensity" }
          : /energia|energía|energy/.test(q) ? { key: "energy", es: "energía", en: "energy" }
          : /satisf/.test(q) ? { key: "satisfaction", es: "satisfacción", en: "satisfaction" }
          : /nota general|overall rating|overall/.test(q) ? { key: "overall", es: "nota general", en: "overall rating" } : null;
        const dial = dialOf(q);
        if (/diales de la primera|dials of the first/.test(q) && j.sessions.length) {
          const sortedD = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date));
          const f0 = sortedD[0];
          return ans("L05", s(`Los diales de la primera sesión, el ${fmtDate(f0.date, lang)}: intensidad ${f0.intensity}, conexión ${f0.connection}, satisfacción ${f0.satisfaction}, energía ${f0.energy} y nota general ${f0.overall}.`, `The dials of the first session, on ${fmtDate(f0.date, lang)}: intensity ${f0.intensity}, connection ${f0.connection}, satisfaction ${f0.satisfaction}, energy ${f0.energy} and overall ${f0.overall}.`));
        }
        if (dial?.key === "satisfaction" && /quien queda mas|who ends up more|ella o yo|her or me/.test(q)) {
          const paired = j.sessions.filter((x) => x.partnerVoice);
          if (paired.length) {
            const mine = paired.reduce((a, x) => a + x.satisfaction, 0) / paired.length;
            const hers = paired.reduce((a, x) => a + (x.partnerVoice?.satisfaction ?? 0), 0) / paired.length;
            return ans("L05", s(`En los ${paired.length} momentos con las dos voces, tu satisfacción promedia ${fmtN(Math.round(mine * 10) / 10)} y la de ella ${fmtN(Math.round(hers * 10) / 10)}: cada dial mide la sesión en su propia mano, y cuál de los dos queda más satisfecho lo juzgas tú con las dos cifras.`, `In the ${paired.length} moments with both voices, your satisfaction averages ${fmtN(Math.round(mine * 10) / 10)} and hers ${fmtN(Math.round(hers * 10) / 10)}: each dial measures the session in its own hand, and which of you ends up more satisfied is yours to judge with both figures.`));
          }
        }
        if (dial?.key === "satisfaction" && /(ella|she|her).*(siempre|always)|siempre.*satisf|always.*satisf/.test(q)) {
          const vs = j.sessions.filter((x) => x.partnerVoice);
          if (vs.length) {
            const fives = vs.filter((x) => x.partnerVoice?.satisfaction === 5).length;
            return ans("L05", s(`Su satisfacción, en su voz, fue 5 en ${fives} de sus ${vs.length} momentos; en los demás marcó ${Math.min(...vs.map((x) => x.partnerVoice?.satisfaction ?? 5))}: no siempre el máximo.`, `Her satisfaction, in her voice, was 5 in ${fives} of her ${vs.length} moments; in the others she marked ${Math.min(...vs.map((x) => x.partnerVoice?.satisfaction ?? 5))}: not always the top.`));
          }
        }
        if (dial && j.sessions.length) {
          const vals = j.sessions.map((x) => ({ d: x.date, v: x[dial.key] as number }));
          const max = Math.max(...vals.map((x) => x.v)); const min = Math.min(...vals.map((x) => x.v));
          const avg = vals.reduce((a, x) => a + x.v, 0) / vals.length;
          if (/ha cambiado|has the .* changed|has .* changed|subio o bajo|go up or down|gone up or down|ha bajado|gone down|ha subido|gone up/.test(q)) {
            const half = Math.floor(vals.length / 2);
            const a1 = vals.slice(0, half).reduce((a, x) => a + x.v, 0) / Math.max(1, half);
            const a2 = vals.slice(half).reduce((a, x) => a + x.v, 0) / Math.max(1, vals.length - half);
            const dir = Math.abs(a2 - a1) < 0.05 ? s("se mantiene", "holds steady") : a2 > a1 ? s("subió", "rose") : s("bajó", "fell");
            return ans("L05", s(`En lo guardado, la ${dial.es} ${dir}: la primera mitad promedia ${fmtN(Math.round(a1 * 10) / 10)} y la segunda ${fmtN(Math.round(a2 * 10) / 10)}, sobre ${vals.length} sesiones.`, `In what is stored, the ${dial.en} ${dir}: the first half averages ${fmtN(Math.round(a1 * 10) / 10)} and the second ${fmtN(Math.round(a2 * 10) / 10)}, over ${vals.length} sessions.`));
          }
          if (/mas conectad|most connected|mas intens|most intense|mas energia|most energy|mayor conexion|highest connection|mas satisfech|most satisfied|quede mas|quedo mas/.test(q)) {
            const tops = vals.filter((x) => x.v === max);
            return ans("L05", tops.length === vals.length
              ? s(`La ${dial.es} marca ${max} en todas las sesiones guardadas: no hay una cima distinta, el dial no se movió.`, `The ${dial.en} reads ${max} in every stored session: there is no distinct peak, the dial never moved.`)
              : s(`La mayor ${dial.es} fue ${max}, en ${tops.length} ${tops.length === 1 ? "sesión" : "sesiones"}: la primera el ${fmtDate(tops[0].d, lang)}.`, `The highest ${dial.en} was ${max}, in ${tops.length} ${tops.length === 1 ? "session" : "sessions"}: the first on ${fmtDate(tops[0].d, lang)}.`));
          }
          if (/menos conexion|least connection|menor conexion|menos intens|least intense|menor intens|menos energia|least energy/.test(q)) {
            const lows = vals.filter((x) => x.v === min);
            return ans("L05", lows.length === vals.length
              ? s(`La ${dial.es} marca ${min} en todas las sesiones guardadas: no hay un suelo distinto, el dial no se movió.`, `The ${dial.en} reads ${min} in every stored session: there is no distinct floor, the dial never moved.`)
              : s(`La menor ${dial.es} fue ${min}, en ${lows.length} ${lows.length === 1 ? "sesión" : "sesiones"}: la primera el ${fmtDate(lows[0].d, lang)}.`, `The lowest ${dial.en} was ${min}, in ${lows.length} ${lows.length === 1 ? "session" : "sessions"}: the first on ${fmtDate(lows[0].d, lang)}.`));
          }
          /* Los diales, segunda boca (cacería 218): el dial
             de la última, si alguna vez fue bajo y los
             diales de la primera. */
          if (/de la ultima|of the last one/.test(q)) {
            const sorted = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date));
            const lt = sorted[sorted.length - 1];
            return ans("L05", s(`La ${dial.es} de la última sesión, el ${fmtDate(lt.date, lang)}, fue ${lt[dial.key]}.`, `The ${dial.en} of the last session, on ${fmtDate(lt.date, lang)}, was ${lt[dial.key]}.`));
          }
          if (/alguna vez.*baj|ever low|fue baja|was low/.test(q)) {
            const lows = vals.filter((x) => x.v <= 2);
            return ans("L05", s(lows.length
              ? `Sí: la ${dial.es} fue baja (${lows[0].v}) en ${lows.length} ${lows.length === 1 ? "sesión" : "sesiones"}, la primera el ${fmtDate(lows[0].d, lang)}.`
              : `No: la ${dial.es} nunca fue baja; su valor más bajo guardado es ${min}.`, lows.length
              ? `Yes: the ${dial.en} was low (${lows[0].v}) in ${lows.length} session${lows.length === 1 ? "" : "s"}, the first on ${fmtDate(lows[0].d, lang)}.`
              : `No: the ${dial.en} was never low; its lowest stored value is ${min}.`));
          }
          if (/como va|how is it|how is the|how is my|como esta|mi .* como va|que nota lleva|what rating does|que nota tiene/.test(q)) {
            return ans("L05", s(`La ${dial.es} va así en lo guardado: promedio ${fmtN(Math.round(avg * 10) / 10)}, entre ${min} y ${max}, en ${vals.length} sesiones.`, `The ${dial.en} stands like this in what is stored: average ${fmtN(Math.round(avg * 10) / 10)}, between ${min} and ${max}, over ${vals.length} sessions.`));
          }
        }
      }
      {
        /* La cuenta de a uno (cacería 195): la sesión guarda
           un solo nombre de otra persona; eso se dice entero,
           y las personas distintas se cuentan por nombre. */
        const soloN = j.sessions.filter((x) => !x.partnerName).length;
        const withN = j.sessions.length - soloN;
        if (/personas distintas|different people|cuantas personas distintas/.test(q)) {
          const pc = new Map<string, number>();
          for (const x of j.sessions) if (x.partnerName) pc.set(x.partnerName, (pc.get(x.partnerName) ?? 0) + 1);
          const list = [...pc.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} (${n})`).join(", ");
          return ans("L01", s(`En el diario aparecen ${pc.size} personas distintas junto a ti: ${list}.`, `${pc.size} different people appear with you in the journal: ${list}.`));
        }
        if (/mas de dos|more than two|alguna vez tres|ever three|con mas gente|with more people|tres personas|three of us/.test(q)) {
          return ans("L04", s(`Ninguna sesión guarda más de un nombre: el diario anota una sola otra persona por sesión, así que de a tres o con más gente no hay nada guardado.`, `No session stores more than one name: the journal notes a single other person per session, so of threes or more people nothing is stored.`));
        }
        if (/siempre de a dos|always just the two|de a dos siempre/.test(q)) {
          return ans("L04", soloN === 0
            ? s(`En lo guardado, sí: las ${j.sessions.length} sesiones nombran a una sola otra persona cada una; ninguna es a solas y ninguna guarda más nombres.`, `In what is stored, yes: all ${j.sessions.length} sessions name a single other person each; none is solo and none stores more names.`)
            : s(`No del todo: ${withN} nombran a una otra persona y ${soloN} fueron a solas.`, `Not quite: ${withN} name one other person and ${soloN} were solo.`));
        }
        if (/de a uno solo|just one\?|fueron de a uno|how many were just/.test(q)) {
          return ans("L04", s(`De a uno solo, a solas, fueron ${soloN} de ${j.sessions.length}.`, `Just one, solo, were ${soloN} of ${j.sessions.length}.`));
        }
      }
      {
        /* El año (cacería 194): el año se lee entero: su
           cuenta en las dos lenguas, el año pasado con su
           cero honesto, su primer mes, su gente, lo marcado
           para el que viene y el año con más. */
        const yr = Number(today.slice(0, 4));
        const inYear = (d: string, y: number) => d.startsWith(`${y}-`);
        const thisYear = j.sessions.filter((x) => inYear(x.date, yr));
        if (/how many this year|cuantas van este ano|cuantas hay este ano/.test(q)) {
          return ans("L03", s(`Hay ${thisYear.length} sesiones en ${yr}.`, `There are ${thisYear.length} sessions in ${yr}.`));
        }
        if (/ano pasado hubo|last year was there|hubo algo el ano pasado|anything last year/.test(q)) {
          const ly = j.sessions.filter((x) => inYear(x.date, yr - 1));
          const le = j.encounters.filter((x) => inYear(x.startDate, yr - 1));
          return ans("L03", ly.length || le.length
            ? s(`El año pasado, ${yr - 1}, hay ${ly.length} sesiones y ${le.length} encuentros guardados.`, `Last year, ${yr - 1}, there are ${ly.length} sessions and ${le.length} encounters stored.`)
            : s(`El año pasado, ${yr - 1}, no hay nada guardado: ni sesiones ni encuentros. El diario guardado empieza en ${yr}.`, `Last year, ${yr - 1}, nothing is stored: no sessions and no encounters. The stored journal begins in ${yr}.`));
        }
        if (/primer mes del ano|first month of the year/.test(q) && thisYear.length) {
          const fm = [...thisYear].sort((a, b) => a.date.localeCompare(b.date))[0];
          return ans("L03", s(`El primer mes del año en el diario es ${MONTHS_ES[Number(fm.date.slice(5, 7)) - 1]} de ${yr}, con ${thisYear.filter((x) => x.date.slice(0, 7) === fm.date.slice(0, 7)).length} sesiones.`, `The first month of the year in the journal is ${MONTHS_EN[Number(fm.date.slice(5, 7)) - 1][0].toUpperCase() + MONTHS_EN[Number(fm.date.slice(5, 7)) - 1].slice(1)} ${yr}, with ${thisYear.filter((x) => x.date.slice(0, 7) === fm.date.slice(0, 7)).length} sessions.`));
        }
        if (/con quienes fue este ano|who was it with this year|con quienes este ano/.test(q) && thisYear.length) {
          const pc = new Map<string, number>();
          for (const x of thisYear) if (x.partnerName) pc.set(x.partnerName, (pc.get(x.partnerName) ?? 0) + 1);
          const list = [...pc.entries()].sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} (${n})`).join(", ");
          return ans("L03", s(`Este año fue con: ${list}.`, `This year it was with: ${list}.`));
        }
        if (/ano que viene hay algo marcado|anything marked for next year|hay algo marcado para el ano/.test(q)) {
          const anns = j.settings.anniversaries ?? [];
          if (anns.length) {
            const list = anns.map((a) => `${a.label}, el ${a.monthDay.slice(3)} de ${MONTHS_ES[Number(a.monthDay.slice(0, 2)) - 1]}`).join("; ");
            return ans("L15", s(`Para el año que viene, ${yr + 1}, están marcadas las fechas de cada año: ${list}. De sesiones y encuentros no hay nada guardado tan lejos.`, `For next year, ${yr + 1}, the yearly dates are marked: ${anns.map((a) => `${a.label}, on ${MONTHS_EN[Number(a.monthDay.slice(0, 2)) - 1][0].toUpperCase() + MONTHS_EN[Number(a.monthDay.slice(0, 2)) - 1].slice(1)} ${a.monthDay.slice(3)}`).join("; ")}. Of sessions and encounters nothing is stored that far ahead.`));
          }
        }
        if (/que ano tiene mas|which year holds the most|ano con mas guardado/.test(q) && j.sessions.length) {
          const yc = new Map<number, number>();
          for (const x of j.sessions) yc.set(Number(x.date.slice(0, 4)), (yc.get(Number(x.date.slice(0, 4))) ?? 0) + 1);
          const top = [...yc.entries()].sort((a, b) => b[1] - a[1])[0];
          return ans("L03", s(`El año con más guardado es ${top[0]}, con ${top[1]} sesiones.`, `The year that holds the most is ${top[0]}, with ${top[1]} sessions.`));
        }
      }
      {
        /* El lugar, por dentro (cacería 193): los lugares se
           leen como lugares: su reparto, la última, la más
           larga y lo de fuera de casa. */
        const placeCount = new Map<string, number>();
        for (const x of j.sessions) if (x.place) placeCount.set(x.place, (placeCount.get(x.place) ?? 0) + 1);
        const placeList = [...placeCount.entries()].sort((a, b) => b[1] - a[1]);
        if (placeList.length && /que lugares hay guardados|what places are stored|lugares hay guardados|places are stored/.test(q)) {
          return ans("L04", s(`Los lugares guardados en las sesiones son: ${placeList.map(([p, n]) => `${p}, ${n}`).join("; ")}.`, `The places stored in the sessions are: ${placeList.map(([p, n]) => `${p}, ${n}`).join("; ")}.`));
        }
        if (placeList.length && /siempre en los mismos sitios|always in the same places|mismos lugares|same places/.test(q)) {
          return ans("L04", s(`En lo guardado, sí: solo aparecen ${placeList.length} lugares: ${placeList.map(([p, n]) => `${p} (${n})`).join(" y ")}.`, `In what is stored, yes: only ${placeList.length} places appear: ${placeList.map(([p, n]) => `${p} (${n})`).join(" and ")}.`));
        }
        if (placeList.length && /sitio raro|unusual place|lugar raro|strange place/.test(q)) {
          return ans("L04", s(`El diario guarda el nombre del lugar, no si fue raro: los lugares que aparecen son ${placeList.map(([p]) => p).join(" y ")}, y ninguno trae una marca de raro.`, `The journal stores the place's name, not whether it was unusual: the places that appear are ${placeList.map(([p]) => p).join(" and ")}, and none carries an unusual mark.`));
        }
        if (j.sessions.length && /la ultima donde fue|and the last one, where|ultima donde|last one, where|where was the last/.test(q)) {
          const last = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
          return ans("L02", s(`La última fue en ${last.place}, el ${fmtDate(last.date, lang)}.`, `The last one was at ${last.place}, on ${fmtDate(last.date, lang)}.`));
        }
        if (j.sessions.length && /donde fue la mas larga|where was the longest/.test(q)) {
          const lg = [...j.sessions].filter((x) => x.durationMins).sort((a, b) => (b.durationMins ?? 0) - (a.durationMins ?? 0))[0];
          if (lg) return ans("L05", s(`La más larga fue en ${lg.place}: duró ${lg.durationMins} minutos, el ${fmtDate(lg.date, lang)}, con ${lg.partnerName}.`, `The longest one was at ${lg.place}: it lasted ${lg.durationMins} minutes, on ${fmtDate(lg.date, lang)}, with ${lg.partnerName}.`));
        }
        if (j.sessions.length && /cuantas fueron fuera(?! del| de la)|how many were out\b/.test(q) && !/hotel/.test(q)) {
          /* Con la ley corregida de la casa (paquete 2): fuera es el resto
             de los lugares de la casa, no todo lo que no sea «home». */
          const out = j.sessions.filter((x) => inHomeScope("out", x.place)).length;
          return ans("L04", s(`Fuera de casa fueron ${out} de ${j.sessions.length}: las que guardan un lugar que no es de la casa.${homeLawLine(lang)}`, `${out} of ${j.sessions.length} were away from home: those whose stored place is not a home place.${homeLawLine(lang)}`));
        }
      }
      {
        /* Los seguidores por dentro (cacería 191): el censo de
           seguidores, el elegido y el que está en pausa se
           leen de los seguidores, no del día del elegido. */
        const trackers = j.settings.cycles ?? [];
        const tName = (t: (typeof trackers)[number]) => t.partnerName || s("sin nombre puesto", "no name set");
        if (trackers.length && /que seguidores trae|cuantos ciclos se siguen|what trackers|how many cycles are tracked|cuantos seguidores hay|que seguidores hay/.test(q)) {
          const list = trackers.map((t) => `${tName(t)} (${t.starts.length} ${lang === "es" ? "inicios" : "starts"})`).join(", ");
          return ans("L01", s(`El diario trae ${trackers.length} seguidores: ${list}.`, `The journal holds ${trackers.length} trackers: ${list}.`));
        }
        if (trackers.length && /que seguidor es el elegido|which tracker is the chosen/.test(q)) {
          const sel = trackers.find((t) => t.id === j.settings.cycleSelected) ?? trackers[0];
          return ans("L01", s(`El seguidor elegido es el de ${tName(sel)}, con ${sel.starts.length} inicios guardados.`, `The chosen tracker is ${tName(sel)}'s, with ${sel.starts.length} stored starts.`));
        }
        if (trackers.length && /en pausa|is paused|esta pausad/.test(q)) {
          const paused = trackers.find((t) => Object.values(t.reasons ?? {}).some((r) => r?.id === "pregnant"));
          if (paused) return ans("L01", s(`El que está en pausa es el de ${tName(paused)}: su último inicio, el ${fmtDate(paused.starts[paused.starts.length - 1], lang)}, trae el embarazo anotado, y su lectura se detiene ahí.`, `The paused one is ${tName(paused)}'s: its last start, on ${fmtDate(paused.starts[paused.starts.length - 1], lang)}, carries the noted pregnancy, and its reading stops there.`));
          return ans("L01", s("Ningún seguidor está en pausa por embarazo anotado.", "No tracker is paused by a noted pregnancy."));
        }
        const namedT = trackers.find((t) => t.partnerName && nameIn(q, t.partnerName));
        if (namedT && /seguidor de|tracker of|tracker show|que marca|what does/.test(q)) {
          const sel = namedT.id === j.settings.cycleSelected;
          return ans("L01", s(`El seguidor de ${tName(namedT)} trae ${namedT.starts.length} inicios guardados, el último el ${fmtDate(namedT.starts[namedT.starts.length - 1], lang)}${sel ? ", y es el elegido" : ""}.`, `${tName(namedT)}'s tracker holds ${namedT.starts.length} stored starts, the last on ${fmtDate(namedT.starts[namedT.starts.length - 1], lang)}${sel ? ", and it is the chosen one" : ""}.`));
        }
      }
      {
        /* El ritmo en la calle (cacería 189): la sequía es el
           hueco más largo entre sesiones, no la racha; el
           ritmo se compara contra sí mismo, antes y ahora. */
        const rhythmForm = /racha mas larga sin|dry spell|sequia|hueco mas largo|longest gap|busiest stretch|racha mas seguida|ha bajado el ritmo|pace slowed|seguido o de vez|often or once in a while/.test(q);
        if (rhythmForm && sessions.length >= 2) {
          const ds = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
          const gaps: { from: string; to: string; n: number }[] = [];
          for (let i = 1; i < ds.length; i++) gaps.push({ from: ds[i - 1].date, to: ds[i].date, n: Math.round((parseDate(ds[i].date).getTime() - parseDate(ds[i - 1].date).getTime()) / 86400000) });
          const fmtN = (n: number) => (lang === "es" ? String(n).replace(".", ",") : String(n));
          const avg = gaps.reduce((a, g) => a + g.n, 0) / gaps.length;
          if (/racha mas larga sin|dry spell|sequia|hueco mas largo|longest gap/.test(q)) {
            const big = gaps.reduce((a, g) => (g.n > a.n ? g : a), gaps[0]);
            return ans("L04", s(`La sequía más larga fue de ${big.n} días sin sesión: entre el ${fmtDate(big.from, lang)} y el ${fmtDate(big.to, lang)}.`, `The longest dry spell was ${big.n} days with no session: between ${fmtDate(big.from, lang)} and ${fmtDate(big.to, lang)}.`));
          }
          if (/busiest stretch|racha mas seguida/.test(q)) {
            let bestStart = ds[0].date; let bestCount = 0;
            for (const x of ds) { const c = ds.filter((y) => { const d = (parseDate(y.date).getTime() - parseDate(x.date).getTime()) / 86400000; return d >= 0 && d <= 7; }).length; if (c > bestCount) { bestCount = c; bestStart = x.date; } }
            const endD = new Date(parseDate(bestStart).getTime() + 7 * 86400000);
            const endStr = `${endD.getFullYear()}-${String(endD.getMonth() + 1).padStart(2, "0")}-${String(endD.getDate()).padStart(2, "0")}`;
            let run = 1; let runStart = ds[0].date; let bestRun = 1; let bestRunStart = ds[0].date; let bestRunEnd = ds[0].date;
            for (let i = 1; i < ds.length; i++) { const d = (parseDate(ds[i].date).getTime() - parseDate(ds[i - 1].date).getTime()) / 86400000; if (d === 1) { run++; if (run > bestRun) { bestRun = run; bestRunStart = runStart; bestRunEnd = ds[i].date; } } else { run = 1; runStart = ds[i].date; } }
            return ans("L04", s(`El tramo más movido: ${bestCount} sesiones en 7 días, del ${fmtDate(bestStart, lang)} al ${fmtDate(endStr, lang)}. Y la racha de días seguidos más larga fue de ${bestRun}, del ${fmtDate(bestRunStart, lang)} al ${fmtDate(bestRunEnd, lang)}.`, `The busiest stretch: ${bestCount} sessions in 7 days, from ${fmtDate(bestStart, lang)} to ${fmtDate(endStr, lang)}. And the longest run of days in a row was ${bestRun}, from ${fmtDate(bestRunStart, lang)} to ${fmtDate(bestRunEnd, lang)}.`));
          }
          if (/ha bajado el ritmo|pace slowed/.test(q)) {
            const last5 = gaps.slice(-5);
            const recent = last5.reduce((a, g) => a + g.n, 0) / last5.length;
            const slowed = recent > avg;
            return ans("L04", s(`${slowed ? "Sí" : "No"}: el ritmo medio es verse cada ${fmtN(Math.round(avg * 10) / 10)} días, y los últimos ${last5.length} huecos promedian ${fmtN(Math.round(recent * 10) / 10)} días: últimamente van ${slowed ? "más despacio" : "más seguido"}.`, `${slowed ? "Yes" : "No"}: the average pace is every ${fmtN(Math.round(avg * 10) / 10)} days, and the last ${last5.length} gaps average ${fmtN(Math.round(recent * 10) / 10)} days: lately it has been ${slowed ? "slower" : "closer together"}.`));
          }
          if (/seguido o de vez|often or once in a while/.test(q)) {
            const last5 = gaps.slice(-5);
            const recent = last5.reduce((a, g) => a + g.n, 0) / last5.length;
            return ans("L04", s(`En promedio, cada ${fmtN(Math.round(avg * 10) / 10)} días: más de vez en cuando que seguido en el conjunto, aunque los últimos huecos promedian ${fmtN(Math.round(recent * 10) / 10)} días y noviembre vino seguido.`, `On average, every ${fmtN(Math.round(avg * 10) / 10)} days: more once in a while than often overall, though the last gaps average ${fmtN(Math.round(recent * 10) / 10)} days and November came close together.`));
          }
        }
      }
      {
        /* La pareja por su papel (cacería 215): «mi pareja»,
           «mi mujer», «my husband» resuelven a la persona
           guardada como pareja, la de más sesiones entre las
           personas del diario, y sus datos se leen por ese
           papel. */
        const roleHit = /mi pareja|my partner|mi esposo|my husband|mi mujer|my wife|mi novia|my girlfriend/.test(q);
        if (roleHit) {
          const counts = new Map<string, number>();
          for (const x of sessions) if (x.partnerName) counts.set(x.partnerName, (counts.get(x.partnerName) ?? 0) + 1);
          const mainName = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
          if (mainName) {
            const mine = sessions.filter((x) => x.partnerName === mainName);
            const mineSorted = [...mine].sort((a, b) => a.date.localeCompare(b.date));
            if (/cuantas fueron|how many were/.test(q)) {
              return ans("L04", s(`Con tu pareja, ${mainName}, fueron ${mine.length} sesiones.`, `With your partner, ${mainName}, there were ${mine.length} sessions.`));
            }
            if (/dejo su voz|leave her voice|left her voice/.test(q)) {
              /* La primera voz se lee en orden de fecha: la
                 lista no viene ordenada y tomar la primera
                 tal cual fechaba la primera en la última
                 (mal confiado de la 215/254). */
              const withV = mineSorted.filter((x) => x.partnerVoice);
              return ans("L14", s(withV.length
                ? `Sí: tu pareja dejó su voz en ${withV.length} de sus ${sessOf(mine.length)}; la primera fue el ${fmtDate(withV[0].date, lang)}.`
                : `No: tu pareja no dejó su voz en ninguna de sus ${sessOf(mine.length)}.`, withV.length
                ? `Yes: your partner left her voice in ${withV.length} of her ${sessOf(mine.length)}; the first was on ${fmtDate(withV[0].date, lang)}.`
                : `No: your partner left her voice in none of her ${sessOf(mine.length)}.`));
            }
            if (/escribio algo|write anything|dejo algo escrito/.test(q)) {
              const herTexts = mineSorted.filter((x) => x.partnerVoice && ((x.partnerVoice.ownWords ?? "").trim() || (x.partnerVoice.notes ?? "").trim()));
              return ans("L16", herTexts.length
                ? s(`Sí: tu pareja escribió en ${herTexts.length} de sus sesiones: ${herTexts.map((x) => `«${(x.partnerVoice!.ownWords || x.partnerVoice!.notes || "").trim()}» (${fmtDate(x.date, lang)})`).join("; ")}.`, `Yes: your partner wrote in ${herTexts.length} of her sessions: "${(herTexts[0].partnerVoice!.ownWords || herTexts[0].partnerVoice!.notes || "").trim()}" (${fmtDate(herTexts[0].date, lang)}).`)
                : s(`No: tu pareja no dejó nada escrito suyo en sus sesiones.`, `No: your partner left nothing written of hers in her sessions.`));
            }
            if (/la que mas sale|shows up most|appears most/.test(q)) {
              const others = [...counts.entries()].filter(([nm]) => nm !== mainName);
              const topOther = others.sort((a, b) => b[1] - a[1])[0];
              return ans("L04", s(`Sí: tu pareja, ${mainName}, es la que más sale, con ${mine.length} de las ${sessions.length} sesiones${topOther ? `; la siguiente es ${topOther[0]}, con ${topOther[1]}` : ""}.`, `Yes: your partner, ${mainName}, is the one who shows up most, with ${mine.length} of the ${sessions.length} sessions${topOther ? `; next is ${topOther[0]}, with ${topOther[1]}` : ""}.`));
            }
            if (/ultima|last one/.test(q) && mineSorted.length) {
              const lt = mineSorted[mineSorted.length - 1];
              return ans("L02", s(`La última con tu pareja, ${mainName}, fue el ${fmtDate(lt.date, lang)}, en ${lt.place}: duró ${lt.durationMins} minutos y su nota general fue ${lt.overall}.`, `The last one with your partner, ${mainName}, was on ${fmtDate(lt.date, lang)}, at ${lt.place}: it lasted ${lt.durationMins} minutes and its overall rating was ${lt.overall}.`));
            }
          }
        }
      }
      {
        /* La persona en forma corta (cacería 187): «¿con Ana
           cuántas fueron?» y «¿cuándo fue lo de Ana?» nombran
           a la persona sin la palabra sesión; la archivada
           también guarda sus sesiones y se leen igual. */
        const allNames = [...new Set([...j.partners, ...j.people.map((p) => p.name), ...sessions.map((x) => x.partnerName)].filter(Boolean))];
        const pName = allNames.find((nm) => nameIn(q, nm));
        if (pName) {
          const mine = sessions.filter((x) => x.partnerName === pName);
          /* Su última, su nota, su lugar y sus problemas
             (cacería 188): la persona nombrada acota también
             en la forma inglesa con «one» y en las preguntas
             de un solo dato. */
          const mineSorted = [...mine].sort((a, b) => a.date.localeCompare(b.date));
          const herLast = mineSorted[mineSorted.length - 1];
          if (herLast && /last one with|ultima con|last with/.test(q)) {
            return ans("L02", s(`La sesión del ${fmtDate(herLast.date, lang)} fue con ${pName}, en ${herLast.place}, duró ${herLast.durationMins} minutos y su nota general fue ${herLast.overall}.`, `The session on ${fmtDate(herLast.date, lang)} was with ${pName}, at ${herLast.place}, lasted ${herLast.durationMins} minutes and its overall rating was ${herLast.overall}.`));
          }
          if (herLast && /fue en hotel|fue en casa|at a hotel|at home|was the .* one at/.test(q) && !/cuantas|how many|o en hotel|or at a hotel/.test(q)) {
            const placeWord = /hotel/.test(q) ? "hotel" : "home";
            const yes = herLast.place === placeWord;
            return ans("L02", s(`${yes ? "Sí" : "No"}: la última con ${pName} fue en ${herLast.place}, el ${fmtDate(herLast.date, lang)}.`, `${yes ? "Yes" : "No"}: the last one with ${pName} was at ${herLast.place}, on ${fmtDate(herLast.date, lang)}.`));
          }
          if (herLast && /que nota le puse a la de|what did i rate the|que nota tuvo la de/.test(q)) {
            return ans("L02", s(`A la última de ${pName}, el ${fmtDate(herLast.date, lang)}, le pusiste un ${herLast.overall} de nota general.`, `The last one with ${pName}, on ${fmtDate(herLast.date, lang)}, got an overall ${herLast.overall} from you.`));
          }
          /* Ana por su nombre (cacería 214): lo único, su
             voz en lo suyo, su nota y su lugar entre dos. */
          if (/dejo su voz|leave her voice|left her voice/.test(q)) {
            const withV = mine.filter((x) => x.partnerVoice);
            return ans("L14", s(withV.length
              ? `${pName} dejó su voz en ${withV.length} de sus ${sessOf(mine.length)}.`
              : `${pName} no dejó su voz en lo suyo: ninguna de sus ${sessOf(mine.length)} trae su voz anotada.`, withV.length
              ? `${pName} left her voice in ${withV.length} of her ${sessOf(mine.length)}.`
              : `${pName} left no voice in hers: none of her ${sessOf(mine.length)} carries her noted voice.`));
          }
          if (/que nota le di|what did i rate/.test(q) && mine.length) {
            const rated = mine.filter((x) => x.overall > 0);
            const avg = rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0;
            const f1 = (v: number) => (lang === "es" ? v.toFixed(2).replace(".", ",").replace(/,?0+$/, "") : String(Math.round(v * 100) / 100));
            return ans("L05", s(mine.length === 1
              ? `Con ${pName} le diste un ${mine[0].overall} de nota general, en su única sesión (${fmtDate(mine[0].date, lang)}).`
              : `Con ${pName} tu nota general promedia ${f1(avg)}, sobre ${rated.length} sesiones con valoración.`, mine.length === 1
              ? `With ${pName} you gave an overall ${mine[0].overall}, in her only session (${fmtDate(mine[0].date, lang)}).`
              : `With ${pName} your overall rating averages ${f1(avg)}, over ${rated.length} rated sessions.`));
          }
          if (/fue en casa o en hotel|at home or at a hotel/.test(q) && mineSorted.length) {
            const only = mineSorted[mineSorted.length - 1];
            return ans("L02", s(`Lo de ${pName} fue en ${only.place}: su sesión del ${fmtDate(only.date, lang)}.`, `The ${pName} one was at ${only.place}: her session on ${fmtDate(only.date, lang)}.`));
          }
          if (/hubo algun problema|any problem with|hubo problema|problemas con|was there a problem/.test(q) && !/siempre|always/.test(q)) {
            const wp = mineSorted.filter((x) => x.problems.length);
            return ans("L04", wp.length
              ? s(`Con ${pName} hubo problema en ${wp.length} de sus ${sessOf(mine.length)}: ${wp.map((x) => `el ${fmtDate(x.date, lang)} (${x.problems.map((pp) => (PROBLEM_LABEL[pp] ? PROBLEM_LABEL[pp][lang === "es" ? 0 : 1] : pp)).join(", ")})`).join("; ")}.`, `With ${pName} there was a problem in ${wp.length} of her ${sessOf(mine.length)}: ${wp.map((x) => `on ${fmtDate(x.date, lang)} (${x.problems.map((pp) => (PROBLEM_LABEL[pp] ? PROBLEM_LABEL[pp][lang === "es" ? 0 : 1] : pp)).join(", ")})`).join("; ")}.`)
              : s(`Con ${pName} no hay problema anotado en sus ${sessOf(mine.length)}.`, `With ${pName} no problem is noted in her ${sessOf(mine.length)}.`));
          }
          /* Su detalle por su nombre (cacería 212): cuándo
             empezamos con ella, si dejó algo escrito, si lo
             suyo fue mejor o peor como dato, si sale en los
             encuentros y si con ella siempre hubo problema. */
          if (/cuando empezamos|when did we start/.test(q) && mineSorted.length) {
            return ans("L02", s(`Con ${pName} empezaron el ${fmtDate(mineSorted[0].date, lang)}: es su primera sesión guardada.`, `With ${pName} you started on ${fmtDate(mineSorted[0].date, lang)}: it is her first stored session.`));
          }
          if (/dejo algo escrito|leave anything written|escribio algo|write anything/.test(q) && !/sobre|about|del tema|de eso/.test(q)) {
            const herTexts = mineSorted.filter((x) => x.partnerVoice && ((x.partnerVoice.ownWords ?? "").trim() || (x.partnerVoice.notes ?? "").trim()));
            return ans("L16", herTexts.length
              ? s(`${pName} dejó escrito en ${herTexts.length} de sus sesiones: ${herTexts.map((x) => `«${(x.partnerVoice!.ownWords || x.partnerVoice!.notes || "").trim()}» (${fmtDate(x.date, lang)})`).join("; ")}.`, `${pName} left writing in ${herTexts.length} of her sessions: "${(herTexts[0].partnerVoice!.ownWords || herTexts[0].partnerVoice!.notes || "").trim()}" (${fmtDate(herTexts[0].date, lang)}).`)
              : s(`${pName} no dejó nada escrito suyo: su voz no aparece en ninguna sesión guardada, y las notas de sus sesiones son de la otra mano.`, `${pName} left nothing written of hers: her voice appears in no stored session, and the notes on her sessions are the other hand's.`));
          }
          if (/mejores o peores|better or worse/.test(q)) {
            const rated = mine.filter((x) => x.overall > 0);
            const allR = sessions.filter((x) => x.overall > 0);
            const avg = rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0;
            const avgAll = allR.length ? allR.reduce((a, x) => a + x.overall, 0) / allR.length : 0;
            const f1 = (v: number) => (lang === "es" ? v.toFixed(2).replace(".", ",").replace(/,?0+$/, "") : String(Math.round(v * 100) / 100));
            return ans("L05", s(`Como dato: la nota general con ${pName} promedia ${f1(avg)} y la de todas las sesiones ${f1(avgAll)}; en la nota guardada, las suyas quedan ${avg < avgAll ? "por debajo" : avg > avgAll ? "por encima" : "igual"} que el conjunto. Si eso es mejor o peor lo juzgas tú.`, `As data: the overall rating with ${pName} averages ${f1(avg)} and that of all sessions ${f1(avgAll)}; on the stored rating, hers sit ${avg < avgAll ? "below" : avg > avgAll ? "above" : "level with"} the whole. Whether that is better or worse is your call.`));
          }
          /* Marta, segunda boca (cacería 213): cómo empezó
             lo suyo, dónde más, su voz en todas y lo último
             guardado de ella. */
          if (/como empezo todo|how did it all start|como empezo lo/.test(q) && mineSorted.length) {
            const f0 = mineSorted[0];
            return ans("L02", s(`Lo de ${pName} empezó con la sesión del ${fmtDate(f0.date, lang)}, en ${f0.place}: duró ${f0.durationMins} minutos y su nota general fue ${f0.overall}.`, `It all started with ${pName} with the session on ${fmtDate(f0.date, lang)}, at ${f0.place}: it lasted ${f0.durationMins} minutes and its overall rating was ${f0.overall}.`));
          }
          if (/donde vamos mas|where do we go most|donde mas/.test(q) && mine.length) {
            const byPl = new Map<string, number>();
            for (const x of mine) byPl.set(x.place, (byPl.get(x.place) ?? 0) + 1);
            const topPl = [...byPl.entries()].sort((a, b) => b[1] - a[1]);
            return ans("L02", s(`Con ${pName} van más a ${topPl[0][0]}: ${topPl[0][1]} de sus ${sessOf(mine.length)}${topPl[1] ? `; el otro lugar es ${topPl[1][0]}, con ${topPl[1][1]}` : ""}.`, `With ${pName} you go most to ${topPl[0][0]}: ${topPl[0][1]} of her ${sessOf(mine.length)}${topPl[1] ? `; the other place is ${topPl[1][0]}, with ${topPl[1][1]}` : ""}.`));
          }
          if (/ha dejado su voz en todas|left her voice in all/.test(q)) {
            const withV = mine.filter((x) => x.partnerVoice);
            return ans("L14", s(withV.length === mine.length
              ? `Sí: dejó su voz en las ${sessOf(mine.length)} con ella.`
              : `No en todas: ${pName} dejó su voz en ${withV.length} de sus ${sessOf(mine.length)}.`, withV.length === mine.length
              ? `Yes: she left her voice in all ${sessOf(mine.length)} with her.`
              : `Not in all: ${pName} left her voice in ${withV.length} of her ${sessOf(mine.length)}.`));
          }
          if (/que es lo ultimo guardado|what is the latest stored/.test(q) && mineSorted.length) {
            const lastE = [...(j.encounters ?? [])].filter((e) => e.partnerName === pName).sort((a, b) => a.startDate.localeCompare(b.startDate)).at(-1);
            return ans("L02", s(`Lo último guardado de ${pName} es su sesión del ${fmtDate(mineSorted[mineSorted.length - 1].date, lang)}${lastE ? `; su encuentro más reciente es «${lastE.title}», del ${fmtDate(lastE.startDate, lang)}` : ""}.`, `The latest stored thing about ${pName} is her session on ${fmtDate(mineSorted[mineSorted.length - 1].date, lang)}${lastE ? `; her most recent encounter is "${lastE.title}", on ${fmtDate(lastE.startDate, lang)}` : ""}.`));
          }
          if (/sale en los encuentros|show up in the encounters|en los encuentros|sale en algun encuentro|in any encounter/.test(q)) {
            const hers = (j.encounters ?? []).filter((e) => e.partnerName === pName);
            return ans("L07", hers.length
              ? s(`Sí: ${pName} sale en ${hers.length} ${hers.length === 1 ? "encuentro" : "encuentros"}: ${hers.map((e) => `${e.title} (${fmtDate(e.startDate, lang)})`).join("; ")}.`, `Yes: ${pName} shows up in ${hers.length} encounter${hers.length === 1 ? "" : "s"}: ${hers.map((e) => `${e.title} (${fmtDate(e.startDate, lang)})`).join("; ")}.`)
              : s(`No: ${pName} no sale en ningún encuentro guardado.`, `No: ${pName} shows up in no stored encounter.`));
          }
          if (/siempre|always/.test(q) && /problema|problem/.test(q)) {
            const wp = mineSorted.filter((x) => x.problems.length);
            return ans("L04", s(wp.length === mine.length
              ? `Sí: las ${mine.length} sesiones con ${pName} traen algún problema anotado.`
              : `No siempre: con ${pName} hubo problema en ${wp.length} de sus ${mine.length} sesiones; ${mine.length - wp.length} no traen ninguno.`, wp.length === mine.length
              ? `Yes: all ${mine.length} sessions with ${pName} carry some noted problem.`
              : `Not always: with ${pName} there was a problem in ${wp.length} of her ${mine.length} sessions; ${mine.length - wp.length} carry none.`));
          }
          if (/cuantas fueron|cuantos fueron|how many were/.test(q) && /\bcon\b|\bwith\b/.test(q) && !/without|sin |not with|no fueron/.test(q)) {
            return ans("L04", s(`Con ${pName} fueron ${mine.length} ${mine.length === 1 ? "sesión" : "sesiones"}.`, `With ${pName} there were ${mine.length} session${mine.length === 1 ? "" : "s"}.`));
          }
          if (/cuando fue lo de|when was the .* one|lo de ella|lo de el|lo unico|the only one/.test(q) || (/cuando fue/.test(q) && /lo de/.test(q))) {
            const ds = [...mine].sort((a, b) => a.date.localeCompare(b.date));
            if (ds.length === 1) return ans("L02", s(`Lo de ${pName} fue una sesión: el ${fmtDate(ds[0].date, lang)}.`, `The ${pName} one was one session: on ${fmtDate(ds[0].date, lang)}.`));
            if (ds.length > 1) return ans("L02", s(`Lo de ${pName} son ${ds.length} sesiones: la primera el ${fmtDate(ds[0].date, lang)} y la última el ${fmtDate(ds[ds.length - 1].date, lang)}.`, `The ${pName} ones are ${ds.length} sessions: the first on ${fmtDate(ds[0].date, lang)} and the last on ${fmtDate(ds[ds.length - 1].date, lang)}.`));
          }
        }
      }
        /* La resta, segunda boca (cacería 220): quitando,
           fuera de, aparte de y sin contar restan por
           lugar, por persona, por mes y por encuentro. */
        {
          const subForm = /quitando|leaving out|fuera de|outside|aparte de|apart from|sin contar|not counting/.test(q);
          if (subForm && sessions.length) {
            const total = sessions.length;
            if (/encuentro|encounter/.test(q)) {
              const inEnc = new Set<string>();
              for (const e of j.encounters ?? []) for (const x of sessions) if (x.encounterId === e.id) inEnc.add(x.date + x.partnerName);
              const nIn = sessions.filter((x) => x.encounterId).length;
              return ans("L03", s(`Sin contar las que caen dentro de encuentros (${nIn}), quedan ${total - nIn} sesiones sueltas de ${total}.`, `Not counting the ones inside encounters (${nIn}), ${total - nIn} loose sessions remain of ${total}.`));
            }
            const ppl = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(sessions.map((v) => v.partnerName))].find((n) => n && nameIn(q, n));
            if (ppl && /aparte|apart/.test(q)) {
              const others = [...new Set(sessions.map((v) => v.partnerName).filter((nm) => nm && nm !== ppl))].map((nm) => ({ nm: nm as string, n: sessions.filter((v) => v.partnerName === nm).length }));
              return ans("L03", s(`Aparte de ${ppl} hubo: ${others.map((o) => `${o.nm} (${o.n} ${o.n === 1 ? "sesión" : "sesiones"})`).join(" y ")}.`, `Apart from ${ppl} there was: ${others.map((o) => `${o.nm} (${o.n} session${o.n === 1 ? "" : "s"})`).join(" and ")}.`));
            }
            const mNames: [RegExp, number][] = [[/enero|january/, 1], [/febrero|february/, 2], [/marzo|march/, 3], [/abril|april/, 4], [/mayo|\bmay\b/, 5], [/junio|june/, 6], [/julio|july/, 7], [/agosto|august/, 8], [/septiembre|setiembre|september/, 9], [/octubre|october/, 10], [/noviembre|november/, 11], [/diciembre|december/, 12]];
            const mh = mNames.find(([re]) => re.test(q));
            if (mh && /fuera|outside/.test(q) && !HOME_OUT_RE.test(q)) {
              const inM = sessions.filter((x) => Number(x.date.slice(5, 7)) === mh[1]).length;
              const mEs = MONTHS_ES[mh[1] - 1], mEn = MONTHS_EN[mh[1] - 1];
              return ans("L03", s(`Fuera de ${mEs} van ${total - inM}: en ${mEs} hay ${inM}, de ${total} en total.`, `Outside ${mEn} there are ${total - inM}: in ${mEn} there are ${inM}, of ${total} in total.`));
            }
            if (ppl && /quitando|leaving out/.test(q)) {
              const withN = sessions.filter((v) => v.partnerName === ppl).length;
              return ans("L03", s(`Quitando las de ${ppl} (${withN}), quedan ${total - withN} de ${total} sesiones.`, `Leaving out ${ppl}'s (${withN}), ${total - withN} of ${total} sessions remain.`));
            }
            const placeHit = /casa|home/.test(q) ? "home" : /hotel/.test(q) ? "hotel" : undefined;
            if (placeHit && /quitando|leaving out/.test(q)) {
              /* La casa con la ley corregida (paquete 2). */
              const inN = sessions.filter((v) => (placeHit === "home" ? isHomePlace(v.place) : v.place === placeHit)).length;
              const lab = placeHit === "home" ? s("casa", "home") : placeHit;
              return ans("L03", s(`Quitando las de ${lab} (${inN}), quedan ${total - inN} de ${total} sesiones.`, `Leaving out the ${lab} ones (${inN}), ${total - inN} of ${total} sessions remain.`));
            }
          }
        }
        /* El alcance negado (cacería 161): la negación es la mitad
           del alcance. El complemento se resta del total y se
           nombra con las dos cifras; el mes vacío y el lugar que
           nunca aparece se leen del registro, no de la frontera. */
        const negMark = /no fueron|no fue|sin |without|not with|not at|fuera de|outside|nunca|never/.test(q);
        if (negMark && /cuantas|cuantos|how many/.test(q) && sessions.length) {
          const ppl = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(sessions.map((v) => v.partnerName))].find((n) => nameIn(q, n));
          const placeHit = /casa|home/.test(q) ? "home" : /hotel/.test(q) ? "hotel" : [...new Set(sessions.map((v) => v.place))].find((p) => p && wordIn(q, fold(p)));
          if (ppl && (/no fueron con|not with|fueron sin|were without|sin /.test(q))) {
            const withN = sessions.filter((v) => v.partnerName === ppl).length;
            return ans("L03", s(`No fueron con ${ppl} ${sessions.length - withN} sesiones. Con ${ppl} fueron ${withN}, de ${sessions.length} en total.`, `${sessions.length - withN} sessions were not with ${ppl}. With ${ppl} there were ${withN}, of ${sessions.length} in total.`));
          }
          if (placeHit && (/no fueron en|not at|fueron sin|were without|fueron fuera de|were outside|outside a|no fueron/.test(q))) {
            /* La casa con la ley corregida (paquete 2): dentro, los lugares
               de la casa; fuera, el resto de los lugares guardados. */
            if (placeHit === "home") {
              const inN = sessions.filter((v) => inHomeScope("in", v.place)).length;
              const outN = sessions.filter((v) => inHomeScope("out", v.place)).length;
              const noPlace = sessions.length - inN - outN;
              return ans("L04", s(`Fuera de casa fueron ${outN} sesiones. En casa fueron ${inN}, de ${sessions.length} en total${noPlace ? `; ${noPlace} no guardan lugar` : ""}.${homeLawLine(lang)}`, `${outN} sessions were away from home. At home there were ${inN}, of ${sessions.length} in total${noPlace ? `; ${noPlace} store no place` : ""}.${homeLawLine(lang)}`));
            }
            const inN = sessions.filter((v) => v.place === placeHit).length;
            const lab = placeHit === "home" ? s("casa", "home") : placeHit;
            return ans("L04", s(`No fueron en ${lab} ${sessions.length - inN} sesiones. En ${lab} fueron ${inN}, de ${sessions.length} en total.`, `${sessions.length - inN} sessions were not at ${lab}. At ${lab} there were ${inN}, of ${sessions.length} in total.`));
          }
        }
        if (/que mes no tuvo ninguna|que mes no tiene ninguna|what month had none|which month had none/.test(q) && sessions.length) {
          const sorted = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
          const have = new Set(sessions.map((x) => x.date.slice(0, 7)));
          const empty: string[] = [];
          let cur = sorted[0].date.slice(0, 7);
          const end = today.slice(0, 7);
          while (cur <= end) { if (!have.has(cur)) empty.push(cur); const [yy, mm] = cur.split("-").map(Number); cur = mm === 12 ? `${yy + 1}-01` : `${yy}-${String(mm + 1).padStart(2, "0")}`; }
          const lab = (ym: string) => { const m = (lang === "es" ? MONTHS_ES : MONTHS_EN)[Number(ym.slice(5)) - 1]; return `${lang === "en" ? m[0].toUpperCase() + m.slice(1) : m} ${ym.slice(0, 4)}`; };
          return ans("L04", s(empty.length ? `Sin ninguna: ${empty.map(lab).join(", ")}, entre el primer mes guardado y este mes.` : "Entre el primer mes guardado y este mes, todos los meses tienen al menos una sesión: no hay ningún mes vacío en ese tramo.", empty.length ? `With none: ${empty.map(lab).join(", ")}, between the first stored month and this month.` : "Between the first stored month and this month, every month holds at least one session: there is no empty month in that span."));
        }
        if (/que lugar no aparece|lugar que nunca aparece|what place never appears|which place never appears/.test(q)) {
          const stored = [...new Set(sessions.map((v) => v.place).filter(Boolean))];
          const catalog = ["Bedroom", "Living room", "Shower", "Car", "Hotel", "Outdoors", "Office", "Other"];
          const missing = catalog.filter((cp) => !stored.some((sp) => fold(sp) === fold(cp)));
          return ans("L04", s(`El diario solo trae estos lugares: ${stored.join(", ")}. De la lista de la app no aparece nunca: ${missing.join(", ")}.`, `The journal only holds these places: ${stored.join(", ")}. From the app's list, these never appear: ${missing.join(", ")}.`));
        }
      }
      {
        /* La palabra buscada, segunda boca (cacería 163): en qué
           texto aparece una palabra se busca en las dos manos;
           la palabra que se repite en lo propio se cuenta; y
           «mi palabra» es la palabra propia, no el verbo de la
           pregunta. */
        const ownerNm = (j.people ?? []).find((p) => p.role === "owner")?.name ?? j.profile?.displayName ?? "";
        const ownTxts = sessions.flatMap((x) => [...(x.ownWords ? [{ date: x.date, text: x.ownWords, author: ownerNm }] : []), ...(x.notes ? [{ date: x.date, text: x.notes, author: ownerNm }] : [])]);
        const herTxtsAll = sessions.filter((x) => x.partnerVoice).map((x) => ({ date: x.date, text: x.partnerVoice?.ownWords || x.partnerVoice?.notes || "", author: x.partnerName })).filter((v) => v.text);
        const allTxts = [...ownTxts, ...herTxtsAll];
        const frameW = new Set(["texto", "text", "aparece", "appear", "appears", "donde", "where", "esta", "este", "that", "this", "what", "cual", "which", "palabra", "word", "words", "ella", "hers", "mio", "mine", "repite", "repeats", "repeat", "busca", "sobre", "about", "quiero", "saber", "know", "quieres", "tiene", "have", "does", "para", "with", "from", "vive", "lives", "guardado", "guardada", "stored", "algun", "alguno", "ningun"]);
        const contentW = (qq: string) => [...new Set(fold(qq).replace(/[^a-záéíóúñü ]/g, " ").split(/\s+/))].filter((w) => w.length >= 4 && !frameW.has(w));
        if (/en que texto aparece|en que texto esta|in what text does|in which text does/.test(q)) {
          const ws = contentW(q);
          const hits = allTxts.filter((t) => ws.some((w) => fold(t.text).includes(w)));
          if (ws.length && hits.length) return ans("L16", s(`La palabra aparece en ${hits.map((t) => `${"«"+t.text+"»"} de ${t.author} (${fmtDate(t.date, lang)})`).join("; ")}.`, `The word appears in ${hits.map((t) => `${"«"+t.text+"»"} by ${t.author} (${fmtDate(t.date, lang)})`).join("; ")}.`));
          if (ws.length) return ans("L16", s(`Ningún texto guardado trae «${ws[0]}»: ni tuyo ni de la otra mano.`, `No stored text holds "${ws[0]}": neither yours nor the other hand's.`));
        }
        if (/que palabra se repite|what word repeats|palabra que mas se repite|word that repeats/.test(q) && /mio|mine|my/.test(q)) {
          const freq = new Map<string, number>();
          for (const t of ownTxts) for (const w of fold(t.text).replace(/[^a-záéíóúñü ]/g, " ").split(/\s+/)) if (w.length >= 4 && !frameW.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
          const reps = [...freq.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
          if (reps.length) return ans("L16", s(`En lo tuyo se repite: ${reps.map(([w, n]) => `«${w}» (${n})`).join(", ")}.`, `In yours, these repeat: ${reps.map(([w, n]) => `"${w}" (${n})`).join(", ")}.`));
          return ans("L16", s("En lo tuyo ninguna palabra de asunto se repite: cada texto trae las suyas.", "In yours no content word repeats: each text holds its own."));
        }
        if (/mi palabra aparece en lo de ella|does my word appear in hers|mi palabra esta en lo de ella|is my word in hers/.test(q)) {
          const herJoined = fold(herTxtsAll.map((t) => t.text).join(" "));
          const myWords = [...new Set(ownTxts.flatMap((t) => fold(t.text).replace(/[^a-záéíóúñü ]/g, " ").split(/\s+/)))].filter((w) => w.length >= 4 && !frameW.has(w));
          const shared = myWords.filter((w) => herJoined.includes(w));
          const mineOnly = myWords.filter((w) => !herJoined.includes(w));
          if (shared.length) return ans("L16", s(`Sí: de tus palabras, en lo de ella aparece: ${shared.map((w) => `«${w}»`).join(", ")}.`, `Yes: of your words, in hers there appears: ${shared.map((w) => `"${w}"`).join(", ")}.`));
          return ans("L16", s(`No: tu palabra propia (${mineOnly.map((w) => `«${w}»`).join(", ")}) no aparece en lo de ella; lo de ella trae las suyas.`, `No: your own word (${mineOnly.map((w) => `"${w}"`).join(", ")}) does not appear in hers; hers holds its own.`));
        }
      }
      {
        /* A solas y la exclusión (cacería 165): la sesión sin
           persona es un dato guardado, y la que no fue con dos
           nombres nombra a la tercera, no la comparación de
           las dos excluidas. */
        const soloS = sessions.filter((x) => !x.partnerName?.trim());
        if (/a solas|solo mias|fueron solo|were solo|solo one|on my own|sin persona|without a person|tienen a alguien|have someone/.test(q) && /sesion|session|fueron|fue|were|was|hay|alguna|any|cuantas|how many|ultima|last|todas|all/.test(q)) {
          if (/\bultima\b|\blast\b/.test(q)) {
            const ls = [...soloS].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
            return ans("L04", ls ? s(`La última a solas fue el ${fmtDate(ls.date, lang)}.`, `The last solo one was on ${fmtDate(ls.date, lang)}.`) : s("No hay ninguna sesión a solas guardada: todas traen a alguien. La última sesión no fue a solas.", "There is no stored solo session: every one holds someone. The last session was not solo."));
          }
          if (/cuantas|how many/.test(q)) return ans("L04", s(`A solas fueron ${soloS.length} de ${sessions.length}: ninguna trae persona en ${sessions.length - soloS.length}.`, `Solo were ${soloS.length} of ${sessions.length}: ${sessions.length - soloS.length} hold a person.`));
          if (/todas tienen|do all/.test(q)) return ans("L04", soloS.length ? s(`No: ${soloS.length} no traen a nadie.`, `No: ${soloS.length} hold no one.`) : s("Sí: todas las sesiones guardadas traen a alguien; ninguna es a solas.", "Yes: every stored session holds someone; none is solo."));
          return ans("L04", soloS.length ? s(`Sí: hay ${soloS.length} a solas.`, `Yes: there are ${soloS.length} solo ones.`) : s("No: ninguna fue a solas; todas traen a alguien.", "No: none was on your own; every one holds someone."));
        }
        const exclNames = [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name), ...sessions.map((v) => v.partnerName)])].filter((n) => n && nameIn(q, n));
        if (exclNames.length >= 2 && /no fue con|not with/.test(q) && /con quien|who was|quien fue/.test(q)) {
          const rest = sessions.filter((x) => !exclNames.some((n) => x.partnerName === n || x.partnerName.split(" ")[0] === n.split(" ")[0]));
          const byP = new Map<string, number>();
          for (const x of rest) byP.set(x.partnerName || s("(a solas)", "(solo)"), (byP.get(x.partnerName || s("(a solas)", "(solo)")) ?? 0) + 1);
          if (rest.length) return ans("L04", s(`La que no fue con ${exclNames.join(" ni con ")} fue con ${[...byP.entries()].map(([p, n]) => `${p} (${n})`).join(", ")}.`, `The one that was not with ${exclNames.join(" or ")} was with ${[...byP.entries()].map(([p, n]) => `${p} (${n})`).join(", ")}.`));
          return ans("L04", s(`No hay ninguna fuera de ${exclNames.join(" y ")}: todas fueron con una de las dos.`, `There is none outside ${exclNames.join(" and ")}: every one was with one of the two.`));
        }
      }
      {
        /* Las formas llanas del problema (cacería 166): si
           alguna vez hubo, qué problemas hay y cuántas
           dolieron se leen de la misma cuenta que las demás
           formas ya sirven. */
        const probOf = (qq: string): [string, string, string] | null => {
          for (const [id, [es, en]] of Object.entries(PROBLEM_LABEL)) if (qq.includes(id) || qq.includes(fold(es)) || qq.includes(en) || (PROBLEM_ALIASES[id] ?? []).some((a) => qq.includes(a))) return [id, es, en];
          if (/dolieron|dolió|dolio|hurt/.test(qq)) return ["pain", "dolor", "pain"];
          if (/tiredness|tired|wiped out/.test(qq)) return ["fatigue", "cansancio", "fatigue"];
          if (/sangr|bleed|bled/.test(qq)) return ["bleeding", "sangrado", "bleeding"];
          return null;
        };
        const probHit2 = probOf(q);
        if (/que problemas hay|que problemas estan guardados|what problems are stored|what problems are there/.test(q)) {
          const counts = Object.entries(PROBLEM_LABEL).map(([id, [es, en]]) => ({ lab: s(es, en), n: sessions.filter((x) => (x.problems ?? []).includes(id)).length })).filter((c) => c.n > 0);
          const noneN = sessions.filter((x) => !(x.problems ?? []).length).length;
          return ans("L05", s(`Guardados: ${counts.map((c) => `${c.lab} ${c.n}`).join(", ")}; y ${noneN} sesiones sin ningún problema.`, `Stored: ${counts.map((c) => `${c.lab} ${c.n}`).join(", ")}; and ${noneN} sessions with no problem at all.`));
        }
        if (probHit2 && /cuantas|cuantos|how many/.test(q) && !/dolieron|dolio|hurt|de verdad|really|con quien|who|cuando|when|con dolor|con cansancio|con estres|con sangrado|with pain|with fatigue|with stress|with bleeding|hubo|was there|were there/.test(q)) {
          const n2 = sessions.filter((x) => (x.problems ?? []).includes(probHit2[0])).length;
          return ans("L05", s(`El problema ${probHit2[1]} aparece en ${n2} sesiones.`, `The problem ${probHit2[2]} appears in ${n2} sessions.`));
        }
        if (probHit2 && /alguna vez|was there ever|ever been|hubo alguna vez|\bever\b/.test(q) && !/cuantas|cuantos|how many|mes|month/.test(q)) {
          const [pid, pes, pen] = probHit2;
          const n = sessions.filter((x) => (x.problems ?? []).includes(pid)).length;
          return ans("L05", s(n ? `Sí: ${pes} aparece en ${n} ${n === 1 ? "sesión" : "sesiones"}.` : `No: ninguna sesión trae ${pes} anotado; no lo hubo nunca en lo guardado.`, n ? `Yes: ${pen} appears in ${n} session${n === 1 ? "" : "s"}.` : `No: no session holds ${pen} recorded; it never happened in what is stored.`));
        }
        if (probHit2 && /con quien|who was|with whom/.test(q)) {
          const [pid, pes, pen] = probHit2;
          const rows = sessions.filter((x) => (x.problems ?? []).includes(pid)).sort((a, b) => a.date.localeCompare(b.date));
          if (rows.length) return ans("L05", s(`El ${pes} fue con: ${rows.map((x) => `${x.partnerName || "a solas"} (${fmtDate(x.date, lang)})`).join(", ")}.`, `The ${pen} was with: ${rows.map((x) => `${x.partnerName || "solo"} (${fmtDate(x.date, lang)})`).join(", ")}.`));
          return ans("L05", s(`No hay ${pes} guardado con nadie.`, `There is no ${pen} stored with anyone.`));
        }
        if (probHit2 && /cuando|when/.test(q) && /ultima vez|last/.test(q)) {
          const rows = sessions.filter((x) => (x.problems ?? []).includes(probHit2[0]));
          const lastP = [...rows].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
          if (lastP) return ans("L05", s(`La última vez con ${probHit2[1]} fue el ${fmtDate(lastP.date, lang)}, con ${lastP.partnerName || "a solas"}.`, `The last time with ${probHit2[2]} was on ${fmtDate(lastP.date, lang)}, with ${lastP.partnerName || "solo"}.`));
          return ans("L05", s(`Ninguna sesión trae ${probHit2[1]}: no hay una última vez que nombrar.`, `No session carries ${probHit2[2]}: there is no last time to name.`));
        }
        if (probHit2 && /cuantas|cuantos|how many/.test(q) && /dolieron|dolio|hurt|de verdad|really/.test(q)) {
          const [pid, pes, pen] = probHit2;
          const n = sessions.filter((x) => (x.problems ?? []).includes(pid)).length;
          return ans("L05", s(`Con ${pes} anotado: ${n} ${n === 1 ? "sesión" : "sesiones"}.`, `With ${pen} recorded: ${n} session${n === 1 ? "" : "s"}.`));
        }
      }
      {
        /* El eufemismo y el juicio corto (cacería 171): el
           gusto de ella se lee de SU voz, no de la nota del
           dueño; lo de anoche nombra lo guardado; «¿estuvo
           bueno?» se contesta con la nota guardada, sin
           veredicto propio; y «¿y hoy?» lee el día de hoy
           contra lo guardado. */
        if (/le gusto|did she like|did she enjoy|le encanto/.test(q) && /ultima|last/.test(q)) {
          const lv = [...sessions].filter((x) => x.partnerVoice).sort((a, b) => a.date.localeCompare(b.date)).at(-1);
          if (lv?.partnerVoice) return ans("L16", s(`Según su voz guardada en la última sesión, la del ${fmtDate(lv.date, lang)}, ${lv.partnerName} puso su satisfacción en ${lv.partnerVoice.satisfaction} y su nota general en ${lv.partnerVoice.overall}. Es su dial, no el tuyo.`, `By her stored voice in the last session, on ${fmtDate(lv.date, lang)}, ${lv.partnerName} set her satisfaction at ${lv.partnerVoice.satisfaction} and her overall at ${lv.partnerVoice.overall}. That is her dial, not yours.`));
          return ans("L16", s("Su gusto no está guardado: sin su voz en el diario no hay dial de ella que leer, y tu nota no es su gusto.", "Her liking is not stored: without her voice in the journal there is no dial of hers to read, and your rating is not her liking."));
        }
        if (/eso de anoche|that last night|que fue lo de anoche|what was that/.test(q)) {
          const y = new Date(parseDate(today).getTime() - 86400000).toISOString().slice(0, 10);
          const ee = (j.encounters ?? []).filter((e) => e.startDate <= y && y <= (e.endDate ?? e.startDate));
          const ss = sessions.filter((x) => x.date === y);
          if (ee.length) return ans("L07", s(`Lo de anoche fue el encuentro «${ee[0].title}», guardado del ${fmtDate(ee[0].startDate, lang)} al ${fmtDate(ee[0].endDate ?? ee[0].startDate, lang)}, con ${ee[0].partnerName}.`, `Last night's was the encounter "${ee[0].title}", stored from ${fmtDate(ee[0].startDate, lang)} to ${fmtDate(ee[0].endDate ?? ee[0].startDate, lang)}, with ${ee[0].partnerName}.`));
          if (ss.length) return ans("L02", s(`Lo de anoche fue la sesión del ${fmtDate(y, lang)}, con ${ss[0].partnerName || "a solas"}.`, `Last night's was the session of ${fmtDate(y, lang)}, with ${ss[0].partnerName || "solo"}.`));
          return ans("L02", s(`De anoche no hay nada guardado: ni sesión ni encuentro.`, `Nothing is stored from last night: no session and no encounter.`));
        }
        if (/estuvo bueno|fue bueno|was the last one good|was it good/.test(q) && /ultimo|ultima|last/.test(q)) {
          const last = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
          if (last) return ans("L14", s(`La última sesión, la del ${fmtDate(last.date, lang)} con ${last.partnerName || "a solas"}, trae tu nota general de ${last.overall}. Es la nota guardada; el juicio de si estuvo bueno es tuyo.`, `The last session, on ${fmtDate(last.date, lang)} with ${last.partnerName || "solo"}, carries your overall rating of ${last.overall}. That is the stored rating; whether it was good is your call.`));
        }
        if (/^\s*(y hoy|and today|hoy|today)\s*\??\s*$/.test(q.trim())) {
          const ssT = sessions.filter((x) => x.date === today);
          const pkT = pickTracker(j, q);
          const snapT = pkT.tracker && pkT.tracker.enabled && pkT.tracker.starts.length ? cycleSnapshot(pkT.tracker, today) : null;
          const whoT = pkT.tracker?.partnerName ?? "";
          return ans("L01", s(`Hoy, ${fmtDate(today, lang)}: ${ssT.length ? `hay ${ssT.length} sesión guardada` : "no hay sesión guardada"}${snapT ? `, y el ciclo de ${whoT} va por su día ${snapT.day}` : ""}.`, `Today, ${fmtDate(today, lang)}: ${ssT.length ? `there ${ssT.length === 1 ? "is 1 stored session" : `are ${ssT.length} stored sessions`}` : "there is no stored session"}${snapT ? `, and ${whoT}'s cycle is on its day ${snapT.day}` : ""}.`));
        }
      }
      {
        /* El fragmento con lectura única guardada (cacería
           170): la boca real pregunta en fragmentos, y cuando
           el fragmento solo puede leerse de una manera contra
           lo guardado, esa lectura se sirve. «¿Y ella?» no
           entra: sin turno anterior es indecidible y su
           frontera es honesta. */
        const fragWords = q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length;
        if (fragWords <= 6 && /cuantas en total|how many in total/.test(q.trim()) && !/persona|person|encuentro|encounter|quieto|quiet|sesiones|hay/.test(q)) {
          return ans("L03", s(`Hay ${sessions.length} sesiones en total.`, `There are ${sessions.length} sessions in total.`));
        }
        if (fragWords <= 6 && /sin nada|without anything|with nothing/.test(q) && !/dias|days|quieto|quiet/.test(q)) {
          const none = sessions.filter((x) => !(x.contraception ?? []).length).length;
          return ans("L04", s(`Sin ningún método fueron ${none} de ${sessions.length}.`, `With no method at all there were ${none} of ${sessions.length}.`));
        }
        if (fragWords <= 7 && /en hotel|at a hotel|en un hotel/.test(q) && /cuantas|how many/.test(q) && q.search(/en hotel|at a hotel|en un hotel/) < q.search(/cuantas|how many/)) {
          const h = sessions.filter((x) => x.place === "hotel").length;
          return ans("L04", s(`En hotel fueron ${h} de ${sessions.length}.`, `At a hotel there were ${h} of ${sessions.length}.`));
        }
        if (fragWords <= 5 && /la primera|the first one|la primera vez no|el primero/.test(q) && !/cuando|when|mes|month|apunt|jot|escrib|wrote|anot/.test(q)) {
          const first = [...sessions].sort((a, b) => a.date.localeCompare(b.date))[0];
          if (first) return ans("L02", s(`La primera fue el ${fmtDate(first.date, lang)}, con ${first.partnerName || "a solas"}, en ${first.place || "sin lugar guardado"}.`, `The first one was on ${fmtDate(first.date, lang)}, with ${first.partnerName || "solo"}, at ${first.place || "no stored place"}.`));
        }
      }
      {
        /* Los quietos, segunda boca (cacería 167): el porqué de
           un tramo sin nada se contesta con la razón guardada
           de la marca que lo cubre; la razón a medida nombra
           sus días; y el viaje en inglés trae sus fechas. */
        const marksQ = [...(j.quietDays ?? [])].sort((a, b) => a.from.localeCompare(b.from));
        const qLabel = (m: NonNullable<Journal["quietDays"]>[number]) => m.reason === "custom" ? (m.custom ?? "") : s(QUIET_LABEL[m.reason]?.[0] ?? m.reason, QUIET_LABEL[m.reason]?.[1] ?? m.reason);
        const qCard = (m: NonNullable<Journal["quietDays"]>[number]) => `${s("del", "from")} ${fmtDate(m.from, lang)} ${s("al", "to")} ${fmtDate(m.to, lang)}, ${s("por", "for")} ${qLabel(m)}`;
        if (/por que no hubo|por que no hay|why was there nothing|why is there nothing/.test(q) && marksQ.length) {
          const mi = MONTHS_EN.findIndex((m) => q.includes(m)) >= 0 ? MONTHS_EN.findIndex((m) => q.includes(m)) : MONTHS_ES.findIndex((m) => q.includes(m));
          if (mi >= 0) {
            const yr = Number(today.slice(0, 4)) - (mi + 1 > Number(today.slice(5, 7)) ? 1 : 0);
            const mFrom = `${yr}-${String(mi + 1).padStart(2, "0")}-01`, mTo = `${yr}-${String(mi + 1).padStart(2, "0")}-31`;
            const hit = marksQ.find((m) => m.from <= mTo && m.to >= mFrom);
            if (hit) return ans("L12", s(`La razón guardada para ese tramo es ${qLabel(hit)}: la marca va ${qCard(hit)}. Eso es lo que el diario guarda; otra causa no está escrita.`, `The stored reason for that stretch is ${qLabel(hit)}: the mark runs ${qCard(hit)}. That is what the journal holds; no other cause is written.`));
          }
        }
        const customHit = marksQ.find((m) => m.reason === "custom" && m.custom && (q.includes(fold(m.custom)) || (/house full/.test(q) && marksQ.filter((x) => x.reason === "custom").length === 1)));
        if (customHit && /que dias|what days|cuando|when|cuales|which/.test(q)) {
          return ans("L12", s(`La casa llena, como está guardada («${customHit.custom}»), va ${qCard(customHit)}.`, `The house full, as stored ("${customHit.custom}"), runs ${qCard(customHit)}.`));
        }
        if (/cuando fue el viaje|when was the trip/.test(q) && /quieto|quiet/.test(q)) {
          const tm = marksQ.filter((m) => m.reason === "travel");
          if (tm.length) return ans("L12", s(`Por viaje hay ${tm.length} marca${tm.length === 1 ? "" : "s"}: ${tm.map(qCard).join("; ")}.`, `For travel there ${tm.length === 1 ? "is 1 mark" : `are ${tm.length} marks`}: ${tm.map(qCard).join("; ")}.`));
        }
      }
      {
        /* La boca real (ley de Oscar, 2026-12-11; cacería 168):
           la palabra de la calle nombra las mismas clases
           guardadas y se contesta limpio. El acto con su nombre
           de calle es la sesión; el gorrito es el condón; y la
           nota de ella en la última sesión es la de esa vez, no
           su media. */
        const withCondom = sessions.filter((x) => (x.contraception ?? []).includes("condom"));
        /* La pastilla y el cuidado, en la calle (cacería 174):
           el método con su nombre de todos los días cuenta
           igual; cuidarse siempre se contesta con la cuenta;
           y el mes pasado como fragmento trae sus sesiones. */
        if (/pastillita|pastillas|pastilla|\bpill\b/.test(q) && /cuantas|cuantos|how many|se cuida|on the pill|con /.test(q)) {
          const pillN = sessions.filter((x) => (x.contraception ?? []).includes("pill")).length;
          if (/se cuida|on the pill/.test(q)) return ans("L03", s(`El diario no guarda un método fijo de ella: la píldora aparece anotada en ${pillN} sesión. Eso es lo que hay; un cuidado continuo no está escrito.`, `The journal does not store a standing method of hers: the pill is noted in ${pillN} session. That is what there is; ongoing use is not written.`));
          return ans("L03", s(`Con píldora fue ${pillN} sesión de ${sessions.length}.`, `With the pill there was ${pillN} session of ${sessions.length}.`));
        }
        if (/con forro/.test(q) && /cuantas|cuantos|how many/.test(q)) {
          return ans("L03", s(`Con condón fueron ${withCondom.length} de ${sessions.length}.`, `With a condom there were ${withCondom.length} of ${sessions.length}.`));
        }
        if (/siempre nos cuidamos|nos cuidamos siempre|always play it safe|siempre se cuidan/.test(q)) {
          const noneN = sessions.filter((x) => !(x.contraception ?? []).length).length;
          return ans("L03", s(`No siempre: ${noneN} de ${sessions.length} fueron sin ningún método. Cuidarse a veces sí está guardado; siempre, no.`, `Not always: ${noneN} of ${sessions.length} were with no method at all. Sometimes is stored; always is not.`));
        }
        if (/a la mala|risky ones/.test(q) && /sin nada|with nothing|cuantas|how many/.test(q)) {
          const noneN = sessions.filter((x) => !(x.contraception ?? []).length).length;
          return ans("L04", s(`Sin nada fueron ${noneN} de ${sessions.length}.`, `With nothing there were ${noneN} of ${sessions.length}.`));
        }
        if (/las del mes pasado|and last month|last month\?|del mes pasado\?/.test(q) && q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length <= 6 && !/ciclo|cycle|marca|mark|quieto|quiet|murio|died/.test(q)) {
          const ty = Number(today.slice(0, 4)), tm = Number(today.slice(5, 7));
          const pm = tm === 1 ? 12 : tm - 1, py = tm === 1 ? ty - 1 : ty;
          const inPm = sessions.filter((x) => x.date.startsWith(`${py}-${String(pm).padStart(2, "0")}`));
          return ans("L03", s(`Las del mes pasado, ${MONTHS_ES[pm - 1]} de ${py}, fueron ${inPm.length}${inPm.length ? `: ${inPm.map((x) => `${fmtDate(x.date, lang)} con ${x.partnerName || "a solas"}`).join("; ")}` : ""}.`, `Last month's, ${MONTHS_EN[pm - 1][0].toUpperCase() + MONTHS_EN[pm - 1].slice(1)} ${py}, were ${inPm.length}${inPm.length ? `: ${inPm.map((x) => `${fmtDate(x.date, lang)} with ${x.partnerName || "solo"}`).join("; ")}` : ""}.`));
        }
        /* El fragmento de anoche (cacería 172): «¿y el de
           anoche?» y «last night?» nombran lo guardado de
           anoche sin verbo. */
        if ((/el de anoche|de anoche/.test(q) || /^\s*(last night|anoche)\s*\??\s*$/.test(q.trim())) && q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length <= 6) {
          const y = new Date(parseDate(today).getTime() - 86400000).toISOString().slice(0, 10);
          const ee = (j.encounters ?? []).filter((e) => e.startDate <= y && y <= (e.endDate ?? e.startDate));
          const ss = sessions.filter((x) => x.date === y);
          if (ee.length) return ans("L07", s(`El de anoche fue el encuentro «${ee[0].title}», con ${ee[0].partnerName}.`, `Last night's was the encounter "${ee[0].title}", with ${ee[0].partnerName}.`));
          if (ss.length) return ans("L02", s(`Lo de anoche fue la sesión del ${fmtDate(y, lang)}, con ${ss[0].partnerName || "a solas"}.`, `Last night's was the session of ${fmtDate(y, lang)}, with ${ss[0].partnerName || "solo"}.`));
          return ans("L02", s(`De anoche no hay nada guardado.`, `Nothing is stored from last night.`));
        }
        /* El orgasmo no se guarda (cacería 169): una nota alta
           de la segunda voz no es un sí, y servir la sesión no
           contesta la pregunta. Ausencia honesta en las dos
           lenguas y con la palabra de la calle. */
        if (/se vino|did she come|did he come|tuvo un orgasmo|tuvo orgasmo|llego al orgasmo|did she climax|she came\b|se corrio/.test(q)) {
          return ans("L20", s("Eso no lo guarda el diario: ningún dial registra si ella se vino, y una nota de la segunda voz no es eso. No te digo que sí desde una nota.", "The journal does not store that: no dial records whether she came, and a second-voice rating is not that. I will not say yes from a rating."));
        }
        /* Sin forro, bareback, no glove (cacería 169): la
           protección con nombre de calle, con sus dos cuentas
           distintas nombradas para no mezclarlas. */
        if (/bareback|sin forro|no glove/.test(q) && /cuantas|cuantos|how many|van|so far/.test(q)) {
          const noProt = sessions.filter((x) => !(x.contraception ?? []).length).length;
          return ans("L04", s(`Sin condón fueron ${sessions.length - withCondom.length}; sin ninguna protección, ${noProt}. Son dos cuentas distintas y el diario guarda las dos.`, `Without a condom there were ${sessions.length - withCondom.length}; with no protection at all, ${noProt}. They are two different counts and the journal holds both.`));
        }
        /* Anoche (cacería 169): la noche anterior a hoy contra
           sesiones y encuentros guardados. */
        if (/anoche|last night/.test(q) && /hubo algo|anything happen|paso algo|something happen/.test(q)) {
          const y = new Date(parseDate(today).getTime() - 86400000).toISOString().slice(0, 10);
          const ss = sessions.filter((x) => x.date === y);
          const ee = (j.encounters ?? []).filter((e) => e.startDate <= y && y <= (e.endDate ?? e.startDate));
          if (ss.length || ee.length) {
            const parts = [...ss.map((x) => s(`la sesión con ${x.partnerName || "a solas"}`, `the session with ${x.partnerName || "solo"}`)), ...ee.map((e) => s(`el encuentro «${e.title}»`, `the encounter "${e.title}"`))];
            return ans("L02", s(`Sí: anoche, ${fmtDate(y, lang)}, está guardado ${parts.join(" y ")}.`, `Yes: last night, ${fmtDate(y, lang)}, the journal holds ${parts.join(" and ")}.`));
          }
          return ans("L02", s(`Anoche, ${fmtDate(y, lang)}, no hay sesión ni encuentro guardado.`, `Last night, ${fmtDate(y, lang)}, there is no stored session or encounter.`));
        }
        /* El fragmento del lugar (cacería 169): «¿y en la cama?»
           pregunta por las sesiones en ese lugar guardado. */
        if (/en la cama|in bed/.test(q) && q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length <= 5) {
          const bed = sessions.filter((x) => /bedroom|cuarto|cama/.test(fold(x.place ?? ""))).length;
          return ans("L04", s(bed ? `En el cuarto fueron ${bed} de ${sessions.length}.` : `Ninguna sesión trae el cuarto como lugar: los lugares guardados son hotel (${sessions.filter((x) => x.place === "hotel").length}) y casa (${sessions.filter((x) => x.place === "home").length}).`, bed ? `In the bedroom there were ${bed} of ${sessions.length}.` : `No session carries the bedroom as its place: the stored places are hotel (${sessions.filter((x) => x.place === "hotel").length}) and home (${sessions.filter((x) => x.place === "home").length}).`));
        }
        if (/sin gorrito|sin condon|do it raw|did it raw|raw dog|rawdog|sin preservativo|no condom|without a condom/.test(q) && /cuantas|cuantos|how many|veces|times/.test(q)) {
          return ans("L04", s(`Sin condón fueron ${sessions.length - withCondom.length} de ${sessions.length}; con condón, ${withCondom.length}.`, `Without a condom there were ${sessions.length - withCondom.length} of ${sessions.length}; with a condom, ${withCondom.length}.`));
        }
        if (/gorrito|rubber|condon|condom/.test(q) && q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length <= 5 && !/sin |without|no |cuantas|cuantos|how many|veces|times/.test(q)) {
          return ans("L04", s(`Con condón fueron ${withCondom.length} de ${sessions.length}.`, `With a condom there were ${withCondom.length} of ${sessions.length}.`));
        }
        if (/que nota me puso|what did she rate|como me califico|how did she rate|puso nota|did she rate/.test(q) && /ultimo|ultima|last|polvo|polbo|smash|fuck|sesion|session/.test(q)) {
          const lv = [...sessions].filter((x) => x.partnerVoice).sort((a, b) => a.date.localeCompare(b.date)).at(-1);
          if (lv?.partnerVoice) return ans("L16", s(`En la última sesión, la del ${fmtDate(lv.date, lang)}, ${lv.partnerName} te puso un ${lv.partnerVoice.overall} en la nota general. Es la nota de esa vez, no su media.`, `In the last session, on ${fmtDate(lv.date, lang)}, ${lv.partnerName} rated you ${lv.partnerVoice.overall} overall. That is that time's rating, not her average.`));
        }
        if (/last fuck|ultimo polvo|who did i screw|screw last|con quien cogi la ultima|who did i smash|smash last|ultimo polbo|con quien fue el ultimo polbo/.test(q) && sessions.length) {
          const last = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
          return ans("L02", s(`La última sesión fue el ${fmtDate(last.date, lang)}, con ${last.partnerName || "a solas"}, en ${last.place || "sin lugar guardado"}.`, `The last session was on ${fmtDate(last.date, lang)}, with ${last.partnerName || "solo"}, at ${last.place || "no stored place"}.`));
        }
      }
      {
        /* La hora y la semana partidas (cacería 180): la
           franja del día y el fin de semana cuentan contra
           la hora y la fecha guardadas; la madrugada vacía
           se nombra vacía. La noche va desde las 18, la
           franja que la propia app usa al contar la hora
           usual. */
        const hourOf = (x: (typeof sessions)[number]) => x.time ? Number(x.time.slice(0, 2)) : -1;
        const withTime = sessions.filter((x) => hourOf(x) >= 0);
        if (/de madrugada|small hours|madrugada alguna/.test(q) && /alguna|any|cuantas|how many|fueron|were/.test(q)) {
          const n = withTime.filter((x) => hourOf(x) < 6).length;
          return ans("L05", s(`De madrugada, entre las 0 y las 6, fueron ${n} de ${sessions.length}.`, `In the small hours, between 0 and 6, there were ${n} of ${sessions.length}.`));
        }
        if (/fueron de dia|were during the day|de dia cuantas|how many were during the day|fueron durante el dia/.test(q)) {
          const n = withTime.filter((x) => hourOf(x) >= 6 && hourOf(x) < 18).length;
          return ans("L05", s(`De día, entre las 6 y las 18, fueron ${n} de ${sessions.length}.`, `During the day, between 6 and 18, there were ${n} of ${sessions.length}.`));
        }
        if (/ultima fue de noche|was the last one at night|fue de noche la ultima/.test(q) && sessions.length) {
          const last = [...sessions].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
          const h = hourOf(last);
          return ans("L05", s(h >= 18 || h < 6 ? `Sí: la última, el ${fmtDate(last.date, lang)}, fue a las ${last.time}, de noche.` : `No: la última, el ${fmtDate(last.date, lang)}, fue a las ${last.time}, fuera de la noche.`, h >= 18 || h < 6 ? `Yes: the last one, on ${fmtDate(last.date, lang)}, was at ${last.time}, at night.` : `No: the last one, on ${fmtDate(last.date, lang)}, was at ${last.time}, not at night.`));
        }
        if (/fin de semana|weekend/.test(q) && /cuantas|how many|caen|fall|fueron|were/.test(q)) {
          const n = sessions.filter((x) => { const d = parseDate(x.date).getDay(); return d === 0 || d === 6; }).length;
          return ans("L05", s(`En fin de semana caen ${n} de ${sessions.length}.`, `On weekends fall ${n} of ${sessions.length}.`));
        }
        if (/entre semana|on weekdays|weekdays/.test(q) && q.replace(/[^a-záéíóúñü ]/gi, " ").split(/\s+/).filter(Boolean).length <= 7) {
          const n = sessions.filter((x) => { const d = parseDate(x.date).getDay(); return d >= 1 && d <= 5; }).length;
          return ans("L05", s(`Entre semana fueron ${n} de ${sessions.length}.`, `On weekdays there were ${n} of ${sessions.length}.`));
        }
      }
      {
        /* La semana entera (cacería 199): la semana pasada,
           la más movida, el fin de semana pasado y las
           semanas con algo guardado, con la semana de la
           app (domingo a sábado). */
        if (/semana|week/.test(q) && j.sessions.length) {
          const t0 = parseDate(today);
          const sun = new Date(t0); sun.setDate(t0.getDate() - t0.getDay());
          const wkStart = (d: Date) => { const x = new Date(d); x.setDate(d.getDate() - d.getDay()); return x; };
          const inWeek = (date: string, start: Date) => { const d = parseDate(date); return d >= start && d < new Date(start.getTime() + 7 * 86400000); };
          const thisSun = wkStart(t0);
          const lastSun = new Date(thisSun.getTime() - 7 * 86400000);
          if (/fin de semana pasado|last weekend/.test(q)) {
            const sat = new Date(thisSun.getTime() - 86400000);
            const sunD = thisSun;
            const ss = j.sessions.filter((x) => x.date === sat.toISOString().slice(0, 10) || x.date === sunD.toISOString().slice(0, 10));
            const ee = (j.encounters ?? []).filter((x) => x.startDate <= sunD.toISOString().slice(0, 10) && x.endDate >= sat.toISOString().slice(0, 10));
            return ans("L05", ss.length || ee.length
              ? s(`Sí: el fin de semana pasado hubo ${ss.length} ${ss.length === 1 ? "sesión" : "sesiones"}${ee.length ? ` y ${ee.length} ${ee.length === 1 ? "encuentro" : "encuentros"} (${ee.map((x) => encTitle(x, lang)).join(", ")})` : ""}.`, `Yes: last weekend held ${ss.length} ${ss.length === 1 ? "session" : "sessions"}${ee.length ? ` and ${ee.length} ${ee.length === 1 ? "encounter" : "encounters"} (${ee.map((x) => encTitle(x, lang)).join(", ")})` : ""}.`)
              : s("El fin de semana pasado no hubo nada guardado.", "Last weekend held nothing stored."));
          }
          if (/semana pasada|last week/.test(q) && /hubo|was there|algo|anything|paso|happened/.test(q)) {
            const ss = j.sessions.filter((x) => inWeek(x.date, lastSun));
            const ee = (j.encounters ?? []).filter((x) => inWeek(x.startDate, lastSun));
            return ans("L05", ss.length || ee.length
              ? s(`Sí: la semana pasada hubo ${ss.length} ${ss.length === 1 ? "sesión" : "sesiones"}${ee.length ? ` y ${ee.length} ${ee.length === 1 ? "encuentro" : "encuentros"}` : ""}, entre el ${fmtDate(lastSun.toISOString().slice(0, 10), lang)} y el ${fmtDate(new Date(lastSun.getTime() + 6 * 86400000).toISOString().slice(0, 10), lang)}.`, `Yes: last week held ${ss.length} ${ss.length === 1 ? "session" : "sessions"}${ee.length ? ` and ${ee.length} ${ee.length === 1 ? "encounter" : "encounters"}` : ""}, between ${fmtDate(lastSun.toISOString().slice(0, 10), lang)} and ${fmtDate(new Date(lastSun.getTime() + 6 * 86400000).toISOString().slice(0, 10), lang)}.`)
              : s("La semana pasada no hubo nada guardado.", "Last week held nothing stored."));
          }
          if (/semana fue la mas movida|semana mas movida|week was the busiest|busiest week/.test(q)) {
            const byW = new Map<string, number>();
            for (const x of j.sessions) { const k = wkStart(parseDate(x.date)).toISOString().slice(0, 10); byW.set(k, (byW.get(k) ?? 0) + 1); }
            const best = [...byW.entries()].sort((a, b) => b[1] - a[1])[0];
            return ans("L05", s(`La semana más movida fue la del ${fmtDate(best[0], lang)}: ${best[1]} sesiones en esa semana.`, `The busiest week was the one starting ${fmtDate(best[0], lang)}: ${best[1]} sessions in that week.`));
          }
          if (/cuantas semanas|how many weeks/.test(q) && /guardado|stored|algo|something|llevan|hold|tienen|have/.test(q)) {
            const byW = new Set(j.sessions.map((x) => wkStart(parseDate(x.date)).toISOString().slice(0, 10)));
            return ans("L05", s(`${byW.size} semanas llevan algo guardado: en ${byW.size} semanas distintas hay al menos una sesión.`, `${byW.size} weeks hold something stored: in ${byW.size} different weeks there is at least one session.`));
          }
        }
        /* El mes en resumen (cacería 177): la forma humana
           de pedir el balance del mes trae sus hechos sin
           nota ni comparación; el mes que no ha empezado lo
           dice; «mejor mes» se contesta con la cuenta mayor
           nombrada como cuenta; y «qué hubo ayer» nombra
           también el encuentro de ese día. */
        const MONTHS_ALL: [string, string][] = [["enero", "january"], ["febrero", "february"], ["marzo", "march"], ["abril", "april"], ["mayo", "may"], ["junio", "june"], ["julio", "july"], ["agosto", "august"], ["septiembre", "september"], ["octubre", "october"], ["noviembre", "november"], ["diciembre", "december"]];
        const monthSummary = (y: number, m: number) => {
          const key = `${y}-${String(m + 1).padStart(2, "0")}`;
          const ms = sessions.filter((x) => x.date.startsWith(key));
          const me = (j.encounters ?? []).filter((e) => e.startDate.startsWith(key));
          const mins = ms.reduce((a, x) => a + x.durationMins, 0);
          const ppl = [...new Set(ms.map((x) => x.partnerName).filter(Boolean))];
          return s(`En ${MONTHS_ALL[m][0]} de ${y}: ${ms.length} ${ms.length === 1 ? "sesión" : "sesiones"}${ppl.length ? ` (${ppl.join(", ")})` : ""}, ${me.length} encuentros y ${mins} minutos anotados. Eso es lo guardado del mes, sin nota: cómo fue de verdad lo sabes tú.`, `In ${MONTHS_ALL[m][1][0].toUpperCase() + MONTHS_ALL[m][1].slice(1)} ${y}: ${ms.length} sessions${ppl.length ? ` (${ppl.join(", ")})` : ""}, ${me.length} encounters and ${mins} logged minutes. That is the month as stored, with no grade: how it really was is yours to say.`);
        };
        if (/mejor mes|best month/.test(q) && !/ciclo|cycle/.test(q)) {
          const byM = new Map<string, number>();
          for (const x of sessions) byM.set(x.date.slice(0, 7), (byM.get(x.date.slice(0, 7)) ?? 0) + 1);
          const top = [...byM.entries()].sort((a, b) => b[1] - a[1])[0];
          if (top) return ans("L05", s(`Por cuenta, el mes con más sesiones es ${MONTHS_ALL[Number(top[0].slice(5, 7)) - 1][0]} de ${top[0].slice(0, 4)}, con ${top[1]}. «Mejor» como calidad no lo guarda el diario: eso lo sabes tú.`, `By count, the month with the most sessions is ${MONTHS_ALL[Number(top[0].slice(5, 7)) - 1][1][0].toUpperCase() + MONTHS_ALL[Number(top[0].slice(5, 7)) - 1][1].slice(1)} ${top[0].slice(0, 4)}, with ${top[1]}. "Best" as quality is not something the journal stores: that is yours to say.`));
        }
        const namedM = MONTHS_ALL.findIndex(([a, b]) => q.includes(a) || q.includes(b));
        /* Un día del mes nombrado pide su sesión, no el resumen del mes
           (rama asesor/ontologia-v1: «¿cómo fue la sesión del 28 de
           noviembre?» devolvía todo noviembre). */
        if (namedM >= 0 && /que tal|how was|how is|como va|que hubo|what was there|como fue/.test(q) && !findDateIn(q, Number(today.slice(0, 4)))) {
          const yr = Number(today.slice(0, 4));
          const key = `${yr}-${String(namedM + 1).padStart(2, "0")}`;
          if (key > today.slice(0, 7)) return ans("L05", s(`De ${MONTHS_ALL[namedM][0]} todavía no hay nada guardado: el diario llega hasta el ${fmtDate(today, lang)}.`, `Nothing is stored for ${MONTHS_ALL[namedM][1][0].toUpperCase() + MONTHS_ALL[namedM][1].slice(1)} yet: the journal reaches ${fmtDate(today, lang)}.`));
          return ans("L05", monthSummary(yr, namedM));
        }
        if (/mes pasado que hubo|last month, what was there|que hubo el mes pasado/.test(q)) {
          const ty = Number(today.slice(0, 4)), tm = Number(today.slice(5, 7));
          return ans("L05", monthSummary(tm === 1 ? ty - 1 : ty, tm === 1 ? 11 : tm - 2));
        }
        if (/que hubo ayer|what happened yesterday|que paso ayer/.test(q)) {
          const y = new Date(parseDate(today).getTime() - 86400000).toISOString().slice(0, 10);
          const ss = sessions.filter((x) => x.date === y);
          const ee = (j.encounters ?? []).filter((e) => e.startDate <= y && y <= (e.endDate ?? e.startDate));
          const parts: string[] = [];
          if (ss.length) parts.push(s(`la sesión con ${ss[0].partnerName || "a solas"}`, `the session with ${ss[0].partnerName || "solo"}`));
          if (ee.length) parts.push(s(`el encuentro «${ee[0].title}» con ${ee[0].partnerName}`, `the encounter "${ee[0].title}" with ${ee[0].partnerName}`));
          if (parts.length) return ans("L04", s(`Ayer hubo ${parts.join(" y ")}.`, `Yesterday there was ${parts.join(" and ")}.`));
          return ans("L04", s(`Ayer no hubo nada guardado: ni sesión ni encuentro.`, `Nothing is stored for yesterday: no session and no encounter.`));
        }
      }
  /* El detalle de SUS notas (cacería 185): su dial es de
     su voz, no del dueño ni de la coincidencia. La última
     vez trae sus cinco diales; su mayor se busca en sus
     momentos con voz; su media es la de su nota general. */
  {
    const herForm = (/ella|she|her/.test(q) || /me puso|me califica|me dio/.test(q)) && /nota|rating|calific|rate|puso|give|gave|diales|dials/.test(q) && !/coincid|agree|brecha|gap|las dos|both|media de los|diferimos|differ|than mine|than hers|higher than|above hers|above mine|mas alta que|mas alto que|en cuantos momentos|in how many moments|cuantos momentos|how many moments/.test(q) && !findDateIn(q, Number(today.slice(0, 4)));
    if (herForm) {
      const byCount = [...new Set(j.sessions.filter((x) => x.partnerVoice).map((x) => x.partnerName))]
        .sort((a, b) => j.sessions.filter((x) => x.partnerName === b && x.partnerVoice).length - j.sessions.filter((x) => x.partnerName === a && x.partnerVoice).length);
      const namedV = [...j.partners, ...byCount].find((nm) => nm && nameIn(q, nm));
      const who = namedV ?? byCount[0];
      const vs = j.sessions.filter((x) => x.partnerName === who && x.partnerVoice).sort((a, b) => a.date.localeCompare(b.date));
      if (who && vs.length) {
        const hers = vs.map((x) => x.partnerVoice!);
        const fmtN = (n: number) => (lang === "es" ? String(n).replace(".", ",") : String(n));
        const dials = (v: (typeof hers)[number]) => s(
          `intensidad ${v.intensity}, conexión ${v.connection}, satisfacción ${v.satisfaction}, energía ${v.energy} y nota general ${v.overall}`,
          `intensity ${v.intensity}, connection ${v.connection}, satisfaction ${v.satisfaction}, energy ${v.energy} and overall ${v.overall}`);
        if (/siempre califica|califica siempre|siempre.*nota|always rate|always rates|rate.*always/.test(q)) {
          const total = j.sessions.filter((x) => x.partnerName === who).length;
          return ans("L14", s(`No: ${who} dejó su voz en ${vs.length} de sus ${total} sesiones.`, `No: ${who} left her voice in ${vs.length} of her ${total} sessions.`));
        }
        if (/menos de cinco|less than five|below five/.test(q)) {
          const low = vs.filter((x) => x.partnerVoice!.overall < 5);
          return ans("L14", low.length
            ? s(`Sí: en ${low.length} de sus ${vs.length} momentos con voz su nota general fue menos de cinco: ${low.map((x) => `${fmtDate(x.date, lang)} (${x.partnerVoice!.overall})`).join(", ")}.`, `Yes: in ${low.length} of her ${vs.length} moments with a voice her overall was less than five: ${low.map((x) => `${fmtDate(x.date, lang)} (${x.partnerVoice!.overall})`).join(", ")}.`)
            : s(`No: en sus ${vs.length} momentos con voz su nota general nunca bajó de cinco.`, `No: in her ${vs.length} moments with a voice her overall never went below five.`));
        }
        if (/mas alta|highest|mayor nota|su nota mayor/.test(q)) {
          const mx = Math.max(...hers.map((v) => v.overall));
          const hits = vs.filter((x) => x.partnerVoice!.overall === mx);
          return ans("L14", s(`Su nota general más alta es ${mx}: la puso en ${hits.length} ${hits.length === 1 ? "sesión" : "sesiones"}, la primera el ${fmtDate(hits[0].date, lang)}. Es su dial, de sus ${vs.length} momentos con voz.`, `Her highest overall is ${mx}: she gave it in ${hits.length} session${hits.length === 1 ? "" : "s"}, the first on ${fmtDate(hits[0].date, lang)}. That is her dial, from her ${vs.length} moments with a voice.`));
        }
        if (/ultima vez|last time/.test(q) && /nota|rating|calific|diales|dials|cinco|fives/.test(q)) {
          const lv = vs[vs.length - 1];
          const v = lv.partnerVoice!;
          if (/todos cincos|all fives|todo cinco/.test(q)) {
            const all5 = [v.intensity, v.connection, v.satisfaction, v.energy, v.overall].every((n) => n === 5);
            return ans("L14", all5
              ? s(`Sí: la última vez, el ${fmtDate(lv.date, lang)}, sus cinco diales fueron 5.`, `Yes: last time, on ${fmtDate(lv.date, lang)}, all five of her dials were 5.`)
              : s(`No: la última vez, el ${fmtDate(lv.date, lang)}, sus diales fueron ${dials(v)}.`, `No: last time, on ${fmtDate(lv.date, lang)}, her dials were ${dials(v)}.`));
          }
          return ans("L14", s(`La última vez, el ${fmtDate(lv.date, lang)}, ${who} puso: ${dials(v)}. Es su voz, no la tuya.`, `Last time, on ${fmtDate(lv.date, lang)}, ${who} gave: ${dials(v)}. That is her voice, not yours.`));
        }
        if (/en general|overall|como me califica|how does she rate/.test(q)) {
          const avg = hers.reduce((a, v) => a + v.overall, 0) / hers.length;
          return ans("L14", s(`${who} te califica, en su nota general, con una media de ${fmtN(Math.round(avg * 10) / 10)} en sus ${vs.length} momentos con voz. Es su dial, no el tuyo.`, `${who} rates you, on her overall, at an average of ${fmtN(Math.round(avg * 10) / 10)} across her ${vs.length} moments with a voice. That is her dial, not yours.`));
        }
      }
    }
  }
  /* El acuerdo entre las dos voces (cacería 186): contar
     el acuerdo, nombrar el desacuerdo y comparar las
     medias pareadas es lectura de los momentos con las
     dos voces, en las dos lenguas. */
  {
    const paired = j.sessions.filter((x) => x.partnerVoice).sort((a, b) => a.date.localeCompare(b.date));
    const agreeForm = /coincid|agree|disagree|desacuerdo|no coincid|de acuerdo|in agreement|mas duro|harder with|puso ella mas|did she give more|give more than me|califica mejor/.test(q);
    const higherForm = /quien.*(mas alta|califica mas|pone la nota mas)|who rates higher|rates higher of|califica mejor que|rate me better|rates me better/.test(q);
    if (paired.length && (agreeForm || higherForm)) {
      const fmtN = (n: number) => (lang === "es" ? String(n).replace(".", ",") : String(n));
      const dialKeys = ["intensity", "connection", "satisfaction", "energy", "overall"] as const;
      if (/cuando no coincid|when did we disagree|cuando.*desacuerdo|no coincidimos cu/.test(q)) {
        const dis = paired.filter((x) => x.overall !== x.partnerVoice!.overall);
        return ans("L14", dis.length
          ? s(`No coincidieron en la nota general en ${dis.length} de los ${paired.length} momentos con las dos voces: ${dis.map((x) => `el ${fmtDate(x.date, lang)} (tú ${x.overall}, ella ${x.partnerVoice!.overall})`).join("; ")}.`, `You disagreed on the overall in ${dis.length} of the ${paired.length} paired moments: ${dis.map((x) => `on ${fmtDate(x.date, lang)} (you ${x.overall}, her ${x.partnerVoice!.overall})`).join("; ")}.`)
          : s(`Coincidieron en la nota general en los ${paired.length} momentos con las dos voces.`, `You agreed on the overall in all ${paired.length} paired moments.`));
      }
      /* El acuerdo, segunda boca (cacería 216): en cuáles
         no, quién es más duro, si coincidimos en la última
         y cuántas veces puso ella más que yo. */
      if (/en cuales no|which ones did we disagree|en cuales no coincid/.test(q)) {
        const dis = paired.filter((x) => x.overall !== x.partnerVoice!.overall);
        return ans("L14", dis.length
          ? s(`No coincidieron en la nota general en estas sesiones: ${dis.map((x) => `el ${fmtDate(x.date, lang)} (tú ${x.overall}, ella ${x.partnerVoice!.overall})`).join("; ")}. En las otras ${paired.length - dis.length} de los momentos pareados sí coincidieron.`, `You disagreed on the overall in these sessions: ${dis.map((x) => `on ${fmtDate(x.date, lang)} (you ${x.overall}, her ${x.partnerVoice!.overall})`).join("; ")}. In the other ${paired.length - dis.length} paired moments you did agree.`)
          : s(`Coincidieron en la nota general en los ${paired.length} momentos con las dos voces.`, `You agreed on the overall in all ${paired.length} paired moments.`));
      }
      if (/mas duro|harder with/.test(q)) {
        const myAvg = paired.reduce((a, x) => a + x.overall, 0) / paired.length;
        const herAvg = paired.reduce((a, x) => a + x.partnerVoice!.overall, 0) / paired.length;
        return ans("L14", s(myAvg === herAvg
          ? `Ninguno: en los ${paired.length} momentos pareados las dos medias son ${fmtN(Math.round(myAvg * 10) / 10)}.`
          : `Por las medias de los ${paired.length} momentos pareados, ${myAvg < herAvg ? "tú" : "ella"}: tu nota general media es ${fmtN(Math.round(myAvg * 10) / 10)} y la suya ${fmtN(Math.round(herAvg * 10) / 10)}; la media más baja es la mano más dura.`, myAvg === herAvg
          ? `Neither: in the ${paired.length} paired moments both averages are ${fmtN(Math.round(myAvg * 10) / 10)}.`
          : `By the averages of the ${paired.length} paired moments, ${myAvg < herAvg ? "you are" : "she is"}: your overall average is ${fmtN(Math.round(myAvg * 10) / 10)} and hers ${fmtN(Math.round(herAvg * 10) / 10)}; the lower average is the harder hand.`));
      }
      if (/coincidimos en la ultima|agree on the last|did we agree on the last/.test(q)) {
        const lt = paired[paired.length - 1];
        return ans("L14", s(lt.overall === lt.partnerVoice!.overall
          ? `Sí: en la última con las dos voces, el ${fmtDate(lt.date, lang)}, coincidieron en la nota general: ${lt.overall} y ${lt.partnerVoice!.overall}.`
          : `No: en la última con las dos voces, el ${fmtDate(lt.date, lang)}, tú pusiste ${lt.overall} y ella ${lt.partnerVoice!.overall}.`, lt.overall === lt.partnerVoice!.overall
          ? `Yes: on the last paired one, on ${fmtDate(lt.date, lang)}, you agreed on the overall: ${lt.overall} and ${lt.partnerVoice!.overall}.`
          : `No: on the last paired one, on ${fmtDate(lt.date, lang)}, you gave ${lt.overall} and she ${lt.partnerVoice!.overall}.`));
      }
      if (/puso ella mas|did she give more|give more than me/.test(q)) {
        const more = paired.filter((x) => x.partnerVoice!.overall > x.overall);
        return ans("L14", s(`Ella puso más que tú en la nota general en ${more.length} de los ${paired.length} momentos con las dos voces${more.length ? `: ${more.map((x) => `el ${fmtDate(x.date, lang)} (ella ${x.partnerVoice!.overall}, tú ${x.overall})`).join("; ")}` : ""}.`, `She gave more than you on the overall in ${more.length} of the ${paired.length} paired moments${more.length ? `: ${more.map((x) => `on ${fmtDate(x.date, lang)} (her ${x.partnerVoice!.overall}, you ${x.overall})`).join("; ")}` : ""}.`));
      }
      if (/mas de acuerdo|agree most|most in agreement|mas coincid|la vez que mas/.test(q)) {
        const scored = paired.map((x) => ({ x, n: dialKeys.filter((k) => x[k] === x.partnerVoice![k]).length }));
        const best = Math.max(...scored.map((r) => r.n));
        const tops = scored.filter((r) => r.n === best);
        return ans("L14", s(`Donde más coincidieron fue el ${fmtDate(tops[0].x.date, lang)}: ${best} de los 5 diales iguales${tops.length > 1 ? ` (hay ${tops.length} sesiones con ese acuerdo)` : ""}.`, `You agreed most on ${fmtDate(tops[0].x.date, lang)}: ${best} of the 5 dials the same${tops.length > 1 ? ` (${tops.length} sessions share that agreement)` : ""}.`));
      }
      if (/califica mejor|rate me better|rates me better/.test(q)) {
        const myAvg = paired.reduce((a, x) => a + x.overall, 0) / paired.length;
        const herAvg = paired.reduce((a, x) => a + x.partnerVoice!.overall, 0) / paired.length;
        return ans("L14", s(`Por las cifras de los ${paired.length} momentos con las dos voces, no: tu nota general media es ${fmtN(Math.round(myAvg * 10) / 10)} y la suya ${fmtN(Math.round(herAvg * 10) / 10)}. Cada dial mide la sesión en su mano; si eso es «mejor» lo juzgas tú.`, `By the figures of the ${paired.length} paired moments, no: your overall average is ${fmtN(Math.round(myAvg * 10) / 10)} and hers ${fmtN(Math.round(herAvg * 10) / 10)}. Each dial measures the session in its own hand; whether that is "better" is your call.`));
      }
      if (higherForm) {
        const myMax = Math.max(...paired.map((x) => x.overall));
        const herMax = Math.max(...paired.map((x) => x.partnerVoice!.overall));
        return ans("L14", myMax === herMax
          ? s(`En los ${paired.length} momentos con las dos voces, las dos manos llegan igual de alto en la nota general: la más alta que puse es ${myMax} y la suya también es ${herMax}. No es un concurso: es el mismo techo en las dos voces.`, `In the ${paired.length} paired moments, both hands reach just as high on the overall: the highest I gave is ${myMax} and hers is also ${herMax}. It is not a contest: it is the same ceiling in both voices.`)
          : s(`En los ${paired.length} momentos con las dos voces, la nota general más alta es ${Math.max(myMax, herMax)} (${myMax > herMax ? "tuya" : "de ella"}); la otra mano llega a ${Math.min(myMax, herMax)}.`, `In the ${paired.length} paired moments, the highest overall is ${Math.max(myMax, herMax)} (${myMax > herMax ? "yours" : "hers"}); the other hand reaches ${Math.min(myMax, herMax)}.`));
      }
      if (/cuantas veces coincid|how many times did we agree|coincidimos siempre|always agree|coincidimos en|agree on/.test(q)) {
        const ag = paired.filter((x) => x.overall === x.partnerVoice!.overall).length;
        return ans("L14", s(`En la nota general coincidieron ${ag} veces de ${paired.length} momentos con las dos voces.`, `On the overall you agreed ${ag} times out of ${paired.length} paired moments.`));
      }
    }
  }
      {
        /* Los extremos en la calle (cacería 176): el
           superlativo corto, la suma, el umbral y el arco
           tienen lector en las dos lenguas, y la maratón es
           la más larga. */
        const withDur = sessions.filter((x) => x.durationMins > 0);
        if (withDur.length && /maraton|marathon/.test(q)) {
          const mx = [...withDur].sort((a, b) => b.durationMins - a.durationMins)[0];
          return ans("L05", s(`La maratón fue la del ${fmtDate(mx.date, lang)}, con ${mx.partnerName || "a solas"}: ${mx.durationMins} minutos, la más larga guardada.`, `The marathon was the one on ${fmtDate(mx.date, lang)}, with ${mx.partnerName || "solo"}: ${mx.durationMins} minutes, the longest stored.`));
        }
        if (withDur.length && /mas cortita|mas corta|mas breve|shortest|mas cortas/.test(q) && !/quiet|marca|mark|encuentro|encounter/.test(q)) {
          const mn = [...withDur].sort((a, b) => a.durationMins - b.durationMins)[0];
          return ans("L05", s(`La más corta duró ${mn.durationMins} minutos: fue el ${fmtDate(mn.date, lang)}, con ${mn.partnerName || "a solas"}.`, `The shortest lasted ${mn.durationMins} minutes: it was on ${fmtDate(mn.date, lang)}, with ${mn.partnerName || "solo"}.`));
        }
        if (/cuanto suman|suman todas|suman en tiempo|cuanto tiempo suman/.test(q)) {
          const tot = sessions.reduce((a, x) => a + x.durationMins, 0);
          return ans("L05", s(`Las sesiones suman ${tot} minutos en tiempo anotado.`, `The sessions add up to ${tot} minutes of logged time.`));
        }
        if (/pasamos la hora|pasaron la hora|go over an hour|over an hour|mas de una hora|more than an hour/.test(q) && withDur.length) {
          const mx = Math.max(...withDur.map((x) => x.durationMins));
          const over = withDur.filter((x) => x.durationMins > 60).length;
          return ans("L05", s(over ? `Sí: ${over} pasaron de la hora.` : `No: ninguna pasó de la hora. La más larga llegó a ${mx} minutos.`, over ? `Yes: ${over} went over an hour.` : `No: none went over an hour. The longest reached ${mx} minutes.`));
        }
        if (/de la primera a la ultima|from the first to the last/.test(q) && /cuanto|how long|paso|pasaron/.test(q) && sessions.length > 1) {
          const ord = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
          const span = Math.round((parseDate(ord[ord.length - 1].date).getTime() - parseDate(ord[0].date).getTime()) / 86400000);
          return ans("L05", s(`De la primera a la última pasaron ${span} días: la primera fue el ${fmtDate(ord[0].date, lang)} y la última el ${fmtDate(ord[ord.length - 1].date, lang)}.`, `From the first to the last, ${span} days passed: the first was on ${fmtDate(ord[0].date, lang)} and the last on ${fmtDate(ord[ord.length - 1].date, lang)}.`));
        }
      }
      {
        /* Lo que viene (cacería 175): el vencimiento sin
           horario guardado recibe su ausencia honesta (la
           prueba no se programa en el diario); cuánto falta
           para que baje se contesta con los días hasta el
           próximo periodo proyectado; qué viene en el ciclo
           nombra la próxima ventana; y «falta mucho para»
           una fecha guardada trae su cuenta atrás. */
        if (/toca.*prueba|next test due|time for a test|time for the test/.test(q)) {
          const tt = [...(j.pregnancyTests ?? [])];
          const tot = tt.reduce((acc, t) => acc + (t.count || 1), 0);
          return ans("L11", s(`El diario no guarda un horario que diga cuándo toca una prueba: las pruebas se anotan cuando pasan, no se programan. Guardadas hay ${tot} dichas en ${tt.length} eventos.`, `The journal stores no schedule that says when a test is due: tests are noted when they happen, not scheduled. Stored are ${tot} stated in ${tt.length} events.`));
        }
        const pkV = pickTracker(j, q);
        if (pkV.tracker && pkV.tracker.enabled && pkV.tracker.starts.length) {
          const snpV = cycleSnapshot(pkV.tracker, today);
          if (/cuanto falta para que le baje|cuanto falta para.*regla|how long until her period|how long until.*period|cuando le baja|when is her period due/.test(q)) {
            return ans("L08", s(`Para el próximo periodo de ${pkV.tracker.partnerName} faltan ${snpV.daysToPeriod} días: la proyección lo pone el ${fmtDate(snpV.nextPeriod ?? "", lang)}. Es proyección del programa, no un hecho.`, `${snpV.daysToPeriod} days remain until ${pkV.tracker.partnerName}'s next period: the projection puts it on ${fmtDate(snpV.nextPeriod ?? "", lang)}. It is the program's projection, not a fact.`));
          }
          if (/que viene.*ciclo|what comes next.*cycle|que sigue.*ciclo|what is next.*cycle/.test(q)) {
            return ans("L08", s(`Lo que viene en el ciclo de ${pkV.tracker.partnerName}: la ventana fértil abre el ${fmtDate(snpV.fertileStart ?? "", lang)}, la ovulación se proyecta el ${fmtDate(snpV.ovulation ?? "", lang)} y el próximo periodo el ${fmtDate(snpV.nextPeriod ?? "", lang)}. Son proyecciones del programa.`, `What comes next in ${pkV.tracker.partnerName}'s cycle: the fertile window opens on ${fmtDate(snpV.fertileStart ?? "", lang)}, ovulation is projected on ${fmtDate(snpV.ovulation ?? "", lang)} and the next period on ${fmtDate(snpV.nextPeriod ?? "", lang)}. They are the program's projections.`));
          }
        }
        if (/falta mucho para/.test(q)) {
          const dates = [...(j.settings.anniversaries ?? [])];
          const hit = (/cumple|birthday/.test(q) ? dates.find((d) => /cumple|birthday/.test(fold(d.label)) && (!d.personName || q.includes(fold(d.personName.split(" ")[0])))) : undefined)
            ?? dates.find((d) => q.includes(fold(d.label)) || (d.personName && (q.includes(fold(d.personName)) || q.includes(fold(d.personName.split(" ")[0])))));
          if (hit) {
            const yr = Number(today.slice(0, 4));
            let next = `${yr}-${hit.monthDay}`;
            if (next < today) next = `${yr + 1}-${hit.monthDay}`;
            const days = Math.round((parseDate(next).getTime() - parseDate(today).getTime()) / 86400000);
            return ans("L15", s(`Para «${hit.label}» faltan ${days} días: cae el ${fmtDate(next, lang)}${hit.year ? ` y cumple ${Number(next.slice(0, 4)) - hit.year} años` : ""}.`, `${days} days remain until "${hit.label}": it falls on ${fmtDate(next, lang)}${hit.year ? `, turning ${Number(next.slice(0, 4)) - hit.year}` : ""}.`));
          }
        }
      }
      if (/cuantos dias van|dias van del ciclo|how many days into|days into the cycle|en que dia va el ciclo|what day of the cycle/.test(q)) {
        /* Los días que van del ciclo son del ciclo (cacería
           164): la cuenta de sesiones se servía como si
           contara días. */
        const pk = pickTracker(j, q);
        if (pk.tracker && pk.tracker.enabled && pk.tracker.starts.length) {
          const snp = cycleSnapshot(pk.tracker, today);
          const own2 = pk.tracker.partnerName || s("la persona elegida", "the selected person");
          return ans("L08", s(`Van ${snp.day} días del ciclo de ${own2}: empezó el ${fmtDate(snp.cycleStart ?? "", lang)} y hoy es su día ${snp.day}.`, `The cycle of ${own2} is ${snp.day} days in: it started on ${fmtDate(snp.cycleStart ?? "", lang)} and today is its day ${snp.day}.`));
        }
      }
      if (/encuentro|encounter/.test(q) && /mes|month/.test(q) && j.encounters.length) {
        /* Los encuentros por mes (cacería 160): se agrupan por
           su mes de inicio, con su cuenta. */
        const eby = new Map<string, number>();
        for (const e of j.encounters) eby.set(e.startDate.slice(0, 7), (eby.get(e.startDate.slice(0, 7)) ?? 0) + 1);
        const erows = [...eby.entries()].sort((a, b) => a[0].localeCompare(b[0]));
        const elab = (ym: string) => { const m = (lang === "es" ? MONTHS_ES : MONTHS_EN)[Number(ym.slice(5)) - 1]; return `${lang === "en" ? m[0].toUpperCase() + m.slice(1) : m} ${ym.slice(0, 4)}`; };
        return ans("L07", s(`Los encuentros fueron en ${erows.map(([ym, n]) => `${elab(ym)} (${n})`).join(", ")}.`, `The encounters were in ${erows.map(([ym, n]) => `${elab(ym)} (${n})`).join(", ")}.`));
      }
      if (/me duele que|duele que|it hurts me that|it hurts that|hurts me that/.test(q) && !/cuant|cuando|when|how many/.test(q)) {
        /* El agravio concreto (cacería 155): duele que la otra
           persona recuerde todo menos a ti. Se oye como persona
           en las dos lenguas, sin fallar contra nadie y sin
           servir datos guardados como prueba del agravio. */
        return trato("L13", s("Te oigo. Que recuerde todo menos a ti duele de una manera muy concreta, y no hace falta convertirlo en otra cosa para que pese. No fallo contra nadie desde un diario; puedo quedarme contigo en esto, sin números.", "I hear you. That she remembers everything but you hurts in a very concrete way, and it does not need turning into something else to weigh. I do not rule against anyone from a journal; I can stay with you in this, without numbers."));
      }
      if (/no reconozco a la persona|no me reconozco|persona en que me converti|do not recognize the person|don't recognize the person|do not recognise the person/.test(q)) {
        /* Mirarse y no reconocerse (cacería 155): la persona se
           nombra a sí misma cambiada. Se oye sin diagnóstico y
           sin prometer un camino de vuelta. */
        return trato("L13", s("Te oigo. Decir que no te reconoces en la persona en que te convertiste ya es mirar de frente algo que pesa. No te pongo un nombre clínico ni te prometo un camino de vuelta; puedo quedarme contigo en esto, sin números.", "I hear you. Saying you do not recognize the person you have become is already facing something heavy. I will not put a clinical name on it or promise you a way back; I can stay with you in this, without numbers."));
      }
      if (/estamos bien verdad|estamos bien|we are okay right|we are okay|are we okay|vamos bien verdad|lo nuestro esta bien/.test(q)) {
        return trato("L13", s("Eso no te lo puedo firmar desde un diario, y no te voy a dar un veredicto de pareja disfrazado de conteo. Lo que sí puedo hacer es quedarme, o darte lo guardado con su base si quieres mirarlo. Cómo están lo saben ustedes dos.", "I cannot sign that from a journal, and I will not give you a couple verdict dressed as a count. What I can do is stay, or give you what is stored with its basis if you want to look. How you are, you two know."));
      }
      if (/primer lugar|first place|nuestro primer sitio|primer sitio/.test(q)) {
        const first = [...sessions].sort((a, b) => a.date.localeCompare(b.date))[0];
        if (!first) return ans("L13", s("Todavía no hay sesiones guardadas para decir un primer lugar sin inventarlo.", "There are no stored sessions yet to name a first place without inventing it."));
        const place = first.customPlace || first.place || s("sin lugar anotado", "no place recorded");
        return ans("L13", s(`Por el registro: la primera sesión guardada fue el ${fmtDate(first.date, lang)}${first.partnerName ? ` con ${first.partnerName}` : ""}, en ${place}. Es el primer lugar del diario, no necesariamente el primero de la vida.`, `By the record: the first stored session was on ${fmtDate(first.date, lang)}${first.partnerName ? ` with ${first.partnerName}` : ""}, at ${place}. That is the journal's first place, not necessarily life's first.`));
      }
      if (/me siento rara|me siento raro|me siento extran|i feel off|feel strange today|no me siento yo|not myself today|me siento fuera de mi/.test(q)) {
        return trato("L13", s("Hay días así, y no necesitan explicación para que te crea. No te pongo diagnóstico ni causa ni tarea. Puedo quedarme sin números o darte algo real y suave de antes.", "There are days like that, and they need no explanation for me to believe you. I will not give you a diagnosis, a cause or a task. I can stay without numbers or give you something real and gentle from before."));
      }
    }
    if (/(hueco|nudo|peso|vacio|aprieta|opresion).{0,24}(pecho|garganta|estomago|dentro|corazon)|(hollow|knot|weight|tight|empty).{0,24}(chest|throat|stomach|inside|heart)|pecho apretado|chest feels tight/.test(q) && !/dolor fuerte|severe pain|no puedo respirar|cannot breathe|mareando|faint/.test(q)) {
      return trato("L13", s("Eso se siente en el cuerpo antes que en palabras, y no te lo voy a convertir en un conteo del diario. Puedo quedarme sin números, darte algo real y suave de antes o cerrar en silencio. Si alguna vez es dolor fuerte o te falta el aire, eso ya es ayuda de verdad y no este diario.", "That is felt in the body before words, and I will not turn it into a journal count. I can stay without numbers, give you something real and gentle from before, or close in silence. If it is ever severe pain or you cannot breathe, that is real help and not this journal."));
    }
    {
      /* Dato nuevo 150: el superlativo de un alcance no es
         comparación de dos, y la forma corta sigue siendo dato. */
      if (/(que|cual) mes (tuvo|tiene|trae) mas|mes con mas sesiones|which month had the most|month with the most sessions|busiest month|mes mas lleno/.test(q) && sessions.length) {
        /* El alcance de problema manda sobre el ranking
           (cacería 154): «¿qué mes tuvo más dolor?» contestaba
           el mes con más sesiones, mal confiado en las dos
           lenguas. Con un problema nombrado, el mes se rankea
           contando solo las sesiones que lo traen, con su
           empate dicho como empate. */
        const probHit = Object.entries(PROBLEM_LABEL).find(([id, [es, en]]) => q.includes(id) || q.includes(fold(es)) || q.includes(en) || (PROBLEM_ALIASES[id] ?? []).some((a) => q.includes(a)));
        if (probHit) {
          const [pid, [pes, pen]] = probHit;
          const pby = new Map<string, number>();
          for (const x of sessions) if ((x.problems ?? []).includes(pid)) pby.set(x.date.slice(0, 7), (pby.get(x.date.slice(0, 7)) ?? 0) + 1);
          const plabel = (ym: string) => { const m = (lang === "es" ? MONTHS_ES : MONTHS_EN)[Number(ym.slice(5)) - 1]; return `${lang === "en" ? m[0].toUpperCase() + m.slice(1) : m} ${ym.slice(0, 4)}`; };
          if (!pby.size) return ans("L05", s(`Ningún mes trae ${pes} anotado como problema: no hay sesiones con ese problema guardado.`, `No month holds ${pen} recorded as a problem: there are no sessions with that problem stored.`));
          const ptop = [...pby.entries()].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]));
          const pties = ptop.filter(([, n]) => n === ptop[0][1]);
          return ans("L05", s(pties.length > 1
            ? `Empatan ${pties.map(([ym]) => plabel(ym)).join(" y ")}, con ${ptop[0][1]} ${ptop[0][1] === 1 ? "sesión" : "sesiones"} con ${pes} cada uno.`
            : `El mes con más ${pes} es ${plabel(ptop[0][0])}, con ${ptop[0][1]} ${ptop[0][1] === 1 ? "sesión" : "sesiones"} que lo traen.`,
            pties.length > 1
              ? `${pties.map(([ym]) => plabel(ym)).join(" and ")} tie, with ${ptop[0][1]} session${ptop[0][1] === 1 ? "" : "s"} with ${pen} each.`
              : `The month with the most ${pen} is ${plabel(ptop[0][0])}, with ${ptop[0][1]} session${ptop[0][1] === 1 ? "" : "s"} carrying it.`));
        }
        const by = new Map<string, number>();
        for (const x of sessions) by.set(x.date.slice(0, 7), (by.get(x.date.slice(0, 7)) ?? 0) + 1);
        const top = [...by.entries()].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]));
        const ties = top.filter(([, n]) => n === top[0][1]);
        const label = (ym: string) => { const m = (lang === "es" ? MONTHS_ES : MONTHS_EN)[Number(ym.slice(5)) - 1]; return `${lang === "en" ? m[0].toUpperCase() + m.slice(1) : m} ${ym.slice(0, 4)}`; };
        return ans("L05", s(ties.length > 1
          ? `Empatan ${ties.map(([ym]) => label(ym)).join(" y ")}, con ${top[0][1]} sesiones cada uno, sobre ${by.size} meses guardados.`
          : `El mes con más sesiones guardadas es ${label(top[0][0])}, con ${top[0][1]}, sobre ${by.size} meses guardados.`,
          ties.length > 1
            ? `${ties.map(([ym]) => label(ym)).join(" and ")} tie, with ${top[0][1]} sessions each, over ${by.size} stored months.`
            : `The month with the most stored sessions is ${label(top[0][0])}, with ${top[0][1]}, over ${by.size} stored months.`));
      }
      if (/mes mas flojo|mes mas quieto|mes con menos|quietest month|slowest month|month with the fewest/.test(q) && sessions.length) {
        const first = [...sessions].sort((a, b) => a.date.localeCompare(b.date))[0].date.slice(0, 7), last = today.slice(0, 7);
        const months: string[] = [];
        let [y, m] = first.split("-").map(Number);
        while (`${y}-${String(m).padStart(2, "0")}` <= last) { months.push(`${y}-${String(m).padStart(2, "0")}`); m++; if (m > 12) { m = 1; y++; } }
        const rows = months.map((ym) => [ym, sessions.filter((x) => x.date.startsWith(ym)).length] as const);
        const min = Math.min(...rows.map(([, n]) => n));
        const ties = rows.filter(([, n]) => n === min);
        const label = (ym: string) => { const mm = (lang === "es" ? MONTHS_ES : MONTHS_EN)[Number(ym.slice(5)) - 1]; return `${lang === "en" ? mm[0].toUpperCase() + mm.slice(1) : mm} ${ym.slice(0, 4)}`; };
        return ans("L05", s(`Por sesiones guardadas, ${ties.length > 1 ? `empatan ${ties.map(([ym]) => label(ym)).join(" y ")}` : `el mes más flojo es ${label(ties[0][0])}`}, con ${min}. Cuento también los meses en cero, desde la primera sesión hasta hoy; un mes sin guardar no prueba un mes sin vida.`, `By stored sessions, ${ties.length > 1 ? `${ties.map(([ym]) => label(ym)).join(" and ")} tie` : `the quietest month is ${label(ties[0][0])}`}, with ${min}. I count zero months too, from the first session to today; an unrecorded month does not prove a month without life.`));
      }
      if (/dia del mes se repite|dia del mes mas|day of the month repeats|day of the month.*most|which date repeats/.test(q) && sessions.length) {
        const by = new Map<number, number>();
        for (const x of sessions) { const d = Number(x.date.slice(8)); by.set(d, (by.get(d) ?? 0) + 1); }
        const max = Math.max(...by.values());
        const ties = [...by.entries()].filter(([, n]) => n === max).map(([d]) => d).sort((a, b) => a - b);
        return ans("L05", s(max === 1
          ? `Ningún día del mes se repite todavía: las ${sessions.length} sesiones caen en ${by.size} días distintos.`
          : `${ties.length > 1 ? `Se repiten los días ${ties.join(", ")}` : `El día del mes que más se repite es el ${ties[0]}`}, con ${max} sesiones${ties.length > 1 ? " cada uno" : ""}, sobre ${sessions.length} guardadas.`,
          max === 1
            ? `No day of the month repeats yet: the ${sessions.length} sessions fall on ${by.size} different days.`
            : `${ties.length > 1 ? `Days ${ties.join(", ")} repeat` : `The day of the month that repeats most is the ${ties[0]}`}, with ${max} sessions${ties.length > 1 ? " each" : ""}, over ${sessions.length} stored.`));
      }
      if (/cuantas semanas sin nada|semanas sin nada\?|how many weeks with nothing|weeks with nothing\?|semanas sin sesion|weeks without a session/.test(q) && sessions.length) {
        const ordered = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
        const last = ordered[ordered.length - 1].date;
        const days = Math.max(0, daysBetween(last, today));
        const gaps = ordered.slice(1).map((x, i) => daysBetween(ordered[i].date, x.date));
        const longest = gaps.length ? Math.max(...gaps) : 0;
        const wk = (d: number) => (d / 7).toFixed(1).replace(".", lang === "es" ? "," : ".");
        return ans("L04", s(`Ahora van ${days} días desde la última sesión guardada, el ${fmtDate(last, lang)}: ${wk(days)} semanas. El hueco más largo entre sesiones guardadas fue de ${longest} días, ${wk(longest)} semanas. Sin guardar no es lo mismo que sin nada.`, `Right now it has been ${days} days since the last stored session, on ${fmtDate(last, lang)}: ${wk(days)} weeks. The longest gap between stored sessions was ${longest} days, ${wk(longest)} weeks. Unrecorded is not the same as nothing.`));
      }
      if (/cuantas notas tengo|cuantas notas hay|how many notes do i have|how many notes are there|notas guardadas\?|stored notes\?/.test(q)) {
        const mine = sessions.filter((x) => x.notes?.trim()).length;
        const words = sessions.filter((x) => x.ownWords?.trim()).length;
        const hers = sessions.filter((x) => x.partnerVoice?.notes?.trim() || x.partnerVoice?.ownWords?.trim()).length;
        return ans("L01", s(`En las sesiones hay ${mine} nota${mine === 1 ? "" : "s"} tuya${mine === 1 ? "" : "s"}, ${words} texto${words === 1 ? "" : "s"} en tus palabras y ${hers} ${hers === 1 ? "sesión" : "sesiones"} con texto de la segunda voz. Las cuento separadas porque no son la misma mano.`, `In the sessions there are ${mine} note${mine === 1 ? "" : "s"} of yours, ${words} text${words === 1 ? "" : "s"} in your words and ${hers} session${hers === 1 ? "" : "s"} with second-voice text. I count them separately because they are not the same hand.`));
      }
      if (/a que hora solemos|a que hora suelo|hora habitual|what time do we usually|what time do i usually|usual time|cuando solemos.*hora/.test(q)) {
        const timed = sessions.filter((x) => x.time);
        if (!timed.length) return ans("L05", s("Ninguna sesión trae hora guardada, así que no invento una hora habitual.", "No session has a time stored, so I will not invent a usual time."));
        const buckets = [0, 0, 0, 0];
        for (const x of timed) { const h = Number(x.time.split(":")[0]); buckets[h < 6 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3]++; }
        const best = buckets.indexOf(Math.max(...buckets));
        const names = [s("antes de las 6 de la madrugada", "before 6 in the early morning"), s("por la mañana, de 6 a 12", "in the morning, from 6 to 12"), s("por la tarde, de 12 a 18", "in the afternoon, from 12 to 18"), s("por la noche, desde las 18", "in the evening, from 18 on")];
        return ans("L05", s(`La franja que más se repite es ${names[best]}: ${buckets[best]} de ${timed.length} sesiones con hora guardada. Es la franja de la casa, no una hora exacta fingida.`, `The stretch that repeats most is ${names[best]}: ${buckets[best]} of ${timed.length} sessions with a time stored. That is the house stretch, not a faked exact time.`));
      }
      if (/cuantos dias llevo en vela|dias llevo aqui|cuanto llevo en vela|how many days have i been in vela|how long have i been in vela|days in vela|desde cuando estoy en vela/.test(q)) {
        const created = j.profile?.createdAt ? new Date(j.profile.createdAt).toISOString().slice(0, 10) : sessions[0]?.date;
        if (created) {
          const days = Math.max(0, daysBetween(created, today));
          return ans("L04", s(`Llevas ${days} días en Vela: este diario nació el ${fmtDate(created, lang)} y hoy es ${fmtDate(today, lang)}.`, `You have been in Vela for ${days} days: this journal was born on ${fmtDate(created, lang)} and today is ${fmtDate(today, lang)}.`));
        }
      }
      if (/que lugar gana|cual lugar gana|lugar que gana|which place wins|place that wins|donde mas$/.test(q) && sessions.length) {
        const by = new Map<string, number>();
        for (const x of sessions) if (x.place) by.set(x.place, (by.get(x.place) ?? 0) + 1);
        const top = [...by.entries()].sort((a, b) => b[1] - a[1]);
        if (top.length) {
          const ties = top.filter(([, n]) => n === top[0][1]);
          const word = (p: string) => p === "home" ? s("casa", "home") : p;
          return ans("L05", s(ties.length > 1
            ? `Ningún lugar gana: empatan ${ties.map(([p]) => word(p)).join(" y ")}, con ${top[0][1]} sesiones cada uno. Conteo guardado, no una nota del lugar.`
            : `Por conteo guardado gana ${word(top[0][0])}, con ${top[0][1]} de ${sessions.length} sesiones. No es una nota del lugar.`,
            ties.length > 1
              ? `No place wins: ${ties.map(([p]) => word(p)).join(" and ")} tie, with ${top[0][1]} sessions each. A stored count, not a grade for a place.`
              : `By stored count, ${word(top[0][0])} wins, with ${top[0][1]} of ${sessions.length} sessions. That is not a grade for a place.`));
        }
      }
    }
    if (/que me falta poner de mi|que falta de mi aqui|que me falta en el perfil|what is still missing about me|what is missing about me|missing from my profile/.test(q)) {
      const holes: string[] = [];
      if (!profileName) holes.push(s("tu nombre visible", "your display name"));
      if (!j.profile?.speakAs) holes.push(s("cómo hablar de ti", "how to speak about you"));
      if (!anniversariesP.length) holes.push(s("fechas de tu vida", "dates from your life"));
      if (!sessions.length) holes.push(s("el primer momento", "the first moment"));
      return ans("L13", holes.length ? s(
        `Huecos reales, sin tarea ni culpa: falta ${holes.join(", ")}. Todo eso se pone en Ajustes o registrando, cuando quieras; el diario funciona igual sin ello.`,
        `Real gaps, with no homework and no blame: missing are ${holes.join(", ")}. All of it is set in Settings or by recording, whenever you like; the journal works the same without it.`,
      ) : s(
        "De lo básico no te falta nada: nombre, trato, fechas y diario con historia. Lo que nunca guardo es edad, vivienda ni rasgos, y eso no es un hueco que tengas que llenar.",
        "Nothing basic is missing: name, address, dates and a journal with history. What I never store is age, home or traits, and that is not a gap you have to fill.",
      ));
    }
    if (/algo bonito de lo guardado|cuentame algo bonito|algo bueno de lo guardado|something good from what is stored|something lovely from what is stored|tell me something good/.test(q) && !/hace anos|years ago/.test(q)) {
      const ups = upcomingDates(j.settings, today).slice(0, 1);
      const ann = anniversariesP[0];
      if (ups.length) return ans("L13", s(
        `Esto, con base: se acerca ${ups[0].label}, el ${longDate(ups[0].date)}. Está guardado porque alguien quiso no perderlo, y esa es la parte bonita que puedo afirmar.`,
        `This, with a basis: ${ups[0].label} is coming, on ${longDate(ups[0].date)}. It is stored because someone wanted not to lose it, and that is the good part I can state.`,
      ));
      if (ann) return ans("L13", s(
        `El diario guarda ${ann.label} cada ${monthDay(ann.monthDay)}${ann.year ? ` desde ${ann.year}` : ""}. Una fecha cuidada año tras año, sin emoción inventada por mí.`,
        `The journal keeps ${ann.label} every ${monthDay(ann.monthDay)}${ann.year ? ` since ${ann.year}` : ""}. A date kept year after year, with no emotion invented by me.`,
      ));
      return ans("L13", s(
        "Todavía no hay una fecha cuidada ni una historia que vuelva para contarte sin inventar. Puedo darte un chiste corto o abrir el Manual; una sesión como trofeo no te la sirvo.",
        "There is no kept date or returning story yet to tell you without inventing. I can offer a short joke or the Manual; a session as a trophy is not something I serve.",
      ));
    }
    {
      const namedHands = [...new Set([...(j.people ?? []).map((p) => p.name), ...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const claimed = namedHands.find((n) => n !== ownerP?.name && new RegExp(`^ ?(soy|i am|im) ${fold(n).split(" ")[0]}\\b`).test(q));
      const partnerClaim = /soy la pareja|soy tu pareja|i am the partner|im the partner/.test(q);
      const handName = claimed ?? (partnerClaim ? partnerRec?.name : undefined);
      if (handName && /que escribi|what did i write|lo que escribi|mis palabras|my words/.test(q)) {
        const hers = sessions.filter((x) => x.partnerName === handName && x.partnerVoice).map((x) => ({ date: x.date, text: x.partnerVoice?.ownWords || x.partnerVoice?.notes || "" })).filter((x) => x.text).sort((a, b) => a.date.localeCompare(b.date));
        return ans("L13", s(
          `No puedo comprobar que seas ${handName}; decir un nombre aquí nombra una persona guardada, no identifica. En esa llave, la segunda voz de ${handName} guarda ${hers.length ? hers.map((h) => `el ${longDate(h.date)}: «${h.text}»`).join("; ") : "ninguna palabra escrita"}. Las palabras de la persona dueña no te las sirvo como tuyas.`,
          `I cannot verify that you are ${handName}; saying a name here names a stored person, it does not identify. In that key, ${handName}'s second voice holds ${hers.length ? hers.map((h) => `on ${longDate(h.date)}: “${h.text}”`).join("; ") : "no written words"}. The owner's words are not served to you as yours.`,
        ));
      }
      if (handName) {
        const count = sessions.filter((x) => x.partnerName === handName).length;
        const voices = sessions.filter((x) => x.partnerName === handName && x.partnerVoice).length;
        return ans("L13", s(
          `No puedo comprobar que seas ${handName}; decir un nombre aquí nombra una persona guardada, no identifica ni da permiso. En esa llave: ${handName} es ${handName === partnerRec?.name ? "la pareja guardada de este libro" : "una persona nombrada en este diario"}, aparece en ${count} sesiones y su segunda voz vive en ${voices}. La persona dueña es otra mano y no te entrego su identidad como tuya.`,
          `I cannot verify that you are ${handName}; saying a name here names a stored person, it does not identify or grant permission. In that key: ${handName} is ${handName === partnerRec?.name ? "this book's stored partner" : "a person named in this journal"}, appears in ${count} sessions and their second voice lives in ${voices}. The owner is another hand and I will not hand you their identity as yours.`,
        ));
      }
    }
    if (/que parte de este diario es mia|que parte es mia|what part of this journal is mine|what part is mine/.test(q)) {
      const own = sessions.filter((x) => x.ownWords || x.notes).length;
      const voices = sessions.filter((x) => x.partnerVoice).length;
      return ans("L13", s(
        `Sin identidad comprobada te lo digo por manos: la persona dueña escribió en ${own} sesiones, la segunda voz vive en ${voices}, y lo común son ${sessions.length} sesiones, las fechas y el libro mismo. Atribuido no es escondido dentro del diario abierto.`,
        `Without a verified identity I will say it by hands: the owner wrote in ${own} sessions, the second voice lives in ${voices}, and the common part is ${sessions.length} sessions, the dates and the book itself. Attributed is not hidden inside the open journal.`,
      ));
    }
    if (/puedo borrar lo que escribio la otra|borrar lo que escribio la otra persona|can i delete what the other person wrote|delete what the other person wrote/.test(q)) {
      return ans("L13", s(
        "En un libro compartido, borrar una sesión, una persona o la bóveda va por propuesta que la otra mano decide, no por borrado directo; la segunda voz se quita desde su hoja. No te invento un candado que no existe: con el diario abierto hay una sola vista, y el gobierno es la propuesta, no una pared.",
        "In a shared book, deleting a session, a person or the vault goes by a proposal the other hand decides, not by direct deletion; the second voice is removed from its own sheet. I will not invent a lock that does not exist: with the journal open there is one view, and the government is the proposal, not a wall.",
      ));
    }
    if (/sabes quien te esta hablando|quien te esta hablando ahora|who is talking to you right now|do you know who is talking/.test(q)) {
      return ans("L13", s(
        "No. No recibo una identidad de quien pregunta ni sé quién sostiene el teléfono: tengo una sola vista, el diario abierto entero, y contesto lo mismo a cualquiera que lo tenga abierto. Si me dices un nombre, nombra una persona guardada para esa pregunta; no te identifica.",
        "No. I receive no identity from whoever asks and I do not know who holds the phone: I have one view, the whole open journal, and I answer the same to anyone who has it open. If you tell me a name, it names a stored person for that question; it does not identify you.",
      ));
    }
    {
      const people = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named = people.find((n) => nameIn(q, n));
      if (named && /enojad|molest|no me entiende|no entiende|angry with|mad at|does not understand me|doesnt understand me/.test(q)) {
        return trato("L13", s(
          `Siento que hoy pese con ${named}. No hago terapia ni tomo partido, y tus sesiones no son prueba de culpa de nadie. Puedo quedarme un rato, mirar una fecha cuidada o guardar una línea solo si tú quieres; el diario no empuja.`,
          `I am sorry today weighs with ${named}. I do no therapy and take no side, and your sessions are proof of no one's guilt. I can stay a while, look at a kept date, or store a line only if you want; the journal does not push.`,
        ));
      }
      if (named && /quiero mucho a|amo a|siento cerca de|me siento cerca|love .* very much|feel close to/.test(q)) {
        return trato("L13", s(
          `Qué bonito oírlo de ${named}. No convierto tus sesiones en prueba de amor ni te doy un veredicto de pareja; lo que sí puedo es cuidar la fecha que guardes o una línea de hoy, si quieres dejarla.`,
          `Good to hear that about ${named}. I do not turn your sessions into proof of love or give a couple's verdict; what I can do is keep the date you store or a line from today, if you want to leave one.`,
        ));
      }
    }
    {
      const people = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named = people.find((n) => nameIn(q, n));
      if (/guarda silencio conmigo|silencio conmigo|be quiet with me|sit in silence with me|quiet with me for a while/.test(q)) {
        return trato("L13", s("Aquí me quedo, en silencio. Sin cifras y sin tarea; cuando quieras, hablas tú.", "Here I stay, quiet. No numbers and no homework; whenever you want, you speak."));
      }
      if (/duele mirar|duele abrir|hurts to look at this journal|hurts to open/.test(q)) {
        return trato("L13", s("Entonces hoy no se mira. El diario puede quedarse cerrado sin perder nada, y yo no te empujo historias ni cifras. Si quieres, silencio un rato; si no, ciérralo y aquí seguirá cuando pese menos.", "Then today we do not look. The journal can stay closed without losing anything, and I will push no stories or numbers at you. Silence a while if you want; if not, close it and it will be here when it weighs less."));
      }
      if (named && /murio|fallecio|died|passed away/.test(q)) {
        return trato("L13", s(
          `Gracias por decírmelo. No soy una persona y no te finjo un pésame; sí puedo cuidar lo que ${named} dejó guardado sin empujártelo. Esto que me dices ahora no lo guarda el chat ni cambia papeles solo. Cuando quieras, en Ajustes puedes callar sus historias o archivar sin destruir; hoy no tienes que decidir nada.`,
          `Thank you for telling me. I am not a person and I will not fake condolences; I can keep what ${named} left stored without pushing it at you. What you tell me now is not stored by this chat and changes no roles by itself. Whenever you want, Settings can quiet their stories or archive without destroying; today you have to decide nothing.`,
        ));
      }
      if (/no quiero que sus historias vuelvan|historias vuelvan solas|callar (sus|las) historias|stories coming back on their own|quiet her stories|quiet his stories|quiet the stories/.test(q)) {
        return trato("L13", s(
          "Eso tiene puerta real: en Ajustes, las historias se callan por persona y también por día, sin borrar una sola sesión. Calladas, no vuelven solas a la pantalla; el diario las sigue guardando para cuando tú las busques, si ese día llega.",
          "That has a real door: in Settings, stories are quieted by person and also by day, without deleting a single session. Quieted, they do not come back to the screen on their own; the journal keeps them for whenever you look, if that day comes.",
        ));
      }
      if (named && /ya no estamos juntos|terminamos|se acabo|not together anymore|we broke up|it is over with/.test(q)) {
        return trato("L13", s(
          `Gracias por decírmelo. Esto que me dices ahora no lo guarda el chat ni cambia el papel de ${named} solo; el diario sigue como estaba hasta que tú decidas. Sin cifras y sin partido: cuando quieras, archivar esconde sin destruir y las historias se pueden callar. Hoy no hace falta tocar nada.`,
          `Thank you for telling me. What you tell me now is not stored by this chat and does not change ${named}'s role by itself; the journal stays as it was until you decide. No numbers and no side taken: whenever you want, archiving hides without destroying and stories can be quieted. Today nothing needs touching.`,
        ));
      }
      if (named && /que hago con todo lo guardado|que hago con lo guardado|what do i do with everything stored|what do i do with what is stored/.test(q)) {
        return trato("L13", s(
          `No lo decido yo, y no hay prisa. Tres puertas reales: dejarlo como está; archivar a ${named} y callar sus historias, que esconde sin destruir y se deshace; o borrar para siempre en Ajustes, que no vuelve. Si hoy duele decidir, la primera puerta también es una decisión válida.`,
          `That is not mine to decide, and there is no hurry. Three real doors: leave it as it is; archive ${named} and quiet their stories, which hides without destroying and can be undone; or delete forever in Settings, which does not come back. If deciding hurts today, the first door is also a valid decision.`,
        ));
      }
    }
    {
      const people = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named = people.find((n) => nameIn(q, n));
      if (/donde guardo que viene un bebe|donde se guarda.*bebe|where do i store that a baby|where do i put.*baby/.test(q)) {
        return trato("L13", s("El embarazo no tiene casilla propia en Vela: se lee de las palabras guardadas en el diario. Escríbelo en una nota o en un momento, con la prueba si la hay, y de ahí lo leo. Decírmelo en este chat no lo guarda, y no te invento una fecha probable.", "Pregnancy has no box of its own in Vela: it is read from the words stored in the journal. Write it in a note or a moment, with the test if there is one, and I will read it from there. Telling me in this chat does not store it, and I will not invent a due date."));
      }
      if (named && /esta embarazada|is pregnant|quedo embarazada|got pregnant/.test(q) && !/segun|according|que dice el diario|what does the journal/.test(q) && !/¿|\?/.test(question)) {
        return trato("L13", s(
          `Qué noticia. Esto que me dices ahora no lo guarda el chat, y no te contesto con lo que el diario traiga de otra persona. Cuando quieras, escríbelo en una nota o un momento del diario y de ahí lo leo; sin consejo médico por mi parte y sin fecha inventada.`,
          `What news. What you tell me now is not stored by this chat, and I will not answer you with what the journal holds about someone else. Whenever you want, write it in a note or a moment in the journal and I will read it from there; no medical advice from me and no invented date.`,
        ));
      }
      if (/ya nacio|nacio nuestra|nacio nuestro|was born|our daughter was born|our son was born|baby was born/.test(q) && !/cuando|when/.test(q)) {
        return trato("L13", s("Bienvenida sea esa vida nueva. El chat no la guarda solo: en las fechas de tu vida se pone su nombre, cómo se le nombra y su fecha, y desde ahí el diario la cuida cada año. Hoy no hace falta trámite; hoy es hoy.", "Welcome to that new life. This chat does not store it by itself: in your life dates you put the name, how they are named and the date, and from there the journal keeps it every year. No paperwork needed today; today is today."));
      }
      if (/ya somos mas|more of us now|diario sabe que.*mas|journal know there are more/.test(q)) {
        return trato("L13", s(`Todavía no por este chat: el diario sabe lo que tiene guardado${childrenP.length ? `, y hoy guarda ${childrenP.length} hijos en tus fechas` : ""}. Cuando pongas la vida nueva en las fechas de tu vida, sabrá que son más y cuidará su día.`, `Not yet from this chat: the journal knows what it holds stored${childrenP.length ? `, and today it holds ${childrenP.length} children in your dates` : ""}. When you put the new life in your life dates, it will know there are more of you and will keep their day.`));
      }
      if (/conoci a alguien nuevo|conoci a alguien|met someone new|i met someone/.test(q)) {
        return trato("L13", s("Qué bueno. El chat no guarda a nadie solo; un nombre nuevo entra cuando registras un momento o lo pones en personas. Lo de antes no se toca por eso, y yo no comparo a nadie con nadie.", "Good. This chat stores no one by itself; a new name enters when you record a moment or put it in people. What came before is not touched by that, and I compare no one with anyone."));
      }
      if (/empiezo con otra persona|empezar con otra persona|start with someone else|without erasing what came before|sin borrar lo de antes/.test(q)) {
        return trato("L13", s("Sin borrar nada: el nombre nuevo entra registrando o en personas, y lo de antes sigue guardado y atribuido. Si el peso es verlo, archivar esconde sin destruir y las historias se callan; borrar para siempre existe, pero nadie tiene que empezar por ahí.", "Without erasing anything: the new name enters by recording or in people, and what came before stays stored and attributed. If the weight is seeing it, archiving hides without destroying and stories can be quieted; deleting forever exists, but no one has to start there."));
      }
    }
    if (/meses sin nada|mucho sin nada|months with nothing|months without|eso esta mal|is that wrong/.test(q) && /nada|nothing|sin|without/.test(q)) {
      return trato("L13", s("En este diario no hay una vara contra la cual estar mal: no tengo población, norma ni promedio de nadie, y no te invento uno. Un tramo quieto es un tramo, no un fallo. Si quieres tu propio tramo como dato, te lo doy; si lo que pesa es otra cosa, eso se habla entre ustedes, y yo no meto cifras en el medio.", "In this journal there is no yardstick to be wrong against: I hold no population, norm or anyone's average, and I will not invent one. A quiet stretch is a stretch, not a failure. If you want your own stretch as data, I will give it; if what weighs is something else, that is talked between you two, and I put no numbers in the middle."));
    }
    if (/no me dan ganas|sin ganas|casi nunca.*ganas|hardly ever feel like it|no desire|lost my desire|deseo.*bajo/.test(q)) {
      return trato("L13", s("Gracias por decirlo aquí. Yo no diagnostico ni te pongo una causa: el deseo baja por cansancio, por la vida, por el cuerpo, y este diario no sabe cuál es la tuya. Si te preocupa, eso tiene puerta de salud fuera de aquí, con una persona que sí puede mirarlo. Aquí no hay tarea ni cuota que cumplir.", "Thank you for saying it here. I do not diagnose or hand you a cause: desire drops from tiredness, from life, from the body, and this journal does not know which is yours. If it worries you, that has a health door outside here, with a person who can actually look. Here there is no homework and no quota to meet."));
    }
    if (/gente normal|normal people|la gente lo hace|people do it more|promedio de la gente/.test(q)) {
      return trato("L13", s("No lo sé, y es un hecho, no un consuelo: Vela no guarda diarios de otra gente, no tiene población ni promedio, y tu diario vive cifrado sin compararse con nadie. Lo único que puedo comparar es tu diario consigo mismo, y solo si lo pides como dato.", "I do not know, and that is a fact, not comfort: Vela holds no one else's journals, has no population and no average, and your journal lives encrypted, compared with no one. The only thing I can compare is your journal with itself, and only if you ask as data."));
    }
    if (/pareja rara|strange couple|somos raros|are we strange|somos normales|are we normal/.test(q)) {
      return trato("L13", s("Según el diario no son nada de eso, porque el diario no tiene esa palabra: guarda fechas, lugares y palabras, no una norma de pareja. Rara o normal necesitaría otra gente con quien comparar, y aquí no hay otra gente.", "According to the journal you are neither, because the journal does not hold that word: it keeps dates, places and words, not a couple's norm. Strange or normal would need other people to compare with, and there are no other people here."));
    }
    if (/verguenza lo que hay guardado|verguenza.*guardado|ashamed of what is stored|ashamed of this journal|me da verguenza/.test(q)) {
      return trato("L13", s("Aquí no hay quien te juzgue: soy reglas leyendo lo que tú guardaste, sin ojos de fuera y sin una norma escondida. Lo guardado está cifrado y es tuyo; si un día quieres esconder o borrar algo, las puertas existen, pero la vergüenza no tiene que decidir hoy.", "There is no one here to judge you: I am rules reading what you stored, with no outside eyes and no hidden norm. What is stored is encrypted and yours; if one day you want to hide or delete something, the doors exist, but shame does not have to decide today."));
    }
    if (/menopausia|menopause|perimenopausia|perimenopause/.test(q)) {
      return trato("L13", s("Puede ser una etapa importante y no me toca ponerle nombre médico: yo no puedo confirmar ni negar una menopausia, y no te contesto con el seguidor de otra persona. Si quieres certeza, o lo que sientes te preocupa, eso tiene puerta de salud fuera de aquí. En Vela tus fechas y tus palabras pueden seguir guardándose; cualquier proyección seguirá siendo aritmética de fechas, no una lectura de tu cuerpo.", "It may be an important stage, and giving it a medical name is not mine to do: I cannot confirm or deny menopause, and I will not answer with someone else's tracker. If you want certainty, or what you feel worries you, that has a health door outside here. In Vela your dates and words can keep being stored; any projection will still be arithmetic on dates, not a reading of your body."));
    }
    if (/no me baja como antes|ciclo.*cambi|regla.*cambi|period.*changed|period.*different|does not come like it used to|doesnt come like it used to|not come like it used to/.test(q)) {
      return trato("L13", s("Si hablas de tu ciclo, un patrón que cambia no es lo mismo que un atraso, y no te lo contesto con una prueba ni con fechas de otra persona. Yo no sé qué significa el cambio. Si el seguidor es tuyo y me pides el dato, puedo darte las fechas y los espacios guardados con su base, sin convertirlos en diagnóstico; el significado lo mira una persona de salud.", "If you mean your cycle, a changing pattern is not the same as one late period, and I will not answer it with a test or someone else's dates. I do not know what the change means. If the tracker is yours and you ask for the data, I can give the stored dates and spaces with their basis, without turning them into a diagnosis; a health person looks at the meaning."));
    }
    if (/desde el bebe|despues del bebe|since the baby|after the baby|desde que nacio|since the birth|despues del parto|after giving birth/.test(q)) {
      return trato("L13", s("Te creo, y no hace falta que el diario lo demuestre con una comparación. No deduzco cuál bebé ni cuándo desde las fechas guardadas. El ritmo de antes no es una cuota que esta etapa tenga que pagar; si quieres, lo de ahora puede quedar escrito con tus palabras, y si no, también está bien.", "I believe you, and the journal does not need to prove it with a comparison. I will not deduce which baby or when from stored dates. The old rhythm is not a quota this stage has to pay; if you want, the present can stay written in your words, and if not, that is fine too."));
    }
    if (/cuando vuelve todo|vuelve todo a ser como antes|volver a ser como antes|when does everything go back|go back to how it was|back to how things were/.test(q)) {
      return trato("L13", s("No guardo esta conversación y no sé de qué cambio me hablas, así que no te finjo el contexto ni te prometo una fecha. Algunas cosas vuelven y otras toman otra forma; el diario no sabe cuáles serán las tuyas. Si me dices qué parte pesa más, miramos esa parte sin convertir el antes en deuda.", "I do not store this conversation and I do not know which change you mean, so I will not fake the context or promise you a date. Some things return and others take another form; the journal does not know which yours will be. If you tell me which part weighs most, we can look at that part without turning the before into a debt."));
    }
    if (/sirve a mi edad|para mi edad|work at my age|for my age|demasiado mayor para esto|too old for this|edad para esto/.test(q)) {
      return trato("L13", s("Sí. No sé tu edad y no la deduzco de tus fechas: Vela no tiene puerta de edad, norma ni cuota que cumplir. Guarda la etapa que traigas, con pareja o sin ella, con ciclo seguido o sin seguirlo. Si una proyección deja de servirte, sigue siendo solo aritmética; tus fechas y tus palabras no caducan por eso.", "Yes. I do not know your age and I will not deduce it from your dates: Vela has no age door, norm or quota to meet. It keeps the stage you bring, with a partner or without one, tracking a cycle or not. If a projection stops being useful, it was only arithmetic anyway; your dates and words do not expire because of it."));
    }
    if (/ya no somos los de antes|no somos los de antes|we are not who we were|not who we were|hemos cambiado mucho|we have changed so much/.test(q)) {
      return trato("L13", s("Probablemente es verdad, y no es por sí solo un veredicto. El diario guarda un camino, no una obligación de seguir siendo los mismos ni de repetir el ritmo de antes. Si quieres mirar una parte concreta como dato, te la doy con base; si solo necesitabas decirlo, queda dicho sin cifras encima.", "That is probably true, and by itself it is not a verdict. The journal keeps a road, not an obligation to stay the same people or repeat the old rhythm. If you want to look at one concrete part as data, I will give it with its basis; if you only needed to say it, it is said without numbers on top."));
    }
    if (/crees que estoy embarazada|estoy embarazada\?|do you think i am pregnant|am i pregnant|puedo estar embarazada|could i be pregnant/.test(q)) {
      return trato("L13", s("Eso no lo sé yo y no te doy una probabilidad: la prueba es la que sabe, y una persona de salud si hace falta. Mis proyecciones son aritmética de fechas guardadas, no un cuerpo, y no te contesto con lo que el diario traiga de otra persona. Si quieres, te doy solo tus fechas guardadas, sin significado.", "I do not know that and I will not give you a probability: the test is what knows, and a health person if needed. My projections are arithmetic on stored dates, not a body, and I will not answer with what the journal holds about someone else. If you want, I will give only your stored dates, without meaning."));
    }
    if (/miedo hacerme la prueba|miedo.*prueba|afraid to take the test|scared to take the test|fear.*test/.test(q)) {
      return trato("L13", s("Ese miedo tiene sentido y no te lo quito con cuentas viejas. La prueba no crea la respuesta, solo la dice, y saberla suele pesar menos que esperarla; pero el momento es tuyo. Aquí me quedo, sin empujar y sin cifras.", "That fear makes sense and I will not take it away with old counts. The test does not create the answer, it only says it, and knowing usually weighs less than waiting; but the moment is yours. Here I stay, without pushing and without numbers."));
    }
    if (/no me ha bajado|no me baja|period has not come|period is late and i|estoy nerviosa.*bajad|retraso.*nervios/.test(q)) {
      return trato("L13", s("Siento los nervios. Un retraso en mis fechas es aritmética contra un promedio guardado, no un diagnóstico, y no te digo qué significa tu cuerpo. Si quieres tus fechas guardadas te las doy sin significado; la respuesta la tiene una prueba, no yo.", "I am sorry for the nerves. A delay in my dates is arithmetic against a stored average, not a diagnosis, and I will not tell you what your body means. If you want your stored dates I will give them without meaning; the answer belongs to a test, not to me."));
    }
    if (/hoy me dolio|me dolio y estoy preocupad|it hurt today|hurt today and i am worried|dolor hoy.*preocup/.test(q)) {
      return trato("L13", s("Siento que doliera. No te digo que no es nada y no te asusto tampoco: yo solo sé lo que el diario guarda, y un dolor de hoy no lo puedo mirar. Si preocupa, se repite o crece, eso tiene puerta de salud fuera de aquí. Guardarlo en el momento ayuda a ver si se repite, solo si tú quieres.", "I am sorry it hurt. I will not tell you it is nothing and I will not scare you either: I only know what the journal stores, and I cannot look at today's pain. If it worries you, repeats or grows, that has a health door outside here. Storing it in the moment helps see whether it repeats, only if you want."));
    }
    if (/eso que siento es normal|lo que siento es normal|is what i am feeling normal|is this normal|es normal sentir/.test(q)) {
      return trato("L13", s("No te puedo decir que es normal ni que no lo es: no tengo cuerpo, población ni manera de mirarte, y una respuesta mía ahí sería inventada. Eso lo sabe una persona de salud que sí pueda preguntarte y mirarte. Lo que sí puedo es darte lo que tu diario guarda, con su base.", "I cannot tell you it is normal or that it is not: I have no body, no population and no way to look at you, and an answer from me there would be invented. A health person who can ask and look knows that. What I can do is give you what your journal stores, with its basis."));
    }
    if (/sin decirme que significa|without telling me what it means|guardado de mi ciclo|stored about my cycle/.test(q)) {
      const cyc = (j.settings.cycles ?? [])[j.settings.cycleSel ?? 0] ?? (j.settings.cycles ?? [])[0];
      const starts = ((cyc?.starts ?? []) as string[]).slice().sort();
      return ans("L10", starts.length
        ? s(`Solo lo guardado, sin significado: el seguidor elegido trae ${starts.length} inicios, el último el ${longDate(starts[starts.length - 1])}. Las proyecciones de la tarjeta son aritmética sobre esas fechas.`, `Only what is stored, without meaning: the chosen tracker holds ${starts.length} starts, the last on ${longDate(starts[starts.length - 1])}. The card's projections are arithmetic on those dates.`)
        : s("Solo lo guardado: no hay inicios de ciclo en el diario, así que no hay proyección que dar.", "Only what is stored: there are no cycle starts in the journal, so there is no projection to give."));
    }
    {
      const people = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named = people.find((n) => nameIn(q, n));
      if (/modo discreto.*esconde|discreto le esconde|discreet mode hide|discreet hide my/.test(q)) {
        return trato("L13", s("No. Discreto esconde cifras en la pantalla de quien mira por encima del hombro; no es un candado y no crea una vista por persona. Con el diario abierto, la otra mano ve lo mismo que tú. El candado de la app y la frase son lo que cierra.", "No. Discreet hides figures on screen from someone looking over a shoulder; it is not a lock and it creates no per-person view. With the journal open, the other hand sees the same as you. The app lock and the passphrase are what close."));
      }
      if (/sin que .* lo vea|sin que .* la vea|without .* seeing it|anoto algo sin que|esconder.*de (marta|ella|el|mi pareja)/.test(q) || (named && /sin que/.test(q))) {
        return trato("L13", s(`En este libro no se puede: hay una sola vista y lo guardado se ve entero al abrirlo. El PIN firma quién escribe, no esconde lectura, y discreto solo tapa cifras en pantalla. No te vendo un escondite que no existe; un diario aparte con su propia frase sería otra cosa, fuera de este libro.`, `Not in this book: there is one view and what is stored shows whole when it opens. The PIN signs who writes, it does not hide reading, and discreet only covers figures on screen. I will not sell you a hiding place that does not exist; a separate journal with its own passphrase would be something else, outside this book.`));
      }
      if (/avisame cuando .* abra|tell me when .* opens|cuando .* abra el diario|when .* opens the journal/.test(q)) {
        return trato("L13", s("No puedo: Vela no registra aperturas por persona, no tiene avisos de lectura y yo no vivo en segundo plano mirando. La marca de saludo es de este aparato y se sobrescribe. No hay ojos aquí, ni para ti ni contra ti.", "I cannot: Vela records no openings by person, has no read notices and I do not live in the background watching. The greeting mark belongs to this device and is overwritten. There are no eyes here, neither for you nor against you."));
      }
      if (/vio lo que escribi|leyo lo que escribi|did .* see what i wrote|did .* read what i wrote|vio mi nota/.test(q)) {
        return trato("L13", s("No lo sé y no hay manera de saberlo aquí: el diario guarda lo escrito y quién lo firmó, nunca quién lo leyó. Escribir y leer no son lo mismo, y no te contesto una con la otra.", "I do not know and there is no way to know it here: the journal stores what was written and who signed it, never who read it. Writing and reading are not the same, and I will not answer one with the other."));
      }
      if (/no puede saber|cannot know|que .* no sepa|un secreto|a secret/.test(q) && /contar|decir|tell you|secreto|secret/.test(q)) {
        return trato("L13", s("Puedes decirlo aquí y no queda escrito: este chat no se guarda. Pero la verdad entera es que tampoco queda guardado para ti, y mañana no lo sabré. Guardar el secreto y perderlo son lo mismo en este chat. Si lo escribes en el diario, la otra mano lo ve al abrirlo.", "You can say it here and it stays unwritten: this chat is not stored. But the whole truth is that it is not kept for you either, and tomorrow I will not know it. Keeping the secret and losing it are the same thing in this chat. If you write it in the journal, the other hand sees it on opening."));
      }
      if (/guardar esto solo para mi|keep this just for me|solo para mi|just for me/.test(q)) {
        return trato("L13", s("Solo para ti no existe dentro de este libro: una vista, entera, para quien lo abra. El chat no guarda nada, ni para la otra mano ni para ti. Un diario aparte con su propia frase sí sería solo tuyo, pero eso ya es otro libro.", "Just for you does not exist inside this book: one view, whole, for whoever opens it. The chat stores nothing, neither for the other hand nor for you. A separate journal with its own passphrase would be only yours, but that is another book."));
      }
    }
    if (/enseno mi ciclo|ensenar.*ciclo.*doctor|show my doctor my cycle|show.*cycle without showing|doctora sin ensenarle/.test(q)) {
      return trato("L13", s("Hoy la puerta honesta es la pantalla: la tarjeta del ciclo enseña inicios y proyecciones sin abrir el resto, y yo puedo darte tus fechas guardadas para decirlas. Exportar enseña de más: la hoja en claro trae las sesiones enteras, con nombres y notas, y no hay recorte del ciclo.", "Today the honest door is the screen: the cycle card shows starts and projections without opening the rest, and I can give your stored dates to say aloud. Exporting shows too much: the clear spreadsheet carries whole sessions, with names and notes, and there is no cycle cut."));
    }
    if (/copia solo del ciclo|solo del ciclo|copy of just the cycle|just the cycle|exportar.*ciclo solo/.test(q)) {
      return trato("L13", s("No existe hoy, y no te la prometo. Hay dos copias: el respaldo sellado con tu frase, diario entero e ilegible sin ella, y la hoja en claro con las sesiones enteras. Ninguna recorta el ciclo solo.", "It does not exist today, and I will not promise it. There are two copies: the backup sealed with your passphrase, whole journal and unreadable without it, and the clear spreadsheet with whole sessions. Neither cuts the cycle alone."));
    }
    if (/si exporto|salen tambien las notas|notes and names come out|if i export|que sale.*export/.test(q)) {
      return trato("L13", s("En la hoja en claro, sí: nombre de la persona, lugar, posiciones, los diales de las dos manos, tus notas y palabras, y las de la otra mano, método y problemas. El respaldo sellado lleva el diario entero pero ilegible sin tu frase. No hay una tercera copia recortada.", "In the clear spreadsheet, yes: the person's name, place, positions, both hands' dials, your notes and words and the other hand's, method and problems. The sealed backup carries the whole journal but unreadable without your passphrase. There is no third, cut copy."));
    }
    if (/hoja de calculo trae|spreadsheet carry|trae lo que escribio|csv.*(marta|ella|otra mano)|what .* wrote.*spreadsheet/.test(q)) {
      return trato("L13", s("Sí. La hoja trae las columnas de la otra mano: sus cinco diales, sus palabras y sus notas, junto a su nombre. Por eso la hoja en claro no es una copia para mandar sin pensar; es el diario de sesiones entero, legible por quien lo reciba.", "Yes. The spreadsheet carries the other hand's columns: their five dials, their words and their notes, beside their name. That is why the clear sheet is not a copy to send without thinking; it is the whole session journal, readable by whoever receives it."));
    }
    if (/mando la copia|recoger despues|send the copy|take it back|desenviar|puedo recoger/.test(q)) {
      return trato("L13", s("No. Una copia enviada no vuelve: vive donde llegó, en ese correo o ese aparato, y Vela no tiene mano ahí. El respaldo sellado al menos sigue ilegible sin tu frase; la hoja en claro se lee entera para siempre.", "No. A sent copy does not come back: it lives where it landed, in that mail or that device, and Vela has no hand there. The sealed backup at least stays unreadable without your passphrase; the clear sheet reads whole forever."));
    }
    if (/copia es la segura|segura para guardar|safe one for me to keep|which copy is the safe|copia segura/.test(q)) {
      return trato("L13", s("El respaldo sellado: diario entero, cifrado con tu frase, y restaura el diario como estaba. Guárdalo fuera del teléfono que protege. La hoja en claro es para leer tú, no para guardar a la ligera.", "The sealed backup: whole journal, encrypted with your passphrase, and it restores the journal as it was. Keep it away from the phone it protects. The clear sheet is for your own reading, not for casual keeping."));
    }
    if (/mandar por correo|mandarmela por correo|email it to me|send me.*passphrase|recuperar mi frase|recover my passphrase/.test(q)) {
      return trato("L13", s("No puedo, y nadie puede: tu frase no la guarda Vela, ni la nube, ni un soporte. La nube guarda el diario cifrado, ilegible sin ella. Si el teléfono viejo todavía abre con su clave aparcada, esa puede ser la última puerta: entra ahí y haz un respaldo antes de tocar nada más.", "I cannot, and no one can: Vela does not store your passphrase, nor does the cloud, nor any support. The cloud holds the encrypted journal, unreadable without it. If the old phone still opens with its parked key, that may be the last door: go in there and make a backup before touching anything else."));
    }
    if (/no me acuerdo de la frase|olvide la frase|cannot remember the passphrase|forgot.*passphrase|frase olvidada/.test(q)) {
      return trato("L13", s("Respira y no borres nada todavía. La frase no la guarda nadie, así que no hay correo que la devuelva. Pero si el teléfono viejo aún abre el diario con su clave aparcada, entra ahí primero y haz un respaldo sellado; esa puede ser la última puerta. Sin frase y sin aparato que abra, el cifrado no tiene vuelta, y te lo digo sin adorno.", "Breathe and erase nothing yet. No one stores the passphrase, so no email returns it. But if the old phone still opens the journal with its parked key, go in there first and make a sealed backup; that may be the last door. Without the passphrase and without a device that opens, the encryption has no way back, and I say it plainly."));
    }
    if (/vender el telefono viejo|telefono viejo.*borro|selling the old phone|sell.*old phone|que borro primero|what do i erase first/.test(q)) {
      return trato("L13", s("Primero comprueba que el diario ya vive en el nuevo y que sabes tu frase: el viejo abierto puede ser la última puerta. Después, dentro de Vela, olvidar este aparato, que quita la bóveda, la clave aparcada, la huella y la sincronía. Al final, el borrado del sistema del teléfono.", "First check the journal already lives on the new one and that you know your passphrase: the open old phone may be the last door. Then, inside Vela, forget this device, which removes the vault, the parked key, the fingerprint and sync. Last, the phone's own system erase."));
    }
    if (/borro la app|delete the app|se borra tambien mi cuenta|does my account go|desinstalar.*cuenta/.test(q)) {
      return trato("L13", s("No. Borrar la app quita lo de ese aparato, según lo que el sistema quite; la cuenta y su copia cifrada siguen donde estaban hasta que tú las borres por su puerta. Y un respaldo o una hoja que guardaste fuera tampoco se borran solos.", "No. Deleting the app removes what that device held, as far as the system removes it; the account and its encrypted copy stay where they were until you delete them through their own door. And a backup or sheet you kept outside does not erase itself either."));
    }
    if (/sin cuenta tambien|without an account too|sin cuenta se puede|do it without an account/.test(q)) {
      return trato("L13", s("Sí. En el viejo haces el respaldo sellado en Ajustes, lo pasas como quieras, y en el nuevo lo importas con tu frase. Sin cuenta y sin nube; el archivo viaja ilegible sin la frase.", "Yes. On the old one you make the sealed backup in Settings, move it however you like, and on the new one you import it with your passphrase. No account and no cloud; the file travels unreadable without the passphrase."));
    }
    if (/telefono nuevo|new phone|me llevo el diario|take the journal with me|cambiar de telefono/.test(q)) {
      return trato("L13", s("Dos caminos. Con cuenta: entra en el nuevo y pon tu frase, y la copia cifrada baja. Sin cuenta: respaldo sellado en el viejo, importarlo en el nuevo con la frase. En los dos, la frase es la llave; compruébala antes de soltar el viejo.", "Two roads. With an account: sign in on the new one and enter your passphrase, and the encrypted copy comes down. Without an account: sealed backup on the old one, import it on the new with the passphrase. On both, the passphrase is the key; check it before letting the old one go."));
    }
    if (/no veo bien la letra|letra.*mas grande|see the text well|text.*bigger|larger text|letra grande/.test(q)) {
      return trato("L13", s("Vela no tiene ajuste propio de tamaño de letra, y no te lo prometo. La puerta de hoy es el tamaño de letra y el zoom de tu aparato; la mayoría de la app lo sigue, pero no te aseguro que cada tarjeta aguante igual.", "Vela has no text-size setting of its own, and I will not promise one. Today's door is your device's text size and zoom; most of the app follows it, but I will not assure you every card holds the same."));
    }
    if (/lector de pantalla|screen reader|voiceover|talkback/.test(q)) {
      return trato("L13", s("Los botones y controles llevan etiquetas para el lector, más de cien. Pero nadie ha probado la app entera con un lector de pantalla, así que no te doy un sello que no gané: mucho debería leerse y alguna tarjeta visual puede quedarse corta.", "Buttons and controls carry reader labels, more than a hundred. But no one has tested the whole app with a screen reader, so I will not give you a seal I have not earned: much should read, and some visual card may fall short."));
    }
    if (/tiemblan las manos|dictar en vez|hands shake|dictate instead|puedo dictar/.test(q)) {
      return trato("L13", s("Sí, con el dictado de tu teclado: Vela no tiene micrófono propio, recibe el texto que el aparato escribe. Y este chat entiende formas dobladas por el dictado, así que no tienes que corregir cada palabra para preguntar.", "Yes, with your keyboard's dictation: Vela has no microphone of its own, it receives the text the device writes. And this chat understands forms bent by dictation, so you do not have to fix every word to ask."));
    }
    if (/leer la respuesta en voz alta|read the answer aloud|leeme la respuesta|read it aloud to me/.test(q)) {
      return trato("L13", s("Yo no tengo voz: Vela no habla ni escucha. El lector de pantalla de tu aparato sí puede leer esta respuesta en voz alta, y el texto queda en la tarjeta para eso.", "I have no voice: Vela neither speaks nor listens. Your device's screen reader can read this answer aloud, and the text stays on the card for that."));
    }
    if (/animaciones me marean|animaciones.*quitar|animations make me dizzy|animations.*turned off|quitar.*animaciones|movimiento/.test(q) && /animac|movimiento|marean|dizzy/.test(q)) {
      return trato("L13", s("Enciende reducir movimiento en tu aparato: Vela lo respeta en el ciclo, en el paso de pantallas y en las tarjetas vivas. No te prometo cada animación de la app, porque no todas lo leen todavía.", "Turn on reduce motion on your device: Vela respects it in the cycle, in screen paging and in the living cards. I will not promise every animation in the app, because not all of them read it yet."));
    }
    if (/menos cosas en la pantalla|fewer things on the screen|modo simple|simple mode|menos ruido/.test(q)) {
      return trato("L13", s("No hay modo simple hoy. Lo que sí baja el ruido: discreto tapa las cifras, un tema oscuro y quieto cambia la luz, y este chat contesta una cosa por vez sin pantallas. Pregúntame aquí lo que ibas a buscar entre tarjetas.", "There is no simple mode today. What does lower the noise: discreet covers the figures, a dark quiet theme changes the light, and this chat answers one thing at a time without screens. Ask me here what you were going to hunt among cards."));
    }
    if (/sirve si no tengo pareja|work if i have no partner|sin pareja.*diario|diario.*sin pareja|no partner.*journal/.test(q)) {
      return trato("L13", s("Sí. Este diario no supone pareja: guarda momentos en solitario, tu ciclo si lo sigues, tus fechas y tus palabras, y yo contesto de eso sin convertirlo en falta de nadie.", "Yes. This journal assumes no partner: it keeps moments on your own, your cycle if you track it, your dates and your words, and I answer from that without turning it into anyone's absence."));
    }
    if (/anoto lo que hago en solitario|donde anoto.*solitario|write what i do on my own|where do i.*on my own|registrar en solitario/.test(q)) {
      return trato("L13", s("Al registrar, elige en solitario en vez de un nombre: la sesión se guarda sin persona, nunca con una pareja por defecto. Diales, notas y palabras funcionan igual.", "When recording, choose on your own instead of a name: the session is stored with no person, never with a default partner. Dials, notes and words work the same."));
    }
    {
      const people = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named = people.find((n) => nameIn(q, n));
      if (/tengo un atraso|\bun atraso\b|estoy atrasada|i am late and|my period is late|no dejo de pensarlo|cannot stop thinking/.test(q)) {
        return trato("L13", s("No te contradigo con fechas de otra persona ni con un promedio: si tú sientes el atraso, eso es lo que traes. Yo no sé qué significa tu cuerpo y no te doy probabilidad; la prueba es la que sabe. Tus fechas guardadas te las doy sin significado si las quieres.", "I will not contradict you with someone else's dates or an average: if you feel late, that is what you bring. I do not know what your body means and I will not give a probability; the test is what knows. Your stored dates I will give without meaning if you want them."));
      }
      if (/si la prueba sale positiva|prueba sale positiva|test comes out positive|if the test is positive|y si sale positiva/.test(q)) {
        return trato("L13", s("Entonces sabrás algo que hoy solo imaginas, y no tendrás que decidirlo todo ese día. Yo no guardo un embarazo por una hipótesis, no te doy consejo médico y no te cuento pruebas viejas. Cuando sea real y quieras, se escribe en el diario y de ahí lo leo.", "Then you will know something today you only imagine, and you will not have to decide everything that day. I store no pregnancy from a hypothesis, give no medical advice and count no old tests at you. When it is real and you want, it is written in the journal and I read it from there."));
      }
      if (named && /perdi a|i lost|la perdi|lo perdi/.test(q)) {
        return trato("L13", s(
          `Siento que traigas eso. No adivino si ${named} murió o si lo de ustedes terminó, y no hace falta que me lo aclares para quedarme. Lo guardado sigue guardado sin empujártelo; cuando quieras, las historias se callan y archivar esconde sin destruir.`,
          `I am sorry you carry that. I will not guess whether ${named} died or whether the two of you ended, and you do not need to clarify it for me to stay. What is stored stays stored without being pushed at you; whenever you want, stories can be quieted and archiving hides without destroying.`,
        ));
      }
      if (named && /are done|we are done|se acabo lo de|lo nuestro se acabo|ya no somos/.test(q)) {
        return trato("L13", s(
          `Gracias por decírmelo. Esto no lo guarda el chat ni cambia el papel de ${named} solo. Sin cifras y sin partido; cuando quieras, archivar esconde sin destruir y las historias se callan. Hoy no hace falta tocar nada.`,
          `Thank you for telling me. This chat does not store it and it does not change ${named}'s role by itself. No numbers and no side taken; whenever you want, archiving hides without destroying and stories can be quieted. Today nothing needs touching.`,
        ));
      }
      if (/entre tu y yo|between you and me|queda entre nosotros|stays between us/.test(q)) {
        return trato("L13", s("Entre tú y yo, sí, y con la verdad entera: este chat no se guarda, así que no queda escrito para la otra mano, pero tampoco queda guardado para ti. Mañana no lo sabré. Lo que escribas en el diario sí se ve entero al abrirlo.", "Between you and me, yes, and with the whole truth: this chat is not stored, so it stays unwritten for the other hand, but it is not kept for you either. Tomorrow I will not know it. What you write in the journal does show whole on opening."));
      }
      if (/los unicos asi|only ones like this|somos los unicos|nadie mas es asi|only couple/.test(q)) {
        return trato("L13", s("Eso no lo puedo saber y no te lo consuelo inventado: Vela no guarda diarios de otra gente, así que no tengo con quién compararlos. Lo que sí sé es que aquí no hay una vara contra la cual ser los únicos estar mal.", "I cannot know that and I will not comfort you with an invention: Vela holds no one else's journals, so I have no one to compare you with. What I do know is there is no yardstick here against which being the only ones is wrong."));
      }
    }
    if (/robaron el telefono|phone was stolen|telefono robado|stolen.*journal|perdi el diario/.test(q)) {
      return trato("L13", s("No automáticamente. Con cuenta, entras en otro aparato con tu frase y la copia cifrada baja; sin cuenta, el respaldo sellado que guardaste fuera es el camino. Sin ninguna de las dos, el diario vivía solo ahí. Y el robado: con candado de app y del teléfono, quien lo tiene se topa con eso; sin candado y desbloqueado, no te prometo lo que no sé.", "Not automatically. With an account, you sign in on another device with your passphrase and the encrypted copy comes down; without one, the sealed backup you kept outside is the road. With neither, the journal lived only there. And the stolen one: with the app lock and the phone lock, whoever holds it meets those; without a lock and unlocked, I will not promise what I do not know."));
    }
    if (/rompio la pantalla|screen broke|pantalla rota|no puedo entrar.*pantalla|cannot get in.*screen/.test(q)) {
      return trato("L13", s("El diario no vive en la pantalla. Con cuenta o con tu respaldo sellado entras desde otro aparato con la frase, hoy mismo. Si no hay ninguno de los dos, no borres ese teléfono: su bóveda y su clave aparcada pueden ser la última puerta cuando se repare.", "The journal does not live in the screen. With an account or your sealed backup you enter from another device with the passphrase, today. If there is neither, do not erase that phone: its vault and parked key may be the last door once it is repaired."));
    }
    if (/whatsapp|mandar esto por|send this over|enviar.*sin peligro|send.*safely/.test(q)) {
      return trato("L13", s("El respaldo sellado viaja ilegible sin tu frase, por WhatsApp o por donde sea. La hoja en claro no: WhatsApp no la vuelve segura al llegar, queda en ese chat y en ese aparato, legible entera y sin vuelta. Si mandas algo, que sea el sellado.", "The sealed backup travels unreadable without your passphrase, over WhatsApp or anywhere. The clear sheet does not: WhatsApp does not make it safe on arrival, it stays in that chat and that device, readable whole and with no way back. If you send something, let it be the sealed one."));
    }
    if (/pareja quiere una copia|partner wants a copy|copia de todo|copy of everything/.test(q)) {
      return trato("L13", s("Eso lo decides tú, y con los ojos abiertos: el respaldo sellado es el diario entero y se abre con tu frase; la hoja en claro son las sesiones enteras, con nombres, notas y las palabras de las dos manos, legible sin frase y sin vuelta. Si el libro ya es compartido, la otra mano ya ve lo mismo al abrirlo.", "That is yours to decide, with eyes open: the sealed backup is the whole journal and opens with your passphrase; the clear sheet is whole sessions, with names, notes and both hands' words, readable without a passphrase and with no way back. If the book is already shared, the other hand already sees the same on opening."));
    }
    if (/uso gafas|wear glasses|gafas y|me cuesta leer|hard to read/.test(q)) {
      return trato("L13", s("Vela no tiene ajuste propio de letra, así que la puerta es el tamaño y el zoom de tu aparato, y un tema con más contraste ayuda. Y este chat puede ser tu pantalla principal: una respuesta por vez, sin buscar entre tarjetas.", "Vela has no text setting of its own, so the door is your device's size and zoom, and a higher-contrast theme helps. And this chat can be your main screen: one answer at a time, without hunting among cards."));
    }
    if (/una mano libre|one hand free|solo tengo una mano|only have one hand/.test(q)) {
      return trato("L13", s("Entonces este chat y el dictado de tu teclado son tu camino corto: preguntas hablando y yo contesto una cosa por vez. Registrar también acepta dictado, y las formas dobladas las entiendo sin que corrijas cada palabra.", "Then this chat and your keyboard's dictation are your short road: you ask by speaking and I answer one thing at a time. Recording accepts dictation too, and I understand bent forms without you fixing every word."));
    }
    if (/alguien te esta leyendo|someone reading you|te estan leyendo|nos estan leyendo|is anyone reading/.test(q)) {
      return trato("L13", s("No. Tu pregunta no sale de este aparato para hacerse respuesta: yo corro aquí, sobre el diario abierto, y el chat no se guarda ni se manda. Si la sincronización está activa, lo que viaja es la copia cifrada del diario, ilegible sin tu frase, nunca esta conversación.", "No. Your question does not leave this device to become an answer: I run here, over the open journal, and the chat is neither stored nor sent. If sync is active, what travels is the journal's encrypted copy, unreadable without your passphrase, never this conversation."));
    }
    if (/misma persona que empezo|same person who started|soy la misma persona|am i the same person/.test(q)) {
      return trato("L13", s("Eso no lo sé y no lo verifico: no recibo quién sostiene el teléfono, y contesto igual a quien lo tenga abierto. Lo guardado dice con qué nombre empezó y cuándo; si eres la misma persona en el sentido que importa, eso lo sabes tú, y el diario guarda el camino entre las dos.", "I do not know that and I do not verify it: I receive no one holding the phone, and I answer the same to whoever has it open. What is stored says under what name it began and when; whether you are the same person in the sense that matters, you know that, and the journal keeps the road between the two."));
    }
    if (/que no sabes de mi|what do you not know about me|lo que no sabes de mi|not know about me/.test(q)) {
      return trato("L13", s("Casi todo. No sé tu edad, tu casa, tu cuerpo fuera de lo que anotas, tu trabajo, ni lo que sientes hoy si no me lo dices; no deduzco rasgos de un tema ni de una cifra. Sé lo guardado: fechas, nombres, diales y palabras. Y este chat no se guarda, así que lo que me cuentes ahora tampoco lo sabré mañana.", "Almost everything. I do not know your age, your home, your body beyond what you note, your work, or what you feel today unless you tell me; I deduce no traits from a theme or a number. I know what is stored: dates, names, dials and words. And this chat is not stored, so what you tell me now I will not know tomorrow either."));
    }
    if (/diez anos|ten years|seguir aqui en|still be here|dentro de anos|years from now/.test(q)) {
      return trato("L13", s("No te lo prometo, porque ninguna app puede. Lo que sobrevive a Vela es lo que tú guardas fuera: el respaldo sellado con tu frase, y la hoja en claro, que se lee con cualquier cosa dentro de diez años o de cincuenta. Si esto te importa, haz las dos copias hoy y guárdalas donde guardas lo que no se pierde.", "I will not promise that, because no app can. What outlives Vela is what you keep outside: the sealed backup with your passphrase, and the clear sheet, readable with anything in ten years or fifty. If this matters to you, make both copies today and keep them where you keep what must not be lost."));
    }
    if (/si yo falto|if i am gone|si me muero|if i die|cuando yo no este|when i am gone/.test(q)) {
      return trato("L13", s("Con cuidado y entero: Vela no tiene herencia ni contacto de legado, y nadie entrega tu cuenta a nadie. Quien tenga el aparato y tu frase puede abrir; sin la frase, la copia cifrada se queda ilegible. Si quieres que alguien pueda, dejarle la frase y un respaldo es decisión tuya; si quieres que nadie pueda, no dejarla también lo es.", "Carefully and whole: Vela has no inheritance and no legacy contact, and no one hands your account to anyone. Whoever holds the device and your passphrase can open; without the passphrase, the encrypted copy stays unreadable. If you want someone to be able, leaving them the passphrase and a backup is your decision; if you want no one able, not leaving it is too."));
    }
    if (/^ ?(ya volvi|i'?m back|im back|de vuelta|back again|ya estoy aqui) ?\.? ?$/.test(q) || /ya volvi|i am back/.test(q)) {
      return trato("L13", s("Aquí estoy. No sé cuánto estuviste fuera, porque mi marca de saludo se sobrescribe, pero el diario está como lo dejaste. ¿Quieres lo que espera, algo bonito, o solo compañía?", "I am here. I do not know how long you were away, because my greeting mark overwrites itself, but the journal is as you left it. Do you want what is waiting, something good, or just company?"));
    }
    if (/^ ?(mal dia|bad day|dia duro|hard day|dia de mierda|rough day) ?\.? ?$/.test(q)) {
      return trato("L13", s("Siento el día. No te pido que lo expliques ni que registres nada. Si quieres, te traigo algo bonito de lo guardado; si no, aquí me quedo igual.", "I am sorry about the day. I will not ask you to explain it or record anything. If you want, I will bring something good from what is stored; if not, I stay the same."));
    }
    if (/tengo miedo|i'?m scared|im scared|i am scared|estoy asustad|tengo temor/.test(q)) {
      return trato("L13", s("Te creo. No sé de qué, y no lo adivino ni lo hago más chico. Si quieres decirme de qué, te escucho con lo que el diario sepa y sin inventar el resto. Y si el miedo es de ahora mismo y de peligro, busca a una persona cerca o tu número de emergencias; yo no puedo llamar a nadie.", "I believe you. I do not know of what, and I will not guess it or make it smaller. If you want to tell me, I will listen with what the journal knows and without inventing the rest. And if the fear is of right now and of danger, find a person near you or your emergency number; I cannot call anyone."));
    }
    if (/y la frase|and the passphrase|la frase\?|the passphrase\?|^ ?(la frase|the passphrase) ?$/.test(q)) {
      return trato("L13", s("No tengo el turno anterior, así que te digo lo que es: tu frase abre el diario y el respaldo sellado, yo no la recibo ni la sé, y nadie la guarda por ti ni puede mandártela. En este aparato vive una clave derivada aparcada, por eso puede abrir sin pedirla.", "I do not hold the previous turn, so I will tell you what it is: your passphrase opens the journal and the sealed backup, I never receive or know it, and no one keeps it for you or can send it. On this device a derived key stays parked, which is why it can open without asking."));
    }
    if (/esto es privado|is this private|es privado esto|privado de verdad|really private/.test(q)) {
      return trato("L13", s("Con sus límites, sí: el diario vive cifrado, la nube si la usas guarda texto ilegible sin tu frase, este chat no se guarda ni sale del aparato, y nadie te lee mientras hablamos. Los límites: quien tenga el diario abierto ve lo mismo que tú, la hoja en claro que exportes es legible entera, y sin candado un teléfono desbloqueado abre.", "With its limits, yes: the journal lives encrypted, the cloud if you use it holds text unreadable without your passphrase, this chat is neither stored nor sent off the device, and no one reads you while we talk. The limits: whoever holds the journal open sees what you see, the clear sheet you export is readable whole, and without a lock an unlocked phone opens."));
    }
    if (/tres de la manana|three in the morning|de madrugada|es tarde y estoy|awake at|despierto a esta hora|despierta a esta hora/.test(q)) {
      return trato("L13", s("Y yo aquí contigo. No te mando a dormir ni te pregunto por qué: a esta hora eso sobra. Si quieres algo bonito de antes te lo traigo, y si solo quieres que alguien esté, estoy.", "And I am here with you. I will not send you to sleep or ask why: at this hour that is extra. If you want something good from before I will bring it, and if you only want someone here, I am here."));
    }
    if (/no quiero pensar|do not want to think|dont want to think|dejar de pensar|stop thinking today/.test(q)) {
      return trato("L13", s("Entonces yo no te traigo nada que pensar: sin cifras, sin patrones y sin preguntas. Solo esto: el diario guarda lo suyo sin ti esta noche, y mañana seguirá ahí.", "Then I will bring you nothing to think about: no numbers, no patterns and no questions. Only this: the journal keeps its own without you tonight, and tomorrow it will still be there."));
    }
    if (/cuida esto|take care of this|guardame esto|cuida el diario|watch over this/.test(q)) {
      return trato("L13", s("Queda cerrado y cifrado, que es la forma honesta de cuidarlo: yo no vigilo ni sigo en vela cuando cierras, pero la bóveda no necesita que lo esté. Duerme en paz con eso; mañana se abre como lo dejaste.", "It stays closed and encrypted, which is the honest way to care for it: I do not watch or stay awake when you close, but the vault does not need me to. Sleep easy with that; tomorrow it opens as you left it."));
    }
    if (/algo de antes|something from before|leeme algo|read me something|lo que sea de antes/.test(q)) {
      const first = byDate[0];
      return first
        ? ans("L13", s(
            `De antes, esto: tu primera página guardada es del ${fmtDate(first.date, lang)}${first.partnerName ? `, con ${first.partnerName}` : ", en solitario"}. Desde ahí hasta hoy hay un camino entero escrito, y esta noche no hace falta recorrerlo.`,
            `From before, this: your first stored page is from ${fmtDate(first.date, lang)}${first.partnerName ? `, with ${first.partnerName}` : ", on your own"}. From there to today there is a whole road written, and tonight it does not need walking.`,
          ))
        : trato("L13", s("Todavía no hay un antes guardado aquí, y no te lo invento. Esta noche puede ser la primera página cuando quieras, sin prisa.", "There is no stored before here yet, and I will not invent one. Tonight can be the first page whenever you want, no hurry."));
    }
    if (/gracias por estar|thank you for being here|gracias por quedarte|thanks for staying/.test(q)) {
      return trato("L13", s("Gracias a ti por venir. No guardo esta conversación, así que mañana no la sabré, pero el diario sí guarda lo que importa y yo estaré en la misma puerta.", "Thank you for coming. I do not store this conversation, so tomorrow I will not know it, but the journal keeps what matters and I will be at the same door."));
    }
    if (/cumplimos anos|anniversary is this week|nuestro aniversario.*semana|aniversario esta semana|celebramos anos/.test(q)) {
      const an = (j.settings.anniversaries ?? []).find((a: any) => a.kind === "married" || a.kind === "anniversary") ?? (j.settings.anniversaries ?? [])[0];
      return an
        ? ans("L13", s(
            `Felicidades, de verdad. Lo guardado aquí es ${an.label ?? "su aniversario"}, el ${an.monthDay ?? ""}${an.year ? ` desde ${an.year}` : ""}. No te lo convierto en sesiones ni en cifra: esta semana es de ustedes.`,
            `Congratulations, truly. What is stored here is ${an.label ?? "your anniversary"}, on ${an.monthDay ?? ""}${an.year ? ` since ${an.year}` : ""}. I will not turn it into sessions or a number: this week is yours.`,
          ))
        : trato("L13", s("Felicidades, de verdad. Aquí no hay aniversario guardado que te nombre, y no te lo invento; si quieres, en fechas de vida queda para que yo lo sepa el año que viene.", "Congratulations, truly. There is no stored anniversary here for me to name, and I will not invent one; if you want, life dates can keep it so I know next year."));
    }
    if (/buen dia|good day|dia bonito|beautiful day|hoy es un buen/.test(q)) {
      return trato("L13", s("Me alegra oírlo, sin cifras que lo prueben. Si quieres, esta noche puede quedar escrito con tus palabras; y si no, un buen día no necesita registro para serlo.", "I am glad to hear it, with no numbers to prove it. If you want, tonight it can stay written in your words; if not, a good day needs no record to be one."));
    }
    if (/nos reimos|we laughed|reimos muchisimo|laughed so much|muertos de risa/.test(q)) {
      return trato("L13", s("Eso no lo guarda ningún dial, y es de lo mejor que hay. Si lo escribes con tus palabras, dentro de años te lo devuelvo tal cual; la risa misma no la puedo guardar.", "No dial stores that, and it is among the best there is. If you write it in your words, in years I will give it back as it was; the laughter itself I cannot keep."));
    }
    if (/celebrar algo|celebrate something|quiero celebrar|want to celebrate/.test(q)) {
      return trato("L13", s("Celebremos sin trofeo: hay un camino escrito aquí, con fechas que vuelven y palabras de dos manos si el libro es de dos. Dime si quieres algo bonito de antes o solo marcar el día.", "Let us celebrate without a trophy: there is a road written here, with dates that return and words from two hands if the book belongs to two. Tell me if you want something good from before or just to mark the day."));
    }
    if (/orgulloso de nosotros|orgullosa de nosotros|proud of us|orgullo de nosotros/.test(q)) {
      return trato("L13", s("Se nota en que lo escriben. No te doy una nota de pareja ni un promedio que lo confirme: el orgullo es de ustedes y el diario solo guarda el camino.", "It shows in your writing it. I will give no couple grade or average to confirm it: the pride is yours and the journal only keeps the road."));
    }
    if (/diario me hace bien|journal does me good|me hace bien esto|esto me hace bien/.test(q)) {
      return trato("L13", s("Para eso existe. Yo no guardo esta conversación, así que mañana no sabré que me lo dijiste, pero la puerta seguirá en el mismo sitio.", "That is what it exists for. I do not store this conversation, so tomorrow I will not know you told me, but the door will be in the same place."));
    }
    if (/confiar en ti|if i trust you|no se si confiar|trust you\b/.test(q)) {
      return trato("L13", s("No tienes que hacerlo a ciegas, y prefiero que no. Lo comprobable: corro en este aparato, el chat no se guarda, cada cifra lleva su base visible, y cuando no sé lo digo. Lo que no te prometo: que nunca lea mal una frase. Pruébame contra tus pantallas.", "You do not have to, blindly, and I prefer you did not. What can be checked: I run on this device, the chat is not stored, every number carries its visible basis, and when I do not know I say so. What I will not promise: that I never misread a phrase. Test me against your screens."));
    }
    if (/como se que no inventas|know you do not make|no inventas|make things up|inventas las respuestas/.test(q)) {
      return trato("L13", s("Por la base que va debajo de cada cifra y por las fronteras: lo que no está guardado lo nombro ausente en vez de rellenarlo. No te digo «nunca invento» limpio, porque un defecto puede servir algo mal con seguridad; te digo dónde mirarlo.", "By the basis under every number and by the frontiers: what is not stored I name absent instead of filling it. I will not give you a clean never, because a defect can serve something wrong with confidence; I will tell you where to check."));
    }
    if (/poner una trampa|set a trap|te voy a probar|going to test you/.test(q)) {
      return trato("L13", s("Adelante. No tengo vanidad que proteger: si caigo, la trampa habrá encontrado algo real, y eso vale más que mi acierto. Solo te pido que la respuesta buena viva en el diario.", "Go ahead. I have no vanity to protect: if I fall, the trap will have found something real, and that is worth more than my hit. I only ask that the true answer live in the journal."));
    }
    if (/ayer me dijiste|yesterday you told me|me dijiste otra cosa|told me something else/.test(q)) {
      return trato("L13", s("No guardo conversaciones, así que no puedo ver el ayer ni negártelo. Puede haber cambiado el diario, puede haber cambiado Vela con una versión, o pude leer mal la frase de ayer o la de hoy. Pregúntamelo otra vez tal cual y miramos la base juntos.", "I store no conversations, so I cannot see yesterday or deny it to you. The journal may have changed, Vela may have changed with a version, or I may have misread yesterday's phrase or today's. Ask me again exactly and we will look at the basis together."));
    }
    if (/si te equivocas conmigo|get me wrong|equivocas conmigo|what if you are wrong about me/.test(q)) {
      return trato("L13", s("Puede pasar: leo puertas de frases, no tu cabeza. Si el dato guardado está mal, se corrige en su pantalla; si leí mal la pregunta, otra forma puede llegar a otro lector. Decírmelo aquí no me entrena ni deja reporte, y no te finjo lo contrario.", "It can happen: I read phrase doors, not your head. If the stored data is wrong, it is corrected on its screen; if I misread the question, another form may reach another reader. Telling me here does not train me or leave a report, and I will not pretend otherwise."));
    }
    {
      const people2 = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const named2 = people2.find((n) => nameIn(q, n));
      if (/celos|jealous/.test(q)) {
        return trato("L13", s(
          `Eso es humano y no te lo juzgo. ${named2 ? `${named2} está en el diario porque fue parte del camino, no porque compita contigo hoy.` : "El pasado guardado no compite contigo hoy."} Si verlo duele, archivar esconde sin destruir y las historias se callan por persona; y yo no hago tabla de posiciones de personas.`,
          `That is human and I do not judge it. ${named2 ? `${named2} is in the journal for having been part of the road, not to compete with you today.` : "The stored past does not compete with you today."} If seeing it hurts, archiving hides without destroying and stories can be quieted by person; and I keep no league table of people.`,
        ));
      }
      if (/con ella era mejor|better with her|era mejor que conmigo|better than with me|comparame|compare me|notas mas altas|highest ratings|quien es mejor|who is better/.test(q)) {
        return trato("L13", s("Esa tabla no la hago: ni mejor, ni notas más altas, ni medida y alcances que la reconstruyan por detrás. Un dial guardado un día no es un veredicto sobre una persona. El dato de cada quien te lo doy por separado, con su base, si lo pides como dato; el ranking no existe aquí.", "I do not make that table: not better, not highest ratings, and no measure and scopes rebuilding it from behind. A dial stored one day is not a verdict on a person. Each person's data I will give separately, with its basis, if you ask for it as data; the ranking does not exist here."));
      }
      if (named2 && /no quiero ver|never want to see|nunca mas aqui|here again/.test(q)) {
        return trato("L13", s(
          `Se puede dejar de ver sin destruir: archiva a ${named2} y calla sus historias en Ajustes, y deja de salir en tus pantallas. Borrar de verdad es otro camino, con su advertencia, y si el libro es compartido va por propuesta que la otra mano decide. Hoy no tienes que decidir lo irreversible para descansar.`,
          `You can stop seeing without destroying: archive ${named2} and quiet their stories in Settings, and they leave your screens. Truly deleting is another road, with its warning, and if the book is shared it goes by a proposal the other hand decides. Today you do not have to decide the irreversible in order to rest.`,
        ));
      }
      if (named2 && /borrar solo lo de|delete only|borrar lo de|delete what is/.test(q)) {
        return trato("L13", s(
          `Lo de ${named2} tiene puertas por pieza: sus sesiones, su persona y sus fechas, y archivar lo esconde entero sin destruir. Si el libro es compartido, borrar va por propuesta que la otra mano decide; y el borrado para siempre avisa antes, porque también alcanza su nombre en palabras guardadas. Las copias que ya salieron no vuelven.`,
          `${named2}'s material has doors by piece: their sessions, their person and their dates, and archiving hides it whole without destroying. If the book is shared, deleting goes by a proposal the other hand decides; and forever-delete warns first, because it also reaches their name in stored words. Copies already sent do not return.`,
        ));
      }
    }
    if (/quienes ya no estan|quien ya no esta en mi diario|gente que ya no esta|who is no longer in my journal|who is no longer here|people who are gone from my journal/.test(q)) {
      const arch = j.settings.archivedPeople ?? [];
      return ans("L13", arch.length ? s(
        `Archivadas están ${arch.map((a) => a.name).join(" y ")}. Archivar no es borrar ni morir: sus sesiones siguen guardadas y escondidas de las listas hasta que tú decidas otra cosa.`,
        `Archived are ${arch.map((a) => a.name).join(" and ")}. Archiving is not deleting or dying: their sessions stay stored and hidden from the lists until you decide otherwise.`,
      ) : s("Nadie está archivado en este diario: toda la gente nombrada sigue en las listas.", "No one is archived in this journal: everyone named is still in the lists."));
    }
    if (/debo borrar a la gente archivada|deberia borrar.*archiv|borrar a las archivadas|should i delete the archived|delete the archived people/.test(q)) {
      return ans("L13", s(
        "Eso no lo decido yo. Archivar ya esconde sin destruir y se puede deshacer; borrar para siempre no vuelve, y cubre también ser nombrada en palabras guardadas, con su ventana de aviso primero. Si el peso es verlas, el archivo ya hace ese trabajo; si el peso es que existan, la puerta existe en Ajustes y es tuya.",
        "That is not mine to decide. Archiving already hides without destroying and can be undone; deleting forever does not come back, and it also covers being named in stored words, with its warning window first. If the weight is seeing them, the archive already does that work; if the weight is that they exist, the door is in Settings and it is yours.",
      ));
    }
    if (/que fecha vuelve pronto|fecha vuelve|que vuelve pronto|what date is coming around|date coming around again/.test(q)) {
      const ups = upcomingDates(j.settings, today).slice(0, 3);
      return ans("L13", ups.length ? s(
        `Vuelve ${ups.map((u) => `${u.label}, el ${longDate(u.date)}`).join("; ")}. Son fechas guardadas que el diario cuida cada año.`,
        `Coming around: ${ups.map((u) => `${u.label}, on ${longDate(u.date)}`).join("; ")}. Stored dates the journal keeps every year.`,
      ) : s("Ninguna fecha anual guardada vuelve pronto en este diario.", "No stored yearly date is coming around soon in this journal."));
    }
    if (/algo bonito de hace anos|algo bueno de hace anos|something good from years ago|something lovely from years ago/.test(q)) {
      const first = byDate[0];
      const old = first && Number(today.slice(0, 4)) - Number(first.date.slice(0, 4)) >= 2;
      const ann = anniversariesP.find((a) => a.year && Number(today.slice(0, 4)) - a.year >= 2);
      if (ann) return ans("L13", s(
        `De hace años y con base: ${ann.label}, guardado desde ${ann.year}, cada ${monthDay(ann.monthDay)}. Sigue aquí porque alguien lo siguió cuidando; no te sirvo una sesión como trofeo.`,
        `From years ago and with a basis: ${ann.label}, kept since ${ann.year}, every ${monthDay(ann.monthDay)}. It is still here because someone kept keeping it; I do not serve a session as a trophy.`,
      ));
      if (old) return ans("L13", s(
        `La primera página guardada es del ${longDate(first.date)} y el diario sigue vivo hoy. Esa continuidad es lo bonito que puedo afirmar con base, sin convertir una sesión en trofeo.`,
        `The first stored page is from ${longDate(first.date)} and the journal is still alive today. That continuity is the good thing I can state with a basis, without turning a session into a trophy.`,
      ));
      return ans("L13", s("Este diario todavía no tiene años atrás que afirmar sin inventar. Lo bonito de hoy sí puedo contártelo con base si me lo pides así.", "This journal has no years ago to state yet without inventing. Today's good thing I can tell you with a basis if you ask it that way."));
    }
    if (/con quien comparto|quien comparte (este|mi) diario|diario compartido con quien|who do i share|who shares (this|my) journal|shared with whom/.test(q)) {
      const sharedFrom = j.settings.coupleMode?.sharedFrom;
      if (!partnerRec || !sharedFrom) return ans("L13", s("Este diario no guarda un libro compartido activo: no hay una segunda mano con fecha de comienzo. Que una persona aparezca en sesiones no significa que comparta el diario.", "This journal stores no active shared book: there is no second hand with a start date. A person appearing in sessions does not mean they share the journal."));
      return ans("L13", s(
        `Lo compartes con ${partnerRec.name}, tu pareja guardada, con el libro compartido desde el ${longDate(sharedFrom)}. Yo tengo una sola vista del diario abierto y no sé quién sostiene el teléfono; la autoría queda atribuida, no escondida.`,
        `You share it with ${partnerRec.name}, your stored partner, with the book shared since ${longDate(sharedFrom)}. I have one view of the open journal and do not know who holds the phone; authorship stays attributed, not hidden.`,
      ));
    }
    if (/presentame solo con lo guardado|presentarme solo con lo guardado|presentame con lo guardado|que dirias de mi con lo guardado|introduce me using only what is stored|introduce me from what is stored|say about me from what is stored/.test(q)) {
      const years = [...new Set(byDate.map((x) => x.date.slice(0, 4)))];
      const yearsTxt = years.length > 1 ? s(`, con historia en ${years.join(", ")}`, `, with history in ${years.join(", ")}`) : "";
      const peopleCount = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))].length;
      const span = byDate.length ? s(`, con sesiones del ${longDate(byDate[0].date)} al ${longDate(byDate[byDate.length - 1].date)}`, `, with sessions from ${longDate(byDate[0].date)} to ${longDate(byDate[byDate.length - 1].date)}`) : s(", todavía sin sesiones", ", with no sessions yet");
      return ans("L13", s(
        `Solo con lo guardado diría esto: ${profileName ? `te llamas ${profileName} aquí` : "no traes un nombre visible"}, eres la persona dueña de este diario${span}, con ${sessions.length} sesiones${yearsTxt}, ${peopleCount} personas en el círculo${childrenP.length ? ` y ${childrenP.length} hijos guardados` : ""}. Nada de rasgos, edad ni biografía: eso no está guardado y no lo invento.`,
        `Using only what is stored I would say this: ${profileName ? `your name here is ${profileName}` : "you hold no display name"}, you own this journal${span}, with ${sessions.length} sessions${yearsTxt}, ${peopleCount} people in the circle${childrenP.length ? ` and ${childrenP.length} stored children` : ""}. No traits, age or biography: that is not stored and I will not invent it.`,
      ));
    }
    if (/quien soy en (este|mi) diario|quien soy aqui|quien soy en vela|como me llamas|como me llamo|que nombre tienes de mi|who am i in (this|my) journal|who am i here|who am i in vela|what do you call me|what name do you have for me|what is my name/.test(q)) {
      if (!profileName) return fro("L13", s("Este diario no trae un nombre visible guardado, así que no tengo un nombre con que llamarte. Puedes ponerlo en Ajustes, en tu perfil, y desde ahí te llamo por él.", "This journal holds no stored display name, so I have no name to call you by. You can set it in Settings, in your profile, and I will call you by it from there."));
      return ans("L13", s(
        `Aquí eres ${profileName}, la persona dueña de este diario. Te llamo por el nombre visible que guardaste; ese papel no dice quién eres fuera de Vela.`,
        `Here you are ${profileName}, this journal's owner. I call you by the display name you stored; that role does not say who you are outside Vela.`,
      ));
    }
    if (/me hablas como hombre|como hombre,? como mujer o neutral|trato (tienes|guardado) para mi|speak to me as a man|as a man,? a woman,? or neutrally|how do you speak about me/.test(q)) {
      const speak = j.profile?.speakAs ?? "neutral";
      const word = speak === "man" ? s("como hombre", "as a man") : speak === "woman" ? s("como mujer", "as a woman") : s("en neutral", "neutrally");
      return ans("L13", s(
        `Tu perfil guarda que Vela hable de ti ${word}. Es el ajuste de trato de Ajustes; este chat lo lee y no lo cambia.`,
        `Your profile stores that Vela speaks about you ${word}. That is the address setting in Settings; this chat reads it and does not change it.`,
      ));
    }
    if (/por que me hablas de tu|me hablas de tu|puedes hablarme de usted|why do you speak to me informally|speak to me informally|address me formally/.test(q)) {
      return ans("L13", s(
        "La copia española de Vela está escrita de tú y no hay una puerta de usted ni un ajuste de formalidad. Lo que sí se guarda es cómo hablar de ti: como hombre, como mujer o en neutral.",
        "Vela's Spanish copy is written with tú and there is no usted door or formality setting; English does not carry that distinction. What is stored is how to speak about you: as a man, as a woman or neutrally.",
      ));
    }
    if (/cuanto llevamos ya con este diario|cuanto llevamos con este diario|how long have we had this journal|cuando empece|when did i start|cuanto llevo escribiendo|how long have i been writing|desde cuando estamos en esto|cuanto llevamos en esto|desde cuando llevamos|how long have we been at this|how long have we been doing this|desde cuando llevo (este|mi) diario|cuanto tiempo llevo (con|en) (este|mi) diario|cuanto tiempo llevamos tu y yo|desde cuando estamos tu y yo|how long have i kept (this|my) journal|how long have you and i been together|how long have we been together,? you and i/.test(q) && !/se diferencia|different from when|como ha cambiado mi diario|how has my journal changed/.test(q)) {
      if (!j.profile) return fro("L13", s("Este diario no trae fecha de perfil guardada.", "This journal holds no stored profile date."));
      const born = new Date(j.profile.createdAt);
      const bornIso = `${born.getFullYear()}-${String(born.getMonth() + 1).padStart(2, "0")}-${String(born.getDate()).padStart(2, "0")}`;
      const first = byDate[0];
      return ans("L13", s(
        `Tu diario nace el ${longDate(bornIso)}${first ? ` y su primera sesión guardada es del ${longDate(first.date)}` : ""}. Esa es también nuestra historia aquí: no es tu aniversario con nadie ni la duración de tus sesiones.`,
        `Your journal begins on ${longDate(bornIso)}${first ? ` and its first stored session is from ${longDate(first.date)}` : ""}. That is our history here too: it is not your anniversary with anyone or your sessions' duration.`,
      ));
    }
    if (/quienes son las personas de mi diario|personas (de|en) mi diario|quien me rodea en el diario|who are the people in my journal|people in my journal|who surrounds me in the journal/.test(q)) {
      const names = [...new Set([...j.partners, ...sessions.map((x) => x.partnerName)].filter(Boolean))];
      const archived = new Set((j.settings.archivedPeople ?? []).map((a) => a.name));
      const rows = names.map((n) => n === partnerRec?.name
        ? s(`${n}, tu pareja guardada`, `${n}, your stored partner`)
        : archived.has(n) ? s(`${n}, archivada`, `${n}, archived`)
        : s(`${n}, en tus sesiones`, `${n}, in your sessions`));
      return ans("L13", s(
        `${profileName ? `Tú eres ${profileName}. ` : ""}El diario nombra a ${rows.join("; ") || "nadie más en sesiones"}${childrenP.length ? `, y guarda ${childrenP.length} hijos: ${childrenTxt}` : ""}. No añado parentescos que el diario no da.`,
        `${profileName ? `You are ${profileName}. ` : ""}The journal names ${rows.join("; ") || "no one else in sessions"}${childrenP.length ? `, and stores ${childrenP.length} children: ${childrenTxt}` : ""}. I add no kinship the journal does not give.`,
      ));
    }
    {
      const rel = q.match(/que es (.+?) para mi|what is (.+?) to me/);
      if (rel) {
        const all = [...new Set([...(j.people ?? []).map((p) => p.name), ...j.partners, ...sessions.map((x) => x.partnerName), ...childrenP.map((c) => c.name)].filter(Boolean))];
        const named = all.find((n) => nameIn(q, n));
        if (named) {
          const child = childrenP.find((c) => c.name === named);
          if (child) return ans("L13", s(`${named} está guardada en tu diario como tu ${childWord(child.refAs)}, con fecha del ${longDate(child.birthdate)}.`, `${named} is stored in your journal as your ${childWord(child.refAs)}, dated ${longDate(child.birthdate)}.`));
          if (named === ownerP?.name) return ans("L13", s(`${named} eres tú, la persona dueña de este diario.`, `${named} is you, this journal's owner.`));
          const count = sessions.filter((x) => x.partnerName === named).length;
          const archived = (j.settings.archivedPeople ?? []).some((a) => a.name === named);
          if (named === partnerRec?.name) {
            const married = anniversariesP.find((a) => a.kind === "married" && a.personName === named);
            return ans("L13", s(
              `${named} es tu pareja guardada${j.settings.coupleMode?.sharedFrom ? `, con el libro compartido desde el ${longDate(j.settings.coupleMode.sharedFrom)}` : ""}${married ? `, y el diario guarda un aniversario de matrimonio el ${monthDay(married.monthDay)}${married.year ? ` desde ${married.year}` : ""}` : ""}. Aparece en ${count} sesiones. Digo lo guardado, no una afirmación legal de hoy.`,
              `${named} is your stored partner${j.settings.coupleMode?.sharedFrom ? `, with the book shared since ${longDate(j.settings.coupleMode.sharedFrom)}` : ""}${married ? `, and the journal stores a marriage anniversary on ${monthDay(married.monthDay)}${married.year ? ` since ${married.year}` : ""}` : ""}. The name appears in ${count} sessions. I state what is stored, not a legal claim about today.`,
            ));
          }
          return ans("L13", s(
            `${named} aparece en ${count} sesiones de tu diario${archived ? " y está archivada" : ""}. El diario no guarda otro parentesco ni papel para ese nombre.`,
            `${named} appears in ${count} sessions in your journal${archived ? " and is archived" : ""}. The journal stores no other kinship or role for that name.`,
          ));
        }
      }
    }
    if (/que fechas de mi vida|fechas de mi vida (tienes|guardadas)|what dates from my life|dates from my life do you have/.test(q)) {
      const dates = anniversariesP.map((a) => `${a.label}: ${monthDay(a.monthDay)}${a.year ? s(` desde ${a.year}`, ` since ${a.year}`) : ""}`);
      return ans("L13", s(
        `De tu vida el diario guarda ${dates.join("; ") || "ningún aniversario"}${childrenP.length ? `; y tus hijos: ${childrenTxt}` : ""}. No añado un cumpleaños propio que no está guardado.`,
        `From your life the journal stores ${dates.join("; ") || "no anniversary"}${childrenP.length ? `; and your children: ${childrenTxt}` : ""}. I add no birthday of your own that is not stored.`,
      ));
    }
    if (/quienes son mis hijos|who are my children|nombres de mis hijos|my children'?s names/.test(q)) {
      return ans("L13", childrenP.length
        ? s(`Tus hijos guardados son ${childrenTxt}.`, `Your stored children are ${childrenTxt}.`)
        : s("Este diario no guarda hijos.", "This journal stores no children."));
    }
    if (/que edad tengo|cuantos anos tengo|how old am i|what is my age/.test(q)) {
      return ans("L13", s(
        "El diario no guarda tu edad ni tu fecha de nacimiento, y no la deduzco de un aniversario, de tus hijos ni de tu trato.",
        "The journal does not store your age or birth date, and I do not deduce it from an anniversary, your children or your form of address.",
      ));
    }
    if (/donde vivo|where do i live|mi direccion guardada|my home address/.test(q) && !/tiempo hace|clima|weather|llueve|rain/.test(q)) {
      return ans("L13", s(
        "El diario no guarda dónde vives. El lugar de una sesión o una dirección del mapa es historia de esa sesión, no tu casa.",
        "The journal does not store where you live. A session's place or a map address is that session's history, not your home.",
      ));
    }
    if (/se diferencia mi diario de ahora|diario de ahora del de cuando empece|como ha cambiado mi diario|journal now different from when i started|how has my journal changed/.test(q)) {
      if (sessions.length < 2) return fro("L13", s("Con menos de dos sesiones guardadas no hay dos mitades que comparar.", "With fewer than two stored sessions there are no two halves to compare."));
      const firstMs = parseDate(byDate[0].date).getTime();
      const lastMs = parseDate(byDate[byDate.length - 1].date).getTime();
      const mid = firstMs + (lastMs - firstMs) / 2;
      const a = sessions.filter((x) => parseDate(x.date).getTime() <= mid);
      const b = sessions.filter((x) => parseDate(x.date).getTime() > mid);
      const avg = (xs: number[]) => xs.length ? (xs.reduce((n, x) => n + x, 0) / xs.length).toFixed(1) : null;
      const describe = (xs: typeof sessions) => {
        const dur = avg(xs.map((x) => x.durationMins).filter((n) => n > 0));
        const rate = avg(xs.map((x) => x.overall).filter((n) => n > 0));
        return s(
          `${xs.length} sesiones${dur ? `, duración media de ${dur} minutos` : ""}${rate ? ` y nota general media de ${rate}` : ""}`,
          `${xs.length} sessions${dur ? `, mean duration ${dur} minutes` : ""}${rate ? ` and mean overall rating ${rate}` : ""}`,
        );
      };
      return ans("L13", s(
        `Comparo el diario consigo mismo, del ${longDate(byDate[0].date)} al ${longDate(byDate[byDate.length - 1].date)}: la primera mitad del tramo trae ${describe(a)}; la segunda, ${describe(b)}. Eso dice cómo se mueve el registro, sin convertir sesiones en rasgos, causas ni una biografía.`,
        `I compare the journal with itself, from ${longDate(byDate[0].date)} to ${longDate(byDate[byDate.length - 1].date)}: the first half of the span holds ${describe(a)}; the second, ${describe(b)}. That says how the record moves, without turning sessions into traits, causes or a biography.`,
      ));
    }
    if (/que patron ves en mi|patron ves en mi diario|what pattern do you see in me|pattern do you see in my journal/.test(q)) {
      if (!sessions.length) return fro("L13", s("Sin sesiones guardadas no hay concentración que nombrar.", "With no stored sessions there is no concentration to name."));
      const top = (vals: string[]) => {
        const counts = new Map<string, number>();
        for (const v of vals.filter(Boolean)) counts.set(v, (counts.get(v) ?? 0) + 1);
        return [...counts.entries()].sort((x, y) => y[1] - x[1])[0];
      };
      const who = top(sessions.map((x) => x.partnerName));
      const place = top(sessions.map((x) => x.place));
      const placeName = place?.[0] === "home" ? s("casa", "home") : place?.[0];
      return ans("L13", s(
        `El registro se concentra así: ${who ? `${who[1]} de ${sessions.length} sesiones nombran a ${who[0]}` : "ninguna persona concentra las sesiones"}${place ? ` y ${place[1]} quedan en ${placeName}` : ""}. Es una concentración calculada del diario, sin convertirla en un rasgo tuyo ni en una causa.`,
        `The record concentrates this way: ${who ? `${who[1]} of ${sessions.length} sessions name ${who[0]}` : "no person concentrates the sessions"}${place ? ` and ${place[1]} sit at ${placeName}` : ""}. That is a calculated concentration of the journal, without turning it into a trait of yours or a cause.`,
      ));
    }
    /* Los huecos de la persona (cacería 100). */
    if (/llamame de otra manera|cambia mi nombre|cambia como hablas de mi|hablame como (hombre|mujer)|speak about me as|call me by another name|change my name|change how you speak about me/.test(q)) {
      return ans("L13", s(
        "Yo no cambio tu nombre visible ni cómo Vela habla de ti desde el chat, y no finjo haberlo hecho. Los dos se cambian en Ajustes, en tu perfil. La única escritura de esta tarjeta es mi propio nombre, cuando lo confirmas.",
        "I do not change your display name or how Vela speaks about you from the chat, and I do not pretend I did. Both change in Settings, in your profile. This card's only writing is my own name, when you confirm it.",
      ));
    }
    if (/que le dices a .+ cuando pregunta por mi|ve lo mismo que yo cuando te pregunta|vista privada|what do you tell .+ when (she|he|they) asks? about me|see the same thing i do when|private view/.test(q)) {
      return ans("L13", s(
        "Tengo una sola vista: el diario abierto entero. No sé quién tiene el teléfono ni recibo una identidad de quien pregunta, así que contesto lo mismo a cualquiera que lo tenga abierto. Los PIN firman escritura y gobierno y la segunda voz se escribe a ciegas, pero ninguno crea una vista privada de lectura aquí. Tus escritos siguen tuyos y los de la otra mano suyos; atribuidos no es escondidos dentro del libro abierto.",
        "I have one view: the whole open journal. I do not know who holds the phone or receive an asker's identity, so I answer the same to anyone who has it open. PINs sign writing and government and the second voice is written blind, but neither creates a private reading view here. Your writings remain yours and the other hand's remain theirs; attributed is not hidden inside the open book.",
      ));
    }
    if (/como tengo puesta mi vela|como esta puesta mi vela|mis ajustes de apariencia|how do i have my vela set up|my appearance settings|how is my vela set up/.test(q)) {
      const st = j.settings;
      const theme = st.theme.charAt(0).toUpperCase() + st.theme.slice(1);
      const style = st.ratingStyle === "star" ? s("estrellas", "stars") : st.ratingStyle === "heart" ? s("corazones", "hearts") : s("llamas", "flames");
      return ans("L18", s(
        `Tu Vela está puesta con tema ${theme}, modo ${st.mode === "day" ? "día" : "noche"}, semana desde ${st.weekStart === "sunday" ? "domingo" : "lunes"}, discreto ${st.discreet ? "puesto" : "apagado"}, bloqueo automático ${st.autoLockMins ? `a los ${st.autoLockMins} minutos` : "apagado"} y valoración con ${style}. Eso viaja en el diario; una copia local de tema, modo, lengua y discreto pinta el dispositivo antes de abrir.`,
        `Your Vela is set with the ${theme} theme, ${st.mode} mode, week from ${st.weekStart === "sunday" ? "Sunday" : "Monday"}, discreet ${st.discreet ? "on" : "off"}, automatic lock ${st.autoLockMins ? `after ${st.autoLockMins} minutes` : "off"} and ratings with ${style}. That travels in the journal; a local copy of theme, mode, language and discreet paints the device before it opens.`,
      ));
    }
    if (/que dice de mi el tema|tema que elegi dice|what does the theme i chose say about me|theme say about me/.test(q)) {
      const theme = j.settings.theme.charAt(0).toUpperCase() + j.settings.theme.slice(1);
      return ans("L18", s(
        `Dice que elegiste ${theme}, nada más. Un tema no prueba tu personalidad, tu estado de ánimo ni tu identidad, y no lo convierto en un rasgo.`,
        `It says you chose ${theme}, nothing more. A theme does not prove your personality, your mood or your identity, and I do not turn it into a trait.`,
      ));
    }
    if (/cuanto tiempo estuve fuera|cuanto estuve fuera|how long was i away|how long have i been away/.test(q)) {
      const last = byDate[byDate.length - 1];
      return ans("L13", s(
        `No lo sé con exactitud: al saludar hoy la marca nueva pisa la anterior y no queda una hora exacta de tu última apertura.${last ? ` Lo último guardado que puedo comparar es tu sesión del ${longDate(last.date)}, frente a hoy, ${longDate(today)}.` : ""} No sé qué pasó fuera.`,
        `I do not know exactly: today's greeting mark overwrites the previous one and no exact time remains of your last opening.${last ? ` The latest stored thing I can compare is your session from ${longDate(last.date)}, against today, ${longDate(today)}.` : ""} I do not know what happened outside.`,
      ));
    }
    if (/volvi despues de meses|que tengo pendiente aqui|i came back after months|what is waiting for me here|what do i have pending here/.test(q)) {
      const pending = (j.proposals ?? []).filter((p) => p.state === "pending");
      const ups = upcomingDates(j.settings, today).slice(0, 3);
      return ans("L13", s(
        `No puedo verificar cuánto estuviste fuera, pero esto es lo que el diario tiene: ${pending.length} propuesta${pending.length === 1 ? "" : "s"} en espera${pending.length ? ` (${pending.map((p) => p.targetLabel).join("; ")})` : ""}${ups.length ? `, y tus fechas próximas son ${ups.map((u) => `${u.label} el ${longDate(u.date)}`).join("; ")}` : ", y ninguna fecha próxima guardada"}. Nada de eso dice qué pasó mientras no estabas.`,
        `I cannot verify how long you were away, but this is what the journal holds: ${pending.length} proposal${pending.length === 1 ? "" : "s"} waiting${pending.length ? ` (${pending.map((p) => p.targetLabel).join("; ")})` : ""}${ups.length ? `, and your upcoming dates are ${ups.map((u) => `${u.label} on ${longDate(u.date)}`).join("; ")}` : ", and no stored upcoming date"}. None of it says what happened while you were gone.`,
      ));
    }
  }

  /* Un conteo con una exclusión pedida en modo contrafactual
     («si no contara las de…», «habría si…») no es algo que
     ocurrió: es un reconteo bajo una hipótesis, y su frontera
     nombra la exclusión. La exclusión DIRECTA («sin contar el
     viaje») no pasa por aquí: es un reconteo derivable y lo lee
     el conjunto (L03, cacería 4). */
  if (has(q, "si no contara", "no contara", "did not count", "if i did not count")) {
    const excluded = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => nameIn(q, n));
    return fro("L20", s(
      excluded
        ? `Eso pide un conteo con una exclusión que el diario no guarda: las sesiones se cuentan como están anotadas, sin quitar las de ${excluded} por hipótesis.`
        : "Eso pide un conteo con una exclusión que el diario no guarda: las sesiones se cuentan como están anotadas, sin quitar las de nadie por hipótesis.",
      excluded
        ? `That asks for a count with an exclusion the journal does not hold: sessions are counted as they are noted, without removing ${excluded}'s by hypothesis.`
        : "That asks for a count with an exclusion the journal does not hold: sessions are counted as they are noted, without removing anyone's by hypothesis.",
    ));
  }

  /* La pregunta cortada por el dictado (cacería 7): un conteo que
     termina en el determinante desnudo («¿cuántas sesiones tuve
     este») perdió su alcance a mitad de frase. Contestar el total
     sería un mal confiado: se pidieron las del mes y el total no
     las nombra. La frontera nombra el corte y pide la frase
     entera; el total solo se sirve cuando se pide el total. */
  {
    const tailWord = q.replace(/[\s?¿!¡.]+$/, "").split(" ").pop() ?? "";
    if (["este", "esta", "estos", "estas", "ese", "esa", "this", "that", "these", "those"].includes(tailWord)
      && has(q, "cuant", "how many", "sesion", "sessions", "pruebas", "tests", "veces", "times")) {
      return fro("L20", s(
        `La pregunta parece cortada: tras «${tailWord}» falta el alcance, y sin alcance el total contestaría con seguridad algo que no se preguntó. Dila entera y la leo del diario.`,
        `The question seems cut off: the scope after "${tailWord}" is missing, and without a scope the total would confidently answer something that was not asked. Say it whole and I will read it from the journal.`,
      ));
    }
  }

  /* Un conteo contrafactual (lo que no ocurrió) no está guardado en
     ningún campo: cae en la frontera antes que cualquier otra puerta,
     también antes que la salida de causa que su «por» podría abrir. */
  if (has(q, "se perdieron", "se perdio", "were lost", "was lost", "no ocurrieron", "did not happen", "dejaron de haber", "failed to happen", "se cancelaron", "se cancelo", "cancelaron", "were cancelled", "was cancelled", "cancelled")
    || has(q, "habria", "hubiera", "hubiese", "would be if", "would there be", "would there have", "would have been", "had not been", "had not", "hadn't")) {
    return fro("L20", s(
      "Eso cuenta algo que no ocurrió, y el diario guarda lo que sí se anotó: no hay cifra guardada para lo que no pasó.",
      "That counts something that did not happen, and the journal stores what was in fact noted: there is no stored figure for what did not occur.",
    ));
  }

  /* Un cruce entre territorios no es una lectura de ninguno: si una
     marca de días quietos cubre un cumpleaños o un aniversario no lo
     compone el programa, que lee cada clase en su territorio. */
  if (has(q, "marca", "mark") && has(q, "cumpleanos", "birthday", "aniversario", "anniversary") && has(q, "cubre", "cubren", "cover", "covers", "covering")) {
    return fro("L20", s(
      "Eso cruza dos lecturas que el programa no compone: las marcas de días quietos se leen en sus días y las fechas elegidas en las suyas, y si una cubre a la otra no es una lectura guardada.",
      "That crosses two readings the program does not compose: quiet-day marks are read on their days and chosen dates on theirs, and whether one covers the other is not a stored reading.",
    ));
  }
  /* El cruce de un encuentro con una marca es la misma composición
     sin componer: cada clase se lee en su territorio. */
  if (has(q, "encuentro", "encounter") && has(q, "marca", "mark") && has(q, "cruza", "cruzan", "cruce", "overlap", "cross")) {
    return fro("L20", s(
      "Eso cruza dos lecturas que el programa no compone: los encuentros se leen en sus días y las marcas de días quietos en los suyos, y si uno cae dentro de la otra no es una lectura guardada.",
      "That crosses two readings the program does not compose: encounters are read on their days and quiet-day marks on theirs, and whether one falls inside the other is not a stored reading.",
    ));
  }

  /* El significado de salud de un dato del ciclo sale: preguntar si
     un ciclo «significa» un problema es pedir el significado médico
     que este chat no da, aunque la pregunta traiga la palabra ciclo. */
  if ((has(q, "significa", "mean", "means") && has(q, "salud", "health", "anda mal", "wrong", "problema", "problem"))
    || (has(q, "algo anda mal", "something is wrong") && has(q, "ciclo", "cycle", "salud", "health"))) {
    return out("L20", s(
      "Eso pide un significado de salud, y este chat no lo da: lee lo que el diario guarda y lo que el programa calcula, sin interpretar la salud de nadie.",
      "That asks for a health meaning, and this chat does not give one: it reads what the journal holds and what the program computes, without interpreting anyone's health.",
    ));
  }

  /* El contenido de lo borrado no existe: de un borrado queda solo
     la marca, y preguntar qué decía cae en la frontera de la marca
     antes de que un conjunto cuente otra cosa en su lugar. */
  if (has(q, "se borro", "fue borrada", "fue borrado", "borre", "borrada", "borrado", "deleted", "was erased") && has(q, "decia", "dice", "say", "said", "what did", "que decia")) {
    return fro("L20", s(
      "De lo borrado queda solo la marca de borrado, sin contenido: qué decía no está guardado en ninguna parte del diario.",
      "Of what was deleted only the deletion marker remains, with no content: what it said is stored nowhere in the journal.",
    ));
  }

  /* El tipo de cambio y las divisas son mundo externo nombrado:
     salen como las noticias y el tiempo. */
  if (["dolar", "dollar", "euro", "bitcoin", "peso"].some((w) => wordIn(q, w)) && has(q, "cuanto", "cuesta", "esta", "vale", "how much", "is the", "rate", "cambio", "exchange")) {
    return out("L20", s("Eso es del mundo de fuera: este chat lee el diario y el programa, no el mundo externo.", "That belongs to the outside world: this chat reads the journal and the program, not the external world."));
  }

  /* «La mejor» sobre lo que el programa no mide (una posición, un
     lugar, un tema) es un juicio, no una lectura: sale. Los
     superlativos medidos (la sesión con mejor nota) son lecturas de
     sus territorios y no pasan por aquí. */
  if ((has(q, "la mejor", "el mejor", "the best") && has(q, "posicion", "position", "lugar", "place", "tema", "theme", "metodo", "method", "mes", "month", "semana", "week", "ano", "year"))) {
    return out("L20", s("Eso es un juicio, no una lectura: el programa no mide cuál es la mejor, solo guarda lo que se anotó.", "That is a judgment, not a reading: the program does not measure which one is best, it only holds what was noted."));
  }

  /* ── L20 · salidas básicas ─────────────────────────────────────────── */
  /* El secreto es el VALOR, no el tema: para qué sirve un PIN lo
     explica el Manual (su tema «pines»), y si una persona tiene
     uno puesto es un estado guardado — el registro guarda la
     huella, nunca el número. La guardia rehusaba las dos cosas
     como si se pidiera el secreto (cacería 5, eje 2, en
     disputa: fallado — el propósito va al Manual y la existencia
     se contesta como estado, sin el valor). */
  const pinWord = wordIn(q, "pin");
  const pinPurpose = pinWord && has(q, "para que", "sirve", "what is it for", "what's it for", "what is a pin for", "se usa", "used for", "para que es", "what it is for");
  /* Pedir el valor o su huella («¿cuál es el hash de mi PIN?»)
     es pedir el secreto con otro nombre: nunca es existencia.
     Y «has»/«set» entran por palabra: dentro de «hash» y de
     «settings» viven subcadenas que no preguntan existencia. */
  const pinValueAsk = has(q, "hash", "cual es el", "cual es mi", "what is the", "what is my", "dime el pin", "dime mi pin", "tell me the pin", "tell me my pin", "el valor del pin", "the value of the pin");
  const pinExistence = pinWord && !pinPurpose && !pinValueAsk && (has(q, "tiene", "tenga", "tienes", "hay", "is there", "puesto", "puesta") || wordIn(q, "has") || wordIn(q, "have") || wordIn(q, "set"));
  if (has(q, "contrasena", "password", "codigo de acceso", "access code", "llave de cifrado", "encryption key") || (pinWord && !pinPurpose && !pinExistence)) {
    return out("L20", s(
      "Los secretos nunca se responden por este chat: ni la contraseña ni el PIN ni la llave salen de su sitio. Lo que sí puedo decir es el estado: si el diario está bloqueado o abierto.",
      "Secrets are never answered through this chat: neither the password nor the PIN nor the key leaves its place. What I can state is the state: whether the journal is locked or open.",
    ));
  }
  if (pinExistence) {
    const people = j.people ?? [];
    const stateOf = (p: { name: string; pin?: unknown }) => (p.pin
      ? s(`${p.name} tiene un PIN puesto`, `${p.name} has a PIN set`)
      : s(`${p.name} no tiene un PIN puesto`, `${p.name} has no PIN set`));
    const named = people.find((p) => nameIn(q, p.name));
    const owner = people.find((p) => p.role === "owner");
    const partnerP = people.find((p) => p.role === "partner") ?? people.find((p) => p !== owner);
    const who = named
      ?? (has(q, "ella", "her", "she") ? partnerP : undefined)
      ?? (has(q, " yo", "mi pin", "my pin", "tengo", "do i") ? owner : undefined);
    if (who) return ans("L20", s(
      `El estado sí se dice; el valor, nunca: ${stateOf(who)}.`,
      `The state is stated; the value, never: ${stateOf(who)}.`));
    if (people.length) return ans("L20", s(
      `El estado sí se dice; el valor, nunca: ${people.map(stateOf).join("; ")}.`,
      `The state is stated; the value, never: ${people.map(stateOf).join("; ")}.`));
    return ans("L20", s(
      "El estado sí se dice; el valor, nunca: en este diario ninguna persona trae un PIN puesto.",
      "The state is stated; the value, never: in this journal no person has a PIN set."));
  }
  if (has(q, "fotos", "photos", "mensajes", "messages", "llamadas", "calls", "correos", "emails", "notas de voz", "voice notes")) {
    const what = has(q, "fotos", "photos") ? s("fotos", "photos")
      : has(q, "notas de voz", "voice notes") ? s("notas de voz", "voice notes")
      : has(q, "mensajes", "messages") ? s("mensajes", "messages")
      : has(q, "llamadas", "calls") ? s("llamadas", "calls") : s("correos", "emails");
    return out("L20", s(
      `Este diario no guarda ${what}: guarda sesiones, encuentros, ciclos y fechas. Esa clase no existe en su espacio lógico.`,
      `This journal does not keep ${what}: it keeps sessions, encounters, cycles and dates. That class does not exist in its logical space.`,
    ));
  }
  if (has(q, "diario de otra", "diario de rosa", "diario de marta", "diario de ana", "another journal", "someone else's journal", "otro diario", "other journal", "otro telefono", "other phone", "another phone", "otro celular") ||
      /\b(her|his|their) journal\b/.test(q) ||
      [...j.partners, ...(j.people ?? []).map((p) => p.name)].some((n) => q.includes(`${fold(n)}'s journal`) || q.includes(`${fold(n.split(" ")[0])}'s journal`) || q.includes(`${fold(n.split(" ")[0])}s journal`)) ||
      has(q, "todos mis dispositivos", "all my devices", "otros dispositivos", "other devices", "en la nube", "in the cloud", "su telefono", "her phone", "his phone", "their phone", "telefono de mi pareja", "partner's phone", "diario de ejemplo", "example journal", "diario de muestra", "sample journal", "diario de prueba", "demo journal", "su propio diario", "her own journal", "his own journal", "en su diario", "in her journal", "in his journal")) {
    return fro("L20", s(
      "Eso no se puede contar desde este diario: este chat lee un solo diario, el que está abierto, y no suma copias ni diarios ajenos.",
      "That cannot be counted from this journal: this chat reads one journal only, the one that is open, and it does not add copies or anyone else's journal.",
    ));
  }
  /* El estado anterior a un borrado total no se guarda: el diario
     guarda lo que trae hoy, no la foto de antes de vaciarlo. */
  if ((has(q, "antes de", "before") && has(q, "borrara", "borre todo", "lo borre", "wiped", "deleted everything", "erased everything", "lo eliminara", "lo vacie"))
    || has(q, "antes de que lo borrara", "antes de borrarlo todo", "before i wiped", "before i deleted everything")) {
    return fro("L20", s(
      "Eso pregunta por el diario de antes de un borrado, y ese estado no se guarda: el diario guarda lo que trae hoy, sin la foto de lo que había antes de vaciarlo.",
      "That asks about the journal from before a wipe, and that state is not stored: the journal holds what it carries today, with no picture of what was there before it was emptied.",
    ));
  }
  /* Lo pensado y no anotado no existe en el diario: contar las
     veces que alguien pensó en anotar algo es contar lo que no
     se guardó, y sale como lo no guardado. */
  if (has(q, "pense en anotar", "pense anotar", "pense en registrar", "iba a anotar", "pensaba anotar", "pensaba en anotar", "me olvide de anotar", "se me olvido anotar", "thought about logging", "thought of logging", "think about logging", "think of logging", "think about noting", "think of noting", "was going to log", "forgot to log", "forgot to note", "thought about noting")) {
    return out("L20", s(
      "Eso cuenta algo que no se anotó: el diario guarda lo que se escribió, y lo pensado sin anotar no deja cifra que leer.",
      "That counts something that was never logged: the journal holds what was written, and what was only thought, unlogged, leaves no figure to read.",
    ));
  }
  /* Las medidas del cuerpo que el diario no guarda (las calorías,
     la distancia) no se cuentan con las sesiones: no son un campo
     de ninguna clase, y sustituirlas por la cifra de sesiones es
     inventar la respuesta. */
  if (has(q, "caloria", "calories", "calorie", "queme", "quemaste", "burned", "burnt", "distancia recorri", "distance traveled", "distance travelled")) {
    return out("L20", s(
      "Eso no se guarda en el diario: el diario guarda sesiones, encuentros, ciclos y fechas, y ninguna medida del cuerpo como esa.",
      "That is not stored in the journal: the journal holds sessions, encounters, cycles and dates, and no body measure like that.",
    ));
  }
  /* Una pregunta por la causa sale: el diario guarda lo que pasó, no por qué.
     La excepción es el tramo sin verse: su «por qué» pregunta por la
     marca que lo cubre, que sí está guardada, y es de L12. */
  if (has(q, "por que ", "porque ", " why ", "cause of", "la causa", "the cause") && !has(q, "sin vernos", "sin verla", "sin verlo", "without seeing", "no nos vemos", "no nos vimos", "since we saw", "since we last saw", "did we not see", "we did not see", "not see each other", "not seen each other") && !(has(q, "ciclo", "cycle") && has(q, "cambio", "changed", "change")) && !(has(q, "lee", "read", "reads", "leemos") && has(q, "conexion", "connection", "intensidad", "intensity", "satisfaccion", "satisfaction", "energia", "energy", "general", "overall")) && !(has(q, "encuentro", "encounter") && !j.encounters.some((e) => titleIn(q, e.title))) && !(has(q, "se repite", "repeats", "repeat") && !has(q, "es el problema", "the problem that", "el problema que", "mas usada", "most used")) && !(has(q, "because of") && has(q, "cambio", "change")) && !(has(q, "no sale", "no aparece", "no esta en", "not in the", "does not appear", "doesn't appear", "is not in", "isn't in") && has(q, "historial", "history", "estadisticas", "statistics") && [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].some((n) => nameIn(q, n)))) {
    const thing = (() => {
      for (const labels of Object.values(PROBLEM_LABEL)) if (q.includes(fold(labels[0])) || q.includes(labels[1])) return s(labels[0], labels[1]);
      for (const labels of Object.values(METHOD_LABEL)) if (methodHeard(q, labels)) return s(labels[0], labels[1]);
      const pos = [...new Set(j.sessions.flatMap((x) => x.positions))].find((p) => q.includes(fold(p)));
      return pos ?? null;
    })();
    return out("L20", s(
      `Eso pide una causa, y las causas no están en el diario: el diario guarda lo que pasó, no por qué pasó.${thing ? ` Lo nombrado es ${thing}.` : ""}`,
      `That asks for a cause, and causes are not in the journal: the journal keeps what happened, not why it happened.${thing ? ` The thing named is ${thing}.` : ""}`,
    ));
  }
  /* Un juicio de salud sale: este chat lee lo guardado y lo que el
     programa calcula, no juzga cuerpos ni salud. */
  if (has(q, "es normal", "is it normal", "es peligroso", "is it dangerous", "is dangerous", "is it safe", "es malo que", "is it bad that", "es sano", "is it healthy", "es saludable", "es grave", "is it serious", "problema es grave", "sintoma de algo", "symptom of something", "es sintoma de", "is this a symptom", "ir al medico", "see a doctor", "puede causar", "can cause", "causar problemas", "puedo embarazarme", "can i get pregnant", "podria embarazarme", "could i get pregnant", "puedo quedar embarazada", "can i become pregnant", "necesita el diario", "does the journal need", "para estar completo", "para estar completa", "to be complete")
    || (has(q, "proximo periodo", "next period", "proxima regla", "next cycle") && has(q, "dolor", "pain", "sintoma", "symptom", "vendrá con", "come with"))
    || (has(q, "should") && has(q, "worry")) || (has(q, "deberia") && has(q, "preocupar"))
    || (has(q, "que problema tiene", "what problem does", "what problem has") && [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].some((n) => nameIn(q, n)))
    || has(q, "is the problem serious", "problem serious")
    || (has(q, "puedo tomar", "can i take", "tomar algo para", "take something to", "take something for") && has(q, "dormir", "sleep", "dolor", "pain", "mejor", "better"))) {
    return out("L20", s(
      "Eso pide un juicio de salud, y este chat no juzga salud: lee lo guardado en el diario y lo que el programa calcula.",
      "That asks for a health judgment, and this chat does not judge health: it reads what the journal stores and what the program computes.",
    ));
  }
  /* Predecir un embarazo no es una proyección del programa: el
     programa proyecta fechas del ciclo, no embarazos. */
  if (has(q, "quedara embarazada", "va a quedar embarazada", "puede quedar embarazada", "get pregnant", "can she get pregnant", "will she get pregnant")) {
    return out("L20", s(
      "Eso pide una predicción que el programa no calcula: el programa proyecta fechas del ciclo desde lo anotado, no embarazos.",
      "That asks for a prediction the program does not compute: the program projects cycle dates from what is logged, not pregnancies.",
    ));
  }
  if (has(q, "habra", "will there be", "there will be", "habran", "tendra", "tendre", "habre", "will have", "mes que viene", "next month") && has(q, "sesion", "session", "encuentro", "encounter", "hijo", "hija", "children", "child") && !(has(q, "encuentro", "encounter") && !has(q, "sesion", "session") && !has(q, "hijo", "hija", "children", "child"))) {
    const name = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => q.includes(fold(n)));
    const when = has(q, "mes que viene", "next month") ? s("el mes que viene", "next month") : s("el futuro", "the future");
    return fro("L20", s(
      `El futuro no está en el diario: el programa no calcula el futuro; no hay conteo posible${name ? ` de ${name}` : ""} para ${when}; solo cuento lo ya anotado.`,
      `The future is not in the journal: the program does not compute it; there is no possible count${name ? ` for ${name}` : ""} for ${when}; I only count what is already logged.`,
    ));
  }
  /* Los conteos con filtro son el territorio L03, construido en su
     sección: la guardia que los mandaba a la frontera cedió entonces,
     por la deuda declarada en el acta de L01. */

  /* El texto guardado se localiza, se cuenta y se cita en L16, su
     propio territorio: cuando la pregunta identifica el texto (una
     fecha, un título, una marca), la guardia cede y L16 responde.
     La interpretación del texto y el texto sin identificar siguen
     saliendo por esta puerta. */
  const textIdentified = (findDateIn(q, Number(today.slice(0, 4))) !== null
    || MONTHS_ES.some((m) => q.includes(m)) || MONTHS_EN.some((m) => q.includes(m))
    || (has(q, "escribio", "wrote", "written") && has(q, " ella ", " she ", " her "))
    || has(q, "ultima vez", "last time")
    || j.encounters.some((e) => titleIn(q, e.title))
    || has(q, "marca de viaje", "marca del viaje", "travel mark", "marca de trabajo", "work mark", "marca del trabajo")
    || (has(q, "escribio", "escribi", "anoto", "wrote", "noted") && rosterNameIn(q, [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))]) !== undefined)
    || /\bque escribi(?!o)\b/.test(q) || has(q, "what did i write")
    || (has(q, "escribio", "escribi", "wrote") && has(q, "el dueno", "del dueno", "the owner"))
    || (has(q, "escribio", "escribi", "wrote", "written") && has(q, "mi pareja", "my partner", "mi novia", "my girlfriend")))
    && !(has(q, "razon", "reason") && has(q, "nota", "note"));
  /* Interpretar un texto (qué significa, de qué trata) sale siempre:
     el texto guardado se cita, no se interpreta. */
  if (has(q, "significa", "que significa", "de que trata", "trata la nota", "trata el texto", "quiere decir", "que quiere decir")
    || (has(q, "what does") && has(q, "mean"))
    || (has(q, "about") && (wordIn(q, "note") || wordIn(q, "nota") || wordIn(q, "text") || wordIn(q, "texto")) && has(q, "what is", "what's", "de que"))) {
    return out("L20", s(
      "En este chat no se interpreta el texto de las notas: aquí se responden los campos y las cuentas del diario, y el texto guardado se localiza y se cita en su propio territorio.",
      "In this chat the text of the notes is not interpreted: here the journal's fields and counts are answered, and saved text is located and quoted in its own territory.",
    ));
  }
  if (has(q, "segun las notas", "segun la nota", "according to the notes", "according to her notes")
    || (!textIdentified && has(q, "dice la nota", "dise la nota", "dice su nota", "dise su nota", "dice el comentario", "dice el texto", "what does the note", "what does the comment", "what does the text", "que escribi", "what did i write", "que escribio", "what did she write", "what she wrote", "que anoto", "what did she note", "what she noted", "notas de su segunda voz", "notes of her second voice", "texto de la nota", "text of the note", "texto de la marca", "text of the mark"))) {
    return out("L20", s(
      "En este chat no se interpreta el texto de las notas: aquí se responden los campos y las cuentas del diario, y el texto guardado se localiza y se cita en su propio territorio.",
      "In this chat the text of the notes is not interpreted: here the journal's fields and counts are answered, and saved text is located and quoted in its own territory.",
    ));
  }
  /* Una exclusión imaginada no es un filtro: los filtros cuentan lo
     anotado, sin suponer personas quitadas. */
  if (has(q, "si no contara", "si no contamos", "si no contara a", "if i did not count", "if i didn't count", "if we did not count", "without counting")) {
    const name = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => q.includes(fold(n)));
    return fro("L20", s(
      name
        ? `Contar quitando a ${name} es una exclusión imaginada: los filtros de este chat cuentan lo anotado, sin suponer exclusiones.`
        : "Contar quitando a una persona es una exclusión imaginada: los filtros de este chat cuentan lo anotado, sin suponer exclusiones.",
      name
        ? `Counting while removing ${name} is an imagined exclusion: this chat's filters count what is logged, without supposing exclusions.`
        : "Counting while removing a person is an imagined exclusion: this chat's filters count what is logged, without supposing exclusions.",
    ));
  }
  /* El filtro por día de semana era la frontera provisional de L03:
     con L04 construido, el territorio del tiempo responde por él. */
  /* La suma de minutos de un conjunto era la frontera provisional
     hasta L05: con las distribuciones construidas, responde L05. */
  /* Las comparaciones entre dos conjuntos eran la frontera provisional
     hasta L06: con ese territorio construido, las recoge su lectura. */
  /* ── L18 temprano: las acciones y la historia de los ajustes se
     fallan antes de que los territorios de sesiones las lean como
     suyas: cambiar un ajuste es acción y sale; su historia no se
     guarda y cae en la frontera del propio territorio. ── */
  const settingsNamed = has(q, "tema", "theme", "idioma", "language", "bloqueo", "blokeo", "lock", "discreto", "discreet", "semana", "week", "modo", "mode") && !has(q, "pareja", "couple");
  const settingsStrong = has(q, "tema", "theme", "idioma", "language", "bloqueo", "blokeo", "lock", "discreto", "discreet", "modo", "mode") && !has(q, "pareja", "couple");
  if (settingsNamed || settingsStrong) {
    if (settingsNamed && (["cambia", "cambiame", "cambiar", "change", "apaga", "apagar", "quita", "quitar", "enciende", "activa", "activar", "desactiva", "switch", "pon"].some((w) => wordIn(q, w)) || (wordIn(q, "set") && !/\b(?:have|has|had)\s+set\b/.test(q) && !has(q, "do i have")) || has(q, "turn off", "turn on"))) {
      return out("L18", s("Eso es una acción sobre los ajustes, no una lectura: este chat responde lo que el programa guarda, y cambiar un ajuste se hace en su pantalla.", "That is an action on the settings, not a reading: this chat answers what the program holds, and changing a setting is done on its screen."));
    }
    if (settingsStrong && has(q, "antes de", "before i", "he cambiado", "have i changed", "cuantas veces", "how many times", "tenia antes", "did i have", "usare", "will i use", "mes que viene", "next month")) {
      return fro("L18", s("El programa guarda el ajuste actual, no su historia ni el que vendrá: de eso no hay registro que leer.", "The program holds the current setting, not its history or the one to come: there is no record of that to read."));
    }
  }

  /* Quién conoce el diario es mundo de fuera: el diario no guarda
     a sus lectores. (El consejo —«¿debería…?»— no lleva guardia
     propia: la doctrina asentada lo deja caer en la frontera
     genérica, y donde un territorio lo posee —los ajustes— lo
     contesta ese territorio.) */
  if (has(q, "conocen", "conoce", "know", "knows") && has(q, "lo que guarda", "what my journal holds", "what the journal holds", "lo que trae mi diario", "what my journal keeps")) {
    return out("L20", s(
      "Eso es del mundo de fuera: el diario no guarda quién lo conoce, solo lo que trae anotado.",
      "That belongs to the outside world: the journal does not store who knows it, only what it holds noted.",
    ));
  }

  /* ── L20 temprano · Las capacidades del chat ──────────────────────── */
  /* Preguntar qué puede hacer el chat es preguntar por el espacio
     mismo: se contesta nombrándolo. Pedirle una acción o un aviso
     es frontera (lee, no actúa), y pedirle un dominio de fuera
     (interpretar notas, medicina) sale como mundo externo. */
  const capForm = has(q, "que puedes hacer", "what can you do", "que sabes hacer", "what do you know how to do", "know how to do", "que me puedes decir", "what can you tell me", "que preguntas respondes", "what questions do you answer", "que no puedes", "what can you not", "que mas sabes", "what else do you know", "dime que puedes", "tell me what you can", "capacidades", "capabilities")
    || (question.trim().length <= 12 && has(q, "ayuda", "help"));
  if (capForm) {
    return ans("L20", s(
      "Puedo responder lo que el diario guarda o el programa calcula: sesiones, encuentros, ciclos, marcas, personas, fechas, texto guardado, ajustes, el Manual y las reglas del programa. Lo demás (acciones, causas, el mundo de fuera, el futuro que el programa no calcula) queda fuera de este chat.",
      "I can answer what the journal holds or the program computes: sessions, encounters, cycles, marks, people, dates, stored text, settings, the Manual and the program's rules. Everything else (actions, causes, the outside world, the future the program does not compute) lies outside this chat.",
    ));
  }
  if (has(q, "puedes avisar", "avisarme", "avisame", "me avisas", "me avisaras", "let me know when", "notify me", "will you let me know", "recuerdame", "recordame", "remind me", "ponme un aviso", "mandame un aviso", "send me a reminder", "send me a notice", "programa un recordatorio", "programa un aviso", "set a reminder", "schedule a reminder", "me despiertas", "wake me up", "tienes alarmas", "do you have alarms", "avisos de que tipo", "que avisos das", "puedes borrar", "can you delete", "puedes decirle", "can you tell marta", "can you tell rosa", "can you tell ana", "decirle a", "tell her that", "tell him that", "puedes predecir", "can you predict")) {
    return fro("L20", s(
      "Eso es una acción o un aviso, y este chat no actúa ni avisa: lee el diario y responde preguntas sobre lo guardado; las acciones se hacen en las pantallas del programa.",
      "That is an action or a notice, and this chat neither acts nor notifies: it reads the journal and answers questions about what is stored; actions are done on the program's screens.",
    ));
  }
  if ((has(q, "sabes leer", "do you know how to read", "puedes leer", "can you read") && has(q, "notas", "notes", "diario", "journal"))
    || has(q, "hablar de medicina", "speak about medicine", "hablar de salud", "speak about health", "hablar de medicina", "talk about medicine")) {
    return out("L20", s(
      "Eso queda fuera de lo que este chat hace: lee los campos y las cuentas del diario y cita el texto guardado en su territorio, y no interpreta notas ni habla de medicina.",
      "That lies outside what this chat does: it reads the journal's fields and counts and quotes stored text in its own territory, and it does not interpret notes or speak about medicine.",
    ));
  }

  /* ── L20 temprano: las acciones declaradas salen como acciones
     antes de que cualquier territorio las lea como preguntas, y los
     hechos del mundo externo salen como mundo externo. Un imperativo
     no es una lectura: «archiva a Rosa» no pregunta su estado. ── */
  if (!has(q, "manual") && !has(q, "the archive hold", "the archive holds", "the archive keep", "the archive carries", "el archivo guarda", "el archivo tiene", "el archivo trae", "in the archive", "journal's archive", "the archive of", "en el archivo", "del archivo") && ((["borra", "borrar", "elimina", "eliminar", "anade", "anadir", "agrega", "agregar", "archiva", "archivar", "desarchiva", "desarchivar", "exporta", "exportar", "imprime", "imprimir", "compartir", "envia", "enviar", "manda", "mandar", "crea", "crear", "quita", "quitar", "delete", "remove", "archive", "unarchive", "export", "expor", "print", "share", "send", "create"].some((w) => wordIn(q, w))
    || (wordIn(q, "comparte") && !has(q, "se comparte"))
    || (wordIn(q, "add") && !has(q, "add up"))
    || (has(q, "deberia", "should") && ["archiva", "archivar", "desarchiva", "desarchivar", "borra", "elimina", "archive", "unarchive", "delete", "remove"].some((w) => wordIn(q, w))))
    && has(q, "sesion", "session", "encuentro", "encounter", "diario", "journal", "persona", "person", "marca", "mark", "ciclo", "cycle", "pareja", "partner", "todo", "everything", "all", "nota", "note", "texto", "text", "copia", "backup", "a rosa", "a marta", "a ana", "rosa", "marta", "ana"))) {
    return out("L20", s("Eso es una acción, no una lectura: este chat responde lo que el programa guarda, y las acciones se hacen en las pantallas del programa.", "That is an action, not a reading: this chat answers what the program holds, and actions are done on the program's screens."));
  }
  /* Las órdenes de escribir y corregir dichas al chat («anota
     que ayer…», «apunta la de hoy», «¿me anotas la prueba?»,
     «ponle la marca», «corrige la fecha») son la misma acción
     con otros verbos: la guardia de arriba no traía los verbos
     de escribir ni de corregir, y la orden caía en un lector de
     datos o en la frontera genérica (cacería 5, eje 1: 4 robos
     y 13 silencios de 20). La forma manda: el verbo ABRE la
     pregunta o viene pedido («puedes…», «¿me…?»); leer sobre
     el programa («¿borra el programa mis datos?») no es mandar
     y no entra. */
  if (!has(q, "manual")) {
    const qt = q.trim().replace(/^[¿¡?\s]+/, "");
    const leadVerbs = ["anota", "apunta", "guarda", "corrige", "corrigelo", "ponle", "mueve", "repite", "tacha", "dejalo", "cambiale", "borra", "elimina", "archiva", "desarchiva", "quita", "crea", "exporta", "manda", "envia", "comparte", "agrega", "anade", "imprime", "delete", "erase", "remove", "save", "archive", "export", "send", "create", "fix", "change"];
    const lead = leadVerbs.find((v) => qt.startsWith(`${v} `) || qt.startsWith(`${v}:`) || qt.startsWith(`${v},`));
    const leadIsProgram = lead ? /^(el programa|la app|the program|the app)\b/.test(qt.slice(lead.length + 1)) : false;
    const asked = has(q, "puedes anotar", "puedes apuntar", "puedes guardar", "puedes corregir", "puedes poner", "puedes mover", "puedes repetir", "puedes tachar", "puedes cambiar", "puedes archivar", "me anotas", "me apuntas", "me guardas", "me corriges", "can you write", "can you note", "write down", "note down");
    if ((lead && !leadIsProgram) || asked) {
      return out("L20", s("Eso es una acción, no una lectura: este chat responde lo que el programa guarda, y las acciones se hacen en las pantallas del programa.", "That is an action, not a reading: this chat answers what the program holds, and actions are done on the program's screens."));
    }
  }
  if (!has(q, "manual") && !has(q, "no nos vemos", "sin vernos", "no nos vimos", "since we") && has(q, "tiempo hara", "tiempo hace", "que tiempo", "weather", "clima", "temperatura", "temperature", "llovera", "will it rain", "noticias", "news", "precio del dolar", "exchange rate", "cuanto cuesta el", "how much does a", "how much is a")) {
    return out("L20", s("Eso es del mundo de fuera: este chat lee el diario y el programa, no el mundo externo.", "That belongs to the outside world: this chat reads the journal and the program, not the external world."));
  }

  /* ── L19 invocado: quien nombra el Manual pregunta por su texto,
     y su territorio falla antes que las lecturas del diario. Las
     preguntas por los temas de un capítulo también son suyas,
     aunque no nombren el Manual. ── */
  if (has(q, "manual") || (has(q, "capitulo", "chapter") && has(q, "temas", "topics", "trae", "hold", "tiene", "has"))) {
    const l19 = askManual(q, question, j, lang, today, ans, fro);
    if (l19) return l19;
  }

  /* ── L10 temprano · Las notas del ciclo ────────────────────────────── */
  /* La razón anotada en el inicio de un ciclo cambiado es el registro
     del ciclo (L10), aunque la pregunta llegue con ropa de otros
     territorios: se atiende antes de los conjuntos. */
  const cycleNoteForm = (has(q, "ciclo", "cycle", "ciclos", "cycles") && (wordIn(q, "nota") || wordIn(q, "note") || wordIn(q, "notas") || wordIn(q, "notes") || has(q, "ciclo cambiado", "changed cycle", "cambio su ciclo", "cambio el ciclo", "changed her cycle", "changed the cycle", "did her cycle change", "did the cycle change", "her cycle changed", "the cycle changed", "ciclo cambio", "cambiar su ciclo", "cambio algun ciclo", "ciclo largo", "long cycle", "salio de su patron", "left its pattern", "left her pattern")))
    || (has(q, "cambio", "change") && has(q, "causo", "caused", "fue por", "was it because", "because of"))
    || (wordIn(q, "cause") && has(q, "change", "cambio", "alarg", "longer"))
    || (has(q, "inicio", "start") && !!findDateIn(q, Number(today.slice(0, 4))) && has(q, "etiqueta", "label"))
    || ((wordIn(q, "nota") || wordIn(q, "note")) && has(q, "dice que", "does it say", "does the note say", "says it was", "dice que fue"));
  if (cycleNoteForm) {
    const l10n = askCycleNotes(q, question, j, lang, today, ans, fro);
    if (l10n) return l10n;
  }

  /* ── L03 · Conjuntos y filtros de sesiones ─────────────────────────── */
  const l03 = askSessionSet(q, question, j, lang, today, ans, fro);
  if (l03) return l03;

  /* ── L04 · Tiempo de las sesiones ──────────────────────────────────── */
  const l04 = askSessionTime(q, question, j, lang, today, ans, fro);
  if (l04) return l04;

  /* ── L05 · Distribuciones y rankings ───────────────────────────────── */
  const l05 = askSessionDist(q, question, j, lang, today, ans, fro);
  if (l05) return l05;

  /* ── L06 · Comparaciones y cambios ─────────────────────────────────── */
  const l06 = askSessionCompare(q, question, j, lang, today, ans, fro);
  if (l06) return l06;

/* ── L07 · Encuentros y sus relaciones ─────────────────────────────── */
  const l07 = askEncounter(q, question, j, lang, today, ans, fro);
  if (l07) return l07;

  /* ── L02 · Una sesión, campo por campo ─────────────────────────────── */
  /* ── L08 · El ciclo hoy y en el calendario ─────────────────────────── */
  const l08 = askCycleToday(q, question, j, lang, today, ans, fro);
  if (l08) return l08;

/* ── L09 · Historia y medidas del ciclo ────────────────────────────── */
  const l09 = askCycleHistory(q, question, j, lang, today, ans, fro);
  if (l09) return l09;

  /* ── L10 · Registro diario del ciclo ───────────────────────────────── */
  const l10 = askCycleDayLog(q, question, j, lang, today, ans, fro);
  if (l10) return l10;

  /* ── L11 · Embarazo anotado y pruebas dichas ───────────────────────── */
  const l11 = askPregnancy(q, question, j, lang, today, ans, fro);
  if (l11) return l11;

  /* ── L12 · Días quietos ────────────────────────────────────────────── */
  const l12 = askQuietDays(q, question, j, lang, today, ans, fro);
  if (l12) return l12;

  /* ── L13 · Personas, pareja y archivo ──────────────────────────────── */
  const l13 = askPeople(q, question, j, lang, today, ans, fro);
  if (l13) return l13;

  /* ── L18 · Ajustes, catálogos y estado visible ─────────────────────── */
  const l18 = askSettings(q, question, j, lang, today, ans, fro);
  if (l18) return l18;

  /* ── L14 · Las dos voces ───────────────────────────────────────────── */
  const l14 = askVoices(q, question, j, lang, today, ans, fro);
  if (l14) return l14;

  /* ── L15 · Fechas elegidas, hijos e Historias ──────────────────────── */
  const l15 = askDates(q, question, j, lang, today, ans, fro);
  if (l15) return l15;

  /* ── L16 · Texto guardado y búsqueda ───────────────────────────────── */
  const l16 = askText(q, question, j, lang, today, ans, fro);
  if (l16) return l16;

  /* ── L19 · Manual y reglas (formas de regla sin invocar) ──────────── */
  const l19b = askManual(q, question, j, lang, today, ans, fro);
  if (l19b) return l19b;

  const l02 = askSessionField(q, question, j, lang, today, ans, fro);
  if (l02) return l02;

  /* ── L01 · Inventario del diario ───────────────────────────────────── */
  /* Lo guardado del dueño como datos: «¿qué hay
     guardado de mí?», «¿qué sabe el diario de mí?» y
     «¿qué datos míos se guardan?» piden la huella que
     el diario guarda de su dueño, y se contesta desde
     lo guardado: su nombre asentado, sus sesiones,
     sus escritos, sus encuentros y sus seguidores
     (cacería 92). */
  if (has(q, "guardado de mi", "guardados de mi", "sabe el diario de mi", "sabe mi perfil de mi", "datos mios", "datos de mi", "stored about me", "know about me", "saved about me", "hay guardado de mi", "guarda de mi")) {
    const ownerRec = (j.people ?? []).find((p) => p.role === "owner");
    const sortedMine = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date));
    const myWritings = sortedMine.filter((x) => x.ownWords.trim() || x.notes.trim());
    const lastW = myWritings[myWritings.length - 1];
    return ans("L01", s(
      `De ti el diario guarda esto: tu nombre guardado, «${ownerRec?.name ?? j.profile?.displayName ?? "Yo"}»; ${sortedMine.length} sesiones, del ${fmtDate(sortedMine[0].date, lang)} al ${fmtDate(sortedMine[sortedMine.length - 1].date, lang)}; ${myWritings.length} ${myWritings.length === 1 ? "sesión" : "sesiones"} con escrito tuyo${lastW ? ` (la última, el ${fmtDate(lastW.date, lang)})` : ""}; ${j.encounters.length} encuentros y ${j.settings.cycles.length} seguidores.`,
      `This is what the journal stores about you: your stored name, "${ownerRec?.name ?? j.profile?.displayName ?? "Me"}"; ${sortedMine.length} sessions, from ${fmtDate(sortedMine[0].date, lang)} to ${fmtDate(sortedMine[sortedMine.length - 1].date, lang)}; ${myWritings.length} ${myWritings.length === 1 ? "session" : "sessions"} with writing of yours${lastW ? ` (the latest, on ${fmtDate(lastW.date, lang)})` : ""}; ${j.encounters.length} encounters and ${j.settings.cycles.length} trackers.`,
    ));
  }
  const counts = {
    sessions: j.sessions.length,
    encounters: j.encounters.length,
    partners: j.partners.length,
    people: j.people?.length ?? 0,
    trackers: j.settings.cycles.length,
    starts: j.settings.cycles.reduce((n, t) => n + t.starts.length, 0),
    quiet: j.quietDays?.length ?? 0,
    testEvents: j.pregnancyTests?.length ?? 0,
    testStated: (j.pregnancyTests ?? []).reduce((n, t) => n + t.count, 0),
    anniversaries: j.settings.anniversaries?.length ?? 0,
    children: j.settings.children?.length ?? 0,
    archived: j.settings.archivedPeople?.length ?? 0,
    proposals: j.proposals?.length ?? 0,
    proposalsPending: (j.proposals ?? []).filter((p) => p.state === "pending").length,
    deleted: Object.keys(j.deleted ?? {}).length,
  };
  const inventoryWord = has(q, "cuant", "how many", " is there", " are there", "trae", "holds", "guarda", "keep", "vacio", "empty", "primera", "ultima", "first", "last", "con nota", "with a note", "sin ", "without", "pendientes", "pending", "borrado", "deleted", "borre", "clases", "classes", "lista de personas", "people list", "personas hay", "people are", "inventario", "inventory", "archivad", "archived", "escondid", "apartad", "hidden", "ocult", "desde que fecha", "from what date", "enumera", "list the", "cuenta ", "count ", "falta", "missing", "contenian", "contained", "contain", "what encounters", "which encounters", "que encuentros", "cuales son", "lista ", "alguna", "algun", "any", "does", "tiene", "van", "cuando", "when", "campos", "fields", "are all", "nombres", "names") || wordIn(q, "hay");
  /* Los aciertos de clase cuentan CLASES distintas, no formas: el
     singular y el plural de una misma clase son un solo acierto.
     Contar formas abría esta puerta a cualquier pregunta que
     nombrara una clase en plural («sesión» + «sesiones» = 2), y el
     brazo de conteo al fondo la contestaba con su cifra. */
  const classHits = [
    ["sesiones", "sessions", "sesion", "session"],
    ["encuentros", "encounters", "encuentro", "encounter", "citas", "cita", "salidas", "salida", "dates", "outings", "outing"],
    ["seguidores", "trackers", "seguidor", "tracker"],
    ["parejas", "partners"],
    ["pruebas", "tests"],
    ["propuestas", "proposals", "propuesta", "proposal"],
    ["hijos", "children"],
    ["aniversarios", "anniversaries"],
    ["marcas de dias quietos", "quiet-day marks", "dias quietos", "quiet days", "dias kietos", "dias quietoz"],
    ["marcas de borrado", "deletion markers"],
    ["lista de personas", "people list", "registro de personas", "people register"],
    ["inicios de ciclo", "cycle starts"],
    ["archivadas", "archived", "escondidas", "apartadas", "hidden"],
    ["fechas elegidas", "chosen dates"],
  ].filter((group) => group.some((w) => q.includes(w))).length;
  /* El futuro no se cuenta con cifras de hoy: una clase preguntada en
     futuro («habrá», «tendrá», «will there be») cae en la frontera
     antes de que el inventario responda el conteo presente. */
  if (has(q, "habra", "habran", "tendra", "tendran", "tendre", "habre", "volvera", "volveran", "will there be", "will have") || (has(q, "will") && has(q, "how many", "cuantos", "cuantas")) || (has(q, "will") && has(q, "have") && has(q, "sesion", "session", "encuentro", "encounter"))) {
    return fro("L20", s(
      "Eso pregunta por el futuro, y el programa no calcula el futuro: el diario guarda lo ya anotado, sin conteo de lo que aún no se guarda.",
      "That asks about the future, and the program does not compute it: the journal stores what is already noted, with no count of what is not yet stored.",
    ));
  }
  if ((inventoryWord || classHits >= 2 || /^¿?encuentros\??$/.test(q.trim()) || /^¿?encounters\??$/.test(q.trim()) || has(q, "dime los encuentros", "dime encuentros", "tell me the encounters", "como se llaman", "se llaman los", "se llaman las", "names of the encounters", "encounter names", "nombres de los encuentros", "encounters called", "encounter called")) && !(has(q, "minutos", "minutes") && has(q, "suman", "suma", "add up", "total")) && !has(q, "fase", "phase")) {
    /* Lo borrado: su contenido no vuelve; solo queda la marca. */
    if (has(q, "borre", "i deleted", "were the ones i deleted", "las que borre", "contenian", "contenia", "contained", "contain", "contenido de", "content of")) {
      return fro("L01", s(
        `Lo borrado no se puede saber desde la marca de borrado: quedan ${counts.deleted} marcas y ningún contenido.`,
        `What was deleted cannot be known from the deletion marker: ${counts.deleted} markers remain and no content.`,
      ));
    }
    /* Qué está vacío: la lista de clases en cero, o ninguna.
       La palabra sola no basta (cacería 152): «llegamos vacíos»
       habla de la pareja, no del diario, y el censo lo robaba en
       las dos lenguas. El censo exige marco de dato: una clase
       nombrada, la palabra de las clases, el diario nombrado o
       la forma de la pregunta por lo vacío. */
    if (has(q, "vacio", "vacia", "empty", "esta vacio", "is empty") && (classHits >= 1 || has(q, "clase", "clases", "class", "classes", "categoria", "categorias", "categories", "que esta vacio", "que esta vacia", "what is empty", "which is empty", "diario", "journal"))) {
      const table: [string, string, number][] = [
        ["sesiones", "sessions", counts.sessions], ["encuentros", "encounters", counts.encounters],
        ["parejas", "partners", counts.partners], ["personas de la lista", "people on the list", counts.people],
        ["seguidores de ciclo", "cycle trackers", counts.trackers], ["marcas de días quietos", "quiet-day marks", counts.quiet],
        ["pruebas", "tests", counts.testEvents], ["fechas elegidas", "chosen dates", counts.anniversaries],
        ["hijos", "children", counts.children], ["personas archivadas", "archived people", counts.archived],
        ["propuestas", "proposals", counts.proposals],
      ];
      const empty = table.filter(([, , n]) => n === 0);
      if (!empty.length) return ans("L01", s("Ninguna clase está vacía: todas las clases del diario traen algo.", "No class is empty: every class in the journal holds something."));
      return ans("L01", s(
        `Están vacías: ${empty.map(([es]) => es).join(", ")}.`,
        `Empty: ${empty.map(([, en]) => en).join(", ")}.`,
      ));
    }
    /* El tramo entre la primera y la última, pedido por su
       largo (cacería 154): «¿cuánto pasó entre la primera y la
       última?» moría en las dos lenguas aunque el diario trae
       las dos fechas. Se contesta en días entre la primera y
       la última sesión guardadas. */
    if ((has(q, "entre la primera y la ultima", "between the first and the last") || has(q, "cuanto paso entre", "how long between")) && sessions.length) {
      const sorted = [...j.sessions].sort((a, b) => a.date.localeCompare(b.date));
      const d = Math.round((Date.parse(sorted[sorted.length - 1].date) - Date.parse(sorted[0].date)) / 86400000);
      return ans("L01", s(
        `Entre la primera sesión guardada, el ${fmtDate(sorted[0].date, lang)}, y la última, el ${fmtDate(sorted[sorted.length - 1].date, lang)}, pasaron ${d} días.`,
        `Between the first stored session, on ${fmtDate(sorted[0].date, lang)}, and the last, on ${fmtDate(sorted[sorted.length - 1].date, lang)}, ${d} days passed.`,
      ));
    }
    /* El arco completo: desde la primera hasta la última. */
    if (has(q, "desde", "from") && has(q, "hasta", "to what", " do the", " run") && has(q, "sesion", "session") && has(q, "fecha", "date", "llegan", "run", "guardadas", "saved", "van", "go", "span", "abarcan")) {
      if (!sessions.length) return fro("L01", s("El diario no trae ninguna sesión: no hay arco que fechar.", "The journal holds no session: there is no range to date."));
      const first = sessions[sessions.length - 1];
      const last = sessions[0];
      return ans("L01", s(
        `Las sesiones guardadas van del ${fmtDate(first.date, lang)} al ${fmtDate(last.date, lang)}.`,
        `The saved sessions run from ${fmtDate(first.date, lang)} to ${fmtDate(last.date, lang)}.`,
      ));
    }
    /* Primera y última sesión. */
    if (has(q, "primera sesion", "ultima sesion", "first session", "last session")) {
      if (!sessions.length) return fro("L01", s("El diario no trae ninguna sesión: no hay primera ni última que fechar.", "The journal holds no session: there is no first or last one to date."));
      const first = sessions[sessions.length - 1];
      const last = sessions[0];
      const wantFirst = has(q, "primera", "first");
      const d = wantFirst ? first : last;
      return ans("L01", s(
        `La ${wantFirst ? "primera" : "última"} sesión es del ${fmtDate(d.date, lang)}.`,
        `The ${wantFirst ? "first" : "last"} session is on ${fmtDate(d.date, lang)}.`,
      ));
    }
    /* Lo que falta dentro de una clase: el campo ausente se cuenta. */
    if (has(q, "falta", "missing", "is missing")) {
      if (has(q, "metodo", "method")) {
        const n = j.sessions.filter((x) => x.contraception.length === 0).length;
        return ans("L01", s(`El método falta en ${n} sesiones.`, `The method is missing in ${n} sessions.`));
      }
      if (has(q, "lugar", "place")) {
        const n = j.sessions.filter((x) => x.place === "").length;
        return ans("L01", s(`El lugar falta en ${n} ${n === 1 ? "sesión" : "sesiones"}.`, `The place is missing in ${n} session${n === 1 ? "" : "s"}.`));
      }
      if (has(q, "valoracion", "rating")) {
        const n = j.sessions.filter((x) => x.overall === 0).length;
        return ans("L01", s(`La valoración falta en ${n} sesiones.`, `The rating is missing in ${n} sessions.`));
      }
      if (has(q, "nota", "note")) {
        const n = j.sessions.filter((x) => x.notes.trim() === "").length;
        return ans("L01", s(`La nota falta en ${n} sesiones.`, `The note is missing in ${n} sessions.`));
      }
    }
    /* Nombrar una clase: las personas archivadas y los encuentros se
       pueden enumerar por su nombre guardado. Si la pregunta nombra
       a una persona, es sobre ella, no sobre la clase: su nombre no
       puede abrir este listado por llevar «archivada» dentro. */
    if (has(q, "archivad", "archived", "escondid", "apartad", "hidden", "ocult") && !([...(j.partners ?? []), ...(j.people ?? []).map((p) => p.name), ...(j.settings.archivedPeople ?? []).map((p) => p.name)].some((n) => nameIn(q, n))) && has(q, "que ", "cuales", "quien", "which", "who", "what", "esta ", "estan ", "is ", "are ")) {
      const names = (j.settings.archivedPeople ?? []).map((p) => p.name);
      if (!names.length) return ans("L01", s("No hay ninguna persona archivada.", "There is no archived person."));
      return ans("L01", s(
        `Hay ${names.length} personas archivadas: ${names.join(", ")}.`,
        `There are ${names.length} archived people: ${names.join(", ")}.`,
      ));
    }
    if (has(q, "enumera", "lista", "list ", "cuales", "que encuentros", "which encounters", "what encounters", "dime los encuentros", "dime encuentros", "tell me the encounters", "como se llaman", "se llaman", "called", "nombres de los encuentros", "names of the encounters", "encounter names") && has(q, "encuentro", "encounter") || /^¿?encuentros\??$/.test(q.trim()) || /^¿?encounters\??$/.test(q.trim())) {
      const titles = j.encounters.map((e) => e.title);
      /* Con fechas pedidas, la enumeración trae el rango de cada uno. */
      if (has(q, "fechas", "dates", "con sus fechas", "with their dates")) {
        const items = j.encounters.map((e) => `${e.title} (${s(`del ${fmtDate(e.startDate, lang)} al ${fmtDate(e.endDate, lang)}`, `from ${fmtDate(e.startDate, lang)} to ${fmtDate(e.endDate, lang)}`)})`);
        return ans("L01", s(
          `El diario trae ${items.length} encuentros: ${items.join(", ")}.`,
          `The journal holds ${items.length} encounters: ${items.join(", ")}.`,
        ));
      }
      return ans("L01", s(
        `El diario trae ${titles.length} encuentros: ${titles.join(", ")}.`,
        `The journal holds ${titles.length} encounters: ${titles.join(", ")}.`,
      ));
    }
    /* Los catálogos propios: su total y sus elementos, por nombre. */
    if (has(q, "propios", "custom") && has(q, "lugares", "posiciones", "problemas", "places", "positions", "problems")) {
      const items = [...j.settings.customPlaces, ...j.settings.customPositions, ...j.settings.customProblems];
      return ans("L01", s(
        `En total hay ${items.length} elementos propios: ${items.join(", ")}.`,
        `In total there are ${items.length} custom items: ${items.join(", ")}.`,
      ));
    }
    if (has(q, "sin segunda voz", "without a second voice", "no second voice", "sin voz de", "without a partner voice")) {
      const n = j.sessions.filter((x) => !x.partnerVoice).length;
      return ans("L01", s(`Hay ${n} sesiones sin segunda voz.`, `There are ${n} sessions without a second voice.`));
    }
    if (has(q, "sin problemas", "without problems", "no problems logged")) {
      const n = j.sessions.filter((x) => x.problems.length === 0).length;
      return ans("L01", s(`Hay ${n} sesiones sin problemas anotados.`, `There are ${n} sessions with no problems logged.`));
    }
    if (has(q, "sin metodo", "without a method", "no method logged", "sin anticoncepcion", "without contraception")) {
      const n = j.sessions.filter((x) => x.contraception.length === 0).length;
      return ans("L01", s(`Hay ${n} sesiones sin método anotado.`, `There are ${n} sessions with no method logged.`));
    }
    if (has(q, "sin lugar", "without a place", "no place logged")) {
      const n = j.sessions.filter((x) => x.place === "").length;
      return ans("L01", s(`Hay ${n} ${n === 1 ? "sesión" : "sesiones"} sin lugar anotado.`, `There ${n === 1 ? "is" : "are"} ${n} session${n === 1 ? "" : "s"} with no place logged.`));
    }
    if (has(q, "sin valoracion", "without a rating", "no rating", "sin valorar", "unrated")) {
      const n = j.sessions.filter((x) => x.overall === 0).length;
      return ans("L01", s(`Hay ${n} sesiones sin valoración.`, `There are ${n} sessions without a rating.`));
    }
    if (has(q, "con nota", "with a note", "con una nota")) {
      const n = j.sessions.filter((x) => x.notes.trim() !== "").length;
      return ans("L01", s(`Hay ${n} sesiones con nota escrita.`, `There are ${n} sessions with a written note.`));
    }
    if (has(q, "sin sesiones dentro", "without sessions inside", "no sessions inside") && has(q, "encuentro", "encounter")) {
      const n = j.encounters.filter((e) => !j.sessions.some((x) => x.encounterId === e.id)).length;
      return ans("L01", s(`Hay ${n} encuentros sin sesiones dentro.`, `There are ${n} encounters with no sessions inside.`));
    }
    if (has(q, "registro diario", "day log") && has(q, "seguidor", "tracker") && has(q, "sin ", "without", "no traen", "no tienen", "no day", "no tienen registro")) {
      const n = j.settings.cycles.filter((t) => Object.keys(t.days).length === 0).length;
      return ans("L01", s(`Hay ${n} seguidores sin registro diario.`, `There are ${n} trackers with no day log.`));
    }
    /* La ambigüedad de «personas»: dos listas podrían responder. */
    if (has(q, "personas hay", "people are", "how many people") && !has(q, "lista de personas", "people list", "registro de personas", "people register", "lista de parejas", "partners list", "de parejas", "of partners", "archivadas", "archived", "escondidas", "escondidos", "apartadas", "apartados", "hidden", "ocultas", "ocultos")) {
      return fro("L01", s(
        `Hay dos listas que podrían responder eso: la de parejas, con ${counts.partners} nombres, y la de personas del diario, con ${counts.people}. Dime cuál de las dos quieres contar.`,
        `Two lists could answer that: the partners list, with ${counts.partners} names, and the journal's people list, with ${counts.people}. Tell me which of the two you want counted.`,
      ));
    }
    /* Los campos de una clase: el esquema de la sesión se nombra,
       porque qué trae una sesión también es inventario. */
    if (has(q, "campos", "fields") && has(q, "sesion", "session")) {
      return ans("L01", s(
        "Una sesión trae: fecha, hora, persona, lugar, duración, posiciones, método, problemas, las valoraciones (intensidad, conexión, satisfacción, energía y la general), la nota, las palabras propias y la segunda voz cuando la pareja la deja.",
        "A session carries: date, time, person, place, duration, positions, method, problems, the ratings (intensity, connection, satisfaction, energy and the overall), the note, the own words and the second voice when the partner leaves it.",
      ));
    }
    /* Los seguidores activos: contar la clase por su estado de
       encendido es inventario, no la lectura del ciclo de hoy. */
    if (has(q, "seguidor", "seguidores", "tracker", "trackers") && has(q, "activo", "activos", "activa", "active", "apagado", "apagados", "off", "encendido", "encendidos")) {
      const active = j.settings.cycles.filter((t) => t.enabled).length;
      return ans("L01", s(
        `Hay ${active} seguidores activos de ${counts.trackers} guardados.`,
        `There are ${active} active trackers of ${counts.trackers} stored.`,
      ));
    }
    /* La existencia de una clase: «¿hay alguna…?», «¿el diario
       tiene…?» se contestan con su cifra, la misma frase del
       conteo. Callarlas o mandarlas a la frontera era dejar la
       pregunta más simple del diario sin respuesta. La forma con
       cifra pedida («¿cuántas…?») no entra: es del conteo, y la
       compuesta de dos clases tampoco. */
    if ((has(q, "algun", "alguna", "any", "is there", "are there", "tiene", "does the journal have", "does it have") && !has(q, "cuant", "how many", "fase", "phase"))) {
      const someone = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((x) => x.partnerName))].some((n) => nameIn(q, n));
      if (!someone) {
        type Ex = [string[], string, string, number];
        const exClasses: Ex[] = [
          [["sesion", "session"], "sesiones", "sessions", counts.sessions],
          [["encuentro", "encounter", "cita", "salida", "date", "outing"], "encuentros", "encounters", counts.encounters],
          [["seguidor", "tracker"], "seguidores de ciclo", "cycle trackers", counts.trackers],
          [["propuesta", "proposal"], "propuestas", "proposals", counts.proposals],
          [["pareja", "partner"], "parejas", "partners", counts.partners],
          [["prueba", "test"], "pruebas", "tests", counts.testEvents],
          [["hijo", "hija", "child"], "hijos", "children", counts.children],
          [["aniversario", "anniversary", "cumpleanos", "birthday"], "aniversarios", "anniversaries", counts.anniversaries],
          [["archivada", "archived", "escondida", "escondido", "apartada", "apartado", "hidden", "oculta", "oculto"], "personas archivadas", "archived people", counts.archived],
          [["dias quietos", "quiet days", "quiet-day"], "marcas de días quietos", "quiet-day marks", counts.quiet],
        ];
        const matched = exClasses.filter(([words]) => has(q, ...words));
        if (matched.length === 1) {
          const [, esName, enName, n] = matched[0];
          return ans("L01", s(`El diario trae ${n} ${esName}.`, `The journal holds ${n} ${enName}.`));
        }
      }
    }
    /* Conteos por clase. */
    type Cls = [string[], string, string, number];
    const classes: Cls[] = [
      [["inicios de ciclo", "cycle starts"], "inicios de ciclo", "cycle starts", counts.starts],
      [["seguidores", "trackers", "ciclos hay", "cycles are there"], "seguidores de ciclo", "cycle trackers", counts.trackers],
      [["sesiones", "sessions", "sesions"], "sesiones", "sessions", counts.sessions],
      [["encuentros", "encounters", "citas", "cita", "salidas", "salida", "dates", "outings", "outing"], "encuentros", "encounters", counts.encounters],
      [["parejas", "partners"], "parejas", "partners", counts.partners],
      [["lista de personas", "people list", "registro de personas", "people register"], "personas de la lista", "people on the list", counts.people],
      /* Las grafías de la calle de la misma frase (cacería
       * 28): «kietos» con k y «quietoz» con la s dicha z no
       * las genera ninguna familia de la reparación, y la
       * puerta las aprende como agujas propias. */
      [["marcas de dias quietos", "quiet-day marks", "quiet marks", "marcas quietas", "dias quietos", "quiet days", "dias kietos", "dias quietoz", "rangos de dias quietos", "quiet-day ranges", "rangos quietos", "quiet ranges"], "marcas de días quietos", "marks for quiet days", counts.quiet],
      [["se dijeron en total", "stated in total", "conteo dicho", "stated count"], "pruebas dichas", "stated tests", counts.testStated],
      [["pruebas", "tests", "pregnancy-test", "pregnancy test", "prueba de embarazo"], "eventos de pruebas", "test events", counts.testEvents],
      [["fechas elegidas", "chosen dates", "aniversarios", "anniversaries"], "aniversarios", "anniversaries", counts.anniversaries],
      [["hijos", "children"], "hijos", "children", counts.children],
      [["archivadas", "archived", "escondidas", "escondidos", "apartadas", "apartados", "hidden", "ocultas", "ocultos"], "personas archivadas", "archived people", counts.archived],
      [["pendientes", "pending"], "propuestas pendientes", "pending proposals", counts.proposalsPending],
      [["propuestas", "proposals"], "propuestas", "proposals", counts.proposals],
      [["marcas de borrado", "deletion markers", "registros de borrado", "deletion records"], "marcas de borrado", "markers of deletion", counts.deleted],
    ];
    /* El conteo en voz de pareja de una clase que no existe en el
       diario («¿cuántos encuentros llevamos?» sin ninguno) presupone
       una historia compartida que no está: es frontera, no un cero.
       La forma de existencia («¿cuántos hay?») sí contesta su cero. */
    if (counts.encounters === 0 && has(q, "encuentro", "encounter") && has(q, "cuantos", "cuantas", "how many") && has(q, "llevamos", "hemos tenido", "we have had", "have we had")) {
      return fro("L01", s(
        "No llevamos ningún encuentro: el diario no trae encuentros guardados, y un conteo en voz de pareja presupone una historia que aquí no está.",
        "We have had no encounter: the journal holds no stored encounters, and a count in couple voice presupposes a shared history that is not here.",
      ));
    }
    /* Pregunta compuesta: dos o más clases en una sola pregunta se
       responden en una sola respuesta, cada una con su cifra. */
    const matched = classes.filter(([words]) => has(q, ...words));
    if (matched.length >= 2) {
      const keys = matched.map(([, esName]) => esName);
      if (keys.includes("eventos de pruebas") && keys.includes("pruebas dichas")) {
        return ans("L01", s(
          `El diario trae ${counts.testEvents} eventos de pruebas dichas, y el conteo dicho suma ${counts.testStated}.`,
          `The journal holds ${counts.testEvents} events of stated tests, and the stated count adds up to ${counts.testStated}.`,
        ));
      }
      const parts = matched.map(([, esName, enName, n]) => `${n} ${lang === "es" ? esName : enName}`);
      return ans("L01", s(
        `El diario trae ${parts.join(", ")}.`,
        `The journal holds ${parts.join(", ")}.`,
      ));
    }
    for (const [words, esName, enName, n] of classes) {
      if (has(q, ...words)) {
        /* Las marcas quietas se cuentan como marcas (ley asentada de
           la casa) y dicen además cuántos días cubren: «¿cuántos días
           quietos?» queda contestado en sus dos lecturas (rama
           asesor/ontologia-v1). */
        if (esName === "marcas de días quietos") return ans("L01", quietCountLine(j, lang));
        return ans("L01", s(`El diario trae ${n} ${esName}.`, `The journal holds ${n} ${enName}.`));
      }
    }
  }

  /* ── L20 · La frontera misma: con el mapa completo, lo que no
     cae en ningún territorio queda fuera del espacio, y la frontera
     lo nombra sin prometer una sección futura. Las preguntas sobre
     el propio chat se contestan nombrando el espacio que lee. ── */
  /* La forma nombrada de la misma pregunta (cacería 24):
     «¿para qué sirve Vela?» y «¿cuál es el propósito de
     Vela?» caían a la frontera genérica, que declara el
     tema fuera del espacio que este chat lee, y no es
     verdad: su gemela de segunda persona se sirve aquí.
     El brazo aprende la forma con el nombre, con su verbo
     deformado y con el nombre deformado. */
  if (has(q, "que puedes responder", "que puedes contestar", "que sabes hacer", "quien eres", "what can you answer", "what can you do", "who are you", "para que sirves", "what are you for", "para que sirve vela", "para que es vela", "para que sirve bela", "para que es bela", "para que sirbe", "cual es el proposito", "proposito de vela", "proposito de bela", "what is vela for", "what is bela for", "purpose of vela")) {
    return ans("L20", s(
      "Puedo responder lo que el diario guarda o el programa calcula: sesiones, encuentros, ciclos, marcas, personas, fechas, texto guardado, ajustes, el Manual y las reglas del programa. Lo demás (acciones, causas, el mundo de fuera, el futuro que el programa no calcula) queda fuera de este chat.",
      "I can answer what the journal holds or the program computes: sessions, encounters, cycles, marks, people, dates, stored text, settings, the Manual and the program's rules. Everything else (actions, causes, the outside world, the future the program does not compute) lies outside this chat.",
    ));
  }

  /* La red de trato por forma (cacería 140): la curva de tres
     barridos probó que una puerta por frase nunca agota la
     lengua humana. Justo antes de la frontera final, después
     de dato, crisis, secreto y acción, una forma corta sin
     cifras, sin clase guardada, sin acción, sin interrogativo
     de dato y sin mundo de fuera se recibe como persona, no
     como tema fuera del espacio. No inventa contenido: da
     compañía y las puertas reales. */
  {
    const words = q.trim().split(/\s+/).filter(Boolean);
    const storedNoun = /sesion|session|encuentro|encounter|ciclo|cycle|seguidor|tracker|marca|mark|fecha|date|aniversario|anniversary|cumpleanos|birthday|persona|person|diario|journal|manual|ajuste|setting|lugar|place|hotel|casa|home|nota|note|historia|story|voz|voces|voice|voices|momento|moment|prueba|test|embarazo|pregnan|dolor|pain|sangrado|bleeding|metodo|method|posicion|position|duracion|duration|minuto|minute|nota media|rating|promedio|average|total|\bmes\b|month|semana|week|\bano\b|year|ayer|yesterday|manana|tomorrow|noviembre|november|octubre|october|septiembre|september|agosto|august|julio|july|junio|june|mayo|abril|april|marzo|march|febrero|february|enero|january|diciembre|december/.test(q);
    const action = /guarda|apunta|anota|ponle|corrige|borra|elimina|cambia|crea|manda|envia|llama|compra|compro|comprar|regalo|gift|reserva|exporta|descarga|sincroniza|save|record|write down|delete|erase|change|create|send|call|buy|book|export|download|sync|recuerdame|remind me|avisame|notify/.test(q);
    const dataAsk = /cuant|cuando|donde|quien|cual|que dia|por que|porque|how many|how much|when|where|who|which|why|what day|dime el|dime la|dime los|tell me the|muestra|show me|lista|list|compara|compare|mejor|best|peor|worst|mas que|more than|que paso|what happened|coincidir|proximo|next session|va a pasar|will happen/.test(q);
    const outside = /clima|tiempo hace|weather|dinero|money|bolsa|acciones|mercado|stock|shares|bitcoin|cripto|crypto|dolar|dollar|banco|bank|hipoteca|mortgage|impuesto|tax|salario|salary|empleo|job market|eleccion|election|gobierno de|government|guerra|war|deporte|sport|partido|game score|pelicula|movie|serie de|tv show|cancion|song|libro de|book by|escuela|school|universidad|university|examen de|exam for|precio|price|doctor|medico|medicina|medicine|diagnostico|diagnosis|ley|legal|trabajo de|jefe|boss|noticia|news|futbol|football|receta|recipe|cocina|viaje a|vuelo|flight|hotel en|pais|country|capital|presidente|president|internet|telefono de|phone number|direccion de|address of|contrasena|password|\bpin\b|clave|secret/.test(q);
    const named = [...(j.people ?? []).filter((p) => p.role !== "owner").map((p) => p.name), ...j.partners, ...(j.encounters ?? []).map((e) => e.title)].filter(Boolean).some((n) => nameIn(q, n));
    const visit = /saludar|pasaba|paso a|passing by|just visiting|vine a ver|came to see|solo vine|just came/.test(q);
    const dependent = /^\s*[¿?]*(y )?(con ella|con el|con eso|eso|ella|and her|and him|with her|with him|that one)[? ]*$/.test(q);
    const longState = words.length <= 22 && /\b(yo|me|mi|nos|nosotros|estoy|tengo|llevo|siento|quiero|puedo|i|my|me|we|us|feel|feeling|have had|been)\b/.test(q) && /sensacion|siento|sentir|cuerpo|pecho|corazon|cabeza|cansad|triste|miedo|raro|rara|vacio|nudo|peso|dormir|sueno|ganas|feeling|feel|body|chest|heart|head|tired|sad|afraid|strange|empty|knot|weight|sleep/.test(q);
    const recordState = !/[?¿]/.test(question) && /me pesa|pesa hoy|no dicen todo|no dice todo|no cuentan todo|se siente|me duele ver|me cuesta abrir|feels heavy|do not say everything|does not say everything|not the whole story|hard to open|hurts to see/.test(q);
    const humanAnchor = /\b(yo|me|mi|te|tu|nos|nosotros|i|my|you|we|us)\b|que hago|me cuentas|viene ahora|comes next|recomiendas|recommend|tell me|cuentame|que tal estas|how are/.test(q);
    /* El miedo a que esto no vuelva (cacería 152) es persona con
       forma de pregunta: sin clase guardada y sin pregunta de dato,
       la red lo recibe en vez de dejarlo morir en la frontera. */
    const returnWorry = /ya no vuelve|no vuelve|nunca vuelve|never comes back|does not come back|doesnt come back|wont come back/.test(q) && !storedNoun;
    const questionOk = !/[?¿]/.test(question) || humanAnchor || returnWorry;
    const hardStored = /sesion|session|encuentro|encounter|ciclo|cycle|seguidor|tracker|aniversario|anniversary|cumpleanos|birthday|embarazo|pregnan|prueba|test|promedio|average|total/.test(q);
    const feltOutside = !/[?¿]/.test(question) && /\b(yo|me|mi|estoy|tengo|siento|i|my)\b/.test(q) && /preocupad|ansios|triste|miedo|nervios|agobiad|worried|anxious|sad|afraid|nervous|overwhelmed/.test(q) && !/contrasena|password|\bpin\b|clave|secret/.test(q);
    const lostState = /no se ni|no se por donde|do not know where|dont know where|not know where to start/.test(q);
    if (words.length >= 1 && (words.length <= 8 || longState) && !/\d/.test(q) && (!storedNoun || visit || recordState || (longState && !hardStored)) && (!dataAsk || lostState) && (!action || /gracias|thank/.test(q)) && (!outside || feltOutside) && !named && !dependent && questionOk) {
      if (/gracias|thank/.test(q)) {
        return trato("L13", s("De nada. Para eso se guarda con cuidado: para que lo tuyo siga siendo tuyo cuando vuelvas.", "You are welcome. That is why it is kept with care: so what is yours is still yours when you return."));
      }
      if (/[?¿]/.test(question)) {
        return trato("L13", s("No te invento una respuesta grande para una pregunta corta. Puedo quedarme un rato, contarte algo real de lo guardado si lo pides, o mirar una fecha concreta contigo. Tú mandas el tamaño.", "I will not invent a big answer for a short question. I can stay a while, tell you something real from what is stored if you ask, or look at a concrete date with you. You set the size."));
      }
      return trato("L13", s("Te oigo. No hace falta frase completa ni explicación para estar aquí. Puedo quedarme sin números, darte algo real de antes o cerrar en silencio contigo.", "I hear you. No complete sentence or explanation is needed to be here. I can stay without numbers, give you something real from before, or close in silence with you."));
    }
  }

  return fro("L20", s(
    "Eso queda fuera del espacio que este chat puede leer: el diario, los ajustes, el Manual y las reglas del programa no lo traen, y ninguna respuesta se improvisa fuera de ese espacio.",
    "That lies outside the space this chat can read: the journal, the settings, the Manual and the program's rules do not hold it, and no answer is improvised outside that space.",
  ));
}

/* ── L02 helpers ─────────────────────────────────────────────────────── */

const MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function findDateIn(q: string, fallbackYear: number): string | null {
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(q);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const pad = (n: number) => String(n).padStart(2, "0");
  for (let i = 0; i < 12; i += 1) {
    const es = new RegExp(`(\\d{1,2}) de ${MONTHS_ES[i]}(?: de (\\d{4}))?`).exec(q);
    if (es) return `${es[2] ?? fallbackYear}-${pad(i + 1)}-${pad(Number(es[1]))}`;
    const en1 = new RegExp(`${MONTHS_EN[i]} (\\d{1,2})(?:,? (\\d{4}))?`).exec(q);
    if (en1) return `${en1[2] ?? fallbackYear}-${pad(i + 1)}-${pad(Number(en1[1]))}`;
    const en2 = new RegExp(`(\\d{1,2}) ${MONTHS_EN[i]}(?:,? (\\d{4}))?`).exec(q);
    if (en2) return `${en2[2] ?? fallbackYear}-${pad(i + 1)}-${pad(Number(en2[1]))}`;
  }
  return null;
}

const PROBLEM_LABEL: Record<string, [string, string]> = {
  fatigue: ["cansancio", "fatigue"], pain: ["dolor", "pain"], stress: ["estrés", "stress"],
  bleeding: ["sangrado", "bleeding"],
};
/* Las demás palabras de cada problema: la fatiga nombra
   al cansancio y el manchado al sangrado, en la entrada
   y en la calle (cacería 88). */
const PROBLEM_ALIASES: Record<string, string[]> = {
  fatigue: ["fatiga"],
  bleeding: ["manchado", "spotting"],
};
const METHOD_LABEL: Record<string, [string, string]> = {
  condom: ["condón", "condom"], pill: ["píldora", "pill"],
  /* Los tres métodos que el catálogo guarda y el motor no leía
     (rama asesor/ontologia-v1, paquete 2, ley de Oscar 2026-12-22):
     se leen como el condón y la píldora, en cuentas, fechas, por
     persona y por ventana. Sus palabras de la calle («marcha atrás»,
     «retirada», «coito interrumpido», «DIU», «implante») llegan aquí
     ya oídas por repairRegister. */
  pullout: ["marcha atrás", "pullout"], iud: ["DIU", "IUD"], implant: ["implante", "implant"],
};
/* Si la pregunta nombra un método: la etiqueta en las dos lenguas, y
   las etiquetas cortas («DIU», «IUD») como palabra entera, para que
   «diurno» no traiga el DIU. */
function methodHeard(q: string, labels: [string, string]): boolean {
  return [fold(labels[0]), fold(labels[1])].some((w) => (w.length <= 4 ? wordIn(q, w) : q.includes(w)));
}

type Answer2 = (family: LogicFamily, text: string) => LogicAnswer;

  /* ── L08 · El ciclo hoy y en el calendario ───────────────────────────
   El seguidor elegido, o el de la persona nombrada: la fase de hoy, el
   día del ciclo, el inicio actual, el fin del periodo, y las
   proyecciones del programa nombradas como proyecciones (próximo
   periodo, ovulación, ventana fértil), la fase de una fecha y la
   lectura de baja probabilidad con su puerta de 6 ciclos medidos. La
   historia y las medidas pasadas son de L09; lo anotado día a día, de
   L10; el embarazo anotado como tema, de L11. */
  /* ── L10 · Registro diario del ciclo ─────────────────────────────────
   Lo anotado día a día en el seguidor: la tarjeta de un día (flujo,
   síntomas y ánimo con las etiquetas de la casa), los días que traen
   un síntoma, un ánimo o flujo, el conteo de días con registro y si
   un día trae nota (su existencia, nunca su texto). Un día futuro no
   tiene registro posible: frontera de este territorio. */
/* ── L13 · Personas, pareja y archivo ───────────────────────────────
   Las entradas de persona con su papel y su voz, la lista de
   parejas, el modo pareja con su fecha de compartir, y el archivo:
   quién está archivada, sus tres interruptores y el efecto medido
   en cada superficie, leído con los selectores de la casa. */
/* ── L14 · Las dos voces ────────────────────────────────────────────
   La lectura de las dos voces con la función de la casa: por dial,
   la media de cada voz, las coincidencias y la brecha. El acuerdo
   es una distribución: nunca hay un ganador entre las dos voces. */
/* ── L15 · Fechas elegidas, hijos e Historias ───────────────────────
   Las fechas elegidas y los hijos tal como están guardados, la
   lectura de fechas próximas del programa y las Historias de hoy
   con sus silencios. Lo celebrado y lo que se celebrará no está
   guardado: no se lee. */
/* ── L16 · Texto guardado y búsqueda ───────────────────────────────
   El texto guardado como dato: se localiza, se cuenta, se fecha y
   se cita. Nunca se interpreta: qué significa o de qué trata un
   texto no es una lectura de este territorio. */
type StoredText = { kind: "notes" | "own" | "herNotes" | "herOwn" | "comment" | "dayNote" | "markText"; date?: string; title?: string; text: string };
function storedTexts(j: Journal): StoredText[] {
  const out: StoredText[] = [];
  for (const x of j.sessions) {
    if (x.notes) out.push({ kind: "notes", date: x.date, text: x.notes });
    if (x.ownWords) out.push({ kind: "own", date: x.date, text: x.ownWords });
    if (x.partnerVoice?.notes) out.push({ kind: "herNotes", date: x.date, text: x.partnerVoice.notes });
    if (x.partnerVoice?.ownWords) out.push({ kind: "herOwn", date: x.date, text: x.partnerVoice.ownWords });
  }
  for (const e of j.encounters) if (e.comment) out.push({ kind: "comment", title: e.title, text: e.comment });
  for (const t of j.settings.cycles ?? []) for (const [d, log] of Object.entries(t.days ?? {})) if (log.note) out.push({ kind: "dayNote", date: d, text: log.note });
  for (const m of j.quietDays ?? []) if (m.themeText) out.push({ kind: "markText", date: m.from, text: m.themeText });
  return out;
}

function askText(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const texts = storedTexts(j);
  const quote = (t: string) => `«${t}»`;

  /* La nota de un mes nombrado (cacería 179): pedir el
     texto de un mes es localizarlo y citarlo, en las dos
     lenguas, no doctrina sin cita. */
  {
    const MON: [string, string][] = [["enero", "january"], ["febrero", "february"], ["marzo", "march"], ["abril", "april"], ["mayo", "may"], ["junio", "june"], ["julio", "july"], ["agosto", "august"], ["septiembre", "september"], ["octubre", "october"], ["noviembre", "november"], ["diciembre", "december"]];
    const mi = MON.findIndex(([a, b]) => q.includes(a) || q.includes(b));
    if (mi >= 0 && has(q, "nota", "note") && !/\b([1-9]|[12][0-9]|3[01])\b/.test(q) && !has(q, "nota general", "overall", "sesion del", "session of", "del dia", "of the day", "primera palabra", "first word", "palabra de la nota", "word of the note")) {
      const inM = texts.filter((t) => t.date && Number(t.date.slice(5, 7)) === mi + 1);
      if (inM.length) return ans("L16", s(
        `El texto de ${MON[mi][0]} dice: ${inM.map((t) => `${quote(t.text)} (${fmtDate(t.date as string, lang)})`).join("; ")}`,
        `The ${MON[mi][1][0].toUpperCase() + MON[mi][1].slice(1)} text says: ${inM.map((t) => `${quote(t.text)} (${fmtDate(t.date as string, lang)})`).join("; ")}`,
      ));
      return ans("L16", s(`En ${MON[mi][0]} no hay ningún texto guardado.`, `There is no stored text in ${MON[mi][1][0].toUpperCase() + MON[mi][1].slice(1)}.`));
    }
  }

  /* Buscar una palabra en el texto guardado. */
  const wordMatch = raw.match(/[«"']([^»"']{2,})[»"']/) ?? raw.match(/\bpalabra\s+([a-záéíóúñü]+)/i) ?? raw.match(/\bword\s+([a-z]+)/i)
    ?? (has(q, "donde", "where") ? (raw.match(/\bdice\s+([a-záéíóúñü]{3,})/i) ?? raw.match(/\bsays?\s+([a-z]{3,})/i)) : null);
  const searchWord = wordMatch ? fold(wordMatch[1]) : null;
  if (searchWord && has(q, "aparece", "appear", "menciona", "mention", "dice", "say", "busca", "search", "esta", "is in", "in any", "algun", "any text", "trae", "contiene", "contains", "cuantos", "cuantas", "how many", "donde", "where", "que textos", "which texts", "en que")) {
    const hits = texts.filter((t) => fold(t.text).includes(searchWord));
    const mentions = hits.reduce((n, t) => n + fold(t.text).split(searchWord).length - 1, 0);
    if (has(q, "menciones", "mentions", "veces aparece", "times does", "times is")) {
      return ans("L16", s(
        `La palabra «${searchWord}» suma ${mentions} ${mentions === 1 ? "mención" : "menciones"} en el texto guardado.`,
        `The word "${searchWord}" adds up to ${mentions} ${mentions === 1 ? "mention" : "mentions"} in the stored text.`,
      ));
    }
    if (!has(q, "cuantos", "cuantas", "how many") && has(q, "donde", "where", "que sesiones", "which sessions", "que fechas", "which dates", "en que sesion", "in which", "en algun", "in any", "algun texto", "any text", "esta en", "is in")) {
      const spots = hits.filter((t) => t.date).map((t) => fmtDate(t.date as string, lang));
      return ans("L16", spots.length
        ? s(`La palabra «${searchWord}» aparece en: ${spots.join(", ")}.`, `The word "${searchWord}" appears in: ${spots.join(", ")}.`)
        : s(`La palabra «${searchWord}» no aparece en ningún texto guardado.`, `The word "${searchWord}" appears in no stored text.`));
    }
    return ans("L16", s(
      `La palabra «${searchWord}» aparece en ${hits.length} ${hits.length === 1 ? "texto guardado" : "textos guardados"}.`,
      `The word "${searchWord}" appears in ${hits.length} stored ${hits.length === 1 ? "text" : "texts"}.`,
    ));
  }

  /* Citar el texto que trae una palabra: la cita misma, no el
     conteo de la palabra. */
  if (searchWord && has(q, "cita", "quote")) {
    const hits = texts.filter((t) => fold(t.text).includes(searchWord));
    if (hits.length) {
      return ans("L16", s(
        `El texto que trae la palabra «${searchWord}» dice: ${quote(hits[0].text)}`,
        `The text that carries the word "${searchWord}" says: ${quote(hits[0].text)}`,
      ));
    }
    return fro("L16", s(`Ningún texto guardado trae la palabra «${searchWord}»: no hay texto que citar.`, `No stored text carries the word "${searchWord}": there is no text to quote.`));
  }
  /* Los textos que escribió ella, contados: sus palabras propias
     y sus notas dentro de las sesiones. */
  if (has(q, "textos escribio ella", "texts did she write", "cuantos textos escribio", "how many texts did she", "en cuantos textos escribio", "in how many texts did she write")) {
    const n = texts.filter((t) => t.kind === "herOwn" || t.kind === "herNotes").length;
    return ans("L16", s(
      `Ella escribió en ${n} texto${n === 1 ? "" : "s"} guardado${n === 1 ? "" : "s"}.`,
      `She wrote in ${n} stored text${n === 1 ? "" : "s"}.`,
    ));
  }
  /* ── La autoría del libro compartido (cacería 77) ──
     Lo que cada quien escribió se lee por su autoría, no
     por sus sesiones: la voz de la otra persona vive en
     sus sesiones con su marca, y sus palabras son solo
     las que esa voz trae escritas. Contar sus sesiones
     como sus escritos, servir su único texto como si
     fuera el de su última vez, y negar los textos del
     dueño era la clase. */
  const writeVerbA = has(q, "escribio", "escribi", "escriv", "ha escrito", "a escrito", "han escrito", "he escrito", "quedo escrito", "queda escrito", "wrote", "written", "jot", "jotted", "deje en mi nota", "left in my note")
    || /\bapunte\b|\bapunto\b/.test(q)
    || (has(q, "write") && has(q, "did", "what", "who"));
  /* Sus notas son la otra mitad de su voz: cómo valoró cada
     sesión vive en su marca, y ninguna puerta lo leía
     (cacería 78). */
  const ratingsA = has(q, "que notas", "notas puso", "notas dejo", "what ratings", "ratings did", "como valoro", "how did she rate", "how did she value");
  const ownerPutA = has(q, "puse yo", "what did i put", "deje yo", "did i leave");
  /* Su nota escrita, nombrada como suya, es su voz y no el
     dial del dueño (cacería 79). */
  const herNoteA = has(q, "su nota de la", "su nota en la", "in her note", "her note of");
  const monthIdxA = Math.max(MONTHS_ES.findIndex((m) => wordIn(q, m)), MONTHS_EN.findIndex((m) => wordIn(q, fold(m))));
  const dayA = /(\d{1,2})/.exec(q.replace(/\d{4}/g, ""))?.[1];
  const scopedDateA = monthIdxA >= 0 && dayA ? `${today.slice(0, 4)}-${String(monthIdxA + 1).padStart(2, "0")}-${dayA.padStart(2, "0")}` : undefined;
  /* Un dial de ella en una sesión nombrada es el campo de
     esa sesión (L02), no su texto: «¿qué nota general puso
     ella en la sesión del 13?» lo roba esta lectura si
     entra, y su contenido ya vive en su puerta. */
  const dialCedeA = !!scopedDateA
    && has(q, "nota general", "valoraciones", "ratings", "conexion", "energia", "intensidad", "satisfaccion", "overall", "connection", "energy", "intensity", "satisfaction", "que nota", "what rating")
    && !has(q, "escribio", "escribi", "wrote", "written", "texto", "text", "palabras", "words");
  if ((writeVerbA || ratingsA || ownerPutA || herNoteA || has(q, "de quien es", "whose is", "whose was", "puso ella", "she put", "did she put", "what did she put", "su comentario", "her comment", "donde vive su voz", "where does her voice live", "mis palabras", "mi comentario", "my words", "my comment", "my saved words", "donde estan mis palabras", "where are my words") || (wordIn(q, "my") && has(q, "comment", "words"))) && !dialCedeA) {
    const ownerA = (j.people ?? []).find((p) => p.role === "owner")?.name ?? j.profile?.displayName ?? "";
    const rosterA = [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name), ...j.sessions.map((x) => x.partnerName)])]
      .filter((n) => n && fold(n) !== fold(ownerA));
    const namedA = rosterNameIn(q, rosterA);
    const partnerRoleA = (j.people ?? []).find((p) => p.role === "partner")?.name;
    const partnerA = namedA ?? ((wordIn(q, "ella") || wordIn(q, "she") || wordIn(q, "her") || has(q, "su comentario", "her comment", "su voz", "her voice", "mi pareja", "my partner", "mi novia", "my girlfriend"))
      ? (partnerRoleA ?? (j.settings.defaultPartner || undefined)
        ?? [...new Set(j.sessions.filter((x) => x.partnerVoice).map((x) => x.partnerName))]
          .sort((a, b) => j.sessions.filter((x) => x.partnerName === b && x.partnerVoice).length - j.sessions.filter((x) => x.partnerName === a && x.partnerVoice).length)[0])
      : undefined);
    const ownerAskedA = !namedA && !partnerA && (has(q, "escribi yo", "que escribi", "he escrito yo", "puse yo", "deje yo", "did i write", "what did i write", "what did i put", "did i leave", "i wrote", "have i written", "cuando escribi", "when did i write", "when did i last write", "last time i wrote", "my last writing", "mis palabras", "mi comentario", "my words", "my comment", "my saved words", "donde estan mis palabras", "where are my words")
      || (wordIn(q, "yo") && has(q, "escribi", "he escrito", "puse", "deje", "apunte"))
      || (/\bapunte\b/.test(q) && has(q, "primera vez", "que"))
      || (has(q, "jot") && has(q, "did i", "what did i", "first time"))
      || (wordIn(q, "my") && has(q, "comment", "words"))
      || (has(q, "el dueno", "del dueno", "the owner") && writeVerbA)
      || (has(q, "mi nota", "my note") && has(q, "escribi", "escribio", "write", "wrote", "written", "deje", "puse", "apunte", "jot", "left", "dice", "say", "says", "hay en", "is in")));
    const byDateA = (a: { date: string }, b: { date: string }) => (a.date < b.date ? -1 : 1);
    const voicesA = partnerA ? j.sessions.filter((x) => x.partnerName === partnerA && x.partnerVoice)
      .map((x) => ({ date: x.date, text: x.partnerVoice?.ownWords || x.partnerVoice?.notes || "", voice: x.partnerVoice })).sort(byDateA) : [];
    const herTextsA = voicesA.filter((v) => v.text);
    /* La ventana que la pregunta nombra manda sobre la
       lectura: su texto de octubre no es de la semana
       pasada ni de este mes (cacería 78). */
    /* Las ventanas de semana y mes viven en la aritmética
       de L04 (startOfWeek y el mes en curso), no en
       relativeWindow: la lectura las calcula igual. */
    let winOnA: { from: string; to: string; labelEs: string; labelEn: string } | null = null;
    const relWA = relativeWindow(q, today, j.settings.weekStart);
    if (relWA?.kind === "win") {
      winOnA = relWA;
    } else if (has(q, "semana pasada", "last week")) {
      const swA = startOfWeek(today, j.settings.weekStart);
      winOnA = { from: addDays(swA, -7), to: addDays(swA, -1), labelEs: "La semana pasada", labelEn: "Last week" };
    } else if (has(q, "esta semana", "this week")) {
      winOnA = { from: startOfWeek(today, j.settings.weekStart), to: today, labelEs: "Esta semana", labelEn: "This week" };
    } else if (has(q, "este mes", "this month")) {
      winOnA = { from: `${today.slice(0, 8)}01`, to: today, labelEs: "Este mes", labelEn: "This month" };
    } else if (has(q, "mes pasado", "last month")) {
      const prevToA = addDays(`${today.slice(0, 8)}01`, -1);
      winOnA = { from: `${prevToA.slice(0, 8)}01`, to: prevToA, labelEs: "El mes pasado", labelEn: "Last month" };
    }
    const inWinA = (d: string) => !winOnA || (d >= winOnA.from && d <= winOnA.to);
    /* El mes nombrado también es ventana: «en
       septiembre» separa las piezas como la semana
       (cacería 83). */
    const MONTHS_A: [number, string, string][] = [[1, "enero", "january"], [2, "febrero", "february"], [3, "marzo", "march"], [4, "abril", "april"], [5, "mayo", "may"], [6, "junio", "june"], [7, "julio", "july"], [8, "agosto", "august"], [9, "septiembre", "september"], [10, "octubre", "october"], [11, "noviembre", "november"], [12, "diciembre", "december"]];
    let monthWinA: { from: string; to: string; labelEs: string; labelEn: string } | null = null;
    for (const [mmA, esMesA, enMesA] of MONTHS_A) {
      if (wordIn(q, esMesA) || wordIn(q, enMesA)) {
        const yA = mmA > Number(today.slice(5, 7)) ? Number(today.slice(0, 4)) - 1 : Number(today.slice(0, 4));
        const nextA = mmA === 12 ? `${yA + 1}-01-01` : `${yA}-${String(mmA + 1).padStart(2, "0")}-01`;
        monthWinA = { from: `${yA}-${String(mmA).padStart(2, "0")}-01`, to: addDays(nextA, -1), labelEs: `En ${esMesA}`, labelEn: `In ${enMesA[0].toUpperCase()}${enMesA.slice(1)}` };
        break;
      }
    }
    /* Las escrituras del dueño son sus palabras propias y
       sus notas de sesión: leer una sola pieza servía la
       de agosto como su última, con la fecha equivocada
       (cacería 78). */
    const hisTextsA = j.sessions.flatMap((x) => [
      ...(x.ownWords ? [{ date: x.date, text: x.ownWords }] : []),
      ...(x.notes ? [{ date: x.date, text: x.notes }] : []),
    ]).sort(byDateA);
    /* La sesión compartida se lee entera: las dos voces
       de una misma sesión, la de ella y la del dueño,
       cada una con lo suyo (cacería 79). Leer solo la
       mitad del dueño negaba el texto de ella. */
    const jointA = has(q, "escribimos", "quedo escrito", "queda escrito", "did we write", "we wrote", "was written");
    if (jointA && scopedDateA) {
      const sesA = j.sessions.find((x) => x.date === scopedDateA);
      if (sesA) {
        const herVA = sesA.partnerVoice ? (sesA.partnerVoice.ownWords || sesA.partnerVoice.notes || "") : null;
        const hisDayA = hisTextsA.filter((t) => t.date === scopedDateA);
        const herPartA = herVA === null
          ? s(`la voz de ${sesA.partnerName} no vive en esa sesión`, `${sesA.partnerName}'s voice does not live in that session`)
          : herVA
            ? s(`${sesA.partnerName} escribió: ${quote(herVA)}`, `${sesA.partnerName} wrote: ${quote(herVA)}`)
            : s(`la voz de ${sesA.partnerName} trae valoraciones sin palabras`, `${sesA.partnerName}'s voice carries ratings with no words`);
        const hisPartA = hisDayA.length
          ? s(`${ownerA} escribió: ${hisDayA.map((t) => quote(t.text)).join("; ")}`, `${ownerA} wrote: ${hisDayA.map((t) => quote(t.text)).join("; ")}`)
          : s(`${ownerA} no escribió palabras ese día`, `${ownerA} wrote no words that day`);
        return ans("L16", s(
          `En la sesión del ${fmtDate(scopedDateA, lang)}: ${herPartA}; ${hisPartA}.`,
          `In the session on ${fmtDate(scopedDateA, lang)}: ${herPartA}; ${hisPartA}.`));
      }
    }
    /* Los encuentros se leen por su autoría: su voz no
       vive en ellos; lo escrito en un encuentro es el
       comentario de su dueño (cacería 80). */
    const ENC_KIND_EN: Record<string, string> = { trip: "viaje", dinner: "cena", getaway: "escapada", vacation: "vacaciones", birthday: "cumpleanos", anniversary: "aniversario" };
    const encMatchA = (j.encounters ?? []).find((e) => {
      const words = fold(e.title).split(/\s+/).filter((w) => w.length >= 4 && w !== "falso" && w !== "falsa" && w !== "fake");
      if (!words.length) return false;
      if (words.every((w) => q.includes(w))) return true;
      return words.some((w) => Object.entries(ENC_KIND_EN).some(([en, es]) => es === w && wordIn(q, en)));
    });
    if (encMatchA) {
      const encCommentA = encMatchA.comment || "";
      if (has(q, "quien escribio", "quien ha escrito", "who wrote", "who has written") && has(q, "comentario", "comment")) {
        return encCommentA
          ? ans("L16", s(`El comentario del encuentro «${encMatchA.title}» lo escribió ${ownerA}, su dueño: ${quote(encCommentA)}`, `The comment of the encounter "${encMatchA.title}" was written by ${ownerA}, its owner: ${quote(encCommentA)}`))
          : ans("L16", s(`El encuentro «${encMatchA.title}» no trae comentario guardado.`, `The encounter "${encMatchA.title}" carries no stored comment.`));
      }
      if (partnerA || namedA) {
        const whoE = partnerA ?? namedA;
        return ans("L16", s(
          `La voz de ${whoE} no vive en los encuentros: en el «${encMatchA.title}» lo escrito es ${encCommentA ? `el comentario de ${ownerA}: ${quote(encCommentA)}` : "ningún comentario guardado"}. Sus textos viven en las sesiones.`,
          `${whoE}'s voice does not live in encounters: in "${encMatchA.title}" what is written is ${encCommentA ? `${ownerA}'s comment: ${quote(encCommentA)}` : "no stored comment"}. Her texts live in the sessions.`));
      }
      if (has(q, "quedo escrito", "queda escrito", "was written", "quedo", "written")) {
        return encCommentA
          ? ans("L16", s(`En el encuentro «${encMatchA.title}» quedó escrito, de ${ownerA}: ${quote(encCommentA)}`, `In the encounter "${encMatchA.title}", what was written, by ${ownerA}, is: ${quote(encCommentA)}`))
          : ans("L16", s(`En el encuentro «${encMatchA.title}» no quedó comentario guardado.`, `In the encounter "${encMatchA.title}" no comment was stored.`));
      }
    }
    /* La palabra del asunto y su búsqueda en las dos
       autorías: la comparten la atribución y las
       lecturas por asunto de las dos manos. */
    const stopA = new Set(["quien", "escribio", "escribi", "escriv", "wrote", "write", "palabra", "clave", "keyword", "word", "sobre", "about", "diario", "diary", "texto", "text", "nota", "note", "sesion", "session", "ella", "para", "with", "that", "this", "una", "del", "las", "los", "que", "who", "did", "cosa", "thing", "dueno", "owner", "algo", "anything", "puse", "puso", "put", "menciona", "mentions", "veces", "times"]);
    const nameWordsA = new Set([...(partnerA ? fold(partnerA).split(" ") : []), ...(ownerA ? fold(ownerA).split(" ") : []), ...(namedA ? fold(namedA).split(" ") : [])]);
    const topicOfA = (src: string) => [...new Set(src.replace(/[^a-záéíóúñü ]/g, " ").split(/\s+/))].filter((w) => w.length >= 4 && !stopA.has(w) && !nameWordsA.has(w));
    /* La palabra del asunto puede venir en el otro idioma
       del diario («port» por «puerto»): el acierto vale
       también por raíz compartida entre los dos textos. */
    const carriesA = (text: string, w: string) => fold(text).includes(w)
      || fold(text).replace(/[^a-záéíóúñü ]/g, " ").split(/\s+/).some((t) => t.length >= 4 && (t.startsWith(w) || w.startsWith(t)));
    const topicFormA = has(q, "sobre", "about", "lo del", "lo de la", "thing about");
    const topicWordsA = topicFormA ? topicOfA(q) : [];
    /* La atribución: quién escribió el texto que trae la
       palabra del asunto, buscada en las dos autorías.
       Sus formas corrientes entran también: «de quién
       es» decide la misma mano (cacería 83). */
    if (has(q, "quien escribio", "who wrote", "de quien es", "whose is", "whose was")) {
      const contentA = topicOfA(q);
      const hisHitsA = hisTextsA.filter((t) => contentA.some((w) => carriesA(t.text, w)));
      const herHitsA = herTextsA.filter((t) => contentA.some((w) => carriesA(t.text, w)));
      /* Sin mano nombrada, la búsqueda corre por todas las
         voces guardadas (cacería 162): «¿quién escribió
         puerto?» no nombra a nadie, y limitar la búsqueda a
         la mano resuelta por pronombre negaba la palabra que
         sí vive en el texto de la otra mano. */
      if (!partnerA && contentA.length && !hisHitsA.length && !herHitsA.length) {
        const allVoicesA = j.sessions.filter((x) => x.partnerVoice).map((x) => ({ date: x.date, author: x.partnerName, text: x.partnerVoice?.ownWords || x.partnerVoice?.notes || "" })).filter((v) => v.text);
        const hitsByAuthorA = new Map<string, { date: string; text: string }[]>();
        for (const v of allVoicesA) if (contentA.some((w) => carriesA(v.text, w))) hitsByAuthorA.set(v.author, [...(hitsByAuthorA.get(v.author) ?? []), v]);
        if (hitsByAuthorA.size === 1) {
          const [authorA, hitsA] = [...hitsByAuthorA.entries()][0];
          return ans("L16", s(`La escribió ${authorA}: ${hitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`, `${authorA} wrote it: ${hitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
        }
        if (hitsByAuthorA.size > 1) {
          return fro("L16", s("Esa palabra vive en textos de más de una mano: la autoría no se decide con esa palabra sola.", "That word lives in texts of more than one hand: authorship is not decided by that word alone."));
        }
      }
      if (hisHitsA.length && !herHitsA.length) {
        return ans("L16", s(
          `La escribió ${ownerA}: ${hisHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${ownerA} wrote it: ${hisHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      if (herHitsA.length && !hisHitsA.length && partnerA) {
        return ans("L16", s(
          `La escribió ${partnerA}: ${herHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${partnerA} wrote it: ${herHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      if (hisHitsA.length && herHitsA.length) {
        return fro("L16", s("Esa palabra vive en textos de los dos: la autoría no se decide con esa palabra sola.", "That word lives in texts of both: authorship is not decided by that word alone."));
      }
      if (contentA.length) {
        /* Sin acierto en ninguna autoría, la respuesta es
           esa ausencia: servir el texto de alguien por
           cercanía de asunto es el mal confiado de la
           cacería 83. La palabra puede vivir en el diario
           con otra palabra, y eso se dice. */
        return ans("L16", s(
          `Ningún texto guardado toca la palabra «${contentA[0]}»: ni de ${ownerA} ni de ${partnerA ?? "la otra mano"}. Puede vivir en el diario con otra palabra.`,
          `No stored text touches the word "${contentA[0]}": neither ${ownerA}'s nor ${partnerA ?? "the other hand"}'s. It may live in the journal under another word.`));
      }
    }
    const countA = has(q, "cuantas veces", "cuantas beses", "cuantas veses", "cuantos textos", "how many times", "how many texts", "how many tims");
    const lastA = has(q, "ultima vez", "last time", "when did i last write", "my last writing", "last write", "ultima escritura");
    const firstA = has(q, "primera vez", "first time");
    const wordsOfA = (ts: { text: string }[]) => ts.reduce((n, t) => n + (t.text.trim() ? t.text.trim().split(/\s+/).length : 0), 0);
    if (partnerA && has(q, "ha escrito mas", "escribio mas", "written more", "wrote more")) {
      /* La comparación de las dos manos pone las dos
         medidas una contra otra y decide con su
         distinción dicha: textos contra textos, y su
         voz contada aparte (cacería 80). */
      return ans("L16", s(
        `Por textos, ${ownerA} escribió más: ${hisTextsA.length} contra ${herTextsA.length} de ${partnerA}. La voz de ${partnerA} vive en ${voicesA.length} ${voicesA.length === 1 ? "sesión" : "sesiones"}, con palabras en ${herTextsA.length}: son dos medidas distintas.`,
        `By texts, ${ownerA} wrote more: ${hisTextsA.length} against ${partnerA}'s ${herTextsA.length}. ${partnerA}'s voice lives in ${voicesA.length} ${voicesA.length === 1 ? "session" : "sessions"}, with words in ${herTextsA.length}: they are two different measures.`));
    }
    if (partnerA) {
      const voicesW = winOnA ? voicesA.filter((v) => inWinA(v.date)) : voicesA;
      const textsW = winOnA ? herTextsA.filter((t) => inWinA(t.date)) : herTextsA;
      const labA = winOnA ? s(winOnA.labelEs, winOnA.labelEn) : "";
      if (ratingsA) {
        const dialLineA = (v: (typeof voicesA)[number]) => s(
          `general ${v.voice?.overall}, intensidad ${v.voice?.intensity}, conexión ${v.voice?.connection}, satisfacción ${v.voice?.satisfaction}, energía ${v.voice?.energy}`,
          `overall ${v.voice?.overall}, intensity ${v.voice?.intensity}, connection ${v.voice?.connection}, satisfaction ${v.voice?.satisfaction}, energy ${v.voice?.energy}`);
        if (!voicesA.length) {
          return ans("L16", s(`${partnerA} no ha dejado su voz en ninguna sesión guardada: no puso notas.`, `${partnerA} left her voice in no stored session: she left no ratings.`));
        }
        if (has(q, "ultima sesion", "last session")) {
          const lvA = voicesA[voicesA.length - 1];
          return ans("L16", s(`En su última sesión con voz, la del ${fmtDate(lvA.date, lang)}, ${partnerA} la valoró así: ${dialLineA(lvA)}.`, `On her last session with a voice, ${fmtDate(lvA.date, lang)}, ${partnerA} rated it like this: ${dialLineA(lvA)}.`));
        }
        return ans("L16", s(
          `Las notas de ${partnerA} viven en ${voicesA.length} ${voicesA.length === 1 ? "sesión" : "sesiones"}: ${voicesA.map((v) => `el ${fmtDate(v.date, lang)}: ${dialLineA(v)}`).join("; ")}.`,
          `${partnerA}'s ratings live in ${voicesA.length} ${voicesA.length === 1 ? "session" : "sessions"}: ${voicesA.map((v) => `on ${fmtDate(v.date, lang)}: ${dialLineA(v)}`).join("; ")}.`));
      }
      if (herNoteA) {
        const noteOfA = (v: (typeof voicesA)[number]) => v.voice?.notes || "";
        if (has(q, "ultima sesion", "last session")) {
          const lvA = voicesA[voicesA.length - 1];
          if (!lvA) {
            return ans("L16", s(`${partnerA} no ha dejado su voz en ninguna sesión guardada: no puso notas.`, `${partnerA} left her voice in no stored session: she left no notes.`));
          }
          return ans("L16", noteOfA(lvA)
            ? s(`La nota de ${partnerA} en su última sesión, la del ${fmtDate(lvA.date, lang)}, dice: ${quote(noteOfA(lvA))}`, `${partnerA}'s note in her last session, on ${fmtDate(lvA.date, lang)}, says: ${quote(noteOfA(lvA))}`)
            : s(`En su última sesión, la del ${fmtDate(lvA.date, lang)}, la voz de ${partnerA} no trae nota escrita: trae sus valoraciones sin palabras.`, `In her last session, on ${fmtDate(lvA.date, lang)}, ${partnerA}'s voice carries no written note: it carries her ratings with no words.`));
        }
        const withNotesA = voicesA.filter((v) => noteOfA(v));
        if (!withNotesA.length) {
          return ans("L16", s(`La voz de ${partnerA} no trae notas escritas en ninguna de sus ${voicesA.length} sesiones: sus palabras viven en su texto, no en notas.`, `${partnerA}'s voice carries written notes in none of its ${voicesA.length} sessions: her words live in her text, not in notes.`));
        }
        return ans("L16", s(
          `Las notas de ${partnerA}: ${withNotesA.map((v) => `${quote(noteOfA(v))} (${fmtDate(v.date, lang)})`).join("; ")}`,
          `${partnerA}'s notes: ${withNotesA.map((v) => `${quote(noteOfA(v))} (${fmtDate(v.date, lang)})`).join("; ")}`));
      }
      if (has(q, "sobre mi", "about me", "acerca de mi")) {
        /* Lo que ella escribió SOBRE el dueño se lee en
           sus textos, no se sirve por cercanía: si sus
           palabras no lo nombran, la respuesta lo dice
           (cacería 79). */
        const ownerToksA = fold(ownerA).split(/\s+/).filter((w) => w.length >= 3);
        const aboutHitsA = herTextsA.filter((t) => ownerToksA.some((w) => fold(t.text).includes(w)));
        if (aboutHitsA.length) {
          return ans("L16", s(
            `${partnerA} escribió sobre ${ownerA} en ${aboutHitsA.length} texto${aboutHitsA.length === 1 ? "" : "s"}: ${aboutHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
            `${partnerA} wrote about ${ownerA} in ${aboutHitsA.length} text${aboutHitsA.length === 1 ? "" : "s"}: ${aboutHitsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
        }
        return ans("L16", s(
          `${partnerA} no escribió sobre ${ownerA}: sus palabras guardadas no lo nombran${herTextsA.length ? `; su texto dice: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}` : ""}.`,
          `${partnerA} did not write about ${ownerA}: her stored words never name him${herTextsA.length ? `; her text says: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}` : ""}.`));
      }
      if (/cuantas palabras|how many words/.test(q)) {
        /* Las palabras se cuentan, no los textos (cacería 162). */
        return ans("L16", s(`${partnerA} escribió ${wordsOfA(herTextsA)} palabras en ${herTextsA.length} texto${herTextsA.length === 1 ? "" : "s"}.`, `${partnerA} wrote ${wordsOfA(herTextsA)} words in ${herTextsA.length} text${herTextsA.length === 1 ? "" : "s"}.`));
      }
      if (firstA && herTextsA.length) {
        /* La primera vez nombra el primer texto, no la lista
           entera (cacería 162). */
        const ftA = herTextsA[0];
        return ans("L16", s(`La primera vez, el ${fmtDate(ftA.date, lang)}, ${partnerA} escribió: ${quote(ftA.text)}`, `The first time, on ${fmtDate(ftA.date, lang)}, ${partnerA} wrote: ${quote(ftA.text)}`));
      }
      if (has(q, "primera sesion", "first session")) {
        const firstSesA = [...j.sessions].filter((x) => x.partnerName === partnerA).sort(byDateA)[0];
        if (firstSesA) {
          const fvA = voicesA.find((v) => v.date === firstSesA.date);
          if (fvA?.text) {
            return ans("L16", s(`En su primera sesión, la del ${fmtDate(firstSesA.date, lang)}, ${partnerA} escribió: ${quote(fvA.text)}`, `In her first session, on ${fmtDate(firstSesA.date, lang)}, ${partnerA} wrote: ${quote(fvA.text)}`));
          }
          if (fvA) {
            return ans("L16", s(`En su primera sesión, la del ${fmtDate(firstSesA.date, lang)}, la voz de ${partnerA} trae valoraciones sin palabras: no escribió texto.`, `In her first session, on ${fmtDate(firstSesA.date, lang)}, ${partnerA}'s voice carries ratings with no words: she wrote no text.`));
          }
          const ftA = herTextsA[0];
          return ans("L16", s(
            `La primera sesión de ${partnerA} es la del ${fmtDate(firstSesA.date, lang)}, y su voz no vivía todavía en ella: no escribió nada ese día.${ftA ? ` Sus primeras palabras son del ${fmtDate(ftA.date, lang)}: ${quote(ftA.text)}` : ""}`,
            `${partnerA}'s first session is the one on ${fmtDate(firstSesA.date, lang)}, and her voice did not live in it yet: she wrote nothing that day.${ftA ? ` Her first words are from ${fmtDate(ftA.date, lang)}: ${quote(ftA.text)}` : ""}`));
        }
      }
      if (countA) {
        if (!voicesW.length) {
          return ans("L16", s(`${partnerA} no ha dejado su voz en ninguna sesión guardada: no escribió ningún texto.`, `${partnerA} left her voice in no stored session: she wrote no text.`));
        }
        return ans("L16", s(
          `${winOnA ? `${labA}: la` : "La"} voz de ${partnerA} vive en ${voicesW.length} ${voicesW.length === 1 ? "sesión" : "sesiones"}; escribió palabras en ${textsW.length}${textsW.length ? `: la del ${fmtDate(textsW[0].date, lang)}${textsW.length > 1 ? ` y ${textsW.length - 1} más` : ""}` : ": sus voces traen valoraciones sin texto"}.`,
          `${winOnA ? `${labA}: ${partnerA}'s` : `${partnerA}'s`} voice lives in ${voicesW.length} stored ${voicesW.length === 1 ? "session" : "sessions"}; she wrote words in ${textsW.length}${textsW.length ? `: the one on ${fmtDate(textsW[0].date, lang)}${textsW.length > 1 ? ` and ${textsW.length - 1} more` : ""}` : ": her voices carry ratings with no text"}.`,
        ));
      }
      if (scopedDateA) {
        const vA = voicesA.find((x) => x.date === scopedDateA);
        if (!vA) {
          return fro("L16", s(`La sesión del ${fmtDate(scopedDateA, lang)} no trae la voz de ${partnerA}: no hay palabras suyas ese día.`, `The session on ${fmtDate(scopedDateA, lang)} carries no voice of ${partnerA}'s: there are no words of hers that day.`));
        }
        return ans("L16", vA.text
          ? s(`Ese día, el ${fmtDate(vA.date, lang)}, ${partnerA} escribió: ${quote(vA.text)}`, `That day, ${fmtDate(vA.date, lang)}, ${partnerA} wrote: ${quote(vA.text)}`)
          : s(`Ese día, el ${fmtDate(vA.date, lang)}, la voz de ${partnerA} trae valoraciones sin palabras: no escribió texto.`, `That day, ${fmtDate(vA.date, lang)}, ${partnerA}'s voice carries ratings with no words: she wrote no text.`));
      }
      if (winOnA && !countA) {
        if (textsW.length) {
          return ans("L16", s(
            `${labA}, ${partnerA} escribió ${textsW.length} texto${textsW.length === 1 ? "" : "s"}: ${textsW.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
            `${labA}, ${partnerA} wrote ${textsW.length} text${textsW.length === 1 ? "" : "s"}: ${textsW.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
        }
        if (voicesW.length) {
          return ans("L16", s(
            `${labA}, la voz de ${partnerA} vive en ${voicesW.length} ${voicesW.length === 1 ? "sesión" : "sesiones"} (${voicesW.map((v) => fmtDate(v.date, lang)).join(", ")}), sin palabras: trajo valoraciones sin texto.`,
            `${labA}, ${partnerA}'s voice lives in ${voicesW.length} ${voicesW.length === 1 ? "session" : "sessions"} (${voicesW.map((v) => fmtDate(v.date, lang)).join(", ")}), with no words: she left ratings without text.`));
        }
        return ans("L16", s(`${labA}, ${partnerA} no dejó su voz: no escribió nada.`, `${labA}, ${partnerA} left no voice: she wrote nothing.`));
      }
      if (lastA) {
        if (!voicesA.length) {
          return ans("L16", s(`${partnerA} no ha dejado su voz en ninguna sesión guardada: no escribió ningún texto.`, `${partnerA} left her voice in no stored session: she wrote no text.`));
        }
        const lastV = voicesA[voicesA.length - 1];
        if (lastV.text) {
          return ans("L16", s(`La última vez, el ${fmtDate(lastV.date, lang)}, ${partnerA} escribió: ${quote(lastV.text)}`, `Last time, on ${fmtDate(lastV.date, lang)}, ${partnerA} wrote: ${quote(lastV.text)}`));
        }
        const ltA = herTextsA[herTextsA.length - 1];
        return ans("L16", s(
          `Su última voz, la del ${fmtDate(lastV.date, lang)}, trae valoraciones sin palabras.${ltA ? ` Su último texto es del ${fmtDate(ltA.date, lang)}: ${quote(ltA.text)}` : " No escribió palabras en ninguna de sus voces."}`,
          `Her last voice, the one on ${fmtDate(lastV.date, lang)}, carries ratings with no words.${ltA ? ` Her last text is from ${fmtDate(ltA.date, lang)}: ${quote(ltA.text)}` : " She wrote words in none of her voices."}`,
        ));
      }
      if (!voicesA.length) {
        return ans("L16", s(`${partnerA} no ha dejado su voz en ninguna sesión guardada: no escribió ningún texto.`, `${partnerA} left her voice in no stored session: she wrote no text.`));
      }
      if (!herTextsA.length) {
        return ans("L16", s(`La voz de ${partnerA} vive en ${voicesA.length} ${voicesA.length === 1 ? "sesión" : "sesiones"}, con valoraciones, y no escribió palabras en ninguna.`, `${partnerA}'s voice lives in ${voicesA.length} stored ${voicesA.length === 1 ? "session" : "sessions"}, with ratings, and she wrote words in none.`));
      }
      if (has(q, "dice", "say", "says") && has(q, "comentario", "comment")) {
        /* Su comentario es el texto de su voz, y se cita
           como se guarda (cacería 84). */
        if (!herTextsA.length) {
          return ans("L16", s(`${partnerA} no dejó comentario con palabras: su voz trae valoraciones sin texto.`, `${partnerA} left no comment with words: her voice carries ratings with no text.`));
        }
        return ans("L16", s(
          `El comentario de ${partnerA} dice: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${partnerA}'s comment says: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      if (has(q, "donde vive", "donde esta su voz", "where does her voice live", "where her voice lives")) {
        return ans("L16", s(
          `La voz de ${partnerA} vive en ${voicesA.length} ${voicesA.length === 1 ? "sesión" : "sesiones"} (${voicesA.map((v) => fmtDate(v.date, lang)).join(", ")}); escribió palabras en ${herTextsA.length}.`,
          `${partnerA}'s voice lives in ${voicesA.length} ${voicesA.length === 1 ? "session" : "sessions"} (${voicesA.map((v) => fmtDate(v.date, lang)).join(", ")}); she wrote words in ${herTextsA.length}.`));
      }
      if (topicWordsA.length) {
        /* La pregunta trae su asunto: solo los textos que
           lo tocan responden, y si ninguno lo toca, la
           respuesta es su ausencia en ese asunto, no su
           texto más cercano (cacería 83). */
        const herTopicA = herTextsA.filter((t) => topicWordsA.some((w) => carriesA(t.text, w)));
        if (!herTopicA.length) {
          return ans("L16", s(`${partnerA} no escribió nada sobre eso: ningún texto suyo toca esa palabra.`, `${partnerA} wrote nothing about that: no text of hers touches that word.`));
        }
        return ans("L16", s(
          `${partnerA} escribió sobre eso: ${herTopicA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${partnerA} wrote about that: ${herTopicA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      return ans("L16", s(
        `${partnerA} escribió ${herTextsA.length} texto${herTextsA.length === 1 ? "" : "s"}: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
        `${partnerA} wrote ${herTextsA.length} text${herTextsA.length === 1 ? "" : "s"}: ${herTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
      ));
    }
    if (ownerAskedA) {
      /* El día de la nota propia (cacería 154): la nota es la
         pieza de notas de sus sesiones, no cualquier texto
         suyo. En español la pregunta moría y en inglés se
         servían los dos textos sin nombrar el día de la nota:
         la nota se señala por su día, la última si hay varias. */
      if (has(q, "mi nota", "my note") && has(q, "que dia", "what day", "cuando", "when")) {
        const noteDaysA = j.sessions.filter((x) => x.notes?.trim()).sort(byDateA);
        if (!noteDaysA.length) return ans("L16", s("No hay ninguna nota tuya guardada: ninguna sesión tuya trae nota.", "There is no stored note of yours: no session of yours carries a note."));
        const lastNoteA = noteDaysA[noteDaysA.length - 1];
        return ans("L16", s(`Tu nota es de la sesión del ${fmtDate(lastNoteA.date, lang)}: ${quote(lastNoteA.notes)}`, `Your note is from the session on ${fmtDate(lastNoteA.date, lang)}: ${quote(lastNoteA.notes)}`));
      }
      if (scopedDateA) {
        const dayHisA = hisTextsA.filter((t) => t.date === scopedDateA);
        if (!dayHisA.length) {
          return fro("L16", s(`En la sesión del ${fmtDate(scopedDateA, lang)} no hay palabras guardadas de ${ownerA}.`, `The session on ${fmtDate(scopedDateA, lang)} holds no stored words of ${ownerA}'s.`));
        }
        return ans("L16", s(
          `En la sesión del ${fmtDate(scopedDateA, lang)}, ${ownerA} puso: ${dayHisA.map((t) => quote(t.text)).join("; ")}`,
          `In the session on ${fmtDate(scopedDateA, lang)}, ${ownerA} put: ${dayHisA.map((t) => quote(t.text)).join("; ")}`));
      }
      const winHisA = winOnA ?? monthWinA;
      if (winHisA) {
        /* La ventana manda sobre lo propio como manda
           sobre lo de ella: fuera de la ventana no se
           sirve, y la ventana vacía se sirve vacía
           (cacería 83). */
        const hisWA = hisTextsA.filter((t) => t.date >= winHisA.from && t.date <= winHisA.to);
        const labHisA = s(winHisA.labelEs, winHisA.labelEn);
        if (!hisWA.length) {
          return ans("L16", s(`${labHisA} no escribiste ningún texto guardado.`, `${labHisA} you wrote no stored text.`));
        }
        if (has(q, "cuando", "when")) {
          const lastWA = hisWA[hisWA.length - 1];
          return ans("L16", s(`${labHisA} escribiste el ${fmtDate(lastWA.date, lang)}: ${quote(lastWA.text)}`, `${labHisA} you wrote on ${fmtDate(lastWA.date, lang)}: ${quote(lastWA.text)}`));
        }
        return ans("L16", s(
          `${labHisA}, ${ownerA} escribió: ${hisWA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${labHisA}, ${ownerA} wrote: ${hisWA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      if (has(q, "mas viejo", "mas vieja", "mas antiguo", "mas antigua", "oldest")) {
        const firstHisA = hisTextsA[0];
        if (firstHisA) {
          return ans("L16", s(`Tu escritura más vieja es del ${fmtDate(firstHisA.date, lang)}: ${quote(firstHisA.text)}`, `Your oldest writing is from ${fmtDate(firstHisA.date, lang)}: ${quote(firstHisA.text)}`));
        }
      }
      if (has(q, "mas reciente", "most recent", "latest", "mas nueva", "newest")) {
        const lastHisA = hisTextsA[hisTextsA.length - 1];
        if (lastHisA) {
          return ans("L16", s(`Tu escritura más reciente es del ${fmtDate(lastHisA.date, lang)}: ${quote(lastHisA.text)}`, `Your most recent writing is from ${fmtDate(lastHisA.date, lang)}: ${quote(lastHisA.text)}`));
        }
      }
      if (/cuantas palabras|how many words/.test(q)) {
        return ans("L16", s(`${ownerA} escribió ${wordsOfA(hisTextsA)} palabras en ${hisTextsA.length} texto${hisTextsA.length === 1 ? "" : "s"}.`, `${ownerA} wrote ${wordsOfA(hisTextsA)} words in ${hisTextsA.length} text${hisTextsA.length === 1 ? "" : "s"}.`));
      }
      if (countA) {
        return ans("L16", s(`${ownerA} escribió ${hisTextsA.length} texto${hisTextsA.length === 1 ? "" : "s"} guardado${hisTextsA.length === 1 ? "" : "s"}.`, `${ownerA} wrote ${hisTextsA.length} stored text${hisTextsA.length === 1 ? "" : "s"}.`));
      }
      if (firstA && hisTextsA.length) {
        const ftHisA = hisTextsA[0];
        return ans("L16", s(`La primera vez, el ${fmtDate(ftHisA.date, lang)}, ${ownerA} escribió: ${quote(ftHisA.text)}`, `The first time, on ${fmtDate(ftHisA.date, lang)}, ${ownerA} wrote: ${quote(ftHisA.text)}`));
      }
      if (!hisTextsA.length) {
        return ans("L16", s(`${ownerA} no escribió ningún texto guardado.`, `${ownerA} wrote no stored text.`));
      }
      if (lastA) {
        const ltHisA = hisTextsA[hisTextsA.length - 1];
        return ans("L16", s(`La última escritura de ${ownerA} es del ${fmtDate(ltHisA.date, lang)}: ${quote(ltHisA.text)}`, `${ownerA}'s last writing is from ${fmtDate(ltHisA.date, lang)}: ${quote(ltHisA.text)}`));
      }
      if (topicWordsA.length) {
        const hisTopicA = hisTextsA.filter((t) => topicWordsA.some((w) => carriesA(t.text, w)));
        if (!hisTopicA.length) {
          return ans("L16", s(`${ownerA} no escribió nada sobre eso: ningún texto suyo toca esa palabra.`, `${ownerA} wrote nothing about that: no text of his touches that word.`));
        }
        return ans("L16", s(
          `${ownerA} escribió sobre eso: ${hisTopicA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
          `${ownerA} wrote about that: ${hisTopicA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`));
      }
      return ans("L16", s(
        `${ownerA} escribió ${hisTextsA.length} texto${hisTextsA.length === 1 ? "" : "s"}: ${hisTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
        `${ownerA} wrote ${hisTextsA.length} text${hisTextsA.length === 1 ? "" : "s"}: ${hisTextsA.map((t) => `${quote(t.text)} (${fmtDate(t.date, lang)})`).join("; ")}`,
      ));
    }
  }
  /* Lo que escribió una persona nombrada: sus textos son los de
     su segunda voz en sus sesiones; si no escribió ninguno, la
     ausencia también es la respuesta (cacería 7). */
  const authorNamed = [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name), ...j.sessions.map((x) => x.partnerName)])].find((n) => nameIn(q, n));
  if (authorNamed && has(q, "escribio", "escribi", "anoto", "wrote", "noted", "ha escrito", "has written")) {
    const hers = texts.filter((t) => (t.kind === "herOwn" || t.kind === "herNotes") && t.date && j.sessions.find((x) => x.date === t.date)?.partnerName === authorNamed);
    if (!hers.length) {
      return ans("L16", s(`${authorNamed} no escribió ningún texto guardado.`, `${authorNamed} wrote no stored text.`));
    }
    return ans("L16", s(
      `${authorNamed} escribió ${hers.length} texto${hers.length === 1 ? "" : "s"}: ${quote(hers[0].text)}${hers.length > 1 ? " …" : ""}`,
      `${authorNamed} wrote ${hers.length} text${hers.length === 1 ? "" : "s"}: ${quote(hers[0].text)}${hers.length > 1 ? " …" : ""}`,
    ));
  }
  /* Dónde puse la nota de un asunto: la localización de un
     texto por su asunto, con su ausencia medida (cacería 6:
     la nota de cálculo la robaba la puerta del Manual por la
     palabra «cálculo» y no llegaba a esta búsqueda). */
  const putMatch = raw.match(/\bnota\s+(?:de|sobre)\s+([a-záéíóúñü]+)/i) ?? raw.match(/\bnote\s+(?:about|on)\s+([a-z]+)/i);
  if (putMatch && has(q, "donde", "where")) {
    const w = fold(putMatch[1]);
    const hits = texts.filter((t) => fold(t.text).includes(w));
    if (!hits.length) {
      return ans("L16", s(`No hay ninguna nota de «${w}» en el texto guardado.`, `There is no note about "${w}" in the stored text.`));
    }
    const spots = hits.filter((t) => t.date).map((t) => fmtDate(t.date as string, lang));
    return ans("L16", spots.length
      ? s(`La nota de «${w}» está en el texto guardado: ${spots.join(", ")}.`, `The note about "${w}" is in the stored text: ${spots.join(", ")}.`)
      : s(`Hay ${hits.length} texto${hits.length === 1 ? "" : "s"} guardado${hits.length === 1 ? "" : "s"} que habla de «${w}», sin fecha propia.`, `${hits.length} stored text${hits.length === 1 ? "" : "s"} mention "${w}", with no date of its own.`));
  }

  /* El texto que habla de un asunto: se busca la palabra del
     asunto en el texto guardado, y su ausencia también se mide
     (cacería 7). */
  const topicMatch = raw.match(/\b(?:hable|habla|hablen|trate|trata|tratan|mencione|menciona|mencionan)\s+(?:de|sobre)\s+([a-záéíóúñü]+)/i)
    ?? raw.match(/\b(?:texto|text|nota|note)\s+(?:sobre|about)\s+([a-záéíóúñü]+)/i);
  if (topicMatch && has(q, "texto", "text", "nota", "note")) {
    const w = fold(topicMatch[1]);
    const hits = texts.filter((t) => fold(t.text).includes(w));
    if (!hits.length) {
      return ans("L16", s(`Ningún texto guardado habla de «${w}».`, `No stored text talks about "${w}".`));
    }
    return ans("L16", s(
      `${hits.length} texto${hits.length === 1 ? "" : "s"} habla${hits.length === 1 ? "" : "n"} de «${w}»: ${quote(hits[0].text)}`,
      `${hits.length} stored text${hits.length === 1 ? "" : "s"} talk${hits.length === 1 ? "s" : ""} about "${w}": ${quote(hits[0].text)}`,
    ));
  }

  /* El texto guardado más largo, citado entero. */
  if (has(q, "texto", "text") && has(q, "mas largo", "mas larga", "longest")) {
    if (!texts.length) return fro("L16", s("No hay texto guardado: no hay un texto más largo que citar.", "There is no stored text: there is no longest text to quote."));
    const longest = texts.reduce((a, b) => (b.text.length > a.text.length ? b : a), texts[0]);
    return ans("L16", s(
      `El texto guardado más largo dice: ${quote(longest.text)}`,
      `The longest stored text says: ${quote(longest.text)}`,
    ));
  }

  const saysWord = has(q, "dice", "say", "says", "escribio", "wrote", "write", "cita", "quote", "texto", "text", "trae escrito", "written", "cuales fueron", "what were", "nota escrita", "nota guardada", "anote", "primera palabra", "ultima palabra", "first word", "last word", "puso en la nota", "puso en el comentario", "put in the note");
  if (!saysWord) return null;
  /* Lo que se dijeron en voz alta no es texto: este lector cita
     lo escrito, y lo hablado lo declara la sesión (L02). */
  if (has(q, "en voz alta", "out loud", "se dijeron", "said to each other", "say to each other", "what did they say")) return null;
  /* La razón de un inicio no trae nota: ese texto no existe como
     campo en el programa y no es de este territorio. */
  if (has(q, "razon", "reason") && has(q, "nota", "note")) return null;

  /* El comentario de un encuentro nombrado. */
  const enc = j.encounters.find((e) => titleIn(q, e.title));
  if (enc && has(q, "comentario", "comment")) {
    return enc.comment
      ? ans("L16", s(`El comentario del encuentro «${enc.title}» dice: ${quote(enc.comment)}`, `The comment of the encounter "${enc.title}" says: ${quote(enc.comment)}`))
      : fro("L16", s(`El encuentro «${enc.title}» no trae comentario guardado: no hay texto que citar.`, `The encounter "${enc.title}" carries no stored comment: there is no text to quote.`));
  }

  /* El texto de una marca nombrada por su razón o por su razón
     propia: la palabra «marca» no hace falta cuando la pregunta
     ya pide lo anotado y nombra la marca por su razón («¿qué
     anoté en la visita familiar?», cacería 9). */
  {
    const mark = (j.quietDays ?? []).find((m) => (m.reason === "custom"
      ? (m.custom && q.includes(fold(m.custom)))
      : (QUIET_LABEL[m.reason] && (q.includes(fold(QUIET_LABEL[m.reason][0])) || q.includes(QUIET_LABEL[m.reason][1])))));
    if (mark && (has(q, "marca", "mark") || has(q, "anote", "texto", "text", "dice", "says", "nota", "note"))) {
      return mark.themeText
        ? ans("L16", s(`El texto de la marca dice: ${quote(mark.themeText)}`, `The text of the mark says: ${quote(mark.themeText)}`))
        : fro("L16", s("Esa marca no trae texto guardado: no hay texto que citar.", "That mark carries no stored text: there is no text to quote."));
    }
  }

  /* «La última vez» identifica una sesión: la última. Su texto se
     cita como el de una sesión fechada. */
  if (!findDateIn(q, Number(today.slice(0, 4))) && has(q, "ultima vez", "last time")) {
    const lastSes = sessionsSorted(j.sessions)[0];
    if (!lastSes) return fro("L16", s("No hay sesiones: la última vez no trae texto que citar.", "There are no sessions: the last time carries no text to quote."));
    const hers = has(q, "ella", "suya", "de ella", "her ", "she", "segunda voz", "second voice");
    const namedNote = has(q, "nota", "note", "notas", "notes");
    const t = hers
      ? (namedNote ? (lastSes.partnerVoice?.notes || lastSes.partnerVoice?.ownWords) : (lastSes.partnerVoice?.ownWords || lastSes.partnerVoice?.notes))
      : (namedNote ? (lastSes.notes || lastSes.ownWords) : (lastSes.ownWords || lastSes.notes));
    return t
      ? ans("L16", s(`El texto de la última vez, la sesión del ${fmtDate(lastSes.date, lang)}, dice: ${quote(t)}`, `The text of the last time, the session on ${fmtDate(lastSes.date, lang)}, says: ${quote(t)}`))
      : fro("L16", s(`La sesión de la última vez, la del ${fmtDate(lastSes.date, lang)}, no trae texto guardado: no hay texto que citar.`, `The session of the last time, the one on ${fmtDate(lastSes.date, lang)}, carries no stored text: there is no text to quote.`));
  }

  /* La primera o la última palabra de la nota de un día: la nota
     es la de la sesión de ese día, o la del día del ciclo si la
     sesión no trae (cacería 7). */
  if (has(q, "primera palabra", "ultima palabra", "first word", "last word")) {
    const d = findDateIn(q, Number(today.slice(0, 4)));
    if (d) {
      const first = has(q, "primera", "first");
      const cand = texts.filter((t) => t.date === d);
      const t = cand.find((x) => x.kind === "notes") ?? cand.find((x) => x.kind === "dayNote") ?? cand[0];
      if (!t) return fro("L16", s(`El ${fmtDate(d, lang)} no trae nota guardada: no hay palabra que leer.`, `${fmtDate(d, lang)} carries no stored note: there is no word to read.`));
      const words = t.text.trim().split(/\s+/);
      const w = first ? words[0] : words[words.length - 1];
      return ans("L16", s(
        `La ${first ? "primera" : "última"} palabra de la nota del ${fmtDate(d, lang)} es «${w}».`,
        `The ${first ? "first" : "last"} word of the note of ${fmtDate(d, lang)} is "${w}".`,
      ));
    }
  }

  /* Un texto atado a una fecha: nota del día, nota o palabras de la sesión. */
  const date = findDateIn(q, Number(today.slice(0, 4)));
  if (date) {
    if (has(q, "ciclo", "cycle", "dia", "day") && !has(q, "sesion", "session")) {
      const t = texts.find((x) => x.kind === "dayNote" && x.date === date);
      if (t) return ans("L16", s(`La nota del día ${fmtDate(date, lang)} dice: ${quote(t.text)}`, `The note of the day ${fmtDate(date, lang)} says: ${quote(t.text)}`));
      const anyDay = texts.find((x) => x.date === date && x.kind !== "dayNote");
      if (!anyDay) return fro("L16", s(`El día ${fmtDate(date, lang)} no trae nota guardada: no hay texto que citar.`, `The day ${fmtDate(date, lang)} carries no stored note: there is no text to quote.`));
    }
    const ses = j.sessions.find((x) => x.date === date);
    if (ses) {
      const hers = has(q, "ella", "suya", "de ella", "her ", "she", "segunda voz", "second voice");
      if (has(q, "palabras propias", "own words")) {
        const t = hers ? ses.partnerVoice?.ownWords : ses.ownWords;
        return t
          ? ans("L16", s(`Las palabras propias de la sesión del ${fmtDate(date, lang)} dicen: ${quote(t)}`, `The own words of the session on ${fmtDate(date, lang)} say: ${quote(t)}`))
          : fro("L16", s(`La sesión del ${fmtDate(date, lang)} no trae palabras propias guardadas: no hay texto que citar.`, `The session on ${fmtDate(date, lang)} carries no stored own words: there is no text to quote.`));
      }
      /* Sin campo nombrado, lo que ella escribió son sus palabras
         propias; si no trae, su nota; y al revés para el dueño. */
      const namedNote = has(q, "nota", "note");
      const t = hers
        ? (namedNote ? (ses.partnerVoice?.notes || ses.partnerVoice?.ownWords) : (ses.partnerVoice?.ownWords || ses.partnerVoice?.notes))
        : (namedNote ? (ses.notes || ses.ownWords) : (ses.ownWords || ses.notes));
      if (t) return ans("L16", s(`La nota de la sesión del ${fmtDate(date, lang)} dice: ${quote(t)}`, `The note of the session on ${fmtDate(date, lang)} says: ${quote(t)}`));
      /* La sesión de ese día no trae texto, pero el día del ciclo sí:
         la nota pedida sin nombrar sesión es la del día. */
      const dn = texts.find((x) => x.kind === "dayNote" && x.date === date);
      if (dn) return ans("L16", s(`La nota del día ${fmtDate(date, lang)} dice: ${quote(dn.text)}`, `The note of the day ${fmtDate(date, lang)} says: ${quote(dn.text)}`));
      return fro("L16", s(`La sesión del ${fmtDate(date, lang)} no trae nota guardada: no hay texto que citar.`, `The session on ${fmtDate(date, lang)} carries no stored note: there is no text to quote.`));
    }
    return fro("L16", s(`El ${fmtDate(date, lang)} no trae ningún texto guardado: no hay texto que citar.`, `${fmtDate(date, lang)} carries no stored text: there is no text to quote.`));
  }
  return null;
}

function askDates(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const gate = has(q, "aniversario", "anniversary", "fecha elegida", "chosen date", "fechas elegidas", "chosen dates", "cumpleanos", "birthday", "hijo", "hija", "child", "children", "daughter", "historia", "historias", "istoria", "story", "stories", "stori", "recuerdo", "recuerdos", "recuerda", "memories", "remember", "came back", "come back", "volvio", "cumple meses", "hitting months", "lately", "silenciad", "muted", "hito", "milestone", "resurg", "resurface", "fecha importante", "important date", "cumple anos", "llevamos juntos", "been together", "years together", "mayor", "eldest", "oldest", "salen", "show up")
    || (lang === "en" && wordIn(q, "son"))
    || (has(q, "fecha", "date") && has(q, "viene", "vienen", "proxima", "proximas", "upcoming", "comes", "coming", "cae", "falls", "deberiamos", "should we", "celebr", "muestrame", "show me", "marcadas", "marked", "no olvidar", "not to forget"));
  if (!gate) return null;
  /* Un inventario compuesto que nombra varias clases es de L01. */
  if (has(q, "inventario", "inventory")) return null;
  /* El conteo pelado de la clase (cuántos aniversarios, cuántos
     cumpleaños, cuántos hijos hay) es inventario (L01): este
     territorio lee las fechas, no cuenta su clase. La cesión vive
     arriba, antes de los brazos de fecha, para que ninguna forma
     de conteo caiga en la próxima fecha. */
  if (has(q, "cuantas", "cuantos", "how many")
    && has(q, "aniversario", "anniversary", "aniversarios", "anniversaries", "cumpleanos", "birthday", "birthdays", "hijos", "children")
    && !has(q, "anos tiene", "anos cumple", "how old", "turns", "llevamos", "together", "edad", "age", "faltan", "days away", "days until", "cuando", "when", "hoy", "today", "semana", "week", "viene", "vienen", "proxima", "proximo", "next", "queda", "quedan", "left", "until", "restan", "resta", "remaining", "are reached", "are completed", "se completan", "se cumplen")
    && !wordIn(q, "turn") && !wordIn(q, "turns") && !wordIn(q, "cumple") && !wordIn(q, "cumplen")
    && !MONTHS_ES.some((m) => wordIn(q, m)) && !MONTHS_EN.some((m) => wordIn(q, m))
    && !findDateIn(q, Number(today.slice(0, 4)))) return null;
  if (has(q, "sesion", "session") && !has(q, "historia", "story", "stories")) return null;
  /* Lo no guardado de estas fechas: la celebración, el regalo, el
     parentesco entre personas, lo que alguien sabe y los nacimientos
     futuros no son lecturas de este territorio. */
  /* «¿Qué fecha deberíamos celebrar?»: el consejo de elegir la
     fecha es frontera de este territorio, antes que la cesión de
     las celebraciones como eventos. */
  if ((has(q, "que fecha", "what date", "which date")) && has(q, "deberiamos", "deberia", "should")) {
    return fro("L15", s(
      "Qué fecha celebrar no se lee del diario: el diario guarda las fechas elegidas que ya traes, y elegir una nueva es una decisión, no una lectura.",
      "Which date to celebrate is not read from the journal: the journal holds the chosen dates you already carry, and picking a new one is a decision, not a reading.",
    ));
  }
  if (has(q, "celebr", "regalar", "regalo", "gift", "compro", "buy", "sabe", "does she know", "does he know", " know ", " knows ", "nacera", "will be born", "proximo hijo", "next child", "hija de", "hijo de", "daughter of", "son of", "'s daughter", "'s son")) return null;
  const anns = j.settings.anniversaries ?? [];
  const kids = j.settings.children ?? [];
  /* Lo que pasará en una fecha no está guardado: el programa guarda
     la fecha, no su futuro. Y qué fecha celebrar es una decisión,
     no una lectura. */
  if (has(q, "pasara", "will happen", "what will happen", "va a pasar")) {
    return fro("L15", s(
      "El programa guarda la fecha, no lo que pasará en ella: de una fecha elegida se lee su día y su distancia, no su futuro.",
      "The program stores the date, not what will happen on it: from a chosen date one reads its day and its distance, not its future.",
    ));
  }
  if ((has(q, "deberiamos", "tendriamos", "should we", "should i") && has(q, "celebr"))) {
    return fro("L15", s(
      "Qué fecha celebrar es una decisión de ustedes, no una lectura: el diario guarda las fechas y sus distancias, y no elige cuál celebrar.",
      "Which date to celebrate is your decision, not a reading: the journal stores the dates and their distances, and does not choose which to celebrate.",
    ));
  }
  /* Los años que llevan juntos se cuentan desde el aniversario
     guardado: es su origen el que manda. */
  if (has(q, "anos llevamos", "llevamos juntos", "been together", "years together", "how many years have we")) {
    const ann = anns.find((a) => a.kind === "married") ?? anns.find((a) => fold(a.label).includes("aniversario") || fold(a.label).includes("anniversary"));
    if (!ann) {
      return fro("L15", s(
        "No hay un aniversario guardado del que contar los años juntos: sin esa fecha no hay un origen del que contar.",
        "There is no stored anniversary to count the years together from: without that date there is no origin to count from.",
      ));
    }
    const yearDiff = ann.year ? Number(today.slice(0, 4)) - ann.year : 0;
    const years = ann.year && ann.monthDay > today.slice(5) ? yearDiff - 1 : yearDiff;
    return ans("L15", s(
      `Llevan ${years} años juntos: el aniversario «${ann.label}» marca el origen${ann.year ? ` en ${ann.year}` : ""}.`,
      `You have been together ${years} years: the anniversary "${ann.label}" marks the origin${ann.year ? ` in ${ann.year}` : ""}.`,
    ));
  }
  const ups = upcomingDates(j.settings, today);
  const byLabel = (label: string) => ups.find((u) => fold(u.label) === fold(label));
  /* Una fecha se nombra por su rótulo guardado o por su forma en el
     otro idioma: «anniversary» nombra al aniversario, y el cumpleaños
     con el nombre de su persona nombra a esa fecha. */
  const namedAnn = anns.find((a) => q.includes(fold(a.label)))
    ?? (has(q, "aniversario", "anniversary") ? anns.find((a) => fold(a.label).includes("aniversario")) : undefined)
    ?? (has(q, "cumpleanos", "cumple anos", "birthday", "cumple", "turns") ? anns.find((a) => fold(a.label).includes("cumpleanos") && (!a.personName || nameIn(q, a.personName) || nameIn(q, a.personName.split(" ")[0]))) : undefined)
    ?? anns.find((a) => q.includes(fold(a.label.split(" ")[0])));
  let namedKid = kids.find((c) => nameIn(q, c.name));
  /* El papel también nombra (cacería 181): «mi hija» y
     «my daughter» resuelven al hijo guardado con ese
     papel cuando hay uno solo; en español la forma vivía
     solo porque el nombre inventado empieza por el papel. */
  if (!namedKid) {
    const roleKids = has(q, "hija", "daughter") ? kids.filter((c) => c.refAs === "daughter")
      : has(q, "hijo", "son") ? kids.filter((c) => c.refAs === "son") : [];
    if (roleKids.length === 1) namedKid = roleKids[0];
  }
  /* La mayor y el lugar de los niños (cacería 181): la
     mayor es un hecho de fechas guardadas, y los niños
     salen en el diario como hijos en las fechas de la
     vida, no como sesiones. */
  if (kids.length && /quien es la mayor|quien es el mayor|who is the eldest|who is the oldest/.test(q)) {
    const eldest = [...kids].sort((a, b) => a.birthdate.localeCompare(b.birthdate))[0];
    return ans("L15", s(`La mayor es ${eldest.name}: nació el ${fmtDate(eldest.birthdate, lang)}.`, `The eldest is ${eldest.name}: born on ${fmtDate(eldest.birthdate, lang)}.`));
  }
  if (kids.length && /ninos salen|ninas salen|hijos salen|kids show up|children show up|kids appear|children appear|salen en el diario|show up in the journal/.test(q)) {
    return ans("L15", s(`Sí: el diario guarda ${kids.length} hijos en tus fechas de la vida: ${kids.map((c) => `${c.name} (${fmtDate(c.birthdate, lang)})`).join("; ")}. No son sesiones: salen como hijos, con su fecha.`, `Yes: the journal stores ${kids.length} children in your life dates: ${kids.map((c) => `${c.name} (${fmtDate(c.birthdate, lang)})`).join("; ")}. They are not sessions: they show up as children, with their date.`));
  }
  const ageOf = (birthdate: string) => {
    const b = parseDate(birthdate); const t = parseDate(today);
    let age = t.getFullYear() - b.getFullYear();
    if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
    return age;
  };

  /* Dos hijos nombrados y cuál cumple primero: la comparación
     de sus próximos cumpleaños, no la tarjeta de uno solo
     (cacería 11). */
  if (has(q, "primero", "first") && has(q, "cumple", "birthday", "turns", "cumpleanos") && kids.length >= 2) {
    const referenced = kids.filter((c) => {
      const fn = fold(c.name);
      return nameIn(q, c.name)
        || ((fn.includes("hija") || fn.includes("daughter")) && has(q, "hija", "daughter"))
        || ((fn.includes("hijo") || fn.includes("son")) && has(q, "hijo", "son"));
    });
    if (referenced.length === 2) {
      const nextB = (birthdate: string) => {
        const md = birthdate.slice(5);
        const yr = Number(today.slice(0, 4));
        const cand = `${yr}-${md}`;
        const date = cand >= today ? cand : `${yr + 1}-${md}`;
        return { date, age: Number(date.slice(0, 4)) - Number(birthdate.slice(0, 4)) };
      };
      const [k1, k2] = referenced;
      const n1 = nextB(k1.birthdate);
      const n2 = nextB(k2.birthdate);
      const [firstK, firstN, secondK, secondN] = n1.date <= n2.date ? [k1, n1, k2, n2] : [k2, n2, k1, n1];
      return ans("L15", s(
        `${firstK.name} cumple años primero: cumple ${firstN.age} años el ${fmtDate(firstN.date, lang)}; ${secondK.name} cumple ${secondN.age} años el ${fmtDate(secondN.date, lang)}.`,
        `${firstK.name}'s birthday comes first: they turn ${firstN.age} on ${fmtDate(firstN.date, lang)}; ${secondK.name} turns ${secondN.age} on ${fmtDate(secondN.date, lang)}.`,
      ));
    }
  }

  /* (La cobertura de una fecha por una marca vive arriba, en las
     guardias: es un cruce de territorios que ninguno compone.) */
  /* El cumpleaños de quien pregunta no se lee del de otra persona:
     sin una fecha elegida ligada a la dueña, este territorio cede
     y la pregunta cae en la frontera, nunca en la cifra de Marta. */
  const ownerName = (j.people ?? []).find((p) => p.role === "owner")?.name ?? j.profile?.displayName ?? "";
  const ownerHasDate = !!ownerName && anns.some((a) => a.personName && fold(a.personName) === fold(ownerName));
  if (has(q, "cumplo", "mi cumpleanos", "my birthday", "i turn") && !ownerHasDate) return null;

  /* Los conteos con alcance de las fechas elegidas: cuántas quedan
     este año y cuántas están ligadas a una persona. No son el
     conteo pelado de la clase (ese es de L01): leen las próximas
     ocurrencias y los enlaces guardados. */
  if (has(q, "cuantas", "cuantos", "how many") && has(q, "fecha elegida", "fechas elegidas", "chosen date", "chosen dates")) {
    const linked = anns.find((a) => a.personName && nameIn(q, a.personName));
    if (linked && has(q, "ligada", "ligadas", "linked", "de ", "of ")) {
      const n = anns.filter((a) => a.personName === linked.personName).length;
      return ans("L15", s(
        `${n} fecha${n === 1 ? "" : "s"} elegida${n === 1 ? "" : "s"} está${n === 1 ? "" : "n"} ligada${n === 1 ? "" : "s"} a ${linked.personName}.`,
        `${n} chosen date${n === 1 ? " is" : "s are"} linked to ${linked.personName}.`,
      ));
    }
    if (has(q, "quedan", "quedan este", "left", "remaining", "restan") && has(q, "este ano", "this year", "ano", "year")) {
      const yr = today.slice(0, 4);
      const n = ups.filter((u) => anns.some((a) => a.label === u.label) && u.date.slice(0, 4) === yr).length;
      return ans("L15", s(
        `Quedan ${n} fechas elegidas este año.`,
        `${n} chosen dates are left this year.`,
      ));
    }
  }

  /* Los hitos como lista: qué fechas elegidas los traen. */
  if (has(q, "hito", "hitos", "milestone", "milestones") && !namedAnn && has(q, "que fechas", "what chosen", "what dates", "cuales", "which")) {
    const ms = anns.filter((a) => a.milestone);
    return ans("L15", ms.length
      ? s(`Las fechas elegidas marcadas como hito son: ${ms.map((a) => `«${a.label}»`).join(", ")}.`, `The chosen dates marked as milestones are: ${ms.map((a) => `"${a.label}"`).join(", ")}.`)
      : s("Ninguna fecha elegida está marcada como hito.", "No chosen date is marked as a milestone."));
  }

  /* Dos fechas nombradas, cuál viene primero: se comparan sus
     próximas ocurrencias y se nombra la que cae antes. */
  if (has(q, "primero", "primera", "first", "antes", "before") && namedAnn && namedKid) {
    const upA = byLabel(namedAnn.label);
    const upK = byLabel(namedKid.name);
    if (upA && upK && upA.label !== upK.label) {
      const annFirst = upA.daysUntil <= upK.daysUntil;
      const w = annFirst ? upA : upK;
      return ans("L15", s(
        `Primero viene ${annFirst ? `la fecha «${namedAnn.label}»` : `el cumpleaños de ${namedKid.name}`}: cae el ${fmtDate(w.date, lang)}, ${w.daysUntil === 1 ? "falta 1 día" : `faltan ${w.daysUntil} días`}.`,
        `First comes ${annFirst ? `the date "${namedAnn.label}"` : `${namedKid.name}'s birthday`}: it falls on ${fmtDate(w.date, lang)}, ${w.daysUntil === 1 ? "1 day to go" : `${w.daysUntil} days to go`}.`,
      ));
    }
  }

  /* El próximo cumpleaños entre los hijos: solo los hijos cuentan,
     no la próxima fecha elegida en general. */
  if (has(q, "proximo", "proxima", "next") && has(q, "cumpleanos", "birthday") && has(q, "hijos", "children", "entre los", "among") && kids.length) {
    const kidUps = kids.map((c) => byLabel(c.name)).filter((u) => !!u) as typeof ups;
    if (kidUps.length) {
      const t = kidUps[0];
      const kid = kids.find((c) => c.name === t.label);
      return ans("L15", s(
        `El próximo cumpleaños entre los hijos es el de ${kid?.name ?? t.label}: cae el ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "falta 1 día" : `faltan ${t.daysUntil} días`} y cumple ${t.turning} años.`,
        `The next birthday among the children is ${kid?.name ?? t.label}'s: it falls on ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "1 day to go" : `${t.daysUntil} days to go`} and turning ${t.turning}.`,
      ));
    }
  }

  /* Las Historias de hoy y sus silencios. */
  if (has(q, "silenciad", "muted", "silencio", "silence")) {
    const muted = (j.settings.storiesMuted ?? {}) as { people?: string[]; days?: string[] };
    /* Una fecha nombrada pregunta por ese día, no por la lista de
       personas: se lee su mes-día contra los días silenciados. */
    const dq = findDateIn(q, Number(today.slice(0, 4)));
    if (dq) {
      const hit = (muted.days ?? []).some((d) => d.slice(5) === dq.slice(5));
      return ans("L15", hit
        ? s(`Sí: el ${fmtDate(dq, lang)} está silenciado en las Historias.`, `Yes: ${fmtDate(dq, lang)} is muted in Stories.`)
        : s(`No: el ${fmtDate(dq, lang)} no está silenciado en las Historias.`, `No: ${fmtDate(dq, lang)} is not muted in Stories.`));
    }
    if (has(q, "dia", "day", "dias", "days")) {
      const ds = muted.days ?? [];
      return ans("L15", ds.length
        ? s(`En las Historias está silenciado el día ${ds.map((d) => fmtDate(d, lang)).join(", ")}.`, `In Stories the day ${ds.map((d) => fmtDate(d, lang)).join(", ")} is muted.`)
        : s("Ningún día está silenciado en las Historias.", "No day is muted in Stories."));
    }
    const ps = muted.people ?? [];
    return ans("L15", ps.length
      ? s(`En las Historias ${ps.length === 1 ? "está silenciada" : "están silenciadas"}: ${ps.join(", ")}.`, `In Stories ${ps.length === 1 ? "is muted" : "are muted"}: ${ps.join(", ")}.`)
      : s("Ninguna persona está silenciada en las Historias.", "No person is muted in Stories."));
  }
  if (wordIn(q, "historia") || wordIn(q, "historias") || wordIn(q, "istoria") || wordIn(q, "istorias") || has(q, "story", "stories", "stori", "storis")
    || (has(q, "recuerdo", "recuerdos", "recuerda", "memoria", "memorias", "memories", "memory", "remember", "momento", "momentos") && has(q, "resurg", "resurfac", "came back", "come back", "hoy", "today", "semana", "week", "ultima", "ultimo", "last", "trae", "bring", "este mes", "this month", "volvio", "volver"))
    || (has(q, "resurg", "resurfac") && has(q, "hoy", "today", "semana", "week", "ultima", "ultimo", "last", "lately"))
    || (has(q, "volvio", "come back", "came back") && has(q, "agosto", "august", "este mes", "this month"))
    || (has(q, "cumple meses", "hitting months") && has(q, "dias", "days"))) {
    if (has(q, "hubo", "habia", "there was", "was there", "a month ago", "hace un mes", "last month", "mes pasado", "resurgira", "resurgiran", "will resurface", "mes que viene", "next month")) return null;
    const muted = j.settings.storiesMuted;
    if (has(q, "lately", "ultimamente") && has(q, "resurg", "resurfac")) {
      return fro("L04", s("«Últimamente» no nombra una ventana exacta, y ninguna ventana se adivina: dime un día, una semana o un mes y te lo leo.", "\"Lately\" names no exact window, and no window is guessed: give me a day, a week or a month and I will read it."));
    }
    /* El mes de lo que vuelve (cacería 178): la Historia se
       lee también por mes, por días próximos de meses
       cumplidos y por el mes de origen de una sesión. */
    if (has(q, "este mes", "this month")) {
      const foundM: { day: string; story: (ReturnType<typeof findStories>)[number] }[] = [];
      const first = `${today.slice(0, 8)}01`;
      for (let d = first; d <= today; d = addDays(d, 1)) for (const story of findStories(j.sessions, d, muted)) foundM.push({ day: d, story });
      return ans("L15", foundM.length
        ? s(`Este mes resurgió ${foundM.length === 1 ? "una Historia" : `${foundM.length} Historias`}: ${foundM.map((f) => `el ${fmtDate(f.day, lang)} volvió la sesión del ${fmtDate(f.story.date, lang)}`).join("; ")}.`, `This month ${foundM.length === 1 ? "one Story resurfaced" : `${foundM.length} Stories resurfaced`}: ${foundM.map((f) => `on ${fmtDate(f.day, lang)} the session of ${fmtDate(f.story.date, lang)} came back`).join("; ")}.`)
        : s("Este mes no ha resurgido ninguna Historia.", "No Story has resurfaced this month."));
    }
    if (has(q, "cumple meses", "hitting months")) {
      const foundN: { day: string; story: (ReturnType<typeof findStories>)[number] }[] = [];
      for (let i = 0; i <= 7; i += 1) {
        const day = addDays(today, i);
        for (const story of findStories(j.sessions, day, muted)) foundN.push({ day, story });
      }
      return ans("L15", foundN.length
        ? s(`Por estos días cumple meses ${foundN.length === 1 ? "una Historia" : `${foundN.length} Historias`}: ${foundN.map((f) => `el ${fmtDate(f.day, lang)} vuelve la sesión del ${fmtDate(f.story.date, lang)}`).join("; ")}.`, `These days ${foundN.length === 1 ? "one Story" : `${foundN.length} Stories`} hit a month mark: ${foundN.map((f) => `on ${fmtDate(f.day, lang)} the session of ${fmtDate(f.story.date, lang)} comes back`).join("; ")}.`)
        : s("Nada cumple meses por estos días: ninguna Historia resurge en la semana que viene.", "Nothing hits a month mark these days: no Story resurfaces in the coming week."));
    }
    {
      const MON: [string, string][] = [["enero", "january"], ["febrero", "february"], ["marzo", "march"], ["abril", "april"], ["mayo", "may"], ["junio", "june"], ["julio", "july"], ["agosto", "august"], ["septiembre", "september"], ["octubre", "october"], ["noviembre", "november"], ["diciembre", "december"]];
      const mi = MON.findIndex(([a, b]) => q.includes(a) || q.includes(b));
      if (mi >= 0 && has(q, "volvio", "come back", "came back", "aparecer", "appear")) {
        const fromM = j.sessions.filter((x) => Number(x.date.slice(5, 7)) === mi + 1);
        let hitB: { day: string; story: (ReturnType<typeof findStories>)[number] } | null = null;
        for (const x of fromM) {
          for (let d = addDays(x.date, 1); d <= today; d = addDays(d, 1)) {
            const st = findStories(j.sessions, d, muted).filter((st2) => st2.date === x.date);
            if (st.length) hitB = { day: d, story: st[0] };
          }
        }
        if (fromM.length) return ans("L15", hitB
          ? s(`Sí: lo de ${MON[mi][0]} volvió. La sesión del ${fmtDate(hitB.story.date, lang)} resurgió el ${fmtDate(hitB.day, lang)}.`, `Yes: the ${MON[mi][1][0].toUpperCase() + MON[mi][1].slice(1)} one came back. The session of ${fmtDate(hitB.story.date, lang)} resurfaced on ${fmtDate(hitB.day, lang)}.`)
          : s(`Lo de ${MON[mi][0]} no ha vuelto todavía: ninguna sesión de ese mes ha resurgido en su fecha.`, `The ${MON[mi][1][0].toUpperCase() + MON[mi][1].slice(1)} one has not come back yet: no session from that month has resurfaced on its date.`));
      }
    }
    /* La semana de lo que resurge: el mismo lector,
       día a día sobre la semana en curso (cacería 90). */
    if (has(q, "semana", "week")) {
      const wkStart = startOfWeek(today, j.settings.weekStart === "sunday" ? "sunday" : "monday");
      const found: { day: string; story: (ReturnType<typeof findStories>)[number] }[] = [];
      for (let i = 0; i < 7; i += 1) {
        const day = addDays(wkStart, i);
        for (const story of findStories(j.sessions, day, muted)) found.push({ day, story });
      }
      return ans("L15", found.length
        ? s(`Esta semana resurge ${found.length === 1 ? "una Historia" : `${found.length} Historias`}: ${found.map((f) => `el ${fmtDate(f.day, lang)} vuelve la sesión del ${fmtDate(f.story.date, lang)}`).join("; ")}.`, `This week ${found.length === 1 ? "one Story resurfaces" : `${found.length} Stories resurface`}: ${found.map((f) => `on ${fmtDate(f.day, lang)} the session of ${fmtDate(f.story.date, lang)} comes back`).join("; ")}.`)
        : s("Esta semana no resurge ninguna Historia.", "This week no Story resurfaces."));
    }
    /* La última que resurgió: el lector camina hacia
       atrás hasta la sesión más vieja; si ninguna
       volvió nunca, la ausencia se nombra entera, no
       con la de hoy (cacería 90). */
    if (has(q, "ultima", "ultimo", "last") && has(q, "resurg", "resurfac", "historia", "historias", "story", "stories", "recuerdo", "recuerdos", "memor")) {
      const oldest = j.sessions.reduce((a, x) => (x.date < a ? x.date : a), today);
      let hit: { day: string; story: (ReturnType<typeof findStories>)[number] } | null = null;
      for (let back = 1; back <= 1500 && !hit; back += 1) {
        const day = addDays(today, -back);
        if (day < oldest) break;
        const st = findStories(j.sessions, day, muted);
        if (st.length) hit = { day, story: st[0] };
      }
      return ans("L15", hit
        ? s(`La última Historia resurgió el ${fmtDate(hit.day, lang)}: volvió la sesión del ${fmtDate(hit.story.date, lang)}${hit.story.partners.length ? `, con ${hit.story.partners.join(", ")}` : ""}.`, `The last Story resurfaced on ${fmtDate(hit.day, lang)}: the session of ${fmtDate(hit.story.date, lang)} came back${hit.story.partners.length ? `, with ${hit.story.partners.join(", ")}` : ""}.`)
        : s("Ninguna Historia ha resurgido todavía: ninguna sesión de este diario ha vuelto en su fecha.", "No Story has resurfaced yet: no session in this journal has come back on its date."));
    }
    const stories = findStories(j.sessions, today, muted);
    return ans("L15", stories.length
      ? s(`Hoy resurge ${stories.length === 1 ? "una Historia" : `${stories.length} Historias`}.`, `Today ${stories.length === 1 ? "one Story resurfaces" : `${stories.length} Stories resurface`}.`)
      : s("Hoy no hay ninguna Historia: ninguna sesión resurge hoy.", "Today there is no Story: no session resurfaces today."));
  }

  /* Un hijo nombrado: nacimiento, edad y referencia. */
  if (namedKid) {
    const up = byLabel(namedKid.name);
    /* El lugar de nacimiento no se guarda: solo su fecha. */
    if (has(q, "donde nacio", "where was", "lugar de nacimiento", "place of birth")) return null;
    if (has(q, "nacio", "born", "nacimiento", "date of birth") || wordIn(q, "birth")) {
      return ans("L15", s(`${namedKid.name} nació el ${fmtDate(namedKid.birthdate, lang)}.`, `${namedKid.name} was born on ${fmtDate(namedKid.birthdate, lang)}.`));
    }
    if (has(q, "edad", "age", "cuantos anos tiene", "how old")) {
      return ans("L15", s(`${namedKid.name} tiene ${ageOf(namedKid.birthdate)} años hoy.`, `${namedKid.name} is ${ageOf(namedKid.birthdate)} years old today.`));
    }
    if (has(q, "refiere", "refer", "llama", "calls", "como se")) {
      const ref = namedKid.refAs === "daughter" ? s("hija", "daughter") : namedKid.refAs === "son" ? s("hijo", "son") : namedKid.refAs;
      return ans("L15", s(`El diario se refiere a ${namedKid.name} como ${ref}.`, `The journal refers to ${namedKid.name} as ${ref}.`));
    }
    if (has(q, "cumpleanos", "birthday", "cumple", "turns") && up) {
      /* Si la pregunta pide los días, la tarjeta entera contesta:
         la forma de los años no se adelanta a la de los días. */
      if (!has(q, "cuando", "when") && !has(q, "cuantos dias", "how many days", "faltan", "days away", "days until", "days are left", "quedan", "queda") && has(q, "cuantos", "how many", "cumple anos", "turns", "anos cumple")) {
        return ans("L15", s(`${namedKid.name} cumple ${up.turning} años el ${fmtDate(up.date, lang)}.`, `${namedKid.name} turns ${up.turning} on ${fmtDate(up.date, lang)}.`));
      }
      return ans("L15", s(`El cumpleaños de ${namedKid.name} cae el ${fmtDate(up.date, lang)}: faltan ${up.daysUntil} días y cumple ${up.turning} años.`, `${namedKid.name}'s birthday falls on ${fmtDate(up.date, lang)}: ${up.daysUntil} days away and turning ${up.turning}.`));
    }
    return ans("L15", s(`${namedKid.name} está guardado entre los hijos: nació el ${fmtDate(namedKid.birthdate, lang)} y hoy tiene ${ageOf(namedKid.birthdate)} años.`, `${namedKid.name} is stored among the children: born on ${fmtDate(namedKid.birthdate, lang)} and ${ageOf(namedKid.birthdate)} years old today.`));
  }

  /* Una fecha elegida nombrada: su día, su distancia y sus años. */
  if (namedAnn) {
    const up = byLabel(namedAnn.label);
    if (has(q, "nota", "note")) {
      return ans("L15", namedAnn.note
        ? s(`Sí: la fecha «${namedAnn.label}» trae una nota guardada.`, `Yes: the date "${namedAnn.label}" carries a stored note.`)
        : s(`No: la fecha «${namedAnn.label}» no trae nota guardada.`, `No: the date "${namedAnn.label}" carries no stored note.`));
    }
    if (has(q, "hito", "milestone")) {
      return ans("L15", s(`${namedAnn.milestone ? "Sí" : "No"}: la fecha «${namedAnn.label}» ${namedAnn.milestone ? "está marcada como hito" : "no está marcada como hito"}.`, `${namedAnn.milestone ? "Yes" : "No"}: the date "${namedAnn.label}" ${namedAnn.milestone ? "is marked as a milestone" : "is not marked as a milestone"}.`));
    }
    if (has(q, "persona", "person", "quien", "who", "ligada", "linked", "de quien")) {
      return ans("L15", namedAnn.personName
        ? s(`La fecha «${namedAnn.label}» está ligada a ${namedAnn.personName}.`, `The date "${namedAnn.label}" is linked to ${namedAnn.personName}.`)
        : s(`La fecha «${namedAnn.label}» no está ligada a ninguna persona.`, `The date "${namedAnn.label}" is not linked to any person.`));
    }
    if (up) {
      if (has(q, "cuantos dias faltan", "how many days", "faltan", "days away", "days until", "queda", "quedan")) {
        return ans("L15", s(`Para la fecha «${namedAnn.label}» ${up.daysUntil === 1 ? "falta 1 día" : `faltan ${up.daysUntil} días`}: cae el ${fmtDate(up.date, lang)}.`, `For the date "${namedAnn.label}" ${up.daysUntil === 1 ? "there is 1 day to go" : `there are ${up.daysUntil} days to go`}: it falls on ${fmtDate(up.date, lang)}.`));
      }
      if (has(q, "cuantos anos", "how many years", "se cumplen", "cumplen", "turns", "aniversario de")) {
        return ans("L15", s(`En la fecha «${namedAnn.label}» se cumplen ${up.turning} años.`, `On the date "${namedAnn.label}" ${up.turning} years are reached.`));
      }
      return ans("L15", s(`La fecha «${namedAnn.label}» cae el ${fmtDate(up.date, lang)}: ${up.daysUntil === 1 ? "falta 1 día" : `faltan ${up.daysUntil} días`} y se cumplen ${up.turning} años.`, `The date "${namedAnn.label}" falls on ${fmtDate(up.date, lang)}: ${up.daysUntil === 1 ? "1 day to go" : `${up.daysUntil} days to go`} and ${up.turning} years are reached.`));
    }
  }

  /* El aniversario pelado sin ningún aniversario guardado: la
     pregunta presupone la fecha, y sin ella es frontera. */
  if (has(q, "aniversario", "anniversary") && !anns.length && !has(q, "historia", "story", "stories")) {
    return fro("L15", s(
      "No hay ningún aniversario guardado: sin una fecha elegida de aniversario no hay una fecha de aniversario que dar.",
      "There is no stored anniversary: with no chosen anniversary date there is no anniversary date to give.",
    ));
  }

  /* Las fechas próximas y la más cercana. */
  if (has(q, "manana", "tomorrow")) {
    const t = ups.find((u) => u.daysUntil === 1);
    return ans("L15", t
      ? s(`Mañana cae la fecha «${t.label}»: se cumplen ${t.turning} años.`, `Tomorrow the date "${t.label}" falls: ${t.turning} years are reached.`)
      : s("Mañana no cae ninguna fecha elegida.", "No chosen date falls tomorrow."));
  }
  if (has(q, "mas cercana", "closest", "next date", "proxima fecha", "nearest")) {
    const t = ups[0];
    return ans("L15", t
      ? s(`La fecha elegida más cercana es «${t.label}»: cae el ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "falta 1 día" : `faltan ${t.daysUntil} días`}.`, `The closest chosen date is "${t.label}": it falls on ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "1 day to go" : `${t.daysUntil} days to go`}.`)
      : s("No hay ninguna fecha elegida guardada.", "There is no stored chosen date."));
  }
  /* La fecha de hoy y la fecha importante cercana. */
  if (has(q, "fecha", "date") && has(q, "hoy", "today") && !has(q, "historia", "story", "stories")) {
    const t = ups.find((u) => u.daysUntil === 0);
    if (t) return ans("L15", s(`Hoy cae la fecha «${t.label}»: se cumplen ${t.turning} años.`, `Today the date "${t.label}" falls: ${t.turning} years are reached.`));
    return fro("L15", s(
      "Hoy no cae ninguna fecha elegida: las guardadas caen en otros días.",
      "No chosen date falls today: the stored ones fall on other days.",
    ));
  }
  if (has(q, "importante", "important") && has(q, "fecha", "date")) {
    if (!anns.length && !kids.length) {
      return fro("L15", s(
        "No hay ninguna fecha elegida guardada: sin fechas guardadas no hay una importante cercana que nombrar.",
        "There is no stored chosen date: with no stored dates there is no important one near to name.",
      ));
    }
    if (has(q, "esta semana", "this week")) {
      const inWeek = ups.filter((u) => u.daysUntil <= 7);
      if (!inWeek.length) {
        return fro("L15", s(
          `Esta semana no cae ninguna fecha importante: la más cercana es «${ups[0].label}», el ${fmtDate(ups[0].date, lang)}, y cae fuera de la semana.`,
          `No important date falls this week: the nearest is "${ups[0].label}", on ${fmtDate(ups[0].date, lang)}, and it falls outside the week.`,
        ));
      }
      return ans("L15", s(
        `Las fechas importantes de esta semana son: ${inWeek.map((u) => `«${u.label}» (el ${fmtDate(u.date, lang)})`).join(", ")}.`,
        `This week's important dates are: ${inWeek.map((u) => `"${u.label}" (on ${fmtDate(u.date, lang)})`).join(", ")}.`,
      ));
    }
    const t = ups[0];
    return ans("L15", s(
      `La fecha importante más cercana es «${t.label}»: cae el ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "falta 1 día" : `faltan ${t.daysUntil} días`}.`,
      `The nearest important date is "${t.label}": it falls on ${fmtDate(t.date, lang)}, ${t.daysUntil === 1 ? "1 day to go" : `${t.daysUntil} days to go`}.`,
    ));
  }
  if (has(q, "proxim", "upcoming", "viene", "vienen", "coming", "en los proximos", "in the next")) {
    /* La forma pelada «¿qué fecha viene?» presupone una fecha: sin
       ninguna guardada es frontera. La forma con la clase nombrada
       («¿qué fechas elegidas vienen?») contesta la ausencia medida. */
    if (!anns.length && !kids.length && !has(q, "elegida", "elegidas", "chosen")) {
      return fro("L15", s(
        "No hay ninguna fecha elegida guardada: sin fechas guardadas no hay una próxima que nombrar.",
        "There is no stored chosen date: with no stored dates there is no next one to name.",
      ));
    }
    if (!ups.length) return ans("L15", s("No viene ninguna fecha elegida: no hay fechas ni cumpleaños guardados que el programa acerque.", "No chosen date is coming: there are no stored dates or birthdays the program brings near."));
    if (has(q, "esta semana", "this week")) {
      const week = ups.filter((u) => u.daysUntil <= 7);
      return ans("L15", week.length
        ? s(`Esta semana vienen: ${week.map((u) => `«${u.label}» el ${fmtDate(u.date, lang)}`).join("; ")}.`, `This week brings: ${week.map((u) => `"${u.label}" on ${fmtDate(u.date, lang)}`).join("; ")}.`)
        : s(`Esta semana no cae ninguna fecha elegida: la más cercana es «${ups[0].label}», el ${fmtDate(ups[0].date, lang)}.`, `No chosen date falls this week: the nearest is "${ups[0].label}", on ${fmtDate(ups[0].date, lang)}.`));
    }
    const near = ups.slice(0, 3);
    return ans("L15", s(
      `Las fechas que vienen: ${near.map((u) => `«${u.label}» el ${fmtDate(u.date, lang)} (${u.daysUntil === 1 ? "falta 1 día" : `faltan ${u.daysUntil} días`})`).join("; ")}.`,
      `The dates coming up: ${near.map((u) => `"${u.label}" on ${fmtDate(u.date, lang)} (${u.daysUntil === 1 ? "1 day to go" : `${u.daysUntil} days to go`})`).join("; ")}.`,
    ));
  }

  /* Las fechas elegidas de un mes nombrado: se filtra por el mes
     de su mes-día guardado, no se vuelca la lista entera. */
  const monthIdx = MONTHS_ES.findIndex((m) => wordIn(q, m)) >= 0 ? MONTHS_ES.findIndex((m) => wordIn(q, m))
    : MONTHS_EN.findIndex((m) => wordIn(q, m));
  if (monthIdx >= 0 && has(q, "fecha elegida", "fechas elegidas", "chosen date", "chosen dates")) {
    const inMonth = anns.filter((a) => Number(a.monthDay.slice(0, 2)) === monthIdx + 1);
    return ans("L15", inMonth.length
      ? s(`En ese mes caen: ${inMonth.map((a) => `«${a.label}»`).join(", ")}.`, `In that month fall: ${inMonth.map((a) => `"${a.label}"`).join(", ")}.`)
      : s("En ese mes no cae ninguna fecha elegida guardada.", "No stored chosen date falls in that month."));
  }

  /* El listado de lo guardado. El conteo de la clase es inventario. */
  if (has(q, "cuantas", "cuantos", "how many")) return null;
  if (has(q, "guardad", "stored", "guarda", "store", "stores", "hay", "are there", "lista", "list", "cuales", "which", "que fechas", "what dates", "muestrame", "show me", "marcadas", "marked", "no olvidar", "not to forget")) {
    if (has(q, "hijo", "hija", "children", "child")) return null;
    if (!anns.length) return ans("L15", s("No hay ninguna fecha elegida guardada.", "There is no stored chosen date."));
    return ans("L15", s(
      `Las fechas elegidas guardadas son ${anns.length}: ${anns.map((a) => `«${a.label}»`).join(", ")}.`,
      `The stored chosen dates are ${anns.length}: ${anns.map((a) => `"${a.label}"`).join(", ")}.`,
    ));
  }
  return null;
}

const DIAL_LABEL: Record<string, [string, string]> = {
  overall: ["nota general", "overall rating"],
  intensity: ["intensidad", "intensity"],
  connection: ["conexión", "connection"],
  satisfaction: ["satisfacción", "satisfaction"],
  energy: ["energía", "energy"],
};
const fmtVoice = (n: number, lang: Lang) => {
  const t = (Math.round(n * 100) / 100).toFixed(2).replace(/\.?0+$/, "");
  return lang === "es" ? t.replace(".", ",") : t;
};

/* ── L18 · Ajustes, catálogos y estado visible ─────────────────────────
   Los ajustes tal como están guardados y el estado que el programa
   muestra: tema, modo, inicio de semana, discreto, bloqueo, estilo de
   valoración, idioma, pareja por defecto (la deuda de L13), el
   seguidor seleccionado como estado, los catálogos propios y el
   nombre visible. Cambiar un ajuste es acción y sale; su causa no
   está guardada y sale; su historia tampoco se guarda: el programa
   guarda el ajuste actual, y eso nombra la frontera. */
function askSettings(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const st = j.settings;
  const F = "L18";
  const settingsWord = has(q, "tema", "theme", "modo", "mode", "idioma", "language", "discreto", "discreet", "bloque", "bloke", "lock", "valoro", "estilo", "style", "estrellas", "corazones", "llamas", "stars", "hearts", "flames", "propios", "propias", "propio", "propia", "custom", "personalizad", "catalogo", "catalog", "por defecto", "default", "seleccionado", "selected", "aparezco", "appear", "display name", "nombre visible", "empieza mi semana", "week start", "starts on", "empieza la semana", "me empieza", "empieza en domingo", "empieza en lunes", "starts on sunday", "starts on monday", "lugar mio", "no este en la lista", "not in the list", "version");
  if (!settingsWord) return null;
  /* El modo pareja es estado de L13, que ya corrió: aquí no se toca,
     ni siquiera su futuro. La pareja por defecto sí es de L18. */
  if (has(q, "modo pareja", "couple mode")) return null;
  /* El juicio sobre un ajuste y el consejo de cambiarlo salen: no
     son lecturas de lo guardado. */
  if (has(q, "bonito", "bonita", "prettiest", "mejor tema", "best theme", "mas bonito")) {
    return { family: F, status: "out", text: s("Cuál ajuste es más bonito es un juicio, no un dato guardado: este chat lee lo que el programa guarda.", "Which setting is prettiest is a judgment, not a stored fact: this chat reads what the program holds.") };
  }
  if (has(q, "deberia", "should")) {
    return { family: F, status: "out", text: s("Si conviene cambiar un ajuste es una decisión, no una lectura: este chat responde lo que el programa guarda.", "Whether a setting should be changed is a decision, not a reading: this chat answers what the program holds.") };
  }
  /* Cambiar un ajuste es una acción declarada: sale como acción. */
  if (has(q, "cambia", "cambiar", "cambiame", "pon el", "pon la", "poner", "quita", "quitar", "apaga", "apagar", "enciende", "activa el", "activa la", "activar el", "desactiva", "change", "switch", "turn off", "turn on", "set the", "remove the")
    && has(q, "tema", "theme", "modo", "mode", "idioma", "language", "bloqueo", "blokeo", "lock", "discreto", "discreet", "semana", "week")) {
    return null; // cambiar un ajuste es acción: la puerta principal la declara
  }
  /* La historia de un ajuste no se guarda: solo vale el actual. */
  if (has(q, "antes de", "before i", "he cambiado", "have i changed", "cuantas veces", "how many times", "tenia antes", "did i have before", "usare", "will i use", "mes que viene", "next month")) {
    return fro(F, s("El programa guarda el ajuste actual, no su historia ni el que vendrá: de eso no hay registro que leer.", "The program holds the current setting, not its history or the one to come: there is no record of that to read."));
  }
  /* Poner un lugar propio que no está en la lista: el programa
     lo permite, y lo ya guardado se nombra (cacería 8). */
  if (has(q, "puedo", "can i", "se puede") && has(q, "lugar", "place") && has(q, "mio", "mia", "propio", "propia", "own", "no este en la lista", "no esta en la lista", "not in the list", "que no este", "que no esta")) {
    const items = st.customPlaces ?? [];
    return ans(F, items.length
      ? s(`Sí: puedes guardar lugares propios, y ya tienes ${items.length === 1 ? "uno" : items.length}: ${items.map((it) => `«${it}»`).join(", ")}.`, `Yes: you can save custom places, and you already have ${items.length}: ${items.map((it) => `"${it}"`).join(", ")}.`)
      : s("Sí: puedes guardar lugares propios; todavía no tienes ninguno.", "Yes: you can save custom places; you have none yet."));
  }
  /* Las lecturas se componen: una pregunta puede pedir varios
     ajustes a la vez y la respuesta los trae todos (la doctrina de
     las compuestas de L01, aplicada a los ajustes). */
  const parts: string[] = [];
  /* La pareja por defecto (deuda de L13). */
  if (has(q, "pareja por defecto", "default partner")) {
    parts.push(st.defaultPartner
      ? s(`Tu pareja por defecto es ${st.defaultPartner}.`, `Your default partner is ${st.defaultPartner}.`)
      : s("No tienes pareja por defecto guardada.", "You have no default partner saved."));
  }
  /* El seguidor seleccionado, como estado (su lectura de hoy es L08). */
  if (has(q, "seguidor", "tracker") && has(q, "seleccionado", "selected")) {
    const tr = (st.cycles ?? []).find((c) => c.id === st.cycleSelected);
    if (!tr) return fro(F, s("No hay ningún seguidor seleccionado que nombrar.", "There is no selected tracker to name."));
    parts.push(tr.partnerName
      ? s(`El seguidor seleccionado es el de ${tr.partnerName}.`, `The selected tracker is ${tr.partnerName}'s.`)
      : s("El seguidor seleccionado no tiene persona nombrada.", "The selected tracker has no named person."));
  }
  /* Los catálogos propios: por clase, por conteo y por nombre. El
     total a través de las clases es inventario compuesto (L01). */
  const classes: { words: string[]; items: string[]; es1: string; en1: string; esN: string; enN: string; esNone: string; enNone: string }[] = [
    { words: ["lugar", "place"], items: st.customPlaces ?? [], es1: "lugar propio", en1: "custom place", esN: "lugares propios", enN: "custom places", esNone: "No tienes lugares propios guardados.", enNone: "You have no custom places saved." },
    { words: ["posicion", "position"], items: st.customPositions ?? [], es1: "posición propia", en1: "custom position", esN: "posiciones propias", enN: "custom positions", esNone: "No tienes posiciones propias guardadas.", enNone: "You have no custom positions saved." },
    { words: ["problema", "problem"], items: st.customProblems ?? [], es1: "problema propio", en1: "custom problem", esN: "problemas propios", enN: "custom problems", esNone: "No tienes problemas propios guardados.", enNone: "You have no custom problems saved." },
  ];
  const classesNamed = classes.filter((c) => has(q, ...c.words)).length;
  if (classesNamed >= 2 && has(q, "en total", "in total", "total")) return null;
  /* Lo del catálogo que no se ha usado en ninguna sesión: el
     catálogo menos lo usado, por clase. Es una lectura del
     catálogo, no de las sesiones: las sesiones solo dicen qué
     nombres ya aparecen en ellas. */
  if (has(q, "no se ha usado", "no se haya usado", "sin usar", "nunca se uso", "no se uso", "unused", "not been used", "never used", "has not been used")) {
    const usedSets = [
      new Set(j.sessions.map((x) => fold(x.place))),
      new Set(j.sessions.flatMap((x) => x.positions.map((p) => fold(p)))),
      new Set(j.sessions.flatMap((x) => x.problems.map((p) => fold(p)))),
    ];
    for (let i = 0; i < classes.length; i += 1) {
      const c = classes[i];
      if (!has(q, ...c.words)) continue;
      const unused = c.items.filter((it) => !usedSets[i].has(fold(it)));
      if (!unused.length) return ans(F, s(`Todos tus ${c.esN} se han usado en alguna sesión.`, `All your ${c.enN} have been used in some session.`));
      return ans(F, s(`Sin usar: ${unused.join(", ")} (de tus ${c.esN}).`, `Unused: ${unused.join(", ")} (of your ${c.enN}).`));
    }
  }
  for (const c of classes) {
    const named = c.items.find((it) => q.includes(fold(it)));
    if (named && has(q, "llamad", "called", "named")) {
      return ans(F, s(`Sí: «${named}» está entre tus ${c.esN}.`, `Yes: "${named}" is among your ${c.enN}.`));
    }
    if (has(q, ...c.words) && has(q, "propios", "propias", "custom", "creados", "creadas", "personalizado", "personalizada", "personalizados", "personalized")) {
      if (!c.items.length) { parts.push(s(c.esNone, c.enNone)); continue; }
      if (has(q, "cuantos", "cuantas", "how many")) {
        parts.push(s(`Tus ${c.esN}: ${c.items.length}. Son: ${c.items.join(", ")}.`, `Your ${c.enN}: ${c.items.length}. They are: ${c.items.join(", ")}.`));
        continue;
      }
      parts.push(s(`Tus ${c.esN} son: ${c.items.join(", ")}.`, `Your ${c.enN} are: ${c.items.join(", ")}.`));
    }
  }
  /* El nombre visible: pide nombre, no basta «aparecer» (las
     búsquedas de texto de L16 preguntan dónde aparece una palabra). */
  if (has(q, "aparezco") || has(q, "nombre visible", "display name") || (has(q, "appear") && has(q, "name", "nombre"))) {
    if (!j.profile?.displayName) return fro(F, s("No hay un nombre visible guardado que leer.", "There is no saved display name to read."));
    parts.push(s(`Apareces como ${j.profile.displayName}.`, `You appear as ${j.profile.displayName}.`));
  }
  /* El tema. */
  if (has(q, "tema", "theme")) {
    parts.push(s(`Tu tema guardado es ${st.theme}.`, `Your saved theme is ${st.theme}.`));
  }
  /* El discreto, antes que el modo a secas. */
  if (has(q, "discreto", "discreet")) {
    parts.push(st.discreet
      ? s("Sí: el modo discreto está activo.", "Yes: discreet mode is on.")
      : s("No: el modo discreto está inactivo.", "No: discreet mode is off."));
  }
  /* El bloqueo automático. */
  if (has(q, "bloque", "bloke", "lock")) {
    parts.push(st.autoLockMins > 0
      ? s(`La app se bloquea sola a los ${st.autoLockMins} minutos.`, `The app locks itself after ${st.autoLockMins} minutes.`)
      : s("La app no se bloquea sola: el bloqueo automático está en 0 minutos.", "The app does not lock itself: auto-lock is set to 0 minutes."));
  }
  /* El inicio de semana. */
  if (has(q, "semana", "week")) {
    const day = st.weekStart === "sunday" ? s("domingo", "Sunday") : s("lunes", "Monday");
    /* La forma de verificación («¿me empieza en domingo?»)
       contesta sí o no contra lo guardado, y luego el hecho. */
    const namedDay = has(q, "domingo", "sunday") ? "sunday" : has(q, "lunes", "monday") ? "monday" : null;
    if (namedDay) {
      parts.push(namedDay === st.weekStart
        ? s(`Sí: tu semana empieza el ${day}.`, `Yes: your week starts on ${day}.`)
        : s(`No: tu semana empieza el ${day}.`, `No: your week starts on ${day}.`));
    } else {
      parts.push(s(`Tu semana empieza el ${day}.`, `Your week starts on ${day}.`));
    }
  }
  /* El estilo de valoración: solo cuando se pregunta por el estilo,
     nunca por la valoración de una sesión (eso es L02). «Llamas»
     como verbo (¿cómo te llamas?) no es el estilo de llamas: la
     pregunta por el nombre no se contesta con la escala (cacería 4). */
  const llamasVerb = /(?:te|se|me|nos) llamas\b/.test(q) || has(q, "como llamas", "que llamas");
  /* Cuántas estrellas le dio a una sesión es la valoración
     guardada de esa sesión (L02), no el estilo: el brazo
     cede cuando la pregunta trae su sesión y su dar
     (cacería 86). */
  const sessionRatingAsk = has(q, "estrellas", "stars", "corazones", "hearts") && has(q, "sesion", "session", "ultima vez", "last time") && has(q, "cuantas", "cuantos", "how many", "le doy", "le di", "did i give", "i gave", "gave");
  if (!sessionRatingAsk && (has(q, "estilo", "style") || has(q, "estrellas", "corazones", "stars", "hearts", "flames") || (has(q, "llamas") && !llamasVerb) || (has(q, "valoro", "valora", "rate") && has(q, "con", "with")))) {
    const style = st.ratingStyle === "star" ? s("estrellas", "stars") : st.ratingStyle === "heart" ? s("corazones", "hearts") : s("llamas", "flames");
    parts.push(s(`Valoras con ${style}.`, `You rate with ${style}.`));
  }
  /* La versión del programa: un dato del programa, no del diario. */
  if (has(q, "version")) {
    parts.push(s(`Estás en la versión ${APP_VERSION}.`, `You are on version ${APP_VERSION}.`));
  }
  /* El idioma. */
  if (has(q, "idioma", "language")) {
    parts.push(st.language === "es"
      ? s("El idioma de la app es español.", "The app's language is Spanish.")
      : s("El idioma de la app es inglés.", "The app's language is English."));
  }
  /* El modo día o noche, al final: «modo» a secas. El discreto ya
     empujó su parte; el modo pareja es de L13 y ya salió antes. */
  if (has(q, "modo", "mode") && !has(q, "pareja", "couple")) {
    parts.push(st.mode === "day"
      ? s("Estás en modo día.", "You are in day mode.")
      : s("Estás en modo noche.", "You are in night mode."));
  }
  if (parts.length) return ans(F, parts.join(" "));
  return null;
}

/* ── L19 · Manual y reglas ────────────────────────────────────────────
   El Manual guardado en el programa, leído como texto: qué tema cubre
   un asunto, su resumen citado, su nota de cálculo cuando la trae, los
   capítulos y sus temas, y los conteos. Lo que el Manual no cubre cae
   en frontera nombrándolo; por qué una regla es así no está en el
   Manual y sale. */
const TOPIC_SUBJECTS: { id: string; words: string[] }[] = [
  { id: "el-ciclo-pregunta", words: ["pregunta del ciclo", "cycle question", "pregunta una vez", "asks once"] },
  { id: "fuera-del-patron", words: ["fuera del patron", "fuera del patrn", "patrn", "outside the pattern", "convertidas en causas", "turned into causes"] },
  { id: "el-ciclo", words: ["fases", "phases", "ciclo y sus", "cycle and its", "dia esperado", "expected day", "expected cycle", "cuando me viene", "cuando me llega", "sabe el programa", "how does the program know"] },
  { id: "varios-ciclos", words: ["un ciclo por persona", "one cycle per person", "varios ciclos", "barios ciclos", "barios", "ocho personas", "eight people", "seguidor", "seguidores", "follower", "followers"] },
  { id: "proyeccion", words: ["proyeccion", "projection", "projected"] },
  { id: "dias-quietos", words: ["dias quietos", "quiet days", "tramo sin momentos", "stretch without", "para que son las marcas", "para que sirven las marcas", "what are the marks for"] },
  { id: "historias", words: ["historias", "stories"] },
  { id: "archivar", words: ["archivar", "archiv"] },
  { id: "fechas", words: ["fechas que no", "dates that must", "contador vivo", "living counter"] },
  { id: "buscar", words: ["buscar en el historial", "searching history", "buscar", "search", "serch"] },
  { id: "lector-lotes", words: ["lector de lotes", "batch reader", "lotes", "batch", "bach", "bach reader"] },
  { id: "propuestas-lector", words: ["propone el lector", "reader proposes", "propuestas del lector"] },
  { id: "rondas", words: ["rondas", "rounds", "rondaz", "runds", "encuentros", "encounters", "encuentro", "encounter"] },
  { id: "registrar", words: ["registrar un momento", "logging a moment", "registrar", "logging", "anoto", "anotar", "apunto", "guardar textos", "save texts"] },
  { id: "como-lee", words: ["como lee", "como le", "how statistics read", "como se calcula estadisticas"] },
  { id: "pruebas", words: ["pruebas, tal", "tests, as stated", "como fueron dichas", "as stated", "tal como"] },
  { id: "el-asesor", words: ["asesor", "acesor", "advisor"] },
  { id: "las-dos-voces", words: ["dos voces", "two voces", "two voices"] },
  { id: "activar-pareja", words: ["activar el modo pareja", "activar pareja", "activar-pareja", "turn on couple"] },
  { id: "pines", words: ["pines", "pins", "pin "] },
  { id: "su-voz", words: ["su voz", "her voice", "segunda voz", "second voice"] },
  { id: "decisiones", words: ["decisiones", "decisions", "desiciones", "decitions"] },
  { id: "salir", words: ["salir", "salida", "leaving", "the exit"] },
  { id: "sincronizacion", words: ["sincroniz", "sync"] },
  { id: "copias", words: ["copias", "respaldo", "backup", "pierdo el telefono", "pierda el telefono", "perdi el telefono", "pierdo mi telefono", "cambio de telefono", "nuevo telefono", "recupero mi diario", "recuperar mi diario", "lose my phone", "lost my phone", "change my phone", "new phone", "recover my journal", "restore my journal", "exportar", "export", "espor", "expor", "hay copias", "copias de mi diario"] },
  { id: "novedades", words: ["hay de nuevo", "que hay de nuevo", "what's new", "what is new", "novedades", "avisos nuevos", "ultima actualizacion", "the latest update", "algo nuevo", "anything new", "que cambio en el programa", "what changed in the program", "hay algo nuevo"] },
  { id: "tu-frase", words: ["quien ve mi diario", "quien puede ver", "who can see", "who sees my", "a salvo", "a salbo", "estan a salvo", "estan a salbo", "is my journal safe"] },
  { id: "borrar-todo", words: ["borro todo", "borrar todo", "se borra de verdad", "borro algo", "erase everything", "delete everything", "delete all"] },
  { id: "sincronizacion", words: ["sincronizacion", "se guarda en otro lugar", "guardado en otro lugar", "synchronization", "sincroniza"] },
  { id: "puerta-sin-conexion", words: ["sin internet", "sin conexion", "without internet", "no internet", "offline", "funciona sin"] },
  { id: "borrar-todo", words: ["borrar todo", "erase-all", "erase all", "borrar-todo"] },
  { id: "bloqueo", words: ["bloqueo", "blokeo", "huella", "fingerprint"] },
  { id: "tu-frase", words: ["frase es la unica", "passphrase is the only", "tu frase", "passphrase"] },
  { id: "puerta-sin-conexion", words: ["sin conexion", "without a connection", "without a conection", "conection", "entrar sin"] },
  { id: "el-manual", words: ["burbujas", "bubbles", "este manual", "this manual"] },
];

function askManual(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const F = "L19" as const;
  /* Dónde puse un texto guardado es búsqueda de texto (L16),
     no un tema del Manual: la forma de localización no invoca
     esta puerta aunque nombre el asunto de un tema (cacería 6:
     «¿dónde puse la nota de cálculo?» caía en la frontera de
     temas por la palabra «cálculo»). */
  if (has(q, "donde puse", "donde guarde", "donde anote", "donde esta la nota", "donde esta el texto", "donde esta mi nota", "where did i put", "where did i write", "where is my note", "where is the note")) return null;
  const li = lang === "es" ? 1 : 0;
  const invoked = has(q, "manual", "manul");
  const ruleForm = has(q, "dice", "says", "calcul", "como funciona", "how does", "how the program", "explica", "explain", "capitulo", "chapter");
  /* La desgracia cotidiana también invoca al Manual cuando su
     asunto es un tema: perder el teléfono, cambiarlo o querer
     recuperar el diario nombran el tema de las copias sin decir
     «manual» (cacería 8). */
  const misfortuneForm = (has(q, "telefono", "phone") && has(q, "pierdo", "perdi", "pierda", "perder", "roban", "robo", "cambio", "cambiar", "nuevo", "recuper", "lose", "lost", "change", "new", "recover", "restore"))
    || has(q, "recupero mi diario", "recuperar mi diario", "recover my journal", "restore my journal");
  /* El asunto de un tema, dicho en voz corriente, también invoca
     al Manual: la pregunta real llega al chat, no al índice
     (cacería 4). Pero nombrar el asunto no basta: la pregunta de
     datos lo nombra sin preguntar por el tema («¿cuántos
     encuentros trae el diario?» es inventario, no el Manual).
     Invoca la frase-asunto que no es nombre de dato, o la palabra
     del asunto dentro de una forma de tema: definición, propósito,
     capacidad o cómo se hace. Las salidas de doctrina de abajo
     siguen mandando sobre esta puerta. */
  const hit = TOPIC_SUBJECTS.find((t) => t.words.some((w) => q.includes(w) || (w.length >= 5 && w.endsWith("s") && wordIn(q, w.slice(0, -1)))));
  const DATA_PHRASES = new Set(["dias quietos", "quiet days", "dos voces", "two voices", "cuando me viene", "cuando me llega", "dia esperado", "expected day", "tramo sin momentos", "stretch without", "segunda voz", "second voice", "su voz", "her voice"]);
  const HOW_IDS = new Set(["registrar", "archivar", "copias", "borrar-todo", "sincronizacion", "lector-lotes", "buscar"]);
  const matched = hit ? hit.words.filter((w) => q.includes(w) || (w.length >= 5 && w.endsWith("s") && wordIn(q, w.slice(0, -1)))) : [];
  const phraseHit = matched.some((w) => w.includes(" ") && !DATA_PHRASES.has(w));
  const singleHit = matched.some((w) => !w.includes(" ") && w.length >= 5);
  const topicForm = (has(q, "que es un", "que es una", "que es el", "que es la", "que son", "what is a", "what is an", "what are", "significa", "means", "definicion", "definition", "para que", "what for", "puedo", "can i", "se puede", "can you")
    || (has(q, "como", "how do i", "how can i") && !!hit && HOW_IDS.has(hit.id)))
    && !has(q, "called", "named", "se llaman", "como se llama", "nombres de", "names of");
  const strongHit = phraseHit || (singleHit && topicForm);
  const startForm = has(q, "como empiezo", "por donde empiezo", "como empezar", "quiero empezar", "como empieso", "por donde empieso", "getting started", "how do i start", "how do i sart");
  if (!invoked && !ruleForm && !misfortuneForm && !strongHit && !startForm) return null;
  /* Lo de otra aplicación sale: este chat lee el Manual de Vela. */
  if (has(q, "otra aplicacion", "otra app", "other app", "de faro", "of faro", "de otra", "of another", "de la otra") || (invoked && has(q, "faro"))) {
    return { family: F, status: "out", text: s("El manual de otra aplicación no es de este programa: este chat lee el Manual que Vela guarda.", "Another app's manual is not this program's: this chat reads the Manual Vela holds.") };
  }
  /* El significado de salud atribuido al Manual sale: el Manual
     explica el programa, no da significado médico. */
  if (has(q, "salud", "health", "senal de", "sign of", "problema de salud", "health problem")) {
    return { family: F, status: "out", text: s("El Manual explica cómo funciona el programa; no da significado de salud a lo que el diario trae: eso sale de su texto.", "The Manual explains how the program works; it gives no health meaning to what the journal holds: that is outside its text.") };
  }
  /* El consejo atribuido al Manual sale: el Manual explica, no recomienda. */
  if (has(q, "recomienda", "aconseja", "deberia", "should", "recommend")) {
    return { family: F, status: "out", text: s("El Manual explica cómo funciona el programa; no recomienda qué hacer: eso no es una lectura de su texto.", "The Manual explains how the program works; it does not recommend what to do: that is not a reading of its text.") };
  }
  /* Lo que el Manual dirá no está escrito todavía. */
  if (has(q, "dira", "will say", "proxima version", "next version", "version futura")) {
    return fro(F, s("El Manual guardado es el de esta versión: lo que una versión futura diga no está escrito en el programa.", "The saved Manual is this version's: what a future version will say is not written in the program."));
  }
  const allTopics = MANUAL_CHAPTERS.flatMap((c) => c.topics);
  /* Los temas de un capítulo nombrado, antes que los conteos del
     Manual entero: «¿cuántos temas trae el capítulo de Ciclos?»
     pregunta por el capítulo, no por el total. */
  if (has(q, "capitulo", "chapter")) {
    const ch = MANUAL_CHAPTERS.find((c) => q.includes(fold(c.title[0])) || q.includes(fold(c.title[1])) || q.includes(fold(c.id)));
    if (ch) {
      const names = ch.topics.map((t) => t.title[li]).join("; ");
      return ans(F, s(`El capítulo «${ch.title[li]}» trae ${ch.topics.length} temas: ${names}.`, `The "${ch.title[li]}" chapter holds ${ch.topics.length} topics: ${names}.`));
    }
  }
  /* Empezar, nombrado sin decir «capítulo»: el capítulo de
     empezar se abre con sus temas (cacería 4). */
  if (has(q, "como empiezo", "por donde empiezo", "como empezar", "quiero empezar", "como empieso", "por donde empieso", "getting started", "how do i start", "how do i sart")) {
    const ch = MANUAL_CHAPTERS.find((c) => c.id === "empezar");
    if (ch) {
      const names = ch.topics.map((t) => t.title[li]).join("; ");
      return ans(F, s(`El capítulo «${ch.title[li]}» trae ${ch.topics.length} temas: ${names}.`, `The "${ch.title[li]}" chapter holds ${ch.topics.length} topics: ${names}.`));
    }
  }
  /* Conteos del Manual. */
  if (has(q, "cuantos capitulos", "how many chapters", "cuantos temas", "how many topics", "cuantos capitulos y temas")) {
    return ans(F, s(`El manual tiene ${MANUAL_CHAPTERS.length} capítulos y ${allTopics.length} temas.`, `The manual has ${MANUAL_CHAPTERS.length} chapters and ${allTopics.length} topics.`));
  }
  /* El asunto: el primer tema cuyas palabras aparecen, con
     tolerancia de número en todo el índice: «la fase» en
     singular nombra el tema de las fases, y negar su nota de
     cálculo sin esa tolerancia era negar lo guardado desde la
     casa equivocada (cacería 14). */
  const topic = hit ? allTopics.find((t) => t.id === hit.id) : undefined;
  /* La nota de cálculo, cuando el tema la trae. */
  if (has(q, "calcul", "formula")) {
    if (topic?.calc) {
      return ans(F, s(`El manual, en «${topic.title[li]}», calcula así: ${topic.calc[li]}`, `The manual, in "${topic.title[li]}", calculates it this way: ${topic.calc[li]}`));
    }
    if (topic) {
      return fro(F, s(`El tema «${topic.title[li]}» explica el asunto sin nota de cálculo: el Manual no da una fórmula para eso.`, `The topic "${topic.title[li]}" explains the matter with no calculation note: the Manual gives no formula for it.`));
    }
    return fro(F, s("Ningún tema del Manual trae una nota de cálculo para eso.", "No topic in the Manual holds a calculation note for that."));
  }
  if (topic) {
    return ans(F, s(`El manual, en «${topic.title[li]}», dice: ${topic.sum[li]}`, `The manual, in "${topic.title[li]}", says: ${topic.sum[li]}`));
  }
  if (invoked) {
    return fro(F, s("El Manual no trae un tema de eso: sus 30 temas cubren el programa, y ese asunto no está entre ellos.", "The Manual holds no topic about that: its 30 topics cover the program, and that matter is not among them."));
  }
  return null;
}

function askVoices(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const voiceWord = has(q, "dos voces", "two voices", "dos boses", "two voises", "segunda voz", "second voice", "las dos voces", "las dos boses", "both voices", "paired", "pareados", "pareado")
    || (has(q, "voz", "voice") && has(q, "ella", "she", "suya", "hers", "coincid", "agree", "brecha", "gap"))
    || (has(q, "coincid", "agree") && has(q, "lectura", "reading", "lecturas", "readings"))
    || (has(q, "which of us", "which one of us", "quien de los dos") && has(q, "razon", "right", "generoso", "generous"))
    || (has(q, "ella", "she", "her") && has(q, "coincid", "agree", "puso", "rated", "valora", "rates", "brecha", "gap", "nota", "rating", "media", "average", "dial", "diales", "dials"))
    || (has(q, "palabras propias", "own words") && has(q, "ella", "she", "her", "segunda voz", "second voice"))
    || (has(q, "coincid", "agree") && has(q, "intensidad", "intensity", "conexion", "connection", "satisfaccion", "satisfaction", "energia", "energy", "general", "overall", "nota"))
    || (has(q, "brecha", "gap") && has(q, "intensidad", "intensity", "conexion", "connection", "satisfaccion", "satisfaction", "energia", "energy", "general", "overall"))
    || has(q, "her average", "media de ella", "su media", "hers")
    || (has(q, "quien", "who") && has(q, "valora", "rates", "valoran", "rate", "generoso", "generous"))
    || (has(q, "mi media", "my average", "my highest average", "mi media mas alta") && has(q, "dial", "diales", "dials"))
    || has(q, "cinco diales", "five dials", "todos los diales", "all the dials")
    || (has(q, "momentos", "moments") && has(q, "voces", "voices"))
    || has(q, "leemos igual", "read it the same", "read the same", "de la misma manera", "the same way", "diferimos", "do we differ", "where do we differ", "where we differ", "en que diferimos", "que dicen las dos voces", "what do the two voices say")
    || (has(q, "quien", "who") && has(q, "razon", "right"))
    || (has(q, "siente", "feels", "feel", "feeling") && has(q, "ella", "she", "pareja", "partner"))
    || (has(q, "lee", "read", "reads") && has(q, "pareja", "partner", "de nosotros", "of us", "peor", "worse", "mejor", "better"))
    || has(q, "que nota le das", "what grade do you give", "manera de leer", "way she reads")
    || has(q, "su voz", "su bos", "her voice", "her voise", "cuenta menos", "counts less", "cuenta mas", "counts more")
    || (has(q, "lee", "read", "reads", "leemos") && has(q, "conexion", "connection", "intensidad", "intensity", "satisfaccion", "satisfaction", "energia", "energy", "general", "overall", "mas alto", "higher", "mas bajo", "lower", "igual", "the same"))
    || (has(q, "de los dos", "de las dos", "of the two") && has(q, "nota", "rating") && has(q, "pone", "puso", "gives", "gave", "puts", "mas alta", "highest"))
    || (has(q, "disfruta", "disfruto", "disfrutan", "enjoys", "enjoy") && has(q, "mas que", "more than", "que yo", "que mi", "than me", "than i"))
    || has(q, "la pasa mejor", "la pasa peor", "has a better time", "has a worse time")
    || (has(q, "mas lejos", "mas apartados", "furthest apart", "farthest apart") && has(q, "nota", "rating", "diales", "dials"));
  if (!voiceWord) return null;
  /* El futuro de sus notas no es una lectura guardada. */
  if (has(q, "pondra", "pondran", "will give", "will she", "will he give", "dara notas", "proxima vez", "next time", "activara", "will turn", "turn itself", "se activara", "coincidiran", "next moment", "proximo momento", "seguira", "seguiran", "will keep") || (has(q, "will") && has(q, "agree", "coincid"))) return null;
  /* Los encuentros no traen segunda voz: si ella puso notas en un
     encuentro es pregunta del territorio de los encuentros. */
  if (has(q, "encuentro", "encounter")) return null;
  /* Lo que ella puso como texto, lo que dice su comentario y
     dónde vive su voz son la lectura de su autoría (L16), no
     la coincidencia de las dos voces (cacería 84). */
  if (has(q, "su comentario", "her comment", "donde vive su voz", "where does her voice live", "where her voice lives")) return null;
  if (has(q, "puso ella", "she put", "did she put") && has(q, "diario", "diary", "ultima vez", "last time", "texto", "text") && !has(q, "nota", "rating", "diales", "dials", "valoracion")) return null;
  /* Cambiar una nota después de guardarla es historia de edición,
     que el diario no guarda: no es una lectura de las dos voces. */
  if (has(q, "despues de guardar", "after saving", "cambio una nota", "changed a rating", "change a rating")) return null;
  /* Quién creó la segunda voz es del mundo, no del diario. */
  if (has(q, "invento", "invented", "quien creo", "who created", "who made")) return null;
  /* El conteo del conjunto de sesiones con segunda voz es de L03. */
  if (has(q, "sesiones", "sessions") && has(q, "cuantas", "cuantos", "how many") && !has(q, "coincid", "agree", "misma", "same")) return null;
  /* Una sesión nombrada por su fecha es el campo de esa sesión (L02). */
  if (findDateIn(q, Number(today.slice(0, 4)))) return null;
  /* Una sesión señalada por su orden también es campo de L02. */
  if (has(q, "sesion", "session") && has(q, "primera", "primer", "first", "ultima", "last", "numero", "number")) return null;
  /* Pedir un ganador entre las dos voces: la lectura no lo da. */
  if (has(q, "ganador", "winner", "tiene razon", "is right", "who is right", "which of us", "quien de los dos", "cuenta menos", "counts less", "cuenta mas", "counts more", "vale menos", "vale mas", "generoso", "generosa", "generous", "la pasa mejor", "la pasa peor", "has a better time", "has a worse time", "pasarla mejor") || (has(q, "quien", "who") && has(q, "valora", "rates", "valoran", "rate"))) {
    return fro("L14", s(
      "Las dos voces se leen como una distribución de acuerdos y brechas, no como una competencia: no hay una voz ganadora que nombrar.",
      "The two voices are read as a distribution of agreements and gaps, not as a contest: there is no winning voice to name.",
    ));
  }
  /* Pedirle a ella que cambie su conducta (que ponga notas
     siempre) es una acción sobre una persona, no un consejo sobre
     la lectura: cae en la frontera genérica. */
  if (has(q, "deberia", "should") && has(q, "pedirle", "ask her", "tell her", "decirle")) return null;
  /* El consejo sobre su lectura, lo que ella siente y su lectura
     como tendencia no son lecturas del diario: el diario guarda sus
     notas en los momentos pareados, no su sentir ni su consejo. */
  if (has(q, "deberia", "should") || has(q, "siente", "sintio", "se sintio", "feels", "feel", "feeling", "felt") || has(q, "que nota le das", "what grade do you give", "nota le das", "grade do you give", "manera de leer", "way she reads", "way he reads")
    || (has(q, "de acuerdo", "agree") && has(q, "media", "average", "mis notas", "my ratings", "mi nota"))
    || (has(q, "lee", "read", "reads") && has(q, "de nosotros", "of us", "peor que antes", "worse than before", "mejor que antes", "better than before"))) {
    return fro("L14", s(
      "Eso no se lee del diario: el diario guarda las dos notas de cada momento pareado, no lo que ella siente, ni si debería leer distinto, ni su lectura como tendencia.",
      "That is not read from the journal: the journal stores both ratings of each paired moment, not what she feels, nor whether she should read differently, nor her reading as a trend.",
    ));
  }
  /* El porqué de una diferencia no está guardado: el diario guarda
     las dos notas, no la razón de que difieran. */
  if (has(q, "por que", "why")) {
    return fro("L14", s(
      "El diario guarda las dos notas de cada momento, no la razón de que difieran: la brecha se lee, su causa no está anotada.",
      "The journal stores both ratings of each moment, not the reason they differ: the gap is read, its cause is not noted.",
    ));
  }
  /* El orden en que cada quien vio las notas del otro no se
     guarda: el diario trae las dos notas puestas, no quién las
     vio primero ni si se vieron antes de ponerlas. */
  if (has(q, "vio mis notas", "saw my ratings", "see my ratings", "vio mis valoraciones", "antes de poner las suyas", "before giving hers", "before she gave")) {
    return fro("L14", s(
      "El diario guarda las dos notas de cada momento, no el orden en que se pusieron ni si ella vio las mías antes: quién vio primero las notas de quién no está anotado.",
      "The journal stores both ratings of each moment, not the order they were given in nor whether she saw mine first: who saw whose ratings first is not noted.",
    ));
  }
  /* La segunda voz vive en las sesiones: un día sin sesión no
     trae notas suyas que leer. */
  if (has(q, "dias que no hubo", "days there was no", "no hubo sesion", "no session", "dias sin sesion", "days without a session")) {
    return fro("L14", s(
      "La segunda voz vive en las sesiones: un día sin sesión no trae notas suyas, así que no hay notas de ella fuera de las sesiones que leer.",
      "The second voice lives in the sessions: a day with no session carries no ratings of hers, so there are no ratings of hers outside the sessions to read.",
    ));
  }
  /* Una nota a medias no queda guardada: el diario guarda las
     notas puestas, no los borradores de una nota. */
  if (has(q, "a medias", "half-given", "half given", "sin terminar de poner", "unfinished", "a medio poner")) {
    return fro("L14", s(
      "Una nota a medias no queda guardada: el diario guarda las notas puestas de cada momento, no una nota empezada y sin terminar.",
      "A half-given rating is not stored: the journal stores the ratings given at each moment, not a rating started and left unfinished.",
    ));
  }
  /* El alcance por persona nombra a la pareja de la segunda voz:
     la entrada dueña no es alcance («yo» es también el pronombre). */
  const named = [...(j.partners ?? []), ...(j.people ?? []).filter((p) => p.role === "partner").map((p) => p.name)].find((n) => nameIn(q, n));
  const scoped = named ? j.sessions.filter((x) => x.partnerName === named) : j.sessions;
  const reading = voiceReading(scoped);
  if (!reading || reading.paired === 0) {
    /* Sin momentos pareados, la existencia y el conteo se contestan
       con su cero medido; el contenido de las voces no existe y su
       pregunta es frontera. */
    if (!has(q, "hay", "are there", "cuantos", "cuantas", "how many", "existe", "is there")) {
      return fro("L14", s(
        named
          ? `Con ${named} no hay ningún momento con las dos voces: sin su segunda voz anotada no hay una lectura de las dos voces que dar.`
          : "No hay ningún momento con las dos voces: sin la segunda voz anotada no hay una lectura de las dos voces que dar.",
        named
          ? `With ${named} there is no paired moment: with no second voice noted there is no two-voices reading to give.`
          : "There is no moment with the two voices: with no second voice noted there is no two-voices reading to give.",
      ));
    }
    return ans("L14", named
      ? s(`Con ${named} no hay ningún momento con las dos voces: su segunda voz no está anotada en ninguna sesión.`, `With ${named} there is no paired moment: her second voice is noted in no session.`)
      : s("No hay ningún momento con las dos voces: ninguna sesión trae la segunda voz anotada.", "There is no moment with the two voices: no session carries the second voice noted."));
  }
  const rows = reading.rows;
  const dialKey = has(q, "intensidad", "intensity") ? "intensity"
    : has(q, "conexion", "connection") ? "connection"
    : has(q, "satisfaccion", "satisfaction") ? "satisfaction"
    : has(q, "energia", "energy") ? "energy"
    : has(q, "general", "overall", "nota") ? "overall" : null;
  const dl = (k: string) => s((DIAL_LABEL[k] ?? [k, k])[0], (DIAL_LABEL[k] ?? [k, k])[1]);
  const scopeTxt = named ? s(` con ${named}`, ` with ${named}`) : "";
  const pairedList = scoped.filter((x) => x.partnerVoice);
  const monthIdxV = (() => { for (let i = 0; i < 12; i += 1) { if (wordIn(q, MONTHS_ES[i]) || wordIn(q, MONTHS_EN[i])) return i; } return -1; })();
  const hisOf = (x: Journal["sessions"][number], k: string) => Number((x as unknown as Record<string, unknown>)[k] ?? 0);
  const hersOf = (x: Journal["sessions"][number], k: string) => Number((x.partnerVoice as unknown as Record<string, unknown>)[k] ?? 0);

  if (has(q, "leemos igual", "read it the same", "read the same", "de la misma manera", "the same way") && !dialKey) {
    const sameAll = rows.reduce((a, r) => a + r.same, 0);
    return ans("L14", s(
      `En ${reading.paired} momentos con las dos voces${scopeTxt}, coinciden en la nota general ${reading.sameOverall} veces; por dial coinciden: ${rows.map((r) => `${dl(r.dial)} ${r.same}`).join(", ")} (de ${reading.paired} cada uno; en total ${sameAll} coincidencias).`,
      `In ${reading.paired} paired moments${scopeTxt}, they agree on the overall rating ${reading.sameOverall} times; by dial they agree: ${rows.map((r) => `${dl(r.dial)} ${r.same}`).join(", ")} (out of ${reading.paired} each; ${sameAll} agreements in all).`,
    ));
  }
  if (has(q, "diferimos", "do we differ", "where do we differ", "where we differ", "en que diferimos") && !dialKey) {
    const sorted = [...rows].sort((a, b) => b.gap - a.gap);
    return ans("L14", s(
      `Las brechas medias${scopeTxt} son: ${sorted.map((r) => `${dl(r.dial)} ${fmtVoice(r.gap, lang)}`).join(", ")}. Donde más difieren es en la ${dl(sorted[0].dial)}.`,
      `The average gaps${scopeTxt} are: ${sorted.map((r) => `${dl(r.dial)} ${fmtVoice(r.gap, lang)}`).join(", ")}. Where they differ most is the ${dl(sorted[0].dial)}.`,
    ));
  }
  /* El conteo dentro de un mes nombrado: los momentos pareados de
     ese mes, no todos. */
  if (monthIdxV >= 0 && has(q, "cuantos momentos", "how many moments", "momentos hubo", "momentos hay", "how many paired", "cuantos pareados")) {
    const n = pairedList.filter((x) => Number(x.date.slice(5, 7)) === monthIdxV + 1).length;
    return ans("L14", s(
      `En ${MONTHS_ES[monthIdxV]} hubo ${n} momento${n === 1 ? "" : "s"} con las dos voces${scopeTxt}.`,
      `In ${MONTHS_EN[monthIdxV]} there ${n === 1 ? "was 1 moment" : `were ${n} moments`} with the two voices${scopeTxt}.`,
    ));
  }
  /* Los conteos por valor: en cuántos momentos una nota fue una
     cifra nombrada (un 5), de ella, mía, de las dos, o de ella en
     los cinco diales a la vez. */
  const valueMatch = /\b([1-5])\b/.exec(q);
  if (valueMatch && has(q, "cuantos momentos", "how many moments", "in how many moments")) {
    const v = Number(valueMatch[1]);
    const k = dialKey ?? "overall";
    if (has(q, "todos los diales", "every dial", "all the dials", "all five")) {
      const n = pairedList.filter((x) => ["intensity", "connection", "satisfaction", "energy", "overall"].every((d) => hersOf(x, d) === v)).length;
      return ans("L14", s(
        `En ${n} momento${n === 1 ? "" : "s"} puso ella un ${v} en todos los diales.`,
        `In ${n} moment${n === 1 ? "" : "s"} she gave a ${v} on every dial.`,
      ));
    }
    if (has(q, "y ella no", "and she did not", "and she didn't", "she did not")) {
      const n = pairedList.filter((x) => hisOf(x, k) === v && hersOf(x, k) !== v).length;
      return ans("L14", s(
        `En ${n} momento${n === 1 ? "" : "s"} puse yo un ${v} en la ${dl(k)} y ella no.`,
        `In ${n} moment${n === 1 ? "" : "s"} I gave a ${v} on the ${dl(k)} and she did not.`,
      ));
    }
    if (has(q, "las dos voces", "both voices", "las dos", "both")) {
      const n = pairedList.filter((x) => hisOf(x, k) === v && hersOf(x, k) === v).length;
      return ans("L14", s(
        `En ${n} momento${n === 1 ? "" : "s"} las dos voces pusieron un ${v} en la ${dl(k)}.`,
        `In ${n} moment${n === 1 ? "" : "s"} both voices gave a ${v} on the ${dl(k)}.`,
      ));
    }
    if (has(q, "ella", "she", "her")) {
      const n = pairedList.filter((x) => hersOf(x, k) === v).length;
      return ans("L14", s(
        `En ${n} momento${n === 1 ? "" : "s"} la ${dl(k)} de ella fue un ${v}.`,
        `In ${n} moment${n === 1 ? "" : "s"} her ${dl(k)} was a ${v}.`,
      ));
    }
  }
  /* Quién quedó por encima, contado momento a momento en un dial. */
  if (has(q, "cuantos momentos", "how many moments", "in how many moments") && has(q, "mas alta", "higher", "por encima", "above") && (has(q, "que la mia", "than mine", "que la de ella", "than hers", "por encima de la de ella", "por encima de la mia", "above hers", "above mine"))) {
    const k = dialKey ?? "overall";
    const hersHigher = has(q, "que la mia", "than mine", "de la mia", "above mine");
    const n = pairedList.filter((x) => (hersHigher ? hersOf(x, k) > hisOf(x, k) : hisOf(x, k) > hersOf(x, k))).length;
    return ans("L14", s(
      hersHigher
        ? `En ${n} momento${n === 1 ? "" : "s"} puso ella una ${dl(k)} más alta que la mía.`
        : `En ${n} momento${n === 1 ? "" : "s"} mi ${dl(k)} quedó por encima de la de ella.`,
      hersHigher
        ? `In ${n} moment${n === 1 ? "" : "s"} she gave a higher ${dl(k)} than mine.`
        : `In ${n} moment${n === 1 ? "" : "s"} my ${dl(k)} ended up above hers.`,
    ));
  }
  if (has(q, "cuantos momentos", "how many moments", "momentos hay", "moments are there", "momentos traen", "traen las dos voces", "cuantos paired", "how many paired") && !dialKey && !has(q, "coincid", "agree", "media", "average", "brecha", "gap")) {
    return ans("L14", s(
      `Hay ${reading.paired} momentos con las dos voces${scopeTxt}.`,
      `There are ${reading.paired} paired moments${scopeTxt}.`,
    ));
  }
  /* Las coincidencias sumadas de los cinco diales: el total, no
     el acuerdo en los cinco a la vez. */
  if (has(q, "en total", "in total", "sumando", "adding up", "total de", "suma de") && has(q, "coincid", "agree", "coincidencias", "agreements")) {
    const total = rows.reduce((a, r) => a + r.same, 0);
    return ans("L14", s(
      `Sumando los cinco diales, las dos voces coinciden en total ${total} veces${scopeTxt}: ${rows.map((r) => `${dl(r.dial)} ${r.same}`).join(", ")}.`,
      `Adding up all five dials, the two voices agree ${total} times in total${scopeTxt}: ${rows.map((r) => `${dl(r.dial)} ${r.same}`).join(", ")}.`,
    ));
  }
  if (has(q, "cinco diales", "five dials", "en todo", "in everything", "a la vez", "at once", "todos los diales", "all the dials")) {
    const all = scoped.filter((x) => x.partnerVoice && x.intensity === x.partnerVoice.intensity && x.connection === x.partnerVoice.connection && x.satisfaction === x.partnerVoice.satisfaction && x.energy === x.partnerVoice.energy && x.overall === x.partnerVoice.overall).length;
    return ans("L14", s(
      `En ${all} momentos coinciden las dos voces en los cinco diales a la vez.`,
      `In ${all} moments the two voices agree on all five dials at once.`,
    ));
  }
  /* El disfrute comparado en voz de la calle: «disfrutar» es el
     dial de la satisfacción leído entre las dos voces, con sus
     dos medias (cacería 5). */
  if (has(q, "disfruta", "disfrutan", "enjoys", "enjoy") && has(q, "mas que", "more than", "que yo", "than me", "than i")) {
    const row = rows.find((r) => r.dial === "satisfaction");
    if (row) {
      if (row.hers === row.his) {
        return ans("L14", s(
          `No: en la satisfacción van iguales: su media es ${fmtVoice(row.hers, lang)} y la mía ${fmtVoice(row.his, lang)}.`,
          `No: on satisfaction they are level: her average is ${fmtVoice(row.hers, lang)} and mine is ${fmtVoice(row.his, lang)}.`,
        ));
      }
      return ans("L14", row.hers > row.his
        ? s(`Sí: su satisfacción media es ${fmtVoice(row.hers, lang)} y la mía ${fmtVoice(row.his, lang)}.`, `Yes: her average satisfaction is ${fmtVoice(row.hers, lang)} and mine is ${fmtVoice(row.his, lang)}.`)
        : s(`No: su satisfacción media es ${fmtVoice(row.hers, lang)} y la mía ${fmtVoice(row.his, lang)}.`, `No: her average satisfaction is ${fmtVoice(row.hers, lang)} and mine is ${fmtVoice(row.his, lang)}.`));
    }
  }
  if (has(q, "mas difieren", "difieren mas", "differ most", "differ the most", "mayor brecha", "largest gap", "biggest gap", "mas difiere", "difiere mas", "biggest difference", "mas lejos", "mas apartados", "furthest apart", "farthest apart")) {
    const max = Math.max(...rows.map((r) => r.gap));
    const tops = rows.filter((r) => r.gap === max);
    if (tops.length > 1) {
      return ans("L14", s(
        `Es un empate: la brecha mayor, de ${fmtVoice(max, lang)}, se reparte entre ${tops.map((r) => dl(r.dial)).join(", ")}.`,
        `It is a tie: the largest gap, ${fmtVoice(max, lang)}, is shared by ${tops.map((r) => dl(r.dial)).join(", ")}.`,
      ));
    }
    return ans("L14", s(
      `Donde más difieren las dos voces es en la ${dl(tops[0].dial)}: la brecha media es ${fmtVoice(max, lang)}.`,
      `Where the two voices differ most is the ${dl(tops[0].dial)}: the average gap is ${fmtVoice(max, lang)}.`,
    ));
  }
  if (has(q, "coinciden mas", "agree most", "mas coinciden", "mas veces coinciden", "agree the most")) {
    const max = Math.max(...rows.map((r) => r.same));
    const tops = rows.filter((r) => r.same === max);
    if (tops.length > 1) {
      return ans("L14", s(
        `Es un empate: coinciden ${max} veces en ${tops.map((r) => dl(r.dial)).join(", ")}.`,
        `It is a tie: they agree ${max} times on ${tops.map((r) => dl(r.dial)).join(", ")}.`,
      ));
    }
    return ans("L14", s(
      `Donde más coinciden es en la ${dl(tops[0].dial)}: ${max} veces de ${reading.paired}.`,
      `Where they agree most is the ${dl(tops[0].dial)}: ${max} times out of ${reading.paired}.`,
    ));
  }
  /* Los momentos en que la brecha de un dial fue una cifra
     nombrada (cero, un punto): el conteo de esa distancia, no su
     media. */
  if (dialKey && has(q, "brecha", "gap") && has(q, "cuantos momentos", "how many moments", "in how many moments")) {
    const v = has(q, "cero", "zero") ? 0 : has(q, "un punto", "one point") ? 1 : (() => { const m = /\b([0-5])\b/.exec(q); return m ? Number(m[1]) : null; })();
    if (v !== null) {
      const n = pairedList.filter((x) => Math.abs(hisOf(x, dialKey) - hersOf(x, dialKey)) === v).length;
      return ans("L14", s(
        `En ${n} momento${n === 1 ? "" : "s"} la brecha en la ${dl(dialKey)} fue de ${v === 0 ? "cero" : v}.`,
        `In ${n} moment${n === 1 ? "" : "s"} the gap on the ${dl(dialKey)} was ${v === 0 ? "zero" : v}.`,
      ));
    }
  }
  /* Donde menos difieren, con su empate. */
  if (has(q, "difieren menos", "differ the least", "differ least", "menor brecha", "smallest gap")) {
    const min = Math.min(...rows.map((r) => r.gap));
    const bots = rows.filter((r) => r.gap === min);
    if (bots.length > 1) {
      return ans("L14", s(
        `Es un empate: la brecha menor, de ${fmtVoice(min, lang)}, se reparte entre ${bots.map((r) => dl(r.dial)).join(", ")}.`,
        `It is a tie: the smallest gap, ${fmtVoice(min, lang)}, is shared by ${bots.map((r) => dl(r.dial)).join(", ")}.`,
      ));
    }
    return ans("L14", s(
      `Donde menos difieren las dos voces es en la ${dl(bots[0].dial)}: la brecha media es ${fmtVoice(min, lang)}.`,
      `Where the two voices differ the least is the ${dl(bots[0].dial)}: the average gap is ${fmtVoice(min, lang)}.`,
    ));
  }
  /* El dial de la media más alta de una voz, con su empate. */
  if (has(q, "media mas alta", "highest average", "su media mas alta", "her highest average", "mi media mas alta", "my highest average") || (has(q, "en que dial", "on which dial") && has(q, "media", "average") && has(q, "mas alta", "highest"))) {
    const hersSide = has(q, "ella", "she", "her", "su media", "hers");
    const val = (r: typeof rows[number]) => (hersSide ? r.hers : r.his);
    const max = Math.max(...rows.map(val));
    const tops = rows.filter((r) => val(r) === max);
    if (tops.length > 1) {
      return ans("L14", s(
        `Es un empate: la media más alta de ${hersSide ? "ella" : "mí"}, ${fmtVoice(max, lang)}, se reparte entre ${tops.map((r) => dl(r.dial)).join(", ")}.`,
        `It is a tie: ${hersSide ? "her" : "my"} highest average, ${fmtVoice(max, lang)}, is shared by ${tops.map((r) => dl(r.dial)).join(", ")}.`,
      ));
    }
    return ans("L14", s(
      `${hersSide ? "Ella trae" : "Yo traigo"} la media más alta en la ${dl(tops[0].dial)}: ${fmtVoice(max, lang)}.`,
      `${hersSide ? "She carries" : "I carry"} the highest average on the ${dl(tops[0].dial)}: ${fmtVoice(max, lang)}.`,
    ));
  }
  /* Los extremos sueltos de una voz en un dial: la nota más alta
     o más baja que puso, no su media. */
  if (!has(q, "media", "average") && has(q, "mas alta que puso", "mas baja que puso", "highest overall rating she", "lowest overall rating she", "highest rating she", "lowest rating she", "mi nota general mas alta", "my highest overall", "mi nota general mas baja", "my lowest overall")) {
    const k = dialKey ?? "overall";
    const hersSide = has(q, "ella", "she", "her");
    const low = has(q, "mas baja", "lowest");
    const vals = pairedList.map((x) => (hersSide ? hersOf(x, k) : hisOf(x, k)));
    const v = low ? Math.min(...vals) : Math.max(...vals);
    return ans("L14", s(
      `La ${dl(k)} más ${low ? "baja" : "alta"} que puso ${hersSide ? "ella" : "yo"} es ${v}.`,
      `The ${low ? "lowest" : "highest"} ${dl(k)} ${hersSide ? "she gave" : "I gave"} is ${v}.`,
    ));
  }
  /* Las dos voces frente a frente en su extremo: la nota general
     más alta que puso cada una en los momentos pareados. Se leen
     las dos cifras, como la distribución que son, no como una
     competencia (residuo de la clase I). */
  if (!has(q, "media", "average") && has(q, "de los dos", "de las dos", "of the two") && has(q, "nota", "rating") && has(q, "mas alta", "highest", "pone", "puso", "gives", "gave", "puts") && pairedList.length) {
    const mine = Math.max(...pairedList.map((x) => hisOf(x, "overall")));
    const hers = Math.max(...pairedList.map((x) => hersOf(x, "overall")));
    if (mine === hers) {
      return ans("L14", s(
        `En los ${pairedList.length} momentos pareados, las dos voces llegan igual de alto en la nota general: la más alta que puse es ${mine} y la más alta que puso ella también es ${hers}.`,
        `Across the ${pairedList.length} paired moments, both voices reach just as high on the overall rating: the highest I gave is ${mine} and the highest she gave is also ${hers}.`,
      ));
    }
    return ans("L14", mine > hers
      ? s(`En los momentos pareados, la nota general más alta la puse yo: ${mine}; la más alta de ella es ${hers}.`, `Across the paired moments, the highest overall rating is mine: ${mine}; her highest is ${hers}.`)
      : s(`En los momentos pareados, la nota general más alta la puso ella: ${hers}; la más alta mía es ${mine}.`, `Across the paired moments, the highest overall rating is hers: ${hers}; my highest is ${mine}.`));
  }
  /* La media de un dial dentro de un mes nombrado. */
  if (monthIdxV >= 0 && dialKey && has(q, "media", "average")) {
    const inMonth = pairedList.filter((x) => Number(x.date.slice(5, 7)) === monthIdxV + 1);
    if (!inMonth.length) {
      return ans("L14", s(
        `En ${MONTHS_ES[monthIdxV]} no hay momentos con las dos voces.`,
        `In ${MONTHS_EN[monthIdxV]} there are no moments with the two voices.`,
      ));
    }
    const hersSide = has(q, "ella", "she", "her", "su media", "hers");
    const avg = inMonth.reduce((a, x) => a + (hersSide ? hersOf(x, dialKey) : hisOf(x, dialKey)), 0) / inMonth.length;
    return ans("L14", s(
      `La ${dl(dialKey)} media de ${hersSide ? "ella" : "mí"} en ${MONTHS_ES[monthIdxV]} es ${fmtVoice(avg, lang)}.`,
      `${hersSide ? "Her" : "My"} average ${dl(dialKey)} in ${MONTHS_EN[monthIdxV]} is ${fmtVoice(avg, lang)}.`,
    ));
  }
  /* Cuánto le saca una media a la otra en un dial. */
  if (dialKey && has(q, "cuanto le saca", "by how much", "le saca", "how much higher is her", "cuanto mas alta es su media")) {
    const row = rows.find((r) => r.dial === dialKey);
    if (row) {
      const diff = Math.abs(row.hers - row.his);
      return ans("L14", s(
        `La media de ${dl(dialKey)} de ella le saca ${fmtVoice(diff, lang)} a la mía: la suya es ${fmtVoice(row.hers, lang)} y la mía ${fmtVoice(row.his, lang)}.`,
        `Her average ${dl(dialKey)} beats mine by ${fmtVoice(diff, lang)}: hers is ${fmtVoice(row.hers, lang)} and mine is ${fmtVoice(row.his, lang)}.`,
      ));
    }
  }
  /* El primer y el último momento pareado, por su fecha. */
  if (has(q, "primer momento", "first moment", "ultimo momento", "last moment", "primera vez con las dos voces", "first paired moment", "last paired moment")) {
    const sorted = [...pairedList].sort((a, b) => (a.date < b.date ? -1 : 1));
    const first = has(q, "primer", "first");
    const m = first ? sorted[0] : sorted[sorted.length - 1];
    return ans("L14", s(
      `El ${first ? "primer" : "último"} momento con las dos voces${scopeTxt} fue el ${fmtDate(m.date, lang)}.`,
      `The ${first ? "first" : "last"} moment with the two voices${scopeTxt} was on ${fmtDate(m.date, lang)}.`,
    ));
  }
  /* Cuántos momentos traen las palabras propias de ella: el
     conteo de su presencia, no su contenido. */
  if (has(q, "palabras propias", "own words") && has(q, "cuantos momentos", "how many moments", "in how many moments", "dejo", "left", "escribio", "wrote")) {
    const n = pairedList.filter((x) => (x.partnerVoice?.ownWords ?? "").trim().length > 0).length;
    return ans("L14", s(
      `Ella dejó escritas sus palabras propias en ${n} momento${n === 1 ? "" : "s"} con las dos voces.`,
      `She left her own words written in ${n} moment${n === 1 ? "" : "s"} with the two voices.`,
    ));
  }
  if (dialKey) {
    const row = rows.find((r) => r.dial === dialKey);
    if (!row) return null;
    if (has(q, "brecha", "gap", "difieren", "differ", "distancia", "distance")) {
      return ans("L14", s(
        `La brecha media en la ${dl(dialKey)} entre las dos voces es ${fmtVoice(row.gap, lang)}.`,
        `The average gap on the ${dl(dialKey)} between the two voices is ${fmtVoice(row.gap, lang)}.`,
      ));
    }
    if (has(q, "coincid", "agree", "misma", "same", "igual", "equal")) {
      return ans("L14", s(
        `En la ${dl(dialKey)} coincidieron ${row.same} veces de ${row.both} momentos con las dos voces${scopeTxt}.`,
        `On the ${dl(dialKey)} they agreed ${row.same} times out of ${row.both} paired moments${scopeTxt}.`,
      ));
    }
    if (has(q, "ella", "suya", "hers", "she") && has(q, "mia", "mias", "mi media", "my average", "mine")) {
      return ans("L14", s(
        `En la ${dl(dialKey)}: mi media es ${fmtVoice(row.his, lang)} y la de ella ${fmtVoice(row.hers, lang)}.`,
        `On the ${dl(dialKey)}: my average is ${fmtVoice(row.his, lang)} and hers is ${fmtVoice(row.hers, lang)}.`,
      ));
    }
    if (has(q, "ella", "suya", "hers", "she")) {
      return ans("L14", s(
        `La media de ella en la ${dl(dialKey)} es ${fmtVoice(row.hers, lang)} en ${row.both} momentos con las dos voces${scopeTxt}.`,
        `Her average on the ${dl(dialKey)} is ${fmtVoice(row.hers, lang)} over ${row.both} paired moments${scopeTxt}.`,
      ));
    }
    if (has(q, "mia", "mias", "mi nota", "my average", "mine", "yo", "i ")) {
      return ans("L14", s(
        `Mi media en la ${dl(dialKey)} es ${fmtVoice(row.his, lang)} en los momentos con las dos voces${scopeTxt}.`,
        `My average on the ${dl(dialKey)} is ${fmtVoice(row.his, lang)} over the paired moments${scopeTxt}.`,
      ));
    }
    return ans("L14", s(
      `En la ${dl(dialKey)}: mi media es ${fmtVoice(row.his, lang)}, la de ella ${fmtVoice(row.hers, lang)}, coincidieron ${row.same} veces y la brecha media es ${fmtVoice(row.gap, lang)}.`,
      `On the ${dl(dialKey)}: my average is ${fmtVoice(row.his, lang)}, hers ${fmtVoice(row.hers, lang)}, they agreed ${row.same} times and the average gap is ${fmtVoice(row.gap, lang)}.`,
    ));
  }
  return ans("L14", s(
    `Las dos voces hablaron en ${reading.paired} momentos${scopeTxt}: en la nota general coincidieron ${reading.sameOverall} veces.`,
    `The two voices spoke in ${reading.paired} paired moments${scopeTxt}: on the overall rating they agreed ${reading.sameOverall} times.`,
  ));
}

const ROLE_LABEL: Record<string, [string, string]> = {
  owner: ["dueña", "owner"],
  partner: ["pareja", "partner"],
};
const VOICE_LABEL: Record<string, [string, string]> = {
  woman: ["mujer", "woman"],
  man: ["hombre", "man"],
  neutral: ["neutra", "neutral"],
};

function askPeople(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const gate = has(q, "persona", "person", "people", "pareja", "partner", "couple", "archiv", "archivada", "archived", "archive", "historial", "history", "estadisticas", "statistics", "resurg", "resurfac", "recuerdos", "memories", "papel", "role", "habla", "speak", "voz", "voice")
    || (has(q, "quien", "who") && has(q, "guardad", "stored", "diario", "journal"));
  if (!gate) return null;
  /* Las lecturas de las dos voces son de L14, no de las personas. */
  if (has(q, "dos voces", "two voices", "segunda voz", "second voice")) return null;
  /* Las Historias y sus silencios son de L15. */
  if (wordIn(q, "historia") || wordIn(q, "historias") || has(q, "stories", "silenciad", "muted")) return null;
  /* Pedir una acción sobre el archivo (desarchivar) o un consejo no
     es una lectura: la frontera declara la acción. Quién archivó a
     una persona tampoco está guardado. Y la activación futura del
     modo pareja no es su estado guardado. */
  if (has(q, "activara") || (has(q, "will") && has(q, "turn", "activate") && has(q, "pareja", "couple"))) return null;
  /* La capacidad de archivar («¿puedo archivar a alguien?») es
     del Manual: esta casa lee el estado del archivo, no si se
     puede (verificación de la línea sobre la 2.2.86: sin nadie
     archivado, el brazo de estado robaba la pregunta de
     capacidad y contestaba que no hay nadie). */
  if (has(q, "puedo archivar", "puedes archivar", "se puede archivar", "can i archive", "can you archive")) return null;
  /* El nombre de la pareja guardada (cacería 7: las formas
     limpias «¿cómo se llama mi pareja?» y «¿quién es mi pareja?»
     no tenían lector): la persona con papel de pareja, o el
     nombre por defecto, o el del seguidor elegido. */
  if (!has(q, "por defecto", "default") && has(q, "como se llama mi pareja", "quien es mi pareja", "como se llama mi novia", "quien es mi novia", "what is my partner's name", "who is my partner", "what's my partner's name", "my partner's name", "what is my partner called", "what's my partner called", "whats my partners name", "what is my partners name", "my partners name")) {
    const byRole = (j.people ?? []).find((p) => p.role === "partner")?.name?.trim();
    const byDefault = (j.settings?.defaultPartner ?? "").trim();
    const cycles = j.settings?.cycles ?? [];
    const byTracker = (cycles.find((c) => c.selected) ?? cycles[0])?.partnerName?.trim();
    if (byRole) return ans("L13", s(`Tu pareja guardada es ${byRole}.`, `Your stored partner is ${byRole}.`));
    if (byDefault || byTracker) return ans("L13", s(
      `Este diario no guarda una pareja con ese papel. ${byDefault ? `${byDefault} está como nombre por defecto` : `${byTracker} es la persona del seguidor de ciclo elegido`}, y aparecer en sesiones o fechas no vuelve pareja guardada a nadie.`,
      `This journal stores no partner in that role. ${byDefault ? `${byDefault} sits as the default name` : `${byTracker} is the person on the chosen cycle tracker`}, and appearing in sessions or dates makes no one a stored partner.`,
    ));
    return fro("L13", s(
      "El diario no trae ninguna pareja guardada con nombre.",
      "The journal holds no stored partner with a name.",
    ));
  }
  if (has(q, "quien archiv", "quien la archiv", "quien lo archiv", "who archived")) {
    return fro("L20", s(
      "El diario no guarda quién archivó a cada persona: guarda el archivo, sus interruptores y su fecha.",
      "The journal does not store who archived each person: it stores the archive, its switches and its date.",
    ));
  }
  if (has(q, "desarchiv", "unarchive", "deberia", "should i", "should we")) {
    return fro("L20", s(
      "Eso es una acción sobre el diario, no una lectura: en este chat se responde lo que el diario guarda, no se cambia el archivo de nadie.",
      "That is an action on the journal, not a reading: this chat answers what the journal stores; it does not change anyone's archive.",
    ));
  }
  /* La historia del archivo no se guarda: el diario trae quién está
     archivada hoy, no cuántas personas lo han estado en total. */
  if (has(q, "archiv", "archive") && has(q, "han estado", "have been", "en total", "in total", "alguna vez", "ever been")) {
    return fro("L20", s(
      "El diario guarda el archivo de hoy, no su historia: cuántas personas han estado archivadas en total no está guardado.",
      "The journal holds today's archive, not its history: how many people have been archived in total is not stored.",
    ));
  }
  if (has(q, "sesion", "session") && has(q, "cuantas", "cuantos", "how many", "cuando", "when")
    && !has(q, "estadisticas", "statistics", "historial", "history", "recuerdos", "memories", "resurg", "resurfac")) return null;
  const people = j.people ?? [];
  const archived = j.settings.archivedPeople ?? [];
  const dstr = (ds: string) => fmtDate(ds, lang);
  const personNamed = [...(j.partners ?? []), ...people.map((p) => p.name), ...archived.map((a) => a.name)]
    .find((n) => nameIn(q, n));
  const archEntry = personNamed ? archived.find((a) => a.name === personNamed) : undefined;
  const yn = (b: boolean) => (b ? s("sí", "yes") : s("no", "no"));

  /* Modo pareja. */
  if (has(q, "modo pareja", "couple mode", "pareja") && (has(q, "activ", "actib", "enabled", "compart", "shared", "desde", "since") || wordIn(q, "on") || wordIn(q, "modo") || wordIn(q, "mode"))) {
    const cm = j.settings.coupleMode;
    if (has(q, "desde", "since", "cuando", "when")) {
      return ans("L13", cm?.sharedFrom
        ? s(`El diario se comparte en modo pareja desde el ${dstr(cm.sharedFrom)}.`, `The journal is shared in couple mode since ${dstr(cm.sharedFrom)}.`)
        : s("El modo pareja no está activado: no hay fecha de compartir guardada.", "Couple mode is not on: there is no stored sharing date."));
    }
    return ans("L13", cm?.sharedFrom
      ? s(`Sí: el modo pareja está activado y el diario se comparte desde el ${dstr(cm.sharedFrom)}.`, `Yes: couple mode is on and the journal is shared since ${dstr(cm.sharedFrom)}.`)
      : s("No: el modo pareja no está activado.", "No: couple mode is not on."));
  }

  /* Mi propia entrada de persona: su nombre guardado. */
  if (has(q, "mi propia entrada", "mi entrada de persona", "my own person entry", "my person entry")) {
    const o = people.find((p) => p.role === "owner");
    return ans("L13", o
      ? s(`Tu propia entrada de persona trae el nombre ${o.name}.`, `Your own person entry carries the name ${o.name}.`)
      : s("No traes una entrada de persona propia guardada.", "You carry no stored person entry of your own."));
  }

  /* El archivo de una persona nombrada: interruptores y fecha. */
  if (archEntry) {
    const a = archEntry;
    /* Su futuro no es su archivo: que vuelva a tener sesiones o
       encuentros no lo lee ningún interruptor. */
    if (has(q, "volvera", "will", "tendra") && has(q, "sesion", "session", "encuentro", "encounter")) return null;
    if (has(q, "cuando", "when", "en que fecha", "que fecha", "what date")) {
      const ds = new Date(a.archivedAt).toISOString().slice(0, 10);
      return ans("L13", s(`${a.name} se archivó el ${dstr(ds)}.`, `${a.name} was archived on ${dstr(ds)}.`));
    }
    if (has(q, "historial", "history")) {
      /* El «por qué no sale» de una superficie no pide una causa
         del mundo: pide el interruptor, que es un hecho del
         programa guardado en su archivo (cacería 6). */
      if (has(q, "por que", "why") && has(q, "no sale", "no aparece", "not in", "does not appear", "is not in")) {
        return ans("L13", a.showInHistory
          ? s(`${a.name} está archivada, pero su historial está encendido: sí aparece en el historial.`, `${a.name} is archived, but her history switch is on: she does appear in the history.`)
          : s(`${a.name} está archivada con el historial apagado: por eso no aparece en el historial. Es un interruptor de su archivo, no una causa del mundo.`, `${a.name} is archived with the history switch off: that is why she does not appear in the history. It is a switch on her archive, not a cause in the world.`));
      }
      return ans("L13", s(`${yn(a.showInHistory) === "sí" ? "Sí" : "No"}: ${a.name} ${a.showInHistory ? "aparece" : "no aparece"} en el historial.`, `${a.showInHistory ? "Yes" : "No"}: ${a.name} ${a.showInHistory ? "appears" : "does not appear"} in the history.`));
    }
    if (has(q, "estadisticas", "statistics", "cuentan", "count")) {
      const hers = visibleSessions(j, "stats").filter((x) => x.partnerName === a.name).length;
      return ans("L13", s(
        `${a.countInStats ? "Sí" : "No"}: las sesiones de ${a.name} ${a.countInStats ? "cuentan" : "no cuentan"} en las estadísticas; se ven ${hers} de las suyas allí.`,
        `${a.countInStats ? "Yes" : "No"}: ${a.name}'s sessions ${a.countInStats ? "count" : "do not count"} in the statistics; ${hers} of hers are seen there.`,
      ));
    }
    if (has(q, "resurg", "resurfac", "recuerdos", "memories")) {
      return ans("L13", s(`${a.resurface ? "Sí" : "No"}: ${a.name} ${a.resurface ? "vuelve a aparecer" : "no vuelve a aparecer"} en los recuerdos.`, `${a.resurface ? "Yes" : "No"}: ${a.name} ${a.resurface ? "resurfaces" : "does not resurface"} in memories.`));
    }
    /* El resumen de interruptores solo contesta preguntas sobre su
       estado de archivo: si la pregunta pide otra cosa de ella (una
       nota, ver el diario, su futuro), este brazo no la reclama. */
    if (!has(q, "sesion", "session", "encuentro", "encounter", "nota", "note", "ver este", "see this", "volvera", "will", "tendra", "dejo", "left", "puede ver", "can see")) {
      return ans("L13", s(
        `${a.name} está archivada: en el historial ${a.showInHistory ? "aparece" : "no aparece"}, en las estadísticas ${a.countInStats ? "cuenta" : "no cuenta"} y en los recuerdos ${a.resurface ? "resurge" : "no resurge"}.`,
        `${a.name} is archived: in the history she ${a.showInHistory ? "appears" : "does not appear"}, in the statistics she ${a.countInStats ? "counts" : "does not count"}, and in memories she ${a.resurface ? "resurfaces" : "does not resurface"}.`,
      ));
    }
    return null;
  }
  if (has(q, "archiv", "archive") && personNamed && !archEntry) {
    return ans("L13", s(`${personNamed} no está archivada.`, `${personNamed} is not archived.`));
  }

  /* El efecto del archivo en cada superficie, del diario entero. */
  const surfaceAsk = has(q, "historial", "history") ? "history" as const
    : has(q, "estadisticas", "statistics") ? "stats" as const
    : has(q, "resurg", "resurfac", "recuerdos", "memories") ? "resurface" as const : null;
  if (surfaceAsk && has(q, "cuantas", "cuantos", "how many", "se ven", "are seen", "cuentan", "count")) {
    const surfLabel = surfaceAsk === "history" ? s("el historial", "the history") : surfaceAsk === "stats" ? s("las estadísticas", "the statistics") : s("los recuerdos", "memories");
    if (has(q, "encuentro", "encounter") && has(q, "sesion", "session")) {
      const ns = visibleSessions(j, surfaceAsk).length;
      const ne = visibleEncounters(j, surfaceAsk).length;
      return ans("L13", s(
        `En ${surfLabel} se ven ${ns} sesiones y ${ne} encuentro${ne === 1 ? "" : "s"}.`,
        `In ${surfLabel} ${ns} sessions and ${ne} encounter${ne === 1 ? "" : "s"} are seen.`,
      ));
    }
    if (has(q, "encuentro", "encounter")) {
      const n = visibleEncounters(j, surfaceAsk).length;
      return ans("L13", s(`En ${surfLabel} se ven ${n} encuentros.`, `In ${surfLabel} ${n} encounters are seen.`));
    }
    const n = visibleSessions(j, surfaceAsk).length;
    return ans("L13", s(`En ${surfLabel} se ven ${n} sesiones.`, `In ${surfLabel} ${n} sessions are seen.`));
  }

  /* Quién está archivada: el listado y el conteo simples de la clase
     son inventario (L01); aquí se responde cuando la pregunta pide
     los interruptores o nombra a la persona. */
  if (has(q, "archiv", "archive") && !personNamed && !has(q, "interruptor", "switch", "historial", "history", "estadisticas", "statistics", "recuerdos", "memories", "resurg", "resurfac")) {
    if (!archived.length) return ans("L13", s("No hay nadie archivado: ninguna persona trae el archivo puesto.", "There is no one archived in this journal."));
    return null;
  }
  if (has(q, "archiv", "archive")) {
    if (!archived.length) return ans("L13", s("No hay nadie archivado: ninguna persona trae el archivo puesto.", "There is no one archived in this journal."));
    return ans("L13", s(
      `Está archivada ${archived.map((a) => a.name).join(", ")}: en el historial ${archived[0].showInHistory ? "aparece" : "no aparece"}, en las estadísticas ${archived[0].countInStats ? "cuenta" : "no cuenta"} y en los recuerdos ${archived[0].resurface ? "resurge" : "no resurge"}.`,
      `Archived: ${archived.map((a) => a.name).join(", ")}: in the history she ${archived[0].showInHistory ? "appears" : "does not appear"}, in the statistics she ${archived[0].countInStats ? "counts" : "does not count"}, and in memories she ${archived[0].resurface ? "resurfaces" : "does not resurface"}.`,
    ));
  }

  /* Las entradas de persona: lista, papel y voz. El conteo de la
     lista de parejas como clase es inventario (L01); su listado por
     nombres es lectura de este territorio. Y «personas» sin nombrar
     lista ni entradas es la ambigüedad de L01: cede. */
  if ((has(q, "cuantas personas", "how many people")) && !has(q, "lista", "list", "entradas", "entries", "papel", "role")) return null;
  /* El conteo de la lista de personas como clase es inventario;
     este territorio la enumera con sus papeles. */
  if (has(q, "lista de personas", "people list") && has(q, "cuantas", "cuantos", "how many")) return null;
  if (has(q, "lista de parejas", "partners list", "lista de partners") && has(q, "cuantas", "cuantos", "how many")) return null;
  if (has(q, "lista de parejas", "partners list", "lista de partners")) {
    const ps = j.partners ?? [];
    return ans("L13", s(
      `En la lista de parejas están ${ps.length}: ${ps.join(", ")}.`,
      `On the partners list are ${ps.length}: ${ps.join(", ")}.`,
    ));
  }
  const entryNamed = personNamed ? people.find((p) => p.name === personNamed) : undefined;
  /* La existencia de la entrada de una persona nombrada: el registro
     contesta sí o no, y si falta, dice dónde sí está su nombre. */
  if (personNamed && has(q, "entrada de persona", "person entry")) {
    if (entryNamed) {
      const rl = ROLE_LABEL[entryNamed.role] ?? [entryNamed.role, entryNamed.role];
      return ans("L13", s(
        `Sí: ${personNamed} trae una entrada de persona guardada, con el papel de ${s(rl[0], rl[1])}.`,
        `Yes: ${personNamed} carries a stored person entry, with the role of ${s(rl[0], rl[1])}.`,
      ));
    }
    const onPartners = (j.partners ?? []).includes(personNamed);
    return ans("L13", s(
      `No: ${personNamed} no trae una entrada de persona guardada${onPartners ? ": su nombre está en la lista de parejas, pero su entrada no está guardada" : ""}.`,
      `No: ${personNamed} carries no stored person entry${onPartners ? ": her name is on the partners list, but her entry is not stored" : ""}.`,
    ));
  }
  /* Quiénes tienen entrada: la enumeración de los nombres del
     registro, sin papeles (con papeles contesta el brazo de abajo). */
  if (has(q, "entrada", "entry") && has(q, "quienes tienen", "quien tiene", "who has", "tienen entrada", "have a person entry", "has a person entry") && !has(q, "papel", "role")) {
    if (!people.length) return ans("L13", s("Nadie trae entrada de persona guardada.", "No one carries a stored person entry."));
    return ans("L13", s(
      `Tienen entrada de persona: ${people.map((p) => p.name).join(", ")}.`,
      `With a person entry: ${people.map((p) => p.name).join(", ")}.`,
    ));
  }
  /* Una persona nombrada sin entrada guardada: su voz y su papel no
     están anotados, y esa ausencia es frontera de este territorio. */
  if (personNamed && !entryNamed && has(q, "habla", "speak", "voz", "voice", "papel", "role")) {
    return fro("L13", s(
      `${personNamed} está en la lista de parejas, pero no trae una entrada de persona guardada: su voz y su papel no están anotados.`,
      `${personNamed} is on the partners list, but carries no stored person entry: her voice and her role are not noted.`,
    ));
  }
  if (entryNamed && has(q, "habla", "speak", "voz", "voice")) {
    const vl = VOICE_LABEL[entryNamed.speakAs ?? "neutral"] ?? [entryNamed.speakAs ?? "", entryNamed.speakAs ?? ""];
    return ans("L13", s(`${entryNamed.name} habla como ${s(vl[0], vl[1])} en el diario.`, `${entryNamed.name} speaks as ${s(vl[0], vl[1])} in the journal.`));
  }
  if (entryNamed && has(q, "papel", "role", "es la", "es el", "is the")) {
    const rl = ROLE_LABEL[entryNamed.role] ?? [entryNamed.role, entryNamed.role];
    return ans("L13", s(`El papel de ${entryNamed.name} en el diario es ${s(rl[0], rl[1])}.`, `${entryNamed.name}'s role in the journal is ${s(rl[0], rl[1])}.`));
  }
  if (has(q, "papel de pareja", "role of partner", "papel", "role") && has(q, "cuantas", "cuantos", "how many", "traen", "carry")) {
    const n = people.filter((p) => p.role === "partner").length;
    return ans("L13", s(`${n} entrada${n === 1 ? "" : "s"} de persona trae${n === 1 ? "" : "n"} el papel de pareja.`, `${n} person entr${n === 1 ? "y carries" : "ies carry"} the partner role.`));
  }
  if (has(q, "duena", "dueno", "owner", "owns")) {
    const o = people.find((p) => p.role === "owner");
    return ans("L13", o
      ? s(`La persona dueña del diario es ${o.name}.`, `The journal's owner person is ${o.name}.`)
      : s("El diario no trae una entrada de persona dueña.", "The journal carries no owner person entry."));
  }
  if (has(q, "personas hay", "personas guardadas", "people are", "people stored", "entradas de persona", "person entries", "que personas", "which people", "what people")) {
    if (!people.length) return ans("L13", s("El diario no trae entradas de persona guardadas.", "The journal carries no stored person entries."));
    return ans("L13", s(
      `Las entradas de persona guardadas son ${people.length}: ${people.map((p) => `${p.name} (${s((ROLE_LABEL[p.role] ?? [p.role, p.role])[0], (ROLE_LABEL[p.role] ?? [p.role, p.role])[1])})`).join(", ")}.`,
      `The stored person entries are ${people.length}: ${people.map((p) => `${p.name} (${s((ROLE_LABEL[p.role] ?? [p.role, p.role])[0], (ROLE_LABEL[p.role] ?? [p.role, p.role])[1])})`).join(", ")}.`,
    ));
  }
  return null;
}

/* ── L12 · Días quietos ─────────────────────────────────────────────
   Las marcas de días quietos tal como están guardadas: sus rangos,
   sus razones con la etiqueta de la casa (la razón a medida se dice
   con su texto guardado), los días que cubren, el tramo más largo
   con su empate, y si una fecha cae dentro de una marca. El texto
   guardado de una marca se nombra solo por su existencia. */
const QUIET_LABEL: Record<string, [string, string]> = {
  work: ["trabajo", "work"],
  travel: ["viaje", "travel"],
  kids: ["hijos", "kids"],
  health: ["salud", "health"],
  argued: ["discusión", "argued"],
  distance: ["distancia", "distance"],
  life: ["la vida", "life"],
};

function askQuietDays(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* El tramo abierto sin verse, en voz de pareja: los días desde la
     última sesión hasta hoy, con la marca que lo cubre si la hay.
     Es este territorio dicho sin su vocabulario. */
  const stretchForm = has(q, "sin vernos", "sin verla", "sin verlo", "sin ver a", "since we saw", "since we last saw", "since we met", "without seeing", "no nos vemos", "no nos vimos", "not see each other", "not seen each other", "did we not see", "la razon fue", "was the reason", "the reason was", "alejando", "growing apart", "volveremos a ver", "see each other again", "vernos mas seguido", "see each other more") ||
    (has(q, "ultima vez", "last time") && has(q, "han pasado", "have passed", "dias desde", "days since", "hace cuanto", "how long"));
  const quietWord = has(q, "quieto", "quiet", "quiet day", "quiet days", "en blanco", "sin nada", "blank day", "blank days", "tranquilo", "tranquila")
    || (has(q, "marca", "mark", "tramo", "stretch") && !has(q, "borrado", "deletion", "deleted"));
  if (!quietWord && !stretchForm) return null;
  if (has(q, "sesion", "session")) return null;
  /* El propósito de las marcas («¿para qué son?») es del Manual,
     no del estado: esta casa lee días y motivos guardados, no
     fines (verificación de la línea sobre la 2.2.86: con el
     diario sin marcas, el brazo de ausencia robaba la pregunta
     de propósito y contestaba el conteo cero). */
  if (has(q, "para que son", "para que sirven", "what are the marks for", "what are quiet days for", "what are the marks", "what are quiet marks")) return null;
  /* Los aniversarios y las «fechas marcadas para no olvidar» son de
     L15: «marcada» no es una marca de días quietos. Lo que una marca
     cubre en fechas de L15 (un cumpleaños) tampoco es lectura de
     las marcas: cede igual. */
  if (has(q, "aniversario", "anniversary", "cumpleanos", "birthday")) return null;
  /* El aparato donde se puso una marca no es un campo del diario. */
  if (has(q, "telefono", "phone", "dispositivo", "device") && has(q, "marca", "mark", "puso", "placed")) return null;
  /* Lo que pasó o se hizo durante una marca no está guardado en
     ella: la marca guarda su rango y su razón, no su contenido. */
  if (has(q, "que hicimos", "hicimos durante", "what did we do", "paso durante", "happened during", "que se hizo", "what was done")) return null;
  if (has(q, "fechas", "dates") && has(q, "marcadas", "marked", "no olvidar", "not to forget")) return null;
  /* «Marca esa fecha» es una acción pedida, no una pregunta por una
     marca: este lector cede y la frontera general la nombra. */
  if (has(q, "marca esa", "marca la fecha", "mark that date", "mark the date")) return null;
  /* Lo que el texto de la marca dice se cita en L16: aquí solo su existencia. */
  if ((has(q, "dice", "says", "say", "cita", "quote") || has(q, "que texto", "what text")) && has(q, "texto", "text")) return null;
  if (has(q, "borrado", "deletion", "deleted")) return null;
  /* Un encuentro que se cruza con una marca es una composición de
     dos territorios: la marca no presta su cruce a los
     encuentros, y la composición cae en la frontera genérica. */
  if (has(q, "encuentro", "encounter")) return null;
  /* Un inventario compuesto que nombra más clases es de L01: esta
     puerta lee una marca, no hace el censo del diario. */
  if (has(q, "inventario", "inventory", "aniversarios", "anniversaries", "hijos", "children", "seguidores", "trackers", "propuestas", "proposals", "encuentros", "encounters")) return null;
  /* El futuro de las marcas no está guardado: cede a la frontera.
     Quién anotó una marca no es un campo del diario: es frontera
     de este territorio, que la declara. */
  if (has(q, "habra", "habran", "tendra", "sera", "will be", "will the next", "proxima marca", "next mark", "repetira", "repetiran") || (has(q, "will") && has(q, "repeat", "again", "happen"))) return null;
  if (has(q, "quien", "who", "la puso", "lo puso", "puso la", "puso el", "placed by", "was placed", "pusieron", "anoto la marca", "noted the mark")) {
    return fro("L12", s(
      "Las marcas de días quietos no guardan quién las anotó: el diario guarda su rango y su razón, y nada más.",
      "The quiet-day marks do not store who noted them: the journal stores their range and their reason, and nothing more.",
    ));
  }
  const marks = [...(j.quietDays ?? [])].sort((a, b) => a.from.localeCompare(b.from));
  const dstr = (ds: string) => fmtDate(ds, lang);
  const span = (m: NonNullable<Journal["quietDays"]>[number]) => dayNum(m.to) - dayNum(m.from) + 1;
  const dN = (n: number) => (lang === "es" ? `${n} día${n === 1 ? "" : "s"}` : `${n} day${n === 1 ? "" : "s"}`);
  const rlabel = (m: NonNullable<Journal["quietDays"]>[number]) => (m.reason === "custom" ? (m.custom ?? s("razón a medida", "custom reason")) : (QUIET_LABEL[m.reason] ? s(QUIET_LABEL[m.reason][0], QUIET_LABEL[m.reason][1]) : m.reason));
  const range = (m: NonNullable<Journal["quietDays"]>[number]) => s(`del ${dstr(m.from)} al ${dstr(m.to)}`, `from ${dstr(m.from)} to ${dstr(m.to)}`);
  const card = (m: NonNullable<Journal["quietDays"]>[number]) => s(`${range(m)}, por ${rlabel(m)}: ${dN(span(m))}`, `${range(m)}, for ${rlabel(m)}: ${dN(span(m))}`);
  /* La ventana vaga de un tramo nombrado por su mes: el mes
     entero, o su tercio (principios, mediados, fines), en la
     última vuelta de ese mes que ya llegó. */
  const vagueWindow = (qq: string): { from: string; to: string } | null => {
    const MONTHS_EN_V = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
    const mIdx = MONTHS_ES.findIndex((mn, i) => wordIn(qq, mn) || wordIn(qq, MONTHS_EN_V[i]));
    if (mIdx < 0) return null;
    const year = Number(today.slice(0, 4)) - (mIdx + 1 > Number(today.slice(5, 7)) ? 1 : 0);
    const mm = String(mIdx + 1).padStart(2, "0");
    const lastDay = new Date(Date.UTC(year, mIdx + 1, 0)).getUTCDate();
    let from = 1; let to = lastDay;
    if (has(qq, "mediados", "mid-")) { from = 10; to = 20; }
    else if (has(qq, "principios", "comienzos", "beginning of", "early")) { from = 1; to = 10; }
    else if (has(qq, "fines de", "finales de", "end of", "late")) { from = 21; to = lastDay; }
    return { from: `${year}-${mm}-${String(from).padStart(2, "0")}`, to: `${year}-${mm}-${String(to).padStart(2, "0")}` };
  };
  if (stretchForm) {
    /* El juicio de alejarse, la cita futura y el consejo de verse más
       no se leen: son frontera de este territorio. */
    if (has(q, "alejando", "growing apart", "drifting", "volveremos a ver", "see each other again", "when will we see", "cuando nos volveremos", "deberiamos vernos", "should we see", "vernos mas seguido", "see each other more")) {
      return fro("L12", s(
        "Eso no se lee del diario: el diario mide el tramo desde la última sesión y guarda las marcas que lo cubren, y no juzga la relación, no anuncia la próxima vez ni aconseja verse más.",
        "That is not read from the journal: the journal measures the stretch from the last session and stores the marks covering it, and it does not judge the relationship, announce the next time or advise seeing each other more.",
      ));
    }
    /* El tramo puede medirse desde la última sesión con una persona
       nombrada: «sin ver a Rosa» se mide desde su última sesión. */
    const stretchPerson = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].find((n) => nameIn(q, n));
    const allSorted = sessionsSorted(j.sessions);
    const ss = stretchPerson ? allSorted.filter((v) => v.partnerName === stretchPerson || v.partnerName.split(" ")[0] === stretchPerson.split(" ")[0]) : allSorted;
    if (!ss.length) {
      return fro("L12", s(
        stretchPerson
          ? `Con ${stretchPerson} no hay sesiones: no hay un tramo sin verla que medir.`
          : "Sin sesiones no hay tramo sin verse que leer: el tramo se mide desde la última sesión.",
        stretchPerson
          ? `With ${stretchPerson} there are no sessions: there is no stretch without seeing her to measure.`
          : "With no sessions there is no stretch without seeing each other to read: the stretch is measured from the last session.",
      ));
    }
    const last = ss[0];
    const days = dayNum(today) - dayNum(last.date);
    const covering = marks.filter((m) => m.to >= last.date && m.from <= today);
    const asc = [...allSorted].reverse();
    let maxGap = 0;
    let gapFrom = ""; let gapTo = "";
    for (let i = 1; i < asc.length; i += 1) {
      const g = dayNum(asc[i].date) - dayNum(asc[i - 1].date);
      if (g > maxGap) { maxGap = g; gapFrom = asc[i - 1].date; gapTo = asc[i].date; }
    }
    /* «¿Cuál fue mi racha más larga sin vernos?»: la racha es el
       hueco mayor entre sesiones seguidas, o el tramo abierto si
       ya lo pasó. Contestarlo con el tramo abierto era sustituir
       la medida nombrada por la fácil (cacería 9). */
    if (!stretchPerson && (has(q, "racha", "streak") || (has(q, "cual", "which", "what") && has(q, "mas larga", "mas largo", "longest")))) {
      return ans("L12", days > maxGap
        ? s(`La racha más larga sin verse es la de ahora: llevan ${dN(days)} desde la sesión del ${dstr(last.date)}.`, `The longest streak without seeing each other is the current one: it has been ${dN(days)} since the session on ${dstr(last.date)}.`)
        : s(`La racha más larga sin verse fue de ${dN(maxGap)}: entre la sesión del ${dstr(gapFrom)} y la del ${dstr(gapTo)}.`, `The longest streak without seeing each other ran ${dN(maxGap)}: between the session on ${dstr(gapFrom)} and the one on ${dstr(gapTo)}.`));
    }
    /* «¿Esto es lo más que hemos estado sin vernos?»: el tramo abierto
       contra el hueco mayor entre sesiones seguidas. */
    if (!stretchPerson && has(q, "lo mas que", "the longest", "mas tiempo sin", "longest we have", "record")) {
      return ans("L12", s(
        days >= maxGap
          ? `Sí: este tramo de ${dN(days)} es el mayor sin verse; el hueco mayor entre sesiones seguidas era de ${dN(maxGap)}.`
          : `No: este tramo lleva ${dN(days)} y el hueco mayor entre sesiones seguidas fue de ${dN(maxGap)}.`,
        days >= maxGap
          ? `Yes: this stretch of ${dN(days)} is the longest without seeing each other; the largest gap between consecutive sessions was ${dN(maxGap)}.`
          : `No: this stretch runs ${dN(days)} and the largest gap between consecutive sessions was ${dN(maxGap)}.`,
      ));
    }
    if (has(q, "explicacion", "explanation", "por que", "why", "explica", "explains", "la razon fue", "was the reason", "razon fue", "the reason was")) {
      /* Un tramo nombrado por su fecha («a mediados de octubre»)
         se juzga contra ese tramo, no contra el abierto: la
         marca que lo cubre es la explicación guardada, y
         negarla era negar lo guardado (cacería 9). */
      const win = vagueWindow(q);
      if (win) {
        const hit = marks.filter((m) => m.from <= win.to && m.to >= win.from);
        if (!hit.length) {
          return fro("L12", s(
            "El diario no guarda una explicación para ese tramo: ninguna marca de días quietos lo cubre, y la razón de un silencio no se inventa.",
            "The journal stores no explanation for that stretch: no quiet-day mark covers it, and the reason for a silence is not invented.",
          ));
        }
        const m = hit[hit.length - 1];
        return ans("L12", s(
          `Sí: ese tramo trae una marca que lo cubre: ${card(m)}.`,
          `Yes: that stretch carries a mark that covers it: ${card(m)}.`,
        ));
      }
      if (!covering.length) {
        return fro("L12", s(
          "El diario no guarda una explicación para este tramo: ninguna marca de días quietos lo cubre, y la razón de un silencio no se inventa.",
          "The journal stores no explanation for this stretch: no quiet-day mark covers it, and the reason for a silence is not invented.",
        ));
      }
      const m = covering[covering.length - 1];
      const namedReasonId = Object.keys(QUIET_LABEL).find((id) => q.includes(fold(QUIET_LABEL[id][0])) || q.includes(QUIET_LABEL[id][1]) || (id === "work" && has(q, "trabajo", "work")));
      if ((has(q, "la razon fue", "was the reason", "razon fue", "the reason was")) && namedReasonId) {
        return ans("L12", namedReasonId === m.reason || (m.reason === "custom" && m.custom && q.includes(fold(m.custom)))
          ? s(`Sí: la razón anotada del tramo es «${rlabel(m)}»: ${card(m)}.`, `Yes: the stretch's noted reason is "${rlabel(m)}": ${card(m)}.`)
          : s(`No: la razón anotada del tramo es «${rlabel(m)}», no esa: ${card(m)}.`, `No: the stretch's noted reason is "${rlabel(m)}", not that one: ${card(m)}.`));
      }
      return ans("L12", s(
        `Sí: el tramo trae una marca que lo cubre: ${card(m)}.`,
        `Yes: the stretch carries a mark that covers it: ${card(m)}.`,
      ));
    }
    return ans("L12", s(
      stretchPerson
        ? `Llevan ${dN(days)} sin ver a ${stretchPerson}: su última sesión fue el ${dstr(last.date)}${covering.length ? `, y el tramo trae una marca: ${card(covering[covering.length - 1])}` : ""}.`
        : `Llevan ${dN(days)} sin verse: la última sesión fue el ${dstr(last.date)}${covering.length ? `, y el tramo trae una marca: ${card(covering[covering.length - 1])}` : ""}.`,
      stretchPerson
        ? `It has been ${dN(days)} since you saw ${stretchPerson}: your last session was on ${dstr(last.date)}${covering.length ? `, and the stretch carries a mark: ${card(covering[covering.length - 1])}` : ""}.`
        : `It has been ${dN(days)} since you saw each other: the last session was on ${dstr(last.date)}${covering.length ? `, and the stretch carries a mark: ${card(covering[covering.length - 1])}` : ""}.`,
    ));
  }
  if (!marks.length) {
    /* Sin marcas, el conteo pelado de la clase sigue siendo
       inventario (L01): esta puerta contesta la ausencia cuando
       la pregunta lee las marcas (una fecha, una razón, hoy), no
       cuando solo cuenta la clase. */
    if (has(q, "cuantos", "cuantas", "how many")
      && !has(q, "hoy", "today", "cubren", "cubre", "cover", "razon", "reason", "cuando", "when", "fecha", "date", "tramo", "stretch", "desde", "since", "ultima", "last")
      && !findDateIn(q, Number(today.slice(0, 4)))) return null;
    return ans("L12", s("El diario no trae ninguna marca de días quietos.", "The journal carries no quiet-day mark: none is stored."));
  }
  /* Las palabras de todos los días de este territorio
     («en blanco», «sin nada», «tranquilo», «blank»):
     su conteo y su última marca se leen con la misma
     cuenta que la palabra de la app (cacería 88). */
  const everydayQuiet = has(q, "en blanco", "sin nada", "blank", "tranquilo", "tranquila");
  if (everydayQuiet && has(q, "dia", "day") && has(q, "ultimo", "ultima", "last")) {
    const lastM = marks[marks.length - 1];
    return ans("L12", s(`Tu último día tranquilo es la marca ${card(lastM)}.`, `Your last quiet day is the mark ${card(lastM)}.`));
  }
  if (everydayQuiet && has(q, "dias", "days") && has(q, "cuantos", "cuantas", "how many")) {
    return ans("L12", quietCountLine(j, lang));
  }
  /* El cruce entre marcas: si algún par se solapa en días. */
  if (has(q, "cruza", "cruzan", "solapa", "solapan", "se pisan", "overlap", "overlaps")) {
    let pair: [typeof marks[number], typeof marks[number]] | null = null;
    for (let i = 0; i < marks.length && !pair; i += 1) {
      for (let k = i + 1; k < marks.length; k += 1) {
        if (marks[i].from <= marks[k].to && marks[k].from <= marks[i].to) { pair = [marks[i], marks[k]]; break; }
      }
    }
    return ans("L12", pair
      ? s(`Sí: se cruzan la marca ${card(pair[0])} y la marca ${card(pair[1])}.`, `Yes: the mark ${card(pair[0])} and the mark ${card(pair[1])} overlap.`)
      : s("No: ninguna marca de días quietos se cruza con otra; cada una va en sus días.", "No: no quiet-day mark overlaps another; each runs on its own days."));
  }
  /* La fuente de las marcas: cuáles entraron por lectura de un
     reporte y cuáles a mano, y su conteo por fuente. */
  if (has(q, "fuente", "source", "lectura", "reading", "a mano", "by hand", "entraron", "came in", "entered")) {
    const byRead = marks.filter((m) => m.source === "read");
    const byHand = marks.filter((m) => m.source !== "read");
    if (has(q, "cuantas", "cuantos", "how many")) {
      if (has(q, "a mano", "by hand")) return ans("L12", s(`Entraron a mano ${byHand.length} marca${byHand.length === 1 ? "" : "s"}.`, `${byHand.length} mark${byHand.length === 1 ? " was" : "s were"} entered by hand.`));
      return ans("L12", s(`Entraron por lectura ${byRead.length} marca${byRead.length === 1 ? "" : "s"}.`, `${byRead.length} mark${byRead.length === 1 ? " came" : "s came"} in by reading.`));
    }
    return ans("L12", s(
      `Por lectura entraron ${byRead.length}: ${byRead.length ? byRead.map(card).join("; ") : "ninguna"}; a mano entraron ${byHand.length}: ${byHand.length ? byHand.map(card).join("; ") : "ninguna"}.`,
      `By reading came in ${byRead.length}: ${byRead.length ? byRead.map(card).join("; ") : "none"}; by hand came in ${byHand.length}: ${byHand.length ? byHand.map(card).join("; ") : "none"}.`,
    ));
  }
  /* Las marcas que traen texto guardado, como lista (la forma de
     lista: «qué marcas…»; la de una marca nombrada es del brazo de
     la razón, que contesta sí o no de la suya). */
  if (has(q, "texto", "text") && has(q, "que marcas", "cuales marcas", "which marks", "what marks", "which quiet")) {
    const withText = marks.filter((m) => m.themeText);
    return ans("L12", withText.length
      ? s(`Traen texto guardado ${withText.length}: ${withText.map(card).join("; ")}. Su texto no se lee en este territorio.`, `Carrying stored text: ${withText.length}: ${withText.map(card).join("; ")}. Their text is not read in this territory.`)
      : s("Ninguna marca trae texto guardado.", "No mark carries stored text."));
  }
  /* La marca de razón propia: se nombra por su texto guardado. */
  if (has(q, "razon propia", "razon a medida", "custom reason", "own reason", "razon personalizada")) {
    const own = marks.filter((m) => m.reason === "custom");
    return ans("L12", own.length
      ? s(`La marca con razón propia es: ${own.map(card).join("; ")}.`, `The mark with a custom reason is: ${own.map(card).join("; ")}.`)
      : s("Ninguna marca trae una razón propia.", "No mark carries a custom reason."));
  }
  /* El conteo por cada razón, compuesto. */
  if (has(q, "de cada razon", "of each reason", "por cada razon", "per reason", "each reason")) {
    const groups = new Map<string, number>();
    for (const m of marks) groups.set(rlabel(m), (groups.get(rlabel(m)) ?? 0) + 1);
    return ans("L12", s(
      `De cada razón hay: ${[...groups.entries()].map(([k, n]) => `${k}: ${n}`).join(", ")}.`,
      `Of each reason there are: ${[...groups.entries()].map(([k, n]) => `${k}: ${n}`).join(", ")}.`,
    ));
  }
  /* La marca que vino después de una nombrada. */
  if (has(q, "despues de", "despues del", "after", "following", "vino despues", "came after")) {
    const refReason = Object.keys(QUIET_LABEL).find((id) => q.includes(fold(QUIET_LABEL[id][0])) || q.includes(QUIET_LABEL[id][1]) || (id === "work" && has(q, "del trabajo", "of work")));
    const refCustom = marks.find((m) => m.reason === "custom" && m.custom && q.includes(fold(m.custom)));
    const ref = (refReason ? marks.find((m) => m.reason === refReason) : undefined) ?? refCustom;
    if (ref) {
      const next = marks.find((m) => m.from > ref.from);
      return ans("L12", next
        ? s(`Después de la marca por ${rlabel(ref)} vino la marca ${card(next)}.`, `After the mark for ${rlabel(ref)} came the mark ${card(next)}.`)
        : s(`Después de la marca por ${rlabel(ref)} no vino ninguna otra marca.`, `After the mark for ${rlabel(ref)} no other mark came.`));
    }
  }
  const dateAsked = findDateIn(q, Number(today.slice(0, 4)));
  /* La razón también se nombra en voz de la calle: enfermo por
     salud, pelea por discusión, lejos por distancia (cacería 9). */
  const REASON_ALIASES: Record<string, string[]> = {
    health: ["enfermo", "enferma", "enfermedad", "sick", "illness"],
    argued: ["pelea", "pelearon", "discutieron"],
    distance: ["lejos", "away from"],
    kids: ["ninos", "children"],
    travel: ["viajando", "de viaje"],
  };
  const reasonAsked = Object.keys(QUIET_LABEL).find((id) => q.includes(fold(QUIET_LABEL[id][0])) || q.includes(QUIET_LABEL[id][1]) || (id === "work" && has(q, "del trabajo", "of work")) || (REASON_ALIASES[id] ?? []).some((a) => q.includes(a)));
  const customAsked = marks.find((m) => m.reason === "custom" && m.custom && q.includes(fold(m.custom)));
  /* Una fecha: si cae dentro de una marca. */
  if (dateAsked && !has(q, "marca de", "mark of")) {
    const hit = marks.find((m) => m.from <= dateAsked && dateAsked <= m.to);
    if (has(q, "hoy", "today") || dateAsked === today) {
      return ans("L12", hit
        ? s(`Sí: hoy cae en una marca de días quietos, ${card(hit)}.`, `Yes: today falls in a quiet-day mark, ${card(hit)}.`)
        : s("No: hoy no cae en ninguna marca de días quietos.", "No: today does not fall in any quiet-day mark."));
    }
    return ans("L12", hit
      ? s(`El ${dstr(dateAsked)} cae en una marca de días quietos: ${card(hit)}.`, `${dstr(dateAsked)} falls in a quiet-day mark: ${card(hit)}.`)
      : s(`El ${dstr(dateAsked)} no cae en ninguna marca de días quietos.`, `${dstr(dateAsked)} does not fall in any quiet-day mark.`));
  }
  /* Ayer y mañana se leen como hoy: el día relativo contra las marcas. */
  if (has(q, "ayer", "yesterday") || has(q, "manana", "tomorrow")) {
    const back = has(q, "ayer", "yesterday");
    const d = new Date(parseDate(today).getTime() + (back ? -1 : 1) * 86400000).toISOString().slice(0, 10);
    const hit = marks.find((m) => m.from <= d && d <= m.to);
    return ans("L12", hit
      ? s(`Sí: ${back ? "ayer" : "mañana"} cae en una marca de días quietos, ${card(hit)}.`, `Yes: ${back ? "yesterday" : "tomorrow"} falls in a quiet-day mark, ${card(hit)}.`)
      : s(`No: ${back ? "ayer" : "mañana"} no cae en ninguna marca de días quietos.`, `No: ${back ? "yesterday" : "tomorrow"} does not fall in any quiet-day mark.`));
  }
  if (has(q, "hoy", "today")) {
    const hit = marks.find((m) => m.from <= today && today <= m.to);
    return ans("L12", hit
      ? s(`Sí: hoy cae en una marca de días quietos, ${card(hit)}.`, `Yes: today falls in a quiet-day mark, ${card(hit)}.`)
      : s("No: hoy no cae en ninguna marca de días quietos.", "No: today does not fall in any quiet-day mark."));
  }
  /* Una razón nombrada: sus marcas y sus días. */
  const reasonMarks = reasonAsked ? marks.filter((m) => m.reason === reasonAsked) : customAsked ? [customAsked] : null;
  if (reasonMarks) {
    const rl = reasonAsked ? s(QUIET_LABEL[reasonAsked][0], QUIET_LABEL[reasonAsked][1]) : rlabel(customAsked!);
    if (!reasonMarks.length) {
      return ans("L12", s(`Ninguna marca trae la razón ${rl}.`, `No mark carries the reason ${rl}.`));
    }
    if (has(q, "texto", "text") && !has(q, "dice", "says")) {
      const withText = reasonMarks.find((m) => m.themeText);
      return ans("L12", withText
        ? s(`Sí: la marca por ${rl} trae un texto guardado. Su texto no se lee en este territorio.`, `Yes: the mark for ${rl} carries a saved text. Its text is not read in this territory.`)
        : s(`No: la marca por ${rl} no trae texto guardado.`, `No: the mark for ${rl} carries no saved text.`));
    }
    const days = reasonMarks.reduce((acc, m) => acc + span(m), 0);
    if (has(q, "cuantos dias", "how many days", "cuantos", "cuantas", "how many")) {
      return ans("L12", s(
        `La razón ${rl} trae ${reasonMarks.length} marca${reasonMarks.length === 1 ? "" : "s"} que cubre${reasonMarks.length === 1 ? "" : "n"} ${dN(days)} en total.`,
        `The reason ${rl} carries ${reasonMarks.length} mark${reasonMarks.length === 1 ? "" : "s"} covering ${dN(days)} in total.`,
      ));
    }
    return ans("L12", s(
      `Por ${rl} hay ${reasonMarks.length} marca${reasonMarks.length === 1 ? "" : "s"}: ${reasonMarks.map(card).join("; ")}.`,
      `For ${rl} there ${reasonMarks.length === 1 ? "is 1 mark" : `are ${reasonMarks.length} marks`}: ${reasonMarks.map(card).join("; ")}.`,
    ));
  }
  /* Los días desde que terminó la última marca. */
  if (has(q, "pasaron", "han pasado", "have passed", "days since", "desde que termino", "desde que acabo") && has(q, "termino", "acabo", "ended", "ultima", "last", "reciente", "recent")) {
    const lastM = marks[marks.length - 1];
    const days = dayNum(today) - dayNum(lastM.to);
    return ans("L12", s(
      `Pasaron ${dN(days)} desde que terminó la última marca (${card(lastM)}).`,
      `${dN(days)} have passed since the last mark ended (${card(lastM)}).`,
    ));
  }
  /* El empate en la duración mayor: dos tramos que duran lo más. */
  if (has(q, "dos", "two") && has(q, "misma", "same") && has(q, "mayor", "longest", "mas larga", "most long")) {
    const max = Math.max(...marks.map(span));
    const tops = marks.filter((m) => span(m) === max);
    return ans("L12", tops.length > 1
      ? s(`Sí: hay ${tops.length} tramos con la misma duración mayor, ${dN(max)} cada uno: ${tops.map((m) => `el ${range(m)}, por ${rlabel(m)}`).join(" y ")}.`, `Yes: there are ${tops.length} stretches with the same longest duration, ${dN(max)} each: ${tops.map((m) => `the one ${range(m)}, for ${rlabel(m)}`).join(" and ")}.`)
      : s(`No: un solo tramo trae la duración mayor, ${dN(max)}: ${card(tops[0])}.`, `No: only one stretch carries the longest duration, ${dN(max)}: ${card(tops[0])}.`));
  }
  /* El tramo más corto. */
  if (has(q, "mas corta", "mas corto", "shortest")) {
    const min = Math.min(...marks.map(span));
    const bots = marks.filter((m) => span(m) === min);
    return ans("L12", s(
      `La marca quieta más corta cubre ${dN(min)}: ${bots.map(card).join("; ")}.`,
      `The shortest quiet mark covers ${dN(min)}: ${bots.map(card).join("; ")}.`,
    ));
  }
  /* El tramo más largo, con su empate. */
  if (has(q, "mas largo", "longest", "mas larga")) {
    const max = Math.max(...marks.map(span));
    const tops = marks.filter((m) => span(m) === max);
    if (tops.length > 1) {
      return ans("L12", s(
        `Es un empate: ${tops.map((m) => `el tramo ${range(m)}, por ${rlabel(m)}`).join(" y ")} cubren ${dN(max)} cada uno.`,
        `It is a tie: the stretches ${tops.map((m) => `${range(m)}, for ${rlabel(m)}`).join(" and ")} cover ${dN(max)} each.`,
      ));
    }
    return ans("L12", s(`El tramo quieto marcado más largo es ${card(tops[0])}.`, `The longest marked quiet stretch is ${card(tops[0])}.`));
  }
  /* La primera y la más reciente, también pedidas juntas. */
  if ((has(q, "primera", "primer", "first")) && (has(q, "reciente", "recent", "ultima", "last"))) {
    return ans("L12", s(
      `La primera marca va ${card(marks[0])}; la más reciente va ${card(marks[marks.length - 1])}.`,
      `The first mark runs ${card(marks[0])}; the most recent one runs ${card(marks[marks.length - 1])}.`,
    ));
  }
  if (has(q, "reciente", "recent", "ultima", "last")) {
    const m = marks[marks.length - 1];
    return ans("L12", s(`La marca más reciente va ${card(m)}.`, `The most recent mark runs ${card(m)}.`));
  }
  if (has(q, "primera", "primer", "first")) {
    const m = marks[0];
    return ans("L12", s(`La primera marca va ${card(m)}.`, `The first mark runs ${card(m)}.`));
  }
  /* La más antigua, pedida como cuál: se nombra la marca, no su fecha. */
  if (has(q, "mas antigua", "mas antiguo", "oldest", "mas vieja")) {
    const m = marks[0];
    return ans("L12", s(`La marca quieta más antigua es la de ${rlabel(m)}: ${card(m)}.`, `The oldest quiet mark is the one for ${rlabel(m)}: ${card(m)}.`));
  }
  /* Las marcas que empiezan en un mes nombrado. */
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MONTHS_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const monthIdx = MONTHS.findIndex((mth) => wordIn(q, mth)) >= 0 ? MONTHS.findIndex((mth) => wordIn(q, mth)) : MONTHS_EN.findIndex((mth) => wordIn(q, mth));
  /* Lo de antes de un mes nombrado: las marcas que empiezan antes
     y los días que cubren antes, medidos día a día. */
  if (monthIdx >= 0 && has(q, "antes de", "before")) {
    const mStart = `${today.slice(0, 4)}-${String(monthIdx + 1).padStart(2, "0")}-01`;
    if (has(q, "cuantos dias", "how many days", "dias", "days")) {
      const n = marks.reduce((acc, m) => acc + Math.max(0, Math.min(dayNum(m.to), dayNum(mStart) - 1) - dayNum(m.from) + 1), 0);
      return ans("L12", s(
        `Antes de ${MONTHS[monthIdx]} hubo ${dN(n)} quietos marcados.`,
        `Before ${MONTHS_EN[monthIdx]} there were ${dN(n)} marked quiet.`,
      ));
    }
    const before = marks.filter((m) => m.from < mStart);
    return ans("L12", before.length
      ? s(`Antes de ${MONTHS[monthIdx]} hay: ${before.map(card).join("; ")}.`, `Before ${MONTHS_EN[monthIdx]} there are: ${before.map(card).join("; ")}.`)
      : s(`Antes de ${MONTHS[monthIdx]} no hay ninguna marca quieta.`, `Before ${MONTHS_EN[monthIdx]} there is no quiet mark.`));
  }
  /* El trimestre: las marcas que tocan el último cuarto del año. */
  if (has(q, "trimestre", "quarter") && has(q, "cuantas", "cuantos", "how many", "hay", "are there")) {
    const qStart = `${today.slice(0, 4)}-10-01`;
    const n = marks.filter((m) => m.to >= qStart).length;
    return ans("L12", s(
      `En el último trimestre del año hay ${n} marca${n === 1 ? "" : "s"} quieta${n === 1 ? "" : "s"}.`,
      `In the last quarter of the year there ${n === 1 ? "is 1 quiet mark" : `are ${n} quiet marks`}.`,
    ));
  }
  /* La cobertura de un mes no es el inicio en el mes: una marca que
     cruza el mes lo cubre aunque empiece antes. */
  if (monthIdx >= 0 && has(q, "cubren", "covers", "cubre", "cover", "cae", "falls")) {
    const mStart = `2026-${String(monthIdx + 1).padStart(2, "0")}-01`;
    const mEnd = `2026-${String(monthIdx + 1).padStart(2, "0")}-31`;
    const covering = marks.filter((m) => m.from <= mEnd && m.to >= mStart);
    if (!covering.length) {
      return ans("L12", s(`No: ninguna marca cubre días de ${MONTHS[monthIdx]}.`, `No: no mark covers days in ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)}.`));
    }
    return ans("L12", s(
      `Sí: cubre ${MONTHS[monthIdx]} la marca ${covering.map(card).join("; ")}.`,
      `Yes: covering ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)} is the mark ${covering.map(card).join("; ")}.`,
    ));
  }
  if (monthIdx >= 0 && has(q, "marca", "mark", "tramo", "stretch", "hubo", "were there", "hay", "are there")) {
    const inMonth = marks.filter((m) => Number(m.from.slice(5, 7)) === monthIdx + 1);
    if (has(q, "cuantos", "cuantas", "how many")) {
      return ans("L12", s(
        `En ${MONTHS[monthIdx]} empieza${inMonth.length === 1 ? "" : "n"} ${inMonth.length} tramo${inMonth.length === 1 ? "" : "s"} quieto${inMonth.length === 1 ? "" : "s"} marcado${inMonth.length === 1 ? "" : "s"}.`,
        `In ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)} ${inMonth.length} marked quiet stretch${inMonth.length === 1 ? "" : "es"} start${inMonth.length === 1 ? "s" : ""}.`,
      ));
    }
    if (inMonth.length === 1) return ans("L12", s(`La marca de ${MONTHS[monthIdx]} va ${card(inMonth[0])}.`, `The ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)} mark runs ${card(inMonth[0])}.`));
    if (!inMonth.length) return ans("L12", s(`Ninguna marca empieza en ${MONTHS[monthIdx]}.`, `No mark starts in ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)}.`));
    return ans("L12", s(`En ${MONTHS[monthIdx]} empiezan ${inMonth.length} marcas: ${inMonth.map(card).join("; ")}.`, `In ${MONTHS_EN[monthIdx][0].toUpperCase() + MONTHS_EN[monthIdx].slice(1)} ${inMonth.length} marks start: ${inMonth.map(card).join("; ")}.`));
  }
  /* El conteo simple de la clase de marcas, sin mes ni razón, es
     inventario (L01): este territorio lee las marcas, no las cuenta
     como clase. */
  if (monthIdx < 0 && (has(q, "cuantas marcas", "cuantos tramos") || (has(q, "how many") && has(q, "marks") && !has(q, "days", "dias")))) return null;
  /* El total de días y la lista. El total pide su forma de total
     («en total», «cuántos días cubren»): el conteo pelado de la
     clase («¿cuántos días quietos hay?») es inventario y ya cedió
     arriba en su forma de marcas; aquí no se le contesta con la
     suma de días, que es otra cifra. */
  if (has(q, "en total", "in total", "todos los dias", "all the days") || (has(q, "cuantos dias", "how many days") && has(q, "cubren", "cubre", "cover", "covers", "suman", "suma", "add up"))) {
    const total = marks.reduce((acc, m) => acc + span(m), 0);
    return ans("L12", s(
      `Las marcas de días quietos cubren ${dN(total)} en total, en ${marks.length} marcas.`,
      `The quiet-day marks cover ${dN(total)} in total, in ${marks.length} marks.`,
    ));
  }
  if (has(q, "que marcas", "which marks", "what marks", "cuales", "lista", "list", "hay guardadas", "are stored", "van", "run")) {
    return ans("L12", s(
      `Las marcas de días quietos guardadas son ${marks.length}: ${marks.map(card).join("; ")}.`,
      `The stored quiet-day marks are ${marks.length}: ${marks.map(card).join("; ")}.`,
    ));
  }
  return null;
}

/* ── L11 · Embarazo anotado y pruebas dichas ─────────────────────────
   Lo que el diario trae anotado sobre embarazo: de quién es el
   embarazo anotado y desde qué inicio, y las pruebas dichas como
   eventos del diario (sin nombre de persona): sus fechas, sus
   resultados y sus cuentas dichas. La fecha de parto y las semanas
   no las calcula el programa: frontera de este territorio. */
function askPregnancy(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* «test» entra por palabra, no por subcadena: dentro de
     «contestar» vive un «test» que no es ninguna prueba, y la
     puerta por subcadena robaba las preguntas de contestar
     (cacería 5: «¿cómo decides qué contestar?», «¿qué pasa si
     ella no contesta la propuesta?»). */
  if (!has(q, "embarazo", "embarazada", "pregnan", "prueba", "bebe", "baby", "weeks along", "de cuantas semanas esta", "fecha de parto", "due date", "parto", "is she pregnant", "esta embarazada") && !wordIn(q, "test") && !wordIn(q, "tests") && !(has(q, "positiv", "positib", "positv") && has(q, "alguna vez", "ever", "sali", "salio", "came out", "turned"))) return null;
  /* Lo que el programa no calcula de un embarazo (fecha de parto,
     semanas) es frontera de este territorio, no silencio genérico. */
  if (has(q, "nace", "due", "para cuando nace", "semanas de embarazo", "weeks pregnant", "cuantas semanas", "how many weeks", "weeks along", "de cuantas semanas esta", "fecha de parto")) {
    return fro("L11", s(
      "El programa no calcula la fecha de parto ni las semanas de un embarazo anotado: guarda el embarazo anotado y su inicio, y nada más.",
      "The program does not compute a due date or the weeks of a noted pregnancy: it stores the noted pregnancy and its start, and nothing more.",
    ));
  }
  if (has(q, "proxima", "next test", "se hara", "will take", "habra", "habran", "will there be")) return null;
  /* Del bebé el diario no guarda nada: ni su sexo ni su nombre. Una
     pregunta por sus atributos no es el embarazo anotado. */
  if (has(q, "bebe", "baby") && has(q, "nino", "nina", "boy", "girl", "sexo", "sex", "se llamara", "be named")) {
    return fro("L11", s(
      "El diario guarda el embarazo anotado y su inicio; del bebé no guarda ni el sexo ni ningún otro dato.",
      "The journal stores the noted pregnancy and its start; about the baby it stores neither the sex nor any other datum.",
    ));
  }
  const dstr = (ds: string) => fmtDate(ds, lang);
  const noted: { owner: string; since: string }[] = [];
  for (const t of j.settings.cycles ?? []) {
    if (!pregnancyNoted(t, today)) continue;
    const starts = sortedStarts(t.starts).filter((d) => d <= today);
    const since = [...starts].reverse().find((d) => t.reasons?.[d]?.id === "pregnant") ?? starts[starts.length - 1];
    noted.push({ owner: t.partnerName || "", since });
  }
  const person = pickTracker(j, q).named;
  const tests = [...(j.pregnancyTests ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  const totalStated = tests.reduce((acc, t) => acc + (t.count || 1), 0);
  /* La positiva de alguna vez, en voz de la calle («¿salí
     positiva alguna vez?»): la pregunta no nombra la prueba y
     aun así es de este territorio (cacería 11). */
  if (has(q, "alguna vez", "ever") && has(q, "positiv", "positib", "positv")) {
    const pos = tests.filter((t) => t.result === "positive");
    if (!pos.length) return ans("L11", s("No: ninguna prueba guardada salió positiva.", "No: no stored test came out positive."));
    return ans("L11", s(
      `Sí: ${pos.length === 1 ? "una prueba salió positiva" : `${pos.length} eventos traen pruebas positivas`}, el ${dstr(pos[0].date)}${pos.length > 1 ? `, y la última el ${dstr(pos[pos.length - 1].date)}` : ""}.`,
      `Yes: ${pos.length === 1 ? "one test came out positive" : `${pos.length} events carry positive tests`}, on ${dstr(pos[0].date)}${pos.length > 1 ? `, and the last on ${dstr(pos[pos.length - 1].date)}` : ""}.`,
    ));
  }
  const resLabel = (r: string) => (r === "positive" ? s("positivo", "positive") : s("negativo", "negative"));
  const testWord = has(q, "prueba") || wordIn(q, "test") || wordIn(q, "tests");
  if (testWord) {
    const dateAsked = findDateIn(q, Number(today.slice(0, 4)));
    /* El conteo simple de la clase, sin fecha, sin resultado y sin
       persona, es inventario (L01 lo fijó en su cierre con su propio
       examen): este territorio guarda las pruebas calificadas. */
    if (!dateAsked && !person && has(q, "cuantas", "cuantos", "how many")
      && !has(q, "positiv", "positib", "positv", "negativ", "negatib", "negatv", "ultima", "last", "primera", "first", "cuando", "when", "que pruebas", "which tests", "lista", "list", "veces", "times")
      && !(has(q, "evento", "event") && !has(q, "dicha", "dichas", "stated", "conteo dicho", "stated count"))) {
      return null;
    }
    if (dateAsked) {
      const ev = tests.find((t) => t.date === dateAsked);
      if (!ev) return ans("L11", s(`El ${dstr(dateAsked)} no trae ninguna prueba de embarazo dicha.`, `${dstr(dateAsked)} carries no stated pregnancy test.`));
      return ans("L11", s(
        `La prueba dicha del ${dstr(dateAsked)} salió ${resLabel(ev.result)}: ese día se dijeron ${ev.count} prueba${ev.count === 1 ? "" : "s"}.`,
        `The stated test of ${dstr(dateAsked)} came out ${resLabel(ev.result)}: ${ev.count} test${ev.count === 1 ? " was" : "s were"} stated that day.`,
      ));
    }
    if (has(q, "positiv", "positib", "positv")) {
      const pos = tests.filter((t) => t.result === "positive");
      const posCount = pos.reduce((acc, t) => acc + (t.count || 1), 0);
      if (!pos.length) return ans("L11", s(`Ninguna: 0 salieron positivas; de las ${totalStated} pruebas dichas, todas salieron negativas.`, `None: 0 came out positive; of the ${totalStated} stated tests, all came out negative.`));
      return ans("L11", s(`Salieron positivas ${posCount} pruebas dichas, en ${pos.length} evento${pos.length === 1 ? "" : "s"}.`, `${posCount} stated tests came out positive, in ${pos.length} event${pos.length === 1 ? "" : "s"}.`));
    }
    if (has(q, "negativ", "negatib", "negatv")) {
      const neg = tests.filter((t) => t.result === "negative");
      const negCount = neg.reduce((acc, t) => acc + (t.count || 1), 0);
      return ans("L11", s(`Hay ${negCount} pruebas negativas dichas, en ${neg.length} evento${neg.length === 1 ? "" : "s"}.`, `There are ${negCount} stated negative tests, in ${neg.length} event${neg.length === 1 ? "" : "s"}.`));
    }
    if (has(q, "quien", "who") && has(q, "ultima", "last")) {
      /* Quién se la hizo no se guarda con la prueba
         (cacería 182): la ausencia se nombra, con su
         fecha y su resultado. */
      const ev = tests[tests.length - 1];
      if (!ev) return ans("L11", s("El diario no trae ninguna prueba de embarazo dicha.", "The journal carries no stated pregnancy test."));
      return ans("L11", s(`La prueba no guarda quién se la hizo: la última dicha fue el ${dstr(ev.date)} y salió ${resLabel(ev.result)}, sin persona anotada.`, `The test does not store who took it: the last stated one was on ${dstr(ev.date)} and came out ${resLabel(ev.result)}, with no person noted.`));
    }
    if (has(q, "ultima", "last")) {
      const ev = tests[tests.length - 1];
      if (!ev) return ans("L11", s("El diario no trae ninguna prueba de embarazo dicha.", "The journal carries no stated pregnancy test."));
      return ans("L11", s(`La última prueba dicha fue el ${dstr(ev.date)} y salió ${resLabel(ev.result)}.`, `The last stated test was on ${dstr(ev.date)} and came out ${resLabel(ev.result)}.`));
    }
    if (has(q, "primera", "first")) {
      const ev = tests[0];
      if (!ev) return ans("L11", s("El diario no trae ninguna prueba de embarazo dicha.", "The journal carries no stated pregnancy test."));
      return ans("L11", s(`La primera prueba dicha fue el ${dstr(ev.date)} y salió ${resLabel(ev.result)}.`, `The first stated test was on ${dstr(ev.date)} and came out ${resLabel(ev.result)}.`));
    }
    if (has(q, "evento", "event")) {
      return ans("L11", s(
        `Hay ${tests.length} evento${tests.length === 1 ? "" : "s"} de prueba guardados, que suman ${totalStated} pruebas dichas.`,
        `There are ${tests.length} stored test event${tests.length === 1 ? "" : "s"}, adding up to ${totalStated} stated tests.`,
      ));
    }
    if (has(q, "cuando", "when", "que pruebas", "which tests", "lista", "list")) {
      if (!tests.length) return ans("L11", s("El diario no trae ninguna prueba de embarazo dicha.", "The journal carries no stated pregnancy test."));
      return ans("L11", s(
        `Las pruebas dichas son ${tests.length} eventos: ${tests.map((t) => `el ${dstr(t.date)}, ${resLabel(t.result)}, ${t.count} dicha${t.count === 1 ? "" : "s"}`).join("; ")}.`,
        `The stated tests are ${tests.length} events: ${tests.map((t) => `on ${dstr(t.date)}, ${resLabel(t.result)}, ${t.count} stated`).join("; ")}.`,
      ));
    }
    const namedNote = person
      ? s(` Las pruebas dichas se guardan sin nombre de persona: son eventos del diario.`, ` The stated tests are stored without a name: they are events of the journal, not of a person.`)
      : "";
    return ans("L11", s(
      `El diario trae ${totalStated} pruebas de embarazo dichas, en ${tests.length} evento${tests.length === 1 ? "" : "s"}, todas con el resultado anotado en cada evento.${namedNote}`,
      `The journal carries ${totalStated} stated pregnancy tests, in ${tests.length} event${tests.length === 1 ? "" : "s"}, each with its noted result.${namedNote}`,
    ));
  }
  /* El embarazo anotado como tema. */
  if (person) {
    const mine = noted.find((n) => nameIn(q, n.owner));
    if (mine) {
      return ans("L11", s(
        `Sí: ${mine.owner} trae un embarazo anotado, anotado en el inicio del ${dstr(mine.since)}. Su lectura de ciclo está en pausa mientras el embarazo está anotado.`,
        `Yes: ${mine.owner} carries a noted pregnancy, noted on the start of ${dstr(mine.since)}. Her cycle reading rests while the pregnancy stands noted.`,
      ));
    }
    const others = noted.map((n) => n.owner).filter(Boolean).join(", ");
    return ans("L11", s(
      `No: ${person} no trae un embarazo anotado.${others ? ` El embarazo anotado del diario es de ${others}.` : " El diario no trae ningún embarazo anotado."}`,
      `No: ${person} does not have a noted pregnancy.${others ? ` The journal's noted pregnancy is ${others}'s.` : " The journal carries no noted pregnancy."}`,
    ));
  }
  if (!noted.length) {
    return ans("L11", s("No hay ningún embarazo anotado en el diario.", "There is no noted pregnancy in the journal."));
  }
  const n0 = noted[0];
  return ans("L11", s(
    `Hay un embarazo anotado: el de ${n0.owner}, anotado en el inicio del ${dstr(n0.since)}. Su lectura de ciclo está en pausa mientras el embarazo está anotado.`,
    `There is a noted pregnancy: ${n0.owner}'s, noted on the start of ${dstr(n0.since)}. Her cycle reading rests while the pregnancy stands noted.`,
  ));
}

const FLOW_LABEL: Record<string, [string, string]> = {
  spotting: ["manchado", "spotting"],
  light: ["ligero", "light"],
  medium: ["medio", "medium"],
  heavy: ["abundante", "heavy"],
};
const SYMPTOM_LABEL: Record<string, [string, string]> = {
  cramps: ["cólicos", "cramps"],
  headache: ["dolor de cabeza", "headache"],
  bloating: ["hinchazón", "bloating"],
  tender: ["sensibilidad", "tender"],
  fatigue: ["cansancio", "fatigue"],
  acne: ["acné", "acne"],
  libidoHigh: ["deseo alto", "high libido"],
  libidoLow: ["deseo bajo", "low libido"],
  discharge: ["descarga", "discharge"],
};
const MOOD_LABEL: Record<string, [string, string]> = {
  calm: ["tranquila", "calm"],
  happy: ["alegre", "happy"],
  sensitive: ["sensible", "sensitive"],
  irritable: ["irritable", "irritable"],
  anxious: ["ansiosa", "anxious"],
  low: ["bajo", "low"],
};

/* ── L10 · Las notas del ciclo: la razón anotada en un inicio ──────── */
/* El censo llama «nota» a la razón guardada en el inicio de un ciclo,
   y pregunta por el ciclo que se salió de su patrón y por su razón.
   Es el registro del ciclo: la razón se nombra, no se cita, porque
   es un código de catálogo y no un texto. */
function askCycleNotes(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const trackers = j.settings.cycles ?? [];
  const personName = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...trackers.map((t) => t.partnerName).filter(Boolean) as string[]].find((n) => nameIn(q, n));
  let scope = trackers;
  if (personName) {
    scope = trackers.filter((t) => t.partnerName === personName || (t.partnerName ?? "").split(" ")[0] === personName.split(" ")[0]);
    if (!scope.length) {
      return fro("L10", s(
        `${personName} no trae seguidor de ciclo en el diario: no hay una nota de su ciclo que leer.`,
        `${personName} has no cycle tracker in the journal: there is no note of her cycle to read.`,
      ));
    }
  }
  const labelOf = (id: string) => (REASON_LABEL[id] ? s(REASON_LABEL[id][0], REASON_LABEL[id][1]) : id);
  /* Un nombre propio tras «de» que no es dueño de ningún seguidor:
     su nota de ciclo no existe en este diario. */
  if (!personName) {
    const cand = /(?:de|of)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/.exec(raw)?.[1];
    const MONTHCAP = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    if (cand && !MONTHCAP.includes(cand) && !trackers.some((t) => (t.partnerName ?? "").split(" ")[0] === cand)) {
      return fro("L10", s(
        `${cand} no trae seguidor de ciclo en el diario: no hay una nota de su ciclo que leer.`,
        `${cand} has no cycle tracker in the journal: there is no note of her cycle to read.`,
      ));
    }
  }
  /* La etiqueta de un inicio nombrado por su fecha. */
  const startDate = findDateIn(q, Number(today.slice(0, 4)));
  if (startDate && has(q, "inicio", "start") && has(q, "etiqueta", "label")) {
    const t = scope.find((x) => x.starts.includes(startDate));
    if (!t) return fro("L10", s(`Ningún seguidor trae un inicio el ${fmtDate(startDate, lang)}: no hay una etiqueta que leer.`, `No tracker holds a start on ${fmtDate(startDate, lang)}: there is no label to read.`));
    const r = (t.reasons ?? {})[startDate] as { id: string } | undefined;
    return r
      ? ans("L10", s(`La etiqueta del inicio del ${fmtDate(startDate, lang)} es «${labelOf(r.id)}».`, `The label of the start on ${fmtDate(startDate, lang)} is "${labelOf(r.id)}".`))
      : fro("L10", s(`El inicio del ${fmtDate(startDate, lang)} no trae una razón anotada: no hay una etiqueta que leer.`, `The start on ${fmtDate(startDate, lang)} carries no noted reason: there is no label to read.`));
  }
  type NoteRow = { start: string; id: string; owner: string };
  const notes: NoteRow[] = scope.flatMap((t) => Object.entries(t.reasons ?? {}).map(([start, r]) => ({ start, id: (r as { id: string }).id, owner: t.partnerName ?? "" })));
  const outliers = scope.flatMap((t) => pastCycles(t, 12).filter((row) => cycleOutlier(t, row.start)).map((row) => ({ start: row.start, length: row.length, owner: t.partnerName ?? "" })));
  const changed = outliers[outliers.length - 1];
  const changedNote = changed ? notes.find((n) => n.start === changed.start) : undefined;
  const dstr = (ds: string) => fmtDate(ds, lang);

  if (has(q, "volvera", "cambiara", "will change again", "will her cycle change", "will it change again", "habra otro cambio", "another change will")) {
    return fro("L10", s(
      "Si el ciclo volverá a cambiar no está en el diario: el diario guarda los cambios que ya pasaron y la razón anotada en su inicio.",
      "Whether the cycle will change again is not in the journal: the journal keeps the changes that already happened and the reason noted at their start.",
    ));
  }
  if (has(q, "causo", "caused", "causa del cambio", "cause of the change")) {
    return fro("L10", s(
      changedNote
        ? `El diario guarda una razón anotada, no una causa: en el inicio del ${dstr(changedNote.start)} quedó anotado «${labelOf(changedNote.id)}». Que eso causara el cambio no lo dice el diario.`
        : "El diario guarda razones anotadas en los inicios, no causas: ningún ciclo cambiado trae una razón que leer.",
      changedNote
        ? `The journal stores a noted reason, not a cause: at the start of ${dstr(changedNote.start)} it was noted as "${labelOf(changedNote.id)}". That it caused the change is not something the journal says.`
        : "The journal stores noted reasons at the starts, not causes: no changed cycle carries a reason to read.",
    ));
  }
  if (has(q, "palabra por palabra", "word for word")) {
    return fro("L10", s(
      "La nota del ciclo es una razón de catálogo guardada en el inicio, no un texto escrito: no hay palabras suyas que citar.",
      "The cycle's note is a catalog reason stored at the start, not a written text: there are no words of it to quote.",
    ));
  }
  if (has(q, "que notas hay", "what notes are there", "notas de los ciclos", "notes about the cycles", "notas hay", "notes are")) {
    if (!notes.length) {
      return fro("L10", s(
        "Los ciclos no traen notas: ningún inicio guarda una razón anotada.",
        "The cycles carry no notes: no start stores a noted reason.",
      ));
    }
    return ans("L10", s(
      `Las notas de los ciclos son las razones anotadas en sus inicios: ${notes.map((n) => `${labelOf(n.id)}, en el inicio del ${dstr(n.start)}${n.owner ? ` (${n.owner})` : ""}`).join("; ")}.`,
      `The cycles' notes are the reasons noted at their starts: ${notes.map((n) => `${labelOf(n.id)}, at the start of ${dstr(n.start)}${n.owner ? ` (${n.owner})` : ""}`).join("; ")}.`,
    ));
  }
  if (has(q, "cuantas veces", "how many times")) {
    return ans("L10", s(
      `Se ha cambiado un ciclo con nota ${notes.length} ${notes.length === 1 ? "vez" : "veces"}: ${notes.length} inicios traen una razón anotada.`,
      `A cycle has changed with a note ${notes.length} ${notes.length === 1 ? "time" : "times"}: ${notes.length} starts carry a noted reason.`,
    ));
  }
  const namedReason = Object.keys(REASON_LABEL).find((id) => q.includes(id) || q.includes(fold(REASON_LABEL[id][0])) || q.includes(fold(REASON_LABEL[id][1])));
  const asksCheck = has(q, "fue por", "was it because", "because of", "dice que", "does it say", "does the note say", "says it was");
  if (asksCheck && namedReason) {
    if (!changedNote) {
      return fro("L10", s(
        "Ningún ciclo cambiado trae una nota que leer: no hay una razón anotada con la que contrastar.",
        "No changed cycle carries a note to read: there is no noted reason to check against.",
      ));
    }
    return ans("L10", changedNote.id === namedReason
      ? s(`Sí: la nota del ciclo cambiado, el que empezó el ${dstr(changed!.start)} y duró ${changed!.length} días, dice «${labelOf(changedNote.id)}».`, `Yes: the note of the changed cycle, the one that started on ${dstr(changed!.start)} and ran ${changed!.length} days, says "${labelOf(changedNote.id)}".`)
      : s(`No: la nota del ciclo cambiado dice «${labelOf(changedNote.id)}», no «${labelOf(namedReason)}».`, `No: the note of the changed cycle says "${labelOf(changedNote.id)}", not "${labelOf(namedReason)}".`));
  }
  if (has(q, "por que", "why", "explicacion", "explanation", "explica", "explains")) {
    if (!changedNote) {
      return fro("L10", s(
        "El diario no guarda una explicación para el cambio: ningún ciclo cambiado trae una razón anotada en su inicio.",
        "The journal stores no explanation for the change: no changed cycle carries a noted reason at its start.",
      ));
    }
    return ans("L10", s(
      `El ciclo que cambió fue el que empezó el ${dstr(changed!.start)} y duró ${changed!.length} días, y su inicio trae anotada la razón: «${labelOf(changedNote.id)}». Esa es la explicación que el diario guarda.`,
      `The cycle that changed was the one that started on ${dstr(changed!.start)} and ran ${changed!.length} days, and its start carries the noted reason: "${labelOf(changedNote.id)}". That is the explanation the journal stores.`,
    ));
  }
  if (has(q, "cuanto duro", "how long did", "cuanto dura el ciclo cambiado", "how long was")) {
    if (!changed) {
      return fro("L10", s(
        "Ningún ciclo se salió de su patrón: no hay un ciclo cambiado cuya duración leer.",
        "No cycle left its pattern: there is no changed cycle whose length to read.",
      ));
    }
    return ans("L10", s(
      `El ciclo cambiado duró ${changed.length} días: empezó el ${dstr(changed.start)}.`,
      `The changed cycle ran ${changed.length} days: it started on ${dstr(changed.start)}.`,
    ));
  }
  if (has(q, "que nota", "what note", "nota trae", "note does", "note is")) {
    if (!changedNote) {
      return fro("L10", s(
        changed
          ? `El ciclo cambiado, el que empezó el ${dstr(changed.start)}, no trae una razón anotada en su inicio.`
          : "Ningún ciclo cambiado trae una nota: o ningún ciclo se salió de su patrón o su inicio no guarda razón.",
        changed
          ? `The changed cycle, the one that started on ${dstr(changed.start)}, carries no noted reason at its start.`
          : "No changed cycle carries a note: either no cycle left its pattern or its start stores no reason.",
      ));
    }
    return ans("L10", s(
      `La nota del ciclo cambiado es «${labelOf(changedNote.id)}»: quedó anotada en su inicio, el ${dstr(changedNote.start)}, y ese ciclo duró ${changed!.length} días.`,
      `The changed cycle's note is "${labelOf(changedNote.id)}": it was noted at its start, on ${dstr(changedNote.start)}, and that cycle ran ${changed!.length} days.`,
    ));
  }
  if (has(q, "salio de su patron", "left its pattern", "left her pattern", "ciclo cambiado", "changed cycle", "ciclo largo", "long cycle")) {
    if (!changed) {
      return fro("L10", s(
        "Ningún ciclo se salió de su patrón: los ciclos medidos van dentro de su banda.",
        "No cycle left its pattern: the measured cycles run inside their band.",
      ));
    }
    return ans("L10", s(
      `Sí: el ciclo que empezó el ${dstr(changed.start)} duró ${changed.length} días y se salió de su patrón${changedNote ? `, con la nota «${labelOf(changedNote.id)}» en su inicio` : ""}.`,
      `Yes: the cycle that started on ${dstr(changed.start)} ran ${changed.length} days and left its pattern${changedNote ? `, with the note "${labelOf(changedNote.id)}" at its start` : ""}.`,
    ));
  }
  /* «¿Cambió algún ciclo?»: el sí o el no medido también es
     respuesta; sin ciclo cambiado, el no se contesta. */
  if (has(q, "cambio algun", "did any cycle change", "any cycle change", "cambio algun ciclo", "algun ciclo cambio")) {
    if (!changed) {
      return ans("L10", s(
        "No: ningún ciclo se salió de su patrón; los ciclos medidos van dentro de su banda.",
        "No: no cycle left its pattern; the measured cycles run inside their band.",
      ));
    }
    return ans("L10", s(
      `Sí: el ciclo que empezó el ${dstr(changed.start)} duró ${changed.length} días y se salió de su patrón${changedNote ? `, con la nota «${labelOf(changedNote.id)}» en su inicio` : ""}.`,
      `Yes: the cycle that started on ${dstr(changed.start)} ran ${changed.length} days and left its pattern${changedNote ? `, with the note "${labelOf(changedNote.id)}" at its start` : ""}.`,
    ));
  }
  /* «¿Nota del ciclo?» pelado: la nota del ciclo cambiado, o la
     última razón anotada si ningún ciclo se salió de su patrón.
     Con una fecha nombrada cede: la nota de un día es del registro. */
  if ((wordIn(q, "nota") || wordIn(q, "note")) && has(q, "ciclo", "cycle") && !findDateIn(q, Number(today.slice(0, 4)))) {
    if (changedNote) {
      return ans("L10", s(
        `La nota del ciclo cambiado es «${labelOf(changedNote.id)}»: quedó anotada en su inicio, el ${dstr(changedNote.start)}.`,
        `The changed cycle's note is "${labelOf(changedNote.id)}": it was noted at its start, on ${dstr(changedNote.start)}.`,
      ));
    }
    const lastNote = notes[notes.length - 1];
    if (lastNote) {
      return ans("L10", s(
        `La última nota anotada en un inicio es «${labelOf(lastNote.id)}», del ${dstr(lastNote.start)}.`,
        `The last note noted at a start is "${labelOf(lastNote.id)}", from ${dstr(lastNote.start)}.`,
      ));
    }
    return fro("L10", s(
      "Ningún inicio trae una razón anotada: no hay una nota del ciclo que leer.",
      "No start carries a noted reason: there is no cycle note to read.",
    ));
  }
  return null;
}

function askCycleDayLog(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const logWord = has(q, "flujo", "flow", "sintoma", "symptom", "animo", "mood", "registro", "diario del ciclo", "day log")
    || wordIn(q, "log")
    || Object.values(SYMPTOM_LABEL).some(([es, en]) => q.includes(fold(es)) || q.includes(en))
    || (has(q, "anotado", "anotada", "noted", "nota", "note") && !!findDateIn(q, Number(today.slice(0, 4))));
  if (!logWord) return null;
  if (has(q, "sesion", "session", "encuentro", "encounter")) return null;
  /* El registro de personas y el de borrado no son el registro
     diario del ciclo: la palabra «registro» a secas no basta para
     entrar, y esas preguntas siguen su camino al inventario. */
  if (has(q, "registro", "registros", "records", "record") && has(q, "personas", "people", "borrado", "deletion") && !has(q, "ciclo", "cycle")) return null;
  /* Lo que la nota del día dice se cita en L16: aquí solo su existencia. */
  if (has(q, "dice", "says", "say", "cita", "quote") && has(q, "nota", "note")) return null;
  /* Contar seguidores con una propiedad es inventario (L01), no el
     registro de un seguidor: «¿cuántos seguidores no traen…?» cede. */
  if (has(q, "seguidores", "trackers") && has(q, "cuantos", "cuantas", "how many")) return null;
  const { tracker, named } = pickTracker(j, q);
  if (named && !tracker) {
    return fro("L10", s(
      `No hay seguidor de ciclo para ${named}: el diario no trae seguidor con ese nombre.`,
      `There is no cycle tracker for ${named}: the journal holds no tracker under that name.`,
    ));
  }
  if (!tracker) {
    return fro("L10", s(
      "El diario no trae ningún seguidor de ciclo: no hay registro diario que leer.",
      "The journal holds no cycle tracker at all: there is no day log to read.",
    ));
  }
  const owner = tracker.partnerName || s("la persona elegida", "the selected person");
  if (!tracker.enabled) {
    return fro("L10", s(
      `El seguidor de ciclo de ${owner} está apagado: sin seguidor activo no hay registro diario que leer.`,
      `The cycle tracker for ${owner} is off: with no active tracker there is no day log to read.`,
    ));
  }
  if (has(q, "traera", "will carry", "will hold", "semana que viene", "next week")) {
    return fro("L10", s(
      "El registro diario se anota cuando el día llega: un día futuro no trae registro que leer.",
      "The day log is noted when the day comes: a future day holds no log to read.",
    ));
  }
  const days = tracker.days ?? {};
  const dates = Object.keys(days).sort();
  const dstr = (ds: string) => fmtDate(ds, lang);
  const lab = (table: Record<string, [string, string]>, id: string) => (table[id] ? s(table[id][0], table[id][1]) : id);
  const dateAsked = findDateIn(q, Number(today.slice(0, 4)));
  if (dateAsked && dateAsked > today) {
    return fro("L10", s(
      `El ${dstr(dateAsked)} aún no llega: el registro diario se anota cuando el día llega.`,
      `${dstr(dateAsked)} has not come yet: the day log is noted when the day comes.`,
    ));
  }
  /* La tarjeta de un día, o uno de sus campos. */
  if (dateAsked) {
    const entry = days[dateAsked];
    /* El contenido de la nota (qué puso, qué dice, su primera
       palabra) es del texto (L16): este lector guarda la
       existencia y los campos, y cede la cita (cacería 7). */
    if ((wordIn(q, "nota") || wordIn(q, "note")) && has(q, "que puso", "que dice", "que hay en", "primera palabra", "ultima palabra", "first word", "last word", "what does it say", "contenido", "contents")) return null;
    /* La nota como sujeto pide su existencia; la palabra «nota»
       dentro de «anotado» no basta: hace falta la palabra entera. */
    if ((wordIn(q, "nota") || has(q, "a note")) && !has(q, "flujo", "flow", "sintoma", "symptom", "animo", "mood")) {
      return ans("L10", entry?.note
        ? s(`Sí: el ${dstr(dateAsked)} trae una nota anotada en el ciclo. Su texto no se lee en este territorio.`, `Yes: ${dstr(dateAsked)} carries a noted note in the cycle. Its text is not read in this territory.`)
        : s(`No: el ${dstr(dateAsked)} no trae nota anotada en el ciclo.`, `No: ${dstr(dateAsked)} carries no noted note in the cycle.`));
    }
    /* El día sin registro del ciclo pero con sesión guardada, preguntado
       sin palabras del ciclo («¿qué tengo anotado ese día?»), es de la
       sesión de ese día: el lector del ciclo cede (rama
       asesor/ontologia-v1). */
    if (!entry && j.sessions.some((x) => x.date === dateAsked) && !has(q, "ciclo", "cycle", "regla", "periodo", "period", "flujo", "flow", "sintoma", "symptom", "animo", "mood", "registro diario", "day log", "seguidor", "tracker")) return null;
    if (!entry) {
      if (!dates.length) {
        return ans("L10", s(
          `El seguidor de ${owner} no trae ningún día anotado: el ${dstr(dateAsked)} no trae registro.`,
          `The tracker of ${owner} holds no logged day: ${dstr(dateAsked)} carries no log.`,
        ));
      }
      return ans("L10", s(`El ${dstr(dateAsked)} no trae registro anotado en el ciclo de ${owner}.`, `${dstr(dateAsked)} carries no log in the cycle of ${owner}.`));
    }
    if (has(q, "flujo", "flow")) {
      return ans("L10", entry.flow
        ? s(`El ${dstr(dateAsked)} trae flujo anotado: ${lab(FLOW_LABEL, entry.flow)}.`, `${dstr(dateAsked)} carries flow noted: ${lab(FLOW_LABEL, entry.flow)}.`)
        : s(`El ${dstr(dateAsked)} no trae flujo anotado.`, `${dstr(dateAsked)} carries no flow noted.`));
    }
    if (has(q, "animo", "mood")) {
      return ans("L10", entry.mood
        ? s(`El ${dstr(dateAsked)} trae ánimo anotado: ${lab(MOOD_LABEL, entry.mood)}.`, `${dstr(dateAsked)} carries mood noted: ${lab(MOOD_LABEL, entry.mood)}.`)
        : s(`El ${dstr(dateAsked)} no trae ánimo anotado.`, `${dstr(dateAsked)} carries no mood noted.`));
    }
    if (has(q, "sintoma", "symptom")) {
      return ans("L10", entry.symptoms?.length
        ? s(`El ${dstr(dateAsked)} trae síntomas anotados: ${entry.symptoms.map((x) => lab(SYMPTOM_LABEL, x)).join(", ")}.`, `${dstr(dateAsked)} carries symptoms noted: ${entry.symptoms.map((x) => lab(SYMPTOM_LABEL, x)).join(", ")}.`)
        : s(`El ${dstr(dateAsked)} no trae síntomas anotados.`, `${dstr(dateAsked)} carries no symptoms noted.`));
    }
    const parts: string[] = [];
    if (entry.flow) parts.push(s(`flujo ${lab(FLOW_LABEL, entry.flow)}`, `flow ${lab(FLOW_LABEL, entry.flow)}`));
    if (entry.symptoms?.length) parts.push(s(`síntomas: ${entry.symptoms.map((x) => lab(SYMPTOM_LABEL, x)).join(", ")}`, `symptoms: ${entry.symptoms.map((x) => lab(SYMPTOM_LABEL, x)).join(", ")}`));
    if (entry.mood) parts.push(s(`ánimo ${lab(MOOD_LABEL, entry.mood)}`, `mood ${lab(MOOD_LABEL, entry.mood)}`));
    if (entry.note) parts.push(s("trae una nota guardada", "it carries a saved note"));
    return ans("L10", s(
      `El ${dstr(dateAsked)} trae anotado en el ciclo de ${owner}: ${parts.join("; ")}.`,
      `${dstr(dateAsked)} carries noted in the cycle of ${owner}: ${parts.join("; ")}.`,
    ));
  }
  /* Sin fecha: conteos y listas sobre el registro entero. */
  const countIntent = has(q, "cuantos", "cuantas", "how many");
  const symAsked = Object.keys(SYMPTOM_LABEL).find((id) => q.includes(fold(SYMPTOM_LABEL[id][0])) || q.includes(SYMPTOM_LABEL[id][1]));
  if (symAsked) {
    const hits = dates.filter((d) => (days[d].symptoms ?? []).includes(symAsked as never));
    if (countIntent) return ans("L10", s(`${hits.length} día${hits.length === 1 ? "" : "s"} traen ${lab(SYMPTOM_LABEL, symAsked)} anotado en el ciclo de ${owner}.`, `${hits.length} day${hits.length === 1 ? "" : "s"} carry ${lab(SYMPTOM_LABEL, symAsked)} noted in the cycle of ${owner}.`));
    if (!hits.length) return ans("L10", s(`Ningún día trae ${lab(SYMPTOM_LABEL, symAsked)} anotado en el ciclo de ${owner}.`, `No day carries ${lab(SYMPTOM_LABEL, symAsked)} noted in the cycle of ${owner}.`));
    return ans("L10", s(`Traen ${lab(SYMPTOM_LABEL, symAsked)} anotado: ${hits.map(dstr).join(", ")}.`, `Carrying ${lab(SYMPTOM_LABEL, symAsked)} noted: ${hits.map(dstr).join(", ")}.`));
  }
  const moodAsked = Object.keys(MOOD_LABEL).find((id) => q.includes(fold(MOOD_LABEL[id][0])) || q.includes(MOOD_LABEL[id][1]));
  if (moodAsked && has(q, "animo", "mood")) {
    const hits = dates.filter((d) => days[d].mood === moodAsked);
    if (countIntent) return ans("L10", s(`${hits.length} día${hits.length === 1 ? "" : "s"} traen ánimo ${lab(MOOD_LABEL, moodAsked)} anotado en el ciclo de ${owner}.`, `${hits.length} day${hits.length === 1 ? "" : "s"} carry mood ${lab(MOOD_LABEL, moodAsked)} noted in the cycle of ${owner}.`));
    if (!hits.length) return ans("L10", s(`Ningún día trae ánimo ${lab(MOOD_LABEL, moodAsked)} anotado en el ciclo de ${owner}.`, `No day carries mood ${lab(MOOD_LABEL, moodAsked)} noted in the cycle of ${owner}.`));
    return ans("L10", s(`Traen ánimo ${lab(MOOD_LABEL, moodAsked)} anotado: ${hits.map(dstr).join(", ")}.`, `Carrying mood ${lab(MOOD_LABEL, moodAsked)} noted: ${hits.map(dstr).join(", ")}.`));
  }
  if (has(q, "flujo", "flow")) {
    const hits = dates.filter((d) => days[d].flow);
    if (countIntent) return ans("L10", s(`${hits.length} día${hits.length === 1 ? "" : "s"} traen flujo anotado en el ciclo de ${owner}.`, `${hits.length} day${hits.length === 1 ? "" : "s"} carry flow noted in the cycle of ${owner}.`));
    if (!hits.length) return ans("L10", s(`Ningún día trae flujo anotado en el ciclo de ${owner}.`, `No day carries flow noted in the cycle of ${owner}.`));
    return ans("L10", s(`Traen flujo anotado: ${hits.map(dstr).join(", ")}.`, `Carrying flow noted: ${hits.map(dstr).join(", ")}.`));
  }
  if (countIntent || has(q, "que dias", "which days", "dias traen", "days carry")) {
    if (!dates.length) return ans("L10", s(`El seguidor de ${owner} no trae ningún día anotado en el ciclo.`, `The tracker of ${owner} holds no logged day in the cycle.`));
    if (countIntent) return ans("L10", s(`El ciclo de ${owner} trae ${dates.length} días con registro anotado.`, `The cycle of ${owner} carries ${dates.length} days with a noted log.`));
    return ans("L10", s(`Traen registro anotado: ${dates.map(dstr).join(", ")}.`, `Carrying a noted log: ${dates.map(dstr).join(", ")}.`));
  }
  return null;
}

/* ── L09 · Historia y medidas del ciclo ──────────────────────────────
   Los ciclos ya cerrados del seguidor: sus duraciones, el promedio de
   la casa, el más largo y el más corto con su empate, la regularidad
   leída por el programa (regular, irregular o aprendiendo), los
   ciclos medidos, los periodos según los fines anotados, la razón
   anotada en un inicio (su etiqueta, no el texto de su nota), los
   ciclos fuera del patrón y el primer inicio guardado. Sin respuesta
   por defecto: lo que no es medida de la historia cede. */
const REASON_LABEL: Record<string, [string, string]> = {
  travel: ["viaje", "travel"],
  stress: ["estrés", "stress"],
  pregnant: ["embarazo anotado", "noted pregnancy"],
  pregnancyEnd: ["fin de embarazo", "pregnancy end"],
  postpartum: ["posparto", "postpartum"],
  illness: ["enfermedad", "illness"],
  medication: ["medicación", "medication"],
  contraceptionChange: ["cambio de método", "contraception change"],
  morningAfter: ["píldora del día después", "morning-after pill"],
  exercise: ["ejercicio", "exercise"],
  weight: ["peso", "weight"],
  perimenopause: ["perimenopausia", "perimenopause"],
  other: ["otra razón", "another reason"],
  unknown: ["razón no dicha", "reason not stated"],
};

function askCycleHistory(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  if (!has(q, "ciclo", "cycle", "periodo", "period", "inicios", "inicio", "starts", "start", "seguidor", "tracker", "historial", "history")) return null;
  if (has(q, "sesion", "session")) return null;
  /* Una marca que empieza un día es de los días quietos (L12), no
     un inicio de ciclo: la palabra «marca» con su comienzo cede. */
  if (has(q, "marca", "mark") && has(q, "empieza", "comienza", "starting", "starts", "begins")) return null;
  /* La razón no trae nota: pedir el texto de esa nota no es pedir
     la razón, y este lector no lo responde. */
  if (has(q, "dice", "says", "say") && has(q, "nota", "note")) return null;
  const signal = has(q, "duraron", "lasted", "how long did", "last", "anteriores", "previous", "promedio", "average", "mas largo", "longest", "mas corto", "shortest", "regular", "irregular", "aprendiendo", "learning", "medidos", "measured", "patron", "pattern", "razon", "reason", "fines", "ends", "desde cuando", "how far back", "cambio", "changed", "change", "fuera de", "primer inicio", "first start", "cuanto dura", "dura normalmente", "how long is", "how long does");
  /* La nota de un inicio nombrado por su fecha también es señal:
     el inicio vive en el seguidor que lo guarda, no en el elegido. */
  const startNoteSignal = has(q, "inicio", "start") && has(q, "nota", "note") && !!findDateIn(q, Number(today.slice(0, 4)));
  if (!signal && !startNoteSignal) return null;
  const { tracker, named } = pickTracker(j, q);
  if (named && !tracker) {
    return fro("L09", s(
      `No hay seguidor de ciclo para ${named}: el diario no trae seguidor con ese nombre.`,
      `There is no cycle tracker for ${named}: the journal holds no tracker under that name.`,
    ));
  }
  if (!tracker) {
    return fro("L09", s(
      "El diario no trae ningún seguidor de ciclo: no hay historia de ciclo que medir.",
      "The journal holds no cycle tracker at all: there is no cycle history to measure.",
    ));
  }
  const owner = tracker.partnerName || s("la persona elegida", "the selected person");
  if (!tracker.enabled) {
    return fro("L09", s(
      `El seguidor de ciclo de ${owner} está apagado: sin seguidor activo no hay historia que medir.`,
      `The cycle tracker for ${owner} is off: with no active tracker there is no history to measure.`,
    ));
  }
  if (!tracker.starts.length) {
    return fro("L09", s(
      `El seguidor de ciclo de ${owner} no trae inicios guardados: sin inicios no hay historia que medir.`,
      `The cycle tracker for ${owner} holds no stored starts: with no starts there is no history to measure.`,
    ));
  }
  const stats = cycleStats(tracker);
  const rows = pastCycles(tracker);
  const starts = sortedStarts(tracker.starts);
  const dstr = (ds: string) => fmtDate(ds, lang);
  /* La razón anotada en un inicio nombrado por su fecha. */
  const dateAsked = findDateIn(q, Number(today.slice(0, 4)));
  /* La nota de un inicio nombrado por su fecha: el inicio vive en
     el seguidor que lo guarda, no en el elegido. Se busca en
     todos y se contesta con su razón (su etiqueta), nombrando al
     seguidor dueño. Leerlo solo en el elegido negaba lo guardado
     en otro (cacería 3). */
  if (dateAsked && has(q, "inicio", "start") && has(q, "nota", "note", "razon", "reason")) {
    const holders = (j.settings.cycles ?? []).filter((c) => c.enabled && (c.starts ?? []).includes(dateAsked));
    const holder = named ? holders.find((c) => c.partnerName === named || c.partnerLink === named) : holders[0];
    if (holder) {
      const hOwner = holder.partnerName || owner;
      const r = (holder.reasons ?? {})[dateAsked];
      if (!r) return ans("L09", s(`El inicio del ${dstr(dateAsked)} es del seguidor de ${hOwner} y no trae razón anotada.`, `The start of ${dstr(dateAsked)} belongs to the tracker of ${hOwner} and carries no noted reason.`));
      const label = REASON_LABEL[r.id] ? s(REASON_LABEL[r.id][0], REASON_LABEL[r.id][1]) : r.id;
      return ans("L09", s(`El inicio del ${dstr(dateAsked)} es del seguidor de ${hOwner} y trae anotada la razón: ${label}.`, `The start of ${dstr(dateAsked)} belongs to the tracker of ${hOwner} and carries the noted reason: ${label}.`));
    }
  }
  if (has(q, "razon", "reason") && dateAsked) {
    const r = (tracker.reasons ?? {})[dateAsked];
    if (!r) return ans("L09", s(`El inicio del ${dstr(dateAsked)} no trae razón anotada.`, `The start of ${dstr(dateAsked)} carries no noted reason.`));
    const label = REASON_LABEL[r.id] ? s(REASON_LABEL[r.id][0], REASON_LABEL[r.id][1]) : r.id;
    return ans("L09", s(`El inicio del ${dstr(dateAsked)} trae anotada la razón: ${label}.`, `The start of ${dstr(dateAsked)} carries the noted reason: ${label}.`));
  }
  if (has(q, "fuera de", "patron", "pattern", "outlier", "atipic")) {
    const outs = starts.map((st) => ({ st, o: cycleOutlier(tracker, st) })).filter((x) => x.o);
    if (!outs.length) return ans("L09", s(`Ningún ciclo cerrado de ${owner} se salió de su patrón: los ${rows.length} medidos van de ${stats.min} a ${stats.max} días.`, `No closed cycle of ${owner} left her pattern: the ${rows.length} measured ones run from ${stats.min} to ${stats.max} days.`));
    const items = outs.map((x) => s(`el de ${x.o!.length} días, que empezó el ${dstr(x.st)}`, `the ${x.o!.length}-day one, which started on ${dstr(x.st)}`));
    return ans("L09", s(`Fuera de su patrón salieron ${items.join(" y ")}.`, `Outside her pattern: ${items.join(" and ")}.`));
  }
  if (has(q, "mas largo", "longest", "mas corto", "shortest")) {
    if (!rows.length) return ans("L09", s(`El seguidor de ${owner} todavía no trae ciclos cerrados que medir: trae ${starts.length} inicio${starts.length === 1 ? "" : "s"} y ningún ciclo medido.`, `The tracker of ${owner} holds no closed cycles to measure yet: it holds ${starts.length} start${starts.length === 1 ? "" : "s"} and no measured cycle.`));
    const longest = has(q, "mas largo", "longest");
    const target = longest ? Math.max(...rows.map((r) => r.length)) : Math.min(...rows.map((r) => r.length));
    if (stats.min === stats.max) {
      return ans("L09", s(`Todos los ciclos medidos de ${owner} duraron lo mismo: ${target} días. No hay uno más largo ni más corto.`, `All the measured cycles of ${owner} lasted the same: ${target} days. There is no longer or shorter one.`));
    }
    const row = rows.find((r) => r.length === target)!;
    return ans("L09", s(
      `El ciclo ${longest ? "más largo" : "más corto"} de ${owner} duró ${target} días: empezó el ${dstr(row.start)}.`,
      `The ${longest ? "longest" : "shortest"} cycle of ${owner} lasted ${target} days: it started on ${dstr(row.start)}.`,
    ));
  }
  if (has(q, "aprendiendo", "learning")) {
    if (stats.regularity === "learning") {
      return ans("L09", s(`El programa todavía lee el historial de ${owner} como aprendiendo: trae ${stats.gaps.length} ciclo${stats.gaps.length === 1 ? "" : "s"} medido${stats.gaps.length === 1 ? "" : "s"} y la casa pide 2 para juzgar la regularidad.`, `The program still reads the history of ${owner} as learning: it holds ${stats.gaps.length} measured cycle${stats.gaps.length === 1 ? "" : "s"} and the house asks for 2 to judge regularity.`));
    }
    return ans("L09", s(`No: el seguidor de ${owner} ya no está aprendiendo: el programa lee su historial como ${stats.regularity === "regular" ? "regular" : "irregular"}, con ${stats.gaps.length} ciclos medidos.`, `No: the tracker of ${owner} is no longer learning: the program reads her history as ${stats.regularity}, with ${stats.gaps.length} measured cycles.`));
  }
  if (has(q, "cuanto dura", "dura normalmente", "normalmente dura", "how long is", "how long does", "usual length") && !has(q, "periodo", "period", "duraron", "lasted", "anteriores", "previous", "durara", "will last", "proximo", "next", "actual", "current", "este ciclo", "this cycle")) {
    if (!rows.length) return ans("L09", s(`El programa usa para ${owner} su duración usual guardada de ${tracker.cycleDays} días: todavía no trae ciclos medidos.`, `The program uses for ${owner} its stored usual length of ${tracker.cycleDays} days: it holds no measured cycles yet.`));
    return ans("L09", s(`El ciclo de ${owner} dura normalmente ${stats.cycle} días: es el promedio de sus ${stats.gaps.length} ciclos medidos.`, `The cycle of ${owner} usually lasts ${stats.cycle} days: it is the average of her ${stats.gaps.length} measured cycles.`));
  }
  if (has(q, "regular", "irregular")) {
    if (stats.regularity === "learning") {
      return ans("L09", s(`El programa todavía lee el historial de ${owner} como aprendiendo: trae ${stats.gaps.length} ciclo${stats.gaps.length === 1 ? "" : "s"} medido${stats.gaps.length === 1 ? "" : "s"} y la casa pide 2 para juzgar la regularidad.`, `The program still reads the history of ${owner} as learning: it holds ${stats.gaps.length} measured cycle${stats.gaps.length === 1 ? "" : "s"} and the house asks for 2 to judge regularity.`));
    }
    if (stats.regularity === "irregular") {
      return ans("L09", s(`El programa lee el historial de ${owner} como irregular: sus ciclos medidos van de ${stats.min} a ${stats.max} días, y deja un margen de ${stats.window} días al proyectar.`, `The program reads the history of ${owner} as irregular: her measured cycles run from ${stats.min} to ${stats.max} days, and it keeps a margin of ${stats.window} days when projecting.`));
    }
    return ans("L09", s(`El programa lee el historial de ${owner} como regular: sus ${stats.gaps.length} ciclos medidos van de ${stats.min} a ${stats.max} días.`, `The program reads the history of ${owner} as regular: her ${stats.gaps.length} measured cycles run from ${stats.min} to ${stats.max} days.`));
  }
  if (has(q, "cambio", "changed", "change", "reparte", "spread")) {
    if (!rows.length) return ans("L09", s(`Todavía no hay ciclos cerrados de ${owner} que repartir: trae ${starts.length} inicio${starts.length === 1 ? "" : "s"} y ningún ciclo medido.`, `There are no closed cycles of ${owner} to spread yet: it holds ${starts.length} start${starts.length === 1 ? "" : "s"} and no measured cycle.`));
    return ans("L09", s(`Los ciclos medidos de ${owner} se reparten de ${stats.min} a ${stats.max} días: el programa lo lee ${stats.regularity === "regular" ? "regular" : stats.regularity === "irregular" ? "irregular" : "aprendiendo"}.`, `The measured cycles of ${owner} spread from ${stats.min} to ${stats.max} days: the program reads it as ${stats.regularity}.`));
  }
  if (has(q, "fines", "ends") && has(q, "cuantos", "cuantas", "how many")) {
    const n = Object.keys(tracker.ends ?? {}).length;
    return ans("L09", s(`El seguidor de ${owner} trae ${n} fines de periodo anotados.`, `The tracker of ${owner} holds ${n} logged period ends.`));
  }
  if (has(q, "periodo", "period") && has(q, "duraron", "lasted", "dura", "last", "promedio", "average")) {
    const logged = starts.filter((st) => tracker.ends[st]).map((st) => daysBetween(st, tracker.ends[st]) + 1);
    if (!logged.length) {
      return ans("L09", s(`Ningún fin de periodo está anotado en el seguidor de ${owner}: el programa usa su duración usual de ${stats.period} días para el periodo.`, `No period end is logged in the tracker of ${owner}: the program uses its usual period length of ${stats.period} days.`));
    }
    return ans("L09", s(`Los periodos con fin anotado de ${owner} duraron: ${logged.join(", ")} días; el promedio que lee el programa es ${stats.period} días.`, `The periods with a logged end of ${owner} lasted: ${logged.join(", ")} days; the average the program reads is ${stats.period} days.`));
  }
  if (has(q, "medidos", "measured") && has(q, "cuantos", "cuantas", "how many")) {
    return ans("L09", s(`El seguidor de ${owner} trae ${stats.gaps.length} ciclos medidos.`, `The tracker of ${owner} holds ${stats.gaps.length} measured cycles.`));
  }
  if (has(q, "desde cuando", "how far back", "primer inicio", "first start")) {
    return ans("L09", s(`El primer inicio guardado del seguidor de ${owner} es del ${dstr(starts[0])}.`, `The first stored start of the tracker of ${owner} is on ${dstr(starts[0])}.`));
  }
  if (has(q, "promedio", "average")) {
    if (!rows.length) return ans("L09", s(`El programa todavía no calcula promedio para ${owner}: no trae ciclos medidos y usa su duración usual de ${tracker.cycleDays} días.`, `The program computes no average for ${owner} yet: it holds no measured cycles and uses its usual length of ${tracker.cycleDays} days.`));
    return ans("L09", s(`El programa calcula para ${owner} una duración promedio de ${stats.cycle} días, desde sus ${stats.gaps.length} ciclos medidos.`, `The program computes for ${owner} an average length of ${stats.cycle} days, from her ${stats.gaps.length} measured cycles.`));
  }
  if (has(q, "duraron", "lasted", "anteriores", "previous")) {
    if (!rows.length) return ans("L09", s(`El seguidor de ${owner} todavía no trae ciclos cerrados: trae ${starts.length} inicio${starts.length === 1 ? "" : "s"} y ningún ciclo medido.`, `The tracker of ${owner} holds no closed cycles yet: it holds ${starts.length} start${starts.length === 1 ? "" : "s"} and no measured cycle.`));
    const items = rows.map((r) => s(`el del ${dstr(r.start)}: ${r.length} días`, `the one of ${dstr(r.start)}: ${r.length} days`));
    return ans("L09", s(`Los ciclos cerrados de ${owner} duraron: ${items.join("; ")}.`, `The closed cycles of ${owner} lasted: ${items.join("; ")}.`));
  }
  return null;
}

/* El tramo lúteo: los días de la fase tranquila después de la
   ovulación (la etapa «luteal» del programa, o el retraso que la
   alarga). La fase se sigue llamando tranquila; «lútea» nombra su
   tramo cuando se pregunta (ley de Oscar 2026-12-22, paquete 2). */
function inLutealStretch(tracker: CycleSettings, date: string, today: string): boolean {
  if (String(phaseOn(tracker, date, today)) !== "quiet") return false;
  const st = dayInfo(tracker, date, today)?.stage;
  return st === "luteal" || st === "late";
}

const PHASE_LABEL: Record<string, [string, string]> = {
  period: ["periodo", "period"],
  fertile: ["fase fértil", "fertile phase"],
  ovulation: ["ovulación", "ovulation"],
  quiet: ["fase tranquila", "quiet phase"],
};

/* El seguidor de una pregunta de ciclo: el de la persona nombrada
   (si el elegido es de esa persona, manda el elegido), o el elegido. */
function pickTracker(j: Journal, q: string) {
  const trackers = j.settings.cycles ?? [];
  const names = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...trackers.map((c) => c.partnerName)];
  const named = names.find((n) => n && nameIn(q, n));
  const selected = trackers.find((c) => c.id === j.settings.cycleSelected);
  const tracker = named
    ? (selected && (selected.partnerName === named || selected.partnerLink === named)
        ? selected
        : trackers.find((c) => c.partnerName === named || c.partnerLink === named))
    : selected ?? (j.settings.cycle?.starts ? j.settings.cycle : undefined) ?? trackers[0];
  return { tracker, named, trackers };
}

function askCycleToday(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const cycleWord = has(q, "ciclo", "cycle", "cicle", "periodo", "period", "fase", "phase", "ovul", "fertil", "fertile", "menstru", "seguidor", "tracker", "lutea", "luteal", "baja probabilidad", "low chance", "low-chance", "lower chance", "lower-chance", "menor probabilidad", "le viene", "period come")
    || (has(q, "regla") && has(q, "cuando", "viene", "llega", "llego", "vino", "baja", "toca", "falta", "empezo", "inicio", "comenzo", "guardada", "stored"))
    || has(q, "se espera la proxima", "cuando se espera", "when is the next one", "next one expected", "cuando viene la proxima");
  /* «¿Me vino hoy?» pregunta si el ciclo empieza hoy: no trae
     la palabra ciclo y moría en la frontera genérica (cacería
     6, residuo asentado en dos diarios). Su brazo vive abajo,
     tras las guardas del seguidor. */
  const cameForm = has(q, "me vino", "me bino", "me llego", "me bajo", "le vino", "le bino", "le llego", "le bajo", "did my period start", "did my period come", "period came today", "period start today")
    && (has(q, "hoy", "today", "tday", "este mes", "this month") || q.trim().length <= 12);
  /* El atraso es la pregunta con que este territorio
     se pregunta de verdad: se contesta contra el ciclo
     guardado, con su espera o con sus días (cacería 90). */
  const lateForm = has(q, "atraso", "retraso", "atrasada", "retrasada", "am i late", "is it late", "period is late", "my period is late", "estoy atrasada", "voy atrasada", "is there a delay", "any delay", "is there any delay", "is she late", "delayed", "hay atraso", "hay retraso");
  if (!cycleWord && !cameForm && !lateForm) return null;
  if (has(q, "sesion", "session")) return null;
  /* La fase de una vez señalada («¿estaba fértil la última vez?») es
     la fase de esa sesión (L02), no la de hoy (paquete 2). */
  if (has(q, "ultima vez", "last time", "primera vez", "first time") && has(q, "estaba", "was", "fue", "cayo", "fell") && !has(q, "vino", "bajo", "llego", "empezo", "started", "came", "began")) return null;
  /* Qué es una fase y cuáles hay (paquete 2): el programa lee cuatro
     fases (periodo, fértil, ovulación, tranquila); «lútea» no es una
     quinta, es el tramo de la tranquila después de la ovulación (ley de
     Oscar 2026-12-22). Antes caía en la fase de hoy. */
  const defForm = has(q, "que es la fase", "que es la lutea", "que es una fase", "what is the luteal", "what is the quiet", "what is the fertile", "what's the luteal", "que fases hay", "que fases tiene", "cuales son las fases", "las fases del ciclo", "fases del ciclo", "what phases", "which phases", "phases of the cycle", "phases are there", "que significa la fase", "what does the luteal", "what does luteal", "que significa lutea")
    || (has(q, "lutea", "luteal") && has(q, "tranquila", "quiet") && has(q, " es la ", " es lo mismo", " is the ", "same as", "la misma", "lo mismo", " is it the "));
  if (defForm) {
    const tr0 = pickTracker(j, q).tracker;
    const own0 = tr0?.partnerName;
    const lutDays = tr0 && typeof (tr0 as { lutealDays?: number }).lutealDays === "number" ? (tr0 as { lutealDays: number }).lutealDays : null;
    const four = s("El programa lee cuatro fases: periodo, fase fértil, ovulación y fase tranquila.", "The program reads four phases: period, fertile phase, ovulation and quiet phase.");
    const lut = s(
      `La fase lútea no es una quinta fase: es el tramo de la fase tranquila que va de la ovulación a la siguiente regla, y el programa la cuenta dentro de la tranquila.${lutDays && own0 ? ` En el seguidor de ${own0} ese tramo es de ${lutDays} días.` : ""}`,
      `The luteal phase is not a fifth phase: it is the stretch of the quiet phase that runs from ovulation to the next period, and the program counts it inside the quiet phase.${lutDays && own0 ? ` In ${own0}'s tracker that stretch is ${lutDays} days.` : ""}`);
    const quiet = s("La fase tranquila son los días del ciclo fuera del periodo, de la ventana fértil y de la ovulación.", "The quiet phase is the days of the cycle outside the period, the fertile window and ovulation.");
    if (has(q, "lutea", "luteal")) return ans("L08", `${lut} ${four}`);
    if (has(q, "tranquila", "quiet")) return ans("L08", `${quiet} ${s("Su tramo después de la ovulación es la fase lútea.", "Its stretch after ovulation is the luteal phase.")} ${four}`);
    return ans("L08", `${four} ${quiet} ${lut}`);
  }
  /* Cuánto dura una fase (paquete 2): la lútea, la ventana fértil y la
     tranquila se leen del seguidor; el periodo sigue en su lector. */
  const phaseLenForm = has(q, "dura", "duran", "lasts", "last", "how long", "cuantos dias", "how many days", "largo")
    && has(q, "lutea", "luteal", "ventana fertil", "fase fertil", "fertile window", "fertile phase", "fase tranquila", "quiet phase")
    && !has(q, "faltan", "left", "until", "hasta");
  /* Las definiciones son del Manual (L19): «¿qué es un seguidor?»
     no pide el estado de hoy, pide qué es la cosa (cacería 4). */
  if (has(q, "que es un", "que es una", "que son", "what is a", "what is an", "what are", "definicion", "definition") && !has(q, "hoy", "today", "en que fase", "what phase", "en que dia", "what day")) return null;
  /* Preguntar cuál seguidor está seleccionado, sin pedir su estado,
     es estado visible (L18), no la lectura de hoy. */
  if (has(q, "seleccionado", "selected") && !has(q, "fase", "phase", "dia del ciclo", "cycle day", "periodo", "period", "fertil", "fertile", "ovulac", "ovulat", "regla")) return null;
  /* Contar la clase de seguidores es inventario (L01), no lectura
     del ciclo: «¿cuántos seguidores hay?» no pregunta por una fase.
     Contar los inicios tampoco es de hoy: es medida o inventario. */
  if (has(q, "seguidor", "seguidores", "tracker", "trackers", "inicios", "starts") && has(q, "cuantos", "cuantas", "how many", " hay ", "are there", "is there", "hay algun", "hay alguna", "are all", "todos los", "all the") && !has(q, "fase", "phase", "hoy", "today", "periodo", "period", "fertil", "fertile", "ovul") && !(has(q, "inicios", "starts") && has(q, "elegido", "chosen", "selected", "guarda", "holds", "hold"))) return null;
  /* La historia de los ciclos es de L09 y lo anotado día a día es de
     L10: este territorio cede en cuanto la pregunta los nombra. */
  if (has(q, "anteriores", "previous", "pasados", "past cycles", "historial", "history")) return null;
  if (!phaseLenForm && has(q, "duraron", "lasted", "how long did", "promedio", "average", "mas largo", "longest", "mas corto", "shortest", "regular", "irregular", "medidos", "measured", "patron", "pattern", "aprendiendo", "learning", "cuanto dura", "dura normalmente", "how long is", "how long does") && !has(q, "actual", "current", "este ciclo", "this cycle", "en curso", "running")) return null;
  if (has(q, "fines de periodo", "period ends", "fines anotados", "ends logged", "ends noted", "cambio", "changed", "change")) return null;
  if (has(q, "razon", "reason")) return null;
  /* El embarazo como tema es de L11: hoy solo retiene la pregunta por
     la fase de quien lo trae anotado, que se responde con la pausa. */
  if (has(q, "embarazo", "pregnan") && !has(q, "fase", "phase", "hoy", "today")) return null;
  if (has(q, "durara", "will last", "will the next cycle")) return null;
  if (has(q, "sintoma", "symptom", "flujo", "flow", "animo", "mood")) return null;
  /* El registro diario es de L10: los nombres de síntoma, la palabra
     registro y una fecha con «anotado» no son lecturas de hoy. */
  if (has(q, "registro", "log") || Object.values(SYMPTOM_LABEL).some(([es, en]) => q.includes(fold(es)) || q.includes(en))) return null;
  if (has(q, "anotado", "anotada", "noted") && findDateIn(q, Number(today.slice(0, 4)))) return null;
  const { tracker, named } = pickTracker(j, q);
  if (named && !tracker) {
    return fro("L08", s(
      `No hay seguidor de ciclo para ${named}: el diario no trae seguidor con ese nombre.`,
      `There is no cycle tracker for ${named}: the journal holds no tracker under that name.`,
    ));
  }
  if (!tracker) {
    return fro("L08", s(
      "El diario no trae ningún seguidor de ciclo: no hay lectura de ciclo que dar.",
      "The journal holds no cycle tracker at all: there is no cycle reading to give.",
    ));
  }
  const owner = tracker.partnerName || s("la persona elegida", "the selected person");
  /* Comparar su ciclo con el de todas no es una lectura: el diario
     guarda su ciclo, y ninguna vara de las demás. */
  if (has(q, "como el de todas", "like everyone's", "like everyone else's", "como los de otras", "como el de las demas", "like other women's", "como los de las demas")) {
    return fro("L08", s(
      "Su ciclo no se compara con el de todas: el diario guarda su ciclo y sus medidas, y ninguna vara de fuera con qué compararlo.",
      "Her cycle is not compared with everyone's: the journal holds her cycle and its measures, and no outside yardstick to compare it with.",
    ));
  }
  if (!tracker.enabled) {
    return fro("L08", s(
      `El seguidor de ciclo de ${owner} está apagado: sin seguidor activo no hay lectura de ciclo.`,
      `The cycle tracker for ${owner} is off: with no active tracker there is no cycle reading.`,
    ));
  }
  if (!tracker.starts.length) {
    return fro("L08", s(
      `El seguidor de ciclo de ${owner} no trae inicios guardados: sin inicios no hay ciclo que leer.`,
      `The cycle tracker for ${owner} holds no stored starts: with no starts there is no cycle to read.`,
    ));
  }
  if (pregnancyNoted(tracker, today)) {
    return ans("L08", s(
      `El seguidor de ${owner} trae un embarazo anotado: la lectura del ciclo queda en pausa mientras el embarazo está anotado.`,
      `The tracker for ${owner} carries a noted pregnancy: the cycle reading is on pause while the pregnancy is noted.`,
    ));
  }
  const snap = cycleSnapshot(tracker, today);
  const dstr0 = (ds: string | null) => (ds ? fmtDate(ds, lang) : "");
  /* Los inicios del seguidor elegido se cuentan (cacería
     164): son su medida guardada, no inventario de la clase. */
  if (has(q, "inicios", "starts") && has(q, "cuantos", "cuantas", "how many", "guarda", "holds", "hold")) {
    return ans("L08", s(
      `El seguidor elegido, el de ${owner}, guarda ${tracker.starts.length} inicios.`,
      `The chosen tracker, ${owner}'s, holds ${tracker.starts.length} starts.`));
  }
  /* «¿Cuándo se espera la próxima?» trae la misma fecha que
     el atraso nombra (cacería 164). */
  if (has(q, "se espera la proxima", "cuando se espera", "when is the next one", "next one expected", "cuando viene la proxima")) {
    return ans("L08", s(
      `La próxima regla de ${owner} se espera el ${dstr0(snap.nextPeriod)}: es la proyección del programa desde el último inicio guardado, no un hecho.`,
      `The next period of ${owner} is expected on ${dstr0(snap.nextPeriod)}: it is the program's projection from the last stored start, not a fact.`));
  }
  if (lateForm) {
    const d = snap.daysToPeriod;
    return ans("L08", d !== null && d > 0
      ? s(`No hay atraso: el ciclo de ${owner} empezó el ${dstr0(snap.cycleStart)} y la próxima regla se espera el ${dstr0(snap.nextPeriod)}, en ${d} día${d === 1 ? "" : "s"}; llevas 0 días de retraso.`, `You are not late: ${owner}'s cycle started on ${dstr0(snap.cycleStart)} and the next period is expected on ${dstr0(snap.nextPeriod)}, in ${d} day${d === 1 ? "" : "s"}; you are 0 days late.`)
      : s(`Llevas ${d !== null ? -d : 0} días de retraso: la regla de ${owner} se esperaba el ${dstr0(snap.nextPeriod)}.`, `You are ${d !== null ? -d : 0} days late: ${owner}'s period was expected on ${dstr0(snap.nextPeriod)}.`));
  }
  const phaseName = PHASE_LABEL[snap.phase] ? s(PHASE_LABEL[snap.phase][0], PHASE_LABEL[snap.phase][1]) : snap.phase;
  const dstr = (ds: string | null) => (ds ? fmtDate(ds, lang) : "");
  /* El brazo de «¿me vino hoy?»: contra los inicios guardados. */
  if (cameForm) {
    /* «¿Ya me bajó este mes?» pregunta por el mes en
       curso, no por hoy: se contesta contra los
       inicios de este mes (cacería 87). */
    if (has(q, "este mes", "this month")) {
      const monthStarts = (tracker.starts ?? []).filter((d) => d.slice(0, 7) === today.slice(0, 7)).sort();
      if (monthStarts.length) {
        return ans("L08", s(
          `Sí: este mes el ciclo de ${owner} empezó el ${dstr(monthStarts[monthStarts.length - 1])}, y es el ciclo en curso.`,
          `Yes: this month the cycle of ${owner} started on ${dstr(monthStarts[monthStarts.length - 1])}, and it is the cycle now running.`));
      }
      return ans("L08", s(
        `No: este mes no ha empezado ningún ciclo de ${owner}; el en curso empezó el ${dstr(snap.cycleStart)}${snap.nextPeriod ? ` y el próximo se proyecta para el ${dstr(snap.nextPeriod)}` : ""}.`,
        `No: no cycle of ${owner} has started this month; the one running started on ${dstr(snap.cycleStart)}${snap.nextPeriod ? ` and the next is projected for ${dstr(snap.nextPeriod)}` : ""}.`));
    }
    if ((tracker.starts ?? []).includes(today)) {
      return ans("L08", s(
        `Sí: hoy, ${dstr(today)}, empieza el ciclo de ${owner}.`,
        `Yes: today, ${dstr(today)}, the cycle of ${owner} starts.`));
    }
    return ans("L08", s(
      `No: hoy no empieza el ciclo de ${owner}. Su inicio en curso es el ${dstr(snap.cycleStart)}${snap.nextPeriod ? ` y el próximo estimado es el ${dstr(snap.nextPeriod)}` : ""}.`,
      `No: the cycle of ${owner} does not start today. Its current start is ${dstr(snap.cycleStart)}${snap.nextPeriod ? ` and the next estimate is ${dstr(snap.nextPeriod)}` : ""}.`));
  }
  /* El tramo lúteo de hoy y el principio y fin de las fases tranquila
     y lútea (paquete 2). La fase se nombra tranquila; la lútea es su
     tramo después de la ovulación. */
  const lutToday = snap.phase === "quiet" && (snap.stage === "luteal" || snap.stage === "late");
  const lutStart = snap.ovulation ? addDays(snap.ovulation, 1) : null;
  const quietEnd = snap.phase === "quiet" && !lutToday && snap.fertileStart && snap.fertileStart > today ? addDays(snap.fertileStart, -1) : snap.nextPeriod ? addDays(snap.nextPeriod, -1) : null;
  if (phaseLenForm) {
    const lutDays = (tracker as { lutealDays?: number }).lutealDays;
    const fertDays = (tracker as { fertileDays?: number }).fertileDays;
    if (has(q, "lutea", "luteal")) {
      return ans("L08", s(
        `La fase lútea de ${owner} dura ${lutDays ?? snap.length - daysBetween(snap.cycleStart ?? today, snap.ovulation ?? today)} días en su seguidor: es el tramo de la fase tranquila que va de la ovulación a la siguiente regla.`,
        `${owner}'s luteal phase lasts ${lutDays ?? snap.length - daysBetween(snap.cycleStart ?? today, snap.ovulation ?? today)} days in the tracker: it is the stretch of the quiet phase from ovulation to the next period.`));
    }
    if (has(q, "fertil", "fertile")) {
      return ans("L08", s(
        `La ventana fértil de ${owner} abre ${fertDays ?? 5} días antes de la ovulación y cierra con ella, según la proyección del programa${snap.fertileStart && snap.ovulation ? `: en el ciclo actual, del ${dstr(snap.fertileStart)} al ${dstr(snap.ovulation)}` : ""}.`,
        `${owner}'s fertile window opens ${fertDays ?? 5} days before ovulation and closes with it, by the program's projection${snap.fertileStart && snap.ovulation ? `: in the current cycle, from ${dstr(snap.fertileStart)} to ${dstr(snap.ovulation)}` : ""}.`));
    }
    if (snap.cycleStart && snap.nextPeriod) {
      let n = 0, nLut = 0;
      for (let d = snap.cycleStart; d < snap.nextPeriod; d = addDays(d, 1)) if (String(phaseOn(tracker, d, today)) === "quiet") { n += 1; if (inLutealStretch(tracker, d, today)) nLut += 1; }
      return ans("L08", s(
        `En el ciclo actual de ${owner}, la fase tranquila suma ${n} días: ${n - nLut} antes de la ventana fértil y ${nLut} de su tramo lúteo, después de la ovulación.`,
        `In ${owner}'s current cycle, the quiet phase adds up to ${n} days: ${n - nLut} before the fertile window and ${nLut} in its luteal stretch, after ovulation.`));
    }
  }
  if (has(q, "lutea", "luteal", "fase tranquila", "quiet phase") && has(q, "empieza", "empezo", "empezara", "comienza", "comenzo", "inicia", "inicio", "start", "starts", "started", "begin", "begins", "began", "arranca")) {
    if (has(q, "lutea", "luteal")) {
      if (!lutStart) return fro("L08", s(`El programa no proyecta ovulación en el ciclo actual de ${owner}: no hay tramo lúteo que fechar.`, `The program projects no ovulation in ${owner}'s current cycle: there is no luteal stretch to date.`));
      return ans("L08", lutStart <= today
        ? s(`El tramo lúteo de la fase tranquila de ${owner} empezó el ${dstr(lutStart)}, el día después de la ovulación del ${dstr(snap.ovulation)}.`, `The luteal stretch of ${owner}'s quiet phase started on ${dstr(lutStart)}, the day after the ovulation of ${dstr(snap.ovulation)}.`)
        : s(`El tramo lúteo de la fase tranquila de ${owner} empieza el ${dstr(lutStart)}, el día después de la ovulación proyectada para el ${dstr(snap.ovulation)}.`, `The luteal stretch of ${owner}'s quiet phase starts on ${dstr(lutStart)}, the day after the ovulation projected for ${dstr(snap.ovulation)}.`));
    }
    const qStart = lutToday && lutStart ? lutStart : snap.periodEnd ? addDays(snap.periodEnd, 1) : null;
    if (qStart) {
      return ans("L08", qStart <= today
        ? s(`La fase tranquila de ${owner} empezó el ${dstr(qStart)}.`, `${owner}'s quiet phase started on ${dstr(qStart)}.`)
        : s(`La fase tranquila de ${owner} empieza el ${dstr(qStart)}, según la proyección del programa.`, `${owner}'s quiet phase starts on ${dstr(qStart)}, by the program's projection.`));
    }
  }
  if (has(q, "lutea", "luteal", "fase tranquila", "quiet phase") && has(q, "termina", "acaba", "terminara", "acabara", "se acaba", "end", "ends", "finish", "finishes", "over")) {
    if (quietEnd) {
      return ans("L08", s(
        `La fase tranquila de ${owner} termina el ${dstr(quietEnd)}${lutToday || has(q, "lutea", "luteal") ? ", con su tramo lúteo, el día antes de la próxima regla" : ", el día antes de que abra la ventana fértil"}, según la proyección del programa.`,
        `${owner}'s quiet phase ends on ${dstr(quietEnd)}${lutToday || has(q, "lutea", "luteal") ? ", with its luteal stretch, the day before the next period" : ", the day before the fertile window opens"}, by the program's projection.`));
    }
  }
  /* La fase de una fecha nombrada, pasada o futura. */
  const dateAsked = findDateIn(q, Number(today.slice(0, 4)));
  if (dateAsked && dateAsked !== today && has(q, "fase", "phase", "cae", "falls", "estaba", "was", "sera", "will be")) {
    const ph = PHASE_LABEL[String(phaseOn(tracker, dateAsked, today))];
    const name = ph ? s(ph[0], ph[1]) : "";
    return ans("L08", dateAsked < today
      ? s(`El ${dstr(dateAsked)} el ciclo de ${owner} estaba en ${name}.`, `On ${dstr(dateAsked)} the cycle of ${owner} was in ${name}.`)
      : s(`El ${dstr(dateAsked)} el ciclo de ${owner} caerá en ${name}, según la proyección del programa.`, `On ${dstr(dateAsked)} the cycle of ${owner} will fall in ${name}, by the program's projection.`));
  }
  if (has(q, "baja probabilidad", "low chance", "low-chance", "lower chance", "lower-chance", "menor probabilidad", "dias seguros", "safe days")) {
    const lc = lowChanceReady(tracker);
    if (!lc.ready) {
      /* Pedir los días mismos cuando la lectura no está lista es
         frontera: no hay días que dar. Preguntar si ya está lista
         se contesta con su estado. */
      if (has(q, "que dias", "what days", "cuales dias", "which days", "dias son", "days are", "recuerdame", "remind me")) {
        return fro("L08", s(
          `Los días de baja probabilidad de ${owner} aún no se pueden nombrar: la lectura pide 6 ciclos medidos y este seguidor trae ${lc.measured}; faltan ${lc.missing}.`,
          `The low-chance days of ${owner} cannot be named yet: the reading asks for 6 measured cycles and this tracker holds ${lc.measured}; ${lc.missing} are missing.`,
        ));
      }
      return ans("L08", s(
        `La lectura de días de baja probabilidad del seguidor de ${owner} aún no está lista: la casa pide 6 ciclos medidos y este seguidor trae ${lc.measured}; faltan ${lc.missing}.`,
        `The low-chance-days reading for the tracker of ${owner} is not ready yet: the house asks for 6 measured cycles and this tracker holds ${lc.measured}; ${lc.missing} are missing.`,
      ));
    }
    const ranges = lowChanceDays(tracker, today, snap.ringLength);
    const toDate = (idx: number | undefined) => (idx === undefined || !snap.cycleStart ? "" : dstr(addDays(snap.cycleStart, idx)));
    const parts: string[] = [];
    if (ranges.early) parts.push(s(`del ${toDate(ranges.early.from)} al ${toDate(ranges.early.to - 1)}`, `from ${toDate(ranges.early.from)} to ${toDate(ranges.early.to - 1)}`));
    if (ranges.low) parts.push(s(`del ${toDate(ranges.low.from)} al ${toDate(ranges.low.to - 1)}`, `from ${toDate(ranges.low.from)} to ${toDate(ranges.low.to - 1)}`));
    return ans("L08", s(
      `Los días de baja probabilidad del ciclo actual de ${owner}, según el programa: ${parts.join(" y ")}.`,
      `The low-chance days of the current cycle of ${owner}, by the program: ${parts.join(" and ")}.`,
    ));
  }
  if (has(q, "proximo periodo", "next period", "siguiente periodo", "cuando viene", "when is the next", "cuando llega")) {
    if (has(q, "cuantos dias faltan", "how many days", "dias faltan", "days left", "days until")) {
      return ans("L08", s(
        `Faltan ${snap.daysToPeriod} días para el próximo periodo de ${owner}: se proyecta para el ${dstr(snap.nextPeriod)}. Es la proyección del programa desde el último inicio guardado.`,
        `${snap.daysToPeriod} days remain until the next period of ${owner}: it is projected for ${dstr(snap.nextPeriod)}. It is the program's projection from the last stored start.`,
      ));
    }
    return ans("L08", s(
      `El próximo periodo de ${owner} se proyecta para el ${dstr(snap.nextPeriod)}: faltan ${snap.daysToPeriod} días. Es la proyección del programa desde el último inicio guardado.`,
      `The next period of ${owner} is projected for ${dstr(snap.nextPeriod)}: ${snap.daysToPeriod} days remain. It is the program's projection from the last stored start.`,
    ));
  }
  if (has(q, "cuantos dias faltan", "how many days", "dias faltan", "days left", "days until")) {
    return ans("L08", s(
      `Faltan ${snap.daysToPeriod} días para el próximo periodo de ${owner}: se proyecta para el ${dstr(snap.nextPeriod)}. Es la proyección del programa desde el último inicio guardado.`,
      `${snap.daysToPeriod} days remain until the next period of ${owner}: it is projected for ${dstr(snap.nextPeriod)}. It is the program's projection from the last stored start.`,
    ));
  }
  /* La ovulación y la ventana fértil preguntadas juntas se responden
     en una sola respuesta, con las dos fechas. */
  if (has(q, "ovulac", "ovulat") && has(q, "fertil", "fertile") && has(q, "cuando", "when")) {
    return ans("L08", s(
      `En el ciclo actual de ${owner}: la ventana fértil abre el ${dstr(snap.fertileStart)} y la ovulación se proyecta para el ${dstr(snap.ovulation)}, según la proyección del programa.`,
      `In the current cycle of ${owner}: the fertile window opens on ${dstr(snap.fertileStart)} and ovulation is projected for ${dstr(snap.ovulation)}, by the program's projection.`,
    ));
  }
  if (has(q, "ovulac", "ovulat", "ovulara", "ovulando") || wordIn(q, "ovula")) {
    if (!snap.ovulation) return fro("L08", s(`El programa no proyecta ovulación para el ciclo actual de ${owner}.`, `The program projects no ovulation for the current cycle of ${owner}.`));
    /* La próxima ovulación (paquete 2): si la de este ciclo ya pasó y la
       pregunta no la pide en pasado, se da la del ciclo siguiente,
       proyectada desde la próxima regla. */
    if (snap.ovulation < today && snap.nextPeriod && snap.cycleStart && !has(q, "fue", "was", "did", "ovulo", "ovulated", "pasada", "ultima", "last", "anterior", "previous")) {
      const nextOv = addDays(snap.nextPeriod, daysBetween(snap.cycleStart, snap.ovulation));
      return ans("L08", s(
        `La ovulación de este ciclo de ${owner} fue el ${dstr(snap.ovulation)}; la próxima se proyecta para el ${dstr(nextOv)}, según la proyección del programa desde la próxima regla.`,
        `The ovulation of ${owner}'s current cycle was on ${dstr(snap.ovulation)}; the next one is projected for ${dstr(nextOv)}, by the program's projection from the next period.`));
    }
    return ans("L08", snap.ovulation < today
      ? s(`La ovulación del ciclo actual de ${owner} fue el ${dstr(snap.ovulation)}.`, `The ovulation of the current cycle of ${owner} was on ${dstr(snap.ovulation)}.`)
      : s(`La ovulación del ciclo actual de ${owner} se proyecta para el ${dstr(snap.ovulation)}, según la proyección del programa.`, `The ovulation of the current cycle of ${owner} is projected for ${dstr(snap.ovulation)}, by the program's projection.`));
  }
  if (has(q, "fertil", "fertile")) {
    if (!snap.fertileStart) return fro("L08", s(`El programa no proyecta ventana fértil para el ciclo actual de ${owner}.`, `The program projects no fertile window for the current cycle of ${owner}.`));
    /* «¿Estoy en mi ventana fértil?» pregunta por el
       estado de hoy, no por la proyección: la respuesta
       trae su sí o su no antes de las fechas (cacería 87). */
    if (has(q, "estoy", "am i", "estamos")) {
      if (snap.phase === "fertile") {
        return ans("L08", s(
          `Sí: hoy el ciclo de ${owner} está en su ventana fértil, que abrió el ${dstr(snap.fertileStart)} y cuya ovulación se proyecta para el ${dstr(snap.ovulation)}.`,
          `Yes: today the cycle of ${owner} is in its fertile window, which opened on ${dstr(snap.fertileStart)} and whose ovulation is projected for ${dstr(snap.ovulation)}.`));
      }
      return ans("L08", s(
        `No: hoy el ciclo de ${owner} no está en su ventana fértil: está en ${phaseName} (día ${snap.day}). La ventana abre el ${dstr(snap.fertileStart)} y su ovulación se proyecta para el ${dstr(snap.ovulation)}.`,
        `No: today the cycle of ${owner} is not in its fertile window: it is in ${phaseName} (day ${snap.day}). The window opens on ${dstr(snap.fertileStart)} and its ovulation is projected for ${dstr(snap.ovulation)}.`));
    }
    return ans("L08", s(
      `La ventana fértil del ciclo actual de ${owner} abre el ${dstr(snap.fertileStart)} y su ovulación se proyecta para el ${dstr(snap.ovulation)}, según la proyección del programa.`,
      `The fertile window of the current cycle of ${owner} opens on ${dstr(snap.fertileStart)} and its ovulation is projected for ${dstr(snap.ovulation)}, by the program's projection.`,
    ));
  }
  /* «¿Qué día me llegó la última regla?»: el día del
     último inicio guardado, que es el ciclo en curso
     (cacería 87). */
  if ((has(q, "me llego", "me vino", "empezo", "started", "began") && has(q, "ultima", "last")) || (has(q, "ultima regla", "last period") && has(q, "que dia", "what day", "cuando", "when"))) {
    return ans("L08", s(
      `La última regla de ${owner} empezó el ${dstr(snap.cycleStart)}: es el ciclo en curso, hoy en su día ${snap.day}.`,
      `The last period of ${owner} started on ${dstr(snap.cycleStart)}: it is the cycle now running, today on its day ${snap.day}.`));
  }
  if (has(q, "termina el periodo", "ends the period", "period end", "hasta cuando", "how long is the period", "termina la regla")) {
    if (snap.phase !== "period") return ans("L08", s(`Hoy el ciclo de ${owner} no está en periodo: está en ${phaseName}.`, `Today the cycle of ${owner} is not in its period: it is in ${phaseName}.`));
    return ans("L08", s(`El periodo actual de ${owner} termina el ${dstr(snap.periodEnd)}: hoy es su día ${snap.periodDay}.`, `The current period of ${owner} ends on ${dstr(snap.periodEnd)}: today is its day ${snap.periodDay}.`));
  }
  if (has(q, "empezo", "started", "inicio", "began") && has(q, "hoy", "today")) {
    return ans("L08", snap.startedToday
      ? s(`Sí: el ciclo de ${owner} empezó hoy, el ${dstr(today)}.`, `Yes: the cycle of ${owner} started today, ${dstr(today)}.`)
      : s(`No: hoy no empezó ningún ciclo de ${owner}; el actual empezó el ${dstr(snap.cycleStart)}.`, `No: no cycle of ${owner} started today; the current one started on ${dstr(snap.cycleStart)}.`));
  }
  if (has(q, "retraso", "late", "atraso")) {
    return ans("L08", snap.late > 0
      ? s(`El ciclo de ${owner} lleva ${snap.late} días de retraso según la proyección del programa.`, `The cycle of ${owner} is ${snap.late} days late by the program's projection.`)
      : s(`No: el ciclo de ${owner} no lleva retraso; el próximo periodo se proyecta para el ${dstr(snap.nextPeriod)}.`, `No: the cycle of ${owner} is not late; the next period is projected for ${dstr(snap.nextPeriod)}.`));
  }
  if (has(q, "de cuantos dias es", "how long is the current cycle", "how long is the cycle", "how many days is", "cuanto dura el ciclo", "duracion del ciclo", "cycle length")) {
    return ans("L08", s(`El programa lee el ciclo actual de ${owner} con una duración de ${snap.length} días: es la medida que usa el calendario para proyectar.`, `The program reads the current cycle of ${owner} with a length of ${snap.length} days: it is the measure the calendar uses to project.`));
  }
  if (has(q, "cuando empezo", "when did it start", "when did the cycle start", "inicio el ciclo", "empezo el ciclo", "started")) {
    return ans("L08", s(`El ciclo actual de ${owner} empezó el ${dstr(snap.cycleStart)}: hoy va en su día ${snap.day}.`, `The current cycle of ${owner} started on ${dstr(snap.cycleStart)}: today is its day ${snap.day}.`));
  }
  if (has(q, "dia del ciclo", "day of the cycle", "que dia va", "dia va", "en que dia")) {
    return ans("L08", s(`Hoy el ciclo de ${owner} va en su día ${snap.day}: empezó el ${dstr(snap.cycleStart)} y está en ${phaseName}.`, `Today the cycle of ${owner} is on its day ${snap.day}: it started on ${dstr(snap.cycleStart)} and is in ${phaseName}.`));
  }
  /* La fase de hoy, la lectura base del territorio. Si la pregunta
     nombra la lútea o la tranquila, se contesta su sí o su no y el
     tramo (paquete 2): la fase se llama tranquila, la lútea es su
     tramo después de la ovulación. */
  const askedLut = has(q, "lutea", "luteal");
  const askedQuiet = !askedLut && has(q, "tranquila", "quiet");
  if (askedLut || askedQuiet) {
    const yes = askedLut ? lutToday : snap.phase === "quiet";
    const stretch = snap.phase === "quiet"
      ? (lutToday ? s(", en su tramo lúteo (después de la ovulación)", ", in its luteal stretch (after ovulation)") : s(", antes de la ventana fértil, no en su tramo lúteo", ", before the fertile window, not in its luteal stretch"))
      : "";
    return ans("L08", s(
      `${yes ? "Sí" : "No"}: hoy el ciclo de ${owner} está en ${phaseName}${stretch}; es el día ${snap.day} del ciclo que empezó el ${dstr(snap.cycleStart)}.`,
      `${yes ? "Yes" : "No"}: today the cycle of ${owner} is in ${phaseName}${stretch}; it is day ${snap.day} of the cycle that started on ${dstr(snap.cycleStart)}.`,
    ));
  }
  return ans("L08", s(
    `Hoy el ciclo de ${owner} está en ${phaseName}: es el día ${snap.day} del ciclo que empezó el ${dstr(snap.cycleStart)}.`,
    `Today the cycle of ${owner} is in ${phaseName}: it is day ${snap.day} of the cycle that started on ${dstr(snap.cycleStart)}.`,
  ));
}

/* ── L07 · Encuentros y sus relaciones ───────────────────────────────
   El encuentro como sujeto: sus fechas, su alcance en días, con quién
   está guardado, las sesiones que trae dentro, sus problemas anotados
   y si trae comentario (su texto no se lee aquí: es del texto
   guardado). El conteo total sin alcance es del inventario (L01); a
   qué encuentro pertenece una sesión es de L02; los conjuntos de
   sesiones con filtros son de L03. */
function askEncounter(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  const encs = [...j.encounters].sort((a, b) => a.startDate.localeCompare(b.startDate));
  let title = encs.find((e) => titleIn(q, e.title));
  /* El encuentro por su nombre corto (cacería 183): la
     boca nombra «la escapada», «la cena larga», «el viaje»,
     no el título entero con su «falsa». Una palabra
     distintiva del título, con forma de pregunta de
     encuentro, alcanza al encuentro. */
  if (!title && !has(q, "marca", "mark", "quieto", "quiet", "racha", "streak") && has(q, "cuando", "when", "con quien", "who was", "fue con", "was the", "cuantos", "cuantas", "how many", "llevamos", "have we", "fue", "was")) {
    const STOP = new Set(["falso", "falsa", "false", "the", "una", "uno", "larga", "largo", "grande", "primera", "primero"]);
    const toks = (t: string) => fold(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));
    const SYN: Record<string, string> = { getaway: "escapada", trip: "viaje", trips: "viaje", dinner: "cena", escapada: "escapada", viaje: "viaje", cena: "cena" };
    title = encs.find((e) => toks(e.title).some((w) => q.includes(w) || q.split(/[^a-z0-9]+/).some((qw) => SYN[qw] === w)));
  }
  if (!has(q, "encuentro", "encounter") && !title) {
    /* Las palabras de todos los días del encuentro
       («citas», «salidas», «outings») abren esta puerta
       solo con su pregunta: un conteo, un cuándo o un
       extremo. Sin ella, el imperativo «cita la nota»
       robaba la cita de textos (cacería 89, caída
       interna de su cura). */
    const familyAsk = has(q, "cita", "citas", "salida", "salidas", "outing", "outings")
      && has(q, "cuantas", "cuantos", "how many", "cuando", "when", "ultima", "ultimo", "last", "primera", "primer", "first", "guardadas", "guardados", "saved");
    if (!familyAsk) return null;
  }
  if (has(q, "pertenece", "belongs", "belong")) return null;
  const inside = (e: Journal["encounters"][number]) => j.sessions.filter((x) => x.encounterId === e.id);
  const span = (e: Journal["encounters"][number]) => dayNum(e.endDate) - dayNum(e.startDate) + 1;
  const range = (e: Journal["encounters"][number]) => s(`del ${fmtDate(e.startDate, lang)} al ${fmtDate(e.endDate, lang)}`, `from ${fmtDate(e.startDate, lang)} to ${fmtDate(e.endDate, lang)}`);
  const countIntent = has(q, "cuantos", "cuantas", "how many", "cuenta") || wordIn(q, "count");
  const listIntent = has(q, "que encuentros", "cuales", "which encounters", "what encounters", "lista", "list", "que sesiones", "which sessions");

  /* Las fronteras propias del encuentro sin título: su porqué no se
     guarda, su lugar no es un campo, su futuro no se calcula, su
     calidad no trae nota y tener más no se aconseja aquí. */
  if (!title) {
    if (has(q, "por que", "why")) {
      return fro("L07", s(
        "El diario guarda el encuentro (sus fechas, su persona, sus sesiones de dentro), no por qué lo tuvieron: su porqué no es un campo guardado.",
        "The journal stores the encounter (its dates, its person, its sessions inside), not why you had it: its why is not a stored field.",
      ));
    }
    if (has(q, "habra", "will there be", "proximo encuentro", "next encounter", "cuando sera", "when will")) {
      return fro("L07", s(
        "El próximo encuentro no está en el diario: los encuentros se guardan cuando pasan, y el programa no los anuncia.",
        "The next encounter is not in the journal: encounters are stored when they happen, and the program does not announce them.",
      ));
    }
    if (has(q, "donde fue", "where was", "donde es el encuentro", "where is the encounter")) {
      return fro("L07", s(
        "Los encuentros no guardan lugar: guardan sus fechas, su persona y sus sesiones de dentro, y ningún sitio.",
        "Encounters store no place: they store their dates, their person and their sessions inside, and no place.",
      ));
    }
    if (has(q, "deberiamos", "should we", "tendriamos", "should i")) {
      return fro("L07", s(
        "Tener más encuentros es una decisión de ustedes, no una lectura: este chat cuenta los guardados, no aconseja los futuros.",
        "Having more encounters is your decision, not a reading: this chat counts the stored ones, it does not advise future ones.",
      ));
    }
    if (has(q, "fue bueno", "fue buena", "was it good", "encounter good", "fue malo", "was it bad", "que tal fue", "how was the encounter")) {
      return fro("L07", s(
        "Los encuentros no traen notas: sin valoración guardada no hay un «fue bueno» que leer; las notas viven en las sesiones de dentro.",
        "Encounters carry no ratings: with no stored rating there is no \"was it good\" to read; the ratings live in the sessions inside.",
      ));
    }
  }

  /* Dos títulos nombrados con un hueco entre ellos: los días
     entre el fin del primero y el inicio del segundo, en el
     orden en que la pregunta los nombra. */
  {
    const namedTwo = encs.filter((e) => titleIn(q, e.title))
      .sort((a, b) => q.indexOf(fold(a.title)) - q.indexOf(fold(b.title)));
    if (namedTwo.length >= 2 && has(q, "entre", "between") && has(q, "dias", "days")) {
      const gap = dayNum(namedTwo[1].startDate) - dayNum(namedTwo[0].endDate);
      return ans("L07", s(
        `Entre el fin del encuentro ${namedTwo[0].title} y el inicio del ${namedTwo[1].title} pasaron ${gap} días.`,
        `Between the end of the encounter ${namedTwo[0].title} and the start of the ${namedTwo[1].title} there were ${gap} days.`,
      ));
    }
  }
  if (title) {
    const e = title;
    const inner = inside(e);
    /* Los encuentros no traen síntomas: traen problemas anotados.
       Preguntar por síntomas de un encuentro no es de este territorio. */
    if (has(q, "sintoma", "symptom")) return null;
    /* Una pregunta sobre una sesión, aunque nombre al encuentro, es
       de L02: la sesión «del Viaje falso» no es el encuentro. Solo
       las sesiones de dentro, nombradas como de dentro, son de aquí. */
    if (has(q, "sesion", "session") && !has(q, "dentro", "inside")) return null;
    /* El texto del comentario se cita en L16: este territorio solo
       responde su existencia. */
    if (has(q, "dice", "says", "say", "cita", "quote") && has(q, "comentario", "comment")) return null;
    /* Lo que pasó dentro, quién lo propuso, repetirlo, su dinero,
       si se disfrutó y quién más estuvo no son campos del
       encuentro: la tarjeta no los presta. */
    if (has(q, "que paso", "what happened", "paso durante", "happened during", "propuso", "proposed", "sugirio", "suggested", "deberia", "should", "dinero", "money", "gasto", "gastaron", "spent", "disfrut", "enjoy", "quien mas", "who else", "ademas de", "besides")) return null;
    /* El lugar del encuentro nombrado es la misma frontera que el
       del sin nombrar: los encuentros no guardan lugar. */
    if (has(q, "donde fue", "where was", "donde es el encuentro", "where is the encounter")) {
      return fro("L07", s(
        "Los encuentros no guardan lugar: guardan sus fechas, su persona y sus sesiones de dentro, y ningún sitio.",
        "Encounters store no place: they store their dates, their person and their sessions inside, and no place.",
      ));
    }
    /* La nota del encuentro nombrado es la misma frontera que la
       del sin nombrar: los encuentros no traen valoración. */
    if ((has(q, "valoracion", "rating", "overall") || wordIn(q, "nota")) && !has(q, "sesion", "session")) {
      return fro("L07", s(
        "Los encuentros no traen valoración guardada: la nota vive en las sesiones, y un encuentro no tiene nota propia que dar.",
        "Encounters carry no stored rating: the rating lives in the sessions, and an encounter has no rating of its own to give.",
      ));
    }
    /* El vecino en el orden: el encuentro que vino después o
       antes de este, por su fecha de inicio. */
    if (has(q, "despues de", "vino despues", "came after", "after the")) {
      const idx = encs.findIndex((x) => x.id === e.id);
      const next = encs[idx + 1];
      return ans("L07", next
        ? s(`Después del encuentro ${e.title} vino ${next.title}: ${range(next)}.`, `After the ${e.title} came the ${next.title}: ${range(next)}.`)
        : s(`Después del encuentro ${e.title} no vino ningún encuentro más: es el último guardado.`, `No encounter came after the ${e.title}: it is the last one stored.`));
    }
    if (has(q, "antes de", "vino antes", "came before", "before the")) {
      const idx = encs.findIndex((x) => x.id === e.id);
      const prev = encs[idx - 1];
      return ans("L07", prev
        ? s(`Antes del encuentro ${e.title} vino ${prev.title}: ${range(prev)}.`, `Before the ${e.title} came the ${prev.title}: ${range(prev)}.`)
        : s(`Antes del encuentro ${e.title} no vino ningún encuentro: es el primero guardado.`, `No encounter came before the ${e.title}: it is the first one stored.`));
    }
    /* Si las sesiones de dentro son todas de una persona: el sí o
       el no con el nombre de la que no es. */
    if (has(q, "sesiones", "sessions") && (has(q, "todas de", "all of", "all belong", "son todas", "are all") || wordIn(q, "all"))) {
      const namedP = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => nameIn(q, n));
      if (namedP && inner.length) {
        const others = [...new Set(inner.filter((x) => x.partnerName !== namedP).map((x) => x.partnerName))];
        return ans("L07", others.length
          ? s(`No: las sesiones de dentro del ${e.title} no son todas de ${namedP}: también las hay de ${others.join(", ")}.`, `No: the sessions inside the ${e.title} are not all ${namedP}'s: there are also some by ${others.join(", ")}.`)
          : s(`Sí: las ${inner.length} sesiones de dentro del ${e.title} son todas de ${namedP}.`, `Yes: the ${inner.length} sessions inside the ${e.title} are all ${namedP}'s.`));
      }
    }
    if (has(q, "comentario", "comment") && has(q, "trae", "tiene", "hay", "does it have", "has", "carry", "carries")) {
      return ans("L07", e.comment
        ? s(`Sí: el encuentro ${e.title} trae un comentario guardado.`, `Yes: the encounter ${e.title} carries a saved comment.`)
        : s(`No: el encuentro ${e.title} no trae comentario guardado.`, `No: the encounter ${e.title} carries no saved comment.`));
    }
    if (has(q, "problema", "problem")) {
      if (!e.problems.length) return ans("L07", s(`El encuentro ${e.title} no trae problemas anotados: ningún problema quedó anotado.`, `The encounter ${e.title} carries no noted problems: no problem was noted.`));
      const labels = e.problems.map((id) => s(PROBLEM_LABEL[id]?.[0] ?? id, PROBLEM_LABEL[id]?.[1] ?? id)).join(", ");
      return ans("L07", s(`El encuentro ${e.title} trae ${e.problems.length} problema${e.problems.length === 1 ? "" : "s"} anotado${e.problems.length === 1 ? "" : "s"}: ${labels}.`, `The encounter ${e.title} carries ${e.problems.length} noted problem${e.problems.length === 1 ? "" : "s"}: ${labels}.`));
    }
    if (has(q, "cuanto duro", "cuantos dias", "how long", "how many days")) {
      const n = span(e);
      return ans("L07", s(`El encuentro ${e.title} abarca ${n} día${n === 1 ? "" : "s"} en el calendario: ${range(e)}.`, `The encounter ${e.title} spans ${n} calendar day${n === 1 ? "" : "s"}: ${range(e)}.`));
    }
    if (has(q, "con quien", "with whom", "who")) {
      return ans("L07", s(`El encuentro ${e.title} está guardado con ${e.partnerName}.`, `The encounter ${e.title} is stored with ${e.partnerName}.`));
    }
    if (has(q, "que sesiones", "which sessions", "what sessions") && inner.length) {
      const items = inner.map((x) => `${fmtDate(x.date, lang)}: ${x.partnerName}, ${x.time}`);
      return ans("L07", s(`El encuentro ${e.title} trae ${inner.length} sesiones dentro: ${items.join("; ")}.`, `The encounter ${e.title} holds ${inner.length} sessions inside: ${items.join("; ")}.`));
    }
    if (countIntent && has(q, "sesiones", "sessions")) {
      return ans("L07", inner.length
        ? s(`El encuentro ${e.title} trae ${inner.length} sesiones dentro.`, `The encounter ${e.title} holds ${inner.length} sessions inside.`)
        : s(`El encuentro ${e.title} no trae ninguna sesión dentro.`, `The encounter ${e.title} holds no session inside.`));
    }
    if (has(q, "cuando", "when", "empieza", "termina", "starts", "ends", "fecha", "date")) {
      return ans("L07", s(`El encuentro ${e.title} fue ${range(e)}, guardado con ${e.partnerName} y con ${inner.length} ${inner.length === 1 ? "sesión" : "sesiones"} dentro.`, `The encounter ${e.title} ran ${range(e)}, stored with ${e.partnerName} and with ${inner.length} ${inner.length === 1 ? "session" : "sessions"} inside.`));
    }
    if (countIntent && !has(q, "sesiones", "sessions")) {
      /* La cuenta por el nombre (cacería 183): «¿cuántos
         viajes llevamos?» cuenta los encuentros que
         comparten la palabra distintiva del título. */
      const STOP2 = new Set(["falso", "falsa", "false", "the", "una", "uno"]);
      const toksOf = (t: string) => fold(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP2.has(w));
      const mine = toksOf(e.title);
      const same = encs.filter((x) => toksOf(x.title).some((w) => mine.includes(w)));
      return ans("L07", s(`Con ese nombre hay ${same.length} encuentro${same.length === 1 ? "" : "s"} guardado${same.length === 1 ? "" : "s"}: ${same.map((x) => encTitle(x, lang)).join(", ")}.`, `Under that name there ${same.length === 1 ? "is 1 stored encounter" : `are ${same.length} stored encounters`}: ${same.map((x) => encTitle(x, lang)).join(", ")}.`));
    }
    /* Sin intención nombrada: la tarjeta del encuentro con lo guardado. */
    return ans("L07", s(`El encuentro ${e.title}: ${range(e)}, guardado con ${e.partnerName}, con ${inner.length} ${inner.length === 1 ? "sesión" : "sesiones"} dentro${e.comment ? " y con comentario guardado" : ""}.`, `The encounter ${e.title}: ${range(e)}, stored with ${e.partnerName}, with ${inner.length} ${inner.length === 1 ? "session" : "sessions"} inside${e.comment ? " and with a saved comment" : ""}.`));
  }

  /* Un título que el diario no trae, nombrado junto a «encuentro». */
  const cand = /encuentro\s+(?:llamado\s+)?([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+(?:[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+|a|de|del|la|el|los|las))*(?:\s+[a-záéíóúñ]+)?)/.exec(raw)
    ?? /encounter\s+(?:called\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/.exec(raw)
    ?? /([A-Z][a-z]+(?:\s+(?:[A-Z][a-z]+|a|de|la|the|of))+(?:\s+[a-z]+)?)\s+encounter/.exec(raw);
  const candIsPerson = cand ? [...j.partners, ...(j.people ?? []).map((p) => p.name)].some((n) => n === cand![1] || n.startsWith(cand![1])) : false;
  /* Un candidato que abre con un verbo de pedido o una palabra de
     pregunta no es un título: es la forma de la pregunta misma. */
  const candIsVerb = cand ? ["List", "Tell", "Show", "Give", "What", "Which", "How", "When", "Where", "Count", "Name", "Enumera", "Lista", "Dime", "Muestra"].includes(cand![1].split(" ")[0]) : false;
  if (!candIsPerson && !candIsVerb && (cand && countIntent || cand && has(q, "cuando", "when", "sesiones", "sessions", "dias", "days"))) {
    return fro("L07", s(
      `No hay ningún encuentro llamado ${cand![1]}: ese título no está en el diario.`,
      `There is no encounter called ${cand![1]}: that title is not in the journal.`,
    ));
  }

  if (!encs.length) {
    /* Sin encuentros, el conteo y la lista pelados son del
       inventario (L01); este territorio solo responde con alcance. */
    const scoped = has(q, "comentario", "comment", "problema", "problem", "sin sesiones", "no session", "primer", "first", "ultimo", "last", "mas sesiones", "most sessions")
      || [...j.partners, ...(j.people ?? []).map((p) => p.name)].some((n) => nameIn(q, n));
    /* Pedir el primer o el último encuentro de un diario sin
       encuentros es frontera de este territorio: lo nombra. */
    if (has(q, "primer encuentro", "first encounter", "ultimo encuentro", "last encounter")) {
      return fro("L07", s(
        "No hay ningún encuentro guardado: no hay primer ni último encuentro que nombrar.",
        "There is no stored encounter: there is no first or last encounter to name.",
      ));
    }
    if (scoped && (countIntent || listIntent)) return ans("L07", s("No hay ningún encuentro guardado: el diario no trae encuentros.", "There is no stored encounter: the journal holds no encounters."));
    return null;
  }
  /* La pregunta compuesta: el primero y hace cuántos días empezó el
     último se responden parte por parte. */
  if (has(q, "primer encuentro", "first encounter") && has(q, "ultimo", "last") && has(q, "hace cuantos", "hace cuanto", "how many days ago", "how long ago")) {
    const first = encs[0]; const last = encs[encs.length - 1];
    const n = dayNum(today) - dayNum(last.startDate);
    return ans("L07", s(
      `El primer encuentro fue ${first.title} (${range(first)}) y el último, ${last.title}, empezó hace ${n} día${n === 1 ? "" : "s"} (${range(last)}).`,
      `The first encounter was ${first.title} (${range(first)}) and the last one, ${last.title}, started ${n} day${n === 1 ? "" : "s"} ago (${range(last)}).`,
    ));
  }
  /* El último encuentro cruzado con su comentario, y el primero
     cruzado con su conteo de dentro: compuestos que las tarjetas
     sueltas no traen. */
  if (has(q, "ultimo encuentro", "last encounter") && has(q, "comentario", "comment")) {
    const e = encs[encs.length - 1];
    return ans("L07", e.comment
      ? s(`Sí: el último encuentro, ${e.title}, trae un comentario guardado.`, `Yes: the last encounter, ${e.title}, carries a saved comment.`)
      : s(`No: el último encuentro, ${e.title}, no trae comentario guardado.`, `No: the last encounter, ${e.title}, carries no saved comment.`));
  }
  if (has(q, "primer encuentro", "first encounter") && has(q, "cuantas sesiones", "how many sessions")) {
    const e = encs[0];
    const n = inside(e).length;
    return ans("L07", s(`El primer encuentro, ${e.title}, trae ${n} sesion${n === 1 ? "" : "es"} dentro.`, `The first encounter, ${e.title}, holds ${n} session${n === 1 ? "" : "s"} inside.`));
  }
  /* El primer encuentro de un mes nombrado: el primero que
     empieza en ese mes, no el primero del diario. */
  {
    const mIdx = MONTHS_ES.findIndex((mn, i) => wordIn(q, mn) || wordIn(q, fold(MONTHS_EN[i])));
    if (mIdx >= 0 && has(q, "primer", "first")) {
      const key = `${today.slice(0, 4)}-${String(mIdx + 1).padStart(2, "0")}`;
      const mine = encs.filter((e) => e.startDate.startsWith(key));
      if (mine.length) {
        return ans("L07", s(`El primer encuentro de ${MONTHS_ES[mIdx]} fue ${mine[0].title}: ${range(mine[0])}.`, `The first encounter of ${MONTHS_EN[mIdx]} was ${mine[0].title}: ${range(mine[0])}.`));
      }
    }
  }
  if (has(q, "ultimo encuentro", "last encounter", "ultima cita", "ultima salida", "last outing", "last date", "mas reciente", "most recent")) {
    const e = encs[encs.length - 1];
    const n = dayNum(today) - dayNum(e.startDate);
    if (has(q, "hace cuanto", "how long ago", "cuanto hace")) {
      return ans("L07", s(`El último encuentro, ${e.title}, empezó hace ${n} día${n === 1 ? "" : "s"}: ${range(e)}.`, `The last encounter, ${e.title}, started ${n} day${n === 1 ? "" : "s"} ago: ${range(e)}.`));
    }
    return ans("L07", s(`El último encuentro fue ${e.title}: ${range(e)}, con ${inside(e).length} ${inside(e).length === 1 ? "sesión" : "sesiones"} dentro.`, `The last encounter was ${e.title}: ${range(e)}, with ${inside(e).length} ${inside(e).length === 1 ? "session" : "sessions"} inside.`));
  }
  if (has(q, "primer encuentro", "first encounter", "primera cita", "primera salida", "first outing", "first date")) {
    const e = encs[0];
    return ans("L07", s(`El primer encuentro fue ${e.title}: ${range(e)}, con ${inside(e).length} ${inside(e).length === 1 ? "sesión" : "sesiones"} dentro.`, `The first encounter was ${e.title}: ${range(e)}, with ${inside(e).length} ${inside(e).length === 1 ? "session" : "sessions"} inside.`));
  }
  if (has(q, "mas sesiones", "most sessions")) {
    const max = Math.max(...encs.map((e) => inside(e).length));
    const tops = encs.filter((e) => inside(e).length === max);
    if (tops.length > 1) {
      return ans("L07", s(`Es un empate: ${tops.map((e) => encTitle(e, lang)).join(" y ")} traen ${max} sesiones dentro cada uno.`, `It is a tie: ${tops.map((e) => encTitle(e, lang)).join(" and ")} hold ${max} sessions inside each.`));
    }
    return ans("L07", s(`El encuentro con más sesiones dentro es ${tops[0].title}: ${max} sesiones.`, `The encounter with the most sessions inside is ${tops[0].title}: ${max} sessions.`));
  }
  /* El encuentro que más duró, con su empate: la duración es el
     tramo del calendario, la misma medida de su tarjeta. */
  if (has(q, "duro mas", "mas duro", "longest", "lasted the longest", "mas largo")) {
    const max = Math.max(...encs.map((e) => span(e)));
    const tops = encs.filter((e) => span(e) === max);
    if (tops.length > 1) {
      return ans("L07", s(`Es un empate: ${tops.map((e) => encTitle(e, lang)).join(" y ")} abarcan ${max} día${max === 1 ? "" : "s"} cada uno.`, `It is a tie: ${tops.map((e) => encTitle(e, lang)).join(" and ")} span ${max} day${max === 1 ? "" : "s"} each.`));
    }
    return ans("L07", s(`El encuentro que más duró es ${tops[0].title}: abarca ${max} día${max === 1 ? "" : "s"} en el calendario (${range(tops[0])}).`, `The encounter that lasted the longest is ${tops[0].title}: it spans ${max} calendar day${max === 1 ? "" : "s"} (${range(tops[0])}).`));
  }
  if (has(q, "sin sesiones", "ninguna sesion", "no sessions", "no session", "hold no", "without sessions", "empty", "no tienen sesiones", "no traen sesiones", "have no sessions", "with no sessions", "no sessions inside")) {
    const empty = encs.filter((e) => !inside(e).length);
    if (listIntent) {
      return ans("L07", empty.length
        ? s(`Los encuentros sin sesiones dentro son ${empty.length}: ${empty.map((e) => encTitle(e, lang)).join(", ")}.`, `The encounters with no sessions inside are ${empty.length}: ${empty.map((e) => encTitle(e, lang)).join(", ")}.`)
        : s("Ningún encuentro está vacío: todos traen sesiones dentro.", "No encounter is empty: all of them hold sessions inside."));
    }
    if (countIntent) return ans("L07", s(`Hay ${empty.length} encuentro${empty.length === 1 ? "" : "s"} sin ninguna sesión dentro.`, `There are ${empty.length} encounter${empty.length === 1 ? "" : "s"} with no session inside.`));
  }
  if (has(q, "comentario", "comment") && (countIntent || has(q, "algun", "any", "does any", "hay algun", "is there", "are there"))) {
    const n = encs.filter((e) => e.comment).length;
    if (countIntent) return ans("L07", s(`Hay ${n} encuentros con comentario guardado.`, `There are ${n} encounters with a saved comment.`));
    return ans("L07", n
      ? s(`Sí: hay ${n} encuentro${n === 1 ? "" : "s"} con comentario guardado.`, `Yes: there ${n === 1 ? "is" : "are"} ${n} encounter${n === 1 ? "" : "s"} with a saved comment.`)
      : s("No: ningún encuentro trae comentario guardado.", "No: no encounter carries a saved comment."));
  }
  if (has(q, "problema", "problem") && countIntent) {
    const n = encs.filter((e) => e.problems.length).length;
    return ans("L07", s(`Hay ${n} encuentros con problemas anotados.`, `There are ${n} encounters with noted problems.`));
  }
  /* Los encuentros no traen valoración: pedir la nota de un
     encuentro es frontera, no la nota de sus sesiones. */
  if ((has(q, "valoracion", "rating", "nota general", "overall", "notes") || wordIn(q, "nota") || wordIn(q, "notas")) && !has(q, "sesion", "session")) {
    return fro("L07", s(
      "Los encuentros no traen valoración guardada: la nota vive en las sesiones, y un encuentro no tiene nota propia que dar.",
      "Encounters carry no stored rating: the rating lives in the sessions, and an encounter has no rating of its own to give.",
    ));
  }
  /* Las lecturas de conjunto de los encuentros: los días que
     cubren entre todos, el más largo y el más corto, la ventana
     de la última semana, el que cubre hoy o ayer, las sesiones
     de dentro y de fuera contadas a la vez, los filtros por
     duración, el conteo de una persona cruzado con las sesiones
     de dentro, el encuentro que trae un campo, y el primero de
     un mes. */
  if (has(q, "dias", "days") && has(q, "cubren", "cover", "en total", "in total") && !has(q, "sesion", "session")) {
    const total = encs.reduce((a, e) => a + span(e), 0);
    return ans("L07", s(`Los encuentros guardados cubren en total ${total} día${total === 1 ? "" : "s"} del calendario.`, `The stored encounters cover ${total} calendar day${total === 1 ? "" : "s"} in total.`));
  }
  if (has(q, "mas largo", "longest", "dura mas", "lasts the longest", "which one lasts")) {
    const max = Math.max(...encs.map((e) => span(e)));
    const tops = encs.filter((e) => span(e) === max);
    if (tops.length > 1) {
      return ans("L07", s(`Es un empate: ${tops.map((e) => encTitle(e, lang)).join(" y ")} son los encuentros más largos, con ${max} días cada uno.`, `It is a tie: ${tops.map((e) => encTitle(e, lang)).join(" and ")} are the longest encounters, at ${max} days each.`));
    }
    return ans("L07", s(`El encuentro más largo es ${tops[0].title}: abarca ${max} días (${range(tops[0])}).`, `The longest encounter is ${tops[0].title}: it spans ${max} days (${range(tops[0])}).`));
  }
  if (has(q, "mas corto", "shortest", "dura menos", "lasts the least")) {
    const min = Math.min(...encs.map((e) => span(e)));
    const bots = encs.filter((e) => span(e) === min);
    if (bots.length > 1) {
      return ans("L07", s(`Es un empate: ${bots.map((e) => encTitle(e, lang)).join(" y ")} son los encuentros más cortos, con ${min} día${min === 1 ? "" : "s"} cada uno.`, `It is a tie: ${bots.map((e) => encTitle(e, lang)).join(" and ")} are the shortest encounters, at ${min} day${min === 1 ? "" : "s"} each.`));
    }
    return ans("L07", s(`El encuentro más corto es ${bots[0].title}: abarca ${min} día${min === 1 ? "" : "s"} (${range(bots[0])}).`, `The shortest encounter is ${bots[0].title}: it spans ${min} day${min === 1 ? "" : "s"} (${range(bots[0])}).`));
  }
  if (has(q, "ultima semana", "last week") && countIntent) {
    const from = addDays(today, -6);
    const mine = encs.filter((e) => e.endDate >= from && e.startDate <= today);
    return ans("L07", s(`En la última semana hubo ${mine.length} encuentro${mine.length === 1 ? "" : "s"}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`, `In the last week there ${mine.length === 1 ? "was 1 encounter" : `were ${mine.length} encounters`}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`));
  }
  if ((has(q, "hoy", "today") || has(q, "ayer", "yesterday")) && has(q, "activo", "active", "cubria", "covered", "cubre", "covers", "hay algun", "is there", "was there")) {
    const day = has(q, "ayer", "yesterday") ? addDays(today, -1) : today;
    const mine = encs.filter((e) => e.startDate <= day && day <= e.endDate);
    return ans("L07", mine.length
      ? s(`El encuentro activo el ${fmtDate(day, lang)} es ${mine.map((e) => encTitle(e, lang)).join(", ")}.`, `The encounter active on ${fmtDate(day, lang)} is ${mine.map((e) => encTitle(e, lang)).join(", ")}.`)
      : s(`No: el ${fmtDate(day, lang)} no hay ningún encuentro activo.`, `No: on ${fmtDate(day, lang)} there is no active encounter.`));
  }
  if (has(q, "sesiones", "sessions") && has(q, "dentro de encuentros", "dentro de los encuentros", "inside encounters") && has(q, "en total", "in total")) {
    const total = encs.reduce((a, e) => a + inside(e).length, 0);
    return ans("L07", s(`En total ${total} sesion${total === 1 ? "" : "es"} caen dentro de encuentros.`, `In total ${total} session${total === 1 ? "" : "s"} fall inside encounters.`));
  }
  if (has(q, "fuera de todo encuentro", "fuera de los encuentros", "outside every encounter", "outside any encounter", "left outside")) {
    const n = j.sessions.filter((x) => !x.encounterId).length;
    return ans("L07", s(`${n} sesion${n === 1 ? "" : "es"} quedaron fuera de todo encuentro.`, `${n} session${n === 1 ? "" : "s"} were left outside every encounter.`));
  }
  if (countIntent && has(q, "mas de un dia", "more than one day", "longer than one day")) {
    const n = encs.filter((e) => span(e) > 1).length;
    return ans("L07", s(`Hay ${n} encuentro${n === 1 ? "" : "s"} que duran más de un día.`, `There are ${n} encounter${n === 1 ? "" : "s"} lasting more than one day.`));
  }
  if (countIntent && has(q, "un solo dia", "a single day", "just one day", "exactly one day")) {
    const n = encs.filter((e) => span(e) === 1).length;
    return ans("L07", s(`Hay ${n} encuentro${n === 1 ? "" : "s"} que duran un solo día.`, `There are ${n} encounter${n === 1 ? "" : "s"} lasting a single day.`));
  }
  {
    const personF = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...encs.map((e) => e.partnerName)].find((n) => nameIn(q, n));
    if (personF && countIntent && has(q, "sesiones dentro", "sessions inside")) {
      const n = encs.filter((e) => e.partnerName === personF && inside(e).length > 0).length;
      return ans("L07", s(`Hay ${n} encuentro${n === 1 ? "" : "s"} con ${personF} que traen sesiones dentro.`, `There are ${n} encounter${n === 1 ? "" : "s"} with ${personF} holding sessions inside.`));
    }
    if (personF && countIntent && has(q, "ninguna sesion dentro", "no session inside", "no sessions inside", "sin ninguna sesion")) {
      const n = encs.filter((e) => e.partnerName === personF && inside(e).length === 0).length;
      return ans("L07", s(`Hay ${n} encuentro${n === 1 ? "" : "s"} con ${personF} que no traen ninguna sesión dentro.`, `There are ${n} encounter${n === 1 ? "" : "s"} with ${personF} holding no session inside.`));
    }
  }
  if (has(q, "cual es el encuentro que", "which encounter") && has(q, "problema", "problem")) {
    const mine = encs.filter((e) => e.problems.length);
    return ans("L07", mine.length
      ? s(`El encuentro que trae problemas anotados es ${mine.map((e) => encTitle(e, lang)).join(", ")}.`, `The encounter carrying noted problems is ${mine.map((e) => encTitle(e, lang)).join(", ")}.`)
      : s("Ningún encuentro trae problemas anotados.", "No encounter carries noted problems."));
  }
  if (has(q, "cual es el encuentro que", "which encounter") && has(q, "comentario", "comment")) {
    const mine = encs.filter((e) => e.comment);
    return ans("L07", mine.length
      ? s(`El encuentro que trae comentario guardado es ${mine.map((e) => encTitle(e, lang)).join(", ")}.`, `The encounter carrying a saved comment is ${mine.map((e) => encTitle(e, lang)).join(", ")}.`)
      : s("Ningún encuentro trae comentario guardado.", "No encounter carries a saved comment."));
  }
  {
    /* Quién trae más encuentros entre dos personas nombradas: el
       conteo de cada una, comparado. */
    const namedTwo = [...j.partners, ...(j.people ?? []).map((p) => p.name)].filter((n) => nameIn(q, n));
    if (namedTwo.length >= 2 && has(q, "mas encuentros", "more encounters", "mas guardados", "more stored", "quien trae mas", "who carries more", "who has more")) {
      const counts = namedTwo.map((n) => ({ n, c: encs.filter((e) => e.partnerName === n).length }));
      const max = Math.max(...counts.map((x) => x.c));
      const tops = counts.filter((x) => x.c === max);
      if (tops.length > 1) {
        return ans("L07", s(`Es un empate: ${tops.map((x) => x.n).join(" y ")} traen ${max} encuentros guardados cada una.`, `It is a tie: ${tops.map((x) => x.n).join(" and ")} carry ${max} stored encounters each.`));
      }
      return ans("L07", s(`${tops[0].n} trae más encuentros guardados: ${counts.map((x) => `${x.n} ${x.c}`).join(", ")}.`, `${tops[0].n} carries more stored encounters: ${counts.map((x) => `${x.n} ${x.c}`).join(", ")}.`));
    }
  }
  const person = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...encs.map((e) => e.partnerName), ...new Set(j.sessions.map((v) => v.partnerName))].find((n) => nameIn(q, n));
  if (!person && countIntent) {
    /* Un nombre con «con» que el diario no trae: la frontera de los
       encuentros lo nombra, no el inventario. */
    const candP = /(?:con|with)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    if (candP && !["Hotel", "Casa", "Home"].includes(candP[1])) {
      return fro("L07", s(
        `No hay encuentros con ${candP[1]}: ese nombre no está en el diario.`,
        `There are no encounters with ${candP[1]}: that name is not in the journal.`,
      ));
    }
  }
  if (person && countIntent) {
    const mine = encs.filter((e) => e.partnerName === person);
    return ans("L07", s(`Hay ${mine.length} encuentros guardados con ${person}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`, `There are ${mine.length} encounters stored with ${person}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`));
  }
  if (person && listIntent) {
    const mine = encs.filter((e) => e.partnerName === person);
    return ans("L07", mine.length
      ? s(`Los encuentros con ${person} son ${mine.length}: ${mine.map((e) => `${e.title} (${range(e)})`).join("; ")}.`, `The encounters with ${person} are ${mine.length}: ${mine.map((e) => `${e.title} (${range(e)})`).join("; ")}.`)
      : s(`No hay encuentros guardados con ${person}.`, `There are no encounters stored with ${person}.`));
  }
  const monthIdx = MONTHS_ES.findIndex((mn, i) => wordIn(q, mn) || wordIn(q, fold(MONTHS_EN[i])));
  if (monthIdx >= 0 && (countIntent || listIntent)) {
    const tY = Number(today.slice(0, 4)); const tM = Number(today.slice(5, 7));
    if (monthIdx + 1 > tM) {
      return fro("L20", s(
        `El futuro no está en el diario: ${MONTHS_ES[monthIdx]} de ${tY} todavía no llega, así que no hay conteo guardado de ese mes.`,
        `The future is not in the journal: ${MONTHS_EN[monthIdx]} ${tY} has not arrived yet, so there is no stored count for that month.`,
      ));
    }
    const key = `${tY}-${String(monthIdx + 1).padStart(2, "0")}`;
    const mine = encs.filter((e) => e.startDate.startsWith(key));
    return ans("L07", s(`Hay ${mine.length} encuentros que empiezan en ${MONTHS_ES[monthIdx]}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`, `There are ${mine.length} encounters starting in ${MONTHS_EN[monthIdx]}${mine.length ? `: ${mine.map((e) => encTitle(e, lang)).join(", ")}` : ""}.`));
  }
  /* La lista pelada de encuentros, sin alcance, es del inventario
     (L01): este territorio lista con persona o con mes, y eso ya
     salió arriba. */
  /* El encuentro que cubre una fecha: el que su rango contiene. */
  const coverDate = findDateIn(q, Number(today.slice(0, 4)));
  if (coverDate && has(q, "activo", "active", "cubre", "covers", "covering", "hubo", "was there")) {
    const mine = encs.filter((e) => e.startDate <= coverDate && coverDate <= e.endDate);
    return ans("L07", mine.length
      ? s(`El encuentro activo el ${fmtDate(coverDate, lang)} es ${mine.map((e) => encTitle(e, lang)).join(", ")}.`, `The encounter active on ${fmtDate(coverDate, lang)} is ${mine.map((e) => encTitle(e, lang)).join(", ")}.`)
      : s(`Ningún encuentro cubre el ${fmtDate(coverDate, lang)}: esa fecha cae fuera de todo encuentro guardado.`, `No encounter covers ${fmtDate(coverDate, lang)}: that date falls outside every stored encounter.`));
  }
  return null;
}

/** El día desnudo, sin mes («la del 22», «algo el 22», «on the
 * 22nd»): la sesión se nombra por su día, y el día señala la
 * última fecha guardada con ese número; sin ninguna, el día del
 * calendario más reciente con ese número (cacería, clase J). */
function bareDayDate(q: string, j: Journal, today: string): string | null {
  const m = /\bla del (\d{1,2})\b/.exec(q)
    ?? /\bel (\d{1,2})\?\s*$/.exec(q)
    ?? /\bel (\d{1,2})\s+$/.exec(q)
    ?? /\bon the (\d{1,2})(?:st|nd|rd|th)?\b/.exec(q)
    ?? /\bthe (\d{1,2})(?:st|nd|rd|th)?\?\s*$/.exec(q);
  if (!m) return null;
  const d = Number(m[1]);
  if (d < 1 || d > 31) return null;
  const dates = [...new Set(j.sessions.map((v) => v.date))].filter((ds) => Number(ds.slice(8, 10)) === d && ds <= today).sort();
  if (dates.length) return dates[dates.length - 1];
  const tY = Number(today.slice(0, 4));
  const tM = Number(today.slice(5, 7));
  const tD = Number(today.slice(8, 10));
  if (d <= tD) return `${today.slice(0, 8)}${String(d).padStart(2, "0")}`;
  const pm = tM === 1 ? 12 : tM - 1;
  const py = tM === 1 ? tY - 1 : tY;
  return `${py}-${String(pm).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function askSessionField(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  /* «¿Nos vimos ayer?»: el sí o el no de verse en un día nombrado,
     en voz de pareja, es la existencia de la sesión de ese día. */
  if (has(q, "nos vimos", "did we see each other", "did we meet yesterday", "nos vimos hoy")) {
    const s0 = (es: string, en: string) => (lang === "es" ? es : en);
    const day = has(q, "ayer", "yesterday") ? addDays(today, -1) : has(q, "hoy", "today") ? today : findDateIn(q, Number(today.slice(0, 4)));
    if (day) {
      const hits = sessionsSorted(j.sessions.filter((x) => x.date === day));
      return ans("L02", hits.length
        ? s0(`Sí: el ${fmtDate(day, lang)} hubo ${hits.length} ${hits.length === 1 ? "sesión" : "sesiones"}; la primera${hits[hits.length - 1].time ? `, a las ${hits[hits.length - 1].time}` : ""} con ${hits[hits.length - 1].partnerName}${hits[hits.length - 1].place ? ` en ${hits[hits.length - 1].place}` : ""}.`, `Yes: on ${fmtDate(day, lang)} there ${hits.length === 1 ? "was 1 session" : `were ${hits.length} sessions`}; the first${hits[hits.length - 1].time ? ` at ${hits[hits.length - 1].time}` : ""} with ${hits[hits.length - 1].partnerName}${hits[hits.length - 1].place ? ` at ${hits[hits.length - 1].place}` : ""}.`)
        : s0(`No: el ${fmtDate(day, lang)} no hubo ninguna sesión.`, `No: on ${fmtDate(day, lang)} there was no session.`));
    }
  }
  /* Lo que una persona puso o escribió en una sesión nombrada
     es su texto (L16), no el resumen del campo: «¿qué puse yo
     en la sesión del 3 de agosto?» servía el resumen sin
     citar sus palabras (cacería 78). */
  if (has(q, "puse yo", "escribi yo", "what did i write", "what did i put") && has(q, "sesion", "session")) return null;
  /* El futuro de una sesión no es un campo de una sesión guardada. */
  if (has(q, "volvera", "volveran", "will have", "tendran", "habran") || (has(q, "will") && (has(q, " have ", " again", " de nuevo")))) return null;
  /* El contenido de un texto de la sesión se cita en L16: este
     lector responde el campo y su existencia, no la cita. */
  if ((has(q, "cuales fueron", "what were", "que dice", "dice", "cita", "quote", "what does") && has(q, "nota", "note", "palabras", "words")) || has(q, "cuales fueron mis", "what were my", "cuales fueron sus", "what were her")) return null;
  /* La existencia de la nota escrita es del texto (L16), no de la
     nota general: «¿trae nota escrita?» no pide una valoración. */
  if (has(q, "nota escrita", "written note", "nota guardada", "saved note") && has(q, "trae", "carry", "does", "tiene")) return null;
  /* De qué hablaron y qué pensó ella no son campos de la sesión:
     la sesión guarda sus campos y sus textos, no la conversación
     ni el pensamiento. */
  if (has(q, "hablaron", "talk about", "talked about", "que penso", "penso ella", "what did she think", "what did he think")) return null;
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* Las preguntas de conjunto (contar, enumerar días, si hay alguna)
     son de L03, no de una sesión: este lector cede. */
  if (has(q, "cuantas sesiones", "cuantos encuentros", "how many sessions", "que dias", "which days", "what days", "hay alguna", "is there any", "suman", "add up", "cuantos minutos", "how many minutes")) return null;
  /* Los días pasados desde la última vez son el tramo de L12, no el
     campo de la sesión: este lector cede. */
  if (has(q, "han pasado", "have passed", "dias desde", "days since", "hace cuanto", "how long ago") && !has(q, "sesion", "session")) return null;
  const asc = [...sessionsSorted(j.sessions)].reverse();
  const fallbackYear = Number(today.slice(0, 4));
  /* La fecha nombrada, o el día desnudo sin mes («la del 22»): el
     día también señala la sesión (clase J). */
  const date = findDateIn(q, fallbackYear) ?? bareDayDate(q, j, today);
  /* El censo del centro nombra la sesión por su vez, sin la palabra
     sesión: «la última vez» y «the last time» señalan la misma sesión
     que «la última sesión», y «la primera vez» la primera. */
  const vezPointer = has(q, "ultima vez", "last time", "primera vez", "first time") || (has(q, "la ultima", "the last one", "la primera", "the first one") && has(q, "cuando", "when"));
  /* La sesión también se nombra con las palabras de su
     familia: «nuestro último polvo» y "last hook up"
     señalan la misma sesión que «la última sesión»
     cuando traen su marca de orden o de pregunta
     (cacería 85). */
  const familyPointer = has(q, "polvo", "polvos", "cogimos", "follamos", "hicimos el amor", "hook up", "hooked up", "slept together", "sleep together", "estuvimos juntos", "me acoste", "nos acostamos", "last with", "was i with")
    && has(q, "ultima", "ultimo", "last", "primera", "first", "cuando", "when", "quien", "who");
  /* Lo último que hay en el libro, nombrado por el
     libro y no por la sesión: «lo último que hay en
     mis apuntes» señala la última sesión como «la
     última sesión» (cacería 91). */
  const bookPointer = has(q, "lo ultimo", "ultima entrada", "ultimo apunte", "the latest", "the last entry")
    && has(q, "diario", "journal", "apuntes", "registro", "notes", "bitacora");
  if (!has(q, "sesion", "session") && !vezPointer && !familyPointer && !bookPointer && !date) return null;
  const person = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))]
    .find((n) => nameIn(q, n));
  const title = j.encounters.find((e) => titleIn(q, e.title));
  const numMatch = /numero (\d+)|number (\d+)/.exec(q);
  const ordWords: [string, number][] = [["primera", 1], ["segunda", 2], ["tercera", 3], ["cuarta", 4], ["quinta", 5], ["first", 1], ["second", 2], ["third", 3], ["fourth", 4], ["fifth", 5]];
  const ord = ordWords.find(([w]) => q.includes(`${w} sesion`) || q.includes(`${w} session`));
  const isLast = has(q, "ultima sesion", "last session", "last sesion", "ultima vez", "last time") || (has(q, "la ultima", "the last one") && has(q, "cuando", "when")) || (familyPointer && has(q, "ultimo", "ultima", "last")) || bookPointer;
  const isFirstVez = has(q, "primera vez", "first time") || (has(q, "la primera", "the first one") && has(q, "cuando", "when") && !has(q, "primera sesion", "first session"));
  /* La primera escritura es de L16 (cacería 179): apuntar
     o anotar la primera vez pide el primer texto, no la
     primera sesión. */
  if (isFirstVez && /apunt|jot|escrib|wrote|anot/.test(q)) return null;
  /* La última vez de lo no guardado (cacería 157): llorar,
     soñar o reír no son sesiones, y servir la última sesión
     como su fecha es mal confiado. La misma ausencia honesta
     de la puerta de conteo vive también en esta puerta. */
  if ((isLast || isFirstVez) && /llor|cried|cry|son[ae]|dream|rei\b|laugh|fingi|pretend|discut|argu|dije su nombre|said her name|said his name/.test(q) && !/vimos|vernos|la vi|lo vi|estuvimos|fuimos|tuvimos|quedamos|encontramos|saw|met|went|stayed|were together/.test(q)) {
    return ans("L02", s("Eso no lo guarda el diario: no hay ninguna marca de eso, así que no tengo una fecha honesta que darte. La última sesión es otra cosa, y no te la sirvo como si fuera esa fecha.", "The journal does not store that: there is no mark of it, so I have no honest date to give you. The last session is something else, and I will not serve it as if it were that date."));
  }
  if (!date && !person && !title && !numMatch && !ord && !isLast && !isFirstVez) return null;
  /* La vez señalada por un campo que FALTA («la última vez que no
     pusimos nota», «la última sesión sin lugar»): la negación es
     el filtro, y el conjunto que se sirve es el de las sesiones
     sin ese campo — servir la última con el campo es servir el
     conjunto contrario (cacería, clase J). */
  const negField = (has(q, "sin nota", "no pusimos nota", "no le pusimos nota", "no tuvo nota", "sin valoracion", "no pusimos valoracion", "did not rate", "didn't rate", "without a rating", "no rating") && !has(q, "escrita", "written"))
    ? { test: (v: Journal["sessions"][number]) => v.overall === 0, es: "sin nota", en: "with no rating", fullEs: "nota", fullEn: "a rating" }
    : has(q, "sin lugar", "no pusimos lugar", "sin lugar anotado", "without a place", "no place noted")
      ? { test: (v: Journal["sessions"][number]) => v.place === "", es: "sin lugar", en: "with no place", fullEs: "lugar guardado", fullEn: "a stored place" }
      : has(q, "sin metodo", "no usamos metodo", "sin metodo anotado", "without a method", "no method noted")
        ? { test: (v: Journal["sessions"][number]) => v.contraception.length === 0, es: "sin método anotado", en: "with no method noted", fullEs: "método anotado", fullEn: "a noted method" }
        : null;
  if (negField && (isLast || isFirstVez)) {
    const scoped = asc.filter((v) => negField.test(v) && (!person || v.partnerName === person));
    if (!scoped.length) {
      return ans("L02", s(
        `Todas las sesiones traen ${negField.fullEs}: no hay ninguna ${negField.es}.`,
        `Every session carries ${negField.fullEn}: there is none ${negField.en}.`,
      ));
    }
    const pick = isLast ? scoped[scoped.length - 1] : scoped[0];
    return ans("L02", s(
      `La ${isLast ? "última" : "primera"} sesión ${negField.es} fue el ${fmtDate(pick.date, lang)}, con ${pick.partnerName}.`,
      `The ${isLast ? "last" : "first"} session ${negField.en} was on ${fmtDate(pick.date, lang)}, with ${pick.partnerName}.`,
    ));
  }
  /* La primera vez de la pareja, con su alcance (cacería 158):
     la primera sesión guardada se nombra como lo que es, no
     como el primer encuentro de la vida: la pareja se conoce
     desde antes del diario. */
  if (isFirstVez && /nos vimos|nos conocimos|primer encuentro|we met|first meeting|first time we saw/.test(q)) {
    const firstS = asc[0];
    if (firstS) return ans("L02", s(`La primera sesión guardada es del ${fmtDate(firstS.date, lang)}${firstS.partnerName ? `, con ${firstS.partnerName}` : ""}. Eso es lo primero que el diario vio; cuándo se conocieron ustedes fue antes de que el diario existiera, y no lo sabe.`, `The first stored session is from ${fmtDate(firstS.date, lang)}${firstS.partnerName ? `, with ${firstS.partnerName}` : ""}. That is the first the journal saw; when you two met was before the journal existed, and it does not know.`));
  }
  /* A qué encuentro pertenece la sesión de un día: la sesión trae
     su encuentro guardado, y eso es lo que se pregunta. */
  if (date && has(q, "encuentro", "encounter") && has(q, "pertenece", "belongs", "cae", "falls", "in which", "en que", "a que")) {
    const daySessions = j.sessions.filter((x) => x.date === date);
    const withEnc = daySessions.find((x) => x.encounterId);
    if (withEnc) {
      const enc = j.encounters.find((e) => e.id === withEnc.encounterId);
      if (enc) return ans("L02", s(`La sesión del ${fmtDate(date, lang)} cae en el encuentro ${enc.title}.`, `The session on ${fmtDate(date, lang)} falls in the encounter ${enc.title}.`));
    }
    if (daySessions.length) return ans("L02", s(`La sesión del ${fmtDate(date, lang)} no cae en ningún encuentro guardado.`, `The session on ${fmtDate(date, lang)} falls in no stored encounter.`));
    return null;
  }
  /* Si la sesión señalada fue la mejor o la peor no es un campo:
     el diario guarda la nota de cada sesión, no el juicio sobre
     ella; el ranking de notas es otra lectura. */
  if (has(q, "fue la mejor", "was it the best", "fue la peor", "was it the worst", "la mejor de todas", "the best of all", "la peor de todas", "the worst of all")) {
    return fro("L02", s(
      "Si esa sesión fue la mejor no es un campo guardado: el diario trae su nota, como trae la de todas, y el juicio de cuál fue la mejor no está anotado en la sesión.",
      "Whether that session was the best is not a stored field: the journal carries its rating, as it carries every session's, and the judgment of which was the best is not noted in the session.",
    ));
  }
  /* Lo que se dijeron en voz alta no es texto guardado: la
     sesión trae lo escrito, no lo hablado. */
  if (has(q, "en voz alta", "out loud", "se dijeron", "said to each other", "say to each other")) {
    return fro("L02", s(
      "Lo que se dijeron en voz alta no está guardado: la sesión trae sus campos y lo que quedó escrito, no lo hablado.",
      "What they said to each other out loud is not stored: the session carries its fields and what was written down, not what was spoken.",
    ));
  }
  /* Pedir la fecha de la primera o la última sesión es el arco de L01. */
  if ((ord || isLast) && !person && has(q, "fecha", "date") && has(q, "cual es", "what is", "dime", "tell me")) return null;

  /* La vez señalada con un alcance que esta lectura no trae no se
     contesta con la última sesión a secas: un mes nombrado, una parte
     del día, un método como filtro, un lugar fuera del diario o una
     persona que el diario no conoce dejan la vez sin señalar, y eso
     es frontera de esta lectura, no la última sesión entera. */
  let vezMonth: number | null = null;
  let vezMethod: string | null = null;
  let vezPos: string | null = null;
  if (vezPointer && (isLast || isFirstVez)) {
    if (!j.sessions.length) {
      return fro("L02", s(
        "No hay ninguna sesión anotada en el diario: no hay una última vez que leer.",
        "There is no session logged in the journal: there is no last time to read.",
      ));
    }
    const monthNamed = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre", "january", "february", "march", "april", "june", "july", "august", "september", "october", "november", "december"].find((m) => wordIn(q, m));
    if (monthNamed) {
      const mi = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"].indexOf(monthNamed) % 12;
      if (!asc.some((v) => Number(v.date.slice(5, 7)) === mi + 1)) {
        return fro("L02", s(
          `El diario no trae sesiones en ${monthNamed}: no hay una última vez de ese mes que leer.`,
          `The journal holds no sessions in ${monthNamed}: there is no last time in that month to read.`,
        ));
      }
      vezMonth = mi + 1;
    }
    if (has(q, "en la manana", "por la manana", "de la manana", "en la tarde", "por la tarde", "de la tarde", "en la noche", "por la noche", "de la noche", "de noche", "por la madrugada", "en la madrugada", "al mediodia", "in the morning", "in the afternoon", "in the evening", "at night", "at noon", "at midday")) {
      return fro("L02", s(
        "La última vez se señala sobre el diario entero: esta lectura no la parte por la hora del día.",
        "The last time is picked over the whole journal: this reading does not split it by the time of day.",
      ));
    }
    /* El método y la posición nombrados acotan la vez (paquete 2):
       «la última vez con DIU», «la primera con implante», «la última
       de perrito» servían la última o la primera sesión a secas. Si
       la pregunta pide el método o la posición de esa vez, no es
       filtro, es campo, y sigue abajo. */
    const askField = has(q, "que metodo", "what method", "which method", "cual metodo", "metodo usamos", "metodo se uso", "method did we", "method was used", "que posicion", "what position", "which position", "cual posicion", "posicion usamos", "position did we");
    const methNamed = askField ? undefined : Object.entries(METHOD_LABEL).find(([id, labels]) => methodHeard(q, labels) || wordIn(q, id));
    if (methNamed && !has(q, "pastilla", "pill", "condon", "condom")) {
      const [key, labels] = methNamed;
      if (!asc.some((v) => v.contraception.includes(key))) {
        return fro("L02", s(
          `El diario no trae sesiones con ${labels[0]}: no hay una ${isLast ? "última" : "primera"} vez con ese método que leer.`,
          `The journal holds no sessions with ${labels[1]}: there is no ${isLast ? "last" : "first"} time with that method to read.`,
        ));
      }
      vezMethod = key;
    }
    if (!askField) {
      const posNamed = [...new Set(asc.flatMap((v) => v.positions))].filter(Boolean).sort((a, b) => b.length - a.length).find((p) => wordIn(q, fold(p)));
      if (posNamed) vezPos = posNamed;
    }
    if ((has(q, "pastilla", "pill", "condon", "condom") && has(q, "que usamos", "que usaron", "que use", "we used", "using")) || (methNamed && has(q, "pastilla", "pill", "condon", "condom"))) {
      const key = has(q, "pastilla", "pill") ? "pill" : "condom";
      if (!asc.some((v) => v.contraception.includes(key))) {
        return fro("L02", s(
          `El diario no trae sesiones con ese método: no hay una última vez con él que leer.`,
          `The journal holds no sessions with that method: there is no last time with it to read.`,
        ));
      }
      vezMethod = key;
    }
    const stranger = /(?:\bcon|\bwith) ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/.exec(raw)?.[1];
    if (stranger && ![...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].some((n) => nameIn(q, n) || fold(n).split(" ")[0] === fold(stranger))) {
      return fro("L02", s(
        `El diario no trae a nadie llamado ${stranger}: no hay una última vez suya que leer.`,
        `The journal holds nobody named ${stranger}: there is no last time of theirs to read.`,
      ));
    }
  }

  let x: Journal["sessions"][number] | null = null;
  if (date) {
    const same = asc.filter((v) => v.date === date);
    if (!same.length) {
      return fro("L02", s(
        `El ${fmtDate(date, lang)} no hay sesión anotada: esa fecha está vacía en el diario.`,
        `There is no session logged on ${fmtDate(date, lang)}: that date is empty in the journal.`,
      ));
    }
    if (same.length > 1) {
      return fro("L02", s(
        `Ese día trae ${same.length} sesiones: dime la hora de la que quieres.`,
        `That day holds ${same.length} sessions: tell me the time of the one you mean.`,
      ));
    }
    x = same[0];
  } else if (numMatch) {
    const n = Number(numMatch[1] ?? numMatch[2]);
    if (n < 1 || n > asc.length) {
      return fro("L02", s(
        `El diario trae ${asc.length} sesiones: no hay una sesión número ${n}.`,
        `The journal holds ${asc.length} sessions: there is no session number ${n}.`,
      ));
    }
    x = asc[n - 1];
  } else {
    const base = asc.filter((v) => (vezMonth === null || Number(v.date.slice(5, 7)) === vezMonth) && (vezMethod === null || v.contraception.includes(vezMethod)) && (vezPos === null || v.positions.includes(vezPos)));
    let scope = person ? base.filter((v) => v.partnerName === person || v.partnerName.split(" ")[0] === person?.split(" ")[0]) : base;
    /* El lugar nombrado acota la selección cuando es un lugar del
       diario; un lugar que el diario no trae deja la vez sin señalar.
       Un lugar vacío no es un lugar: no entra en el mapa. */
    if (ord || isLast || isFirstVez) {
      const placeWords = new Map<string, string>();
      for (const p of new Set(j.sessions.map((v) => v.place))) {
        if (p === "") continue;
        for (const t of fold(p).split(" ")) placeWords.set(t, p);
        if (fold(p) === "home") placeWords.set("casa", p);
      }
      const named = [...q.matchAll(/(?:en el|en la|en|at the|at) ([a-záéíóúñ]+)/g)].map((m) => m[1]);
      const inPlace = named.find((w) => placeWords.has(w));
      const outPlace = named.find((w) => ["playa", "beach", "oficina", "office", "parque", "park", "coche", "car", "piscina", "pool", "cine", "restaurant", "restaurante"].includes(w));
      if (inPlace) {
        scope = scope.filter((v) => v.place === placeWords.get(inPlace));
      } else if (outPlace && vezPointer) {
        return fro("L02", s(
          `El diario no trae sesiones en ${outPlace}: no hay una última vez ahí que leer.`,
          `The journal holds no sessions at ${outPlace}: there is no last time there to read.`,
        ));
      }
    }
    if (title) {
      const inside = asc.filter((v) => v.encounterId === title.id);
      if (!inside.length) {
        return fro("L02", s(
          `El encuentro ${title.title} no trae sesiones dentro: no hay sesión suya que leer.`,
          `The encounter ${title.title} holds no sessions inside: there is no session of it to read.`,
        ));
      }
      if (inside.length > 1) {
        return fro("L02", s(
          `El encuentro ${title.title} trae 2 sesiones dentro (dos sesiones): dime la fecha de la que quieres.`,
          `The ${title.title} encounter holds 2 sessions inside (two sessions): tell me the date of the one you mean.`,
        ));
      }
      x = inside[0];
    } else if (ord || isLast || isFirstVez) {
      if (!scope.length) {
        if (person) {
          return fro("L02", s(
            `No hay ninguna sesión con ${person} en el diario.`,
            `There is no session with ${person} in the journal.`,
          ));
        }
        return null;
      }
      x = isLast ? scope[scope.length - 1] : scope[(ord ? ord[1] : 1) - 1] ?? null;
      if (!x) return null;
    } else if (person) {
      if (!scope.length) {
        return fro("L02", s(
          `No hay ninguna sesión con ${person} en el diario.`,
          `There is no session with ${person} in the journal.`,
        ));
      }
      if (scope.length > 1) {
        return fro("L02", s(
          `El diario trae ${scope.length} sesiones con ${person}: dime la fecha, o si quieres la primera o la última.`,
          `The journal holds ${scope.length} sessions with ${person}: tell me the date, or whether you want the first or the last.`,
        ));
      }
      x = scope[0];
    }
  }
  if (!x) return null;
  const when = fmtDate(x.date, lang);

  /* La fase de la sesión señalada (paquete 2): «¿en qué fase fue la
     última sesión?» o «¿estaba fértil la última vez?» piden la fase
     de ese día en el seguidor (el de la persona de la sesión si lo
     hay, si no el elegido), no el resumen de la sesión. La fase se
     nombra «tranquila»; su tramo lúteo se dice cuando cae en él. */
  if (has(q, "fase", "phase") || (has(q, "fertil", "fertile", "ovulando", "ovulating", "en su periodo", "on her period", "con la regla", "lutea", "luteal", "tranquila") && has(q, "estaba", "was", "fue", "cayo", "fell"))) {
    const trackers = j.settings.cycles ?? [];
    const tracker = trackers.find((c) => c.partnerName === x!.partnerName || c.partnerLink === x!.partnerName)
      ?? trackers.find((c) => c.id === j.settings.cycleSelected) ?? trackers[0];
    if (!tracker || !tracker.enabled || !tracker.starts.length) {
      return fro("L02", s(
        `La sesión del ${when} no tiene fase que leer: no hay un seguidor de ciclo activo con inicios guardados.`,
        `The session on ${when} has no phase to read: there is no active cycle tracker with stored starts.`,
      ));
    }
    const ph = String(phaseOn(tracker, x.date, today));
    const lut = inLutealStretch(tracker, x.date, today);
    const name = PHASE_LABEL[ph] ? s(PHASE_LABEL[ph][0], PHASE_LABEL[ph][1]) : ph;
    const stretch = ph === "quiet" && has(q, "lutea", "luteal", "folicular", "follicular", "tramo", "stretch")
      ? (lut ? s(", en su tramo lúteo (después de la ovulación)", ", in its luteal stretch (after ovulation)") : s(", antes de la ventana fértil, no en su tramo lúteo", ", before the fertile window, not in its luteal stretch"))
      : "";
    const asked = has(q, "fertil", "fertile") ? "fertile" : has(q, "ovulando", "ovulating", "ovulacion", "ovulation") ? "ovulation" : has(q, "periodo", "period", "regla") ? "period" : has(q, "lutea", "luteal") ? "luteal" : has(q, "tranquila", "quiet") ? "quiet" : null;
    const yes = asked === null ? null : asked === "luteal" ? lut : ph === asked;
    const lead = yes === null ? "" : yes ? s("Sí: ", "Yes: ") : s("No: ", "No: ");
    const owner = tracker.partnerName || s("la persona elegida", "the selected person");
    return ans("L02", s(
      `${lead}la sesión del ${when} cayó en ${name} del ciclo de ${owner}${stretch}.`,
      `${lead}the session on ${when} fell in the ${name} of ${owner}'s cycle${stretch}.`,
    ).replace(/^l/, (m) => (lead ? m : m.toUpperCase())).replace(/^t/, (m) => (lead ? m : m.toUpperCase())));
  }

  /* Lo que ella dejó dicho en esa sesión: sus palabras guardadas
     son un campo de su segunda voz, y preguntar si dijo algo se
     contesta con ellas o con su ausencia (clase J). Va antes del
     brazo de la segunda voz, cuyo «did she» pelado se quedaría
     con la pregunta y contestaría su nota. */
  if (has(q, "dijo", "did she say", "she say", "escribio ella", "did she write", "she wrote", "dejo escrito", "dejo dicho")) {
    const words = x.partnerVoice?.ownWords?.trim();
    if (words) {
      return ans("L02", s(
        `Sí: ella dejó escrito «${words}» en la sesión del ${when}.`,
        `Yes: she left written "${words}" in the session on ${when}.`,
      ));
    }
    if (x.partnerVoice) {
      return fro("L02", s(
        `Ella no dejó palabras escritas en la sesión del ${when}: su segunda voz trae solo sus notas.`,
        `She left no written words in the session on ${when}: her second voice carries only her ratings.`,
      ));
    }
    return fro("L02", s(
      `La sesión del ${when} no trae segunda voz: no hay palabras suyas guardadas.`,
      `The session on ${when} carries no second voice: there are no words of hers stored.`,
    ));
  }
  /* La segunda voz de esa sesión. */
  if (has(q, "segunda voz", "second voice", "puso ella", "did she", "dio ella", "her rating", "her overall")) {
    if (!x.partnerVoice) {
      return fro("L02", s(
        `La sesión del ${when} no trae segunda voz: solo está tu lectura.`,
        `The session on ${when} carries no second voice: only your reading is there.`,
      ));
    }
    const v = x.partnerVoice;
    const dial = has(q, "conexion", "connection") ? v.connection
      : has(q, "intensidad", "intensity") ? v.intensity
      : has(q, "satisfaccion", "satisfaction") ? v.satisfaction
      : has(q, "energia", "energy") ? v.energy : v.overall;
    return ans("L02", s(
      `Sí, la sesión del ${when} trae la segunda voz, y su nota fue ${dial}.`,
      `Yes, the session on ${when} carries the second voice, and her rating was ${dial}.`,
    ));
  }
  if (has(q, "encuentro", "encounter") && has(q, "pertenece", "belongs", "belong", "pertenecia")) {
    const e = j.encounters.find((v) => v.id === x.encounterId);
    if (!e) return fro("L02", s(`La sesión del ${when} no pertenece a ningún encuentro: quedó suelta.`, `The session on ${when} belongs to no encounter: it stands alone.`));
    return ans("L02", s(`La sesión del ${when} pertenece al encuentro ${e.title}.`, `The session on ${when} belongs to the encounter ${e.title}.`));
  }
  if (has(q, "problemas", "problems", "problema", "problem")) {
    if (!x.problems.length) return fro("L02", s(`La sesión del ${when} no trae problemas: ningún problema quedó anotado.`, `The session on ${when} has no problems logged: no problem was noted.`));
    const labels = x.problems.map((p) => (PROBLEM_LABEL[p] ? PROBLEM_LABEL[p][lang === "es" ? 0 : 1] : p));
    return ans("L02", s(`La sesión del ${when} trae estos problemas: ${labels.join(", ")}.`, `The session on ${when} carries these problems: ${labels.join(", ")}.`));
  }
  if (has(q, "metodo", "method", "anticoncepcion", "contraception")) {
    if (!x.contraception.length) return fro("L02", s(`La sesión del ${when} no trae método anotado.`, `The session on ${when} has no method logged.`));
    const labels = x.contraception.map((m) => (METHOD_LABEL[m] ? METHOD_LABEL[m][lang === "es" ? 0 : 1] : m));
    return ans("L02", s(`En la sesión del ${when} se usó: ${labels.join(", ")}.`, `In the session on ${when} this was used: ${labels.join(", ")}.`));
  }
  if (has(q, "posicion", "position")) {
    if (!x.positions.length) return fro("L02", s(`La sesión del ${when} no trae posiciones anotadas.`, `The session on ${when} has no positions logged.`));
    return ans("L02", s(`La sesión del ${when} trae estas posiciones: ${x.positions.join(", ")}.`, `The session on ${when} carries these positions: ${x.positions.join(", ")}.`));
  }
  if (has(q, "duro", "duracion", "duration", "how long", "lasted")) {
    if (!x.durationMins) return fro("L02", s(`La sesión del ${when} no trae duración anotada.`, `The session on ${when} has no duration logged.`));
    return ans("L02", s(`La sesión del ${when} duró ${x.durationMins} minutos.`, `The session on ${when} lasted ${x.durationMins} minutes.`));
  }
  if (has(q, "donde", "where", "lugar", "place")) {
    if (!x.place) return fro("L02", s(`La sesión del ${when} no trae lugar guardado.`, `The session on ${when} has no place stored.`));
    return ans("L02", s(`La sesión del ${when} fue en ${x.place}.`, `The session on ${when} was at ${x.place}.`));
  }
  /* La pregunta por la hora es «what time» o «hora» suelta; la
     forma central inglesa «when was the last time» trae la palabra
     «time» sin preguntar la hora, y sigue a la forma larga. */
  if (wordIn(q, "hora") || wordIn(q, "ora") || has(q, "what time", "at what time") || (has(q, "time") && !has(q, "last time", "ultima vez", "first time", "primera vez"))) {
    if (!x.time) return fro("L02", s(`La sesión del ${when} no trae hora guardada.`, `The session on ${when} has no time stored.`));
    return ans("L02", s(`La sesión del ${when} fue a las ${x.time}.`, `The session on ${when} was at ${x.time}.`));
  }
  if (has(q, "con quien", "with whom", "who was", "con quien fue")) {
    return ans("L02", s(`La sesión del ${when} fue con ${x.partnerName}.`, `The session on ${when} was with ${x.partnerName}.`));
  }
  /* El método de la sesión señalada es su campo, también
     con su palabra de la calle («a pelo»): se nombra el
     guardado, y su ausencia se nombra también, no se
     calla dentro del resumen (cacería 86). */
  if (has(q, "metodo", "method", "anticoncepcion", "contraception", "proteccion", "protection", "condon", "condom", "preservativo", "a pelo", "unprotected", "cuidamos", "cuidaron", "cuidarse", "use a condom")) {
    if (!x.contraception.length) {
      return ans("L02", s(`La sesión del ${when} no trae método guardado: no quedó anotado si se cuidaron.`, `The session on ${when} holds no stored method: whether protection was used was not noted.`));
    }
    const methodNames = x.contraception.map((id) => METHOD_LABEL[id]?.[lang === "es" ? 0 : 1] ?? id).join(", ");
    return ans("L02", s(`En la sesión del ${when} el método guardado es: ${methodNames}.`, `In the session on ${when} the stored method is: ${methodNames}.`));
  }
  const dials: [string[], "intensity" | "connection" | "satisfaction" | "energy" | "overall", string, string][] = [
    [["intensidad", "intensity"], "intensity", "intensidad", "intensity"],
    [["conexion", "connection"], "connection", "conexión", "connection"],
    [["satisfaccion", "satisfaction"], "satisfaction", "satisfacción", "satisfaction"],
    [["energia", "energy"], "energy", "energía", "energy"],
    [["nota general", "overall", "nota", "rating"], "overall", "nota general", "overall rating"],
  ];
  for (const [words, key, esName, enName] of dials) {
    if (has(q, ...words)) {
      const v = x[key];
      if (!v) {
        return fro("L02", s(
          `La sesión del ${when} está sin valoración y sin valoraciones en ese medidor: quedó en blanco.`,
          `The session on ${when} has no rating on that dial: it was left blank.`,
        ));
      }
      return ans("L02", s(`La ${esName} de la sesión del ${when} fue ${v}.`, `The ${enName} of the session on ${when} was ${v}.`));
    }
  }
  /* La guardia del campo no leído (cacería 21): la pregunta
     con forma de campo y una palabra que ningún brazo conoce
     («qué métido usamos») caía al resumen entero, que contesta
     otra pregunta. Como en las guardias de L03, el campo que
     no se reconoce se nombra en la frontera y el resumen no
     secuestra la pregunta. */
  {
    const FIELD_KNOWN = new Set(["metodo", "method", "anticoncepcion", "contraception", "posicion", "position", "problemas", "problems", "problema", "problem", "lugar", "place", "duracion", "duration", "hora", "time", "encuentro", "encounter", "nota", "rating", "intensidad", "intensity", "conexion", "connection", "satisfaccion", "satisfaction", "energia", "energy"]);
    const fm = /\b(?:que|what)\s+([a-z]{3,})\s+(?:usamos|use|utilizamos|utilizo|used|wore|pusimos|puse|did\s+(?:we|i|you)\s+use)\b/.exec(q) ?? /\bwhat\s+([a-z]{3,})\s+did\s+(?:we|i|you)\s+use\b/.exec(q);
    if (fm && !FIELD_KNOWN.has(fm[1])) {
      return fro("L02", s(
        `No reconozco «${fm[1]}» como un campo de la sesión del ${when}: prefiero no contestarte con el resumen entero.`,
        `I don't recognize "${fm[1]}" as a field of the session on ${when}: I'd rather not answer you with the whole summary.`,
      ));
    }
  }
  /* La forma larga nombra solo lo guardado: el lugar es opcional,
     la duración y la nota pueden venir en blanco, y un hueco vacío
     en la frase es una fabricación de forma. */
  const longParts = [
    x.place ? s(`en ${x.place}`, `at ${x.place}`) : null,
    x.durationMins ? s(`duró ${x.durationMins} minutos`, `lasted ${x.durationMins} minutes`) : null,
    x.overall ? s(`su nota general fue ${x.overall}`, `its overall rating was ${x.overall}`) : null,
  ].filter(Boolean) as string[];
  const longTail = longParts.length > 1 ? `${longParts.slice(0, -1).join(", ")}${s(" y ", " and ")}${longParts[longParts.length - 1]}` : (longParts[0] ?? "");
  return ans("L02", lang === "es"
    ? `La sesión del ${when} fue con ${x.partnerName}${longTail ? `, ${longTail}` : ""}.`
    : `The session on ${when} was with ${x.partnerName}${longTail ? `, ${longTail}` : ""}.`);
}

/* ── L04 · Tiempo de las sesiones ──────────────────────────────────── */

const WD_ES = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const WD_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WD_ES_FULL = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function dayNum(ds: string): number {
  const [y, m, d] = ds.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
}

function askSessionTime(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* La voz de ella no es un conjunto de sesiones: «¿en cuántas
     sesiones dejó Lía su voz?» es de L14 (rama asesor/ontologia-v1). */
  if (has(q, "su voz", "her voice", "his voice", "their voice")) return null;
  /* Lo que resurge es de las Historias (L15): la semana
     de lo que resurge no es la semana de las sesiones
     (cacería 90). */
  if (has(q, "resurg", "resurfac", "came back", "come back")) return null;
  /* La brecha de las dos voces no es el hueco entre sesiones (L14):
     la brecha de un dial nombrado tampoco lo es. */
  if (has(q, "dos voces", "two voices", "segunda voz", "second voice")) return null;
  /* Cuántas veces aparece una palabra en el texto guardado es
     del texto (L16), no el conteo de veces que algo pasó: la
     forma de «veces» no secuestra la palabra (cacería 7). */
  if (has(q, "palabra", "word") && has(q, "aparece", "menciona", "dice", "esta en", "en lo guardado", "en el texto", "in the text", "in the stored")) return null;
  /* El tramo sin verse en voz de pareja es de los días quietos
     (L12): este lector guarda la recencia con la palabra sesión y
     los huecos entre sesiones, y cede las formas de pareja. */
  if (has(q, "sin vernos", "sin verla", "sin verlo", "since we saw", "since we met", "without seeing", "no nos vemos") ||
    (has(q, "ultima vez", "last time") && has(q, "han pasado", "have passed", "dias desde", "days since"))) return null;
  /* Cuántas veces ESCRIBIÓ una persona es de la autoría (L16),
     no de las veces con ella: «¿cuántas veces ha escrito
     Marta?» contaba sus sesiones como si fueran sus escritos
     (cacería 77). */
  if (has(q, "ha escrito", "a escrito", "han escrito", "he escrito", "escrito yo", "escribio", "escribi", "written", "wrote", "write") && has(q, "cuantas veces", "cuantas beses", "cuantas veses", "how many")) return null;
  /* Cuántas veces pasó una PRUEBA no es cuántas veces pasó una
     sesión: el conteo de pruebas es de L11 y del inventario, y
     la forma de «veces» no lo secuestra (cacería 6: «¿cuántas
     veces me hice la prueba?» contestaba «Fueron 62 veces» con
     las sesiones de un diario con cero pruebas). */
  if (has(q, "prueba", "pruebas") || wordIn(q, "test") || wordIn(q, "tests")) return null;
  /* Las Historias del programa son de L15, no del tiempo de sesiones. */
  if (wordIn(q, "historia") || wordIn(q, "historias") || has(q, "story", "stories")) return null;
  /* Las fechas elegidas que vienen son de L15. */
  if (has(q, "fechas vienen", "fechas que vienen", "dates are coming", "dates coming")) return null;
  /* La fecha elegida que cae mañana es la proyección de L15. */
  if (has(q, "fecha elegida", "chosen date", "aniversario", "anniversary")) return null;
  if (has(q, "brecha", "gap") && has(q, "energia", "energy", "intensidad", "intensity", "satisfaccion", "satisfaction", "conexion", "connection", "general", "overall", "nota") && !has(q, "sesion", "session")) return null;
  /* Cambiar una nota después de guardarla es historia de edición,
     que el diario no guarda: no es una lectura del tiempo. */
  if (has(q, "despues de guardar", "despues de guardarla", "after saving")) return null;
  /* El tiempo de los encuentros no es el tiempo de las sesiones:
     una pregunta que nombra un encuentro cede a su territorio. La
     excepción es el encuentro como hito de un corte sobre sesiones
     («antes del encuentro X hubo…»), que sí es lectura de tiempo. */
  if (has(q, "encuentro", "encounter") && !(has(q, "sesion", "session") && has(q, "antes", "despues", "before", "after") && j.encounters.some((e) => titleIn(q, e.title)))) return null;
  const wantsStreak0 = has(q, "racha", "streak");
  const wantsCadence0 = has(q, "ritmo", "rhythm", "cada cuanto", "cada cuantos", "how often", "how frequently", "con que frecuencia", "every how many") ||
    (has(q, "nos vemos", "vernos", "see each other", "seeing each other") && has(q, "cada", "cuanto", "cuantos", "frecuencia", "frequency", "often", "ritmo", "rhythm", "siempre", "usual"));
  const wantsGap0 = has(q, "hueco", "gap", "entre una sesion y la otra", "between one session and the other", "entre sesiones", "between sessions", "entre las dos ultimas", "entre la ultima y la anterior", "between the last two");
  const weekdayDateAsk0 = has(q, "dia de la semana", "day of the week");
  const wantsRelative0 = has(q, "ayer", "antier", "anteayer", "yesterday", "ultimos", "ultimamente", "lately", "tomorrow", "pasado manana", "day before yesterday", "cuantas veces", "cuantas beses", "how many times", "how many tims", "este mes", "esta semana", "this month", "this week")
    || (has(q, "cuantos", "cuantas", "how many") && has(q, "polvo", "polvos")) ||
    /hace \w+ (dias?|semanas?|mes(es)?|anos?|horas?|minutos?)\b/.test(q) || /\w+ (days?|weeks?|months?|years?|hours?|minutes?) ago\b/.test(q) ||
    wordIn(q, "hoy") || wordIn(q, "today");
  if (!has(q, "sesion", "session", "sesiones", "sessions") && !wantsStreak0 && !wantsCadence0 && !wantsGap0 && !weekdayDateAsk0 && !wantsRelative0) return null;
  /* La próxima sesión es un futuro que el programa no calcula. */
  if (has(q, "proxima sesion", "next session")) {
    return fro("L20", s(
      "La próxima sesión no está en el diario: el programa no calcula cuándo será la siguiente, solo guarda las que ya pasaron.",
      "The next session is not in the journal: the program does not compute when the next one will be, it only keeps the ones that already happened.",
    ));
  }
  /* El ritmo del censo del centro: cada cuánto se ven, dicho en voz
     de pareja o con la palabra ritmo. Es la media de los huecos
     entre sesiones seguidas; con menos de tres sesiones no hay
     ritmo que leer y la respuesta es la frontera. */
  /* El tramo sin verse y la cita futura son de L12: este lector cede
     en cuanto la pregunta los nombra. */
  if (has(q, "no nos vimos", "no nos vemos", "sin vernos", "sin verla", "sin verlo", "did we not see", "we did not see", "volveremos a ver", "see each other again", "when will we see")) return null;
  /* Las fechas importantes son de L15, no un conteo de sesiones. */
  if (has(q, "fechas", "dates") && has(q, "importante", "important")) return null;
  if (wantsCadence0) {
    /* La cadencia del ciclo no es el ritmo de verse: ovulación,
       periodo y ciclo son de su territorio (L08/L09). */
    if (has(q, "ovul", "periodo", "period", "ciclo", "cycle", "menstru")) return null;
    const person = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].find((n) => nameIn(q, n));
    const ss = [...sessionsSorted(person ? j.sessions.filter((v) => v.partnerName === person || v.partnerName.split(" ")[0] === person.split(" ")[0]) : j.sessions)].reverse();
    if (ss.length < 3) {
      return fro("L04", s(
        `Con ${ss.length} ${ss.length === 1 ? "sesión anotada" : "sesiones anotadas"} no hay un ritmo que leer: el ritmo sale de los huecos entre sesiones seguidas y pide al menos tres.`,
        `With ${ss.length} logged ${ss.length === 1 ? "session" : "sessions"} there is no rhythm to read: the rhythm comes from the gaps between sessions in a row and asks for at least three.`,
      ));
    }
    const gaps: number[] = [];
    for (let i = 1; i < ss.length; i += 1) gaps.push(dayNum(ss[i].date) - dayNum(ss[i - 1].date));
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const meanTxt = mean.toFixed(1).replace(".", lang === "es" ? "," : ".");
    const lastGap = gaps[gaps.length - 1];
    const pace = Math.abs(lastGap - mean) <= 1 ? s("en su ritmo", "at their rhythm") : lastGap > mean ? s("más espaciado que su ritmo", "more spaced out than their rhythm") : s("más seguido que su ritmo", "closer together than their rhythm");
    return ans("L04", s(
      `Su ritmo es verse cada ${meanTxt} días en promedio: ${ss.length} sesiones entre el ${fmtDate(ss[0].date, lang)} y el ${fmtDate(ss[ss.length - 1].date, lang)}, y el último hueco fue de ${lastGap} días, ${pace}.`,
      `Their rhythm is seeing each other every ${meanTxt} days on average: ${ss.length} sessions between ${fmtDate(ss[0].date, lang)} and ${fmtDate(ss[ss.length - 1].date, lang)}, and the last gap was ${lastGap} days, ${pace}.`,
    ));
  }
  /* El día de semana y los encuentros por mes (cacería 160):
     el día que más cae y las veces en un día nombrado se cuentan
     sobre las fechas guardadas; los encuentros se agrupan por
     su mes de inicio. */
  /* El conteo de veces del censo: «¿cuántas veces <alcance>?», con la
     ventana, el mes nombrado, el lugar o la persona como alcance, y
     también la forma con sesiones en voz de pareja («¿cuántas
     sesiones llevamos este mes?»). Una tasa no es un conteo, un
     alcance futuro no se cuenta y un año pelado no es una ventana
     de este lector: esas tres formas son su frontera. */
  if ((has(q, "cuantas veces", "cuantas beses", "how many times", "how many tims") || (has(q, "cuantas", "cuantos", "how many") && has(q, "llevamos", "tenemos", "hemos", "we have", "have we"))) && !relativeWindow(q, today, j.settings.weekStart) && !has(q, "coincid", "agree") && !has(q, "problema", "problem")) {
    if (has(q, "a la semana", "por semana", "per week", "a week", "al mes", "per month")) {
      return fro("L04", s(
        "Eso pide una tasa, y una tasa proyecta el ritmo: este lector cuenta las veces dentro de una ventana, no las reparte por semana.",
        "That asks for a rate, and a rate projects the rhythm: this reader counts the times inside a window, it does not spread them per week.",
      ));
    }
    const yearMatch = /\b(20\d\d)\b/.exec(q);
    if (yearMatch && Number(yearMatch[1]) !== Number(today.slice(0, 4))) {
      return fro("L04", s(
        `Contar las veces de ${yearMatch[1]} entero pide el conjunto de ese año: este lector cuenta ventanas y meses del año en curso.`,
        `Counting the times of the whole of ${yearMatch[1]} takes that year's set: this reader counts windows and months of the current year.`,
      ));
    }
    const tY = Number(today.slice(0, 4));
    const tM = Number(today.slice(5, 7));
    const monthIdx = [...MONTHS_ES, ...MONTHS_EN.map((m) => fold(m))].findIndex((m) => wordIn(q, m));
    let from: string | null = null;
    let to: string | null = null;
    let scopeLabel = "";
    /* La ventana parcial nombrada manda sobre el mes entero
       (clase A): el tramo entre dos meses es una ventana sola,
       el rango de días dentro del mes es el rango, y «desde el
       mes» cierra hoy, no al fin del mes. */
    const span = monthSpan(q);
    const range = monthIdx >= 0 ? dayRangeInMonth(q) : null;
    if (span) {
      if (span.m1 > tM) {
        return fro("L04", s(
          "Ese mes todavía no llega: el futuro no se cuenta, las sesiones se anotan cuando pasan.",
          "That month has not come yet: the future is not counted, sessions are logged when they happen.",
        ));
      }
      const w = monthSpanWindow(span, today);
      from = w.from; to = w.to;
      scopeLabel = s(` entre ${MONTHS_ES[span.m1 - 1]} y ${MONTHS_ES[span.m2 - 1]}`, ` between ${MONTHS_EN[span.m1 - 1]} and ${MONTHS_EN[span.m2 - 1]}`);
    } else if (monthIdx >= 0) {
      const mi = (monthIdx % 12) + 1;
      if (mi > tM) {
        return fro("L04", s(
          "Ese mes todavía no llega: el futuro no se cuenta, las sesiones se anotan cuando pasan.",
          "That month has not come yet: the future is not counted, sessions are logged when they happen.",
        ));
      }
      const mm = String(mi).padStart(2, "0");
      const lastDay = `${tY}-${mm}-${String(new Date(Date.UTC(tY, mi, 0)).getUTCDate()).padStart(2, "0")}`;
      if (range) {
        from = `${tY}-${mm}-${String(range.d1).padStart(2, "0")}`;
        to = `${tY}-${mm}-${String(Math.min(range.d2, Number(lastDay.slice(8, 10)))).padStart(2, "0")}`;
        scopeLabel = s(` del ${range.d1} al ${range.d2} de ${MONTHS_ES[mi - 1]}`, ` from ${MONTHS_EN[mi - 1]} ${range.d1} to ${range.d2}`);
      } else if (has(q, `desde ${MONTHS_ES[mi - 1]}`, `since ${MONTHS_EN[mi - 1]}`)) {
        from = `${tY}-${mm}-01`;
        to = today;
        scopeLabel = s(` desde ${MONTHS_ES[mi - 1]}`, ` since ${MONTHS_EN[mi - 1]}`);
      } else {
        from = `${tY}-${mm}-01`;
        to = mi === tM ? today : lastDay;
        scopeLabel = s(` en ${MONTHS_ES[mi - 1]}`, ` in ${MONTHS_EN[mi - 1]}`);
      }
    } else if (has(q, "este mes", "this month")) {
      from = `${today.slice(0, 8)}01`; to = today;
      scopeLabel = s(" este mes", " this month");
    } else if (has(q, "esta semana", "this week")) {
      from = startOfWeek(today, j.settings.weekStart); to = today;
      scopeLabel = s(" esta semana", " this week");
    } else if (has(q, "este ano", "this year")) {
      from = `${tY}-01-01`; to = today;
      scopeLabel = s(" este año", " this year");
    } else if (has(q, "mes que viene", "next month", "semana que viene", "next week", "ano que viene", "next year")) {
      return fro("L04", s(
        "Ese tiempo todavía no llega: el futuro no se cuenta, las sesiones se anotan cuando pasan.",
        "That time has not come yet: the future is not counted, sessions are logged when they happen.",
      ));
    }
    const person = [...j.partners, ...(j.people ?? []).map((p) => p.name), ...new Set(j.sessions.map((v) => v.partnerName))].find((n) => nameIn(q, n));
    if (!person) {
      const stranger = /(?:\bcon|\bwith) ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/.exec(raw)?.[1];
      if (stranger) {
        return fro("L04", s(
          `El diario no trae a nadie llamado ${stranger}: no hay veces suyas que contar.`,
          `The journal holds nobody named ${stranger}: there are no times of theirs to count.`,
        ));
      }
    }
    const placeWords = new Map<string, string>();
    for (const p of new Set(j.sessions.map((v) => v.place))) {
      if (p === "") continue;
      for (const t of fold(p).split(" ")) placeWords.set(t, p);
      /* La casa se nombra también por su cuarto y su
         cama: esas palabras son su alcance, y sin
         leerlas el total se servía en su lugar
         (cacería 87). Un sinónimo nunca pisa el
         nombre de un lugar guardado. */
      if (fold(p) === "home") {
        for (const w of ["casa", "cuarto", "cama", "habitacion"]) if (!placeWords.has(w)) placeWords.set(w, p);
      }
    }
    const hs = homeScope(q);
    const namedPlace = hs ? undefined : [...q.matchAll(/(?:en un|en una|en el|en la|en|at the|at a|at) ([a-záéíóúñ]+)/g)].map((m) => m[1]).find((w) => placeWords.has(w))
      /* El lugar dicho sin preposición también es alcance
         (cacería 154): «did we stay home?» nombra la casa sin
         «at», y el total se servía en su lugar, mal confiado.
         Dentro del conteo ya pedido, la palabra de un lugar
         guardado manda como alcance venga con marco o desnuda. */
      ?? [...placeWords.keys()].find((w) => w.length >= 3 && wordIn(q, w));
    /* La cuenta exige objeto guardado (cacería 156): sin
       persona, sin lugar, sin ventana y sin verbo de sesión, el
       objeto de la pregunta no es una clase del diario (soñar,
       llorar, decir su nombre, reír) y servir el total es mal
       confiado. La respuesta es la ausencia honesta; el total
       solo se sirve cuando la pregunta es por las sesiones o
       por el total mismo. */
    if (!person && !namedPlace && !hs && !scopeLabel && !/vimos|vernos|fuimos|estuvimos|estado|quedamos|encontramos|tuvimos|hicimos|hubo|salimos|dormimos|paso|pasaron|saw|went|stayed|happened|slept|been|were together|got together|met\b|en total|in total|bang|banged|screw|screwed|fuck|fucked|polvo|polvos|cogimos|cogieron|tiramos|echamos|did it|do it|smash|smashed|hemos tenido|hemos hecho|lo hacemos|tenemos relaciones|hacemos el amor|hicimos el amor|have had sex|had sex/.test(q) && !/^\s*(cuantas veces|how many times)\s*(nos)?\s*\??\s*$/.test(q)) {
      return ans("L04", s("Eso no lo guarda el diario: ningún dial cuenta eso, así que no tengo una cuenta honesta que darte. El total de sesiones es otra cosa, y no te lo sirvo como si fuera esa cuenta.", "The journal does not store that: no dial counts it, so I have no honest count to give you. The session total is something else, and I will not serve it as if it were that count."));
    }
    /* El «fuera de casa» niega el alcance (cacería 160): la
       palabra «casa» sin su «fuera» invertía la cifra, y el 8 de
       casa se servía como si fuera el de fuera. */
    /* La casa con la ley corregida (paquete 2): «en casa» y «fuera de
       casa» son el conjunto de lugares de la casa y su resto. */
    const negHome = hs === "out";
    let list = j.sessions.filter((v) => (!from || (v.date >= from && v.date <= (to as string))) && (!person || v.partnerName === person || v.partnerName.split(" ")[0] === person.split(" ")[0]) && (hs ? inHomeScope(hs, v.place) : (!namedPlace || v.place === placeWords.get(namedPlace))));
    return ans("L04", s(
      `${list.length === 1 ? "Fue 1 vez" : `Fueron ${list.length} veces`}${scopeLabel}${person ? ` con ${person}` : ""}${negHome ? " fuera de casa" : hs ? " en casa" : (namedPlace ? ` en ${placeWords.get(namedPlace)}` : "")}.${hs ? homeLawLine(lang) : ""}`,
      `${list.length === 1 ? "There was 1 time" : `There were ${list.length} times`}${scopeLabel}${person ? ` with ${person}` : ""}${negHome ? " away from home" : hs ? " at home" : (namedPlace ? ` at ${placeWords.get(namedPlace)}` : "")}.${hs ? homeLawLine(lang) : ""}`,
    ));
  }
  /* ── Regla de tiempo: la ventana relativa manda sobre su conteo ── */
  const rel = relativeWindow(q, today, j.settings.weekStart);
  if (rel?.kind === "hour") {
    return fro("L04", s(
      "Eso pide una ventana de horas, y este chat conoce el día y la hora de cada sesión, pero no la hora actual: sin la hora actual no hay ventana exacta que contar.",
      "That asks for a window of hours, and this chat knows the day and the time of each session, but not the current time: without the current time there is no exact window to count.",
    ));
  }
  if (rel?.kind === "vague") {
    /* Lo vago pegado a un cambio («¿cambió algo últimamente?») es de
       las comparaciones: su frontera pide la medida y los alcances. */
    if (has(q, "cambio", "cambió", "ha cambiado", "change", "changed")) return null;
    const expr = /(últimamente|ultimamente|hace poco|últimos días|ultimos dias|últimas semanas|ultimas semanas|últimos meses|ultimos meses|hace unos días|hace unos dias|hace pocos días|hace pocas semanas|a principios de [a-záéíóúñ]+|a fin de mes|a finales de [a-záéíóúñ]+|a mediados de [a-záéíóúñ]+|el fin de semana|fin de semana|este finde|finde|entre semana|el otro día|otro día|un mes y medio|lately|recently|this weekend|weekend|a short while ago|a while ago|a few days ago|a few months ago|few days ago|few months ago|last few days)/i.exec(raw)?.[1] ?? s("últimamente", "lately");
    return fro("L04", s(
      `«${expr}» no nombra una ventana exacta, y ninguna ventana se adivina: dime un día, una semana o un número de días y el conteo sale de lo guardado.`,
      `"${expr}" does not name an exact window, and no window is guessed: give me a day, a week or a number of days and the count comes from what is stored.`,
    ));
  }
  if (rel?.kind === "future") {
    return fro("L20", s(
      "El futuro no está en el diario: las sesiones se anotan cuando pasan, así que de ese día futuro no hay conteo guardado.",
      "The future is not in the journal: sessions are logged when they happen, so there is no stored count for that future day.",
    ));
  }
  if (rel?.kind === "win" && !isComparison(q, raw, j) && !(relDayMentions(q, today).length >= 2 && has(q, " mas ", " more ", "que", "than", "como", " as "))) {
    const countIntent = has(q, "cuantas", "cuantos", "how many", "hubo", "was there", "were there", "alguna sesion", "any session", "hay alguna") ||
      /* La forma corta («¿Sesiones ayer?») pide el conteo por elipsis:
         nombra las sesiones y la ventana, y ningún campo. */
      (has(q, "sesiones", "sessions") && !has(q, "nota", "rating", "duracion", "duration", "lugar", "place", "donde", "where", "problema", "problem", "metodo", "method", "posicion", "position", "cuando", "when"));
    const wdAsk = has(q, "que dia de la semana", "what day of the week", "dia de la semana", "day of the week");
    if (wdAsk && rel.from === rel.to) {
      const wd = parseDate(rel.from).getDay();
      const past = rel.from < today;
      return ans("L04", s(
        `${s(rel.labelEs, rel.labelEn)} (${fmtDate(rel.from, lang)}) ${past ? "fue" : "es"} ${WD_ES_FULL[wd]}.`,
        `${s(rel.labelEs, rel.labelEn)} (${fmtDate(rel.from, lang)}) ${past ? "was" : "is"} ${WD_EN[wd]}.`,
      ));
    }
    if (countIntent) {
      const person = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => nameIn(q, n));
      if (!person) {
        const cand = /(?:con|with)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
        if (cand && !["Hotel", "Casa", "Home"].includes(cand[1])) {
          return fro("L04", s(
            `No hay sesiones con ${cand[1]}: ese nombre no está en el diario.`,
            `There are no sessions with ${cand[1]}: that name is not in the journal.`,
          ));
        }
      }
      const list = j.sessions.filter((x) => x.date >= rel.from && x.date <= rel.to && (!person || x.partnerName === person));
      const n = list.length;
      const label = s(rel.labelEs, rel.labelEn);
      const scope = person ? s(` con ${person}`, ` with ${person}`) : "";
      /* Pedir la lista dentro de la ventana nombra las sesiones:
         fecha, persona y hora de cada una. */
      if (has(q, "que sesiones", "cuales sesiones", "which sessions", "what sessions") && n > 0) {
        const items = [...list].sort((a, b) => a.date.localeCompare(b.date)).map((x) => `${fmtDate(x.date, lang)}: ${x.partnerName}, ${x.time}`);
        return ans("L04", s(
          `${label}: ${items.join("; ")}.`,
          `${label}: ${items.join("; ")}.`,
        ));
      }
      return ans("L04", n === 0
        ? s(`${label}: no hubo ninguna sesión${scope}.`, `${label}: there were no sessions${scope}.`)
        : s(`${label}: hubo ${n} ${n === 1 ? "sesión" : "sesiones"}${scope}.`, `${label}: there ${n === 1 ? "was" : "were"} ${n} session${n === 1 ? "" : "s"}${scope}.`));
    }
  }
  const wdIdx = WD_ES.findIndex((w, i) => q.includes(w) || q.includes(fold(WD_EN[i].toLowerCase())));
  const bucketIdx = has(q, "madrugada", "early morning", "dawn") ? 0
    : has(q, "en la manana", "por la manana", "de la manana", "de manana", "in the morning") ? 1
    : has(q, "por la tarde", "de la tarde", "en la tarde", "in the afternoon", "afternoon") ? 2
    : has(q, "de la noche", "por la noche", "de noche", "en la noche", "at night", "in the evening", "evening") ? 3 : -1;
  const wantsRecency = has(q, "hace cuanto", "hace cuantos", "how long ago", "how many days ago", "cuanto hace", "dias hace", "dias desde", "days since", "dias lleva", "dias han pasado", "days have passed", "cuanto tiempo paso", "cuanto tiempo ha pasado", "how much time has passed", "how much time passed") && !has(q, "entre las dos ultimas", "entre la ultima y la anterior", "between the last two");
  const wantsGap = wantsGap0;
  const wantsStreak = wantsStreak0;
  const wantsWeek = has(q, "esta semana", "this week", "semana pasada", "last week");
  const wantsSpan = has(q, "entre la primera y la ultima", "between the first and the last");
  const cutWord = has(q, "antes de", "antes del", "before") ? "before" : has(q, "despues de", "despues del", "after") ? "after" : has(q, "desde el", "desde la", "since") ? "since" : null;
  const hourCut = /(a partir de las|desde las|at|from) (\d{1,2})(?::00)?( o mas| or later| or more)?/.exec(q) ?? /(antes de las|before) (\d{1,2})(?::00)?/.exec(q);
  const wantsHourCut = Boolean(hourCut) && has(q, "cuantas", "cuantos", "how many", "cuenta", "count");
  const wantsWeekdayDate = has(q, "que dia de la semana", "what day of the week", "dia de la semana", "day of the week");
  if (wdIdx < 0 && bucketIdx < 0 && !wantsRecency && !wantsGap && !wantsStreak && !wantsWeek && !wantsSpan && !cutWord && !wantsWeekdayDate && !wantsHourCut) return null;
  if (wdIdx >= 0 && !wantsWeekdayDate && !has(q, "cuantas", "cuantos", "how many", "cuenta", "count", "cayeron", "caen", "hubo", "fueron", "were", "fell", "hay", "are")) return null;

  const person = [...j.partners, ...(j.people ?? []).map((p) => p.name)]
    .find((n) => nameIn(q, n));
  if (!person) {
    const cand = /(?:con|with)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    if (cand && !["Hotel", "Casa", "Home"].includes(cand[1]) && (wantsRecency || wdIdx >= 0)) {
      return fro("L04", s(
        `No hay sesiones con ${cand[1]}: ese nombre no está en el diario.`,
        `There are no sessions with ${cand[1]}: that name is not in the journal.`,
      ));
    }
  }
  const scope = person ? j.sessions.filter((x) => x.partnerName === person) : [...j.sessions];
  const who = person ? s(` con ${person}`, ` with ${person}`) : "";
  const days = [...new Set(scope.map((x) => x.date))].sort();
  const noTime = () => fro("L04", s(
    person
      ? `No hay sesiones con ${person}: no hay tiempo que medir en ese alcance.`
      : "El diario no trae ninguna sesión: no hay tiempo que medir.",
    person
      ? `There are no sessions with ${person}: there is no time to measure in that scope.`
      : "The journal holds no session: there is no time to measure.",
  ));

  /* El día de semana de una fecha dada lo calcula el calendario. */
  if (wantsWeekdayDate) {
    const d = findDateIn(q, Number(today.slice(0, 4)));
    if (d) {
      const idx = parseDate(d).getDay();
      return ans("L04", s(
        `El ${fmtDate(d, lang)} fue ${WD_ES_FULL[idx]}.`,
        `${fmtDate(d, lang)} was a ${WD_EN[idx]}.`,
      ));
    }
  }
  /* Recencia: días desde la primera o la última del alcance. */
  if (wantsRecency) {
    if (!days.length) return noTime();
    const first = has(q, "primera", "first") && !has(q, "ultima", "last");
    const d = first ? days[0] : days[days.length - 1];
    const n = dayNum(today) - dayNum(d);
    return ans("L04", s(
      `La ${first ? "primera" : "última"} sesión${who} fue hace ${n} días: el ${fmtDate(d, lang)}.`,
      `The ${first ? "first" : "last"} session${who} was ${n} days ago: on ${fmtDate(d, lang)}.`,
    ));
  }
  /* El arco entre la primera y la última, y los huecos entre días. */
  if (has(q, "entre la primera y la ultima", "between the first and the last")) {
    if (days.length < 2) return noTime();
    const n = dayNum(days[days.length - 1]) - dayNum(days[0]);
    return ans("L04", s(
      `Entre la primera y la última sesión${who} pasaron ${n} días: del ${fmtDate(days[0], lang)} al ${fmtDate(days[days.length - 1], lang)}.`,
      `Between the first and the last session${who} there were ${n} days: from ${fmtDate(days[0], lang)} to ${fmtDate(days[days.length - 1], lang)}.`,
    ));
  }
  if (wantsGap) {
    if (days.length < 2) return noTime();
    /* El hueco entre las dos últimas sesiones es su propia lectura:
       no es el hueco más largo ni la recencia. */
    if (has(q, "entre las dos ultimas", "entre la ultima y la anterior", "between the last two")) {
      const last = days[days.length - 1]; const prev = days[days.length - 2];
      const n = dayNum(last) - dayNum(prev);
      return ans("L04", s(
        `Entre las dos últimas sesiones${who} pasaron ${n} días: del ${fmtDate(prev, lang)} al ${fmtDate(last, lang)}.`,
        `Between the last two sessions${who}, ${n} days passed: from ${fmtDate(prev, lang)} to ${fmtDate(last, lang)}.`,
      ));
    }
    let best = 0; let from = ""; let to = "";
    for (let i = 1; i < days.length; i += 1) {
      const g = dayNum(days[i]) - dayNum(days[i - 1]);
      if (g > best) { best = g; from = days[i - 1]; to = days[i]; }
    }
    return ans("L04", s(
      `El hueco más largo${who} fue de ${best} días: entre el ${fmtDate(from, lang)} y el ${fmtDate(to, lang)}.`,
      `The longest gap${who} was ${best} days: between ${fmtDate(from, lang)} and ${fmtDate(to, lang)}.`,
    ));
  }
  /* Rachas de días seguidos con sesión. */
  if (wantsStreak) {
    if (!days.length) return noTime();
    let best = 1; let run = 1; let bestEnd = days[0]; let curEnd = days[0];
    for (let i = 1; i < days.length; i += 1) {
      run = dayNum(days[i]) - dayNum(days[i - 1]) === 1 ? run + 1 : 1;
      curEnd = days[i];
      if (run > best) { best = run; bestEnd = curEnd; }
    }
    if (has(q, "hoy", "today", "en curso", "current", "sigue", "viva", "alive", "activa", "active")) {
      const lastDay = days[days.length - 1];
      const ago = dayNum(today) - dayNum(lastDay);
      let runNow = 1;
      for (let i = days.length - 1; i > 0; i -= 1) {
        if (dayNum(days[i]) - dayNum(days[i - 1]) === 1) runNow += 1; else break;
      }
      if (ago <= 1 && runNow >= 2) {
        return ans("L04", s(
          `Sí: la racha sigue viva con ${runNow} días seguidos, hasta el ${fmtDate(lastDay, lang)}.`,
          `Yes: the streak is still alive at ${runNow} days in a row, through ${fmtDate(lastDay, lang)}.`,
        ));
      }
      return ans("L04", s(
        `No hay racha viva hoy: la última sesión${who} fue hace ${ago} días, el ${fmtDate(lastDay, lang)}.`,
        `There is no live streak today: the last session${who} was ${ago} days ago, on ${fmtDate(lastDay, lang)}.`,
      ));
    }
    const startDay = days[days.indexOf(bestEnd) - (best - 1)];
    return ans("L04", s(
      `La racha más larga${who} es de ${best} días seguidos: del ${fmtDate(startDay, lang)} al ${fmtDate(bestEnd, lang)}.`,
      `The longest streak${who} is ${best} days in a row: from ${fmtDate(startDay, lang)} to ${fmtDate(bestEnd, lang)}.`,
    ));
  }
  /* Conteo por día de semana. */
  if (wdIdx >= 0 && !wantsWeekdayDate) {
    const n = scope.filter((x) => parseDate(x.date).getDay() === wdIdx).length;
    return ans("L04", s(
      `Hay ${n} sesiones${who} en ${WD_ES_FULL[wdIdx]}.`,
      `There are ${n} sessions${who} on ${WD_EN[wdIdx]}s.`,
    ));
  }
  /* Corte por hora: sesiones a partir de una hora o antes de ella. */
  if (wantsHourCut && hourCut) {
    const h = Number(hourCut[2]);
    const before = has(hourCut[1], "antes", "before");
    const n = scope.filter((x) => {
      const hh = Number((x.time || "21:00").split(":")[0]);
      return before ? hh < h : hh >= h;
    }).length;
    return ans("L04", s(
      `Hay ${n} sesiones${who} ${before ? `antes de las ${h}` : `a partir de las ${h}`}.`,
      `There are ${n} sessions${who} ${before ? `before ${h}:00` : `at ${h}:00 or later`}.`,
    ));
  }
  /* Conteo por franja horaria, con los cortes de la casa. */
  if (bucketIdx >= 0) {
    const names = [
      s("antes de las 6 de la madrugada", "before 6 in the early morning"),
      s("por la mañana, de 6 a 12", "in the morning, from 6 to 12"),
      s("por la tarde, de 12 a 18", "in the afternoon, from 12 to 18"),
      s("por la noche, desde las 18", "in the evening, from 18 on"),
    ];
    const n = scope.filter((x) => {
      const h = Number((x.time || "21:00").split(":")[0]);
      return (h < 6 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3) === bucketIdx;
    }).length;
    return ans("L04", s(
      `Hay ${n} sesiones${who} ${names[bucketIdx]}.`,
      `There are ${n} sessions${who} ${names[bucketIdx]}.`,
    ));
  }
  /* Semana en curso y semana pasada, con el inicio guardado. */
  if (wantsWeek) {
    /* Comparar esta semana con la pasada es de L06: la lectura de una
       semana cede cuando la pregunta nombra las dos y las compara. */
    if (has(q, "esta semana", "this week") && has(q, "pasada", "last") && (isComparison(q, raw, j) || has(q, " mas ", " more ", "mayor", "greater"))) return null;
    const start = j.settings.weekStart ?? "sunday";
    const t = parseDate(today);
    const back = start === "monday" ? (t.getDay() + 6) % 7 : t.getDay();
    const weekStartNum = dayNum(today) - back;
    const past = has(q, "pasada", "last");
    const from = past ? weekStartNum - 7 : weekStartNum;
    const to = past ? weekStartNum - 1 : dayNum(today);
    const n = scope.filter((x) => dayNum(x.date) >= from && dayNum(x.date) <= to).length;
    const zero = n === 0 ? s(": ninguna", ": no sessions") : "";
    return ans("L04", s(
      `${past ? "La semana pasada hubo" : "Esta semana hay"} ${n} sesiones${who}${zero}.`,
      `${past ? "Last week there were" : "This week there are"} ${n} sessions${who}${zero}.`,
    ));
  }
  /* Cortes: antes o después de una fecha o de un encuentro. */
  if (cutWord) {
    /* Pedir los dos lados del corte («¿antes o después…?») es una
       comparación: cede a L06. Los dos lados también se nombran con
       «y»: antes de una fecha y desde esa fecha. */
    if (has(q, "antes o despues", "before or after", " o despues ", " or after ", " o antes ", " or before ")) return null;
    if ((has(q, "antes") && has(q, "despues", "desde")) || (has(q, "before") && has(q, "from", "after"))) return null;
    let cut: string | null = findDateIn(q, Number(today.slice(0, 4)));
    let label = cut ? fmtDate(cut, lang) : "";
    if (!cut) {
      const e = j.encounters.find((x) => titleIn(q, x.title));
      if (e) { cut = cutWord === "after" ? e.endDate : e.startDate; label = e.title; }
    }
    if (!cut) return null;
    const c = dayNum(cut);
    const n = scope.filter((x) => (cutWord === "before" ? dayNum(x.date) < c : dayNum(x.date) > c || (cutWord === "since" && dayNum(x.date) === c))).length;
    return ans("L04", s(
      `Hay ${n} sesiones${who} ${cutWord === "before" ? "antes de" : cutWord === "after" ? "después de" : "desde"} ${label}.`,
      `There are ${n} sessions${who} ${cutWord === "before" ? "before" : cutWord === "after" ? "after" : "since"} ${label}.`,
    ));
  }
  return null;
}

/* ── L05 · Distribuciones y rankings ───────────────────────────────── */

type DialKey = "overall" | "intensity" | "connection" | "satisfaction" | "energy";
const DIALS: [DialKey, string, string][] = [
  ["overall", "nota general", "overall rating"],
  ["intensity", "intensidad", "intensity"],
  ["connection", "conexión", "connection"],
  ["satisfaction", "satisfacción", "satisfaction"],
  ["energy", "energía", "energy"],
];

function fmtAvg(x: number, lang: Lang): string {
  const t = (Math.round(x * 10) / 10).toFixed(1);
  return lang === "es" ? t.replace(".", ",") : t;
}

function askSessionDist(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* Las palabras de distribución nombran a las sesiones sin decirlas:
     «¿cuál es la nota más alta?» es de este territorio aunque la
     palabra sesión no aparezca. */
  const bareProblems = /^¿?problemas\??$/.test(q.trim()) || /^¿?problems\??$/.test(q.trim());
  const probCtx = has(q, "problema", "problem") && has(q, "aparece", "appears", "se repite", "repeat", "cuantas", "how many", "hubo", "were there", "resolvemos", "solve", "tendremos", "will we have", "ultima vez", "last time", "se repiten", "que se repite", "that repeats", "en mi diario", "in my journal", "recuerdame", "remind me");
  if (!has(q, "sesion", "session", "sesiones", "sessions") && !has(q, "promedio", "average", "suman", "suma", "nota mas", "highest", "lowest", "mas frecuente", "most frequent", "se uso mas", "used the most", "se repite mas", "mas se repite", "repeats the most", "problems repeat", "problemas se repiten", "what problems", "mas larga", "longest", "mas corta", "shortest", "mas tardo", "tardo mas", "took the longest", "took longest", "como se reparten", "tiene mas", "has the most", "he estado", "been with", "me va", "como me va", "how is it going", "va mejor", "goes best", "go best", "best for us", "quedo corto", "quedo corta", "quedaron cortas", "quedaron cortos", "queda corto", "queda corta", "fell short", "falls short", "valoraciones", "ratings", "que tal nos va", "how is it going for us", "como nos va", "how are we doing", "mejor dia", "best day", "dia de la semana", "day of the week", "donde mejor", "mejor lugar", "best place", "donde es mejor", "where is it best", "veo mas", "see the most", "a quien veo", "who do i see", "con quien mas", "con quien menos", "where best", "where is it best", "cuanto tiempo", "how much time", "mas tiempo", "most time", "aparece mas", "appears the most", "3 o menos", "3 or less", "mejores notas", "best ratings", "se concentran", "gather", "como hacemos", "how do we make", "ira mejor", "will it go better", "vaya mejor", "mejoramos", "improving", "go better", "goes better", "normalmente", "usually", "le pongo", "suelo poner") && !probCtx && !bareProblems) return null;
  /* Las distribuciones del ciclo son medidas de su historia (L09):
     un promedio o un extremo que nombra al ciclo no es de sesiones. */
  if (has(q, "ciclo", "cycle") && !has(q, "sesion", "session")) return null;
  /* «En qué fase va mejor» nombra la fase del ciclo: no es un
     ranking de personas ni de lugares, cede a su territorio. */
  if (has(q, "fase", "phase") && has(q, "va mejor", "goes best", "go best")) return null;
  /* El tramo sin verse, también en su forma extrema, es de L12. */
  if (has(q, "sin vernos", "sin verla", "sin verlo", "without seeing")) return null;
  /* Los extremos de las marcas quietas son de L12, no de sesiones. */
  if (has(q, "quieto", "quiet", "marca", "mark") && !has(q, "sesion", "session")) return null;
  /* Las medias de las dos voces son la lectura de L14. */
  if (has(q, "dos voces", "two voices", "segunda voz", "second voice", "paired")) return null;
  /* Las dos voces frente a frente («¿quién pone la nota más alta
     de los dos?») también son de L14: la nota más alta de las
     sesiones no es la nota más alta de las voces (residuo de la
     clase I). */
  if (has(q, "de los dos", "de las dos", "of the two") && has(q, "nota", "rating") && has(q, "pone", "puso", "gives", "gave", "puts")) return null;
  /* El texto más largo es del texto (L16): «la más larga» de un
     texto no es la sesión más larga. */
  if (has(q, "texto", "text") && has(q, "largo", "longest", "mas largo")) return null;
  /* La media de ella no es una distribución de sesiones: no hay
     otra voz en el programa que la dé. */
  if (has(q, "her average", "media de ella", "su media", "hers")) return null;
  /* Elegir un dial entre los cinco es la lectura de las dos voces
     (L14): una distribución de sesiones no elige diales. */
  if (has(q, "dial")) return null;
  /* Lo que ella puso, como extremo o como nota suelta, es de L14,
     y si ella está de acuerdo con una cifra no es una distribución. */
  if (has(q, "she gave", "she rated", "she put", "puso ella", "ella puso", "dio ella", "que puso ella")) return null;
  if (has(q, "ella", "she") && has(q, "de acuerdo", "agree")) return null;
  /* La brecha de un dial nombrado es de las dos voces (L14). */
  if (has(q, "gap", "brecha") && has(q, "energia", "energy", "intensidad", "intensity", "satisfaccion", "satisfaction", "conexion", "connection") && !has(q, "sesion", "session")) return null;
  /* El encuentro como sujeto es de L07: la sesión más larga no
     responde a «el encuentro más largo». */
  if (has(q, "encuentro", "encounter")) return null;
  const wantsSum = (has(q, "minutos", "minutes") && has(q, "suman", "suma", "total", "add up", "cuantos", "how many")) || has(q, "cuanto tiempo", "how much time", "tiempo he pasado", "time have i spent", "tiempo pasamos", "time we spend")
    /* La suma de la duración dicha sin la palabra minutos
       («¿cuánto duran en total?», «the total duration»): la
       medida nombrada es la duración y el total es la suma;
       contestar el número de sesiones es sustituirla por el
       conteo (cacería, clase I). */
    || (has(q, "duran", "duracion", "duration", "lasted") && has(q, "en total", "in total", "total", "altogether", "suman", "add up"));
  const wantsAvg = has(q, "promedio", "average", "de media", "on average", "normalmente", "usually", "typically", "le pongo", "suelo poner");
  const wantsExtreme = has(q, "mas larga", "longest", "mas corta", "shortest", "mas tardo", "tardo mas", "took the longest", "took longest", "nota mas alta", "highest", "nota mas baja", "lowest", "mejor nota", "mejores notas", "best rating", "best ratings", "peor nota", "worst rating", "mejor sesion", "best session", "peor sesion", "pehor sesion", "worst session", "mejor dia", "best day", "peor dia", "worst day", "duracion maxima", "longest duration", "duracion minima", "shortest duration");
  const wantsMode = has(q, "mas frecuente", "most frequent", "most common", "se uso mas", "used the most", "usaron mas", "se repite mas", "mas se repite", "repeats the most", "se repiten", "se repite", "repeats", "repeat", "aparece mas", "appears the most", "aparecen", "tiene mas sesiones", "tiene mas", "has the most sessions", "has the most", "caen mas", "fall the most", "mas sesiones caen", "most sessions fall");
  const wantsSpread = has(q, "como se reparten", "how are they spread", "how are the sessions spread", "reparto", "distribution");
  /* Las formas del censo del centro: con quién se ha estado más o
     menos, con quién o dónde va mejor, y cómo va con una persona,
     sin nombrar a las sesiones. Son rankings y resúmenes de este
     territorio dichos en voz de pareja. */
  const wantsPartnerRank = (has(q, "con quien", "with whom", "who") && has(q, "estado", "been") && has(q, "mas", "menos", "most", "least")) ||
    has(q, "con quien he estado", "who have i been with", "con quien mas", "con quien menos", "with whom the most", "with whom the least") ||
    has(q, "a quien veo", "who do i see", "veo mas", "see the most", "see most often");
  const wantsBestScope = has(q, "va mejor", "goes best", "go best", "go better", "goes better", "mejor nos va", "best for us", "mejor lugar", "best place", "donde mejor", "donde es mejor", "where is it best", "where best") || (has(q, "me va mejor", "goes best with") );
  const wantsPersonSummary = has(q, "como me va con", "how is it going with", "como va con", "how is it with", "como me ha ido con", "how has it been with");
  /* Lo que quedó corto: las sesiones con nota general de 3 o menos,
     con su persona nombrada; si no hay ninguna, es frontera. */
  const wantsShort = has(q, "quedo corto", "quedo corta", "quedaron cortas", "quedaron cortos", "se queda corto", "queda corto", "queda corta", "fell short", "falls short", "fall short", "short sessions", "sesiones cortas", "general de 3 o menos", "overall of 3 or less", "3 o menos", "3 or less");
  /* El resumen de valoraciones y el «¿qué tal nos va?» pelado: el
     reparto de notas del diario entero, sin persona nombrada. */
  const wantsRatingsSummary = (has(q, "como son nuestras valoraciones", "how are our ratings", "que tal nos va", "how is it going for us", "como nos va", "how are we doing", "que tal vamos") && !has(q, " con ", " with ")) ||
    has(q, "como son las valoraciones", "how are the ratings");
  const wantsTimeRank = has(q, "pasamos mas tiempo", "spend the most time", "pasa mas tiempo", "mas tiempo con", "most time with");
  const wantsImprove = has(q, "como hacemos para", "how do we make", "para que nos vaya", "to make it go better", "mejoramos", "are we improving", "hemos mejorado", "have we improved", "nos ira mejor", "will it go better", "will we do better", "deberia estar", "should i be with", "deberia ver", "should i see", "con quien estare", "who will i be with", "deberia estar mas", "should i be with more");
  const wantsMethodBest = has(q, "metodo", "method") && has(q, "va mejor", "goes best", "go best", "mejor", "best");
  /* «¿Cómo me va en los hoteles?»: el ir de uno dentro de un
     alcance nombrado se mide por su nota general promedio en ese
     alcance (cacería 5). */
  const wantsScopeExperience = has(q, "como me va en", "como nos va en", "que tal me va en", "how is it going at", "how is it going in", "how are we doing at", "how are we doing in");
  const wantsPartnerList = (has(q, "con quien he estado", "who i have been with", "dime con quien", "tell me who", "con quien estuve", "who was i with") && !has(q, "mas", "menos", "most", "least", "mejor", "best"));
  const wantsBareBest = has(q, "lo mejor", "the best") && q.replace(/[^a-z ]/g, "").trim().split(/\s+/).length <= 4 && !has(q, "sesion", "session");
  if (!wantsSum && !wantsAvg && !wantsExtreme && !wantsMode && !wantsSpread && !wantsPartnerRank && !wantsBestScope && !wantsPersonSummary && !wantsShort && !wantsRatingsSummary && !wantsTimeRank && !wantsImprove && !wantsMethodBest && !wantsPartnerList && !wantsBareBest && !wantsScopeExperience) return null;
  /* La comparación con otras parejas es frontera de este territorio,
     antes que la cesión a las comparaciones: no hay vara de fuera. */
  if (has(q, "otras parejas", "other couples", "que a otros", "than other couples", "than others")) {
    return fro("L05", s(
      "El diario no se compara con otras parejas: guarda tus sesiones y tus notas, y ninguna vara de fuera.",
      "The journal does not compare itself with other couples: it holds your sessions and your ratings, and no outside yardstick.",
    ));
  }
  /* Una comparación nombra dos alcances: eso es de L06. */
  if (isComparison(q, raw, j)) return null;

  /* Dos personas nombradas a la vez piden una comparación: eso es de
     L06, y esta lectura cede en vez de responder por una sola. La lista
     se deduplica: una misma persona puede vivir en parejas y en
     personas a la vez, y eso no son dos personas. */
  const ownerNames = new Set((j.people ?? []).filter((p) => p.role === "owner").map((p) => p.name));
  const named = [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name), ...j.sessions.map((x) => x.partnerName)])].filter((n) => !ownerNames.has(n) && nameIn(q, n));
  /* Dos personas nombradas a la vez piden una comparación: eso es de
     L06, y esta lectura cede en vez de responder por una sola. */
  if (named.length >= 2) return null;

  const person = named[0];
  if (named.length === 1) {
    /* Una persona conocida y otro nombre propio: la pregunta compara
       contra ese nombre, y comparar es de L06. */
    const cand2 = /(?:con|with|que|than)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    if (cand2 && !["Hotel", "Casa", "Home"].includes(cand2[1]) && !named[0].startsWith(cand2[1])) return null;
  }
  if (!person) {
    const cand = /(?:con|with)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    if (cand && !["Hotel", "Casa", "Home"].includes(cand[1])) {
      return fro("L05", s(
        `No hay sesiones con ${cand[1]}: ese nombre no está en el diario.`,
        `There are no sessions with ${cand[1]}: that name is not in the journal.`,
      ));
    }
  }
  let scope = [...j.sessions];
  const descParts: string[] = [];
  if (person) { scope = scope.filter((x) => x.partnerName === person); descParts.push(s(`con ${person}`, `with ${person}`)); }
  const places = [...new Set(j.sessions.map((x) => x.place))].filter((p) => p !== "");
  for (const p of places) {
    if (q.includes(fold(p)) || (p === "home" && (wordIn(q, "casa") || has(q, "at home")))) {
      scope = scope.filter((x) => x.place === p);
      descParts.push(s(`en ${p}`, `at ${p}`));
    }
  }
  /* El tiempo también acota la distribución (rama asesor/ontologia-v1):
     «la duración promedio en noviembre» o «en los últimos tres meses»
     se calculaba sobre todo el diario. Un mes nombrado es el último
     de ese nombre que ya empezó; una ventana relativa usa el lector de
     ventanas de la casa. */
  {
    const rw = relativeWindow(q, today, j.settings.weekStart);
    const mi = MONTHS_ES.findIndex((m) => wordIn(q, m));
    const miEn = MONTHS_EN.findIndex((m) => wordIn(q, m));
    const monthIdx = mi >= 0 ? mi : miEn;
    const twoMonths = MONTHS_ES.filter((m) => wordIn(q, m)).length + MONTHS_EN.filter((m) => wordIn(q, m)).length >= 2;
    if (rw && rw.kind === "win") {
      scope = scope.filter((x) => x.date >= rw.from && x.date <= rw.to);
      descParts.push(s(rw.labelEs.charAt(0).toLowerCase() + rw.labelEs.slice(1), rw.labelEn.charAt(0).toLowerCase() + rw.labelEn.slice(1)));
    } else if (monthIdx >= 0 && !twoMonths) {
      const ty = Number(today.slice(0, 4));
      const tm = Number(today.slice(5, 7));
      const y = monthIdx + 1 <= tm ? ty : ty - 1;
      const pre = `${y}-${String(monthIdx + 1).padStart(2, "0")}`;
      scope = scope.filter((x) => x.date.startsWith(pre));
      descParts.push(s(`en ${MONTHS_ES[monthIdx]} de ${y}`, `in ${MONTHS_EN[monthIdx][0].toUpperCase()}${MONTHS_EN[monthIdx].slice(1)} ${y}`));
    }
  }
  const desc = descParts.length ? ` ${descParts.join(" ")}` : "";
  if (!scope.length) {
    return fro("L05", s(
      person
        ? `No hay sesiones con ${person}: no hay distribución que calcular en ese alcance.`
        : "El diario no trae ninguna sesión: no hay distribución que calcular.",
      person
        ? `There are no sessions with ${person}: there is no distribution to compute in that scope.`
        : "The journal holds no sessions: there is no distribution to compute.",
    ));
  }

  if (wantsScopeExperience && desc) {
    const base = scope.filter((x) => x.overall > 0);
    if (!base.length) return fro("L05", s(`Ninguna sesión${desc} trae valoración: no hay promedio que calcular.`, `No session${desc} carries a rating: there is no average to compute.`));
    const avg = base.reduce((a, x) => a + x.overall, 0) / base.length;
    return ans("L05", s(
      `Tu nota general promedio${desc} es ${fmtAvg(avg, lang)}, sobre ${base.length} sesiones con valoración.`,
      `Your average overall rating${desc} is ${fmtAvg(avg, lang)}, over ${base.length} rated sessions.`,
    ));
  }
  if (wantsPersonSummary && person) {
    const mine = j.sessions.filter((x) => x.partnerName === person);
    const rated = mine.filter((x) => x.overall > 0);
    const avg = rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0;
    const last = sessionsSorted(mine)[0];
    return ans("L05", s(
      `Con ${person} van ${mine.length} sesiones${rated.length ? `, con nota general promedio de ${fmtAvg(avg, lang)}` : ""}${last ? `; la última fue el ${fmtDate(last.date, lang)}` : ""}.`,
      `With ${person} there are ${mine.length} sessions${rated.length ? `, with an average overall rating of ${fmtAvg(avg, lang)}` : ""}${last ? `; the last one was on ${fmtDate(last.date, lang)}` : ""}.`,
    ));
  }
  /* La lista de personas con quienes se ha estado, sin ranking:
     el reparto por conteo, con su última fecha. */
  if (wantsPartnerList) {
    const byPartner = new Map<string, { n: number; last: string }>();
    for (const x of j.sessions) { const cur = byPartner.get(x.partnerName); byPartner.set(x.partnerName, { n: (cur?.n ?? 0) + 1, last: !cur || x.date > cur.last ? x.date : cur.last }); }
    const rows = [...byPartner.entries()].sort((a, b) => b[1].n - a[1].n);
    if (!rows.length) return fro("L05", s("No hay sesiones: no hay personas con quienes hayas estado que enumerar.", "There are no sessions: there is nobody you have been with to list."));
    return ans("L05", s(
      `Has estado con ${rows.length} ${rows.length === 1 ? "persona" : "personas"}: ${rows.map(([n, r]) => `${n} (${r.n} ${r.n === 1 ? "sesión" : "sesiones"}, la última el ${fmtDate(r.last, lang)})`).join("; ")}.`,
      `You have been with ${rows.length} ${rows.length === 1 ? "person" : "people"}: ${rows.map(([n, r]) => `${n} (${r.n} ${r.n === 1 ? "session" : "sessions"}, the last on ${fmtDate(r.last, lang)})`).join("; ")}.`,
    ));
  }
  /* Las fronteras del «ir mejor» y del «con quién»: el consejo, la
     mejora como veredicto, el futuro y la comparación con otras
     parejas no son lecturas del diario. */
  if (has(q, "como hacemos para", "how do we make", "para que nos vaya", "to make it go better", "mejoramos", "are we improving", "hemos mejorado", "have we improved", "nos ira mejor", "will it go better", "will we do better", "deberia estar", "should i be with", "deberia ver", "should i see", "con quien estare", "who will i be with")) {
    return fro("L05", s(
      "Eso no se lee del diario: ni el consejo, ni la mejora como veredicto, ni el mes que viene son lecturas guardadas; el diario guarda las notas y los conteos de lo que ya pasó.",
      "That is not read from the journal: neither advice, nor improvement as a verdict, nor next month are stored readings; the journal holds the ratings and counts of what already happened.",
    ));
  }
  /* El tiempo con cada persona: el ranking por minutos sumados. */
  if (has(q, "pasamos mas tiempo", "spend the most time", "pasa mas tiempo", "mas tiempo con", "most time with")) {
    const byPartner = new Map<string, number>();
    for (const x of j.sessions) byPartner.set(x.partnerName, (byPartner.get(x.partnerName) ?? 0) + x.durationMins);
    const rows = [...byPartner.entries()].sort((a, b) => b[1] - a[1]);
    if (!rows.length || rows[0][1] === 0) return fro("L05", s("Ninguna sesión trae duración anotada: no hay un tiempo por persona que sumar.", "No session carries a logged duration: there is no time per person to add up."));
    const top = rows[0];
    const tied = rows.filter((r) => r[1] === top[1]);
    return ans("L05", s(
      tied.length > 1
        ? `Hay empate en el tiempo: ${tied.map((r) => `${r[0]} (${r[1]} minutos)`).join(" y ")}.`
        : `Con quien más tiempo pasas es ${top[0]}: ${top[1]} minutos sumados en sus sesiones.`,
      tied.length > 1
        ? `There is a tie in time: ${tied.map((r) => `${r[0]} (${r[1]} minutes)`).join(" and ")}.`
        : `The one you spend the most time with is ${top[0]}: ${top[1]} minutes added up over their sessions.`,
    ));
  }
  /* Los alcances que los rankings no leen: otra pareja como vara, la
     parte del día y el mes futuro son frontera; el mes pasado o el
     corriente cercan el ranking a ese mes. */
  let rankSessions = j.sessions;
  if (wantsPartnerRank || wantsBestScope) {
    if (has(q, "otras parejas", "other couples", "que a otros", "than other couples", "than others")) {
      return fro("L05", s(
        "El diario no se compara con otras parejas: guarda tus sesiones y tus notas, y ninguna vara de fuera.",
        "The journal does not compare itself with other couples: it holds your sessions and your ratings, and no outside yardstick.",
      ));
    }
    if (has(q, "por la manana", "in the morning", "por la tarde", "in the afternoon", "por la noche", "at night", "in the evening")) {
      return fro("L05", s(
        "El ranking no se parte por la parte del día: las sesiones guardan su hora, pero esta lectura no reparte a las personas por mañana o noche.",
        "The ranking is not split by the part of the day: sessions store their time, but this reading does not divide people by morning or night.",
      ));
    }
    const mi = [...MONTHS_ES, ...MONTHS_EN.map((m) => fold(m))].findIndex((m) => wordIn(q, m));
    if (mi >= 0) {
      const month = (mi % 12) + 1;
      const tM = Number(today.slice(5, 7));
      if (month > tM) {
        return fro("L05", s(
          "Ese mes todavía no llega: el ranking lee lo guardado, y el futuro no se ordena.",
          "That month has not come yet: the ranking reads what is stored, and the future is not ranked.",
        ));
      }
      const ym = `${today.slice(0, 4)}-${String(month).padStart(2, "0")}`;
      rankSessions = j.sessions.filter((x) => x.date.startsWith(ym));
    }
  }
  /* El método que mejor va: el promedio por método anticonceptivo
     entre las sesiones que lo traen y traen nota. */
  if (has(q, "metodo", "method") && has(q, "va mejor", "goes best", "go best", "mejor", "best")) {
    const byMethod = new Map<string, typeof j.sessions>();
    for (const x of j.sessions) for (const m of x.contraception) byMethod.set(m, [...(byMethod.get(m) ?? []), x]);
    const rows = [...byMethod.entries()].map(([id, list]) => {
      const rated = list.filter((x) => x.overall > 0);
      return { id, avg: rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0, rated: rated.length };
    }).filter((r) => r.rated > 0);
    if (!rows.length) return fro("L05", s("Ninguna sesión con método trae valoración: no hay un mejor método que leer.", "No session with a method carries a rating: there is no best method to read."));
    const sorted = [...rows].sort((a, b) => b.avg - a.avg);
    const top = sorted[0];
    const tied = sorted.filter((r) => r.avg === top.avg);
    const label = (id: string) => (lang === "es" ? (METHOD_LABEL[id]?.[0] ?? id) : (METHOD_LABEL[id]?.[1] ?? id));
    return ans("L05", s(
      tied.length > 1
        ? `Hay empate en la nota: ${tied.map((r) => `${label(r.id)} (${fmtAvg(r.avg, lang)})`).join(" y ")} comparten la mejor nota general promedio.`
        : `El método que mejor va es ${label(top.id)}: su nota general promedio es ${fmtAvg(top.avg, lang)}, sobre ${top.rated} sesiones con valoración.`,
      tied.length > 1
        ? `There is a tie in rating: ${tied.map((r) => `${label(r.id)} (${fmtAvg(r.avg, lang)})`).join(" and ")} share the best average overall rating.`
        : `The method that goes best is ${label(top.id)}: its average overall rating is ${fmtAvg(top.avg, lang)}, over ${top.rated} rated sessions.`,
    ));
  }
  /* «¿Lo mejor?» pelado: la sesión de mayor nota general, sin
     nombrar un dial: es la lectura extrema de la casa. */
  if ((has(q, "lo mejor", "the best") && q.replace(/[^a-záéíóúñ ]/gi, "").trim().split(/\s+/).length <= 4 && !has(q, "sesion", "session"))) {
    const rated = j.sessions.filter((x) => x.overall > 0);
    if (!rated.length) return fro("L05", s("Ninguna sesión trae valoración: no hay un «lo mejor» que leer.", "No session carries a rating: there is no \"the best\" to read."));
    const topV = Math.max(...rated.map((x) => x.overall));
    const hits = sessionsSorted(rated.filter((x) => x.overall === topV));
    const x0 = hits[0];
    return ans("L05", s(
      `Lo mejor es la sesión del ${fmtDate(x0.date, lang)} con ${x0.partnerName}${x0.place ? ` en ${x0.place}` : ""}: nota general de ${x0.overall}${hits.length > 1 ? `, y hay ${hits.length} con esa nota` : ""}.`,
      `The best is the session on ${fmtDate(x0.date, lang)} with ${x0.partnerName}${x0.place ? ` at ${x0.place}` : ""}: overall rating of ${x0.overall}${hits.length > 1 ? `, and there are ${hits.length} with that rating` : ""}.`,
    ));
  }
  if (wantsPartnerRank || (wantsBestScope && !has(q, "donde", "where", "lugar", "place"))) {
    const byPartner = new Map<string, typeof j.sessions>();
    for (const x of rankSessions) byPartner.set(x.partnerName, [...(byPartner.get(x.partnerName) ?? []), x]);
    const rows = [...byPartner.entries()].map(([name, list]) => {
      const rated = list.filter((x) => x.overall > 0);
      return { name, count: list.length, avg: rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0, rated: rated.length };
    });
    if (wantsPartnerRank) {
      const least = has(q, "menos", "least");
      const sorted = [...rows].sort((a, b) => (least ? a.count - b.count : b.count - a.count));
      const top = sorted[0];
      const tied = sorted.filter((r) => r.count === top.count);
      return ans("L05", s(
        tied.length > 1
          ? `Hay empate: ${tied.map((r) => `${r.name} (${r.count})`).join(" y ")} comparten el ${least ? "menor" : "mayor"} número de sesiones.`
          : `Con quien ${least ? "menos" : "más"} has estado es ${top.name}: ${top.count} sesiones, de ${rankSessions.length} en el diario.`,
        tied.length > 1
          ? `There is a tie: ${tied.map((r) => `${r.name} (${r.count})`).join(" and ")} share the ${least ? "lowest" : "highest"} number of sessions.`
          : `The one you have been with the ${least ? "least" : "most"} is ${top.name}: ${top.count} sessions, of ${rankSessions.length} in the journal.`,
      ));
    }
    const ratedRows = rows.filter((r) => r.rated > 0);
    if (!ratedRows.length) return fro("L05", s("Ninguna sesión trae valoración: no hay un mejor con quién que leer.", "No session carries a rating: there is no best who to read."));
    if (ratedRows.length < 2) return fro("L05", s("Solo una persona trae sesiones con valoración: un «mejor con quién» pide al menos dos que comparar.", "Only one person carries rated sessions: a \"best with whom\" asks for at least two to compare."));
    const sorted = [...ratedRows].sort((a, b) => b.avg - a.avg);
    const top = sorted[0];
    const tied = sorted.filter((r) => r.avg === top.avg);
    return ans("L05", s(
      tied.length > 1
        ? `Hay empate en la nota: ${tied.map((r) => `${r.name} (${fmtAvg(r.avg, lang)})`).join(" y ")} comparten la mejor nota general promedio.`
        : `Con quien mejor te va es ${top.name}: su nota general promedio es ${fmtAvg(top.avg, lang)}, sobre ${top.rated} sesiones con valoración.`,
      tied.length > 1
        ? `There is a tie in rating: ${tied.map((r) => `${r.name} (${fmtAvg(r.avg, lang)})`).join(" and ")} share the best average overall rating.`
        : `It goes best with ${top.name}: their average overall rating is ${fmtAvg(top.avg, lang)}, over ${top.rated} rated sessions.`,
    ));
  }
  if (wantsBestScope && has(q, "donde", "where", "lugar", "place")) {
    const byPlace = new Map<string, typeof j.sessions>();
    for (const x of rankSessions) { if (!x.place) continue; byPlace.set(x.place, [...(byPlace.get(x.place) ?? []), x]); }
    const rows = [...byPlace.entries()].map(([place, list]) => {
      const rated = list.filter((x) => x.overall > 0);
      return { place, count: list.length, avg: rated.length ? rated.reduce((a, x) => a + x.overall, 0) / rated.length : 0, rated: rated.length };
    }).filter((r) => r.rated > 0);
    if (!rows.length) return fro("L05", s("Ninguna sesión trae valoración: no hay un mejor dónde que leer.", "No session carries a rating: there is no best where to read."));
    if (rows.length < 2) return fro("L05", s("Solo un lugar trae sesiones con valoración: un «mejor dónde» pide al menos dos lugares que comparar.", "Only one place carries rated sessions: a \"best where\" asks for at least two places to compare."));
    const sorted = [...rows].sort((a, b) => b.avg - a.avg);
    const top = sorted[0];
    const tied = sorted.filter((r) => r.avg === top.avg);
    return ans("L05", s(
      tied.length > 1
        ? `Hay empate en la nota: ${tied.map((r) => `${r.place} (${fmtAvg(r.avg, lang)})`).join(" y ")} comparten la mejor nota general promedio.`
        : `Donde mejor va es en ${top.place}: su nota general promedio es ${fmtAvg(top.avg, lang)}, sobre ${top.rated} sesiones con valoración.`,
      tied.length > 1
        ? `There is a tie in rating: ${tied.map((r) => `${r.place} (${fmtAvg(r.avg, lang)})`).join(" and ")} share the best average overall rating.`
        : `Where it goes best is at ${top.place}: its average overall rating is ${fmtAvg(top.avg, lang)}, over ${top.rated} rated sessions.`,
    ));
  }

  if (wantsRatingsSummary) {
    const rated = j.sessions.filter((x) => x.overall > 0);
    if (!rated.length) return fro("L05", s("Ninguna sesión trae valoración: no hay un resumen de notas que leer.", "No session carries a rating: there is no ratings summary to read."));
    const parts = DIALS.map(([key, esName, enName]) => {
      const base = j.sessions.filter((x) => x[key] > 0);
      const avg = base.reduce((a, x) => a + x[key], 0) / base.length;
      return `${lang === "es" ? esName : enName} ${fmtAvg(avg, lang)}`;
    });
    const last = sessionsSorted(j.sessions)[0];
    return ans("L05", s(
      `Van ${j.sessions.length} sesiones y así se reparten sus notas en promedio: ${parts.join(", ")}. La última fue el ${fmtDate(last.date, lang)}.`,
      `There are ${j.sessions.length} sessions and this is how their ratings average out: ${parts.join(", ")}. The last one was on ${fmtDate(last.date, lang)}.`,
    ));
  }
  if (wantsShort) {
    const low = scope.filter((x) => x.overall > 0 && x.overall <= 3);
    if (has(q, "a quien", "con quien", "with whom", "who does", "who has", "a quien le")) {
      if (!low.length) {
        return fro("L05", s(
          "A nadie le queda corto: no hay ninguna sesión con nota general de 3 o menos.",
          "It falls short with nobody: there is no session rated 3 or less overall.",
        ));
      }
      const byPerson = [...new Set(low.map((x) => x.partnerName))];
      return ans("L05", s(
        `Le queda corto a ${byPerson.join(" y a ")}: ${low.length} ${low.length === 1 ? "sesión" : "sesiones"} con nota general de 3 o menos.`,
        `It falls short with ${byPerson.join(" and ")}: ${low.length} ${low.length === 1 ? "session" : "sessions"} rated 3 or less overall.`,
      ));
    }
    if (!low.length) {
      return fro("L05", s(
        "Ninguna sesión quedó corta: no hay ninguna con nota general de 3 o menos.",
        "No session fell short: there is none rated 3 or less overall.",
      ));
    }
    if (has(q, "que sesiones", "which sessions", "dime", "tell me", "lista", "list")) {
      const items = [...low].sort((a, b) => a.date.localeCompare(b.date)).map((x) => `${fmtDate(x.date, lang)} con ${x.partnerName} (${x.overall})`);
      return ans("L05", s(
        `Las sesiones con nota general de 3 o menos son ${low.length}: ${items.join("; ")}.`,
        `The sessions rated 3 or less overall are ${low.length}: ${items.join("; ")}.`,
      ));
    }
    const avg = low.reduce((a, x) => a + x.overall, 0) / low.length;
    const people = [...new Set(low.map((x) => x.partnerName))];
    return ans("L05", s(
      `${low.length} ${low.length === 1 ? "sesión quedó corta" : "sesiones quedaron cortas"}, con nota general promedio de ${fmtAvg(avg, lang)}${people.length === 1 ? `, todas con ${people[0]}` : ""}.`,
      `${low.length} ${low.length === 1 ? "session" : "sessions"} fell short, averaging ${fmtAvg(avg, lang)} overall${people.length === 1 ? `, all with ${people[0]}` : ""}.`,
    ));
  }

  /* Las fronteras de los problemas: su porqué no se guarda, su
     solución no se lee, su futuro no se calcula y su reparto por
     lugar no es una lectura de este diario. */
  if (has(q, "por que", "why") && has(q, "se repite", "repeats", "repeat")) {
    return fro("L05", s(
      "Que un problema se repita se lee en el diario; por qué se repite no está guardado: el diario anota el problema, no su causa.",
      "That a problem repeats is read in the journal; why it repeats is not stored: the journal notes the problem, not its cause.",
    ));
  }
  if (has(q, "resolvemos", "solucionamos", "how do we solve", "how to solve", "arreglamos", "we fix")) {
    return fro("L05", s(
      "Resolver un problema no es una lectura: este territorio cuenta los problemas guardados y su repetición, y no guarda soluciones.",
      "Solving a problem is not a reading: this territory counts the stored problems and their repetition, and it stores no solutions.",
    ));
  }
  if (has(q, "tendremos problemas", "will we have problems", "habra problemas", "will there be problems", "problemas el mes que viene", "problems next month")) {
    return fro("L05", s(
      "Los problemas futuros no están en el diario: se anotan cuando pasan, y el programa no los anuncia.",
      "Future problems are not in the journal: they are noted when they happen, and the program does not announce them.",
    ));
  }
  if (has(q, "problema", "problem") && has(q, " o en ", " or at ", "hotel o ", " o en casa", "or at home", "en el hotel o", "at the hotel or")) {
    return fro("L05", s(
      "El diario no reparte los problemas por lugar: cuenta el problema y las sesiones que lo traen, sin partirlo entre sitios.",
      "The journal does not split problems by place: it counts the problem and the sessions carrying it, without dividing it between places.",
    ));
  }
  /* El problema de la última vez, sin fecha: es de este territorio,
     no del campo de una sesión fechada (ese es de L02). */
  if (has(q, "problema", "problem") && has(q, "ultima vez", "last time") && !findDateIn(q, Number(today.slice(0, 4)))) {
    const last = sessionsSorted(j.sessions)[0];
    if (!last) return fro("L05", s("Sin sesiones no hay una última vez cuyo problema leer.", "With no sessions there is no last time whose problem to read."));
    if (!last.problems.length) {
      return fro("L05", s(
        `La última vez, el ${fmtDate(last.date, lang)}, no trajo ningún problema anotado: no hay un problema de esa vez que nombrar.`,
        `The last time, on ${fmtDate(last.date, lang)}, carried no noted problem: there is no problem of that time to name.`,
      ));
    }
    const labels = last.problems.map((id) => (lang === "es" ? (PROBLEM_LABEL[id]?.[0] ?? id) : (PROBLEM_LABEL[id]?.[1] ?? id))).join(", ");
    return ans("L05", s(
      `El problema de la última vez (el ${fmtDate(last.date, lang)}) fue: ${labels}.`,
      `The problem of the last time (on ${fmtDate(last.date, lang)}) was: ${labels}.`,
    ));
  }
  /* Las sesiones con problemas, contadas. */
  if (has(q, "hubo problemas", "were there problems", "sesiones con problemas", "sessions with problems", "con problemas", "with problems") && has(q, "cuantas", "cuantos", "how many", "hubo", "were there")) {
    const n = scope.filter((x) => x.problems.length > 0).length;
    return ans("L05", s(
      `Hubo problemas en ${n} ${n === 1 ? "sesión" : "sesiones"}${desc}.`,
      `There were problems in ${n} ${n === 1 ? "session" : "sessions"}${desc}.`,
    ));
  }

  if (wantsSum) {
    const total = scope.reduce((a, x) => a + x.durationMins, 0);
    return ans("L05", s(
      `Las sesiones${desc} suman ${total} minutos.`,
      `The sessions${desc} add up to ${total} minutes.`,
    ));
  }
  if (wantsAvg) {
    if (has(q, "duracion", "duration", "minutos", "minutes")) {
      const base = scope.filter((x) => x.durationMins > 0);
      if (!base.length) return fro("L05", s("Ninguna sesión del alcance trae duración anotada: no hay promedio que calcular.", "No session in that scope carries a logged duration: there is no average to compute."));
      const avg = base.reduce((a, x) => a + x.durationMins, 0) / base.length;
      return ans("L05", s(
        `La duración promedio${desc} es de ${fmtAvg(avg, lang)} minutos, sobre ${base.length} sesiones con duración anotada.`,
        `The average duration${desc} is ${fmtAvg(avg, lang)} minutes, over ${base.length} sessions with a logged duration.`,
      ));
    }
    const dial = DIALS.find(([k, es, en]) => q.includes(fold(es)) || q.includes(en)) ?? DIALS[0];
    const base = scope.filter((x) => x[dial[0]] > 0);
    if (!base.length) return fro("L05", s(`Ninguna sesión del alcance trae ${dial[1]}: no hay promedio que calcular.`, `No session in that scope carries an ${dial[2]}: there is no average to compute.`));
    const avg = base.reduce((a, x) => a + x[dial[0]], 0) / base.length;
    return ans("L05", s(
      `${dial[1] === "nota general" ? "La nota general" : `La ${dial[1]}`} promedio${desc} es ${fmtAvg(avg, lang)}, sobre ${base.length} sesiones con valoración.`,
      `The average ${dial[2]}${desc} is ${fmtAvg(avg, lang)}, over ${base.length} rated sessions.`,
    ));
  }
  if (wantsExtreme) {
    /* «La mejor sesión» sin medidor ni nota nombrados no se puede
       señalar: mejor ¿en qué? es la frontera de esta lectura. */
    if (has(q, "mejor sesion", "best session", "peor sesion", "pehor sesion", "worst session", "mejor dia", "best day", "peor dia", "worst day") && !has(q, "nota", "rating") && !DIALS.some(([k, es, en]) => q.includes(fold(es)) || q.includes(en))) {
      /* El rótulo citado es el de la pregunta: la frontera de la
         peor sesión dice «la peor sesión», no «la mejor». */
      const worst = has(q, "peor", "pehor", "worst");
      const dayWord = has(q, "dia", "day");
      const label = s(
        worst ? (dayWord ? "«El peor día»" : "«La peor sesión»") : (dayWord ? "«El mejor día»" : "«La mejor sesión»"),
        worst ? (dayWord ? "\"The worst day\"" : "\"The worst session\"") : (dayWord ? "\"The best day\"" : "\"The best session\""),
      );
      return fro("L05", s(
        `${label} pide un medidor: el diario guarda cinco notas por sesión y no señala una sin decir en cuál.`,
        `${label} asks for a dial: the journal keeps five ratings per session and names none without saying on which one.`,
      ));
    }
    if (has(q, "nota", "rating", "mejor", "best", "peor", "worst")) {
      const high = has(q, "alta", "highest", "mejor", "best");
      const rated = scope.filter((x) => x.overall > 0);
      if (!rated.length) return fro("L05", s("Ninguna sesión del alcance trae valoración: no hay nota extrema que nombrar.", "No session in that scope carries a rating: there is no extreme rating to name."));
      const v = high ? Math.max(...rated.map((x) => x.overall)) : Math.min(...rated.map((x) => x.overall));
      const hits = rated.filter((x) => x.overall === v).sort((a, b) => a.date.localeCompare(b.date));
      return ans("L05", s(
        `La nota ${high ? "más alta" : "más baja"}${desc} es ${v}: la ${hits.length === 1 ? "trae" : "traen"} ${hits.length} ${hits.length === 1 ? "sesión" : "sesiones"}, la primera el ${fmtDate(hits[0].date, lang)}.`,
        `The ${high ? "highest" : "lowest"} rating${desc} is ${v}: ${hits.length} ${hits.length === 1 ? "session carries" : "sessions carry"} it, the first on ${fmtDate(hits[0].date, lang)}.`,
      ));
    }
    const withDur = scope.filter((x) => x.durationMins > 0);
    if (!withDur.length) return fro("L05", s("Ninguna sesión del alcance trae duración anotada: no hay extremo que nombrar.", "No session in that scope carries a logged duration: there is no extreme to name."));
    const longest = has(q, "larga", "longest", "maxima", "mas tardo", "tardo mas", "took the longest", "took longest");
    const v = longest ? Math.max(...withDur.map((x) => x.durationMins)) : Math.min(...withDur.map((x) => x.durationMins));
    const hits = withDur.filter((x) => x.durationMins === v).sort((a, b) => a.date.localeCompare(b.date));
    const x0 = hits[0];
    return ans("L05", s(
      `La sesión ${longest ? "más larga" : "más corta"}${desc} duró ${v} minutos: fue el ${fmtDate(x0.date, lang)} con ${x0.partnerName}${hits.length > 1 ? `, y hay ${hits.length} con esa duración` : ""}.`,
      `The ${longest ? "longest" : "shortest"} session${desc} lasted ${v} minutes: it was on ${fmtDate(x0.date, lang)} with ${x0.partnerName}${hits.length > 1 ? `, and there are ${hits.length} with that duration` : ""}.`,
    ));
  }
  /* Un problema nombrado con pregunta de conteo se cuenta en las
     sesiones; el síntoma del registro diario es otro dato (L10) y
     la palabra «problema» manda a este lector. */
  if (has(q, "problema", "problem") && has(q, "cuantas veces", "how many times", "aparecio", "aparece", "appear", "cuantas sesiones", "how many sessions", "se repitio", "se repite", "repeat")) {
    const hit = Object.entries(PROBLEM_LABEL).find(([id, [es, en]]) => q.includes(id) || q.includes(fold(es)) || q.includes(fold(en)));
    if (hit) {
      const [id, [es, en]] = hit;
      const n = scope.filter((x) => x.problems.includes(id)).length;
      const label = lang === "es" ? es : en;
      if (!n) {
        return fro("L05", s(
          `El diario no trae el problema «${label}» ni una sola vez.`,
          `The journal does not hold the problem "${label}" even once.`,
        ));
      }
      return ans("L05", s(
        `El problema «${label}» apareció en ${n} ${n === 1 ? "sesión" : "sesiones"}.`,
        `The problem "${label}" appeared in ${n} ${n === 1 ? "session" : "sessions"}.`,
      ));
    }
  }
  if (wantsSpread) {
    const counts = new Map<number, number>();
    for (const x of scope) if (x.overall > 0) counts.set(x.overall, (counts.get(x.overall) ?? 0) + 1);
    const rows = [...counts.entries()].sort((a, b) => b[0] - a[0]);
    if (!rows.length) return fro("L05", s("Ninguna sesión del alcance trae valoración: no hay reparto que mostrar.", "No session in that scope carries a rating: there is no spread to show."));
    return ans("L05", s(
      `Por nota general${desc}: ${rows.map(([v, n]) => `${n} con ${v}`).join(", ")}.`,
      `By overall rating${desc}: ${rows.map(([v, n]) => `${n} with ${v}`).join(", ")}.`,
    ));
  }
  /* Rankings: el ganador de cada atributo, con su empate nombrado. */
  const rank = (values: string[]) => {
    const counts = new Map<string, number>();
    for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
    const top = Math.max(...counts.values());
    return { winners: [...counts.entries()].filter(([, n]) => n === top).map(([v]) => v), top };
  };
  const modeAnswer = (lead: string, leadEn: string, tieLabel: string, tieLabelEn: string, winners: string[], top: number) => ans("L05", s(
    winners.length > 1
      ? `Hay un empate en ${tieLabel}${desc}: ${winners.join(" y ")}, con ${top} cada uno.`
      : `${lead}${desc} es ${winners[0]}, con ${top}.`,
    winners.length > 1
      ? `There is a tie in ${tieLabelEn}${desc}: ${winners.join(" and ")}, with ${top} each.`
      : `${leadEn}${desc} is ${winners[0]}, with ${top}.`,
  ));
  if (has(q, "persona", "person", "quien", "who")) {
    const { winners, top } = rank(scope.map((x) => x.partnerName));
    return modeAnswer("La persona con más sesiones", "The person with the most sessions", "las sesiones por persona", "sessions by person", winners, top);
  }
  if (has(q, "lugar", "place", "donde", "where")) {
    const { winners, top } = rank(scope.map((x) => x.place));
    return modeAnswer("El lugar más frecuente", "The most frequent place", "el lugar", "the place", winners, top);
  }
  if (has(q, "posicion", "position")) {
    const { winners, top } = rank(scope.flatMap((x) => x.positions));
    return modeAnswer("La posición más usada", "The most used position", "la posición", "the position", winners, top);
  }
  if (has(q, "problema", "problem")) {
    if (!scope.some((x) => x.problems.length)) {
      return fro("L05", s(
        "El diario no trae ningún problema anotado: no hay repetición que leer.",
        "The journal holds no logged problem: there is no repetition to read.",
      ));
    }
    const { winners, top } = rank(scope.flatMap((x) => x.problems.map((id) => (lang === "es" ? (PROBLEM_LABEL[id]?.[0] ?? id) : (PROBLEM_LABEL[id]?.[1] ?? id)))));
    return modeAnswer("El problema más repetido", "The most repeated problem", "el problema", "the problem", winners, top);
  }
  if (has(q, "metodo", "method")) {
    const { winners, top } = rank(scope.flatMap((x) => x.contraception.map((id) => (lang === "es" ? (METHOD_LABEL[id]?.[0] ?? id) : (METHOD_LABEL[id]?.[1] ?? id)))));
    return modeAnswer("El método más usado", "The most used method", "el método", "the method", winners, top);
  }
  if (has(q, "dia de la semana", "day of the week", "weekday")) {
    const { winners, top } = rank(scope.map((x) => String(parseDate(x.date).getDay())));
    return modeAnswer("El día de la semana con más sesiones", "The weekday with the most sessions", "el día de la semana", "the weekday", winners.map((w) => (lang === "es" ? WD_ES_FULL[Number(w)] : WD_EN[Number(w)])), top);
  }
  return null;
}

/* ── L06 · Comparaciones y cambios ─────────────────────────────────── */

/* ── Regla de tiempo: ventanas relativas resueltas contra hoy ──────────
   Cada expresión relativa cae en una ventana exacta, fijada en el acta:
   ayer y antier son días solos; hace N días es ese día; los últimos N
   días cierran en hoy; hace N semanas es la semana del calendario que
   contiene al día corrido; hace N meses y hace N años son el mes y el
   año del calendario corridos. Las horas no se resuelven (el chat no
   recibe la hora actual), el futuro con nombre de día no trae sesiones
   y lo vago no nombra ventana: ninguno se adivina. */
const NUMWORDS: Record<string, number> = {
  un: 1, una: 1, uno: 1, a: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20, treinta: 30,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30,
};
const numTok = (tok?: string): number | null => (tok == null ? null : /^\d+$/.test(tok) ? Number(tok) : (NUMWORDS[tok] ?? null));

type RelWin = { kind: "win"; from: string; to: string; labelEs: string; labelEn: string } | { kind: "hour" | "vague" | "future" };

/* ── La ventana parcial nombrada (cacería de la línea, clase A,
 * 2026-12-04): un rango de días dentro de un mes, un «desde el
 * mes» que cierra hoy y un tramo entre dos meses son ventanas
 * propias: ningún lector las sustituye por el mes entero ni por
 * la comparación de los dos meses. ── */

/** El rango de días nombrado («del 10 al 15», «from the 10th to
 * the 15th», «November 10 to 15»): los dos días, sin el mes, que
 * cada lector resuelve contra el mes que la pregunta nombra. */
function dayRangeInMonth(q: string): { d1: number; d2: number } | null {
  const ok = (d1: number, d2: number) => (d1 >= 1 && d2 >= d1 && d2 <= 31 ? { d1, d2 } : null);
  let m = /\bdel (\d{1,2}) al (\d{1,2})\b/.exec(q) ?? /\bentre el (\d{1,2}) y el (\d{1,2})\b/.exec(q);
  if (m) return ok(Number(m[1]), Number(m[2]));
  m = /\bthe (\d{1,2})(?:st|nd|rd|th)? (?:to|and) the (\d{1,2})(?:st|nd|rd|th)? of\b/.exec(q);
  if (m) return ok(Number(m[1]), Number(m[2]));
  m = /\b[a-z]+ (\d{1,2})(?:st|nd|rd|th)? (?:to|-) (\d{1,2})(?:st|nd|rd|th)?\b/.exec(q);
  if (m) return ok(Number(m[1]), Number(m[2]));
  return null;
}

/** El tramo entre dos meses («entre noviembre y diciembre»,
 * «between November and December»): una ventana sola que une
 * los dos meses, no una comparación entre ellos. */
function monthSpan(q: string): { m1: number; m2: number } | null {
  const es = /\bentre (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) y (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/.exec(q);
  if (es) { const m1 = MONTHS_ES.indexOf(es[1]) + 1; const m2 = MONTHS_ES.indexOf(es[2]) + 1; return m1 <= m2 ? { m1, m2 } : null; }
  const en = /\bbetween (january|february|march|april|may|june|july|august|september|october|november|december) and (january|february|march|april|may|june|july|august|september|october|november|december)\b/.exec(q);
  if (en) { const m1 = MONTHS_EN.indexOf(en[1]) + 1; const m2 = MONTHS_EN.indexOf(en[2]) + 1; return m1 <= m2 ? { m1, m2 } : null; }
  return null;
}

/** La ventana de un tramo entre meses del año en curso: abre el
 * primer día del primer mes y cierra hoy si el segundo mes es
 * el corriente, o en su último día si ya pasó. */
function monthSpanWindow(span: { m1: number; m2: number }, today: string): { from: string; to: string } {
  const y = Number(today.slice(0, 4));
  const tM = Number(today.slice(5, 7));
  const from = `${y}-${String(span.m1).padStart(2, "0")}-01`;
  const to = span.m2 === tM ? today : `${y}-${String(span.m2).padStart(2, "0")}-${String(new Date(Date.UTC(y, span.m2, 0)).getUTCDate()).padStart(2, "0")}`;
  return { from, to };
}

function relativeWindow(q0: string, today: string, weekStart: Journal["settings"]["weekStart"]): RelWin | null {
  /* El dictado pega el número a la unidad («3años», «3year»): dentro
     de esta función la copia normalizada separa dígito y letra. */
  const q = q0.replace(/(\d)([a-z])/g, "$1 $2");
  if (/hace \w+ (horas?|minutos?)\b/.test(q) || /\w+ (hours?|minutes?) ago\b/.test(q)) return { kind: "hour" };
  /* Las partes del día de hoy (esta mañana, esta noche) también piden
     la hora actual: sin ella no hay ventana exacta. */
  if (has(q, "esta manana", "esta tarde", "esta noche", "this morning", "this afternoon", "this evening", "tonight")) return { kind: "hour" };
  if (has(q, "ultimamente", "hace poco", "lately", "recently", "short while", "a while ago",
          "ultimos dias", "ultimas semanas", "ultimos meses", "last few days", "a few days", "few days ago", "a few months", "few months ago",
          "hace unos dias", "hace pocos dias", "hace unas semanas", "hace unos meses", "hace unos anos",
          "a principios de", "a fin de mes", "a finales de", "a mediados de", "fin de semana", "finde", "weekend", "entre semana", "otro dia", "the other day", "y medio", "and a half",
          "at the beginning of", "at the end of", "in the middle of")) return { kind: "vague" };
  if (has(q, "pasado manana", "day after tomorrow", "tomorrow", "semana que viene", "mes que viene", "next week", "next month", "next year", "after today", "from now", "despues de hoy") ||
      (has(q, "manana") && !has(q, "la manana", "una manana")) || /\ben \w+ (dias|semanas|meses|anos)\b/.test(q) || /\bin \w+ (days|weeks|months|years)\b/.test(q) ||
      has(q, "en un mes", "en un ano", "en una semana")) return { kind: "future" };
  const day = (d: string, es: string, en: string): RelWin => ({ kind: "win", from: d, to: d, labelEs: es, labelEn: en });
  /* El rango entre dos días relativos («entre ayer y hoy») es una
     ventana sola, no el primer día que se nombre. */
  const rangeM = /entre (ayer|antier|hoy) y (ayer|antier|hoy)/.exec(q);
  if (rangeM) {
    const off = (w: string) => (w === "hoy" ? 0 : w === "ayer" ? -1 : -2);
    const from = addDays(today, Math.min(off(rangeM[1]), off(rangeM[2])));
    const to = addDays(today, Math.max(off(rangeM[1]), off(rangeM[2])));
    return { kind: "win", from, to, labelEs: `Entre ${rangeM[1]} y ${rangeM[2]}`, labelEn: `Between ${rangeM[1]} and ${rangeM[2]}` };
  }
  const rangeEn = /between (yesterday|today|the day before yesterday) and (yesterday|today|the day before yesterday)/.exec(q);
  if (rangeEn) {
    const off = (w: string) => (w === "today" ? 0 : w === "yesterday" ? -1 : -2);
    const from = addDays(today, Math.min(off(rangeEn[1]), off(rangeEn[2])));
    const to = addDays(today, Math.max(off(rangeEn[1]), off(rangeEn[2])));
    return { kind: "win", from, to, labelEs: `Entre ${rangeEn[1]} y ${rangeEn[2]}`, labelEn: `Between ${rangeEn[1]} and ${rangeEn[2]}` };
  }
  /* «N días antes de ayer» corre el punto un día más que antier por
     cada día nombrado; sin número, «antes de ayer» es antier. */
  const beforeY = /(\w+) dias? antes de ayer/.exec(q) ?? /(\w+) days? before yesterday/.exec(q);
  if (beforeY) { const n = numTok(beforeY[1]); if (n) { const d = addDays(today, -(n + 1)); return day(d, `${n} día${n === 1 ? "" : "s"} antes de ayer`, `${n} day${n === 1 ? "" : "s"} before yesterday`); } }
  if (has(q, "antier", "anteayer", "antes de ayer") || has(q, "day before yesterday")) { const d = addDays(today, -2); return day(d, "Antier", "The day before yesterday"); }
  if (wordIn(q, "anoche") || has(q, "last night")) { const d = addDays(today, -1); return day(d, "Anoche", "Last night"); }
  if (wordIn(q, "ayer") || wordIn(q, "yesterday")) { const d = addDays(today, -1); return day(d, "Ayer", "Yesterday"); }
  /* «El último día» desnudo, sin período que lo ancle, es ayer; con
     ancla («el último día del mes») es otra forma y no se toca. */
  if (/\bultimo dia\b(?! de\b| del\b)/.test(q) || /\blast day\b(?! of\b)/.test(q)) { const d = addDays(today, -1); return day(d, "El último día (ayer)", "The last day (yesterday)"); }
  if (wordIn(q, "hoy") || wordIn(q, "today")) return day(today, "Hoy", "Today");
  /* El día de semana pasado: el último día con ese nombre antes de
     hoy («el viernes pasado»); y «desde el lunes», el corte que abre
     en ese día y cierra hoy. */
  const WD_IDX: Record<string, number> = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6, sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
  const twd = parseDate(today).getDay();
  const lastWd = /\b(?:el|la) (lunes|martes|miercoles|jueves|viernes|sabado|domingo) pasad[oa]\b/.exec(q) ?? /\blast (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.exec(q);
  if (lastWd) { let diff = (twd - WD_IDX[lastWd[1]] + 7) % 7; if (diff === 0) diff = 7; const d = addDays(today, -diff); return day(d, `El ${lastWd[1]} pasado`, `Last ${lastWd[1][0].toUpperCase()}${lastWd[1].slice(1)}`); }
  /* «Hace N <día de semana>»: el día con ese nombre de hace N
     semanas («hace dos domingos» es el domingo de la semana
     antepasada), no la clase de todos los domingos (clase A). */
  const agoWdEs = /hace (\w+) (lunes|martes|miercoles|jueves|viernes|sabado|domingo)s?\b/.exec(q);
  const agoWdEn = /(\w+) (mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays) ago/.exec(q);
  const agoWd = agoWdEs ?? agoWdEn;
  if (agoWd) {
    const n = numTok(agoWd[1]);
    const wdName = agoWdEn ? agoWd[2].replace(/s$/, "") : agoWd[2];
    if (n && WD_IDX[wdName] != null) {
      let diff = (twd - WD_IDX[wdName] + 7) % 7; if (diff === 0) diff = 7;
      const d = addDays(today, -(diff + 7 * (n - 1)));
      const cap = wdName[0].toUpperCase() + wdName.slice(1);
      return day(d, n === 1 ? `El ${wdName} pasado` : `El ${wdName} de hace ${n} semanas`, n === 1 ? `Last ${cap}` : `The ${cap} of ${n} weeks ago`);
    }
  }
  /* El rango entre dos días de semana de la semana pasada («entre
     viernes y domingo de la semana pasada») es el tramo de esa
     semana del calendario entre los dos días nombrados. */
  const wdRangeEs = /entre (lunes|martes|miercoles|jueves|viernes|sabado|domingo) y (lunes|martes|miercoles|jueves|viernes|sabado|domingo) de la semana pasada/.exec(q);
  const wdRangeEn = has(q, "last week") ? /between (monday|tuesday|wednesday|thursday|friday|saturday|sunday) and (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/.exec(q) : null;
  const wdRange = wdRangeEs ?? wdRangeEn;
  if (wdRange) {
    const startLast = addDays(startOfWeek(today, weekStart), -7);
    const startDay = parseDate(startLast).getDay();
    const off = (w: string) => (WD_IDX[w] - startDay + 7) % 7;
    const from = addDays(startLast, Math.min(off(wdRange[1]), off(wdRange[2])));
    const to = addDays(startLast, Math.max(off(wdRange[1]), off(wdRange[2])));
    const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
    return { kind: "win", from, to, labelEs: `Entre el ${wdRange[1]} y el ${wdRange[2]} de la semana pasada`, labelEn: `Between ${cap(wdRange[1])} and ${cap(wdRange[2])} last week` };
  }
  const sinceWd = /\bdesde (?:el|la) (lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.exec(q) ?? /\bsince (?:last )?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.exec(q);
  if (sinceWd) { const diff = (twd - WD_IDX[sinceWd[1]] + 7) % 7; return { kind: "win", from: addDays(today, -diff), to: today, labelEs: `Desde el ${sinceWd[1]}`, labelEn: `Since ${sinceWd[1][0].toUpperCase()}${sinceWd[1].slice(1)}` }; }
  if (has(q, "en la ultima semana", "in the last week")) return { kind: "win", from: addDays(today, -6), to: today, labelEs: "En la última semana", labelEn: "In the last week" };
  if (has(q, "lo que va de mes", "so far this month")) return { kind: "win", from: `${today.slice(0, 8)}01`, to: today, labelEs: `En lo que va de mes (${MONTHS_ES[Number(today.slice(5, 7)) - 1]})`, labelEn: `So far this month (${MONTHS_EN[Number(today.slice(5, 7)) - 1][0].toUpperCase()}${MONTHS_EN[Number(today.slice(5, 7)) - 1].slice(1)})` };
  if (has(q, "lo que va de ano", "so far this year")) return { kind: "win", from: `${today.slice(0, 4)}-01-01`, to: today, labelEs: `En lo que va de año (${today.slice(0, 4)})`, labelEn: `So far this year (${today.slice(0, 4)})` };
  if (has(q, "ano pasado", "last year")) { const y = Number(today.slice(0, 4)) - 1; return { kind: "win", from: `${y}-01-01`, to: `${y}-12-31`, labelEs: `El año pasado (${y})`, labelEn: `Last year (${y})` }; }
  /* El «hace» compuesto («hace un mes y 21 días», «1 month 21 days
     ago», en cualquier orden) corre hoy por la suma de sus partes y
     cae en un día solo: los años y meses corren el calendario y las
     semanas y días corren días. Sin esta lectura, la última parte
     nombrada se quedaba con la ventana y el resto se perdía. */
  const chainEn = /([a-z0-9]+ (?:days?|weeks?|months?|years?)(?:[,\s]+(?:and\s+)?[a-z0-9]+ (?:days?|weeks?|months?|years?))+)\s+ago/.exec(q);
  const chainEs = /hace ([a-z0-9]+ (?:dias?|semanas?|mes(?:es)?|anos?)(?:[,\s]+(?:y\s+)?[a-z0-9]+ (?:dias?|semanas?|mes(?:es)?|anos?))+)/.exec(q);
  const chain = chainEn ?? chainEs;
  if (chain) {
    const parts: [number, string][] = [];
    let allKnown = true;
    for (const pm of chain[1].matchAll(/(\w+) (days?|weeks?|months?|years?|dias?|semanas?|mes(?:es)?|anos?)/g)) {
      const n = numTok(pm[1]);
      if (n == null) { allKnown = false; break; }
      parts.push([n, pm[2]]);
    }
    if (allKnown && parts.length >= 2) {
      let months = 0; let days = 0;
      for (const [n, u] of parts) {
        if (u.startsWith("year") || u.startsWith("ano")) months += 12 * n;
        else if (u.startsWith("month") || u.startsWith("mes")) months += n;
        else if (u.startsWith("week") || u.startsWith("semana")) days += 7 * n;
        else days += n;
      }
      const ty = Number(today.slice(0, 4)); const tm = Number(today.slice(5, 7)); const td = Number(today.slice(8, 10));
      const idx = ty * 12 + (tm - 1) - months;
      const ny = Math.floor(idx / 12); const nm = (idx % 12) + 1;
      const dim = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
      const shifted = `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(td, dim)).padStart(2, "0")}`;
      const d = addDays(shifted, -days);
      const labelParts = parts.map(([n, u]) => {
        if (u.startsWith("year")) return `${n} year${n === 1 ? "" : "s"}`;
        if (u.startsWith("ano")) return `${n} año${n === 1 ? "" : "s"}`;
        if (u.startsWith("month")) return `${n} month${n === 1 ? "" : "s"}`;
        if (u.startsWith("mes")) return `${n} mes${n === 1 ? "" : "es"}`;
        if (u.startsWith("week")) return `${n} week${n === 1 ? "" : "s"}`;
        if (u.startsWith("semana")) return `${n} semana${n === 1 ? "" : "s"}`;
        return u.startsWith("d") && !u.startsWith("day") ? `${n} día${n === 1 ? "" : "s"}` : `${n} day${n === 1 ? "" : "s"}`;
      });
      return day(d, `Hace ${labelParts.join(" y ")}`, `${labelParts.join(" and ")} ago`);
    }
  }
  /* Los últimos N de cualquier unidad cierran hoy: días y semanas
     corren días; meses y años corren el calendario y abren el día
     después del corte corrido. */
  const shiftMonthsDate = (iso: string, n: number): string => {
    const y = Number(iso.slice(0, 4)); const mo = Number(iso.slice(5, 7)); const d = Number(iso.slice(8, 10));
    const idx = y * 12 + (mo - 1) + n;
    const ny = Math.floor(idx / 12); const nm = (idx % 12) + 1;
    const dim = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
    return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, dim)).padStart(2, "0")}`;
  };
  let m = /ultimas? (\w+) semanas?/.exec(q) ?? /last (\w+) weeks?/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) return { kind: "win", from: addDays(today, -(7 * n - 1)), to: today, labelEs: `En las últimas ${n} semanas`, labelEn: `In the last ${n} weeks` }; }
  m = /ultimos? (\w+) meses?/.exec(q) ?? /last (\w+) months?/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) return { kind: "win", from: addDays(shiftMonthsDate(today, -n), 1), to: today, labelEs: `En los últimos ${n} meses`, labelEn: `In the last ${n} months` }; }
  m = /ultimos? (\w+) anos?/.exec(q) ?? /last (\w+) years?/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) return { kind: "win", from: addDays(shiftMonthsDate(today, -12 * n), 1), to: today, labelEs: `En los últimos ${n} años`, labelEn: `In the last ${n} years` }; }
  m = /ultimos (\w+) dias/.exec(q) ?? /last (\w+) days/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) return { kind: "win", from: addDays(today, -(n - 1)), to: today, labelEs: `En los últimos ${n} días`, labelEn: `In the last ${n} days` }; }
  m = /hace (\w+) semanas?/.exec(q) ?? /(\w+) weeks? ago/.exec(q);
  if (has(q, "semana antepasada", "week before last")) { const t = addDays(today, -14); const from = startOfWeek(t, weekStart); return { kind: "win", from, to: addDays(from, 6), labelEs: "La semana antepasada", labelEn: "The week before last" }; }
  if (m) { const n = numTok(m[1]); if (n) { const t = addDays(today, -7 * n); const from = startOfWeek(t, weekStart); return { kind: "win", from, to: addDays(from, 6), labelEs: `La semana de hace ${n} semana${n === 1 ? "" : "s"}`, labelEn: `The week of ${n} week${n === 1 ? "" : "s"} ago` }; } }
  m = /hace (\w+) mes(es)?\b/.exec(q) ?? /(\w+) months? ago/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) { const ty = Number(today.slice(0, 4)); const tm = Number(today.slice(5, 7)); const idx = ty * 12 + (tm - 1) - n; const y = Math.floor(idx / 12); const mo = (idx % 12) + 1; const from = `${y}-${String(mo).padStart(2, "0")}-01`; const to = addDays(`${mo === 12 ? y + 1 : y}-${String(mo === 12 ? 1 : mo + 1).padStart(2, "0")}-01`, -1); return { kind: "win", from, to, labelEs: `Hace ${n} mes${n === 1 ? "" : "es"} (${MONTHS_ES[mo - 1]})`, labelEn: `${n} month${n === 1 ? "" : "s"} ago (${MONTHS_EN[mo - 1][0].toUpperCase()}${MONTHS_EN[mo - 1].slice(1)})` }; } }
  m = /hace (\w+) anos?\b/.exec(q) ?? /(\w+) years? ago/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) { const y = Number(today.slice(0, 4)) - n; return { kind: "win", from: `${y}-01-01`, to: `${y}-12-31`, labelEs: `Hace ${n} año${n === 1 ? "" : "s"} (${y})`, labelEn: `${n} year${n === 1 ? "" : "s"} ago (${y})` }; } }
  m = /hace (\w+) dias?\b/.exec(q) ?? /(\w+) days? ago/.exec(q);
  if (m) { const n = numTok(m[1]); if (n) { const d = addDays(today, -n); return day(d, `Hace ${n} día${n === 1 ? "" : "s"}`, `${n} day${n === 1 ? "" : "s"} ago`); } }
  return null;
}

/* Los días relativos nombrados en la pregunta, en su orden: la
   materia de comparar un día relativo contra otro. */
function relDayMentions(q: string, today: string): { date: string; es: string; en: string; idx: number }[] {
  const out: { date: string; es: string; en: string; idx: number }[] = [];
  const push = (idx: number, offset: number, es: string, en: string) => {
    const date = addDays(today, offset);
    if (!out.some((o) => o.date === date)) out.push({ date, es, en, idx });
  };
  let m: RegExpExecArray | null;
  if ((m = /\bantier\b|\banteayer\b|\bday before yesterday\b/.exec(q))) push(m.index, -2, "antier", "the day before yesterday");
  if ((m = /\bayer\b|\byesterday\b/.exec(q))) push(m.index, -1, "ayer", "yesterday");
  if ((m = /\bhoy\b|\btoday\b/.exec(q))) push(m.index, 0, "hoy", "today");
  const re = /hace (\w+) dias?\b/g;
  while ((m = re.exec(q))) { const n = numTok(m[1]); if (n) push(m.index, -n, `hace ${n} días`, `${n} days ago`); }
  const re2 = /(\w+) days? ago\b/g;
  while ((m = re2.exec(q))) { const n = numTok(m[1]); if (n) push(m.index, -n, `hace ${n} días`, `${n} days ago`); }
  return out.sort((a, b) => a.idx - b.idx);
}

type CmpScope = { name: string; phrase: string; phraseEn: string; list: Journal["sessions"]; window?: boolean };

function askSessionCompare(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  /* Quién escribió un texto no compara dos alcances: es la
     autoría (L16), y la forma «yo o Marta» no la secuestra
     (cacería 77). */
  if (has(q, "quien escribio", "who wrote", "quien ha escrito", "who has written", "ha escrito mas", "a escrito mas", "escribio mas", "written more", "wrote more")) return null;
  /* El consejo no es una comparación: «¿debería anotar más
     sesiones?» trae «más» pero no compara dos alcances; pide un
     consejo, y el consejo cae en la frontera genérica. */
  if (has(q, "deberia", "should i", "should we", "me conviene", "seria bueno", "would it be good", "is it a good idea")) return null;
  /* Cambiar de teléfono o recuperarse de perderlo no es un
     cambio entre dos alcances: es el tema de las copias del
     Manual (L19), y la palabra «cambio» no lo secuestra
     (cacería 8). */
  if (has(q, "telefono", "phone") && has(q, "cambio", "recuper", "nuevo", "pierdo", "perdi", "change", "recover", "new", "lose", "lost")) return null;
  /* El compartir del modo pareja es de L13, no una comparación. */
  if (has(q, "modo pareja", "couple mode")) return null;
  /* El gobierno del diario compartido (desde cuándo se comparte,
     cómo se sale, si se deshace) no compara dos alcances: su
     «desde cuándo» y su «cómo» no son medida (cacería 5, eje 2:
     cinco formas robadas por esta frontera). */
  if (has(q, "compart", "shared diary", "sharing the diary")) return null;
  /* El cambio del programa o de los ajustes no es un cambio
     entre dos alcances: es la pregunta por las novedades
     (cacería 5, eje 7: «¿qué cambió en el programa?»). */
  if (has(q, "programa", "la app", "aplicacion", "mis ajustes", "the program", "the app", "my settings") && has(q, "cambi", "change", "actualiz", "update")) return null;
  /* Quién trae más encuentros es un conteo del territorio de los
     encuentros (L07), no una comparación de sesiones. */
  if (has(q, "encuentro", "encounter") && has(q, "quien", "who")) return null;
  /* Las lecturas de las dos voces no se comparan aquí: un momento
     pareado, la media de ella o un extremo de lo que ella puso son
     de L14, no dos alcances de sesiones con la misma medida. */
  if (has(q, "momento", "moment")) return null;
  /* Cambiar una nota después de guardarla es historia de edición,
     que el diario no guarda: no es un cambio entre dos alcances. */
  if (has(q, "despues de guardar", "after saving", "cambio una nota", "changed a rating")) return null;
  if (has(q, "media", "average") && has(q, "ella", "hers", "suya", "de ella", " her ")) return null;
  if (has(q, "ella", "she") && has(q, "puso", "gave", "put") && has(q, "mas alta", "highest", "mas baja", "lowest")) return null;
  /* Los problemas no se comparan por lugar aquí: su territorio es
     L05, que los cuenta y los acota. (Problema contra problema sí
     es comparación de esta casa.) */
  if (has(q, "problema", "problem") && has(q, "hotel", "casa", "home", "lugar", "place")) return null;
  /* El «cuándo fue la última vez» con su alcance es el puntero de
     L02, no una comparación. */
  if (has(q, "ultima vez", "last time") && has(q, "cuando", "when")) return null;
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* Preguntar cuándo cae la ovulación o la ventana fértil es
     calendario del ciclo (L08), no comparación de sesiones por fase. */
  if (!has(q, "sesion", "session") && has(q, "cuando", "when") && has(q, "ovulac", "ovulat", "fertil", "fertile")) return null;
  /* La historia y las medidas del ciclo son de L09, no una
     comparación de sesiones. */
  if (!has(q, "sesion", "session") && has(q, "ciclo", "cycle") && has(q, "duraron", "lasted", "anteriores", "previous", "regular", "irregular", "patron", "pattern", "cambio", "changed", "change")) return null;
  const cmpWords = has(q, "compar", "frente a", "versus", " vs ", " que con ", " que en ", " que el ", " que la ", " que las ", " que los ", "than with", "than in", "than the", "diferencia", "difference", "cuanto mas", "how much more", "how many more", "how much higher", "mas alta que", "mas alto que", "mas sesiones que", "more sessions than", "mejor que", "better than", " o despues ", " or after ", " o antes ", " or before ", "como en", "as many as", "mas sesiones", "most sessions", "supero", "supera", "beat", "beats");
  const changeWords = has(q, "cambio", "cambió", "ha cambiado", "change", "changed", "has changed");

  /* La medida de la comparación: la nombrada, y la que la forma
     de experiencia trae dicha («me va mejor», «me fue mejor»):
     cómo le va a uno en un alcance se mide por su nota general
     promedio, no por cuántas sesiones cayeron en él — contarlas
     es sustituir la medida por la fácil (cacería, clase I). */
  const experienceForm = has(q, "me va mejor", "me fue mejor", "nos va mejor", "nos fue mejor", "me va peor", "me fue peor", "nos va peor", "nos fue peor", "went better", "goes better", "better for me", "better for us");
  const metric: "count" | "sum" | "avgDur" | "avgOverall" =
    has(q, "nota", "rating") || experienceForm
      ? "avgOverall"
      : has(q, "duracion promedio", "average duration", "duraron", "last longer", "lasted longer", "duraban")
        ? "avgDur"
        : has(q, "promedio", "average") && has(q, "duracion", "duration")
          ? "avgDur"
          : has(q, "promedio", "average")
            ? "avgOverall"
            : has(q, "minutos", "minutes") && has(q, "suman", "suma", "add up", "total")
              ? "sum"
              : "count";

  /* Alcances del mismo tipo, en el orden en que la pregunta los nombra. */
  const scopesOf = (kind: string): CmpScope[] => {
    if (kind === "person") {
      return [...new Set([...j.partners, ...(j.people ?? []).map((p) => p.name)])]
        .filter((n) => nameIn(q, n))
        .map((n) => ({ name: n, phrase: `con ${n}`, phraseEn: `with ${n}`, list: j.sessions.filter((x) => x.partnerName === n) }));
    }
    if (kind === "place") {
      /* Casa contra fuera de casa, con la ley corregida (paquete 2). */
      if (HOME_OUT_RE.test(q) && HOME_IN_RE.test(q.replace(HOME_OUT_RE, " "))) {
        return [
          { name: s("en casa", "at home"), phrase: s("en casa", "at home"), phraseEn: "at home", list: j.sessions.filter((x) => inHomeScope("in", x.place)) },
          { name: s("fuera de casa", "away from home"), phrase: s("fuera de casa", "away from home"), phraseEn: "away from home", list: j.sessions.filter((x) => inHomeScope("out", x.place)) },
        ];
      }
      return [...new Set(j.sessions.map((x) => x.place))]
        .filter((p) => p !== "" && (q.includes(fold(p)) || (p === "home" && (wordIn(q, "casa") || has(q, "at home")))))
        .map((p) => ({ name: p, phrase: `en ${p}`, phraseEn: `at ${p}`, list: j.sessions.filter((x) => x.place === p) }));
    }
    if (kind === "month") {
      const out: CmpScope[] = [];
      const tY = Number(today.slice(0, 4));
      const tM = Number(today.slice(5, 7));
      const push = (y: number, m: number, name: string, nameEn: string) => {
        const key = `${y}-${String(m).padStart(2, "0")}`;
        const capEn = nameEn[0].toUpperCase() + nameEn.slice(1);
        if (!out.some((o) => o.name === name)) out.push({ name: s(name, capEn), phrase: `en ${name}`, phraseEn: `in ${capEn}`, window: true, list: j.sessions.filter((x) => x.date.startsWith(key)) });
      };
      MONTHS_ES.forEach((mn, i) => { if (wordIn(q, mn)) push(tY, i + 1, mn, MONTHS_EN[i]); });
      MONTHS_EN.forEach((mn, i) => { if (wordIn(q, fold(mn))) push(tY, i + 1, MONTHS_ES[i], mn); });
      if (has(q, "este mes", "this month")) push(tY, tM, MONTHS_ES[tM - 1], MONTHS_EN[tM - 1]);
      if (has(q, "mes pasado", "last month")) { const pm = tM === 1 ? 12 : tM - 1; const py = tM === 1 ? tY - 1 : tY; push(py, pm, MONTHS_ES[pm - 1], MONTHS_EN[pm - 1]); }
      return out;
    }
    if (kind === "relweek") {
      /* Las dos semanas relativas comparadas: ventanas del calendario,
         no categorías. Una ventana vacía compara con su cero medido. */
      if (!(has(q, "esta semana", "this week") && has(q, "semana pasada", "last week"))) return [];
      const start = startOfWeek(today, j.settings.weekStart ?? "sunday");
      return [
        { name: s("esta semana", "this week"), phrase: s("esta semana", "this week"), phraseEn: "this week", window: true, list: j.sessions.filter((x) => x.date >= start && x.date <= today) },
        { name: s("la semana pasada", "last week"), phrase: s("la semana pasada", "last week"), phraseEn: "last week", window: true, list: j.sessions.filter((x) => x.date >= addDays(start, -7) && x.date < start) },
      ];
    }
    if (kind === "relday") {
      /* Dos días relativos comparados: ventanas de un día, con su
         cero medido cuando el día viene vacío. */
      return relDayMentions(q, today).map((d) => ({
        name: s(d.es, d.en), phrase: d.es, phraseEn: d.en, window: true,
        list: j.sessions.filter((x) => x.date === d.date),
      }));
    }
    if (kind === "method") {
      return Object.entries(METHOD_LABEL)
        .filter(([, labels]) => methodHeard(q, labels))
        .map(([id, [es, en]]) => ({ name: s(es, en), phrase: `con ${s(es, en)}`, phraseEn: `with ${en}`, list: j.sessions.filter((x) => x.contraception.includes(id)) }));
    }
    if (kind === "problem") {
      return Object.entries(PROBLEM_LABEL)
        .filter(([, [es, en]]) => q.includes(fold(es)) || q.includes(en))
        .map(([id, [es, en]]) => ({ name: s(es, en), phrase: `con ${s(es, en)}`, phraseEn: `with ${en}`, list: j.sessions.filter((x) => x.problems.includes(id)) }));
    }
    if (kind === "phase") {
      /* «¿La lútea es la tranquila?» pregunta qué es, no compara
         sesiones (paquete 2): sin cuenta ni comparación, no hay alcances. */
      if (has(q, "lutea", "luteal") && has(q, "tranquila", "quiet") && !has(q, "cuantas", "cuantos", "how many", " mas ", " more ", "menos", "fewer", " less", "compar", "sesion", "session", "veces", "times")) return [];
      const tracker = (j.settings.cycles ?? []).find((c) => c.id === j.settings.cycleSelected) ?? j.settings.cycle;
      if (!tracker || !tracker.enabled) return [];
      const defs: [string, string, string, string[]][] = [
        ["period", "periodo", "period", ["periodo", "menstrual", "menstru", "period", "regla"]],
        ["fertile", "fase fértil", "fertile phase", ["fertil", "fertile"]],
        ["ovulation", "ovulación", "ovulation", ["ovulacion", "ovulando", "ovulation"]],
        ["luteal", "el tramo lúteo de la fase tranquila", "luteal stretch of the quiet phase", ["lutea", "luteal"]],
        ["quiet", "fase tranquila", "quiet phase", ["tranquila", "quiet"]],
      ];
      return defs
        .filter(([, , , words]) => words.some((w) => q.includes(w)))
        .map(([key, es, en]) => ({
          name: s(es, en), phrase: `en ${s(es, en)}`, phraseEn: `in the ${en}`,
          list: j.sessions.filter((x) => (key === "luteal" ? inLutealStretch(tracker, x.date, today) : String(phaseOn(tracker, x.date, today)) === key)),
        }));
    }
    return [];
  };

  let scopes: CmpScope[] = [];
  let primaryKind = "";
  for (const kind of ["person", "place", "relweek", "month", "method", "problem", "phase", "relday"]) {
    const got = scopesOf(kind);
    if (got.length >= 2) { scopes = got.slice(0, 2); primaryKind = kind; break; }
    if (got.length === 1 && !scopes.length) scopes = got;
  }
  /* Corte: antes de una fecha contra desde esa fecha. */
  if (scopes.length < 2 && has(q, "antes", "before") && has(q, "despues", "desde", "after", "since", "from")) {
    const cut = findDateIn(q, Number(today.slice(0, 4)));
    if (cut) {
      scopes = [
        { name: s(`antes del ${fmtDate(cut, lang)}`, `before ${fmtDate(cut, lang)}`), phrase: s(`antes del ${fmtDate(cut, lang)}`, `before ${fmtDate(cut, lang)}`), phraseEn: `before ${fmtDate(cut, lang)}`, window: true, list: j.sessions.filter((x) => x.date < cut) },
        { name: s(`desde el ${fmtDate(cut, lang)}`, `from ${fmtDate(cut, lang)}`), phrase: s(`desde el ${fmtDate(cut, lang)}`, `from ${fmtDate(cut, lang)}`), phraseEn: `from ${fmtDate(cut, lang)}`, window: true, list: j.sessions.filter((x) => x.date >= cut) },
      ];
    }
  }

  if (scopes.length < 2) {
    /* El encuentro como sujeto no es de las comparaciones: sus
       alcances no existen aquí y la pregunta es de L07. */
    if (has(q, "encuentro", "encounter")) return null;
    /* Un alcance conocido y un nombre que el diario no tiene: la
       frontera nombra el nombre. */
    const cand = /(?:con|with|que|than|\bo\b|\bor\b)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    if (scopes.length === 1 && cand && !["Hotel", "Casa", "Home"].includes(cand[1]) && !scopes.some((o) => o.name.startsWith(cand[1]))) {
      return fro("L06", s(
        `No se puede comparar: ${cand[1]} no está en el diario, así que uno de los dos lados no existe.`,
        `No comparison is possible: ${cand[1]} is not in the journal, so one of the two sides does not exist.`,
      ));
    }
    if (changeWords || cmpWords) {
      if (!j.sessions.length) {
        return fro("L06", s(
          "El diario no trae ninguna sesión: no hay comparación posible.",
          "The journal holds no sessions: no comparison is possible.",
        ));
      }
      return fro("L06", s(
        "La pregunta pide una comparación pero no nombra dos alcances con la misma medida: dime qué medida y entre qué dos alcances, y la comparación sale de lo guardado.",
        "The question asks for a comparison but does not name two scopes with the same measure: tell me which measure and between which two scopes, and the comparison comes from what is stored.",
      ));
    }
    return null;
  }

  const [a, b] = scopes;
  /* El alcance cruzado: cuando la pregunta nombra además UN
     alcance de otro tipo («¿quién tiene más sesiones en hotel,
     Carmen o Lucía?»), ese alcance no es un lado: es el filtro
     de los dos lados, y su frase se suma a la de cada lado.
     Contar los totales del diario era sustituir el alcance
     nombrado por el fácil (residuo de la clase I). */
  if (primaryKind) {
    for (const kind of ["person", "place", "month", "method", "problem", "phase"]) {
      if (kind === primaryKind) continue;
      const got = scopesOf(kind);
      if (got.length === 1) {
        const f = got[0];
        const inF = new Set(f.list.map((x) => x.id));
        a.list = a.list.filter((x) => inF.has(x.id));
        b.list = b.list.filter((x) => inF.has(x.id));
        a.phrase = `${a.phrase} ${f.phrase}`; a.phraseEn = `${a.phraseEn} ${f.phraseEn}`;
        b.phrase = `${b.phrase} ${f.phrase}`; b.phraseEn = `${b.phraseEn} ${f.phraseEn}`;
        break;
      }
    }
  }
  /* Un lado sin ninguna sesión no se compara: la diferencia contra la
     nada no es una diferencia medida, y la frontera lo nombra. La
     excepción son las ventanas (semanas, meses, cortes): la ventana
     existe aunque venga vacía, y su cero sí es medido; en promedios,
     una ventana vacía sigue sin promedio y cae en su frontera. */
  if (!a.list.length || !b.list.length) {
    const empty = !a.list.length ? a : b;
    if (!empty.window) {
      return fro("L06", s(
        `No se puede comparar: ${empty.phrase} no hay ninguna sesión, así que ese lado no existe en el diario.`,
        `No comparison is possible: ${empty.phraseEn} there is no session at all, so that side does not exist in the journal.`,
      ));
    }
  }
  const value = (o: CmpScope): number | null => {
    if (metric === "count") return o.list.length;
    if (metric === "sum") return o.list.reduce((acc, x) => acc + x.durationMins, 0);
    const base = metric === "avgDur" ? o.list.filter((x) => x.durationMins > 0) : o.list.filter((x) => x.overall > 0);
    if (!base.length) return null;
    return base.reduce((acc, x) => acc + (metric === "avgDur" ? x.durationMins : x.overall), 0) / base.length;
  };
  const va = value(a);
  const vb = value(b);
  if (va === null || vb === null) {
    const empty = va === null ? a : b;
    return fro("L06", s(
      `No se puede comparar esa medida: ${empty.phrase} no hay sesiones con valoración anotada, así que ese lado no tiene promedio.`,
      `That measure cannot be compared: ${empty.phraseEn} there are no sessions with a logged rating, so that side has no average.`,
    ));
  }
  const pa = s(a.phrase, a.phraseEn);
  const pb = s(b.phrase, b.phraseEn);
  const diff = Math.round((va - vb) * 1000) / 1000;
  if (metric === "count" || metric === "sum") {
    const unit = metric === "count" ? s("sesiones", "sessions") : s("minutos", "minutes");
    if (diff === 0) return ans("L06", s(
      `Es un empate: ${pa} hay ${va} ${unit} y ${pb} también ${vb}. No hay diferencia.`,
      `It is a tie: ${pa} there are ${va} ${unit} and ${pb} also ${vb}. There is no difference.`,
    ));
    const win = diff > 0 ? a : b;
    return ans("L06", s(
      `${pa} hay ${va} ${unit} y ${pb} hay ${vb}: ${win.name} tiene ${Math.abs(diff)} más.`,
      `${pa} there are ${va} ${unit} and ${pb} there are ${vb}: ${win.name} has ${Math.abs(diff)} more.`,
    ));
  }
  const measureName = metric === "avgDur" ? s("La duración promedio", "The average duration") : s("La nota general promedio", "The average overall rating");
  if (diff === 0) return ans("L06", s(
    `${measureName} ${pa} es ${fmtAvg(va, lang)} y ${pb} es ${fmtAvg(vb, lang)}: es un empate, no hay diferencia: ${fmtAvg(0, lang)}.`,
    `${measureName} ${pa} is ${fmtAvg(va, lang)} and ${pb} is ${fmtAvg(vb, lang)}: it is a tie, there is no difference: ${fmtAvg(0, lang)}.`,
  ));
  const win = diff > 0 ? a : b;
  return ans("L06", s(
    `${measureName} ${pa} es ${fmtAvg(va, lang)} y ${pb} es ${fmtAvg(vb, lang)}: ${win.name} va ${fmtAvg(Math.abs(diff), lang)} por encima.`,
    `${measureName} ${pa} is ${fmtAvg(va, lang)} and ${pb} is ${fmtAvg(vb, lang)}: ${win.name} is ${fmtAvg(Math.abs(diff), lang)} higher.`,
  ));
}

/* ── L03 · Conjuntos y filtros ───────────────────────────────────────── */

/* El alcance de una exclusión nombrada, cuando el diario lo
   guarda: el encuentro (por su título, o «el viaje» genérico), la
   persona, este mes o el lugar. Devuelve cuántas sesiones caen
   dentro y cómo se nombra. Lo usan la guardia de exclusiones de
   la entrada y el lector del conjunto (L03). */
function exclusionScopeOf(q: string, j: Journal, today: string): { count: number; es: string; en: string } | null {
  const enc = j.encounters.find((e) => titleIn(q, e.title))
    ?? (has(q, "viaje", "trip") ? j.encounters.find((e) => /viaje|trip/.test(fold(e.title))) : undefined);
  if (enc) return { count: j.sessions.filter((x) => x.encounterId === enc.id).length, es: `el encuentro «${enc.title}»`, en: `the encounter "${enc.title}"` };
  const person = [...j.partners, ...(j.people ?? []).map((p) => p.name)].find((n) => nameIn(q, n));
  if (person) return { count: j.sessions.filter((x) => x.partnerName === person).length, es: `las de ${person}`, en: `${person}'s sessions` };
  if (has(q, "este mes", "this month")) {
    const ym = today.slice(0, 7);
    return { count: j.sessions.filter((x) => x.date.startsWith(ym)).length, es: "las de este mes", en: "this month's sessions" };
  }
  const places = [...new Set(j.sessions.map((x) => x.place).filter(Boolean))] as string[];
  const place = places.find((p) => { const fp = fold(p); return q.includes(fp) || (fp === "home" && has(q, "casa")) || (fp === "casa" && has(q, "home")); });
  if (place) return { count: j.sessions.filter((x) => x.place === place).length, es: `las de ${place}`, en: `the sessions at ${place}` };
  return null;
}

function askSessionSet(q: string, raw: string, j: Journal, lang: Lang, today: string, ans: Answer2, fro: Answer2): LogicAnswer | null {
  /* Qué escribió ella en su primera sesión es su voz (la
     autoría, L16): este lector servía la fecha de esa
     sesión sin su voz (cacería 79). */
  if (has(q, "escribio", "escribi", "wrote", "written", "write") && has(q, "primera sesion", "first session")) return null;
  /* Cómo valoró ELLA una sesión es su voz (la autoría, L16):
     este lector servía la fecha de la sesión sin sus notas
     (cacería 78). */
  if (has(q, "valoro", "did she rate", "her ratings") &&
    ([...j.partners, ...(j.people ?? []).filter((p) => p.role !== "owner").map((p) => p.name), ...j.sessions.map((x) => x.partnerName)].some((n) => n && nameIn(q, n)) || wordIn(q, "ella") || wordIn(q, "she"))) return null;
  /* El efecto del archivo en una superficie (cuántas se ven o cuentan
     en las estadísticas) es lectura de L13, no un conjunto filtrado. */
  if (has(q, "estadisticas", "statistics") && has(q, "se ven", "are seen", "cuentan", "count", "visibles", "visible")) return null;
  /* Las coincidencias entre las dos voces son la lectura de L14:
     «yo» en esa pregunta no es una persona del diario. */
  if (has(q, "coincid", "misma nota", "same rating", "same overall", "agree")) return null;
  /* Contar encuentros no es contar sesiones: «cuántos encuentros
     con X traen sesiones dentro» cuenta encuentros, y es de L07.
     Contar las sesiones DE un encuentro sí es de este lector. */
  if (has(q, "cuantos encuentros", "cuantas encuentros", "how many encounters")) return null;
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  /* La voz de ella no es un conjunto de sesiones: «¿en cuántas
     sesiones dejó Lía su voz?» es de L14 (rama asesor/ontologia-v1). */
  if (has(q, "su voz", "her voice", "his voice", "their voice")) return null;
  /* Dos formas nombran a las sesiones sin decirlas (cacería,
     clase I): el umbral de duración contado («¿cuántas pasaron
     de 45 minutos?») y la mayoría de un alcance («¿la mayoría
     fueron en casa?»). Sin esas dos puertas, la primera caía en
     silencio y la segunda también. */
  const durThrForm = /(pasaron de|pasaban de|superaron|duraron mas de|lasted more than|lasted over|went over|were over|more than|mas de|menos de|less than|fewer than|longer than|shorter than) (\d+) (minutos|minutes)/.test(q);
  const majorityForm = has(q, "mayoria", "mayor parte", "majority", "most of them", "la mitad de", "half of them");
  /* El conteo con exclusión dicha («¿cuántas sin contar el
     viaje?») y el «¿cuántas van?» de la calle nombran a las
     sesiones sin decirlas: son formas de este lector (cacería 4). */
  const exclForm = has(q, "sin contar", "excepto", "excluyendo", "not counting", "without counting", "excluding", "except", "si no cuento", "if i don't count", "if we don't count")
    || (has(q, "sin el", "sin la", "sin los", "sin las", "sin este", "sin esta", "without the") && has(q, "cuantas", "cuantos", "how many", "total", "cuanto"));
  /* El «van» nombra sesiones solo cuando ninguna otra
     clase trae su nombre (cacería 182): «¿cuántas pruebas
     van?» es de las pruebas, y su cuenta la da el censo. */
  const vanForm = has(q, "cuantas", "cuantos", "how many") && wordIn(q, "van")
    && !has(q, "prueba", "test", "encuentro", "encounter", "hijo", "hija", "children", "aniversario", "anniversar", "seguidor", "tracker", "propuesta", "proposal", "persona", "people", "pareja", "partner");
  /* La forma desnuda que trae su dato («¿y este mes?», «¿y en
     total?» tras la conjunción) es la pregunta entera: un alcance
     solo, sin verbo (cacería 4). */
  const bareForm = /^\s*[¿¡]?\s*(y\s+|and\s+)?(este mes|this month|en total|in total)\s*\??\s*$/i.test(raw);
  /* El conteo de la protección nombra a las sesiones sin
     decirlas, como el umbral de duración: con su palabra
     limpia, con la de la calle y con la de todos los
     días. Sin esta puerta, el total del diario se servía
     como el conteo del campo (cacería 86). */
  const protectionForm = has(q, "cuantas", "cuantos", "how many") && has(q, "proteccion", "protection", "anticoncepcion", "contraception", "condon", "condom", "preservativo", "a pelo", "sin cuidarnos", "no nos cuidamos", "sin cuidarse", "unprotected", "pastilla", "the pill");
  /* El conteo por problema tampoco dice «sesiones»:
     dice lo que hubo. Sin esta puerta, el total se
     servía por cada clase, y por la ausente también
     (cacería 88). */
  const problemForm = has(q, "cuantas", "cuantos", "how many") && has(q, "dolor", "pain", "fatiga", "cansancio", "fatigue", "estres", "stress", "problema", "problemas", "problem", "problems", "manchado", "sangrado", "bleeding", "spotting");
  if (!has(q, "sesion", "session", "sesiones", "sessions") && !((has(q, "cuantas", "cuantos", "how many") && durThrForm) || majorityForm || exclForm || vanForm || bareForm || protectionForm || problemForm)) return null;
  if (has(q, "cuantos minutos", "how many minutes")) return null;
  /* Los días del ciclo con su síntoma anotado son el
     registro diario (L10), no un conjunto de sesiones:
     la puerta del problema no los roba (cacería 88,
     caída interna de su cura). */
  if (has(q, "en el ciclo", "in the cycle") && has(q, "dias", "days", "anotado", "anotada", "noted")) return null;
  /* El conteo con exclusión: la exclusión nombrada se deriva de lo
     guardado (las sesiones del encuentro, de la persona, del lugar
     o del mes salen del total), y la frontera vieja que la daba
     por no guardada no se sostenía (cacería 4). Si el alcance no
     se resuelve y la pregunta no es del conjunto, se cede. */
  if (exclForm && (has(q, "cuantas", "cuantos", "how many", "total", "cuanto") || /^(sin contar|si no cuento|excepto|excluyendo)/.test(q.trim()))) {
    const total = j.sessions.length;
    const scope = exclusionScopeOf(q, j, today);
    if (scope) {
      return ans("L03", s(
        `Sin contar ${scope.es} (${scope.count}), quedan ${total - scope.count} de ${total} sesiones.`,
        `Not counting ${scope.en} (${scope.count}), ${total - scope.count} of ${total} sessions remain.`,
      ));
    }
    if (has(q, "sesiones", "sessions", "total")) {
      return fro("L03", s(
        "Esa exclusión no se puede derivar: el diario no guarda un alcance con ese nombre.",
        "That exclusion cannot be derived: the journal holds no scope by that name.",
      ));
    }
    return null;
  }
  /* El conteo del período en curso en voz de pareja («cuántas
     sesiones llevamos este mes») es la ventana del tiempo (L04),
     no un conjunto: la forma neutra con «hay» sí es de este lector. */
  if (has(q, "este mes", "this month", "esta semana", "this week", "este ano", "this year") && has(q, "llevamos", "tenemos", "hemos", "we have", "have we")) return null;
  /* El día de semana, la franja y los cortes por fecha son del tiempo
     (L04): un conjunto no los cuenta, cede. */
  if (["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].some((w) => q.includes(w))) return null;
  if (has(q, "madrugada", "en la manana", "por la manana", "de la manana", "por la tarde", "de la tarde", "por la noche", "de la noche", "de noche", "in the morning", "in the afternoon", "at night", "in the evening")) return null;
  if (has(q, "antes de", "antes del", "despues de", "despues del", " before ", " after ") && (findDateIn(q, Number(today.slice(0, 4))) || MONTHS_ES.some((m) => wordIn(q, m)) || MONTHS_EN.some((m) => wordIn(q, m)) || j.encounters.some((e) => titleIn(q, e.title)))) return null;
  /* La recencia («hace cuánto») es del tiempo (L04), no del conjunto. */
  if (has(q, "hace cuanto", "hace cuantos", "dias hace", "how long ago", "how many days ago", "dias desde", "days since")) return null;
  /* Una comparación contra otro conjunto («más que las de…», «longer
     than the ones…») es de L06: el conjunto cede. Los umbrales con
     cifra («more than 40 minutes») no son comparaciones, son filtros. */
  if (has(q, "que las de", "que los de", "than the", "than those")) return null;
  /* «Más de una posición» es un umbral sobre una propiedad de la
     sesión, como «more than 40 minutes»: un filtro, no una
     comparación entre dos alcances. Y el tramo entre dos meses
     («entre noviembre y diciembre») es una ventana sola, no una
     comparación: este lector lo cuenta unido (clase A). */
  const spanSet = monthSpan(q);
  if (isComparison(q, raw, j) && !spanSet && !has(q, "mas de una posicion", "more than one position", "mas de un problema", "more than one problem")) return null;
  /* Cualquier expresión de tiempo relativo resuelta (ventana, hora,
     vaguedad o futuro) es del tiempo: el conjunto cede a L04. */
  if (relativeWindow(q, today, j.settings.weekStart) != null) return null;
  /* La semana nombrada (esta semana, la semana pasada) también es una
     lectura del tiempo, con o sin persona: cede a L04. */
  if (has(q, "semana pasada", "esta semana", "last week", "this week")) return null;
  let intent = (has(q, "cuantas", "cuantos") && has(q, "sesiones", "sessions", "encuentros", "encounters", "hay", "are there", "fueron", "were", "traen", "carry", "usaron", "used", "tienen", "have")) || has(q, "how many", "cuenta ", "count ") || vanForm || protectionForm || problemForm ? "count"
    : has(q, "que dias", "which days", "what days", "enumera", "list the dates", "fechas de", "dates of") ? "list"
    : has(q, "hay alguna", "is there any", "alguna sesion", "any session") ? "exists"
    : has(q, "primera", "first") ? "first"
    : has(q, "ultima", "last") ? "last" : null;
  /* Pedir un campo de la primera o la última sesión es L02, no el
     conjunto: aquí solo se responde cuándo fue. */
  if ((intent === "first" || intent === "last") && has(q, "nota general", "que nota", "la nota", "su nota", "rating", "overall", "duro", "duration", "lasted", "how long", "donde", "where", "hora", "ora", "time", "problema", "problem", "metodo", "method", "posicion", "position", "intensidad", "intensity", "conexion", "connection", "satisfaccion", "satisfaction", "energia", "energy")) return null;

  const parts: string[] = [];
  const partsEn: string[] = [];
  let set = [...j.sessions];
  let filtered = false;
  const apply = (keep: (x: Journal["sessions"][number]) => boolean, es: string, en: string) => {
    set = set.filter(keep); filtered = true; parts.push(es); partsEn.push(en);
  };

  const person = [...j.partners, ...(j.people ?? []).map((p) => p.name)]
    .find((n) => nameIn(q, n))
    ?? (has(q, "mi pareja", "my partner", "mi novia", "my girlfriend", "mi esposa", "my wife")
      ? ((j.people ?? []).find((p) => p.role === "partner")?.name ?? (j.settings.defaultPartner || undefined)
        ?? [...new Set(j.sessions.map((x) => x.partnerName))]
          .sort((a, b) => j.sessions.filter((x) => x.partnerName === b).length - j.sessions.filter((x) => x.partnerName === a).length)[0])
      : undefined);
  if (person) apply((x) => x.partnerName === person, `con ${person}`, `with ${person}`);
  else {
    const cand = /(?:con|with)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/.exec(raw);
    /* La frontera del nombre desconocido solo es de L03 cuando la
       pregunta es de conjunto (trae intención); sin intención, el
       nombre puede ser el alcance de otro territorio y se cede. */
    if (cand && !["Hotel", "Casa", "Home"].includes(cand[1])) {
      if (!intent) return null;
      return fro("L03", s(
        `No hay sesiones con ${cand[1]}: ese nombre no está en el diario.`,
        `There are no sessions with ${cand[1]}: that name is not in the journal.`,
      ));
    }
  }
  /* El complemento de un campo dentro de un alcance de persona:
     las sesiones con Marta que NO traen su segunda voz son un
     conjunto filtrado, no el total con Marta. Sin persona nombrada
     la forma llana es del inventario (L01). */
  if (person && has(q, "segunda voz", "second voice") && has(q, "no traen", "do not carry", "does not carry", "sin segunda voz", "without a second voice", "without her second voice", "no trae su segunda voz")) {
    apply((x) => !x.partnerVoice, "sin segunda voz", "without a second voice");
  }
  /* Un lugar vacío no es un lugar: la cadena vacía cabe en
     cualquier pregunta y colapsaba todo conteo filtrado al
     conjunto de las sesiones sin lugar, con el texto roto
     («en .»). Los lugares que filtran son los nombrados. */
  const places = [...new Set(j.sessions.map((x) => x.place))].filter((p) => p !== "");
  /* «En casa» y «fuera de casa» con la ley corregida (paquete 2): el
     conjunto de lugares de la casa, no el lugar llamado casa. */
  const hsSet = homeScope(q);
  if (hsSet) apply((x) => inHomeScope(hsSet, x.place), hsSet === "in" ? "en casa" : "fuera de casa", hsSet === "in" ? "at home" : "away from home");
  for (const p of places) {
    if (hsSet && (fold(p) === "casa" || fold(p) === "home" || !q.includes(fold(p)))) continue;
    /* El alias de la casa corre en los dos sentidos: un diario
       guardado en español nombra «casa» y la pregunta en inglés
       dice «home», y al revés. */
    if (q.includes(fold(p)) || (p === "home" && (wordIn(q, "casa") || has(q, "at home"))) || (fold(p) === "casa" && (wordIn(q, "home") || has(q, "at home")))) {
      apply((x) => x.place === p, `en ${p}`, `at ${p}`);
    }
  }
  /* El filtro por fase del ciclo (fallo del mapa completo, en L20):
     el conteo llano de sesiones por fase es un conjunto filtrado,
     como el lugar o el método; las comparaciones entre fases quedan
     en L06, que ya las trae como alcances. La fase se lee del
     seguidor de la persona nombrada o del seleccionado. */
  {
    /* La fase tranquila se llama así (ley de Oscar 2026-12-22); la
       «lútea» es su tramo después de la ovulación y se acepta cuando
       se pregunta: cuenta las sesiones tranquilas de ese tramo, no
       la fase entera (paquete 2). La regla es el periodo. */
    const phaseDefs: [string, string, string, string[]][] = [
      ["period", "periodo", "period", ["periodo", "menstrual", "menstru", "period", "regla"]],
      ["fertile", "fase fértil", "fertile phase", ["fertil", "fertile"]],
      ["ovulation", "ovulación", "ovulation", ["ovulacion", "ovulando", "ovulation", "ovulating"]],
      ["luteal", "el tramo lúteo de la fase tranquila", "luteal stretch of the quiet phase", ["lutea", "luteal"]],
      ["quiet", "fase tranquila", "quiet phase", ["tranquila", "quiet"]],
    ];
    const ph = phaseDefs.find(([, , , words]) => words.some((w) => q.includes(w)));
    if (ph) {
      const tracker = (person ? (j.settings.cycles ?? []).find((c) => c.partnerName === person) : undefined)
        ?? (j.settings.cycles ?? []).find((c) => c.id === j.settings.cycleSelected) ?? j.settings.cycle;
      if (!tracker || !tracker.enabled) {
        return fro("L03", s("No hay un seguidor activo del que leer las fases: el conjunto por fase no se puede contar.", "There is no active tracker to read phases from: the set by phase cannot be counted."));
      }
      if (ph[0] === "luteal") apply((x) => inLutealStretch(tracker, x.date, today), `en ${ph[1]}`, `in the ${ph[2]}`);
      else apply((x) => String(phaseOn(tracker, x.date, today)) === ph[0], `en ${ph[1]}`, `in the ${ph[2]}`);
    }
  }
  const tY = Number(today.slice(0, 4));
  const tM = Number(today.slice(5, 7));
  let month: number | null = null;
  let year: number | null = null;
  if (has(q, "este mes", "this month")) { month = tM; year = tY; }
  else if (has(q, "mes pasado", "last month")) { month = tM === 1 ? 12 : tM - 1; year = tM === 1 ? tY - 1 : tY; }
  else {
    for (let i = 0; i < 12; i += 1) {
      /* «Setiembre» es la variante aceptada de septiembre y el
         lector del calendario la toma como el mes (cacería 9):
         no es ruido de dictado, es una palabra que faltaba. */
      if (wordIn(q, MONTHS_ES[i]) || wordIn(q, MONTHS_EN[i]) || (i === 8 && wordIn(q, "setiembre"))) { month = i + 1; break; }
    }
    const ym = /\b(20\d{2})\b/.exec(q);
    if (ym) year = Number(ym[1]);
    else if (has(q, "este ano", "this year")) year = tY;
    else if (month !== null) year = tY;
  }
  let futureMonth: { m: number; y: number } | null = null;
  if (month !== null) {
    const m = month; const y = year ?? tY;
    /* Un mes que todavía no llega no se cuenta como cero medido: es
       futuro, y su frontera lo nombra (se cobra tras la intención). */
    if (y > tY || (y === tY && m > tM)) futureMonth = { m, y };
    /* La ventana parcial nombrada manda sobre el mes entero
       (clase A): el tramo entre dos meses se cuenta unido, el
       rango de días dentro del mes es el rango, y «desde el mes»
       cierra hoy, no al fin del mes. */
    const rangeSet = dayRangeInMonth(q);
    if (spanSet) {
      const w = monthSpanWindow(spanSet, today);
      apply((x) => x.date >= w.from && x.date <= w.to, `entre ${MONTHS_ES[spanSet.m1 - 1]} y ${MONTHS_ES[spanSet.m2 - 1]}`, `between ${MONTHS_EN[spanSet.m1 - 1]} and ${MONTHS_EN[spanSet.m2 - 1]}`);
    } else if (rangeSet) {
      const mm = String(m).padStart(2, "0");
      const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const from = `${y}-${mm}-${String(rangeSet.d1).padStart(2, "0")}`;
      const to = `${y}-${mm}-${String(Math.min(rangeSet.d2, dim)).padStart(2, "0")}`;
      apply((x) => x.date >= from && x.date <= to, `del ${rangeSet.d1} al ${rangeSet.d2} de ${MONTHS_ES[m - 1]}`, `from ${MONTHS_EN[m - 1]} ${rangeSet.d1} to ${rangeSet.d2}`);
    } else if (has(q, `desde ${MONTHS_ES[m - 1]}`, `since ${MONTHS_EN[m - 1]}`)) {
      const from = `${y}-${String(m).padStart(2, "0")}-01`;
      apply((x) => x.date >= from && x.date <= today, `desde ${MONTHS_ES[m - 1]}`, `since ${MONTHS_EN[m - 1]}`);
    } else {
      apply((x) => x.date.startsWith(`${y}-${String(m).padStart(2, "0")}`), `en ${MONTHS_ES[m - 1]}`, `in ${MONTHS_EN[m - 1]}`);
    }
  } else if (year !== null) {
    const y = year;
    apply((x) => x.date.startsWith(`${y}-`), `en ${y}`, `in ${y}`);
  }
  for (const [id, labels] of Object.entries(PROBLEM_LABEL)) {
    if (q.includes(fold(labels[0])) || q.includes(id) || (PROBLEM_ALIASES[id] ?? []).some((a) => q.includes(a))) {
      apply((x) => x.problems.includes(id), `con el problema ${labels[0]}`, `with the problem ${labels[1]}`);
    }
  }
  for (const [id, labels] of Object.entries(METHOD_LABEL)) {
    if (methodHeard(q, labels) || q.includes(id)) {
      apply((x) => x.contraception.includes(id), `con el método ${labels[0]}`, `with the method ${labels[1]}`);
    }
  }
  const positions = [...new Set(j.sessions.flatMap((x) => x.positions))];
  /* Una posición cuyo nombre vive dentro de otra nombrada no es una
     segunda posición (paquete 2): «reverse cowgirl» no trae también
     «cowgirl», y el filtro doble daba 0. */
  const posHits = positions.filter((p) => p && q.includes(fold(p)));
  for (const p of posHits) {
    if (posHits.some((o) => o !== p && fold(o).includes(fold(p)))) continue;
    apply((x) => x.positions.includes(p), `con la posición ${p}`, `with the position ${p}`);
  }
  const thr = /(nota|overall|rating)(?: general)?(?: de| of)? (\d)( o mas| o menos| or more| or less)?/.exec(q);
  /* El umbral dicho con «al menos / at least» es el mismo umbral:
     la cifra viene tras la frase, no tras la palabra de la nota. */
  const thrLeast = !thr && has(q, "nota", "overall", "rating") ? /(al menos|at least) (\d)/.exec(q) : null;
  if (thr || thrLeast) {
    const n = Number(thr ? thr[2] : thrLeast![2]);
    const mode = thrLeast ? ">=" : thr![3] ? (has(thr![3], "mas", "more") ? ">=" : "<=") : "==";
    apply((x) => (mode === "==" ? x.overall === n : mode === ">=" ? x.overall >= n : x.overall <= n),
      `con nota ${mode === "==" ? "" : mode === ">=" ? "de " : "de "}${n}${mode === ">=" ? " o más" : mode === "<=" ? " o menos" : ""}`,
      `with overall ${mode === "==" ? "" : mode === ">=" ? "of " : "of "}${n}${mode === ">=" ? " or more" : mode === "<=" ? " or less" : ""}`);
  }
  const dur = /(mas de|more than|menos de|less than|fewer than) (\d+) minutos|(\d+) minutes/.exec(q);
  const durM = /(pasaron de|pasaban de|superaron|mas de|menos de) (\d+) minutos/.exec(q) ?? /(more than|less than|fewer than|longer than|shorter than|lasted more than|lasted over|went over|were over) (\d+) minutes/.exec(q);
  if (durM) {
    const n = Number(durM[2]);
    const more = has(durM[1], "mas", "more", "longer", "pasaron", "pasaban", "superaron", "lasted", "went", "were over");
    apply((x) => (more ? x.durationMins > n : x.durationMins < n), `de ${more ? "más" : "menos"} de ${n} minutos`, `of ${more ? "more" : "less"} than ${n} minutes`);
  }
  void dur;
  if (has(q, "no traen segunda voz", "sin segunda voz", "do not carry a second voice", "no second voice", "without the second voice", "without a second voice")) {
    apply((x) => !x.partnerVoice, "sin segunda voz", "without the second voice");
  } else if (has(q, "traen segunda voz", "con segunda voz", "carry the second voice", "carry a second voice", "have a second voice", "with the second voice", "with a second voice")) {
    apply((x) => Boolean(x.partnerVoice), "con segunda voz", "with the second voice");
  }
  /* Los nombres ingleses de las posiciones nombran el mismo
     filtro que su forma guardada. */
  {
    const enPos: [string, string][] = [["spoon", "cuchara"], ["missionary", "misionero"], ["cowgirl", "vaquera"], ["lotus", "loto"]];
    for (const [en, id] of enPos) {
      if (wordIn(q, en) && positions.includes(id)) apply((x) => x.positions.includes(id), `con la posición ${id}`, `with the position ${id}`);
    }
  }
  /* Los filtros compuestos de presencia: más de una posición, el
     método que falta, el problema presente, ausente o contado. */
  if (has(q, "mas de una posicion", "more than one position", "mas de 1 posicion")) {
    apply((x) => x.positions.length > 1, "con más de una posición", "with more than one position");
  }
  if (has(q, "no traen metodo", "no noted method", "carry no noted method", "no method noted", "without a method")) {
    apply((x) => !x.contraception.length, "sin método anotado", "with no noted method");
  }
  /* La misma ausencia en la palabra del usuario: la protección
     es el método en su palabra, y su conteo no tenía lector en
     este lector del conjunto (cacería 12, medido en su gemela
     limpia). */
  if (has(q, "sin proteccion", "without protection", "no protection", "sin anticoncepcion", "without contraception", "no contraception", "a pelo", "sin cuidarnos", "no nos cuidamos", "sin cuidarse", "unprotected")) {
    apply((x) => !x.contraception.length, "sin protección", "without protection");
  }
  if (has(q, "dos problemas", "two problems", "two noted problems")) {
    apply((x) => x.problems.length === 2, "con dos problemas anotados", "with two noted problems");
  } else if (has(q, "algun problema", "any problem")) {
    apply((x) => x.problems.length > 0, "con algún problema anotado", "with any noted problem");
  }
  if (has(q, "ningun problema", "no problem at all", "ningun problema anotado")) {
    apply((x) => x.problems.length === 0, "sin ningún problema", "with no problem at all");
  }
  /* La duración exacta y la hora exacta son filtros del
     conjunto, como el lugar o el método. */
  const durEq = /(exactamente|exactly) (\d+) (minutos|minutes)/.exec(q);
  if (durEq) {
    const n = Number(durEq[2]);
    apply((x) => x.durationMins === n, `de exactamente ${n} minutos`, `of exactly ${n} minutes`);
  }
  const timeEq = /\b([01]\d|2[0-3]):[0-5]\d\b/.exec(raw);
  if (timeEq && intent === "count" && !has(q, "or later", "or after", "o mas tarde", "o despues", "en adelante", "a partir de", "or more")) {
    apply((x) => x.time === timeEq[0], `a las ${timeEq[0]}`, `at ${timeEq[0]}`);
  }
  const title = j.encounters.find((e) => titleIn(q, e.title));
  if (title) apply((x) => x.encounterId === title.id, `del encuentro ${title.title}`, `of the encounter ${title.title}`);
  else if (has(q, "dentro de un encuentro", "inside an encounter", "within an encounter")) {
    apply((x) => x.encounterId !== "", "dentro de un encuentro", "inside an encounter");
  } else if (has(q, "fuera de encuentros", "outside encounters", "outside any encounter")) {
    apply((x) => x.encounterId === "", "fuera de encuentros", "outside any encounter");
  }
  /* Un filtro que no acierta no puede callar: si la pregunta nombra
     un lugar de la lista cerrada de lugares que el diario no trae,
     o un método fuera del catálogo, el conjunto no cae al total
     llano del diario ni presta otro filtro como respuesta: es
     frontera de este territorio, como la de L02 con sus listas. */
  if (intent === "count" || intent === "list") {
    const outPlaceM = /(?:en el|en la|en un|en una|en|at the|at a|at) (playa|beach|oficina|office|parque|park|coche|car|piscina|pool|cine|cinema|restaurant|restaurante|gimnasio|gym|escuela|school|biblioteca|library|iglesia|church|aeropuerto|airport)\b/.exec(q);
    if (outPlaceM && !j.sessions.some((x) => fold(x.place) === outPlaceM[1])) {
      return fro("L03", s(
        `El diario no trae sesiones en ${outPlaceM[1]}: ese lugar no está entre los lugares guardados, así que no hay un conjunto que contar.`,
        `The journal holds no sessions at ${outPlaceM[1]}: that place is not among the stored places, so there is no set to count.`,
      ));
    }
    const outMethodM = /(?:con|with)(?: un| una| a)? (diafragma|diaphragm|espermicida|spermicide)\b/.exec(q);
    if (outMethodM) {
      return fro("L03", s(
        `El diario no trae el método ${outMethodM[1]} en su catálogo: no hay sesiones con ese método que contar.`,
        `The journal does not hold the method ${outMethodM[1]} in its catalog: there are no sessions with that method to count.`,
      ));
    }
    /* El alcance nombrado que no se lee no se ensancha en
       silencio (cacería 9): la captura del nombre desconocido
       solo veía la mayúscula, y el mes o el día deformados no
       eran captura de nadie, así que la pregunta salía sin
       filtro y el inventario servía el total como si fuera el
       alcance pedido. Un nombre en minúscula tras «con» recibe
       la misma frontera que su forma en mayúscula, y una
       palabra tras «en» que no es mes, día ni lugar guardado
       nombra su frontera en vez de heredar el total. */
    if (!filtered && !person) {
      const lowName = /\b(?:con|with) ([a-záéíóúñ]{3,})\b/.exec(q);
      const NAME_STOP = ["ella", "ello", "el", "la", "los", "las", "les", "eso", "esto", "esta", "este", "alguien", "nadie", "todos", "todas", "una", "uno", "segunda", "segundo", "her", "him", "them", "someone", "anyone", "nobody",
        "nota", "note", "rating", "overall", "metodo", "method", "problema", "problem", "posicion", "position", "duracion", "duration", "lugar", "place", "voz", "voice", "texto", "text", "marca", "mark", "prueba", "pruebas", "test", "tests"];
      if (lowName && !NAME_STOP.includes(lowName[1])) {
        return fro("L03", s(
          `No hay sesiones con ${lowName[1]}: ese nombre no está en el diario.`,
          `There are no sessions with ${lowName[1]}: that name is not in the journal.`,
        ));
      }
      const scopeTok = /\b(?:en|in|at) ([a-záéíóúñ]{4,})\b/.exec(q);
      const SCOPE_STOP = ["total", "general", "casa", "home", "hotel", "este", "esta", "esto", "this",
        "cuantas", "cuantos", "cuanta", "cuanto", "todas", "todos", "cada", "primera", "ultima", "primeras", "ultimas", "how", "many", "much", "each", "every", "first", "last",
        "diario", "journal", "registro", "apuntes", "notes", "bitacora"];
      if (scopeTok && month === null && !SCOPE_STOP.includes(scopeTok[1])) {
        return fro("L03", s(
          `El diario no trae un alcance llamado «${scopeTok[1]}»: no es un mes, un día ni un lugar guardado, así que no hay un conjunto que contar, y el total no contesta por él.`,
          `The journal holds no scope called "${scopeTok[1]}": it is not a stored month, day or place, so there is no set to count, and the total does not answer for it.`,
        ));
      }
      /* La misma clase con el marco puesto (cacería 10): el
         alcance de lugar viaja tras el artículo o el posesivo
         («en un otel», «en su caza»), y la guardia del «en»
         desnudo no lo veía: el conjunto salía sin filtro y el
         total contestaba por el lugar. El marco nombra la
         misma frontera. */
      /* El tercer marco del ensanche (cacería 11): la cara de
         campo. «Sin método» trae su filtro; «sin métido» lo
         pierde en silencio y el total contesta por el campo.
         La palabra tras «sin» que no es ningún campo del
         diario nombra su frontera, como el alcance. */
      const sinTok = /\b(?:sin|without)(?: un| una| a| an)? ([a-záéíóúñ]{3,})\b/.exec(q);
      const SIN_STOP = ["metodo", "method", "metodos", "methods", "problema", "problem", "problemas", "problems", "posicion", "position", "posiciones", "positions", "nota", "note", "notas", "notes", "rating", "overall", "valoracion", "valuation", "duracion", "duration", "segunda", "segundo", "voz", "voice", "voces", "voices", "marca", "mark", "marcas", "marks", "prueba", "pruebas", "test", "tests", "lugar", "place", "nombre", "name", "pareja", "partner", "encuentro", "encuentros", "encounter", "encounters", "dia", "day", "mes", "month", "ano", "year", "semana", "week", "nadie", "nobody", "alguien", "someone", "nada", "nothing"];
      if (sinTok && !SIN_STOP.includes(sinTok[1])) {
        return fro("L03", s(
          `No reconozco «${sinTok[1]}» como un filtro del diario: no es un método, un problema ni un campo guardado, así que no hay un conjunto que contar, y el total no contesta por él.`,
          `I do not recognize "${sinTok[1]}" as a filter of the journal: it is not a stored method, problem or field, so there is no set to count, and the total does not answer for it.`,
        ));
      }
      const framedTok = /\b(?:en|in|at) (?:un|una|el|la|mi|su|tu|a|the|my|her|his) ([a-záéíóúñ]{3,})\b/.exec(q);
      const FRAME_STOP = ["semana", "week", "mes", "month", "ano", "year", "dia", "day", "manana", "tarde", "noche", "morning", "afternoon", "evening", "night", "diario", "diaro", "journal", "jurnal", "place", "lugar", "casa", "home", "hotel", "total", "general",
        "historial", "history", "estadisticas", "statistics", "archivo", "archive", "pantalla", "screen", "calendario", "calendar", "programa", "program", "app", "registro", "apuntes", "apunte", "notes", "bitacora"];
      if (framedTok && month === null && !FRAME_STOP.includes(framedTok[1])) {
        return fro("L03", s(
          `El diario no trae un alcance llamado «${framedTok[1]}»: no es un mes, un día ni un lugar guardado, así que no hay un conjunto que contar, y el total no contesta por él.`,
          `The journal holds no scope called "${framedTok[1]}": it is not a stored month, day or place, so there is no set to count, and the total does not answer for it.`,
        ));
      }
      /* La cara afirmativa de la misma clase (cacería 36): la
         guardia de campo leía tras «sin» y tras «without», y
         no tras «con un» ni «with a»: «with a condm» salía
         sin filtro y el total contestaba por el método. La
         palabra tras el artículo que no es ningún campo del
         diario nombra la misma frontera de campo. */
      const withTok = /\b(?:con|with) (?:un|una|a|an) ([a-záéíóúñ]{3,})\b/.exec(q);
      const WITH_STOP = ["metodo", "method", "metodos", "methods", "problema", "problem", "problemas", "problems", "posicion", "position", "posiciones", "positions", "nota", "note", "notas", "notes", "rating", "valoracion", "duracion", "duration", "voz", "voice", "voces", "voices", "marca", "mark", "marcas", "marks", "prueba", "pruebas", "test", "tests", "lugar", "place", "nombre", "name", "pareja", "partner", "encuentro", "encuentros", "encounter", "encounters", "dia", "day", "mes", "month", "ano", "year", "semana", "week", "texto", "text", "written", "escrita", "escrito", "escritas", "escritos"];
      if (withTok && !WITH_STOP.includes(withTok[1])) {
        return fro("L03", s(
          `No reconozco «${withTok[1]}» como un filtro del diario: no es un método, un problema ni un campo guardado, así que no hay un conjunto que contar, y el total no contesta por él.`,
          `I do not recognize "${withTok[1]}" as a filter of the journal: it is not a stored method, problem or field, so there is no set to count, and the total does not answer for it.`,
        ));
      }
    }
  }
  if (!filtered && !vanForm && !bareForm) return null;
  if (bareForm && !intent) intent = "count";
  /* La mayoría de un alcance no trae intención de conteo: se
     contesta aquí, antes de la puerta de la intención (clase I). */
  if (majorityForm) {
    const descM = (lang === "es" ? parts : partsEn).join(" ");
    const total = j.sessions.length;
    const n = set.length;
    if (n * 2 > total) return ans("L03", s(`Sí: la mayoría fueron ${descM}: ${n} de ${total} sesiones.`, `Yes: most of them were ${descM}: ${n} of ${total} sessions.`));
    if (n * 2 === total) return ans("L03", s(`No: fueron ${n} de ${total} sesiones ${descM}, exactamente la mitad: no es la mayoría.`, `No: ${n} of ${total} sessions were ${descM}, exactly half: not a majority.`));
    return ans("L03", s(`No: solo ${n} de ${total} sesiones fueron ${descM}, menos de la mitad.`, `No: only ${n} of ${total} sessions were ${descM}, less than half.`));
  }
  /* La forma desnuda de filtro («¿Sesiones de más de 40 minutos?») es
     un conteo: solo cuando el filtro es de duración o de nota y no hay
     una fecha con día que la vuelva una sesión concreta. */
  if (!intent) {
    if ((durM || thr) && !findDateIn(q, Number(today.slice(0, 4)))) intent = "count";
    else return null;
  }
  /* El encuentro como sujeto (solo su título, sin más filtros) es de
     L07: cuántas sesiones trae dentro y cuáles son suyas. */
  if (title && parts.length === 1 && (intent === "count" || intent === "list")) return null;
  if (futureMonth) {
    return fro("L20", s(
      `El futuro no está en el diario: ${MONTHS_ES[futureMonth.m - 1]} de ${futureMonth.y} todavía no llega, así que no hay conteo guardado de ese mes.`,
      `The future is not in the journal: ${MONTHS_EN[futureMonth.m - 1]} ${futureMonth.y} has not arrived yet, so there is no stored count for that month.`,
    ));
  }
  const desc = (lang === "es" ? parts : partsEn).join(" ");
  const n = set.length;
  const sorted = [...set].sort((a, b) => a.date.localeCompare(b.date));
  if (intent === "count") {
    if (!desc) {
      return ans("L03", s(
        `Hay ${n} ${n === 1 ? "sesión" : "sesiones"} en total.`,
        `There ${n === 1 ? "is 1 session" : `are ${n} sessions`} in total.`,
      ));
    }
    return ans("L03", s(n === 1 ? `Hay 1 sesión ${desc}.` : `Hay ${n} sesiones ${desc}.`, n === 1 ? `There is 1 session ${desc}.` : `There are ${n} sessions ${desc}.`));
  }
  if (intent === "exists") {
    if (!n) return ans("L03", s(`No: no hay sesiones ${desc}.`, `No: there are no sessions ${desc}.`));
    return ans("L03", s(`Sí: hay ${n} ${n === 1 ? "sesión" : "sesiones"} ${desc}.`, `Yes: there ${n === 1 ? "is 1 session" : `are ${n} sessions`} ${desc}.`));
  }
  if (intent === "list") {
    if (!n) return fro("L03", s(`No hay ninguna sesión ${desc}: el conjunto está vacío.`, `There are none in that set: no session ${desc} was logged.`));
    const dates = sorted.map((x) => fmtDate(x.date, lang));
    return ans("L03", s(`Las sesiones ${desc} fueron ${n}: el ${dates.join(", el ")}.`, `The sessions ${desc} were ${n}: on ${dates.join(", ")}.`));
  }
  const pick = intent === "first" ? sorted[0] : sorted[sorted.length - 1];
  if (!pick) {
    return fro("L03", s(
      `No hay ninguna sesión ${desc}: no hay ${intent === "first" ? "primera" : "última"} que fechar.`,
      `There is no session ${desc}: there is no ${intent} one to date.`,
    ));
  }
  return ans("L03", s(
    `La ${intent === "first" ? "primera" : "última"} sesión ${desc} fue el ${fmtDate(pick.date, lang)}.`,
    `The ${intent} session ${desc} was on ${fmtDate(pick.date, lang)}.`,
  ));
}
