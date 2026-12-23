/* BANCO DEL PAQUETE 7 — en casa (Relevo de Duet).
 *
 * La clase, del resto del banco ciego 3 medido por la sonda de esta
 * mano contra el motor del paquete 6 (en casa: bien 1, mal 3): el
 * salón oído por dictado con el artículo fundido («enel salon») no
 * llega a ningún lector; las fechas de las sesiones de un lugar no
 * tienen lector que las liste y caen en el total del diario; y el
 * lugar guardado con nombre propio «home», preguntado como tal, se
 * busca como palabra en los textos y da 0. La ley de la clase
 * (Oscar, 2026-12-22): «en casa» = Bedroom, Living room, Shower y
 * Hotel, más un lugar guardado llamado casa u home.
 *
 * Las verdades salen del piso del paquete (piso-paquete7.ts), con las
 * cuentas en su cabecera. Datos inventados. */
import type { Corrida } from "./banco-ontologia";

type C7 = Omit<Corrida, "diario"> & { diario: "U" | "US" };

const C: C7[] = [
  { key: "p7-01/es-formal/U", celda: "casa-clase", zona: "en-casa", registro: "es-formal", lang: "es", diario: "U", q: "¿Cuántas sesiones fueron en casa?", answerable: true, facts: ["\\b10\\b", "casa"] },
  { key: "p7-02/en-formal/U", celda: "casa-clase", zona: "en-casa", registro: "en-formal", lang: "en", diario: "U", q: "How many sessions were at home?", answerable: true, facts: ["\\b10\\b", "home"] },
  { key: "p7-03/es-informal/U", celda: "casa-clase", zona: "en-casa", registro: "es-informal", lang: "es", diario: "U", q: "en casa, cuantas veces", answerable: true, facts: ["\\b10\\b"] },
  { key: "p7-04/es-informal/U", celda: "casa-dictado", zona: "en-casa", registro: "es-informal", lang: "es", diario: "U", q: "enel salon, cuantas veces estubimos", answerable: true, facts: ["sala", "\\b2\\b"] },
  { key: "p7-05/es-informal/U", celda: "casa-dictado", zona: "en-casa", registro: "es-informal", lang: "es", diario: "U", q: "enel dormitorio, cuantas veces", answerable: true, facts: ["dormitorio", "\\b3\\b"] },
  { key: "p7-06/en-formal/U", celda: "casa-fechas-lugar", zona: "en-casa", registro: "en-formal", lang: "en", diario: "U", q: "On which dates were sessions recorded at the hotel?", answerable: true, facts: ["hotel", "August 9, 2026", "September 24, 2026"] },
  { key: "p7-07/es-formal/U", celda: "casa-fechas-propio", zona: "en-casa", registro: "es-formal", lang: "es", diario: "U", q: "¿En qué fechas se registraron sesiones con el lugar propio «home»?", answerable: true, facts: ["home", "1 de noviembre de 2026", "6 de diciembre de 2026"] },
  { key: "p7-08/es-formal/U", celda: "casa-propio-cuenta", zona: "en-casa", registro: "es-formal", lang: "es", diario: "U", q: "¿Cuántas sesiones hubo en el lugar home?", answerable: true, facts: ["\\b2\\b", "home"] },
  { key: "p7-09/en-formal/U", celda: "casa-fechas-propio", zona: "en-casa", registro: "en-formal", lang: "en", diario: "U", q: "On which dates were sessions recorded at the place called home?", answerable: true, facts: ["home", "November 1, 2026", "December 6, 2026"] },
  { key: "p7-10/en-formal/US", celda: "casa-clase", zona: "en-casa", registro: "en-formal", lang: "en", diario: "US", q: "How many sessions were at home?", answerable: true, facts: ["\\b4\\b"] },
  { key: "p7-11/es-formal/US", celda: "casa-fechas-lugar", zona: "en-casa", registro: "es-formal", lang: "es", diario: "US", q: "¿En qué fechas fueron las sesiones en el hotel?", answerable: true, facts: ["hotel", "11 de octubre de 2026"] },
  { key: "p7-12/es-informal/U", celda: "casa-control", zona: "en-casa", registro: "es-informal", lang: "es", diario: "U", q: "en la oficina, cuantas veces", answerable: true, facts: ["\\b1\\b", "Oficina"] },
  { key: "p7-13/es-formal/U", celda: "casa-control", zona: "en-casa", registro: "es-formal", lang: "es", diario: "U", q: "¿Cuántas sesiones hay en total?", answerable: true, facts: ["\\b12\\b"] },
  { key: "p7-14/es-formal/U", celda: "casa-control", zona: "en-casa", registro: "es-formal", lang: "es", diario: "U", q: "¿Cuántas sesiones fueron en el dormitorio?", answerable: true, facts: ["\\b3\\b", "Dormitorio"] },
];

export function corridasP7(): C7[] {
  return C;
}
