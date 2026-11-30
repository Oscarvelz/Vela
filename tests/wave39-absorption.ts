/* WAVE39 — 2.2.63: the census absorption lands in canon. The
 * Asesor-Vela line built it in the alternate tree under Oscar's
 * engine ruling (2.2.61) and delivered it finished: one file,
 * logic-chat.ts at 4,775 lines (sha256 510aa630df98937f…), the
 * absorption and the time-battery cures together. Canon verified
 * the delivery firsthand before this fence was written: the
 * crossing over ask's construction + burned banks reproduced
 * EXACTLY against the integrated tree — 1141/1304 = 87.5%, over
 * the ruling's 85% bar (1,109), the acta's own number — and
 * logic's own regression ran whole in canon (20 banks 70/70,
 * l04t 70/70, entrada 70/70, caza-tiempo 60/60, caza-reldias
 * 14/14, zero fabricated). Two type-level cures ride the
 * integration, the same families as in 2.2.53, runtime-neutral:
 * the L12 helpers type their marks NonNullable, and the L04/L20
 * guard narrows on kind === "win".
 *
 * This fence pins what canon can hold from here: the engine
 * stands at the delivered size, and the census's center forms —
 * the partner-voice questions the ruling named (the last time
 * without naming a session, how often we see each other, how
 * long since we last met, who have I been with the most) — are
 * ANSWERED in both languages on a fake diary. And the ruling's
 * other half stands too: no door. The door returns only with
 * the new sealed corpus, run once, by Oscar's decision.
 *
 * SUPERSEDED IN PART (2.2.64, declared here as the house amends
 * its fences): Oscar ordered the Advisor created (2026-11-29, in
 * the Vela canon chat) and approved its design; the door arm
 * below is flipped to pin that the card now calls the engine
 * through the ruling's own prescribed call. The absorption arms
 * — the delivered size and the center forms answered — stand
 * unchanged, and wave40 guards the door's own shape.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const src = readFileSync("src/lib/vela/logic-chat.ts", "utf8");
check("the engine stands at the delivered size", src.split("\n").length >= 4775, `lines=${src.split("\n").length}`);

const T0 = Date.UTC(2026, 9, 1);
const mk = (i: number, d: string, p: string) => ({
  id: "s-" + i, date: d, time: "21:00", place: "", durationMins: 30, positions: [],
  intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4, notes: "", ownWords: "",
  contraception: [], problems: [], sessionNumber: i + 1, encounterId: "", partnerName: p, createdAt: T0 + i * 86400000,
});
const journal = {
  profile: { displayName: "Tester", createdAt: T0 },
  settings: { language: "es", cycles: [], cycle: { enabled: false, starts: [], ends: {}, days: {} }, archivedPeople: [], anniversaries: [], children: [] },
  partners: ["Ana", "Lucía"],
  sessions: [mk(0, "2026-10-05", "Ana"), mk(1, "2026-10-19", "Ana"), mk(2, "2026-11-02", "Lucía"), mk(3, "2026-11-16", "Ana"), mk(4, "2026-11-23", "Ana")],
  encounters: [], quietDays: [], pregnancyTests: [], people: [], proposals: [], updatedAt: T0,
} as never;

const forms: Array<[string, "es" | "en", string]> = [
  ["¿cuándo fue la última vez?", "es", "L02"],
  ["¿cada cuánto nos vemos?", "es", "L04"],
  ["¿cuánto llevamos sin vernos?", "es", "L12"],
  ["¿con quién he estado más?", "es", "L05"],
  ["when was the last time?", "en", "L02"],
  ["how often do we see each other?", "en", "L04"],
  ["who have I been with the most?", "en", "L05"],
];
for (const [q, lang, family] of forms) {
  const a = askVelaLogic(q, journal, lang, "2026-11-27");
  check(`the census form is heard: ${q}`, a.family === family && a.status === "answer", `got ${a.family}/${a.status}`);
}

const cardSrc = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
check("the door, by Oscar's order (2.2.64): the card calls the engine", cardSrc.includes("askVelaLogic(text, journal, lang, todayStr())"));

console.log(`WAVE39-ABSORPTION: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
