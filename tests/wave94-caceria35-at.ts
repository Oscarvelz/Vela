/* wave94 — la cacería 35: el marco inglés del lugar
 * («at a hotl») no lo veía ninguna guardia del alcance,
 * que solo leen «en» e «in»: el conteo servía el total
 * del diario sin nombrar nada. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const hotl = askVelaLogic("how many sessions at a hotl?", P, "en", "2026-12-04");
  check("hotl nombra su frontera", hotl.family === "L03" && hotl.status === "frontier" && hotl.text.includes("hotl"), `${hotl.family}/${hotl.status}`);
  const hotel = askVelaLogic("How many sessions at a hotel?", P, "en", "2026-12-04");
  check("hotel limpio contesta sus 8", hotel.status === "answer" && hotel.text.includes("8 sessions at hotel"), `${hotel.family}/${hotel.status}`);
  const home = askVelaLogic("How many sessions at home?", P, "en", "2026-12-04");
  check("home limpio contesta", home.status === "answer", `${home.family}/${home.status}`);
}

console.log(`wave94-caceria35-at: ${breaks}/3`);
