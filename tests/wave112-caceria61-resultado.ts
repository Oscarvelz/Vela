/* wave112 — la cacería 61: la palabra del resultado,
 * deformada, perdía su filtro en el conteo de
 * pruebas y el inventario de eventos contestaba en
 * su lugar («positibas», «negatibas», «positve»).
 * Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const pos = askVelaLogic("¿cuántas pruevas salieron positibas?", P, "es", "2026-12-04");
  const posClean = askVelaLogic("¿Cuántas pruebas salieron positivas?", P, "es", "2026-12-04");
  check("positibas cuenta su filtro como su gemela", pos.family === "L11" && pos.status === "answer" && pos.text === posClean.text, `${pos.family}/${pos.status}: ${pos.text.slice(0, 50)}`);
  const neg = askVelaLogic("¿cuántas pruevas salieron negatibas?", P, "es", "2026-12-04");
  check("negatibas cuenta sus negativas dichas", neg.family === "L11" && neg.status === "answer" && neg.text.includes("3 pruebas negativas"), `${neg.family}/${neg.status}: ${neg.text.slice(0, 50)}`);
  const en = askVelaLogic("how many tests came out positve?", P, "en", "2026-12-04");
  check("positve cuenta su filtro en inglés", en.family === "L11" && en.status === "answer" && en.text.includes("0 came out positive"), `${en.family}/${en.status}: ${en.text.slice(0, 50)}`);
}

console.log(`wave112-caceria61-resultado: ${breaks}/3`);
