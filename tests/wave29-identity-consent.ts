/* WAVE29 — Round 6 Wave 1: identity & consent, whole (RT6-H1 B1/B2/B3,
 * RT6-H4 L1 widenings, RT6-H6 B3/B4).
 *
 * B2: a proposal ABOUT her dies with her at deletePersonForever, and
 * decideProposal executes delete-person by targetId — a consent
 * about the first Lucía can never execute against a namesake.
 * B1: a collision split across devices — the gate repairs her id on
 * the side holding her record; the merge must take up the other
 * side's references (tracker ownerId, voice by, proposal signature)
 * and seat them at her deterministic repair seat, so her
 * forever-deletion finds every trace.
 * B3: displacement (re-pair and merge) is a person deletion and
 * carries the Deletion Law's cascade: her proposals, her authored
 * voices, her trackers.
 * Gate/merge: a pending proposal nobody in the diary proposed is
 * void at the gate, and a wiped proposer's pending proposal does
 * not resurrect through the merge.
 * Seats: reseatPersonId ignores name and updatedAt — a rename or an
 * edit must not move her seat.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { journalFromUnknown, mergeJournals, useJournal } = await import("../src/lib/vela/store");
const { cleanProposals, reseatPersonId } = await import("../src/lib/vela/people");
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
const FUTURE = Date.now() + 7 * 86400000;
const OWNER = { id: "p-owner", name: "Ana", role: "owner" as const, createdAt: T0, updatedAt: T0 };
const LUCIA1 = { id: "p-lucia-1", name: "Lucía", role: "partner" as const, createdAt: T0 + 10, updatedAt: T0 + 10 };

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
      updatedAt: T0 + 30,
      ...extra,
    },
    "en",
  ) as Journal;
}

/* ---------- B2: the namesake execution ---------- */
{
  useJournal.setState({ journal: baseJournal([OWNER, LUCIA1]), unlocked: true });
  const propId = S().proposeDeletion({ kind: "delete-person", targetId: "p-lucia-1", targetLabel: "Lucía" }, "p-owner");
  check("B2 proposal filed", typeof propId === "string" && (J().proposals ?? []).some((p) => p.id === propId));
  S().deletePersonForever("Lucía");
  check("B2 first Lucía gone", !(J().people ?? []).some((p) => p.id === "p-lucia-1"));
  check("B2 the proposal about her died with her", !(J().proposals ?? []).some((p) => p.id === propId),
    `proposals=${JSON.stringify((J().proposals ?? []).map((p) => p.id))}`);
  check("B2 her proposal is tombstoned", (J().deleted?.[propId] ?? 0) > 0);
  /* A new partner with the same name joins; nothing pending may
   * execute against her. */
  const j2 = J();
  useJournal.setState({
    journal: { ...j2, people: [...(j2.people ?? []), { id: "p-lucia-2", name: "Lucía", role: "partner" as const, createdAt: T0 + 50, updatedAt: T0 + 50 }] },
    unlocked: true,
  });
  S().decideProposal(propId, "p-lucia-2", true);
  check("B2 the second Lucía survives", (J().people ?? []).some((p) => p.id === "p-lucia-2"),
    `people=${JSON.stringify((J().people ?? []).map((p) => p.id))}`);
}
/* Execution by targetId, not label: a proposal whose targetId names
 * Lucía but whose label names Ana (the owner) executes on Lucía's
 * record only — by label it would have erased the owner. (The
 * roster law holds one partner, so the label's victim is the
 * owner; the decider is Lucía herself, a member and not the
 * proposer, as the consent law requires.) */
{
  const j = baseJournal([OWNER, LUCIA1], {
    proposals: [
      { id: "prop-x", kind: "delete-person", targetId: "p-lucia-1", targetLabel: "Ana", proposedBy: "p-owner", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE },
    ],
  });
  useJournal.setState({ journal: j, unlocked: true });
  S().decideProposal("prop-x", "p-lucia-1", true);
  check("B2 execution follows targetId (Lucía gone)", !(J().people ?? []).some((p) => p.id === "p-lucia-1"));
  check("B2 execution follows targetId (Ana untouched)", (J().people ?? []).some((p) => p.id === "p-owner"));
}

/* ---------- B1: the split collision's stranded references ---------- */
{
  const LUCIA = { id: "px", name: "Lucía", role: "partner" as const, createdAt: T0 + 10, updatedAt: T0 + 10 };
  const local = baseJournal([OWNER, LUCIA], { deleted: { px: T0 + 40 } });
  const remote = baseJournal([OWNER], {
    settings: {
      language: "en",
      weekStart: "mon",
      cycles: [
        { id: "t-lucia", ownerId: "px", partnerName: "", partnerLink: "", perspective: "partner", starts: [], ends: {}, days: {}, reasons: {}, stamps: {}, enabled: true, updatedAt: T0 + 20, metaAt: T0 + 20 },
      ],
      cycleSelected: "t-lucia",
    },
    sessions: [
      { id: "s1", date: "2026-11-02", time: "21:00", partnerName: "Ana", place: "Cabin", durationMins: 30, positions: [], intensity: 3, connection: 3, satisfaction: 3, energy: 3, overall: 3, notes: "", ownWords: "", sessionNumber: 1, encounterId: "", createdAt: T0 + 15, partnerVoice: { intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4, ownWords: "fake words", notes: "", by: "px", at: T0 + 15, updatedAt: T0 + 15 } },
    ],
    proposals: [
      { id: "prop-hers", kind: "delete-session", targetId: "s1", proposedBy: "px", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE },
    ],
  });
  for (const [label, m] of [["A", mergeJournals(local, remote)], ["B", mergeJournals(remote, local)]] as const) {
    const her = (m.people ?? []).find((p) => p.name === "Lucía");
    check(`B1 ${label}: she survives at a seat`, Boolean(her), `people=${JSON.stringify((m.people ?? []).map((p) => p.id))}`);
    if (!her) continue;
    check(`B1 ${label}: tracker re-pointed to her seat`, m.settings.cycles.some((t) => t.id === "t-lucia" && t.ownerId === her.id),
      `ownerId=${m.settings.cycles.find((t) => t.id === "t-lucia")?.ownerId} seat=${her.id}`);
    check(`B1 ${label}: voice re-pointed to her seat`, m.sessions.find((s) => s.id === "s1")?.partnerVoice?.by === her.id);
    /* Her proposal's signature follows her to the same seat: the
     * gate keeps a pending proposal whose proposer is absent from
     * its own blob (split-shape law), and the merge's recognition
     * re-points it — it never strands on the dead id. */
    const prop = (m.proposals ?? []).find((p) => p.id === "prop-hers");
    check(`B1 ${label}: proposal re-pointed to her seat`, prop !== undefined && prop.proposedBy === her.id,
      `proposedBy=${prop?.proposedBy} seat=${her.id}`);
    /* Her forever-deletion now finds every trace. */
    useJournal.setState({ journal: m, unlocked: true });
    S().deletePersonForever("Lucía");
    check(`B1 ${label}: deletion removes her tracker`, !J().settings.cycles.some((t) => t.id === "t-lucia"));
    check(`B1 ${label}: deletion strips her voice`, J().sessions.find((s) => s.id === "s1")?.partnerVoice === undefined);
    check(`B1 ${label}: deletion removes her proposal`, !(J().proposals ?? []).some((p) => p.id === "prop-hers"));
  }
}

/* ---------- B3: displacement carries the cascade ---------- */
function tracedJournal(): Journal {
  return baseJournal(
    [OWNER, { id: "p-lucia", name: "Lucía", role: "partner" as const, createdAt: T0 + 10, updatedAt: T0 + 10 }],
    {
      settings: {
        language: "en",
        weekStart: "mon",
        cycles: [
          { id: "t-lucia", ownerId: "p-lucia", partnerName: "Lucía", partnerLink: "", perspective: "partner", starts: [], ends: {}, days: {}, reasons: {}, stamps: {}, enabled: true, updatedAt: T0 + 20, metaAt: T0 + 20 },
        ],
        cycleSelected: "t-lucia",
      },
      sessions: [
        { id: "s1", date: "2026-11-02", time: "21:00", partnerName: "Ana", place: "Cabin", durationMins: 30, positions: [], intensity: 3, connection: 3, satisfaction: 3, energy: 3, overall: 3, notes: "", ownWords: "", sessionNumber: 1, encounterId: "", createdAt: T0 + 15, partnerVoice: { intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4, ownWords: "fake words", notes: "", by: "p-lucia", at: T0 + 15, updatedAt: T0 + 15 } },
      ],
      proposals: [
        { id: "prop-hers", kind: "delete-session", targetId: "s1", proposedBy: "p-lucia", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE },
      ],
    },
  );
}
{
  useJournal.setState({ journal: tracedJournal(), unlocked: true });
  S().enableCoupleMode({ partnerName: "Sofía", sharedFrom: "2026-11-20" });
  const j = J();
  check("B3 re-pair: her record dies", !(j.people ?? []).some((p) => p.id === "p-lucia"));
  check("B3 re-pair: her proposals die", !(j.proposals ?? []).some((p) => p.id === "prop-hers"));
  check("B3 re-pair: her proposals tombstoned", (j.deleted?.["prop-hers"] ?? 0) > 0);
  check("B3 re-pair: her voice is stripped", j.sessions.find((s) => s.id === "s1")?.partnerVoice === undefined);
  check("B3 re-pair: her tracker is removed", !j.settings.cycles.some((t) => t.id === "t-lucia"));
}
{
  const a = tracedJournal();
  /* mergePeople seats the earlier-born partner: Sofía (T0 + 5)
   * displaces Lucía (T0 + 10) — the hunter's own fixture shape. */
  const b = baseJournal([OWNER, { id: "p-sofia", name: "Sofía", role: "partner" as const, createdAt: T0 + 5, updatedAt: T0 + 60 }], { updatedAt: T0 + 90 });
  for (const [label, m] of [["A", mergeJournals(a, b)], ["B", mergeJournals(b, a)]] as const) {
    check(`B3 merge ${label}: displacement removes her proposals`, !(m.proposals ?? []).some((p) => p.id === "prop-hers"),
      `proposals=${JSON.stringify((m.proposals ?? []).map((p) => p.id))}`);
    check(`B3 merge ${label}: displacement strips her voice`, m.sessions.find((s) => s.id === "s1")?.partnerVoice === undefined);
    check(`B3 merge ${label}: displacement removes her tracker`, !m.settings.cycles.some((t) => t.id === "t-lucia"));
  }
}

/* ---------- Gate & merge: proposal membership ---------- */
{
  /* Adjudicated at the wave (see people.ts): the gate does NOT
   * burn a pending proposal for a non-member proposer — the split
   * shape puts her record on one device and her signature on
   * another, and the merge's recognition needs the signature
   * alive to re-point it. The screens live at the act and at the
   * merge, where the whole diary is visible. */
  const cleaned = cleanProposals(
    [{ id: "prop-ghost", kind: "delete-session", targetId: "s1", proposedBy: "p-stranger", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE }],
    [OWNER, LUCIA1],
  );
  check("gate: a pending proposal survives the gate (split-shape law)", cleaned.length === 1, `kept=${cleaned.length}`);
  const honest = cleanProposals(
    [{ id: "prop-ok", kind: "delete-session", targetId: "s1", proposedBy: "p-owner", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE }],
    [OWNER, LUCIA1],
  );
  check("gate: a member's pending proposal stands", honest.length === 1);
  /* The merge screens it: a ghost proposer's question does not
   * cross into a diary whose people are known. */
  const ghostSide = baseJournal([OWNER, LUCIA1], {
    proposals: [
      { id: "prop-ghost", kind: "delete-session", targetId: "s1", proposedBy: "p-stranger", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE },
    ],
  });
  const plainSide = baseJournal([OWNER, LUCIA1]);
  const gm = mergeJournals(ghostSide, plainSide);
  check("merge: a ghost proposer's proposal does not cross", !(gm.proposals ?? []).some((p) => p.id === "prop-ghost"),
    `proposals=${JSON.stringify((gm.proposals ?? []).map((p) => p.id))}`);
}
{
  /* A wiped proposer's pending proposal must not resurrect: her id
   * is tombstoned with the person witness on the wiped side. */
  const wiped = baseJournal([OWNER], {
    deleted: { "p-lucia-1": T0 + 80, "person-:p-lucia-1": T0 + 80 },
    updatedAt: T0 + 85,
  });
  const stale = baseJournal([OWNER, LUCIA1], {
    proposals: [
      { id: "prop-hers", kind: "delete-session", targetId: "s1", proposedBy: "p-lucia-1", proposedAt: T0 + 25, state: "pending", expiresAt: FUTURE },
    ],
  });
  const m = mergeJournals(wiped, stale);
  check("merge: a deleted proposer's proposal does not resurrect", !(m.proposals ?? []).some((p) => p.id === "prop-hers"),
    `proposals=${JSON.stringify((m.proposals ?? []).map((p) => p.id))}`);
}

/* ---------- Seats ignore renames and edits ---------- */
{
  const seat = reseatPersonId(LUCIA1);
  check("seat: a rename does not move her seat", reseatPersonId({ ...LUCIA1, name: "Lucía María" }) === seat);
  check("seat: an edit does not move her seat", reseatPersonId({ ...LUCIA1, updatedAt: T0 + 9999 }) === seat);
  check("seat: another person seats elsewhere", reseatPersonId({ ...LUCIA1, id: "p-otra", createdAt: T0 + 77 }) !== seat);
}

console.log(`WAVE29-IDENTITY-CONSENT: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
