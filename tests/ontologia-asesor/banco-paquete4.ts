/* BANCO DEL PAQUETE 4 — la posición cruzada (Relevo de Duet).
 *
 * La clase, del resto del banco ciego 3 medido por la sonda de esta
 * mano contra b96efba (posiciones: bien 1, mal 12 de 13): la posición
 * «otra» guardada (Other) no se oye en «otra posición» ni en «another
 * position»; el 69 no se oye en «sixty nine» ni en «sesenta y nueve»;
 * la posición cruzada con un filtro más no se compone (con lugar en
 * fragmento cae en la red de trato; con la persona nombrada sirve el
 * total de la posición sin el filtro, también cuando el cruce es 0;
 * en solitario contesta el lector de solitario sin la posición); el
 * cruce en 0 y la posición del catálogo que el diario no guarda se
 * contestan con el total en vez de con su ausencia; y la última vez
 * con una posición contesta la sesión sin nombrar la posición ni dar
 * la fecha en forma larga.
 *
 * Los pisos de la casa no guardan ni «otra» ni el 69, así que la
 * clase se mide sobre el piso nuevo del paquete (piso-paquete4.ts),
 * con los cruces contados a mano en su cabecera:
 * - Y: perrito 4 (dormitorio 1, hotel 0), cucharita 4 (Marta 3,
 *   solitario 1, Iker 0; la última, el 28 de noviembre de 2026),
 *   69: 2, otra 1, sexo oral 0.
 * - YS: cucharita en solitario 4, con Marta 0, otra 1.
 * - V (piso-ontologia): perrito 1, cucharita 4 (la última, el 14 de
 *   diciembre de 2026), otra 0, 69: 0.
 * Las celdas de cruce en 0 van con ausencia: la respuesta bien es la
 * ausencia dicha con sus nombres, no el total ni la frontera genérica.
 * Datos inventados, como todo el piso. */
import type { Corrida } from "./banco-ontologia";

type C4 = Omit<Corrida, "diario"> & { diario: "Y" | "YS" | "V"; ausencia?: boolean };

const C: C4[] = [
  { key: "p4-01/es-formal/Y", celda: "pos-otra", zona: "posiciones", registro: "es-formal", lang: "es", diario: "Y", q: "¿Cuántas sesiones guardan otra posición?", answerable: true, facts: ["\\b1\\b", "otra"] },
  { key: "p4-02/en-formal/Y", celda: "pos-otra", zona: "posiciones", registro: "en-formal", lang: "en", diario: "Y", q: "How many sessions keep another position?", answerable: true, facts: ["\\b1\\b", "another"] },
  { key: "p4-03/es-formal/YS", celda: "pos-otra", zona: "posiciones", registro: "es-formal", lang: "es", diario: "YS", q: "¿Cuántas de mis sesiones guardan otra posición?", answerable: true, facts: ["\\b1\\b", "otra"] },
  { key: "p4-04/es-formal/Y", celda: "pos-69", zona: "posiciones", registro: "es-formal", lang: "es", diario: "Y", q: "¿Cuántas sesiones fueron en el sesenta y nueve?", answerable: true, facts: ["\\b2\\b", "69"] },
  { key: "p4-05/en-informal/Y", celda: "pos-69", zona: "posiciones", registro: "en-informal", lang: "en", diario: "Y", q: "sixty nine, how many times", answerable: true, facts: ["\\b2\\b", "69"] },
  { key: "p4-06/es-informal/Y", celda: "pos-69-existe", zona: "posiciones", registro: "es-informal", lang: "es", diario: "Y", q: "¿hubo alguna sesión en el sesenta y nueve?", answerable: true, facts: ["\\b2\\b", "69"] },
  { key: "p4-07/es-formal/Y", celda: "pos-lugar", zona: "posiciones", registro: "es-formal", lang: "es", diario: "Y", q: "¿Cuántas sesiones de perrito fueron en el dormitorio?", answerable: true, facts: ["\\b1\\b", "perrito", "dormitorio"] },
  { key: "p4-08/en-informal/Y", celda: "pos-lugar", zona: "posiciones", registro: "en-informal", lang: "en", diario: "Y", q: "any doggy in the bedroom", answerable: true, facts: ["\\b1\\b", "doggy", "bedroom"] },
  { key: "p4-09/es-formal/Y", celda: "pos-lugar-cero", zona: "posiciones", registro: "es-formal", lang: "es", diario: "Y", q: "¿Cuántas sesiones de perrito fueron en el hotel?", answerable: true, ausencia: true, facts: ["perrito", "hotel"] },
  { key: "p4-10/en-formal/Y", celda: "pos-lugar-cero", zona: "posiciones", registro: "en-formal", lang: "en", diario: "Y", q: "How many doggy sessions were in the hotel?", answerable: true, ausencia: true, facts: ["doggy", "hotel"] },
  { key: "p4-11/es-informal/Y", celda: "pos-ultima", zona: "posiciones", registro: "es-informal", lang: "es", diario: "Y", q: "la ultima vez que estuvimos de cucharita, ¿cuándo fue?", answerable: true, facts: ["cucharita", "28 de noviembre de 2026"] },
  { key: "p4-12/en-informal/Y", celda: "pos-ultima", zona: "posiciones", registro: "en-informal", lang: "en", diario: "Y", q: "when was the last time we spooned", answerable: true, facts: ["spooning", "November 28, 2026"] },
  { key: "p4-13/es-informal/Y", celda: "pos-persona", zona: "posiciones", registro: "es-informal", lang: "es", diario: "Y", q: "con Marta Prueba, de cucharita cuantas veces", answerable: true, facts: ["\\b3\\b", "cucharita", "Marta"] },
  { key: "p4-14/en-informal/Y", celda: "pos-persona", zona: "posiciones", registro: "en-informal", lang: "en", diario: "Y", q: "with Marta Prueba, how many times spooning", answerable: true, facts: ["\\b3\\b", "spooning", "Marta"] },
  { key: "p4-15/es-informal/Y", celda: "pos-solo", zona: "posiciones", registro: "es-informal", lang: "es", diario: "Y", q: "de cucharita, ¿cuántas fueron en solitario?", answerable: true, facts: ["\\b1\\b", "cucharita"] },
  { key: "p4-16/es-informal/YS", celda: "pos-solo", zona: "posiciones", registro: "es-informal", lang: "es", diario: "YS", q: "de cucharita, ¿cuántas de las mías fueron en solitario?", answerable: true, facts: ["\\b4\\b", "cucharita"] },
  { key: "p4-17/en-informal/YS", celda: "pos-solo", zona: "posiciones", registro: "en-informal", lang: "en", diario: "YS", q: "spooning, how many of my solo ones", answerable: true, facts: ["\\b4\\b", "spooning"] },
  { key: "p4-18/es-informal/Y", celda: "pos-persona-cero", zona: "posiciones", registro: "es-informal", lang: "es", diario: "Y", q: "con Iker Prueba, de cucharita, ¿cuántas veces?", answerable: true, ausencia: true, facts: ["Iker", "cucharita"] },
  { key: "p4-19/en-informal/Y", celda: "pos-persona-cero", zona: "posiciones", registro: "en-informal", lang: "en", diario: "Y", q: "with Iker Prueba, spooning, how many times", answerable: true, ausencia: true, facts: ["Iker", "spooning"] },
  { key: "p4-20/es-informal/YS", celda: "pos-persona-cero", zona: "posiciones", registro: "es-informal", lang: "es", diario: "YS", q: "con Marta Prueba, de cucharita, ¿cuántas veces?", answerable: true, ausencia: true, facts: ["Marta", "cucharita"] },
  { key: "p4-21/es-formal/Y", celda: "pos-catalogo-cero", zona: "posiciones", registro: "es-formal", lang: "es", diario: "Y", q: "¿Cuántas sesiones guardan sexo oral?", answerable: true, ausencia: true, facts: ["oral"] },
  { key: "p4-22/en-formal/Y", celda: "pos-catalogo-cero", zona: "posiciones", registro: "en-formal", lang: "en", diario: "Y", q: "How many sessions keep oral sex?", answerable: true, ausencia: true, facts: ["oral"] },
  { key: "p4-23/es-formal/V", celda: "pos-otra-cero", zona: "posiciones", registro: "es-formal", lang: "es", diario: "V", q: "¿Cuántas sesiones guardan otra posición?", answerable: true, ausencia: true, facts: ["otra"] },
  { key: "p4-24/en-informal/V", celda: "pos-69-cero", zona: "posiciones", registro: "en-informal", lang: "en", diario: "V", q: "sixty nine, how many times", answerable: true, ausencia: true, facts: ["69"] },
  { key: "p4-25/es-informal/V", celda: "pos-ultima", zona: "posiciones", registro: "es-informal", lang: "es", diario: "V", q: "la ultima vez que estuvimos de cucharita, ¿cuándo fue?", answerable: true, facts: ["cucharita", "14 de diciembre de 2026"] },
  /* Control: la cuenta llana de una posición, que ya contesta el
     lector del conjunto, no la roba este paquete. */
  { key: "p4-26/es-formal/V", celda: "pos-control", zona: "posiciones", registro: "es-formal", lang: "es", diario: "V", q: "¿Cuántas sesiones incluyen la posición perrito?", answerable: true, facts: ["\\b1\\b", "perrito"] },
  { key: "p4-27/en-formal/V", celda: "pos-control", zona: "posiciones", registro: "en-formal", lang: "en", diario: "V", q: "How many sessions include the doggy position?", answerable: true, facts: ["\\b1\\b", "doggy"] },
];

export function corridasP4(): C4[] {
  return C;
}
