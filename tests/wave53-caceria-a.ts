/* WAVE53 — 2.2.77: the named partial window rules (the line's
 * hunt, class A, 2026-12-04). The hunt caught the time readers
 * substituting the nearest whole unit for the window the user
 * named: a day range inside a month answered with the month, a
 * «since November» cut at the month's end, «two Sundays ago»
 * read as the class of all Sundays, «this weekend» answered
 * with the journal's total, and «between November and December»
 * stolen by the comparison. Pinned: the named window is the
 * window — range, since, span and the weekday of N weeks ago
 * each count what they name, in both readers (the set and the
 * times), in both languages; the plain month, the plain
 * comparison and the last-weekday forms do not move. */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const p2 = await import("./piso2/piso2-logico");
const P2 = p2.journalFor("P");
const T2 = p2.TODAY;

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en") => askVelaLogic(q, P2, lang, T2);
const is = (q: string, lang: "es" | "en", fam: string, frag: string) => {
  const r = ask(q, lang);
  return r.family === fam && r.status === "answer" && r.text.includes(frag);
};

check("the day range inside a month counts the range, not the month (ES)",
  is("¿Cuántas sesiones hubo del 10 al 15 de noviembre?", "es", "L03", "Hay 1 sesión del 10 al 15 de noviembre"));
check("the day range inside a month counts the range (EN)",
  is("How many sessions were there from November 10 to 15?", "en", "L03", "1 session from november 10 to 15"));
check("the range said with «entre el… y el…» counts the range",
  is("¿Cuántas sesiones hubo entre el 10 y el 15 de noviembre?", "es", "L03", "Hay 1 sesión del 10 al 15 de noviembre"));
check("«desde noviembre» closes today, not at the month's end (set)",
  is("¿Cuántas sesiones hubo desde noviembre?", "es", "L03", "Hay 7 sesiones desde noviembre"));
check("«desde noviembre» closes today (times)",
  is("¿Cuántas veces nos vimos desde noviembre?", "es", "L04", "Fueron 7 veces desde noviembre"));
check("«hace dos domingos» is the Sunday of two weeks ago, not every Sunday",
  is("¿Cuántas sesiones hubo hace dos domingos?", "es", "L04", "hubo 1 sesión"));
check("«hace un domingo» is last Sunday",
  is("¿Cuántas sesiones hubo hace un domingo?", "es", "L04", "El domingo pasado: hubo 1 sesión"));
check("«two sundays ago» is that Sunday (EN)",
  is("How many sessions were there two sundays ago?", "en", "L04", "there was 1 session"));
check("«este finde» names no exact window: the time frontier, never the total",
  (() => { const r = ask("¿Cuántas sesiones hubo este finde?", "es"); return r.family === "L04" && r.status === "frontier" && r.text.includes("«este finde»"); })());
check("the span between two months counts united (set, ES)",
  is("¿Cuántas sesiones hubo entre noviembre y diciembre?", "es", "L03", "Hay 7 sesiones entre noviembre y diciembre"));
check("the span between two months counts united (set, EN)",
  is("How many sessions were there between November and December?", "en", "L03", "7 sessions between november and december"));
check("the span between two months counts united (times)",
  is("¿Cuántas veces nos vimos entre noviembre y diciembre?", "es", "L04", "Fueron 7 veces entre noviembre y diciembre"));
check("the plain month does not move",
  is("¿Cuántas sesiones hubo en noviembre?", "es", "L03", "Hay 6 sesiones en noviembre") &&
  is("¿Cuántas veces nos vimos en noviembre?", "es", "L04", "Fueron 6 veces en noviembre"));
check("the plain comparison of two months does not move",
  ask("¿Hubo más sesiones en noviembre o en diciembre?", "es").family === "L06");
check("last Sunday and the current month do not move",
  is("¿Cuántas sesiones hubo el domingo pasado?", "es", "L04", "hubo 1 sesión") &&
  is("¿Cuántas sesiones hubo en diciembre?", "es", "L03", "Hay 1 sesión en diciembre"));

console.log(`wave53-caceria-a: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
