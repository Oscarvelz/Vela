/* wave98 — la cacería 42: el sustantivo de las rondas
 * carga su tema del Manual, y deformado lo perdía en
 * los dos idiomas («rondaz», «runds»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿qué son las rondaz?", P, "es", "2026-12-04");
  check("rondaz contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const es2 = askVelaLogic("¿cómo funcionan las rondaz?", P, "es", "2026-12-04");
  check("rondaz en el cómo contesta desde su tema", es2.family === "L19" && es2.status === "answer", `${es2.family}/${es2.status}`);
  const en = askVelaLogic("what are runds?", P, "en", "2026-12-04");
  check("runds contesta desde su tema", en.family === "L19" && en.status === "answer", `${en.family}/${en.status}`);
}

console.log(`wave98-caceria42-rondas: ${breaks}/3`);
