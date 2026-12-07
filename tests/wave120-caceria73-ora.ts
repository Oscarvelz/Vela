/* wave120 — la cacería 73: la palabra «hora» sin
 * su h perdía la pregunta por la hora, robada por
 * el resumen sin alcance y caída a la fecha con
 * alcance. El brazo de la hora y su guardia de
 * cesión leen «ora». Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const ask = (q: string) => askVelaLogic(q, P, "es", "2026-12-04");

{
  const a = ask("¿a qué ora fue mi última sesión?");
  check("ora contesta la hora de la última", a.family === "L02" && a.text.includes("fue a las 22:30"), `${a.family}: ${a.text.slice(0, 60)}`);
  const b = ask("¿a qué ora fue mi primera sesión?");
  check("ora contesta la hora de la primera", b.family === "L02" && b.text.includes("fue a las 22:30"), `${b.family}: ${b.text.slice(0, 60)}`);
  const c = ask("¿a qué ora fue mi última sesión con Marta?");
  check("ora con alcance contesta la hora, no la fecha", c.family === "L02" && c.text.includes("fue a las 22:30"), `${c.family}: ${c.text.slice(0, 60)}`);
}

console.log(`wave120-caceria73-ora: ${breaks}/3`);
