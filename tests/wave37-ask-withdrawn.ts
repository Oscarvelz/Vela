/* WAVE37 — Round 6 Wave 9 (2.2.61): Oscar's engine ruling,
 * executed in canon. The ruling (given 2026-11-29 in the main
 * chat, brought to canon by the Asesor-Vela line with its acta,
 * fallo-motor/ACTA-FALLO-MOTOR.md): logic-chat is the engine
 * that faces the user; the ask door is withdrawn; what is
 * absorbed from ask is its CENSUS (the partner-voice question
 * forms), never its engine; the door returns only with the new
 * sealed corpus, served by logic through one changed call;
 * never two engines behind one door.
 *
 * This fence pins the withdrawal:
 * - ask.ts is gone from canon and nothing imports it.
 * - The card carries no question door, and its standing-lines
 *   shape is restored (the early return the door had displaced).
 * - readAdvisor is back to its pre-2.2.60 shape: no encounters
 *   field on the reading (its only consumer was the door).
 * - logic-chat.ts stands in canon, untouched since 2.2.53, as
 *   the one engine — still with no screen door, as the ruling
 *   orders: the door returns only with the new sealed corpus,
 *   after the line's census absorption passes its 85% bar with
 *   zero regression on logic's own banks.
 *
 * SUPERSEDED IN PART (2.2.64, declared here as the house amends
 * its fences): the absorption passed its bar and was integrated
 * (2.2.63), and Oscar then ordered the Advisor created — in this
 * chat, 2026-11-29 — approving its design with five corrections.
 * The door returned BY HIS ORDER, served by logic through the one
 * changed call the ruling itself prescribed. The three arms that
 * pinned the withdrawal (no door on the card, the early return,
 * no component calling logic) are flipped below to pin the
 * return; the arms that survive stand unchanged: ask.ts stays
 * gone, the reading carries no encounters field, and there is
 * still exactly ONE engine behind the door — never two.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
import { existsSync, readFileSync } from "node:fs";
const { readAdvisor } = await import("../src/lib/vela/advisor");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

check("ask.ts is withdrawn from canon", !existsSync("src/lib/vela/ask.ts"));
const cardSrc = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
check("the door that returned is logic's alone", cardSrc.includes("askVelaLogic") && !cardSrc.includes("askAdvisor") && !cardSrc.includes("ASK_UI"));
check("the card stands even on a young diary (2.2.64)", !cardSrc.includes("if (!people.length && !last && !lines.length) return null;"));
/* Amended 2.2.209: the card legitimately reads encounters to know
 * whether the journal is empty before a social reply. The fence
 * now pins the actual reading call, not a bare string elsewhere. */
check("the card passes no encounters into the reading", !/readAdvisor\([^\n]*encounters/.test(cardSrc));

const T0 = Date.UTC(2026, 9, 1);
const session = {
  id: "s-0", date: "2026-10-10", time: "21:00", place: "Cabin", durationMins: 30, positions: [],
  intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4,
  notes: "", ownWords: "", contraception: [], problems: [],
  sessionNumber: 1, encounterId: "", partnerName: "Ana", createdAt: T0,
} as never;
const reading = readAdvisor([session], [], "2026-11-15", []);
check("the reading carries no encounters field", !("encounters" in reading));

const logicSrc = readFileSync("src/lib/vela/logic-chat.ts", "utf8");
check("logic-chat stands as the one engine in canon", logicSrc.includes("export function askVelaLogic"));
check("the card opens the door to logic, as the ruling prescribed", cardSrc.includes("askVelaLogic(text, journal, lang, todayStr())"));

console.log(`WAVE37-ASK-WITHDRAWN: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
