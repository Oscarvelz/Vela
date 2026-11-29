/* WAVE30 — Oscar's ruling (2026-11-27): what is deleted is deleted
 * forever, and forever covers being NAMED in stored words — under
 * its warning window; nothing happens without notice.
 *
 * The forever cascade (cascadePersonTraces, shared by
 * deletePersonForever, merge displacement and couple re-pairing)
 * takes the stored words that name her: quiet marks whose own word,
 * note or theme text names her, and pregnancy-test records whose
 * evidence names her — removed and tombstoned by id, like every
 * other trace. Words that name someone else, and her name's
 * near-misses (unaccented, or a longer name containing hers), are
 * not hers and stay. personWordTraces counts what a deletion would
 * take, so the warning window can name it before anything happens.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { journalFromUnknown, mergeJournals, useJournal, personWordTraces } = await import("../src/lib/vela/store");
import type { Journal } from "../src/lib/vela/types";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const S = () => useJournal.getState();
const J = () => S().journal;
const T0 = Date.now() - 30 * 86400000;
const OWNER = { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: T0, updatedAt: T0 };
const LUCIA = { id: "p-lucia", name: "Lucía", role: "partner" as const, createdAt: T0 + 10, updatedAt: T0 + 10 };
const SOFIA = { id: "p-sofia", name: "Sofía", role: "partner" as const, createdAt: T0 + 5, updatedAt: T0 + 5 };

const MARKS = [
  { id: "q-custom-her", from: "2026-10-03", to: "2026-10-06", reason: "custom", custom: "Lucía is away", source: "manual", createdAt: T0 + 20 },
  { id: "q-note-her", from: "2026-10-10", to: "2026-10-11", reason: "travel", note: "the week Lucía's sister visited", source: "manual", createdAt: T0 + 21 },
  { id: "q-theme-her", from: "2026-10-14", to: "2026-10-15", reason: "travel", themeText: "Lucía is traveling", source: "read", createdAt: T0 + 22 },
  { id: "q-other", from: "2026-10-18", to: "2026-10-19", reason: "custom", custom: "Marco is away", source: "manual", createdAt: T0 + 23 },
  { id: "q-plain", from: "2026-10-21", to: "2026-10-22", reason: "travel", source: "manual", createdAt: T0 + 24 },
  { id: "q-unaccented", from: "2026-10-25", to: "2026-10-26", reason: "custom", custom: "Lucia is away", source: "manual", createdAt: T0 + 25 },
];
const TESTS = [
  { id: "t-her", date: "2026-10-05", result: "positive", count: 1, evidence: "Oct 5: Lucía took a pregnancy test, it was positive", createdAt: T0 + 20 },
  { id: "t-anon", date: "2026-10-07", result: "negative", count: 1, evidence: "Oct 7: she took a pregnancy test, it was negative", createdAt: T0 + 21 },
  { id: "t-longer", date: "2026-10-09", result: "negative", count: 1, evidence: "Oct 9: Luciana took a pregnancy test, it was negative", createdAt: T0 + 22 },
];

function baseJournal(people: unknown[], extra: Record<string, unknown> = {}): Journal {
  return journalFromUnknown(
    {
      profile: { displayName: "Ana", createdAt: T0 },
      settings: { language: "en", weekStart: "mon" },
      partners: ["Lucía"],
      sessions: [],
      encounters: [],
      people,
      proposals: [],
      quietDays: MARKS,
      pregnancyTests: TESTS,
      updatedAt: T0 + 30,
      ...extra,
    },
    "en",
  ) as Journal;
}

/* ---------- The warning window's count ---------- */
{
  const j = baseJournal([OWNER, LUCIA]);
  const traces = personWordTraces(j, "Lucía");
  check("aviso counts her words", traces.quiet === 3 && traces.tests === 1, JSON.stringify(traces));
  const none = personWordTraces(j, "Sofía");
  check("aviso counts nobody else's", none.quiet === 0 && none.tests === 0, JSON.stringify(none));
}

/* ---------- deletePersonForever takes the words, tombstoned ---------- */
{
  useJournal.setState({ journal: baseJournal([OWNER, LUCIA]), unlocked: true });
  S().deletePersonForever("Lucía");
  const j = J();
  const markIds = (j.quietDays ?? []).map((m) => m.id);
  const testIds = (j.pregnancyTests ?? []).map((t) => t.id);
  check("her naming marks are gone", !markIds.includes("q-custom-her") && !markIds.includes("q-note-her") && !markIds.includes("q-theme-her"), markIds.join(","));
  check("other words stay", markIds.includes("q-other") && markIds.includes("q-plain") && markIds.includes("q-unaccented"), markIds.join(","));
  check("her naming test is gone", !testIds.includes("t-her"), testIds.join(","));
  check("unnamed and longer-name tests stay", testIds.includes("t-anon") && testIds.includes("t-longer"), testIds.join(","));
  const del = j.deleted ?? {};
  check("words tombstoned by id", ["q-custom-her", "q-note-her", "q-theme-her", "t-her"].every((id) => (del[id] ?? 0) > 0), Object.keys(del).join(","));
  /* The tombstones hold at the gate: a stale copy of the words does
     not resurrect through a reload or a merge with her old side. */
  const stale = baseJournal([OWNER, LUCIA]);
  const merged = mergeJournals(j, stale);
  const mIds = (merged.quietDays ?? []).map((m) => m.id);
  const mtIds = (merged.pregnancyTests ?? []).map((t) => t.id);
  check("words stay dead through the merge", !mIds.includes("q-custom-her") && !mtIds.includes("t-her"), `${mIds.join(",")} / ${mtIds.join(",")}`);
}

/* ---------- Displacement carries the same cascade ---------- */
{
  const luciaSide = baseJournal([OWNER, LUCIA]);
  const sofiaSide = baseJournal([OWNER, SOFIA], { partners: ["Sofía"] });
  const merged = mergeJournals(luciaSide, sofiaSide);
  const names = (merged.people ?? []).map((p) => p.name);
  const markIds = (merged.quietDays ?? []).map((m) => m.id);
  const testIds = (merged.pregnancyTests ?? []).map((t) => t.id);
  check("displacement happened", names.includes("Sofía") && !names.includes("Lucía"), names.join(","));
  check("displaced words die too", !markIds.includes("q-custom-her") && !markIds.includes("q-note-her") && !testIds.includes("t-her"), `${markIds.join(",")} / ${testIds.join(",")}`);
  check("displacement keeps other words", markIds.includes("q-other") && testIds.includes("t-anon"), `${markIds.join(",")} / ${testIds.join(",")}`);
}

/* ---------- A namesake's own new words are hers, not the dead one's ---------- */
{
  useJournal.setState({ journal: baseJournal([OWNER, LUCIA]), unlocked: true });
  S().deletePersonForever("Lucía");
  const after = J();
  const withNew = journalFromUnknown(
    {
      ...after,
      quietDays: [...(after.quietDays ?? []), { id: "q-new-lucia", from: "2026-11-02", to: "2026-11-03", reason: "custom", custom: "Lucía is away", source: "manual", createdAt: Date.now() }],
    },
    "en",
  ) as Journal;
  check("namesake's new mark survives the gate", (withNew.quietDays ?? []).some((m) => m.id === "q-new-lucia"));
}

console.log(`WAVE30-WORDS-ERASURE: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
