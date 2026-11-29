/* WAVE32 — Round 6 Wave 4: merge representation (RT6-H6 B2/B5/B6,
 * RT6-H1 B5).
 *
 * B2: the tie crown's canonical key counted present-but-undefined
 * keys, so one logical journal had up to three canonical strings
 * (merge shape, gate shape, vault JSON shape) and the crown —
 * settings, profile order, roster spelling, cycle selection —
 * flipped with the representation each device happened to hold.
 * The key now reads content only: undefined-valued keys are not
 * content.
 * B5: mergeTracker always materialized muteReasonAsks while the
 * gate's cleaner preserves it only as a stated boolean, so
 * merge(M,M) ≠ M for a third of random pairs. The merge now
 * carries the field only when a side actually states it — one
 * shape at both doors.
 * B6: the roster offered the older side's spellings first, and
 * the crown decides who is older — under absorption the winning
 * spelling (and the default partner paid in it) flipped between
 * merges. A spelling contest is now judged by content: a
 * capitalized spelling beats an all-lowercase one, code units
 * decide the rest — never which side was crowned.
 * B5 (H1): a couple mode with a future-skewed enable stamp
 * survived a wipe over an empty roster — a mode standing with
 * nobody in it. The temporal law is untouched; the construction
 * changed: a mode stands only when the merged roster actually
 * holds a partner, at the merge and at the gate. Adjudication:
 * the hunter probe's "honest new life" arm expected a post-wipe
 * stamp alone to carry the mode over pre-wipe (wipe-screened)
 * people; a stamp without a couple is not new life — new life
 * is proven by post-wipe people, and that arm is fenced here
 * standing, mode and partner together.
 *
 * Territory re-hunt (2026-11-29): the canonical probe runs 0/6;
 * the zombie probe's only remaining line is the adjudicated
 * honest arm above. In the H6 fuzz, muteReasonAsks no longer
 * appears among first differences at all (B5's mechanism is
 * gone), and the roster contest no longer reads the crown
 * (B6 cured by construction; its fence arms include the
 * absorption re-merge). The fuzz still finds byte-level
 * divergences dominated by quiet deleted-map asymmetries —
 * the wave31 absorption record expressing the resolver's
 * declared re-merge remainder, not a mechanism of this wave.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { journalFromUnknown, mergeJournals } = await import("../src/lib/vela/store");
const { wipedJournal } = await import("../src/lib/vela/wipe");
import type { Journal } from "../src/lib/vela/types";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const T0 = 1_700_000_000_000;
const OWNER = { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: T0, updatedAt: T0 };
const LUCIA = { id: "p-lucia", name: "Lucía", role: "partner" as const, createdAt: T0 + 10, updatedAt: T0 + 10 };

function side(over: Record<string, unknown>): Journal {
  return journalFromUnknown(
    {
      profile: { displayName: "Ana", createdAt: T0 },
      settings: { language: "en", weekStart: "mon" },
      partners: ["Lucía"],
      sessions: [],
      encounters: [],
      people: [OWNER, LUCIA],
      proposals: [],
      updatedAt: T0 + 30,
      ...over,
    },
    "en",
  ) as Journal;
}

/* ---------- B2: the crown reads content, not representation ---------- */
{
  const Agate = side({ settings: { language: "en", weekStart: "mon", theme: "velvet" }, updatedAt: T0 + 100 });
  /* The merge-output shape: the same journal carrying the explicit
   * undefined keys mergeJournals' own IIFEs stamp into settings. */
  const A = { ...Agate, settings: { ...Agate.settings, batchDraft: undefined, coupleMode: undefined } } as Journal;
  const B = side({ settings: { language: "en", weekStart: "mon", theme: "firmament" }, updatedAt: T0 + 100 });
  const Ajson = JSON.parse(JSON.stringify(A)) as Journal;
  const t1 = mergeJournals(A, B).settings.theme;
  const t2 = mergeJournals(Ajson, B).settings.theme;
  const t3 = mergeJournals(B, A).settings.theme;
  const t4 = mergeJournals(B, Ajson).settings.theme;
  check("B2: the vault's shape crowns the same side", t1 === t2, `${t1} vs ${t2}`);
  check("B2: argument order crowns the same side", t1 === t3 && t1 === t4, `${t1}/${t3}/${t4}`);
}

/* ---------- B5: one muteReasonAsks shape at both doors ---------- */
{
  const plain = (id: string, partnerName: string) => ({
    id, partnerName, enabled: true, perspective: "partner", periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
    starts: [], ends: {}, days: {}, reasons: {}, stamps: {}, updatedAt: T0, metaAt: T0,
  });
  const A = side({ settings: { language: "en", cycles: [plain("c1", "Lucía")] } });
  const B = side({ settings: { language: "en", cycles: [plain("c1", "Lucía")] }, updatedAt: T0 + 40 });
  const M = mergeJournals(A, B);
  const MM = mergeJournals(M, M);
  check("B5: an unstated mute stays unstated through the merge", !("muteReasonAsks" in (M.settings.cycles[0] as object)), JSON.stringify(M.settings.cycles[0]));
  check("B5: merge is idempotent at the representation level", JSON.stringify(MM.settings.cycles) === JSON.stringify(M.settings.cycles) && JSON.stringify(MM.settings.cycle) === JSON.stringify(M.settings.cycle));
  const stated = side({ settings: { language: "en", cycles: [{ ...plain("c1", "Lucía"), muteReasonAsks: false }] } });
  const M2 = mergeJournals(stated, B);
  check("B5: a stated mute is carried as stated", (M2.settings.cycles[0] as { muteReasonAsks?: boolean }).muteReasonAsks === false, JSON.stringify(M2.settings.cycles[0]));
}

/* ---------- B6: the roster's spelling is judged by content ---------- */
{
  const lower = side({ partners: ["lucía"], settings: { language: "en", defaultPartner: "lucía" }, updatedAt: T0 + 100 });
  const upper = side({ partners: ["Lucía"], settings: { language: "en", defaultPartner: "Lucía" }, updatedAt: T0 + 100 });
  const M1 = mergeJournals(lower, upper);
  const M2 = mergeJournals(upper, lower);
  check("B6: one roster, one spelling, either order", JSON.stringify(M1.partners) === JSON.stringify(M2.partners), `${M1.partners} vs ${M2.partners}`);
  check("B6: the capitalized spelling wins the contest", M1.partners.includes("Lucía") && !M1.partners.includes("lucía"), M1.partners.join(","));
  check("B6: the default is paid in the winning spelling", M1.settings.defaultPartner === "Lucía" && M2.settings.defaultPartner === "Lucía", `${M1.settings.defaultPartner}/${M2.settings.defaultPartner}`);
  const M3 = mergeJournals(M1, lower);
  check("B6: absorption cannot flip the spelling back", M3.partners.includes("Lucía") && M3.settings.defaultPartner === "Lucía", `${M3.partners}/${M3.settings.defaultPartner}`);
}

/* ---------- H1-B5: no mode stands over an empty roster ---------- */
{
  const WIPE_AT = T0 + 100_000;
  const wiped = wipedJournal(side({}), WIPE_AT);
  const stale = (enabledAt: number, people: unknown[] = [OWNER, LUCIA]) =>
    side({
      settings: { language: "en", weekStart: "mon", coupleMode: { sharedFrom: "2026-10-01", enabledAt } },
      people,
      updatedAt: T0 + 50,
    });
  const zombie = mergeJournals(wiped, stale(WIPE_AT + 900_000));
  check("zombie: the future-stamped mode falls with its roster", zombie.settings.coupleMode === undefined && (zombie.people ?? []).length === 0, JSON.stringify(zombie.settings.coupleMode));
  const preWipe = mergeJournals(wiped, stale(T0 + 50));
  check("zombie: the pre-wipe mode still falls", preWipe.settings.coupleMode === undefined);
  const born = (at: number) => [
    { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: at, updatedAt: at },
    { id: "p-lucia", name: "Lucía", role: "partner" as const, createdAt: at + 10, updatedAt: at + 10 },
  ];
  const newLife = mergeJournals(wiped, stale(WIPE_AT + 50_000, born(WIPE_AT + 40_000)));
  check("zombie: post-wipe people carry their mode", newLife.settings.coupleMode !== undefined && (newLife.people ?? []).some((p) => p.role === "partner"), JSON.stringify(newLife.settings.coupleMode));
  const gated = side({ settings: { language: "en", coupleMode: { sharedFrom: "2026-10-01", enabledAt: T0 + 10 } }, people: [OWNER] });
  check("zombie: the gate drops a partner-less mode", gated.settings.coupleMode === undefined, JSON.stringify(gated.settings.coupleMode));
  const gatedPair = side({ settings: { language: "en", coupleMode: { sharedFrom: "2026-10-01", enabledAt: T0 + 10 } } });
  check("zombie: the gate keeps a mode with its couple", gatedPair.settings.coupleMode !== undefined);
}

console.log(`WAVE32-MERGE-REPRESENTATION: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
