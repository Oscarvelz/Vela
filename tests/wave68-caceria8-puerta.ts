/* wave68 — la cacería 8: la puerta del nombre que nació en la
 * 2.2.92 no pasaba por la reparación del dictado de la misma
 * versión: «yama» y «pareha» morían donde sus gemelas
 * contestan. La reparación aprende las dos familias oídas
 * (la ll en y, la j en h) y el verbo de la puerta entra en su
 * lista. Datos falsos del piso 1. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string) => askVelaLogic(q, P1 as never, "es", "2026-11-29");

{
  const a = run("¿cómo se yama mi pareja?");
  check("yama llega a la puerta", a.family === "L13" && a.text.includes("Marta Inventada"), `${a.family} ${a.text.slice(0, 50)}`);
  const b = run("¿quién es mi pareha?");
  check("pareha llega a la puerta", b.family === "L13" && b.text.includes("Marta Inventada"), `${b.family} ${b.text.slice(0, 50)}`);
  const c = run("¿cómo te yamas?");
  check("el robo de llamas no se reabre con ruido", c.family === "L20" && c.status === "frontier", `${c.family}/${c.status} ${c.text.slice(0, 50)}`);
  const d = run("¿cuántas cesiones tuve este mes?");
  check("la cerca de cesiones sigue firme", d.family === "L20" && d.status === "frontier", `${d.family}/${d.status}`);
  const e = run("¿cuántas sesiones tuve este mes?");
  check("el conteo limpio no se movió", e.family === "L03" && e.text.includes("8 sesiones en noviembre"), `${e.family} ${e.text.slice(0, 50)}`);
}

console.log(`wave68-caceria8-puerta: ${breaks}/5`);
