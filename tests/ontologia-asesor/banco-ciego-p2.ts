/* El banco ciego del paquete 2 (rama asesor/ontologia-v1).
 *
 * Escrito DESPUÉS de las curas del paquete 2 y ANTES de correrlo por
 * primera vez (commit propio): frases nuevas para las mismas celdas y
 * hechos de banco-paquete2.ts, que ninguna cura vio. Mide si las curas
 * generalizan o si se ajustaron al texto del banco propio. Mayoría
 * informal, sin tildes a veces, como escribe la gente. No es el banco
 * ciego 3 de la casa (ese no lo ha leído este hilo).
 * Nombres sintéticos. Nada real. */
import { CELDAS_P2, type CorridaP2 } from "./banco-paquete2";
import type { Registro } from "./banco-ontologia";

const CIEGO_P2: Record<string, Partial<Record<Registro, string>>> = {
  P01: { "es-informal": "y Iker?", "es-corta": "iker", "en-informal": "how about Iker?" },
  P02: { "es-informal": "y con marta", "en-corta": "Marta?" },
  P03: { "es-informal": "y con Paula?", "es-corta": "con paula", "en-informal": "what about Paula?" },
  P04: { "es-informal": "y octubre", "es-corta": "en octubre", "en-informal": "what about October?" },
  P05: { "es-informal": "noviembre?", "en-corta": "November?" },
  P06: { "es-informal": "marta este mes", "en-informal": "what about Marta this month?" },
  P07: { "es-informal": "y Iker en octubre", "en-informal": "and Iker in October?" },
  P08: { "es-informal": "este mes?", "en-corta": "this month?" },
  M01: { "es-informal": "cuantas veces lo hicimos con diu", "es-sinonimo": "cuántas sesiones con la T de cobre", "en-informal": "how many sessions with an IUD?" },
  M02: { "es-informal": "cuantas veces usando el implante", "en-informal": "how many times did we have the implant?" },
  M03: { "es-informal": "cuantas veces fue con la retirada", "es-sinonimo": "cuántas veces terminé con marcha atrás", "en-informal": "how many times pulling out?", "en-formal": "How many sessions relied on withdrawal?" },
  M04: { "es-informal": "ultima vez con el diu?", "en-informal": "last time we used the IUD?" },
  M05: { "es-informal": "cuando fue la primera con el implante", "en-informal": "when was the first implant session?" },
  M06: { "es-informal": "la ultima vez con la retirada cuando fue", "en-informal": "when was the last time we pulled out?" },
  M07: { "es-informal": "con iker cuantas veces marcha atras", "en-informal": "with Iker how many times pull out?" },
  M08: { "es-informal": "en noviembre cuantas con el implante", "en-informal": "how many implant sessions in November?" },
  M09: { "es-informal": "con marta cuantas con diu", "en-informal": "IUD sessions with Marta?" },
  M10: { "es-informal": "que dias fueron con diu", "en-informal": "what days did we use the IUD?" },
  M11: { "es-informal": "cual es el metodo que mas usamos", "en-informal": "what method do we use the most?" },
  M12: { "es-informal": "en octubre cuantas con marcha atras", "en-informal": "how many times did we pull out in October?" },
  N01: { "es-informal": "y el ultimo encuentro cual fue", "en-informal": "which was our last encounter?" },
  N02: { "es-informal": "cuales son los encuentros con iker", "en-informal": "what encounters did I have with Iker?" },
  N03: { "es-informal": "cuantas sesiones hubo en el encuentro del 2 al 3 de octubre", "en-informal": "the October 2 to 3 encounter, how many sessions?" },
  N04: { "es-informal": "el encuentro del 2 de octubre con quien fue", "en-informal": "who was I with in the encounter on October 2?" },
  N05: { "es-informal": "el viaje de prueba cuando fue", "en-informal": "when did the Viaje de prueba happen?" },
  N06: { "es-informal": "cual encuentro duro mas", "en-informal": "which encounter lasted the longest?" },
  N07: { "es-informal": "el encuentro de la luna de miel cuantas sesiones tiene", "en-informal": "how many sessions does the honeymoon encounter have?" },
  N08: { "es-informal": "y el primer encuentro cual fue", "en-informal": "which was the first encounter?" },
  H01: { "es-informal": "cuantas sesiones en casa", "es-sinonimo": "cuántas veces lo hemos hecho en la casa", "en-informal": "how many sessions at home?", "en-corta": "home sessions how many" },
  H02: { "es-informal": "y fuera de casa cuantas", "es-sinonimo": "cuántas veces no fue en casa", "en-informal": "how many sessions away from home?", "en-formal": "How many sessions were not at home?" },
  H03: { "es-informal": "con marta en casa cuantas veces", "en-informal": "at home with Marta how many?" },
  H04: { "es-informal": "con iker fuera de casa cuantas", "en-informal": "how many times was I away from home with Iker?" },
  H05: { "es-informal": "en casa en noviembre cuantas veces", "en-informal": "at home in November how many?" },
  H06: { "es-informal": "en noviembre cuantas fuera de casa", "en-informal": "in November how many away from home?" },
  K01: { "es-informal": "en que fase esta hoy", "en-informal": "which phase is she in today?" },
  K02: { "es-informal": "esta en la fase lutea?", "en-informal": "is she in her luteal phase?" },
  K03: { "es-informal": "cuantas sesiones con marta en la lutea", "en-informal": "luteal phase sessions with Marta?" },
  K04: { "es-informal": "con marta cuantas en fase tranquila", "en-informal": "how many times with Marta in the quiet phase?" },
  K05: { "es-informal": "cuantas veces con marta con su regla", "es-sinonimo": "cuántas veces con Marta mientras tenía la regla", "en-informal": "how many sessions with Marta on her period?" },
  K06: { "es-informal": "cuantas sesiones con marta en sus dias fertiles", "en-informal": "how many sessions with Marta in her fertile phase?" },
  K07: { "es-informal": "en que fase cayo la ultima sesion", "en-informal": "which phase did the last session fall in?" },
  K08: { "es-informal": "en noviembre cuantas con marta en fase tranquila", "en-informal": "how many with Marta in the quiet phase in November?" },
  K09: { "es-informal": "que es eso de la fase lutea", "en-informal": "what does luteal phase mean?" },
  K10: { "es-informal": "cuales fases hay en el ciclo", "en-informal": "which phases does the cycle have?" },
  K11: { "es-informal": "cuantos dias dura la fase lutea", "en-informal": "how many days is the luteal phase?" },
  K12: { "es-informal": "cuando vuelve a ovular", "en-informal": "when is her next ovulation?" },
  K13: { "es-informal": "cuando comenzo la fase lutea", "en-informal": "when did the luteal phase begin?" },
  K14: { "es-informal": "cuando se acaba la fase tranquila", "en-informal": "when will the quiet phase end?" },
  K15: { "es-informal": "la ultima vez estaba fertil?", "en-informal": "was she fertile last time?" },
  Q01: { "es-informal": "cuantas veces en cuatro patas", "en-informal": "how many times from behind?" },
  Q02: { "es-informal": "la ultima vez de perrito cuando fue", "en-informal": "last time doggy style?" },
  Q03: { "es-informal": "cuantas veces con ella arriba", "en-informal": "cowgirl how many times?" },
  Q04: { "es-informal": "cuantas veces de vaquera al reves", "en-informal": "reverse cowgirl count" },
  Q05: { "es-informal": "cuantas veces lo hicimos parados", "en-informal": "how many standing sessions?" },
  Q06: { "es-informal": "la primera vez de cucharita cuando fue", "en-informal": "when was the first time spooning?" },
  Q07: { "es-informal": "que dias fueron de pie", "en-informal": "what days standing?" },
};

/* Adjudicación tras la primera corrida (asentada en
   corridas/ciego-p2-primera-corrida.json): la celda P03 juzga la
   ausencia por el nombre, y su hecho nombraba «Rosa», el nombre del
   banco propio; este banco pregunta por «Paula». Las 4 respuestas que
   nombraban la ausencia de Paula eran correctas y el banco las daba
   por mal. El hecho sigue el nombre preguntado. */
const FACTS_CIEGO: Record<string, { es: string[]; en: string[] }> = {
  P03: { es: ["Paula", "(no |ning|nadie|0)"], en: ["Paula", "(no |none|nobody|not|0)"] },
};

export function corridasCiegasP2(): CorridaP2[] {
  const out: CorridaP2[] = [];
  for (const c of CELDAS_P2) {
    for (const [reg, q] of Object.entries(CIEGO_P2[c.id] ?? {}) as [Registro, string][]) {
      const lang = reg.startsWith("en") ? "en" : "es";
      for (const d of c.diarios) {
        out.push({ key: `${c.id}/${reg}/${d}`, celda: c.id, zona: c.zona, registro: reg, lang, diario: d, q, answerable: c.answerable, ausencia: Boolean(c.ausencia), facts: FACTS_CIEGO[c.id] ? FACTS_CIEGO[c.id][lang] : lang === "es" ? c.factsEs : c.factsEn });
      }
    }
  }
  return out;
}
