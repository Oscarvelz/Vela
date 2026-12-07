/* wave69 — la cacería 9: el alcance que no se lee se ensanchaba
 * en silencio. La captura del nombre desconocido solo veía la
 * mayúscula; el mes o el día deformados no eran captura de
 * nadie; y «setiembre», variante aceptada, faltaba en el
 * lector del calendario. Datos falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("¿cuántas sesiones tuve con mariba?");
  check("la minúscula recibe la frontera del nombre", a.family === "L03" && a.status === "frontier" && a.text.includes("mariba"), `${a.family}/${a.status} ${a.text.slice(0, 50)}`);
  const b = run("¿cuántas sesiones tuve en nobiembre?");
  check("el mes deformado nombra su frontera", b.family === "L03" && b.status === "frontier" && b.text.includes("«nobiembre»"), `${b.family}/${b.status} ${b.text.slice(0, 50)}`);
  const c = run("¿cuántas sesiones tuve en biernes?");
  check("el día deformado nombra su frontera", c.family === "L03" && c.status === "frontier" && c.text.includes("«biernes»"), `${c.family}/${c.status} ${c.text.slice(0, 50)}`);
  const d = run("¿cuántas sesiones tuve en setiembre?");
  check("setiembre se lee como septiembre", d.family === "L03" && d.status === "answer" && d.text.includes("2 sesiones en septiembre"), `${d.family}/${d.status} ${d.text.slice(0, 50)}`);
  const e = run("how many sessions did I have in novenber?", "en");
  check("the unread scope names its frontier in English", e.family === "L03" && e.status === "frontier" && e.text.includes("novenber"), `${e.family}/${e.status}`);
  const f = run("¿cuántas sesiones tuve en total?");
  check("el total pedido sigue siendo el total", f.status === "answer" && f.text.includes("16"), `${f.family}/${f.status} ${f.text.slice(0, 50)}`);
  const g = run("¿cuántas sesiones tuve en noviembre?");
  check("el mes limpio no se movió", g.family === "L03" && g.text.includes("8 sesiones en noviembre"), `${g.family} ${g.text.slice(0, 50)}`);
}

console.log(`wave69-caceria9-alcance: ${breaks}/7`);
