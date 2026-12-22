import { addDays, finiteStamp, isRealDate, parseDate } from "./dates";

/**
 * Cycle engine. Everything here is pure and works on dates as "YYYY-MM-DD" strings in local time.
 * The data lives in journal settings, so it is encrypted and synced with the rest of the diary.
 */

export type CyclePhase = "period" | "fertile" | "ovulation" | "quiet";
/** Finer display stage for the current day ("quiet" splits into before / after ovulation). */
export type CycleStage = "period" | "follicular" | "fertile" | "ovulation" | "luteal" | "late";
export type Flow = "spotting" | "light" | "medium" | "heavy";

export const FLOWS: Flow[] = ["spotting", "light", "medium", "heavy"];
export const SYMPTOMS = [
  "cramps",
  "headache",
  "bloating",
  "tender",
  "fatigue",
  "acne",
  "libidoHigh",
  "libidoLow",
  "discharge",
] as const;
export const MOODS = ["calm", "happy", "sensitive", "irritable", "anxious", "low"] as const;
export type Symptom = (typeof SYMPTOMS)[number];
export type Mood = (typeof MOODS)[number];

export type DayLog = { flow?: Flow; symptoms?: Symptom[]; mood?: Mood; note?: string };

export type Perspective = "self" | "partner";

export type CycleSettings = {
  enabled: boolean;
  /** "self": I track my own cycle · "partner": I follow my partner's cycle (dates only, no day log). */
  perspective: Perspective;
  /** Optional name or nickname used in partner wording. */
  partnerName: string;
  /** Usual period length, used until real ends are logged. */
  periodDays: number;
  /** Usual cycle length, used until two starts are logged. */
  cycleDays: number;
  lutealDays: number;
  fertileDays: number;
  starts: string[];
  /** Logged last day of a period, keyed by that period's start. */
  ends: Record<string, string>;
  /** Light daily log: flow, symptoms, mood, note. */
  days: Record<string, DayLog>;
  /** Reasons the user noted for cycles that escaped her own pattern (2.2.1),
   *  keyed by the start that began the cycle. Testimony, never a variable:
   *  nothing in the prediction math reads this map. "dismissed" is a
   *  dismissal recorded as data — the question never returns for that cycle. */
  reasons?: Record<string, CycleReason>;
  /** The user asked Vela not to ask about cycle changes (2.2.1). */
  muteReasonAsks?: boolean;
};

/** A reason a user may know for a cycle that escaped her pattern — things she
 *  can know happened, never mechanisms the app proposes. "unknown" is an
 *  honest answer and is recorded like any other. */
export type CycleReasonId =
  | "morningAfter"
  | "contraceptionChange"
  | "medication"
  | "stress"
  | "travel"
  | "exercise"
  | "illness"
  | "weight"
  | "postpartum"
  | "pregnancyEnd"
  | "perimenopause"
  | "pregnant"
  | "other"
  | "unknown";

export type CycleReason = { id: CycleReasonId | "dismissed"; note?: string; at: number };

export const CYCLE_REASON_IDS: CycleReasonId[] = [
  "morningAfter",
  "contraceptionChange",
  "medication",
  "stress",
  "travel",
  "exercise",
  "illness",
  "weight",
  "postpartum",
  "pregnancyEnd",
  "perimenopause",
  "pregnant",
  "other",
  "unknown",
];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_PERIOD = 14;
const NOTE_MAX = 600;

export function defaultCycle(): CycleSettings {
  return { enabled: false, perspective: "self", partnerName: "", periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5, starts: [], ends: {}, days: {} };
}

/** Accepts anything (old journals, synced copies) and returns a valid cycle. Old data migrates silently. */
export function cleanCycle(raw: unknown): CycleSettings {
  const base = defaultCycle();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Partial<CycleSettings>;
  /* Lengths must be finite before they are clamped (Round 4,
   * RT4-H3 B7): NaN is a number, clamp passed it through, and
   * cycleStats reported period=NaN. A non-finite length is the
   * default, like a missing one. */
  const periodDays = clamp(finiteStamp(value.periodDays) ?? base.periodDays, 2, 10);
  const cycleDays = clamp(finiteStamp(value.cycleDays) ?? base.cycleDays, 21, 45);
  const lutealDays = clamp(finiteStamp(value.lutealDays) ?? base.lutealDays, 10, 18);
  const fertileDays = clamp(finiteStamp(value.fertileDays) ?? base.fertileDays, 3, 7);
  const starts = sortedStarts(Array.isArray(value.starts) ? value.starts.filter((item) => typeof item === "string") : []);
  return {
    enabled: Boolean(value.enabled),
    perspective: value.perspective === "partner" ? "partner" : "self",
    partnerName: typeof value.partnerName === "string" ? value.partnerName.trim().slice(0, 40) : "",
    periodDays,
    cycleDays,
    lutealDays,
    fertileDays,
    starts,
    ends: cleanEnds(value.ends, starts),
    days: cleanDays(value.days),
    // Threaded through the gate like every persisted field (the 2.1.27 rule):
    // a field cleanCycle does not name would be stripped at every unlock.
    ...(Object.keys(cleanReasons(value.reasons, starts)).length ? { reasons: cleanReasons(value.reasons, starts) } : {}),
    /* Carried in BOTH states (Round 3, RT3-H3-01): naming the field only
     * when true made "Don't ask again" a one-way door at the cleaner —
     * the Settings switch wrote false and this gate dropped it, so the
     * stored true showed through every patch forever. */
    ...(typeof value.muteReasonAsks === "boolean" ? { muteReasonAsks: value.muteReasonAsks } : {}),
  };
}

function cleanReasons(raw: unknown, starts: string[]): Record<string, CycleReason> {
  if (!raw || typeof raw !== "object") return {};
  const known = new Set(starts);
  const out: Record<string, CycleReason> = {};
  for (const [start, item] of Object.entries(raw as Record<string, unknown>)) {
    if (!known.has(start) || !item || typeof item !== "object") continue;
    const r = item as Partial<CycleReason>;
    if (r.id !== "dismissed" && !CYCLE_REASON_IDS.includes(r.id as CycleReasonId)) continue;
    out[start] = {
      id: r.id as CycleReason["id"],
      ...(typeof r.note === "string" && r.note.trim() ? { note: r.note.trim().slice(0, 80) } : {}),
      /* The testimony stamp is finite or it is nothing (Round 4,
       * RT4-H6 B2): an Infinity `at` beat every honest dismissal in
       * twin sharing and in mergeTracker, and stampNow never
       * scanned reason stamps to outrank it. */
      at: finiteStamp(r.at) ?? 0,
    };
  }
  return out;
}

function cleanEnds(raw: unknown, starts: string[]) {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  const map = raw as Record<string, unknown>;
  starts.forEach((start, index) => {
    const end = map[start];
    if (typeof end !== "string" || !isRealDate(end) || end < start) return;
    if (daysBetween(start, end) >= MAX_PERIOD) return;
    const next = starts[index + 1];
    if (next && end >= next) return;
    out[start] = end;
  });
  return out;
}

function cleanDays(raw: unknown) {
  const out: Record<string, DayLog> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [date, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (!isRealDate(date) || !entry || typeof entry !== "object") continue;
    const log = cleanLog(entry as DayLog);
    if (log) out[date] = log;
  }
  return out;
}

/** Normalises one day's log; returns null when nothing is left in it. */
export function cleanLog(entry: Partial<DayLog> | null | undefined): DayLog | null {
  if (!entry) return null;
  const log: DayLog = {};
  if (entry.flow && FLOWS.includes(entry.flow)) log.flow = entry.flow;
  if (Array.isArray(entry.symptoms)) {
    const list = [...new Set(entry.symptoms.filter((item): item is Symptom => (SYMPTOMS as readonly string[]).includes(item)))];
    if (list.length) log.symptoms = list;
  }
  if (entry.mood && (MOODS as readonly string[]).includes(entry.mood)) log.mood = entry.mood;
  if (typeof entry.note === "string" && entry.note.trim()) log.note = entry.note.trim().slice(0, NOTE_MAX);
  return Object.keys(log).length ? log : null;
}

export function sortedStarts(starts: string[]) {
  return [...new Set(starts.filter((item) => isRealDate(item)))].sort();
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function daysBetween(from: string, to: string) {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000);
}

/* ── Statistics ─────────────────────────────────────────────────────────── */

export type Regularity = "learning" | "regular" | "irregular";

export type CycleStatsResult = {
  /** Average cycle length (recent gaps, else the usual length). */
  cycle: number;
  /** Average period length (logged ends, else the usual length). */
  period: number;
  /** Cycle gaps used (most recent last, at most 6). */
  gaps: number[];
  sd: number;
  min: number | null;
  max: number | null;
  regularity: Regularity;
  /** ± days around predictions; 0 when regular or still learning. */
  window: number;
  periodFromLogs: boolean;
  cycleFromLogs: boolean;
};

function gapsOf(starts: string[]) {
  const gaps: number[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const gap = daysBetween(starts[index - 1], starts[index]);
    if (gap >= START_MERGE_DAYS && gap <= 60) gaps.push(gap);
  }
  return gaps.slice(-6);
}

/* ── What a cycle already worked out ──────────────────────────────────────
 * History asks for the phase of every card on screen and the Advisor for the
 * phase of every session: hundreds of questions about one unchanged cycle,
 * and each one used to sort its starts and rebuild its whole timeline. The
 * answers are kept beside the cycle object itself. The journal never edits a
 * cycle in place (every change makes a new object), so a new record starts
 * with an empty memory; the parts are compared too, so an edited one is never
 * answered from an old memory. */
type Memory = {
  parts: unknown[];
  starts: string[];
  stats?: CycleStatsResult;
  today: string;
  anchors?: Anchor[];
  days: Map<string, DayInfo | null>;
};
const memories = new WeakMap<CycleSettings, Memory>();

function partsOf(cycle: CycleSettings): unknown[] {
  return [
    cycle.enabled, cycle.starts, cycle.starts.length, cycle.starts[cycle.starts.length - 1], cycle.ends, cycle.reasons,
    cycle.cycleDays, cycle.periodDays, cycle.lutealDays, cycle.fertileDays,
  ];
}

function memoryOf(cycle: CycleSettings): Memory {
  const parts = partsOf(cycle);
  const known = memories.get(cycle);
  if (known && known.parts.every((part, index) => Object.is(part, parts[index]))) return known;
  const fresh: Memory = { parts, starts: sortedStarts(cycle.starts), today: "", days: new Map() };
  memories.set(cycle, fresh);
  return fresh;
}

/** The same memory, for answers that also depend on what day it is. */
function memoryOn(cycle: CycleSettings, today: string): Memory {
  const memory = memoryOf(cycle);
  if (memory.today !== today) {
    memory.today = today;
    memory.anchors = undefined;
    memory.days = new Map();
  }
  return memory;
}

export function cycleStats(cycle: CycleSettings): CycleStatsResult {
  const memory = memoryOf(cycle);
  const stats = (memory.stats ??= measureStats(cycle, memory.starts));
  return { ...stats, gaps: stats.gaps.slice() };
}

function measureStats(cycle: CycleSettings, starts: string[]): CycleStatsResult {
  const gaps = gapsOf(starts);
  const usual = clamp(cycle.cycleDays, 21, 45);
  const avg = gaps.length ? clamp(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length, 21, 45) : usual;
  const mean = gaps.length ? gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length : 0;
  const sd = gaps.length > 1 ? Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / (gaps.length - 1)) : 0;
  const min = gaps.length ? Math.min(...gaps) : null;
  const max = gaps.length ? Math.max(...gaps) : null;
  // Two or more measured cycles are needed to judge; a spread over 7 days counts as irregular.
  const regularity: Regularity = gaps.length < 2 ? "learning" : (max! - min!) > 7 ? "irregular" : "regular";
  const window = regularity === "irregular" ? clamp(Math.ceil(sd), 2, 7) : 0;
  const lengths = starts
    .filter((start) => cycle.ends[start])
    .map((start) => daysBetween(start, cycle.ends[start]) + 1)
    .slice(-6);
  const period = lengths.length
    ? clamp(lengths.reduce((sum, len) => sum + len, 0) / lengths.length, 2, 10)
    : clamp(cycle.periodDays, 2, 10);
  return {
    cycle: avg,
    period,
    gaps,
    sd: Math.round(sd * 10) / 10,
    min,
    max,
    regularity,
    window,
    periodFromLogs: lengths.length > 0,
    cycleFromLogs: gaps.length > 0,
  };
}

export function cycleLengthOf(cycle: CycleSettings) {
  return cycleStats(cycle).cycle;
}

/** Completed cycles, most recent last: start, length in days, and period length (logged or usual). */
export function pastCycles(cycle: CycleSettings, limit = 6) {
  const starts = sortedStarts(cycle.starts);
  const stats = cycleStats(cycle);
  const rows: { start: string; length: number; period: number; periodLogged: boolean }[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const start = starts[index - 1];
    const length = daysBetween(start, starts[index]);
    if (length < START_MERGE_DAYS || length > 60) continue;
    const end = cycle.ends[start];
    rows.push({
      start,
      length,
      period: end ? daysBetween(start, end) + 1 : Math.min(stats.period, length),
      periodLogged: Boolean(end),
    });
  }
  return rows.slice(-limit);
}

/* ── The question (2.2.1) ───────────────────────────────────────────────────
 * When a completed cycle escapes the woman's own pattern, Vela may ask —
 * once, after the cycle has closed — whether she knows a reason. Detection
 * states only measured facts: her recent cycles ran `low` to `high` days;
 * this one ran `length`. With no personal history yet, the fixed clinical
 * band (24–38 days) stands in. The question is never asked while a period is
 * merely pending, never twice for one cycle (an answer OR a dismissal is
 * recorded as data), never after a pregnancy was noted for the cycle before,
 * and it stops after two consecutive asked outliers — past that, asking
 * again would be nagging, not care. */

export type CycleAsk = { cycleStart: string; length: number; low: number; high: number; longer: boolean };

function outlierOf(length: number, priors: number[]): { low: number; high: number } | null {
  if (!priors.length) return length < 24 || length > 38 ? { low: 24, high: 38 } : null;
  const low = Math.min(...priors);
  const high = Math.max(...priors);
  // Her pattern is the spread of her own recent cycles; a new cycle counts
  // as outside it when it stretches that spread past seven days (the same
  // allowance cycleStats uses to call a history irregular).
  if (length > high && length - low > 7) return { low, high };
  if (length < low && high - length > 7) return { low, high };
  return null;
}

export function cycleAsk(cycle: CycleSettings): CycleAsk | null {
  if (!cycle.enabled || cycle.muteReasonAsks) return null;
  const rows = pastCycles(cycle, 12);
  if (!rows.length) return null;
  const reasons = cycle.reasons ?? {};
  const last = rows[rows.length - 1];
  if (reasons[last.start]) return null;
  // A pregnancy noted for the cycle before silences the questions: the
  // pattern has been explained in the largest possible way.
  const prev = rows[rows.length - 2];
  if (prev && reasons[prev.start]?.id === "pregnant") return null;
  const priors = rows.slice(0, -1).map((row) => row.length);
  const band = outlierOf(last.length, priors);
  if (!band) return null;
  // The global cap: walk back over consecutive outliers that were already
  // asked about; two in a row and the asking rests until a usual cycle.
  let askedRun = 0;
  for (let index = rows.length - 2; index >= 0; index -= 1) {
    const row = rows[index];
    const itsPriors = rows.slice(0, index).map((r) => r.length);
    if (outlierOf(row.length, itsPriors) && reasons[row.start]) askedRun += 1;
    else break;
  }
  if (askedRun >= 2) return null;
  return { cycleStart: last.start, length: last.length, low: band.low, high: band.high, longer: last.length > band.high };
}

/** The same measurement for any completed cycle — the reason editor uses it
 *  to speak about a cycle that was already answered. */
export function cycleOutlier(cycle: CycleSettings, start: string): CycleAsk | null {
  const rows = pastCycles(cycle, 12);
  const index = rows.findIndex((row) => row.start === start);
  if (index < 0) return null;
  const priors = rows.slice(0, index).map((row) => row.length);
  const band = outlierOf(rows[index].length, priors);
  if (!band) return null;
  return { cycleStart: start, length: rows[index].length, low: band.low, high: band.high, longer: rows[index].length > band.high };
}

/* ── Timeline ───────────────────────────────────────────────────────────── */

type Anchor = {
  start: string;
  next: string;
  /** The start the ovulation estimate counts back from (not shifted when a period is late). */
  ovRef: string;
  logged: boolean;
  periodEnd: string;
};

export type DayMark = {
  phase: CyclePhase;
  /** True for anything not yet confirmed by the user's own log (future, or projected cycles). */
  predicted: boolean;
  /** First day of a logged period. */
  start?: boolean;
};

function settingsNums(cycle: CycleSettings) {
  return {
    luteal: clamp(cycle.lutealDays || 14, 10, 18),
    fertile: clamp(cycle.fertileDays || 5, 3, 7),
  };
}

/** A pregnancy stands noted against the latest closed cycle (2.2.5, Oscar):
 *  until a newer start is logged, the timeline ahead is a projection — the
 *  cycles as they would have run — never a period "due" or "late". The
 *  moment she logs a real start, the latest closed cycle changes and the
 *  projection ends by itself; her corrections are the record from there. */
export function pregnancyNoted(cycle: CycleSettings, today: string): boolean {
  // Anchored like the forecast (Round 2, RT2-H3-02): only starts that
  // have actually happened index the tail. This reader used to read the
  // raw list, so one future-dated start — the V3-07 specimen — shifted
  // the window and the noted pregnancy fell out of it, and the snapshot
  // then read a period LATE against a pregnancy.
  const starts = sortedStarts(cycle.starts).filter((s) => s <= today);
  if (!starts.length) return false;
  // A pregnancy noted for the cycle still open (2.2.7: she stated it in her
  // words while the cycle runs, before any closing start exists) counts
  // exactly like one noted for the latest closed cycle (the 2.2.1 answer):
  // either way the calendar ahead is a projection, never a due date. When
  // a real start later closes that cycle, the same note becomes the
  // closed-cycle case by construction.
  if (cycle.reasons?.[starts[starts.length - 1]]?.id === "pregnant") return true;
  if (starts.length < 2) return false;
  return cycle.reasons?.[starts[starts.length - 2]]?.id === "pregnant";
}

function lateInfo(cycle: CycleSettings, today: string) {
  const starts = sortedStarts(cycle.starts);
  if (!starts.length) return { predictedNext: null as string | null, late: 0, due: false };
  // The forecast anchors on the last start that has actually happened. A
  // start dated in the future (a device clock once lied) stays in the
  // record — the card names it — but it never anchors a forecast, or one
  // bad date would disarm "late" for a year (prejudice hunt V3-07).
  const past = starts.filter((s) => s <= today);
  if (!past.length) return { predictedNext: addDays(starts[0], cycleStats(cycle).cycle), late: 0, due: false };
  const last = past[past.length - 1];
  const predictedNext = addDays(last, cycleStats(cycle).cycle);
  // "Due": the predicted day has arrived (or passed) and no new start is logged yet.
  // A noted pregnancy suspends "due" entirely: the date ahead is a projection, not an expectation.
  const due = !pregnancyNoted(cycle, today) && last <= today && today >= predictedNext;
  const late = due ? daysBetween(predictedNext, today) : 0;
  return { predictedNext, late, due };
}

function anchors(cycle: CycleSettings, today: string): readonly Anchor[] {
  const memory = memoryOn(cycle, today);
  return (memory.anchors ??= buildAnchors(cycle, today, memory.starts));
}

function buildAnchors(cycle: CycleSettings, today: string, starts: readonly string[]): Anchor[] {
  if (starts.length === 0) return [];
  const stats = cycleStats(cycle);
  const { predictedNext, due } = lateInfo(cycle, today);
  const list: Anchor[] = [];
  // Logged anchors are the starts that have happened; a future-dated start
  // is not an anchor (V3-07) — unless it is the only start there is, in
  // which case it anchors the wait for its own day.
  const pastStarts = starts.filter((s) => s <= today);
  const logged = pastStarts.length ? pastStarts : starts.slice(0, 1);
  for (let index = 0; index < logged.length; index += 1) {
    const start = logged[index];
    const ovRef = logged[index + 1] ?? predictedNext!;
    // A due or late period keeps the current cycle open through today (it is never "day 1" until logged);
    // the projected period then starts today ("expected any day"), overlapping only that one day.
    const next = logged[index + 1] ?? (due ? addDays(today, 1) : predictedNext!);
    const end = cycle.ends[start] ?? addDays(start, stats.period - 1);
    list.push({ start, next, ovRef, logged: true, periodEnd: end < next ? end : addDays(next, -1) });
  }
  let cursor = due ? today : list[list.length - 1].next;
  // A noted pregnancy projects further ahead, so the trace spans the whole pregnancy.
  const steps = pregnancyNoted(cycle, today) ? 14 : 9;
  for (let step = 0; step < steps; step += 1) {
    const next = addDays(cursor, stats.cycle);
    list.push({ start: cursor, next, ovRef: next, logged: false, periodEnd: addDays(cursor, stats.period - 1) });
    cursor = next;
  }
  return list;
}

const RANK: Record<CyclePhase, number> = { quiet: 0, fertile: 1, ovulation: 2, period: 3 };

/** Rich marks for each day in [from, to]: phase, whether it is predicted, and logged starts. */
export function cycleMarks(cycle: CycleSettings, from: string, to: string, today: string): Record<string, DayMark> {
  const map: Record<string, DayMark> = {};
  if (!cycle.enabled) return map;
  const { luteal, fertile } = settingsNums(cycle);
  const put = (ds: string, phase: CyclePhase, predicted: boolean) => {
    if (ds < from || ds > to) return;
    const current = map[ds];
    if (current && RANK[current.phase] >= RANK[phase]) return;
    map[ds] = { ...current, phase, predicted };
  };
  for (const anchor of anchors(cycle, today)) {
    if (anchor.start > to) break;
    if (anchor.next < from) continue;
    for (let ds = anchor.start; ds <= anchor.periodEnd; ds = addDays(ds, 1)) {
      put(ds, "period", !anchor.logged || ds > today);
    }
    const ovulation = addDays(anchor.ovRef, -luteal);
    if (ovulation > anchor.start && ovulation < anchor.next) {
      // Fertile window: the `fertile` days before ovulation, ovulation, and the day after
      // (ACOG: pregnancy is possible from 5 days before until 1 day after ovulation).
      for (let offset = -fertile; offset <= 1; offset += 1) {
        const ds = addDays(ovulation, offset);
        if (ds <= anchor.periodEnd || ds >= anchor.next) continue;
        put(ds, offset === 0 ? "ovulation" : "fertile", true);
      }
    }
    if (anchor.logged && anchor.start >= from && anchor.start <= to) map[anchor.start] = { ...map[anchor.start], start: true };
  }
  return map;
}

/** Phase per day (kept for older call sites). */
export function phaseMap(cycle: CycleSettings, from: string, to: string, today = localToday()) {
  const marks = cycleMarks(cycle, from, to, today);
  const out: Record<string, CyclePhase> = {};
  for (const [ds, mark] of Object.entries(marks)) out[ds] = mark.phase;
  return out;
}

/**
 * The phase a day actually had: a period that is only predicted for today or earlier (due / late,
 * nothing logged yet) does not count as a period day. Future days keep their predicted phase.
 */
function actualPhase(mark: DayMark | undefined, ds: string, today: string): CyclePhase {
  if (!mark) return "quiet";
  if (mark.phase === "period" && mark.predicted && ds <= today) return "quiet";
  return mark.phase;
}

export function phaseOn(cycle: CycleSettings, ds: string, today = localToday()): CyclePhase {
  if (!cycle.enabled || cycle.starts.length === 0) return "quiet";
  return actualPhase(cycleMarks(cycle, ds, ds, today)[ds], ds, today);
}

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ── Snapshot for "today" ───────────────────────────────────────────────── */

export type CycleSnapshot = {
  phase: CyclePhase;
  stage: CycleStage;
  /** Average cycle length (for predictions). */
  length: number;
  /** Length of the dial for the current cycle (grows while a period is late). */
  ringLength: number;
  day: number | null;
  cycleStart: string | null;
  nextPeriod: string | null;
  daysToPeriod: number | null;
  ovulation: string | null;
  fertileStart: string | null;
  periodEnd: string | null;
  periodLength: number;
  /** A period started recently and its end has not been logged yet. */
  periodOpen: boolean;
  periodDay: number | null;
  late: number;
  regularity: Regularity;
  window: number;
  hasStarts: boolean;
  startedToday: boolean;
};

export function cycleSnapshot(cycle: CycleSettings, today: string): CycleSnapshot {
  const starts = sortedStarts(cycle.starts);
  const stats = cycleStats(cycle);
  const empty: CycleSnapshot = {
    phase: "quiet",
    stage: "follicular",
    length: stats.cycle,
    ringLength: stats.cycle,
    day: null,
    cycleStart: null,
    nextPeriod: null,
    daysToPeriod: null,
    ovulation: null,
    fertileStart: null,
    periodEnd: null,
    periodLength: stats.period,
    periodOpen: false,
    periodDay: null,
    late: 0,
    regularity: stats.regularity,
    window: stats.window,
    hasStarts: starts.length > 0,
    startedToday: starts.includes(today),
  };
  if (!cycle.enabled || starts.length === 0) return empty;
  const { luteal, fertile } = settingsNums(cycle);
  const { late, due } = lateInfo(cycle, today);
  const list = anchors(cycle, today);
  const current = list.find((anchor) => anchor.start <= today && today < anchor.next) ?? list[0];
  const inside = current.start <= today && today < current.next;
  const day = inside ? daysBetween(current.start, today) + 1 : null;
  // While due or late the next period is "expected any day": shown as today.
  const nextPeriod = due ? today : current.start > today ? current.start : current.next;
  const ovulationRaw = addDays(current.ovRef, -luteal);
  // The marks' own guard, applied to the snapshot too: no ovulation inside
  // the period itself (prejudice hunt V3-14 — a short cycle with a long
  // luteal phase put ovulation on day 4 of the logged period, and the
  // snapshot's fertile window opened after its own ovulation).
  const ovulation = ovulationRaw > current.start && ovulationRaw < current.next && ovulationRaw > current.periodEnd ? ovulationRaw : null;
  const fertileRaw = ovulation ? addDays(ovulation, -fertile) : null;
  const fertileStart = fertileRaw && fertileRaw > current.periodEnd ? fertileRaw : ovulation ? addDays(current.periodEnd, 1) : null;
  const phase = phaseOn(cycle, today, today);
  const inPeriod = phase === "period" && inside;
  const pastStarts = starts.filter((s) => s <= today);
  const last = pastStarts[pastStarts.length - 1];
  // "Period ended" stays offered through the estimated end plus two days of grace.
  const periodOpen =
    current.start === last && last <= today && !cycle.ends[last] && today <= addDays(last, stats.period + 1);
  const stage: CycleStage =
    late > 0
      ? "late"
      : phase === "period"
        ? "period"
        : phase === "ovulation"
          ? "ovulation"
          : phase === "fertile"
            ? "fertile"
            : ovulation && today > ovulation
              ? "luteal"
              : "follicular";
  return {
    phase,
    stage,
    length: stats.cycle,
    ringLength: Math.max(stats.cycle, day ?? 0, inside ? daysBetween(current.start, current.next) : 0),
    day,
    cycleStart: inside ? current.start : null,
    nextPeriod,
    daysToPeriod: daysBetween(today, nextPeriod),
    ovulation,
    fertileStart,
    periodEnd: current.periodEnd,
    periodLength: stats.period,
    periodOpen,
    periodDay: inPeriod ? daysBetween(current.start, today) + 1 : null,
    late,
    regularity: stats.regularity,
    window: stats.window,
    hasStarts: true,
    startedToday: starts.includes(today),
  };
}

/* ── Lower-chance days on the dial ────────────────────────────────────── */

export type DayRange = { from: number; to: number };

/**
 * Lower-chance days of the current cycle as ring indices (0 = cycle day 1, `to` exclusive).
 * Conservative calendar (rhythm-method) bounds: the shortest and longest measured cycles are used
 * (first fertile day = shortest − 18, last fertile day = longest − 11), never the average alone, and
 * the app's own fertile window (with the day after ovulation) is never covered. While the rhythm is
 * still learning or irregular, one extra day of margin is kept on each side.
 * - early: after the period ends, before any possibly fertile day (less certain).
 * - low: from 3 days after the estimated ovulation (4 unless regular) to the end of the ring.
 */
export function lowChanceDays(cycle: CycleSettings, today: string, ringLength?: number): { early: DayRange | null; low: DayRange | null } {
  const none = { early: null, low: null };
  const snap = cycleSnapshot(cycle, today);
  if (!snap.cycleStart || !snap.ovulation || !snap.fertileStart || !snap.periodEnd) return none;
  const stats = cycleStats(cycle);
  const length = ringLength ?? snap.ringLength;
  const margin = stats.regularity === "regular" ? 0 : 1;
  const shortest = stats.min !== null ? Math.min(stats.min, stats.cycle) : stats.cycle;
  const longest = stats.max !== null ? Math.max(stats.max, stats.cycle) : stats.cycle;
  const index = (ds: string) => daysBetween(snap.cycleStart!, ds);
  const ov = index(snap.ovulation);
  const fertileFrom = index(snap.fertileStart);
  const earlyFrom = index(snap.periodEnd) + 1;
  // Last lower-chance index before the window: day (shortest − 19) → index shortest − 20.
  const earlyTo = Math.min(fertileFrom - margin, shortest - 19, ov - 1);
  const lowFrom = Math.max(ov + 3 + margin, longest - 11);
  return {
    early: earlyTo > earlyFrom ? { from: earlyFrom, to: earlyTo } : null,
    low: lowFrom < length - 1 ? { from: lowFrom, to: length } : null,
  };
}

/** Measured cycles needed before the dial shows lower-chance days at all. */
export const LOW_CHANCE_MIN_CYCLES = 6;

/**
 * Whether lower-chance days may be shown. Calendar bounds are only as good as the measured spread, so
 * they stay hidden while the rhythm is still learning: fewer than LOW_CHANCE_MIN_CYCLES measured cycles.
 * `missing` is how many more measured cycles are needed (0 when ready).
 */
export function lowChanceReady(cycle: CycleSettings): { ready: boolean; measured: number; missing: number } {
  const measured = cycleStats(cycle).gaps.length;
  const missing = Math.max(0, LOW_CHANCE_MIN_CYCLES - measured);
  return { ready: cycle.enabled && missing === 0, measured, missing };
}

/** The logged period (start and end, logged or estimated) that contains this date, if any. */
export function periodContaining(cycle: CycleSettings, ds: string) {
  const starts = sortedStarts(cycle.starts);
  const stats = cycleStats(cycle);
  for (let index = starts.length - 1; index >= 0; index -= 1) {
    const start = starts[index];
    if (start > ds) continue;
    const limit = addDays(start, MAX_PERIOD - 1);
    const next = starts[index + 1];
    if (ds > limit || (next && ds >= next)) return null;
    const end = cycle.ends[start] ?? null;
    return { start, end, estimatedEnd: end ?? addDays(start, stats.period - 1) };
  }
  return null;
}

/* ── Sessions and symptoms by phase ─────────────────────────────────────── */

export function sessionsByPhase(cycle: CycleSettings, dates: string[], today: string) {
  const counts: Record<CyclePhase, number> = { period: 0, fertile: 0, ovulation: 0, quiet: 0 };
  const starts = sortedStarts(cycle.starts);
  if (!cycle.enabled || starts.length === 0) return counts;
  const last = dates.reduce((max, date) => (date > max ? date : max), today);
  const map = cycleMarks(cycle, starts[0], last < today ? today : last, today);
  for (const date of dates) {
    if (date < starts[0] || date > today) continue;
    counts[actualPhase(map[date], date, today)] += 1;
  }
  return counts;
}

/** How often high / low libido was logged in each phase (only days up to today, after the first start). */
export function libidoByPhase(cycle: CycleSettings, today: string) {
  const out = {
    high: { period: 0, fertile: 0, ovulation: 0, quiet: 0 } as Record<CyclePhase, number>,
    low: { period: 0, fertile: 0, ovulation: 0, quiet: 0 } as Record<CyclePhase, number>,
    total: 0,
  };
  const starts = sortedStarts(cycle.starts);
  // Partner mode never reads the day log (it stays stored, just hidden).
  if (!cycle.enabled || cycle.perspective === "partner" || !starts.length) return out;
  const dates = Object.keys(cycle.days).filter((ds) => ds >= starts[0] && ds <= today);
  if (!dates.length) return out;
  const map = cycleMarks(cycle, starts[0], today, today);
  for (const ds of dates) {
    const symptoms = cycle.days[ds].symptoms ?? [];
    const phase = actualPhase(map[ds], ds, today);
    if (symptoms.includes("libidoHigh")) {
      out.high[phase] += 1;
      out.total += 1;
    }
    if (symptoms.includes("libidoLow")) {
      out.low[phase] += 1;
      out.total += 1;
    }
  }
  return out;
}

/**
 * Presumed arousal by cycle stage, on a 1–4 scale (2.2.296): a tendency of
 * the phase, read from the cycle's dates alone — never a reading of the
 * person. The period and the late days sit low, the follicular days rise,
 * the fertile window runs high, ovulation peaks, the luteal days settle.
 */
export const AROUSAL_BY_STAGE: Record<CycleStage, 1 | 2 | 3 | 4> = {
  period: 1,
  follicular: 2,
  fertile: 3,
  ovulation: 4,
  luteal: 2,
  late: 1,
};

/* ── Mutations (pure; the store wraps them) ─────────────────────────────── */

/**
 * Two starts closer than this are usually one period logged twice, so a new start this close MOVES the old one
 * (Nov 1 2026: a wrong start re-logged 3 days later should move it). It is also the shortest gap counted as a
 * cycle in stats and past cycles, so a start kept exactly 14 days later always counts.
 */
export const START_MERGE_DAYS = 14;

/**
 * The existing start (at most one) that a new start on `date` would replace. Lets the UI warn first.
 * - Only a start within 14 days, the nearest one (a tie goes to the earlier start: the re-logged-later case).
 * - Never one whose period already has a logged end before `date`: that is a separate period, so the new
 *   start begins a new (short) cycle instead.
 * - Never a newer start that has its own logged end (backfilling history must not erase a real period).
 */
export function startsReplacedBy(cycle: Pick<CycleSettings, "starts" | "ends">, date: string): string[] {
  if (cycle.starts.includes(date)) return [];
  const ends = cycle.ends ?? {};
  const candidates = cycle.starts.filter((item) => {
    if (Math.abs(daysBetween(item, date)) >= START_MERGE_DAYS) return false;
    const end = ends[item];
    if (item < date) return !end || end >= date;
    return !end;
  });
  candidates.sort((a, b) => Math.abs(daysBetween(a, date)) - Math.abs(daysBetween(b, date)) || a.localeCompare(b));
  return candidates.slice(0, 1);
}

export function withStart(cycle: CycleSettings, date: string): CycleSettings {
  const ends = { ...cycle.ends };
  const reasons = { ...(cycle.reasons ?? {}) };
  const near = startsReplacedBy(cycle, date);
  let carried: string | undefined;
  let carriedReason: CycleReason | undefined;
  for (const old of near) {
    if (ends[old] && ends[old] >= date) carried = ends[old];
    delete ends[old];
    // Her testimony travels with its period, like the end already did: the
    // reason (or dismissal) saved for the replaced start belongs to the
    // period, not to the mistyped date (prejudice hunt V3-02/03).
    if (reasons[old] && !carriedReason) carriedReason = reasons[old];
    delete reasons[old];
  }
  if (carried && !ends[date]) ends[date] = carried;
  if (carriedReason && !reasons[date]) reasons[date] = carriedReason;
  const starts = cycle.starts.filter((item) => !near.includes(item));
  return cleanCycle({ ...cycle, enabled: true, starts: sortedStarts([...starts, date]), ends, reasons });
}

export function withoutStart(cycle: CycleSettings, date: string): CycleSettings {
  const ends = { ...cycle.ends };
  delete ends[date];
  return cleanCycle({ ...cycle, starts: cycle.starts.filter((item) => item !== date), ends });
}

/** Sets (or clears, with end = null) the last day of the period that started on `start`. */
export function withEnd(cycle: CycleSettings, start: string, end: string | null): CycleSettings {
  const ends = { ...cycle.ends };
  if (end) ends[start] = end;
  else delete ends[start];
  return cleanCycle({ ...cycle, ends });
}

export function withDayLog(cycle: CycleSettings, date: string, log: Partial<DayLog> | null): CycleSettings {
  const days = { ...cycle.days };
  const clean = cleanLog(log);
  if (clean) days[date] = clean;
  else delete days[date];
  return cleanCycle({ ...cycle, days });
}

/* ── Any single day ─────────────────────────────────────────────────────── */

export type DayInfo = {
  phase: CyclePhase;
  stage: CycleStage;
  predicted: boolean;
  /** Day of the cycle (1 = first day of the period that day belongs to), or null before the first start. */
  cycleDay: number | null;
};

/** Phase, stage and cycle day for any date (past or future), judged against the real today. */
export function dayInfo(cycle: CycleSettings, ds: string, today: string): DayInfo | null {
  const { days, starts } = memoryOn(cycle, today);
  let info = days.get(ds);
  if (info === undefined) {
    info = readDay(cycle, ds, today, starts);
    days.set(ds, info);
  }
  return info && { ...info };
}

function readDay(cycle: CycleSettings, ds: string, today: string, starts: readonly string[]): DayInfo | null {
  if (!cycle.enabled || !starts.length || ds < starts[0]) return null;
  if (ds === today) {
    const snap = cycleSnapshot(cycle, today);
    return { phase: snap.phase, stage: snap.stage, predicted: false, cycleDay: snap.day };
  }
  // The scan must reach back to the start of this day's cycle and ahead to the next period, even when a
  // cycle ran long (a very late period, or months with no start logged).
  let before = starts[0];
  for (const start of starts) if (start <= ds) before = start;
  const after = starts.find((start) => start > ds) ?? (ds < today ? today : ds);
  const span = Math.max(60, cycleStats(cycle).cycle + 20, daysBetween(before, ds) + 2, daysBetween(ds, after) + 2);
  const marks = cycleMarks(cycle, addDays(ds, -span), addDays(ds, span), today);
  const mark = marks[ds];
  let cycleDay: number | null = null;
  for (let back = 0; back <= span; back += 1) {
    const day = addDays(ds, -back);
    const here = marks[day];
    const before = marks[addDays(day, -1)];
    if (here?.phase === "period" && (here.start || before?.phase !== "period")) {
      cycleDay = back + 1;
      break;
    }
  }
  let stage: CycleStage = "follicular";
  if (mark && mark.phase !== "quiet") stage = mark.phase === "period" ? "period" : mark.phase;
  else {
    for (let ahead = 1; ahead <= span; ahead += 1) {
      const next = marks[addDays(ds, ahead)];
      if (!next) continue;
      stage = next.phase === "period" ? "luteal" : "follicular";
      break;
    }
  }
  return { phase: mark?.phase ?? "quiet", stage, predicted: Boolean(mark?.predicted) || ds > today, cycleDay };
}
