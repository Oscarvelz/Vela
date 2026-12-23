/* El banco del paquete 3 (rama asesor/ontologia-v1, Relevo de Duet):
 * el encuentro sin título como referente. Frases de esta mano, sobre
 * los pisos W/WS (piso-paquete2), V/VS (piso-ontologia) y X
 * (piso-paquete3, donde no hay ninguno sin título).
 *
 * La clase: toda pregunta que se apoya en el encuentro sin título
 * (si hay uno, cuántas sesiones tiene, sus fechas, su lugar, sus
 * métodos, sus problemas, su fase, sus vecinos, qué encuentro guarda
 * una sesión, cuántos tienen título, si hay encuentros con una
 * persona o en un lugar) caía en el total del diario o en «no hay
 * encuentro con ese nombre». El referente se resuelve por la ley de
 * la casa: el sin título se nombra por su tramo y su persona.
 *
 * En W hay 10 encuentros sin título: el guardado del 2 al 3 de
 * octubre con Iker (2 sesiones) y 9 cascarones de un día. El
 * referente de «el encuentro sin título» es el de más sesiones.
 * Nombres sintéticos. Nada real. */
import type { Corrida } from "./banco-ontologia";

type C3 = Omit<Corrida, "diario"> & { diario: "W" | "WS" | "V" | "VS" | "X" };

const NOMBRE_W = "del 2 al 3 de octubre con Iker Prueba";
const NAME_W = "from October 2 to 3 with Iker Prueba";

const C: C3[] = [
  { key: "p3-01/es-formal/W", celda: "est-existencia", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Hay algún encuentro guardado sin título?", answerable: true, facts: [NOMBRE_W, "9"] },
  { key: "p3-02/en-informal/W", celda: "est-existencia", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "W", q: "yo do i have any untitled encounter saved", answerable: true, facts: [NAME_W, "9"] },
  { key: "p3-03/es-formal/W", celda: "est-sesiones", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Cuántas sesiones tiene el encuentro sin título?", answerable: true, facts: [NOMBRE_W, "2 sesiones"] },
  { key: "p3-04/en-corta/W", celda: "est-sesiones", zona: "sin-titulo", registro: "en-corta", lang: "en", diario: "W", q: "untitled, how many sessions?", answerable: true, facts: [NAME_W, "2 sessions"] },
  { key: "p3-05/es-informal/W", celda: "est-fechas", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "W", q: "el encuentro sin título, ¿cuándo fue?", answerable: true, facts: [NOMBRE_W] },
  { key: "p3-06/en-formal/W", celda: "est-fechas", zona: "sin-titulo", registro: "en-formal", lang: "en", diario: "W", q: "Which dates does the untitled encounter cover?", answerable: true, facts: [NAME_W] },
  { key: "p3-07/es-formal/W", celda: "est-lugar", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿En qué lugar fueron las sesiones del encuentro sin título?", answerable: true, facts: [NOMBRE_W, "hotel"] },
  { key: "p3-08/es-formal/W", celda: "est-metodos", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Qué métodos se registraron en el encuentro sin título?", answerable: true, facts: [NOMBRE_W, "marcha atrás", "condón"] },
  { key: "p3-09/en-informal/W", celda: "est-metodos", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "W", q: "what methods were used in the untitled encounter", answerable: true, facts: [NAME_W, "pullout", "condom"] },
  { key: "p3-10/es-formal/W", celda: "est-problemas", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Qué problemas se anotaron en el encuentro sin título?", answerable: true, facts: [NOMBRE_W, "ningún problema"] },
  { key: "p3-11/en-formal/W", celda: "est-vecinos", zona: "sin-titulo", registro: "en-formal", lang: "en", diario: "W", q: "Which encounter comes right before the untitled one?", answerable: true, facts: [NAME_W, "from September 26 with Iker Prueba"] },
  { key: "p3-12/es-informal/W", celda: "est-vecinos", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "W", q: "¿y el encuentro que sigue al sin título?", answerable: true, facts: [NOMBRE_W, "del 17 de octubre con Marta Prueba"] },
  { key: "p3-13/es-corta/W", celda: "est-cuantos", zona: "sin-titulo", registro: "es-corta", lang: "es", diario: "W", q: "¿cuántos encuentros sin título hay?", answerable: true, facts: ["10"] },
  { key: "p3-14/es-formal/W", celda: "est-con-titulo", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Cuántos encuentros tienen título?", answerable: true, facts: ["1 de los 11", "Viaje de prueba"] },
  { key: "p3-15/es-formal/W", celda: "est-sesion", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Qué encuentro corresponde a la sesión del 2 de octubre?", answerable: true, facts: ["2 de octubre de 2026", NOMBRE_W] },
  { key: "p3-16/en-informal/W", celda: "est-sesion", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "W", q: "october 3, which encounter was that session in", answerable: true, facts: ["October 3, 2026", NAME_W] },
  { key: "p3-17/es-informal/W", celda: "est-persona", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "W", q: "oye ¿hay algún encuentro con Marta Prueba?", answerable: true, facts: ["hay 8", "Viaje de prueba"] },
  { key: "p3-18/es-formal/W", celda: "est-persona-ausente", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "W", q: "¿Hay algún encuentro con Paula Prueba?", answerable: true, facts: ["Paula Prueba", "No hay ningún encuentro"] },
  { key: "p3-19/es-informal/V", celda: "est-lugar", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "V", q: "¿hay algún encuentro en el carro?", answerable: true, facts: ["hay 2", "15 de diciembre con Lía Prueba"] },
  { key: "p3-20/es-formal/V", celda: "est-fase", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "V", q: "¿En qué fase estaba Lía Prueba en el encuentro sin título del 5 de septiembre?", answerable: true, facts: ["del 5 de septiembre con Lía Prueba", "periodo"] },
  { key: "p3-21/en-informal/V", celda: "est-fase", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "V", q: "what phase was she in for the untitled encounter of december 15", answerable: true, facts: ["from December 15 with Lía Prueba", "quiet"] },
  { key: "p3-22/es-corta/W", celda: "est-fecha-desnuda", zona: "sin-titulo", registro: "es-corta", lang: "es", diario: "W", q: "¿2 de octubre?", answerable: true, facts: ["2 de octubre de 2026", NOMBRE_W] },
  { key: "p3-23/en-formal/WS", celda: "est-existencia", zona: "sin-titulo", registro: "en-formal", lang: "en", diario: "WS", q: "Is there an untitled encounter in my journal?", answerable: true, facts: [NAME_W, "9"] },
  { key: "p3-24/es-informal/WS", celda: "est-sesiones", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "WS", q: "el sin título, ¿cuántas sesiones trae?", answerable: true, facts: [NOMBRE_W, "2 sesiones"] },
  { key: "p3-25/es-formal/X", celda: "est-ausente", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "X", q: "¿Hay algún encuentro guardado sin título?", answerable: true, facts: ["No hay ningún encuentro guardado sin título"] },
  { key: "p3-26/en-informal/X", celda: "est-ausente", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "X", q: "yo any untitled encounter saved", answerable: true, facts: ["no encounter saved without a title"] },
  { key: "p3-27/es-informal/X", celda: "est-ausente", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "X", q: "¿cuántas sesiones tiene el encuentro sin título?", answerable: true, facts: ["No hay ningún encuentro guardado sin título"] },
  { key: "p3-28/es-corta/X", celda: "est-con-titulo", zona: "sin-titulo", registro: "es-corta", lang: "es", diario: "X", q: "¿cuántos encuentros tienen título?", answerable: true, facts: ["Los 2 encuentros tienen título"] },
  { key: "p3-29/es-formal/X", celda: "est-sesion", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "X", q: "¿Qué encuentro guarda la sesión del 3 de octubre?", answerable: true, facts: ["3 de octubre de 2026", "Noche de hotel"] },
  { key: "p3-30/en-formal/W", celda: "est-sesion", zona: "sin-titulo", registro: "en-formal", lang: "en", diario: "W", q: "Which encounter was the session of November 8 in?", answerable: true, facts: ["November 8, 2026", "Viaje de prueba"] },
];

export function corridasP3(): C3[] {
  return C;
}
