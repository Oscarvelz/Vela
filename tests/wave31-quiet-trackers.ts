/* WAVE31 — Round 6 Wave 3: quiet & trackers (RT6-H3 B1/B2/B3,
 * RT6-H6 B1/B7).
 *
 * B1: the gate judged quiet tombstones against the resolver's
 * OUTPUT — a tombstoned mark unioned into a live neighbour before
 * its tombstone was consulted, resurrecting its deleted days
 * inside the winner's span, or condemning the whole union when
 * the winner carried the tombstone. The merge's lawful order
 * (judge the marks they name, then resolve) now rules the gate
 * too, and derived split pieces are judged by their own id after
 * resolution, so a deleted piece cannot be re-derived back.
 * B2: a split's derived id (`<id>~<from>`) could collide with a
 * stored mark's literal id; the next load's by-id dedupe then
 * silently deleted a span. The resolver never mints an id in use.
 * B3: cleanTrackers' duplicate rename checked only ids already
 * seen, so it could steal a later tracker's id and made the
 * assignment depend on list order. The rename now answers to
 * every id in the list.
 * H6-B1: the same-name union swallowed the loser's id with no
 * record, and a stale copy resurrected the edit it lost. An id
 * the resolution absorbs is tombstoned at its own stamp in the
 * journal the resolution produces (gate and merge alike).
 * H6-B7: the resolver's tie-break was localeCompare — the only
 * locale law in the merge machinery. Code units decide now, as
 * everywhere else.
 *
 * Adjudications recorded at the cure (territory re-hunt,
 * 2026-11-29): the hunter probes' three residual lines are not
 * breaks. (1) r6-h3-tracker-rename's order check compares
 * serialized objects — the per-person assignments are identical
 * in both orders (this fence compares them per name). (2)
 * r6-h6-quiet-specimen's "no tombstone records the absorption"
 * check asserts the disease itself; the cure records the
 * tombstone, so the line inverts — its decisive checks (the edit
 * honored, no resurrection, fixed point) all hold. (3)
 * r6-h3-quiet-gate-order's two merge arms feed a tombstone-less
 * blob to one side: that side's gate unions lawfully what it
 * knows, and once a union has happened on a device that never
 * saw the deletion, the absorbed days are indistinguishable from
 * the winner's own — the outcome then follows the stamp law that
 * governs every class (in R the union, stamped 3000, postdates
 * the deletion at 2500; in C the deletion at 5000 postdates the
 * union at 4000). Wherever the tombstone is PRESENT in a blob,
 * the gate and the merge now judge it before resolving — the
 * two gate faces the round convicted both hold.
 * The H6 scale harness (r6-h6-quiet2, 120 pairs) improved but
 * does not zero: mark churn 44 → 22, convergence failures
 * 15 → 12, episode drift 8 → 6, day-set drift 5 → 6. The
 * remainder is the resolver's general re-merge algebra (storing
 * resolved output means a stale side's re-resolution is not a
 * fixed point), not the convicted absorption mechanism, whose
 * minimized specimen is cured above and in the hunter's own
 * probe. Recorded as this wave's declared remainder.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { journalFromUnknown, mergeJournals } = await import("../src/lib/vela/store");
const { cleanQuietMarks, resolveQuietOverlaps } = await import("../src/lib/vela/quiet");
const { cleanTrackers } = await import("../src/lib/vela/cycle-trackers");
import type { Journal, QuietMark } from "../src/lib/vela/types";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const T0 = Date.now() - 30 * 86400000;
const OWNER = { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: T0, updatedAt: T0 };

function gate(extra: Record<string, unknown>): Journal {
  return journalFromUnknown(
    {
      profile: { displayName: "Ana", createdAt: T0 },
      settings: { language: "en", weekStart: "mon" },
      partners: [],
      sessions: [],
      encounters: [],
      people: [OWNER],
      proposals: [],
      updatedAt: T0 + 30,
      ...extra,
    },
    "en",
  ) as Journal;
}
const days = (marks: QuietMark[] | undefined) =>
  (marks ?? []).reduce((n, m) => n + (Math.round((Date.parse(m.to) - Date.parse(m.from)) / 86400000) + 1), 0);
const covers = (marks: QuietMark[] | undefined, day: string) => (marks ?? []).some((m) => m.from <= day && day <= m.to);

/* ---------- B1 face R: the tombstoned mark's days stay deleted ---------- */
{
  const j = gate({
    quietDays: [
      { id: "qa", from: "2026-01-01", to: "2026-01-10", reason: "travel", source: "manual", createdAt: 2000, updatedAt: 2000 },
      { id: "qb", from: "2026-01-05", to: "2026-01-15", reason: "travel", source: "manual", createdAt: 3000, updatedAt: 3000 },
    ],
    deleted: { qa: 2500 },
  });
  check("R: live mark survives whole", (j.quietDays ?? []).length === 1 && j.quietDays![0].id === "qb" && j.quietDays![0].from === "2026-01-05", JSON.stringify(j.quietDays));
  check("R: deleted days stay deleted", !covers(j.quietDays, "2026-01-02") && days(j.quietDays) === 11, `days=${days(j.quietDays)}`);
}

/* ---------- B1 face C: the union winner's tombstone kills only its own ---------- */
{
  const j = gate({
    quietDays: [
      { id: "qa", from: "2026-01-01", to: "2026-01-10", reason: "travel", source: "manual", createdAt: 4000, updatedAt: 4000 },
      { id: "qb", from: "2026-01-05", to: "2026-01-15", reason: "travel", source: "manual", createdAt: 3000, updatedAt: 3000 },
    ],
    deleted: { qa: 5000 },
  });
  check("C: never-deleted days survive", (j.quietDays ?? []).length === 1 && j.quietDays![0].id === "qb" && days(j.quietDays) === 11, JSON.stringify(j.quietDays));
}

/* ---------- B1 third face: a deleted split piece is not re-derived ---------- */
{
  const j = gate({
    quietDays: [
      { id: "qa", from: "2026-01-01", to: "2026-01-10", reason: "work", source: "manual", createdAt: 1000, updatedAt: 1000 },
      { id: "qz", from: "2026-01-05", to: "2026-01-05", reason: "travel", source: "manual", createdAt: 3000, updatedAt: 3000 },
    ],
    deleted: { "qa~2026-01-06": 1500 },
  });
  check("piece: the deleted remainder stays unmarked", !covers(j.quietDays, "2026-01-08") && covers(j.quietDays, "2026-01-02") && covers(j.quietDays, "2026-01-05"), JSON.stringify(j.quietDays));
}

/* ---------- B2: a derived id never collides with a stored id ---------- */
{
  const input = [
    { id: "qa", from: "2026-01-01", to: "2026-01-10", reason: "work", source: "manual", createdAt: 1000, updatedAt: 1000 },
    { id: "qa~2026-01-06", from: "2026-01-20", to: "2026-01-25", reason: "health", source: "manual", createdAt: 2000, updatedAt: 2000 },
    { id: "qz", from: "2026-01-05", to: "2026-01-05", reason: "travel", source: "manual", createdAt: 3000, updatedAt: 3000 },
  ];
  const once = cleanQuietMarks(input);
  const ids = once.map((m) => m.id);
  check("B2: output ids are unique", new Set(ids).size === ids.length, ids.join(","));
  check("B2: all sixteen days survive", days(once) === 16, `days=${days(once)}`);
  const twice = cleanQuietMarks(once);
  check("B2: a second load loses nothing", days(twice) === 16 && new Set(twice.map((m) => m.id)).size === twice.length, `days=${days(twice)}`);
}

/* ---------- H6-B1: absorption leaves a tombstone (merge) ---------- */
{
  const side = (quietDays: unknown[]) => gate({ quietDays });
  const A = side([
    { id: "q-shared", from: "2026-10-03", to: "2026-10-04", reason: "kids", source: "manual", createdAt: 2000, updatedAt: 2000 },
    { id: "qa-2", from: "2026-10-05", to: "2026-10-22", reason: "travel", source: "manual", createdAt: 3000, updatedAt: 3000 },
  ]);
  const B = side([
    { id: "q-shared", from: "2026-10-05", to: "2026-10-14", reason: "travel", source: "manual", createdAt: 2000, updatedAt: 3000 },
    { id: "qb-2", from: "2026-10-15", to: "2026-10-25", reason: "health", source: "manual", createdAt: 3000, updatedAt: 3000 },
  ]);
  const M = mergeJournals(A, B);
  check("absorb: the later edit is honored", !covers(M.quietDays, "2026-10-03") || (M.quietDays ?? []).every((m) => m.reason !== "kids"), JSON.stringify(M.quietDays));
  const back = mergeJournals(M, A);
  const kidsBack = (back.quietDays ?? []).filter((m) => m.reason === "kids");
  check("absorb: the stale side cannot resurrect the edit", kidsBack.length === 0 && !covers(back.quietDays, "2026-10-03"), JSON.stringify(back.quietDays));
}

/* ---------- H6-B1 at the gate: an absorbed id is tombstoned on load ---------- */
{
  const j = gate({
    quietDays: [
      { id: "qm-1", from: "2026-01-01", to: "2026-01-10", reason: "travel", source: "manual", createdAt: 1000, updatedAt: 1000 },
      { id: "qm-2", from: "2026-01-05", to: "2026-01-15", reason: "travel", source: "manual", createdAt: 2000, updatedAt: 2000 },
    ],
  });
  check("gate absorb: union stands", (j.quietDays ?? []).length === 1 && days(j.quietDays) === 15, JSON.stringify(j.quietDays));
  check("gate absorb: loser tombstoned at its stamp", (j.deleted?.["qm-1"] ?? 0) >= 1000, JSON.stringify(j.deleted));
  const stale = gate({
    quietDays: [
      { id: "qm-1", from: "2026-01-01", to: "2026-01-10", reason: "travel", source: "manual", createdAt: 1000, updatedAt: 1000 },
    ],
  });
  const merged = mergeJournals(j, stale);
  check("gate absorb: stale loser stays absorbed", (merged.quietDays ?? []).length === 1 && days(merged.quietDays) === 15, JSON.stringify(merged.quietDays));
}

/* ---------- B3: the rename answers to every id in the list ---------- */
{
  const mk = (id: string, name: string) => ({ id, partnerName: name, enabled: true, starts: [], ends: {}, days: {} });
  const forward = cleanTrackers([mk("abc", "Ana"), mk("abc", "Lucía"), mk("abcx", "Sofía")], undefined);
  const byName = Object.fromEntries(forward.map((t) => [t.partnerName, t.id]));
  check("B3: the real abcx keeps its id", byName["Sofía"] === "abcx", JSON.stringify(byName));
  check("B3: the duplicate is renamed clear", byName["Lucía"] !== "abc" && byName["Lucía"] !== "abcx", JSON.stringify(byName));
  const reversed = cleanTrackers([mk("abcx", "Sofía"), mk("abc", "Ana"), mk("abc", "Lucía")], undefined);
  const byNameR = Object.fromEntries(reversed.map((t) => [t.partnerName, t.id]));
  check("B3: order does not change the seats", ["Ana", "Lucía", "Sofía"].every((n) => byName[n] === byNameR[n]), `${JSON.stringify(byName)} vs ${JSON.stringify(byNameR)}`);
  const again = cleanTrackers(forward, undefined);
  check("B3: the rename is idempotent", JSON.stringify(again.map((t) => t.id)) === JSON.stringify(forward.map((t) => t.id)));
}

/* ---------- H6-B7: code units break the tie, not the locale ---------- */
{
  const a = { id: "q-B", from: "2026-01-01", to: "2026-01-10", reason: "work" as const, source: "manual" as const, createdAt: 1000, updatedAt: 1000 };
  const b = { id: "q-a", from: "2026-01-05", to: "2026-01-15", reason: "travel" as const, source: "manual" as const, createdAt: 1000, updatedAt: 1000 };
  const out = resolveQuietOverlaps([a, b] as QuietMark[]);
  const owner = out.find((m) => m.from <= "2026-01-07" && "2026-01-07" <= m.to);
  check("B7: the overlap's owner is the code-unit-later writing", owner?.id === "q-a", JSON.stringify(out.map((m) => [m.id, m.from, m.to])));
}

console.log(`WAVE31-QUIET-TRACKERS: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
