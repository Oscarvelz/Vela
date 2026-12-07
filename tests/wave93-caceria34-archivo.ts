/* wave93 — la cacería 34: «pehor» (una h insertada, no
 * una sustitución: ninguna familia la genera) perdía la
 * frontera de su puerta, y «archibadas» en el conteo
 * contestaba solo el total, omitiendo en silencio el
 * conteo archivado pedido: la forma de la cacería 9.
 * Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const pair = (a: string, b: string, lang: "es" | "en") => {
  const ra = askVelaLogic(a, P, lang, "2026-12-04");
  const rb = askVelaLogic(b, P, lang, "2026-12-04");
  return ra.status === rb.status && ra.text === rb.text;
};

{
  check("pehor alcanza la frontera de su puerta", pair("¿Cuál fue mi peor sesión?", "¿cuál fue mi pehor sesión?", "es"), "");
  check("wrst alcanza la frontera de su puerta", pair("What was my worst session?", "what was my wrst session?", "en"), "");
  check("archibado contesta", pair("¿Qué tengo archivado?", "¿qué tengo archibado?", "es"), "");
  check("archibadas cuenta lo archivado", pair("¿Cuántas sesiones tengo archivadas?", "¿cuántas sesiones tengo archibadas?", "es"), "");
  check("archved contesta", pair("What do I have archived?", "what do I have archved?", "en"), "");
}

console.log(`wave93-caceria34-archivo: ${breaks}/5`);
