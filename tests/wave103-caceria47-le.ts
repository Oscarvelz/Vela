/* wave103 — la cacería 47: el verbo «lee» perdía su
 * tema deformado en español («le»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿cómo le Vela mi diario?", P, "es", "2026-12-04");
  check("le contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const notas = askVelaLogic("¿cómo le Vela las notas?", P, "es", "2026-12-04");
  check("le con las notas contesta desde su tema", notas.family === "L19" && notas.status === "answer", `${notas.family}/${notas.status}`);
  const en = askVelaLogic("how does Vela rad my journal?", P, "en", "2026-12-04");
  const enClean = askVelaLogic("How does Vela read my journal?", P, "en", "2026-12-04");
  check("el par inglés se iguala con su gemela", en.status === enClean.status && en.family === enClean.family, `${en.family}/${en.status} vs ${enClean.family}/${enClean.status}`);
}

console.log(`wave103-caceria47-le: ${breaks}/3`);
