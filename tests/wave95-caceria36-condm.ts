/* wave95 — la cacería 36: la guardia de campo leía tras
 * «sin» y tras «without», y no tras «con un» ni «with a»:
 * «with a condm» salía sin filtro y el total contestaba
 * por el método. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const bad = askVelaLogic("how many sessions with a condm?", P, "en", "2026-12-04");
  check("condm nombra su frontera de campo", bad.family === "L03" && bad.status === "frontier" && bad.text.includes("condm"), `${bad.family}/${bad.status}`);
  const badEs = askVelaLogic("¿cuántas sesiones con un condm?", P, "es", "2026-12-04");
  check("condm en español nombra su frontera", badEs.family === "L03" && badEs.status === "frontier", `${badEs.family}/${badEs.status}`);
  const good = askVelaLogic("How many sessions with a condom?", P, "en", "2026-12-04");
  check("condom limpio contesta sus 5", good.status === "answer" && good.text.includes("5 sessions with the method condom"), `${good.family}/${good.status}`);
}

console.log(`wave95-caceria36-condm: ${breaks}/3`);
