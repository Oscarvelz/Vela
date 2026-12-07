/* wave96 — la cacería 40: el verbo de la exportación
 * carga su tema del Manual, y deformado lo perdía: en
 * español caía a la frontera genérica y en inglés
 * perdía hasta su frontera de acción. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const es = askVelaLogic("¿cómo esporo mi diario?", P, "es", "2026-12-04");
  check("esporo contesta desde su tema", es.family === "L19" && es.status === "answer", `${es.family}/${es.status}`);
  const es2 = askVelaLogic("¿puedo esportar mis datos?", P, "es", "2026-12-04");
  check("esportar contesta desde su tema", es2.family === "L19" && es2.status === "answer", `${es2.family}/${es2.status}`);
  const en = askVelaLogic("how do I expor my journal?", P, "en", "2026-12-04");
  check("expor alcanza la frontera de acción de su gemela", en.family === "L20" && en.status === "out", `${en.family}/${en.status}`);
}

console.log(`wave96-caceria40-export: ${breaks}/3`);
