/* WAVE35 — Round 6 Wave 7: voices & surfaces (RT6-H4 B1/B2,
 * RT6-H5's dormant break + L1).
 *
 * B1: voiceReading aggregated EVERY session carrying a
 * partnerVoice — it never read Voice.by (the attribution
 * signature the rest of the app honors) nor the session's
 * partnerName, so after a re-pair the Advisor and the Two
 * Voices card printed the CURRENT partner's name beside the
 * PREVIOUS partner's numbers. The reading is scoped now: a
 * signed voice is attributed by `by`; an unsigned voice by the
 * session's partnerName (partnerKey law); an unattributable
 * voice enters no scoped reading. Unscoped calls keep the old
 * whole-journal reading (logic-chat pre-scopes its own list).
 * B2: the card's agreement sentence filled tvSame's n from
 * rows[0] of the FILTERED row list — another dial's denominator.
 * It reads the overall row's own both now.
 * H5: SECTION_CLUSTER claimed fourteen sections and two
 * readers; it listed twelve and the manual's doors were its
 * only reader. The map is complete (manual and android live in
 * cl-help) and its header tells the truth; manual-lint's new
 * check (l) watches the census forever. Check (k) extends to
 * chapter titles and HINT_ONLY whatAlt pairs (L1).
 * SpotFocus's header claimed the ring dies on scroll; only
 * pointerdown dismisses it — the comment tells the truth now.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { voiceReading } = await import("../src/lib/vela/voices");
const { readAdvisor } = await import("../src/lib/vela/advisor");
const { SECTION_CLUSTER } = await import("../src/lib/vela/settings-clusters");
const { MANUAL_CHAPTERS, HINT_ONLY } = await import("../src/lib/vela/manual");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const T0 = Date.UTC(2026, 9, 1);
function session(id: string, date: string, partnerName: string, by: string | undefined, herOverall: number) {
  return {
    id, date, time: "21:00", place: "Cabin", durationMins: 30, positions: [],
    intensity: 3, connection: 3, satisfaction: 3, energy: 3, overall: 3,
    notes: "", ownWords: "", contraception: [], problems: [],
    sessionNumber: 1, encounterId: "", partnerName, createdAt: T0,
    partnerVoice: {
      intensity: herOverall, connection: 4, satisfaction: 4, energy: 4, overall: herOverall,
      ownWords: "", notes: "", ...(by ? { by } : {}), updatedAt: T0,
    },
  } as never;
}
const sofia = [0, 1, 2, 3].map((i) => session(`s-sofia-${i}`, `2026-10-${10 + i}`, "Sofía", "p-sofia", 5));
const lucia = [0, 1, 2, 3].map((i) => session(`s-lucia-${i}`, `2026-10-${20 + i}`, "Lucía", "p-lucia", 1));

/* B1 — the reading itself */
const scoped = voiceReading([...sofia, ...lucia], { id: "p-lucia", name: "Lucía" });
check("B1: a scoped reading counts only her moments", scoped?.paired === 4, `paired=${scoped?.paired}`);
check("B1: a scoped reading speaks her numbers", scoped?.rows[0].hers === 1, `hers=${scoped?.rows[0].hers}`);
check("B1: the other woman's scoped reading is her own", voiceReading([...sofia, ...lucia], { id: "p-sofia", name: "Sofía" })?.rows[0].hers === 5);
check("B1: an unscoped reading still reads the whole journal", voiceReading([...sofia, ...lucia])?.paired === 8);
const unsigned = [0, 1].map((i) => session(`s-u-${i}`, `2026-10-0${i + 1}`, "Lucía", undefined, 2));
check("B1: an unsigned voice is attributed by the session's name", voiceReading(unsigned, { name: "Lucía" })?.paired === 2);
check("B1: an unsigned voice under another name is not hers", voiceReading(unsigned, { name: "Sofía" }) === null);

/* B1 — the Advisor surface */
const advSofiaOnly = readAdvisor(sofia, [], "2026-11-15", [], { partnerName: "Lucía", partnerId: "p-lucia" });
check("B1: the Advisor prints no voices block for a woman who never spoke", advSofiaOnly.voices === null);
const advMixed = readAdvisor([...sofia, ...lucia], [], "2026-11-15", [], { partnerName: "Lucía", partnerId: "p-lucia" });
check("B1: the Advisor's block counts her moments only", advMixed.voices?.paired === 4, `paired=${advMixed.voices?.paired}`);

/* B2 — the card's denominator (source arm: the sentence is
 * rendered JSX; the law is that tvSame's n is the overall row's
 * own both, never the filtered list's first row). */
const insightsSrc = readFileSync("src/components/vela/insights-view.tsx", "utf8");
check("B2: tvSame no longer borrows the filtered list's first row", !insightsSrc.includes("reading.sameOverall, n: rows[0].both"));
check("B2: tvSame reads the overall row's own denominator", insightsSrc.includes("overallRow"));

/* H5 — the cluster map */
const keys = Object.keys(SECTION_CLUSTER);
/* Census corrected in 2.2.63: the map grew to fifteen sections
 * in 2.2.62 (news joined cl-help) and this expectation stayed at
 * fourteen — the fence, not the map, was stale; gate62's run
 * already showed the break and it was missed in that report.
 * manual-lint's check (l) pins the same census at fifteen. */
check("H5: the map covers fifteen sections", keys.length === 15, `found ${keys.length}`);
check("H5: manual and android live under cl-help", SECTION_CLUSTER["manual"] === "cl-help" && SECTION_CLUSTER["android"] === "cl-help");
let doorMiss = "";
for (const ch of MANUAL_CHAPTERS) for (const tp of ch.topics) {
  const s = (tp as { go?: { settings?: string } }).go?.settings;
  if (s && !(s in SECTION_CLUSTER)) doorMiss = `${tp.id} -> ${s}`;
}
for (const h of HINT_ONLY) void h;
check("H5: every manual door's section is in the map", doorMiss === "", doorMiss);

/* SpotFocus header honesty (source arm) */
const spotSrc = readFileSync("src/components/vela/spot-focus.tsx", "utf8");
check("H5: the SpotFocus header no longer claims scroll dismisses the ring", !spotSrc.includes("dies on the first tap or scroll"));

console.log(`WAVE35-VOICES-SURFACES: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
