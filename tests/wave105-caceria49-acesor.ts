/* wave105 — la cacería 49: el nombre del asesor perdía
 * su tema en la pregunta del qué es («acesor») y el
 * verbo «activo» perdía la puerta del modo pareja
 * cuando el alcance era la pareja («actibo»). Datos
 * falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿qué es el acesor?", P, "es", "2026-12-04");
  check("acesor contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const act = askVelaLogic("¿cómo actibo a mi pareja?", P, "es", "2026-12-04");
  check("actibo contesta el estado del modo pareja", act.family === "L13" && act.status === "answer", `${act.family}/${act.status}`);
  const en = askVelaLogic("what is the advicer?", P, "en", "2026-12-04");
  const enClean = askVelaLogic("What is the advisor?", P, "en", "2026-12-04");
  check("el par inglés del asesor se iguala con su gemela", en.status === enClean.status && en.family === enClean.family, `${en.family}/${en.status} vs ${enClean.family}/${enClean.status}`);
}

console.log(`wave105-caceria49-acesor: ${breaks}/3`);
