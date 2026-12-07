/* wave88 — la cacería 29: la puerta del ciclo se lee por
 * el nombre y el nombre no era de ruta: «rega» sin la l y
 * «perid» sin la o perdían la respuesta entera del ciclo
 * en los dos idiomas. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const a = askVelaLogic("¿Cuándo me viene la regla?", P, "es", "2026-12-04");
  const b = askVelaLogic("¿cuándo me viene la rega?", P, "es", "2026-12-04");
  check("rega contesta como su gemela", b.status === "answer" && b.text === a.text, `${b.family}/${b.status}`);
  const c = askVelaLogic("When is my period due?", P, "en", "2026-12-04");
  const d = askVelaLogic("when is my perid due?", P, "en", "2026-12-04");
  check("perid contesta como su gemela", d.status === "answer" && d.text === c.text, `${d.family}/${d.status}`);
  const e = askVelaLogic("¿en qué fase de mi siclo estoy?", P, "es", "2026-12-04");
  check("siclo sigue contestando", e.status === "answer", `${e.family}/${e.status}`);
}

console.log(`wave88-caceria29-regla: ${breaks}/3`);
