/* WAVE40 — THE ADVISOR IS BUILT (2.2.64, Oscar's order).
 *
 * The design he approved (variant A, the door at the foot) with his
 * five corrections, built on the card: the title is simply
 * «Asesor»; the last-time dials use the right-hand space in two
 * columns; the bottom note is not verbose — the engine's basis
 * rides in its own quiet line, split from the answer's body; the
 * suggested questions live UNDER the bar and only while no answer
 * stands; the bar grows as the question grows and contracts when
 * asked (Faro's mechanism, 132px cap); the greeting is spent on
 * arrival, once per stretch of the day, with the person's name read
 * from its one home, the profile's display name — never as a
 * filler. (The first rendered run caught the name being read from
 * the people list, where a solo journal keeps nobody: the profile
 * is the home, as logic-chat itself reads it.) The engine behind the
 * door is logic-chat, by his ruling; the card calls it with the
 * whole journal. The card stands even on a young diary. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { dayPartOf, greetingLine, greetKey } from "../src/lib/vela/greeting";
import { STR } from "../src/lib/vela/copy";

let breaks = 0;
let holds = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (ok) { holds++; console.log(`HOLD ${name}`); }
  else { breaks++; console.log(`BREAK ${name}${detail ? " — " + detail : ""}`); }
};

const card = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
const manual = readFileSync("src/lib/vela/manual.ts", "utf8");

/* The title is simply «Asesor» / "Advisor". */
check("title: the card's word is simply Asesor", STR.es.advTitle === "Asesor" && STR.en.advTitle === "Advisor",
  `${STR.en.advTitle}/${STR.es.advTitle}`);

/* The door: the card calls the ruling's engine with the whole journal. */
check("door: the card calls askVelaLogic", card.includes("askVelaLogic(text, journal, lang, todayStr())"));
check("door: no ask.ts returns", !card.includes("askAdvisor") && !card.includes("@/lib/vela/ask\""));

/* The bar grows and contracts (Faro's mechanism). */
check("bar: the textarea grows by scrollHeight, capped at 132", card.includes("Math.min(el.scrollHeight, 132)") && card.includes("max-h-[132px]"));
check("bar: asking clears the text, so the bar contracts", card.includes("setAnswer(askVelaLogic(") && card.includes("setAskText(\"\")"));

/* The suggested questions live under the bar, only with no answer up. */
const fieldAt = card.indexOf('data-testid="advisor-ask"');
const chipsAt = card.indexOf('data-testid="advisor-chips"');
check("chips: the chips render after the bar in the source", fieldAt >= 0 && chipsAt > fieldAt);
check("chips: they stand only while no answer stands", card.includes(") : (\n        <div className=\"mt-3 flex flex-wrap gap-2\" data-testid=\"advisor-chips\">"));

/* The top report uses the right-hand space: two dial columns. */
check("top: the dials ride in two columns", card.includes("grid grid-cols-2 gap-x-4"));

/* The card stands on a young diary (no early return). */
check("card: no early return hides the Advisor", !card.includes("if (!people.length && !last && !lines.length) return null"));

/* The greeting law: stretches, lines, and the mark. */
check("greet: the stretches are Faro's bands", dayPartOf(new Date(2026, 10, 29, 4)) === "night"
  && dayPartOf(new Date(2026, 10, 29, 5)) === "morning"
  && dayPartOf(new Date(2026, 10, 29, 12)) === "afternoon"
  && dayPartOf(new Date(2026, 10, 29, 19)) === "night");
check("greet: the night greets Good evening, never good night", greetingLine("en", "Oscar", "night") === "Good evening, Oscar."
  && greetingLine("es", null, "morning") === "Buenos días."
  && greetingLine("es", "Oscar", "afternoon") === "Buenas tardes, Oscar.");
check("greet: the mark carries date, language and stretch", greetKey(new Date(2026, 10, 29, 21), "es") === "2026-11-29|es|night");
check("greet: the card spends it on arrival, the name read from its one home (the profile)", card.includes("shouldGreet(greetNow, lang)") && card.includes("greetKey(greetNow, lang)") && card.includes("s.journal.profile?.displayName") && card.includes("markGreeted(new Date(), lang)"));

/* The answer's basis rides in its own line (the note is not verbose). */
check("answer: the basis is split from the body", card.includes("splitBasis") && card.includes("answerParts.basis"));

/* The engine answers the chips' own questions on a fake diary. */
const T0 = Date.UTC(2026, 0, 5, 12);
const mk = (id: string, date: string, partnerName: string, at: number) => ({
  id, date, partnerName, count: 1, durationMins: 30, place: "", positions: [], contraception: [], problems: [],
  intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4, notes: "", createdAt: at, updatedAt: at,
});
const journal: any = {
  profile: {}, settings: { cycles: [], cycle: { starts: [] } },
  partners: ["Ana", "Lucía"], sessions: [
    mk("s1", "2026-10-05", "Ana", T0), mk("s2", "2026-10-17", "Ana", T0 + 1), mk("s3", "2026-10-29", "Lucía", T0 + 2),
    mk("s4", "2026-11-10", "Ana", T0 + 3), mk("s5", "2026-11-23", "Ana", T0 + 4),
  ],
  encounters: [], people: [], proposals: [], quietDays: [], pregnancyTests: [], updatedAt: T0,
};
for (const [q, fam] of [
  [STR.es.askChipLast, "L02"], [STR.es.askChipRhythm, "L04"], [STR.es.askChipMost, "L05"], [STR.es.askChipSince, "L12"],
  [STR.en.askChipLast, "L02"], [STR.en.askChipRhythm, "L04"], [STR.en.askChipMost, "L05"], [STR.en.askChipSince, "L12"],
] as const) {
  const lang = q === STR.es.askChipLast || q.startsWith("¿") ? "es" : "en";
  const a = askVelaLogic(q, journal, lang as "es" | "en", "2026-11-27");
  check(`chips: «${q}» answers in ${fam}`, a.status === "answer" && a.family === fam, `${a.family}/${a.status}`);
}

/* The Manual tells the door in the same wave (Manual law). */
check("manual: el-asesor tells the asking", manual.includes("You can also ask it, at the foot of its card") && manual.includes("También puedes preguntarle, al pie de su tarjeta"));

console.log(`WAVE40-ASESOR: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
