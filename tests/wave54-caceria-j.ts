/* WAVE54 — 2.2.78: the session named in street voice, and the
 * negated filter served the right way round (the line's hunt,
 * class J, 2026-12-04). The hunt caught the pointed session
 * refusing to open when named by its short date («la del 22»,
 * «¿qué pasó el 18 de octubre?», «¿cómo nos fue…?» all fell to
 * the generic frontier behind a stored card), her words of that
 * day unasked-for behind her dial, and — the confident wrong —
 * «la última vez que no pusimos nota» answered with the last
 * session WITH a rating: the negation dropped, the opposite
 * set served. Pinned: the bare day points at its session, the
 * card forms open the card, her words answer with her words,
 * and a missing field is the filter of the recency it names,
 * in both languages; the full-date field asks do not move. */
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
const is = (q: string, lang: "es" | "en", frag: string) => {
  const r = ask(q, lang);
  return r.family === "L02" && r.status === "answer" && r.text.includes(frag);
};

check("the last time with no rating is the session without one, not the last rated one (ES)",
  is("¿Cuándo fue la última vez que no pusimos nota?", "es", "La última sesión sin nota fue el jue, 19 nov 2026"));
check("the last session without a rating, said as a set, is the same session",
  is("¿Cuál fue la última sesión sin nota?", "es", "La última sesión sin nota fue el jue, 19 nov 2026"));
check("the negated recency holds in English",
  is("When was the last time we did not rate it?", "en", "The last session with no rating was on Thu, Nov 19, 2026"));
check("the bare day points at its session: the time of «la del 22»",
  is("¿A qué hora fue la del 22?", "es", "fue a las 23:30"));
check("«¿cómo nos fue» on a named date opens the session card",
  is("¿Cómo nos fue el 22 de noviembre?", "es", "fue con Carmen Inventada, en hotel, duró 60 minutos y su nota general fue 5"));
check("«¿qué pasó» on a named date opens the session card",
  is("¿Qué pasó el 18 de octubre?", "es", "La sesión del dom, 18 oct 2026 fue con Lucía Ficticia, en casa"));
check("her words of the pointed day answer with her words",
  is("¿Ella dijo algo el 22?", "es", "ella dejó escrito «Su palabra clave es ancla.»"));
check("the full-date field asks do not move",
  is("¿Qué nota tuvo la sesión del 22 de noviembre?", "es", "fue 5") &&
  is("¿A qué hora fue la sesión del 22 de noviembre?", "es", "fue a las 23:30"));

console.log(`wave54-caceria-j: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
