/* wave70 — la cacería 10: el ensanche del alcance sobrevivía
 * en su cara de lugar, tras el artículo o el posesivo, y la
 * puerta del nombre en inglés moría sin apóstrofos y en su
 * forma «called». Datos falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("¿cuántas sesiones tuve en un otel?");
  check("el marco con artículo nombra su frontera", a.family === "L03" && a.status === "frontier" && a.text.includes("«otel»"), `${a.family}/${a.status} ${a.text.slice(0, 50)}`);
  const b = run("¿cuántas sesiones tuve en su caza?");
  check("el marco con posesivo nombra su frontera", b.family === "L03" && b.status === "frontier" && b.text.includes("«caza»"), `${b.family}/${b.status} ${b.text.slice(0, 50)}`);
  const c = run("¿cuántas sesiones tuve en un hotel?");
  check("el lugar guardado con marco contesta", c.family === "L03" && c.text.includes("8 sesiones en hotel"), `${c.family} ${c.text.slice(0, 50)}`);
  const d = run("¿cuántas sesiones hay en mi diario?");
  check("el total en su marco sigue siendo el total", d.status === "answer" && d.text.includes("16"), `${d.family}/${d.status} ${d.text.slice(0, 50)}`);
  const e = run("whats my partners name?", "en");
  check("the door hears the name without apostrophes", e.family === "L13" && e.text.includes("Marta Inventada"), `${e.family} ${e.text.slice(0, 50)}`);
  const f = run("what is my partner called?", "en");
  check("the called form has its reader", f.family === "L13" && f.text.includes("Marta Inventada"), `${f.family} ${f.text.slice(0, 50)}`);
}

console.log(`wave70-caceria10-marco: ${breaks}/6`);
