/* El banco ciego de la ontología (rama asesor/ontologia-v1).
 *
 * Las mismas celdas y los mismos hechos que banco-ontologia.ts, con
 * frases NUEVAS escritas después de la cura del centro y ANTES de toda
 * cura del registro (commit propio). Sirve para medir si las curas
 * generalizan o solo aprendieron las frases del banco principal: no se
 * mira durante las curas y se corre al final.
 * Nombres sintéticos. Nada real. */
import { CELDAS, type Celda, type Corrida, type Registro } from "./banco-ontologia";

const CIEGO: Record<string, Partial<Record<Registro, string>>> = {
  A01: { "es-informal": "cuántas sesiones llevo ya", "es-sinonimo": "cuántas veces hemos tenido intimidad", "en-informal": "how many sessions do I have so far?" },
  A02: { "es-informal": "y con Lía cuántas van", "es-sinonimo": "cuántas veces hice el amor con Lía", "en-informal": "number of times with Lía" },
  A04: { "es-informal": "cuántas van en diciembre", "es-sinonimo": "cuántas veces hemos tenido sexo este mes", "en-informal": "how many sessions in December?" },
  A05: { "es-informal": "y en noviembre cuántas fueron", "es-sinonimo": "cuántas veces tuvimos intimidad en noviembre", "en-informal": "how many in November?" },
  A08: { "es-informal": "cuántas fueron en el dormitorio", "es-sinonimo": "cuántas veces en la alcoba", "en-informal": "how many sessions in our room?" },
  A09: { "es-informal": "cuántas veces en el coche", "es-sinonimo": "cuántas veces en la camioneta", "en-informal": "how many times in the truck?" },
  A10: { "es-informal": "cuántas veces con condón en total", "es-sinonimo": "cuántas veces usamos preservativo", "en-informal": "how many times with a rubber?" },
  A15: { "es-informal": "cuántas veces hicimos la flor de loto", "es-sinonimo": "cuántas veces en loto", "en-informal": "how many lotus sessions?" },
  A16: { "es-informal": "cuántas veces en perrito", "es-sinonimo": "cuántas veces de a perrito", "en-informal": "how many times from behind?" },
  B01: { "es-informal": "cuándo lo hicimos por última vez", "es-sinonimo": "cuándo fue nuestra última vez", "en-informal": "when did we last do it?" },
  B02: { "es-informal": "cuándo fue la primera que anoté", "es-sinonimo": "cuál fue la primera sesión", "en-informal": "when did we first do it?" },
  B04: { "es-informal": "cuántos días hace de la última vez", "es-sinonimo": "hace cuántos días fue la última sesión", "en-informal": "how many days since we last did it?" },
  B05: { "es-informal": "cada cuántos días lo hacemos", "es-sinonimo": "qué tan seguido lo hacemos", "en-informal": "how frequently do we do it?" },
  B07: { "es-informal": "qué día de la semana lo hacemos más", "es-sinonimo": "cuál es el día de la semana con más sesiones", "en-informal": "what day of the week do we do it most?" },
  B08: { "es-informal": "a qué hora solemos hacerlo", "es-sinonimo": "en qué franja del día lo hacemos más", "en-informal": "what time of day do we usually do it?" },
  C01: { "es-informal": "cuánto suele durar", "es-sinonimo": "cuál es el tiempo promedio de cada vez", "en-informal": "average duration?" },
  C02: { "es-informal": "cuánto suele durar con Lía", "es-sinonimo": "tiempo promedio con Lía", "en-informal": "average duration with Lía?" },
  C03: { "es-informal": "duración promedio de noviembre", "es-sinonimo": "cuánto duraba cada vez en noviembre en promedio", "en-informal": "average duration in November?" },
  C04: { "es-informal": "cuál es la nota promedio", "es-sinonimo": "cuál es la puntuación media", "en-informal": "average overall rating?" },
  D01: { "es-informal": "cuál fue la más larga", "es-sinonimo": "cuál fue la vez más larga", "en-informal": "which time lasted the longest?" },
  D02: { "es-informal": "cuál fue la más cortita", "es-sinonimo": "cuál fue la vez más rápida", "en-informal": "which time was the quickest?" },
  D03: { "es-informal": "dónde lo hemos hecho más veces", "es-sinonimo": "cuál es el lugar preferido", "en-informal": "what's our most common place?" },
  D04: { "es-informal": "cuál posición hacemos más", "es-sinonimo": "cuál es la posición preferida", "en-informal": "what position do we do most?" },
  D05: { "es-informal": "con quién he estado más", "es-sinonimo": "quién es la persona con más sesiones", "en-informal": "who do I have the most sessions with?" },
  D06: { "es-informal": "cuál tiene la nota más alta", "es-sinonimo": "qué sesión tiene la mejor nota general", "en-informal": "which session has the top rating?" },
  E01: { "es-informal": "dónde fue la última vez", "es-sinonimo": "en qué lugar fue la última sesión", "en-informal": "where was the last session?" },
  E04: { "es-informal": "cómo lo hicimos la última vez", "es-sinonimo": "qué posición fue la última vez", "en-informal": "which position last time?" },
  G01: { "es-informal": "cuándo le llega la regla a Lía", "es-sinonimo": "cuándo es el próximo periodo de Lía", "en-informal": "when does Lía get her period?" },
  G02: { "es-informal": "en cuántos días le baja a Lía", "es-sinonimo": "cuánto falta para el periodo de Lía", "en-informal": "days until Lía's next period?" },
  H01: { "es-informal": "qué día es nuestro aniversario", "es-sinonimo": "cuándo cumplimos años juntos", "en-informal": "what day is our anniversary?" },
  U01: { "es-informal": "por qué Noa aparece menos", "en-informal": "why is Noa in fewer sessions?" },
  U03: { "es-informal": "cuántas veces lo haremos la próxima semana", "en-informal": "how many will we have next week?" },
  U06: { "es-informal": "cuántas veces se vino Lía", "en-informal": "how many times did Lía climax?" },
};

export function corridasCiegas(): Corrida[] {
  const out: Corrida[] = [];
  const byId = new Map<string, Celda>(CELDAS.map((c) => [c.id, c]));
  for (const [id, qs] of Object.entries(CIEGO)) {
    const c = byId.get(id)!;
    for (const [reg, q] of Object.entries(qs) as [Registro, string][]) {
      const lang = reg.startsWith("en") ? "en" : "es";
      for (const d of c.diarios) out.push({ key: `ciego/${id}/${reg}/${d}`, celda: id, zona: c.zona, registro: reg, lang, diario: d, q, answerable: c.answerable, facts: lang === "es" ? c.factsEs : c.factsEn });
    }
  }
  return out;
}
