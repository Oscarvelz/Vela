/* BANCO DEL PAQUETE 8 — el resto del encuentro sin título
 * (Relevo de Duet).
 *
 * La clase, del resto del banco ciego 3 medido por la sonda de esta
 * mano contra el motor del paquete 7 (encuentro sin título: bien
 * 19, mal 6): el diario del banco tiene UN solo encuentro sin
 * título y el lector del paquete 3 se construyó sobre un piso con
 * diez. La existencia con uno solo se contesta sin la cuenta; el
 * fragmento desnudo «untitled, how many?» contesta la cuenta de
 * encuentros cuando el banco pide las sesiones del único; y la
 * sesión→encuentro con dos fechas se lee con una sola.
 *
 * Las verdades salen del piso del paquete (piso-paquete8.ts), con
 * las cuentas en su cabecera. Datos inventados. */
import type { Corrida } from "./banco-ontologia";

type C8 = Omit<Corrida, "diario"> & { diario: "K" | "KS" };

const NOMBRE_K = "el encuentro del 2 al 3 de octubre con Marta Prueba";
const NAME_K = "the encounter from October 2 to 3 with Marta Prueba";

const C: C8[] = [
  { key: "p8-01/es-formal/K", celda: "est8-existencia-uno", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "K", q: "¿Hay algún encuentro guardado sin título?", answerable: true, facts: [NOMBRE_K, "hay 1"] },
  { key: "p8-02/en-formal/K", celda: "est8-existencia-uno", zona: "sin-titulo", registro: "en-formal", lang: "en", diario: "K", q: "Is there an encounter saved without a title?", answerable: true, facts: [NAME_K, "there is 1"] },
  { key: "p8-03/es-informal/K", celda: "est8-existencia-uno", zona: "sin-titulo", registro: "es-informal", lang: "es", diario: "K", q: "oye hay un encuentro que no tiene titulo, cual es", answerable: true, facts: [NOMBRE_K, "hay 1"] },
  { key: "p8-04/en-corta/K", celda: "est8-fragmento-uno", zona: "sin-titulo", registro: "en-corta", lang: "en", diario: "K", q: "untitled, how many?", answerable: true, facts: [NAME_K, "2 sessions"] },
  { key: "p8-05/es-formal/K", celda: "est8-dos-fechas", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "K", q: "¿Qué encuentro corresponde a las sesiones del 2 y el 3 de octubre?", answerable: true, facts: ["2 de octubre de 2026", NOMBRE_K] },
  { key: "p8-06/en-informal/K", celda: "est8-dos-fechas", zona: "sin-titulo", registro: "en-informal", lang: "en", diario: "K", q: "which encounter holds the sessions of october 2 and 3", answerable: true, facts: ["October 2, 2026", NAME_K] },
  { key: "p8-07/es-formal/K", celda: "est8-control", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "K", q: "¿Cuántos encuentros sin título hay?", answerable: true, facts: ["\\b1\\b", "sin título"] },
  { key: "p8-08/es-formal/KS", celda: "est8-control", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "KS", q: "¿Hay algún encuentro guardado sin título?", answerable: true, facts: ["sin título más"] },
  { key: "p8-09/en-corta/KS", celda: "est8-control", zona: "sin-titulo", registro: "en-corta", lang: "en", diario: "KS", q: "untitled, how many?", answerable: true, facts: ["2 untitled encounters"] },
  { key: "p8-10/es-formal/K", celda: "est8-control", zona: "sin-titulo", registro: "es-formal", lang: "es", diario: "K", q: "¿Cuántas sesiones tiene el encuentro sin título?", answerable: true, facts: [NOMBRE_K, "2 sesiones"] },
];

export function corridasP8(): C8[] {
  return C;
}
