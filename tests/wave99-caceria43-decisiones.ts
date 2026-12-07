/* wave99 — la cacería 43: el sustantivo de las
 * decisiones carga su tema del Manual, y deformado lo
 * perdía en los dos idiomas («desiciones»,
 * «decitions»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿qué son las desiciones?", P, "es", "2026-12-04");
  check("desiciones contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const en = askVelaLogic("what are the decitions?", P, "en", "2026-12-04");
  check("decitions contesta desde su tema", en.family === "L19" && en.status === "answer", `${en.family}/${en.status}`);
  const donde = askVelaLogic("¿dónde leo las desiciones?", P, "es", "2026-12-04");
  const dondeClean = askVelaLogic("¿Dónde leo las decisiones?", P, "es", "2026-12-04");
  check("la forma del dónde se iguala con su gemela", donde.status === dondeClean.status && donde.family === dondeClean.family, `${donde.family}/${donde.status} vs ${dondeClean.family}/${dondeClean.status}`);
}

console.log(`wave99-caceria43-decisiones: ${breaks}/3`);
