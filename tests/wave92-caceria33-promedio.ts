/* wave92 — la cacería 33: la puerta de las estadísticas
 * perdía sus dos palabras deformadas: «promdio» y
 * «avrage» caían en la frontera genérica donde sus
 * gemelas contestan su número, y «mehor» y «bst»
 * perdían la frontera de su puerta que pide el medidor.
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
  check("promdio contesta su número", pair("¿Cuál es mi promedio?", "¿cuál es mi promdio?", "es"), "");
  check("promdio con alcance contesta", pair("¿Cuál es mi promedio con Marta?", "¿cuál es mi promdio con Marta?", "es"), "");
  check("avrage contesta su número", pair("What is my average?", "what is my avrage?", "en"), "");
  check("mehor alcanza la frontera de su puerta", pair("¿Cuál fue mi mejor sesión?", "¿cuál fue mi mehor sesión?", "es"), "");
  check("bst alcanza la frontera de su puerta", pair("What was my best session?", "what was my bst session?", "en"), "");
}

console.log(`wave92-caceria33-promedio: ${breaks}/5`);
