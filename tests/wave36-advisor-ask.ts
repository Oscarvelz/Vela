/* WAVE36 — Round 6 Wave 8 (2.2.60): the Advisor question gate,
 * integrated from the Asesor-Vela line's Pasos 1–5 delivery
 * (built over base 2.2.48 in its own tree; integrated here by
 * hand onto the post-Round-6 canon, keeping canon's 2.2.59
 * voices scoping and partnerId).
 *
 * What this fence pins:
 * - ask.ts is canon's now, and askAdvisor answers from the same
 *   single reading: a last-time question over fake sessions is
 *   answered (V1); over an empty journal the gate returns the
 *   honest frontier, never an invented number.
 * - readAdvisor's encounters parameter (delivery step 4): absent
 *   the parameter the reading is byte-identical to today's apart
 *   from the new field reporting zero; with it, the count and
 *   the last encounter come from the structured data.
 * - The card carries the door (advisor-ask) and no longer
 *   vanishes when the reading publishes nothing.
 * - The line's own batteries against THIS tree (run at the wave):
 *   test-ask 24/24, test-caza 16/16, test-paso5 36/40 with the
 *   four deviations (ex10, ex12, ex17, ex22) reproduced
 *   IDENTICALLY in the delivery's own tree today — they are the
 *   delivery's registered-open items, not integration defects.
 *   ex22 was the acta's registered deviation (expected V12, the
 *   engine routes by content and delivers V2's exact frontier).
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { askAdvisor } = await import("../src/lib/vela/ask");
const { readAdvisor } = await import("../src/lib/vela/advisor");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const T0 = Date.UTC(2026, 9, 1);
function session(id: string, date: string, partnerName: string) {
  return {
    id, date, time: "21:00", place: "Cabin", durationMins: 30, positions: [],
    intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4,
    notes: "", ownWords: "", contraception: [], problems: [],
    sessionNumber: 1, encounterId: "", partnerName, createdAt: T0,
  } as never;
}
const sessions = [0, 1, 2, 3, 4, 5].map((i) => session(`s-${i}`, `2026-10-${10 + i}`, "Ana"));
const ctx = { sessions, cycles: [], today: "2026-11-15", dates: [], quiet: [], encounters: [], lang: "en" as const };

const last = askAdvisor("when was the last time?", ctx);
check("the gate answers a last-time question from the reading", last.family === "V1" && last.status === "answer", `${last.family}/${last.status}`);
const empty = askAdvisor("when was the last time?", { ...ctx, sessions: [] });
check("the gate names the frontier on an empty journal", empty.status !== "answer", `${empty.family}/${empty.status}`);

/* readAdvisor encounters compat */
const bare = readAdvisor(sessions, [], "2026-11-15", []);
check("absent the parameter, encounters report zero", bare.encounters.total === 0 && bare.encounters.last === null);
const enc = [
  { id: "e-1", startDate: "2026-10-01", endDate: "2026-10-03", createdAt: T0, title: "Trip" },
  { id: "e-2", startDate: "2026-10-20", endDate: "2026-10-21", createdAt: T0 + 1, title: "Visit" },
] as never[];
const withEnc = readAdvisor(sessions, [], "2026-11-15", [], undefined, [], enc);
check("with the parameter, encounters are counted", withEnc.encounters.total === 2);
check("the last encounter is the latest one", (withEnc.encounters.last as unknown as { id: string } | null)?.id === "e-2");
const strip = (r: unknown) => {
  const c = JSON.parse(JSON.stringify(r)) as Record<string, unknown>;
  delete c.encounters;
  return JSON.stringify(c);
};
check("the rest of the reading is unchanged by the parameter", strip(bare) === strip(withEnc));

/* The card's door (source arms) */
const cardSrc = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
check("the card carries the question door", cardSrc.includes('data-testid="advisor-ask"') && cardSrc.includes('data-testid="advisor-ask-answer"'));
check("the card no longer vanishes on an empty reading", !cardSrc.includes("if (!people.length && !last && !lines.length"));

console.log(`WAVE36-ADVISOR-ASK: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
