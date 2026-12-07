/* wave74 — la cacería 14: el dictado parte «ago» en dos
 * («a month a go») y el marco inglés sirve el total. Datos
 * falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("how many sessions did I have a month a go?", "en");
  check("a month a go answers its window", a.family === "L04" && a.text.includes("there were 4 sessions"), `${a.family} ${a.text.slice(0, 50)}`);
  const b = run("how many sessions did I have two weeks a go?", "en");
  check("two weeks a go answers its window", b.family === "L04" && b.text.includes("there were 2 sessions"), `${b.family} ${b.text.slice(0, 50)}`);
  const c = run("how many sessions did I have a month ago?", "en");
  check("the clean frame still answers", c.family === "L04" && c.text.includes("there were 4 sessions"), `${c.family} ${c.text.slice(0, 50)}`);
}

console.log(`wave74-caceria14-ago-partido: ${breaks}/3`);
