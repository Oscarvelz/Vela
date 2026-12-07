/* wave100 — la cacería 44: el verbo de empezar perdía
 * su capítulo deformado en los dos idiomas («empieso»,
 * «sart») y la primera palabra del lector de lotes
 * perdía su tema en inglés («bach»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿cómo empieso?", P, "es", "2026-12-04");
  check("empieso abre su capítulo", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const en = askVelaLogic("how do I sart?", P, "en", "2026-12-04");
  check("sart abre su capítulo", en.family === "L19" && en.status === "answer", `${en.family}/${en.status}`);
  const bach = askVelaLogic("what is the bach reader?", P, "en", "2026-12-04");
  check("bach reader contesta desde su tema", bach.family === "L19" && bach.status === "answer", `${bach.family}/${bach.status}`);
}

console.log(`wave100-caceria44-empezar: ${breaks}/3`);
