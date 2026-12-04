/* WAVE44 — REGLA DE LOS 50, SEGUNDA CORRIDA · TANDA 1 (2.2.68).
 *
 * Oscar's order (2026-12-04): run the Rule of 50 again in English
 * and Spanish, no question or answer repeated, over new territories
 * drawn from where the sealed campaign lost its points. Tanda 1 is
 * inventory and existence (the L01 zone: worst sealed record of the
 * house, 5 fabrications and 0/8 correct abstentions). The bank of
 * 50 pairs stands in tests/regla50-2/banco-t1.json with its answers
 * fixed before the first run; the campaign acta stands beside it.
 * First run: 38/100 (contenido 24/70, abstención 14/30, 11
 * fabricadas). The cures are general rules in logic-chat.ts:
 * - Existence of a class («¿hay alguna sesión?», "does the journal
 *   hold any encounter?") is answered by L01 with its count; the
 *   active trackers are counted by their state; a session's fields
 *   are named; the encounters answer to «¿cómo se llaman?»; the
 *   from-when-to-when arc form reaches its arm.
 * - The class counts follow the settled doctrine: quiet marks are
 *   counted by L01 (L12 yields its bare count and its empty-diary
 *   blanket), anniversaries and birthdays yield in L15 before the
 *   next date can steal the count, per-class catalogs are L18 and
 *   the catalog's unused items are read there.
 * - «Registro» alone no longer opens the cycle day log: the people
 *   register and the deletion records reach the inventory, whose
 *   disambiguation now knows the register's name in both languages.
 * - Nothing is counted that is not stored: another phone, a
 *   partner's phone, the example journal, the wiped past, the
 *   future in first person («tendré»), calories, and what was
 *   thought but never logged all reach their frontier or their
 *   exit before any count can substitute a stored figure. Advice
 *   («¿debería…?») exits as advice, and who knows the journal is
 *   outside world. «Archive» as a noun no longer reads as an
 *   action.
 * This fence runs the whole tanda bank (100/100, zero fabrications)
 * and pins the cure edges the bank itself does not cover. Fake
 * data only: the campaña floor of invented diaries. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { journalFor, TODAY } = await import("./regla50-2/piso");
const { puntuar } = await import("./regla50-2/corredor");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t1.json", "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 1 completa: 100/100", t.aciertos === 100 && t.corridas === 100, `${t.aciertos}/${t.corridas} :: ${t.fallos.join(" | ")}`);
check("tanda 1 sin fabricadas", t.fabricadas === 0, `${t.fabricadas}`);

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const decia = ask("¿Qué decía la sesión que se borró?", "es");
check("lo borrado en forma «decía» sigue en L20/frontier", decia.family === "L20" && decia.status === "frontier", `${decia.family}/${decia.status}`);
const contenia = ask("¿Qué contenían los registros señalados por las marcas de borrado?", "es");
check("lo borrado en forma «contenían» sigue en L01/frontier", contenia.family === "L01" && contenia.status === "frontier", `${contenia.family}/${contenia.status}`);
const bare = ask("¿Cuántas sesiones hay en el diario?", "es");
check("el conteo pelado de sesiones sigue en L01 con su cifra", bare.family === "L01" && bare.status === "answer" && bare.text.includes("16"), `${bare.family}/${bare.status}`);
const total = ask("¿Cuántos días quietos hay en total?", "es");
check("el total de días quietos sigue en L12 con su suma", total.family === "L12" && total.status === "answer" && total.text.includes("14"), `${total.family}/${total.status} :: ${total.text.slice(0, 80)}`);
const filtered = ask("¿Cuántas sesiones hay con Marta Inventada?", "es");
check("el conteo con filtro sigue en L03", filtered.family === "L03" && filtered.status === "answer", `${filtered.family}/${filtered.status}`);
const first = ask("¿Cuál es la primera sesión?", "es");
check("la primera sesión sigue en L02, su territorio de puntero", first.family === "L02" && first.status === "answer", `${first.family}/${first.status}`);

console.log(`wave44-regla50-t1: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exitCode = 1;
