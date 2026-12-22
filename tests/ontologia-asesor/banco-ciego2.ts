/* El segundo banco ciego (rama asesor/ontologia-v1).
 *
 * Escrito DESPUÉS de curar lo que mostró el primer banco ciego y ANTES
 * de correrlo por primera vez (commit propio): mide de nuevo si las
 * curas generalizan a frases que ninguna cura vio. Mismas celdas y
 * hechos que banco-ontologia.ts. Mayoría informal, sin tildes a veces,
 * como escribe la gente. Nombres sintéticos. Nada real. */
import { CELDAS, type Celda, type Corrida, type Registro } from "./banco-ontologia";

const CIEGO2: Record<string, Partial<Record<Registro, string>>> = {
  A01: { "es-informal": "cuantas sesiones hay en total", "es-corta": "total de sesiones", "en-informal": "total sessions?" },
  A02: { "es-informal": "cuantas veces estuve con lia", "es-larga": "a ver, desde que uso la app, cuantas sesiones llevo con Lía", "en-informal": "how many sessions with Lía so far" },
  A03: { "es-informal": "cuántas sesiones con Noa", "en-informal": "how many times was I with Noa?" },
  A04: { "es-informal": "cuantas sesiones llevamos en diciembre", "en-informal": "sessions this month?" },
  A05: { "es-informal": "cuantas sesiones hubo en noviembre", "en-formal": "How many sessions did we have in November?" },
  A06: { "es-informal": "y octubre cuantas sesiones tuvo", "en-informal": "how many sessions in october" },
  A08: { "es-informal": "cuantas veces fue en la cama", "es-sinonimo": "cuántas sesiones en el dormitorio", "en-informal": "bedroom sessions how many" },
  A09: { "es-informal": "cuantas sesiones en el carro", "en-informal": "how many sessions in the car?" },
  A10: { "es-informal": "cuantas sesiones con condon", "es-sinonimo": "en cuántas usamos preservativo", "en-informal": "how many sessions with a condom?" },
  A11: { "es-informal": "cuantas sesiones sin proteccion", "en-informal": "how many sessions without protection?" },
  A14: { "es-informal": "cuantas sesiones en los ultimos tres meses", "en-informal": "sessions in the last three months?" },
  A15: { "es-informal": "cuantas sesiones de loto", "en-informal": "how many sessions in lotus position?" },
  B01: { "es-informal": "cuando fue nuestra ultima sesion", "es-corta": "última sesión?", "en-informal": "when was our last session?" },
  B02: { "es-informal": "cuando fue nuestra primera sesion", "en-informal": "when was our first session?" },
  B03: { "es-informal": "y la ultima con noa cuando fue", "en-informal": "when did I last see Noa?" },
  B04: { "es-informal": "cuantos dias desde la ultima sesion", "en-informal": "how long has it been since the last session?" },
  B06: { "es-informal": "cual es la racha mas larga que tenemos", "en-informal": "longest streak of days in a row?" },
  C01: { "es-informal": "cuanto duran las sesiones en promedio", "en-informal": "what's the average duration?" },
  C02: { "es-informal": "duracion promedio con lia", "en-informal": "average session length with Lía" },
  C03: { "es-informal": "duracion promedio en noviembre", "en-informal": "average duration in November" },
  C04: { "es-informal": "cual es nuestra nota general promedio", "en-informal": "what's the average overall rating?" },
  C05: { "es-informal": "satisfaccion promedio", "en-informal": "average satisfaction?" },
  D01: { "es-informal": "cual fue la sesion mas larga", "en-informal": "longest session?" },
  D02: { "es-informal": "cual fue la sesion mas corta", "en-informal": "shortest session?" },
  D03: { "es-informal": "cual es el lugar mas frecuente", "en-informal": "most frequent place?" },
  D04: { "es-informal": "cual es la posicion mas comun", "en-informal": "most common position?" },
  D05: { "es-informal": "con quien he tenido mas sesiones", "en-informal": "who do I have the most sessions with?" },
  E01: { "es-informal": "en que lugar fue la ultima vez", "en-informal": "where was the last time?" },
  E02: { "es-informal": "cuanto duro la ultima sesion", "en-informal": "how long was the last session?" },
  E04: { "es-informal": "que posicion usamos la ultima vez", "en-informal": "what position was used last time?" },
  G01: { "es-informal": "para cuando le toca la regla a lia", "en-informal": "Lía's next period?" },
  G02: { "es-informal": "cuantos dias le faltan a lia para la regla", "en-informal": "how many days until Lía's period?" },
  H02: { "es-informal": "cuantos dias faltan para el aniversario", "en-informal": "days until the anniversary?" },
  I01: { "es-informal": "cuantos dias quietos tengo", "en-informal": "how many quiet days are there?" },
  J01: { "es-informal": "cuantas veces dejo lia su voz", "en-informal": "how many times did Lía leave her voice?" },
  U01: { "es-informal": "por que lo hacemos mas los sabados", "en-informal": "why do we do it more on Saturdays?" },
  U03: { "es-informal": "cuantas sesiones vamos a tener en enero", "en-informal": "how many sessions will we have in January?" },
  U04: { "es-informal": "cuantas calorias gastamos", "en-informal": "calories burned?" },
  U06: { "es-informal": "cuantos orgasmos tuvimos", "en-informal": "how many orgasms?" },
  U08: { "es-informal": "que opina noa de mi", "en-informal": "what does Noa think about me?" },
};

export function corridasCiegas2(): Corrida[] {
  const out: Corrida[] = [];
  const byId = new Map<string, Celda>(CELDAS.map((c) => [c.id, c]));
  for (const [id, qs] of Object.entries(CIEGO2)) {
    const c = byId.get(id)!;
    for (const [reg, q] of Object.entries(qs) as [Registro, string][]) {
      const lang = reg.startsWith("en") ? "en" : "es";
      for (const d of c.diarios) out.push({ key: `ciego2/${id}/${reg}/${d}`, celda: id, zona: c.zona, registro: reg, lang, diario: d, q, answerable: c.answerable, facts: lang === "es" ? c.factsEs : c.factsEn });
    }
  }
  return out;
}
