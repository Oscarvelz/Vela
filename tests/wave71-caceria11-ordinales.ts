/* wave71 — la cacería 11: la puerta del ordinal no pasaba por
 * la reparación en ningún idioma, y el ensanche tenía su
 * tercer marco en la cara de campo («sin métido» servía el
 * total). Datos falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("¿cuándo fue mi prmera sesión?");
  check("prmera llega a su sesión", a.family === "L02" && a.text.includes("3 ago 2026"), `${a.family} ${a.text.slice(0, 50)}`);
  const b = run("¿cuándo fue mi seguna sesión?");
  check("seguna llega a su sesión", b.family === "L02" && b.text.includes("17 ago 2026"), `${b.family} ${b.text.slice(0, 50)}`);
  const c = run("when was my secnd session?", "en");
  check("secnd reaches its session", c.family === "L02" && c.text.includes("Aug 17, 2026"), `${c.family} ${c.text.slice(0, 50)}`);
  const d = run("¿cuántas sesiones sin métido tengo?");
  check("el campo deformado nombra su frontera", d.family === "L03" && d.status === "frontier" && d.text.includes("«metido»"), `${d.family}/${d.status} ${d.text.slice(0, 50)}`);
  const e = run("¿cuántas sesiones sin método tengo?");
  check("el campo limpio no se movió", e.status === "answer" && e.text.includes("10 sesiones sin método"), `${e.family} ${e.text.slice(0, 50)}`);
  const f = run("when was my frist session?", "en");
  check("la traspuesta queda en su frontera honesta", f.family === "L20" && f.status === "frontier", `${f.family}/${f.status}`);
}

console.log(`wave71-caceria11-ordinales: ${breaks}/6`);
