/* wave72 — la cacería 12: el ensanche tenía su cuarto marco
 * en la cara de tiempo (las ventanas deformadas servían el
 * total), y el conteo de la protección no tenía lector en su
 * palabra limpia. Datos falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("¿cuántas sesiones tuve aller?");
  check("aller contesta la ventana de ayer", a.family === "L04" && a.text.includes("no hubo ninguna"), `${a.family} ${a.text.slice(0, 50)}`);
  const b = run("¿cuántas sesiones tuve la semana pasda?");
  check("pasda contesta su ventana", b.family === "L04" && b.text.includes("hubo 4 sesiones"), `${b.family} ${b.text.slice(0, 50)}`);
  const c = run("how many sessions did I have last wek?", "en");
  check("wek answers its window", c.family === "L04" && c.text.includes("there were 4 sessions"), `${c.family} ${c.text.slice(0, 50)}`);
  const d = run("¿cuántas sesiones sin protección tengo?");
  check("la protección limpia tiene su lector", d.family === "L03" && d.status === "answer" && d.text.includes("10 sesiones sin protección"), `${d.family}/${d.status} ${d.text.slice(0, 50)}`);
  const e = run("¿cuántas sesiones sin proteción tengo?");
  check("la protección doblada cae en reconocimiento", e.family === "L03" && e.status === "frontier" && e.text.includes("«protecion»"), `${e.family}/${e.status} ${e.text.slice(0, 50)}`);
}

console.log(`wave72-caceria12-tiempo: ${breaks}/5`);
