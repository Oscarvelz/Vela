/* wave87 — la cacería 28: dos formas muertas repartidas.
 * «Kietos» con k y «encouters» sin la n perdían su
 * pregunta de conteo: la primera palabra no es de ruta
 * en su idioma y sus grafías no las genera la reparación;
 * la segunda no era de ruta en inglés y su gemela
 * española sí. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const a = askVelaLogic("¿Cuántos días quietos llevo?", P, "es", "2026-12-04");
  const b = askVelaLogic("¿cuántos días kietos llevo?", P, "es", "2026-12-04");
  check("kietos contesta como su gemela", b.status === "answer" && b.text === a.text, `${b.family}/${b.status}`);
  const c = askVelaLogic("How many encounters have I had?", P, "en", "2026-12-04");
  const d = askVelaLogic("how many encouters have I had?", P, "en", "2026-12-04");
  check("encouters contesta como su gemela", d.status === "answer" && d.text === c.text, `${d.family}/${d.status}`);
  const e = askVelaLogic("¿cuántos encuntros he tenido?", P, "es", "2026-12-04");
  check("encuntros sigue contestando", e.status === "answer", `${e.family}/${e.status}`);
}

console.log(`wave87-caceria28-kietos: ${breaks}/3`);
