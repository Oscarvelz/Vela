/* BANCO DEL PAQUETE 5 — el método cruzado y el «sin método» guardado
 * (Relevo de Duet).
 *
 * La clase, del resto del banco ciego 3 medido por la sonda de esta
 * mano contra 9667965 (métodos: bien 7, consulta 1, mal 11 de 19): el
 * «sin método» cuenta 0 porque el lector cuenta la lista vacía y el
 * diario guarda el método «none» asentado; lo mismo cruzado con
 * persona, mes y fase; las fechas de las sesiones sin método caen en
 * el total de encuentros; el fragmento método×mes cae en la frontera
 * genérica; «terminamos afuera» no se oye como marcha atrás; la
 * sesión con dos métodos guardados no tiene lector; y donde ninguna
 * sesión guarda método alguno, la cuenta de un método se contesta
 * con un 0 medido cuando su verdad es la ausencia.
 *
 * Las verdades salen del piso del paquete (piso-paquete5.ts), con las
 * cuentas en su cabecera. Las celdas de ZS van con ausencia: la
 * respuesta bien es la ausencia dicha (el diario no guarda métodos),
 * no un 0 ni la frontera genérica. Datos inventados. */
import type { Corrida } from "./banco-ontologia";

type C5 = Omit<Corrida, "diario"> & { diario: "Z" | "ZS"; ausencia?: boolean };

const C: C5[] = [
  { key: "p5-01/es-formal/Z", celda: "met-none", zona: "metodos", registro: "es-formal", lang: "es", diario: "Z", q: "¿Cuántas sesiones se registraron sin método?", answerable: true, facts: ["sin método", "\\b4\\b"] },
  { key: "p5-02/en-formal/Z", celda: "met-none", zona: "metodos", registro: "en-formal", lang: "en", diario: "Z", q: "How many sessions were recorded with no method?", answerable: true, facts: ["no method", "\\b4\\b"] },
  { key: "p5-03/es-informal/Z", celda: "met-none-fechas", zona: "metodos", registro: "es-informal", lang: "es", diario: "Z", q: "¿en qué fechas fue sin nada?", answerable: true, facts: ["sin método", "20 de septiembre de 2026", "15 de octubre de 2026", "30 de octubre de 2026", "14 de noviembre de 2026"] },
  { key: "p5-04/en-informal/Z", celda: "met-none-fechas", zona: "metodos", registro: "en-informal", lang: "en", diario: "Z", q: "yo when we did it with nothing, what dates", answerable: true, facts: ["no method", "September 20, 2026", "October 15, 2026", "October 30, 2026", "November 14, 2026"] },
  { key: "p5-05/es-informal/Z", celda: "met-none-mes", zona: "metodos", registro: "es-informal", lang: "es", diario: "Z", q: "en nobiembre, cuantas veces sin nada", answerable: true, facts: ["sin método", "noviembre", "\\b1\\b"] },
  { key: "p5-06/en-informal/Z", celda: "met-none-mes", zona: "metodos", registro: "en-informal", lang: "en", diario: "Z", q: "in november, how many times with nothing", answerable: true, facts: ["no method", "November", "\\b1\\b"] },
  { key: "p5-07/es-informal/Z", celda: "met-none-persona", zona: "metodos", registro: "es-informal", lang: "es", diario: "Z", q: "¿Marta Prueba sin método, cuántas veces?", answerable: true, facts: ["sin método", "Marta", "\\b4\\b"] },
  { key: "p5-08/en-informal/Z", celda: "met-none-persona", zona: "metodos", registro: "en-informal", lang: "en", diario: "Z", q: "with Marta Prueba, how many times with nothing", answerable: true, facts: ["no method", "Marta", "\\b4\\b"] },
  { key: "p5-09/es-formal/Z", celda: "met-none-fase", zona: "metodos", registro: "es-formal", lang: "es", diario: "Z", q: "¿Cuántas sesiones sin método cayeron en el periodo?", answerable: true, facts: ["sin método", "periodo", "\\b1\\b"] },
  { key: "p5-10/en-informal/Z", celda: "met-none-fase", zona: "metodos", registro: "en-informal", lang: "en", diario: "Z", q: "yo any no protection sessions while she was in her period", answerable: true, facts: ["no method", "period", "\\b1\\b"] },
  { key: "p5-11/es-corta/Z", celda: "met-mes-frag", zona: "metodos", registro: "es-corta", lang: "es", diario: "Z", q: "¿diciembre, marcha atrás?", answerable: true, facts: ["marcha atrás", "diciembre", "\\b1\\b"] },
  { key: "p5-12/en-corta/Z", celda: "met-mes-frag", zona: "metodos", registro: "en-corta", lang: "en", diario: "Z", q: "december, pulling out?", answerable: true, facts: ["pullout", "December", "\\b1\\b"] },
  { key: "p5-13/es-informal/Z", celda: "met-afuera", zona: "metodos", registro: "es-informal", lang: "es", diario: "Z", q: "cuando terminamos afuera, cuantas veces fue eso", answerable: true, facts: ["marcha atrás", "\\b3\\b"] },
  { key: "p5-14/en-informal/Z", celda: "met-afuera", zona: "metodos", registro: "en-informal", lang: "en", diario: "Z", q: "when we finished outside, how many times was that", answerable: true, facts: ["pullout", "\\b3\\b"] },
  { key: "p5-15/es-formal/Z", celda: "met-dos", zona: "metodos", registro: "es-formal", lang: "es", diario: "Z", q: "¿Qué sesión trae dos métodos guardados?", answerable: true, facts: ["5 de noviembre de 2026", "píldora", "condón"] },
  { key: "p5-16/en-formal/Z", celda: "met-dos", zona: "metodos", registro: "en-formal", lang: "en", diario: "Z", q: "Which session has two methods saved?", answerable: true, facts: ["November 5, 2026", "pill", "condom"] },
  /* Control: la cuenta llana de un método guardado, que ya contesta
     el lector del conjunto, no la roba este paquete. */
  { key: "p5-17/es-formal/Z", celda: "met-control", zona: "metodos", registro: "es-formal", lang: "es", diario: "Z", q: "¿Cuántas sesiones guardan condón?", answerable: true, facts: ["\\b3\\b", "condón"] },
  { key: "p5-18/en-formal/Z", celda: "met-control", zona: "metodos", registro: "en-formal", lang: "en", diario: "Z", q: "How many sessions keep a condom?", answerable: true, facts: ["\\b3\\b", "condom"] },
  { key: "p5-19/es-formal/ZS", celda: "met-ausencia", zona: "metodos", registro: "es-formal", lang: "es", diario: "ZS", q: "¿Cuántas de mis sesiones se registraron con condón?", answerable: true, ausencia: true, facts: ["condón", "no guarda"] },
  { key: "p5-20/en-formal/ZS", celda: "met-ausencia", zona: "metodos", registro: "en-formal", lang: "en", diario: "ZS", q: "How many of my sessions were recorded with a condom?", answerable: true, ausencia: true, facts: ["condom", "no method"] },
  { key: "p5-21/es-formal/ZS", celda: "met-ausencia", zona: "metodos", registro: "es-formal", lang: "es", diario: "ZS", q: "¿Cuántas de mis sesiones fueron sin método?", answerable: true, ausencia: true, facts: ["método", "no guarda"] },
  { key: "p5-22/en-formal/ZS", celda: "met-ausencia", zona: "metodos", registro: "en-formal", lang: "en", diario: "ZS", q: "How many of my sessions were with no method?", answerable: true, ausencia: true, facts: ["no method", "does not record"] },
];

export function corridasP5(): C5[] {
  return C;
}
