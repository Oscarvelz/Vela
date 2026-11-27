/* WAVE26-COUPLE-SURFACES — Round 5 Wave 4 (2.2.49): the couple
 * re-pair, the draft's fourth field, and the Archive's surfaces
 * (RT5-H4 B1/B2/B5, RT5-H5 L1/L2). Re-pairing couple mode with
 * a different name dropped the previous partner's record with
 * no tombstone, so the first sync seated her back over the
 * partner just chosen; deletePersonForever's draft scrub read
 * text/picked/typed but never the draft's edits, where a
 * card-level partner assignment lives; upcomingDates judged
 * History's card by the Resurface switch although the Archive
 * law — and the manual's own switch table — assigns History
 * the showInHistory switch (the 2.2.45 by-design adjudication
 * was wrong and is corrected here, in the open). SpotFocus's
 * prologue now retires the superseded ring, and the manual
 * lint's census opens the chapter intros and hint bubbles.
 * Fake data only.
 * Run: node ../run-ts-test.mjs tests/wave26-couple-surfaces.ts */
import { readFileSync } from "node:fs";
import { journalFromUnknown, mergeJournals, useJournal } from "../src/lib/vela/store";
import { upcomingDates } from "../src/lib/vela/anniversaries";
import type { Journal } from "../src/lib/vela/types";

process.on("unhandledRejection", () => undefined);

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const T0 = 1_700_000_000_000;
const OWNER = { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: T0, updatedAt: T0 };
const LUCIA = { id: "p-lucia", name: "Lucía", role: "partner" as const, createdAt: T0 + 1, updatedAt: T0 + 1 };
const raw = (over: Record<string, unknown>) => ({
  profile: { displayName: "Ana", createdAt: T0 },
  settings: { language: "en", weekStart: "mon" },
  partners: ["Lucía"],
  sessions: [],
  encounters: [],
  people: [OWNER, LUCIA],
  proposals: [],
  updatedAt: T0 + 30,
  ...over,
});
const gate = (over: Record<string, unknown>) => journalFromUnknown(raw(over), "en");

/* ——— B1: re-pairing displaces WITH the armor ——— */
{
  const base = gate({});
  useJournal.setState({ journal: base, unlocked: true });
  useJournal.getState().enableCoupleMode({ partnerName: "Sofía", sharedFrom: "2026-10-01", ownerPinHash: undefined, partnerPinHash: undefined });
  const after = useJournal.getState().journal;
  check("B1 the new pair is seated", (after.people ?? []).some((p) => p.name === "Sofía") && !(after.people ?? []).some((p) => p.id === "p-lucia"));
  const del = after.deleted ?? {};
  check("B1 her id is tombstoned", (del["p-lucia"] ?? 0) > 0, JSON.stringify(Object.keys(del)));
  check("B1 the displacement carries the witness", (del["person-:p-lucia"] ?? 0) > 0);
  check("B1 her roster stamp is tombstoned", (del["partner-:lucía"] ?? 0) > 0);
  const stale = gate({});
  const m = mergeJournals(after, stale);
  check("B1 she stays displaced at the first sync", !(m.people ?? []).some((p) => p.id === "p-lucia") && (m.people ?? []).some((p) => p.name === "Sofía"),
    JSON.stringify((m.people ?? []).map((p) => p.name)));
  /* Control: re-pairing with the SAME partner displaces nobody. */
  const base2 = gate({});
  useJournal.setState({ journal: base2, unlocked: true });
  useJournal.getState().enableCoupleMode({ partnerName: "Lucía", sharedFrom: "2026-10-01", ownerPinHash: undefined, partnerPinHash: undefined });
  const after2 = useJournal.getState().journal;
  check("B1 control: the same partner keeps her record and id", (after2.people ?? []).some((p) => p.id === "p-lucia") && !("p-lucia" in (after2.deleted ?? {})));
}

/* ——— B2: the draft scrub reads the edits ——— */
{
  const draftWith = (partnerName: string) => ({
    text: "Nov 3 twice at the Cabin",
    picked: "",
    typed: "",
    edits: { "0:Nov 3 twice at the Cabin": { partnerName } },
    open: null,
    at: T0 + 20,
  });
  const base = gate({ settings: { language: "en", weekStart: "mon", batchDraft: draftWith("Lucía") } });
  useJournal.setState({ journal: base, unlocked: true });
  useJournal.getState().deletePersonForever("Lucía");
  const after = useJournal.getState().journal;
  check("B2 a draft whose edits name her dies with her", after.settings.batchDraft === undefined);
  check("B2 the draft tombstone is written", (after.deleted?.["batchDraft"] ?? 0) > 0);
  const base2 = gate({ settings: { language: "en", weekStart: "mon", batchDraft: draftWith("Sofía") } });
  useJournal.setState({ journal: base2, unlocked: true });
  useJournal.getState().deletePersonForever("Lucía");
  const after2 = useJournal.getState().journal;
  check("B2 control: a draft naming someone else survives", after2.settings.batchDraft !== undefined);
}

/* ——— B5: History's card obeys its own switch ——— */
{
  const settings = {
    anniversaries: [{ id: "a1", label: "First trip", monthDay: "12-24", year: 2024, personName: "Lucía", kind: "trip" as const, milestone: false, createdAt: T0 }],
    children: [],
    archivedPeople: [{ name: "Lucía", archivedAt: T0, showInHistory: false, countInStats: true, resurface: true }],
  };
  const history = upcomingDates(settings, "2026-11-18", "history");
  const resurface = upcomingDates(settings, "2026-11-18");
  check("B5 History hides her date when showInHistory is off", !history.some((u) => u.personName === "Lucía"));
  check("B5 the resurface surface still shows it", resurface.some((u) => u.personName === "Lucía"));
  const settings2 = {
    ...settings,
    archivedPeople: [{ name: "Lucía", archivedAt: T0, showInHistory: true, countInStats: true, resurface: false }],
  };
  check("B5 History shows it when its switch is on", upcomingDates(settings2, "2026-11-18", "history").some((u) => u.personName === "Lucía"));
  check("B5 the resurface surface hides it when Resurface is off", !upcomingDates(settings2, "2026-11-18").some((u) => u.personName === "Lucía"));
}

/* ——— L1: the SpotFocus prologue retires the ring ——— */
{
  const src = readFileSync("src/components/vela/spot-focus.tsx", "utf8");
  const runAt = src.indexOf("const run = () =>");
  const genAt = src.indexOf("const gen =", runAt);
  const prologue = src.slice(runAt, genAt);
  check("L1 the prologue clears the ring", prologue.includes("setRing(null)"));
}

console.log(`WAVE26-COUPLE-SURFACES: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
