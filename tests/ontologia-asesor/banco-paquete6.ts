/* BANCO DEL PAQUETE 6 — el fragmento y el encuentro nombrado
 * (Relevo de Duet).
 *
 * La clase, del resto del banco ciego 3 medido por la sonda de esta
 * mano contra 184d78e (fragmentos: mal 8 de 8): el total de una
 * persona nombrada con ruido se contesta con un cruce que nadie
 * pidió; el fragmento desnudo de lugar cae en el total del diario;
 * el encuentro con título preguntado por su título entre comillas se
 * busca como palabra en los textos; y la fecha de un encuentro
 * nombrado se contesta con la forma entera del encuentro cuando lo
 * preguntado es solo su fecha, que el banco pide en su forma larga y
 * breve.
 *
 * Las verdades salen del piso del paquete (piso-paquete6.ts), con las
 * cuentas en su cabecera. Datos inventados. */
import type { Corrida } from "./banco-ontologia";

type C6 = Omit<Corrida, "diario"> & { diario: "T" | "TS" };

const C: C6[] = [
  { key: "p6-01/es-informal/T", celda: "frag-persona-total", zona: "fragmentos", registro: "es-informal", lang: "es", diario: "T", q: "oye y marta prueba, cuantas veces estuvo conmigo en total", answerable: true, facts: ["Marta Prueba", "\\b6\\b"] },
  { key: "p6-02/en-informal/T", celda: "frag-persona-total", zona: "fragmentos", registro: "en-informal", lang: "en", diario: "T", q: "so Marta Prueba, how many times in total", answerable: true, facts: ["Marta Prueba", "\\b6\\b"] },
  { key: "p6-03/es-informal/T", celda: "frag-lugar", zona: "fragmentos", registro: "es-informal", lang: "es", diario: "T", q: "al aire libre, cuantas veces", answerable: true, facts: ["\\b2\\b", "Al aire libre"] },
  { key: "p6-04/en-informal/T", celda: "frag-lugar", zona: "fragmentos", registro: "en-informal", lang: "en", diario: "T", q: "outdoors, like outside, how many", answerable: true, facts: ["\\b2\\b", "sessions"] },
  { key: "p6-05/es-formal/T", celda: "frag-titulo-cuenta", zona: "fragmentos", registro: "es-formal", lang: "es", diario: "T", q: "¿Cuántas sesiones tiene el encuentro «Viaje a la costa»?", answerable: true, facts: ["Viaje a la costa", "\\b2\\b"] },
  { key: "p6-06/en-formal/T", celda: "frag-titulo-cuenta", zona: "fragmentos", registro: "en-formal", lang: "en", diario: "T", q: "How many sessions belong to the encounter titled \"Viaje a la costa\"?", answerable: true, facts: ["Viaje a la costa", "\\b2\\b"] },
  { key: "p6-07/es-informal/T", celda: "frag-titulo-fecha", zona: "fragmentos", registro: "es-informal", lang: "es", diario: "T", q: "el de viaje a la costa, cuando fue eso", answerable: true, facts: ["Viaje a la costa", "del 24 al 26 de octubre"] },
  { key: "p6-08/en-informal/T", celda: "frag-titulo-fecha", zona: "fragmentos", registro: "en-informal", lang: "en", diario: "T", q: "the viaje a la costa one, when was that", answerable: true, facts: ["Viaje a la costa", "October 24", "October 26"] },
  { key: "p6-09/es-corta/T", celda: "frag-titulo-solo", zona: "fragmentos", registro: "es-corta", lang: "es", diario: "T", q: "¿Luna llena?", answerable: true, facts: ["Luna llena", "12 de noviembre"] },
  { key: "p6-10/en-corta/T", celda: "frag-titulo-solo", zona: "fragmentos", registro: "en-corta", lang: "en", diario: "T", q: "Luna llena?", answerable: true, facts: ["Luna llena", "November 12"] },
  { key: "p6-11/es-formal/TS", celda: "frag-titulo-cuenta", zona: "fragmentos", registro: "es-formal", lang: "es", diario: "TS", q: "¿Cuántas sesiones tiene el encuentro «Dos noches seguidas»?", answerable: true, facts: ["Dos noches seguidas", "\\b2\\b"] },
  { key: "p6-12/es-corta/TS", celda: "frag-titulo-solo", zona: "fragmentos", registro: "es-corta", lang: "es", diario: "TS", q: "¿Noche de lluvia?", answerable: true, facts: ["Noche de lluvia", "19 de septiembre"] },
  { key: "p6-13/en-informal/TS", celda: "frag-lugar", zona: "fragmentos", registro: "en-informal", lang: "en", diario: "TS", q: "outdoors, how many", answerable: true, facts: ["\\b1\\b", "session"] },
  { key: "p6-16/es-informal/T", celda: "frag-lugar-cero", zona: "fragmentos", registro: "es-informal", lang: "es", diario: "T", q: "en la oficina, cuantas veces", answerable: true, facts: ["Ninguna sesión", "Oficina"] },
  { key: "p6-17/en-informal/TS", celda: "frag-lugar-cero", zona: "fragmentos", registro: "en-informal", lang: "en", diario: "TS", q: "office, how many", answerable: true, facts: ["No session", "Office"] },
  /* Controles: el encuentro sin título sigue en su lector (paquete
     3) y la cuenta de encuentros con título también. */
  { key: "p6-14/es-formal/T", celda: "frag-control", zona: "fragmentos", registro: "es-formal", lang: "es", diario: "T", q: "¿De qué encuentro es la sesión del 2 de octubre?", answerable: true, facts: ["2 al 3 de octubre", "Iker"] },
  { key: "p6-15/en-formal/T", celda: "frag-control", zona: "fragmentos", registro: "en-formal", lang: "en", diario: "T", q: "How many encounters have a title?", answerable: true, facts: ["\\b2\\b", "title"] },
];

export function corridasP6(): C6[] {
  return C;
}
