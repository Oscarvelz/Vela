/* wave110 — la cacería 57: el nombre del diario,
 * deformado, lo capturaba la guardia del alcance
 * como un alcance desconocido en los dos idiomas
 * («diaro», «jurnal»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const diaro = askVelaLogic("¿cuántas sesiones hay en mi diaro?", P, "es", "2026-12-04");
  const diario = askVelaLogic("¿Cuántas sesiones hay en mi diario?", P, "es", "2026-12-04");
  check("diaro cuenta el total como su gemela", diaro.family === "L01" && diaro.status === "answer" && diaro.text === diario.text, `${diaro.family}/${diaro.status}: ${diaro.text.slice(0, 50)}`);
  const jurnal = askVelaLogic("how many sessions are in my jurnal?", P, "en", "2026-12-04");
  check("jurnal cuenta el total en inglés", jurnal.family === "L01" && jurnal.status === "answer" && jurnal.text.includes("16 sessions"), `${jurnal.family}/${jurnal.status}: ${jurnal.text.slice(0, 50)}`);
  const tubo = askVelaLogic("¿qué nota tubo mi última sesión?", P, "es", "2026-12-04");
  check("tubo sigue contestando la nota por su puerta", tubo.family === "L02" && tubo.status === "answer", `${tubo.family}/${tubo.status}`);
}

console.log(`wave110-caceria57-diaro: ${breaks}/3`);
