/* wave76 — la cacería 16: la reparación del lector de la
 * prueba oía el resultado y no el sustantivo («me hice una
 * prueva y salió positiva» no archivaba nada). Las palabras
 * del evento viajan por la misma reparación. Datos falsos. */
import { readPregnancy } from "../src/lib/vela/pregnancy";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const read = (source: string) => readPregnancy([{ date: "2026-12-04", source, notes: "" }]);

{
  const a = read("me hice una prueva y salió positiva");
  check("prueva archiva su resultado", a.tests.length === 1 && a.tests[0].result === "positive", JSON.stringify(a.tests));
  const b = read("me hice una prueva y salio positiba");
  check("sustantivo y resultado deformados componen", b.tests.length === 1 && b.tests[0].result === "positive", JSON.stringify(b.tests));
  const c = read("me hice una prueva y salió positiva, aunque no estoy segura del resultado");
  check("la duda veta también el sustantivo deformado", c.tests.length === 0, JSON.stringify(c.tests));
}

console.log(`wave76-caceria16-sustantivo: ${breaks}/3`);
