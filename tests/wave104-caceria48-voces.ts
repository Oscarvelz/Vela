/* wave104 — la cacería 48: el sustantivo de las dos
 * voces perdía su puerta deformado en los dos idiomas
 * («boses», «voises») y el «a salvo» perdía su tema en
 * español («salbo»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿qué son las dos boses?", P, "es", "2026-12-04");
  check("boses contesta desde su puerta", es.family === "L14" && es.status === "answer", `${es.family}/${es.status}`);
  const en = askVelaLogic("what are the two voises?", P, "en", "2026-12-04");
  check("voises contesta desde su puerta", en.family === "L14" && en.status === "answer", `${en.family}/${en.status}`);
  const salbo = askVelaLogic("¿mis datos están a salbo?", P, "es", "2026-12-04");
  check("salbo contesta desde su tema", salbo.family === "L19" && salbo.status === "answer", `${salbo.family}/${salbo.status}`);
}

console.log(`wave104-caceria48-voces: ${breaks}/3`);
