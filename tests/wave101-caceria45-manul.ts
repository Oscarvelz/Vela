/* wave101 — la cacería 45: la palabra inglesa de la
 * conexión perdía su tema deformada («conection») y el
 * nombre del Manual perdía hasta la frontera que nombra
 * su ausencia («manul»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const en = askVelaLogic("how do I sign in without a conection?", P, "en", "2026-12-04");
  check("conection contesta desde su tema", en.family === "L19" && en.status === "answer", `${en.family}/${en.status}`);
  const manul = askVelaLogic("¿qué es el manul?", P, "es", "2026-12-04");
  const manulClean = askVelaLogic("¿Qué es el Manual?", P, "es", "2026-12-04");
  check("manul alcanza la frontera que nombra su ausencia", manul.family === "L19" && manul.status === manulClean.status && manul.text === manulClean.text, `${manul.family}/${manul.status}`);
  const manulEn = askVelaLogic("what is the manul?", P, "en", "2026-12-04");
  check("manul en inglés alcanza la misma frontera", manulEn.family === "L19" && manulEn.status === "frontier", `${manulEn.family}/${manulEn.status}`);
}

console.log(`wave101-caceria45-manul: ${breaks}/3`);
