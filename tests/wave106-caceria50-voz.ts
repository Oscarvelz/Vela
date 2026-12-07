/* wave106 — la cacería 50: el sustantivo «voz» perdía
 * su puerta deformado en los dos idiomas («bos»,
 * «voise») y el «varios» perdía su tema en la forma del
 * qué son («barios»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const bos = askVelaLogic("¿qué es su bos?", P, "es", "2026-12-04");
  check("bos contesta desde su puerta", bos.family === "L14" && bos.status === "answer", `${bos.family}/${bos.status}`);
  const voise = askVelaLogic("what is her voise?", P, "en", "2026-12-04");
  check("voise contesta desde su puerta", voise.family === "L14" && voise.status === "answer", `${voise.family}/${voise.status}`);
  const barios = askVelaLogic("¿qué son barios ciclos?", P, "es", "2026-12-04");
  check("barios contesta desde su tema", barios.family === "L19" && barios.status === "answer", `${barios.family}/${barios.status}`);
}

console.log(`wave106-caceria50-voz: ${breaks}/3`);
