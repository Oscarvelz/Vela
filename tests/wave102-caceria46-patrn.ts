/* wave102 — la cacería 46: el sustantivo de fuera del
 * patrón perdía su tema en la pregunta del qué es
 * («patrn»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿qué es fuera del patrn?", P, "es", "2026-12-04");
  check("patrn contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const sig = askVelaLogic("¿qué significa fuera del patrn?", P, "es", "2026-12-04");
  const sigClean = askVelaLogic("¿Qué significa fuera del patrón?", P, "es", "2026-12-04");
  check("la forma del significa se iguala con su gemela", sig.status === sigClean.status && sig.family === sigClean.family, `${sig.family}/${sig.status} vs ${sigClean.family}/${sigClean.status}`);
  const frase = askVelaLogic("¿qué es mi frace?", P, "es", "2026-12-04");
  const fraseClean = askVelaLogic("¿Qué es mi frase?", P, "es", "2026-12-04");
  check("la ausencia de tu frase se iguala en las dos formas", frase.status === fraseClean.status && frase.family === fraseClean.family, `${frase.family}/${frase.status} vs ${fraseClean.family}/${fraseClean.status}`);
}

console.log(`wave102-caceria46-patrn: ${breaks}/3`);
