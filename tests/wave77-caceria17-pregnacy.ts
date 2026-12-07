/* wave77 — la cacería 17: el sustantivo del evento en
 * inglés quedó fuera de la reparación de su lector («I
 * took a pregnacy test» no archivaba nada). Entra en su
 * propio grupo. Datos falsos. */
import { readPregnancy } from "../src/lib/vela/pregnancy";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const read = (source: string) => readPregnancy([{ date: "2026-12-04", source, notes: "" }]);

{
  const a = read("I took a pregnacy test and it was positive");
  check("pregnacy files its positive", a.tests.length === 1 && a.tests[0].result === "positive", JSON.stringify(a.tests));
  const b = read("I took a pregnacy test and it was negative");
  check("pregnacy files its negative", b.tests.length === 1 && b.tests[0].result === "negative", JSON.stringify(b.tests));
  const c = read("I took a pregnancy test and it was positive");
  check("the clean noun still files", c.tests.length === 1 && c.tests[0].result === "positive", JSON.stringify(c.tests));
}

console.log(`wave77-caceria17-pregnacy: ${breaks}/3`);
