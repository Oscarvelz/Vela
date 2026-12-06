/* wave66 — las cinco clases de la entrada en la cacería 6:
 * la corrección por negación guardaba a la persona negada; la
 * duda tras la positiva la guardaba limpia; el nombre con
 * error de dictado creaba una persona; la negación que
 * reparte inventaba la sesión de hoy; y lo inglés corrido
 * («overall a 5») guardaba nota 0. Datos falsos: Marina y
 * Valeria son inventadas, hoy fijo 2026-12-04. */
import { parseBatch } from "../src/lib/vela/batch";
import { readPregnancy } from "../src/lib/vela/pregnancy";

let breaks = 0;
const now = new Date("2026-12-04T12:00:00");
const ctx = { partners: ["Marina", "Valeria"], customPlaces: [] as string[] };
const ctxFull = { partners: ["Marina Simulada", "Valeria Ficticia"], customPlaces: [] as string[] };

function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

/* 1 — La negada no se guarda; la afirmada, sí, una sola vez. */
{
  const got = parseBatch("ayer no estuve con Marina, estuve con Valeria", now, ctx);
  check("negación que reparte", got.length === 1 && got[0].partnerName === "Valeria" && got[0].date === "2026-12-03", JSON.stringify(got.map((e) => [e.date, e.partnerName])));
  const corr = parseBatch("ayer no fue con Marina, fue con Valeria", now, ctx);
  check("la corrección asentada sigue", corr.length === 1 && corr[0].partnerName === "Valeria", JSON.stringify(corr.map((e) => e.partnerName)));
  const trail = parseBatch("ayer estuve con Valeria, no con Marina", now, ctx);
  check("el aparte negado no guarda", trail.length === 1 && trail[0].partnerName === "Valeria", JSON.stringify(trail.map((e) => e.partnerName)));
  const two = parseBatch("ayer estuve con Marina y con Valeria", now, ctx);
  check("las dos afirmadas se guardan", two.length === 2, JSON.stringify(two.map((e) => e.partnerName)));
}

/* 2 — La positiva dudada no se guarda limpia; la dicha, sí. */
{
  const doubt = readPregnancy([{ date: "2026-12-04", source: "me salió positiva la prueba, bueno, eso creo", notes: "" }]);
  check("la duda tras la positiva veta", doubt.tests.length === 0, JSON.stringify(doubt.tests));
  const clean = readPregnancy([{ date: "2026-12-04", source: "me salió positiva la prueba", notes: "" }]);
  check("la positiva dicha se guarda", clean.tests.length === 1 && clean.tests[0].result === "positive" && clean.tests[0].clean === true, JSON.stringify(clean.tests));
}

/* 3 — El nombre errado cae en la conocida, no crea persona. */
{
  const got = parseBatch("ayer estuve con mariba en su casa, nota 4", now, ctxFull);
  check("mariba es Marina", got.length === 1 && got[0].partnerName === "Marina Simulada" && got[0].overall === 4, JSON.stringify(got.map((e) => [e.partnerName, e.overall])));
}

/* 4 — La sesión en solitario sin fecha no se inventa en hoy. */
{
  const got = parseBatch("no fue con ella, fue sola, en casa", now, ctx);
  check("la negación que reparte no inventa", got.length === 0, JSON.stringify(got.map((e) => [e.date, e.solo])));
  const dated = parseBatch("ayer fue sola, en casa", now, ctx);
  check("la solitaria con fecha se guarda", dated.length === 1 && dated[0].solo === true && dated[0].date === "2026-12-03", JSON.stringify(dated.map((e) => [e.date, e.solo])));
}

/* 5 — Lo inglés corrido: «overall a 5» es la nota dicha. */
{
  const got = parseBatch("ayer estuve con Marina at her place, overall a 5", now, ctx);
  check("overall a 5", got.length === 1 && got[0].overall === 5, JSON.stringify(got.map((e) => [e.partnerName, e.overall])));
}

console.log(`wave66-caceria6-entrada: ${breaks}/11`);
