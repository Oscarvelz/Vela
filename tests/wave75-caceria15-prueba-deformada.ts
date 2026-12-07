/* wave75 — la cacería 15: la palabra del resultado llegaba
 * deformada por el dictado y la prueba entera se perdía en
 * silencio. La reparación de las palabras del resultado la
 * oye, y la duda la sigue vetando. Datos falsos. */
import { readPregnancy } from "../src/lib/vela/pregnancy";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const read = (source: string) => readPregnancy([{ date: "2026-12-04", source, notes: "" }]);

{
  const a = read("me hice una prueba de embarazo y salio positiba");
  check("positiba archiva positivo", a.tests.length === 1 && a.tests[0].result === "positive", JSON.stringify(a.tests));
  const b = read("me hice una prueba de embarazo y salio negtiva");
  check("negtiva archiva negativo", b.tests.length === 1 && b.tests[0].result === "negative", JSON.stringify(b.tests));
  const c = read("I took a pregnancy test and it was positve");
  check("positve files positive", c.tests.length === 1 && c.tests[0].result === "positive", JSON.stringify(c.tests));
  const d = read("me hice una prueba de embarazo y salio positiba, aunque no estoy segura del resultado");
  check("la duda sigue vetando la deformada", d.tests.length === 0, JSON.stringify(d.tests));
}

console.log(`wave75-caceria15-prueba-deformada: ${breaks}/4`);
