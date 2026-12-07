/* wave107 — la cacería 53: la palabra «veces» perdía
 * su puerta del conteo en los dos idiomas («beses»,
 * «tims»), y «dise» escapaba de su frontera de no
 * interpretación y el brazo de la valoración contestaba
 * la nota como calificación. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const beses = askVelaLogic("¿cuántas beses vino Marta?", P, "es", "2026-12-04");
  check("beses cuenta las veces con su persona", beses.family === "L04" && beses.status === "answer" && beses.text.includes("11 veces"), `${beses.family}/${beses.status}: ${beses.text.slice(0, 50)}`);
  const tims = askVelaLogic("how many tims did Marta come?", P, "en", "2026-12-04");
  check("tims cuenta las veces con su persona", tims.family === "L04" && tims.status === "answer" && tims.text.includes("11 times"), `${tims.family}/${tims.status}: ${tims.text.slice(0, 50)}`);
  const dise = askVelaLogic("¿qué dise la nota de mi última sesión?", P, "es", "2026-12-04");
  check("dise sale por la frontera de no interpretación, no por la valoración", dise.family === "L20" && dise.status === "out", `${dise.family}/${dise.status}: ${dise.text.slice(0, 50)}`);
}

console.log(`wave107-caceria53-veces: ${breaks}/3`);
