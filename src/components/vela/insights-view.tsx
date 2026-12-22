import { useMemo, type ReactNode } from "react";
import { knownMethod, knownProblem, placeLabel, positionLabel } from "@/lib/vela/catalog";
import type { CopyKey } from "@/lib/vela/copy";
import { fill } from "@/lib/vela/cycle-words";
import { fmtDate, fmtDuration, localeOf, addDays, startOfWeek, todayStr } from "@/lib/vela/dates";
import { useLang, useT } from "@/lib/vela/i18n";
import {
  comparisonBars,
  firstOccurrences,
  longestStreak,
  monthCount,
  sessionsSorted,
  spansIn,
  timeBuckets,
  topCounts,
  weekCount,
  weekdayCounts,
  yearCount,
} from "@/lib/vela/stats";
import { selectActiveCycle, useJournal } from "@/lib/vela/store";
import { countedTrackers, visibleEncounters, visibleSessions } from "@/lib/vela/anniversaries";
import { ownerPerson, partnerPerson } from "@/lib/vela/people";
import type { Session } from "@/lib/vela/types";
import { voiceReading } from "@/lib/vela/voices";
import { episodes, unnamedLongGaps, type QuietEpisode } from "@/lib/vela/quiet";
import { quietWord } from "./quiet-sheet";
import { cycleOutlier, pastCycles, CYCLE_REASON_IDS, type CycleReasonId } from "@/lib/vela/cycle";
import { cleanPregnancyTests } from "@/lib/vela/pregnancy";
import { trackerName, type CycleTracker } from "@/lib/vela/cycle-trackers";
import { REASON_KEY } from "./cycle-reason";
import { Sparkle } from "./mark";
import { CycleStats, EachCycleCard } from "./cycle-card";
import { AdvisorCard } from "./advisor-card";
import { Button, Card, RatingIcon } from "./ui";
import { Hint } from "./hint";
import { cn } from "@/lib/cn";

/** Both voices (2.2.2, couple mode): per dial, the two averages stand side by
 *  side — his bar, her bar, and how often the two readings were the same
 *  number. A distribution, never a compatibility grade. */
function TwoVoicesCard({ sessions }: { sessions: Session[] }) {
  const t = useT();
  const coupleMode = useJournal((s) => s.journal.settings.coupleMode);
  const people = useJournal((s) => s.journal.people);
  const profileName = useJournal((s) => s.journal.profile?.displayName ?? "");
  const partner = partnerPerson(people);
  /* The card speaks for the CURRENT partner (Round 6, H4-B1): the
   * reading is scoped to her voice, so a previous partner's
   * moments never wear her name here either. */
  const reading = useMemo(
    () => voiceReading(sessions, partner ? { id: partner.id, name: partner.name } : undefined),
    [sessions, partner],
  );
  if (!coupleMode || !reading) return null;
  const hisName = ownerPerson(people)?.name ?? profileName;
  const herName = partner?.name ?? "";
  const rows = reading.rows.filter((row) => row.both > 0);
  if (!rows.length) return null;
  /* The agreement sentence reports OVERALL agreements, so its
   * denominator is the overall row's own both (Round 6, H4-B2) —
   * never the filtered list's first row, which is another dial's
   * count whenever the overall row was filtered out. */
  const overallRow = reading.rows.find((row) => row.dial === "overall");
  return (
    <Card className="ag-glass min-w-0 overflow-hidden" data-testid="two-voices-card" data-spot="two-voices">
      <h2 className="font-display text-2xl">{t("tvTitle")} <Hint topic="las-dos-voces" compact /></h2>
      <p className="mt-1 text-sm leading-relaxed text-dim">
        {fill(t("tvLead"), { n: reading.paired })} {fill(t("tvSame"), { k: reading.sameOverall, n: overallRow?.both ?? 0 })}
      </p>
      <div className="mt-3 space-y-3.5">
        {rows.map((row) => (
          <div key={row.dial}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span>{t(row.dial)}</span>
              <span className="text-xs text-dim">{fill(t("tvRowSame"), { k: row.same, n: row.both })}</span>
            </div>
            {[
              { name: hisName, value: row.his, cls: "bg-[var(--ag-accent)]" },
              { name: herName, value: row.hers, cls: "bg-dim/50" },
            ].map((bar, i) => (
              <div key={i} className="mt-1 flex items-center gap-2">
                <span className="w-16 shrink-0 truncate text-xs text-dim">{bar.name}</span>
                <div className="h-1.5 min-w-0 flex-1 rounded-full bg-surface-2">
                  <div className={cn("h-full rounded-full", bar.cls)} style={{ width: `${(bar.value / 5) * 100}%` }} />
                </div>
                <span className="w-7 shrink-0 text-right text-xs font-semibold">{bar.value.toFixed(1)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Around the relationship (2.2.4): the quiet stretches, each with its name.
 *  Meters count episodes and days per cause — "we argued" is categorically
 *  absent here (it explains a current rhythm once, in the user's own words,
 *  and is never counted anywhere). The only invitation this card may make is
 *  the unnamed remainder, said once, never as a deficit. */
function QuietCard({ sessions }: { sessions: Session[] }) {
  const t = useT();
  const marks = useJournal((s) => s.journal.quietDays);
  const setTab = useJournal((s) => s.setTab);
  const pickDay = useJournal((s) => s.pickDay);
  const eps = useMemo(() => episodes(marks ?? [], sessions), [marks, sessions]);
  const unnamed = useMemo(() => unnamedLongGaps(sessions, marks ?? []), [marks, sessions]);
  if (!eps.length) return null;
  const totalDays = eps.reduce((n, e) => n + e.days, 0);
  const groups = new Map<string, { label: string; eps: QuietEpisode[]; days: number }>();
  for (const ep of eps) {
    if (ep.mark.reason === "argued") continue;
    const key = ep.mark.reason === "custom" ? `custom:${(ep.mark.custom ?? "").trim().toLowerCase()}` : ep.mark.reason;
    const g = groups.get(key) ?? { label: quietWord(ep.mark, t), eps: [], days: 0 };
    g.eps.push(ep);
    g.days += ep.days;
    groups.set(key, g);
  }
  const rows = [...groups.values()].sort((a, b) => b.days - a.days);
  return (
    <Card className="ag-glass min-w-0 overflow-hidden" data-testid="quiet-card">
      <h2 className="font-display text-2xl">{t("qdCardTitle")}</h2>
      <p className="mt-2 text-sm text-dim">
        {eps.length === 1 ? fill(t("qdLeadOne"), { d: totalDays }) : fill(t("qdLead"), { n: eps.length, d: totalDays })}
      </p>
      {rows.length ? (
        <div className="mt-3">
          {rows.map((g) => (
            <Meter
              key={g.label}
              label={g.label}
              value={g.days}
              max={Math.max(1, ...rows.map((r) => r.days))}
              aside={<span>{g.eps.length} · {g.days} {t("cycleDaysWord")}</span>}
              onTap={() => {
                setTab("calendar");
                pickDay(g.eps[0].firstDay);
              }}
            />
          ))}
        </div>
      ) : null}
      {unnamed ? (
        <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
          <p className="min-w-0 flex-1 text-sm text-dim">{fill(t("qdUnnamed"), { n: unnamed })}</p>
          <Button variant="ghost" className="min-h-10 shrink-0 px-3 text-sm" onClick={() => setTab("calendar")}>
            {t("qdNameThem")}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

/** Outside the pattern (2.2.6): the cycles that escaped her own pattern and
 *  carry a note, counted per note — one card per person, never pooled. The
 *  app counts her words; it does not learn causes. A pregnancy and the end
 *  of a pregnancy are never meter rows or rankings: each is at most one
 *  unadorned sentence. "I don't know" and dismissals are the absence of a
 *  note and appear nowhere. */
function CycleReasonsCards() {
  const journal = useJournal((s) => s.journal);
  // The counted trackers resolve in the shared selector (Wave 4,
  // Decision 2): an archived person's cycle counts only where her
  // Statistics switch lets it.
  const trackers = countedTrackers(journal);
  return (
    <>
      {trackers.map((tr) => (
        <CycleReasonsCard key={tr.id} tracker={tr} />
      ))}
    </>
  );
}

function CycleReasonsCard({ tracker }: { tracker: CycleTracker }) {
  const t = useT();
  const data = useMemo(() => {
    const noted: { id: CycleReasonId; note?: string }[] = [];
    for (const row of pastCycles(tracker, 12)) {
      const reason = tracker.reasons?.[row.start];
      if (!reason || reason.id === "dismissed" || reason.id === "unknown") continue;
      if (!cycleOutlier(tracker, row.start)) continue;
      noted.push({ id: reason.id as CycleReasonId, ...(reason.note ? { note: reason.note } : {}) });
    }
    const meters = new Map<string, { label: string; count: number; order: number }>();
    let preg = 0;
    let pregEnd = 0;
    for (const n of noted) {
      if (n.id === "pregnant") {
        preg += 1;
        continue;
      }
      if (n.id === "pregnancyEnd") {
        pregEnd += 1;
        continue;
      }
      const key = n.id === "other" ? `other:${(n.note ?? "").trim().toLowerCase()}` : n.id;
      const cell = meters.get(key) ?? {
        label: n.id === "other" ? (n.note ?? "") : t(REASON_KEY[n.id]),
        count: 0,
        order: CYCLE_REASON_IDS.indexOf(n.id),
      };
      cell.count += 1;
      meters.set(key, cell);
    }
    const rows = [...meters.values()].sort((a, b) => b.count - a.count || a.order - b.order);
    return { total: noted.length, rows, preg, pregEnd };
  }, [tracker, t]);
  if (!data.total) return null;
  const self = tracker.perspective !== "partner";
  const name = trackerName(tracker);
  return (
    <Card className="ag-glass min-w-0 overflow-hidden" data-testid="cycle-reasons-card" data-spot="cycle-reasons-card">
      <h2 className="font-display text-2xl">{t("cyPatTitle")} <Hint topic="fuera-del-patron" compact /></h2>
      {!self && name ? <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-dim">{name}</p> : null}
      <p className="mt-2 text-sm text-dim">
        {self
          ? data.total === 1
            ? t("cyPatLeadOne")
            : fill(t("cyPatLead"), { n: data.total })
          : data.total === 1
            ? fill(t("cyPatLeadOneP"), { name })
            : fill(t("cyPatLeadP"), { name, n: data.total })}
      </p>
      {data.rows.length ? (
        <div className="mt-3">
          {data.rows.map((row) => (
            <Meter key={row.label} label={row.label} value={row.count} max={Math.max(1, ...data.rows.map((r) => r.count))} />
          ))}
        </div>
      ) : null}
      {data.pregEnd ? (
        <p className="mt-3 text-sm text-dim">{data.pregEnd === 1 ? t("cySaidPregEndOne") : fill(t("cySaidPregEndMany"), { n: data.pregEnd })}</p>
      ) : null}
      {data.preg ? (
        <p className="mt-3 text-sm text-dim">{data.preg === 1 ? t("cySaidPregOne") : fill(t("cySaidPregMany"), { n: data.preg })}</p>
      ) : null}
    </Card>
  );
}

/** Pregnancy tests (2.2.7): the tests her own words stated, counted as she
 *  stated them. Events, not verdicts — the card says how many, with what
 *  results, and when the last one was. Nothing more is claimed. */
function CycleTestsCard() {
  const t = useT();
  const lang = useLang();
  const raw = useJournal((s) => s.journal.pregnancyTests);
  const tests = useMemo(() => cleanPregnancyTests(raw), [raw]);
  if (!tests.length) return null;
  const total = tests.reduce((n, x) => n + x.count, 0);
  const pos = tests.filter((x) => x.result === "positive").reduce((n, x) => n + x.count, 0);
  const last = tests[tests.length - 1];
  const resultWord = (r: "positive" | "negative") => t(r === "positive" ? "pgResultPositive" : "pgResultNegative");
  return (
    <Card className="ag-glass min-w-0 overflow-hidden" data-testid="cycle-tests-card" data-spot="cycle-tests-card">
      <h2 className="font-display text-2xl">{t("pgTestsTitle")} <Hint topic="pruebas" compact /></h2>
      <p className="mt-2 text-sm text-dim">
        {total === 1 ? fill(t("pgTestsLeadOne"), { r: resultWord(last.result) }) : fill(t("pgTestsLead"), { n: total, p: pos, q: total - pos })}
      </p>
      {total > 1 ? (
        <p className="mt-1 text-sm text-dim">{fill(t("pgTestsLast"), { r: resultWord(last.result), d: fmtDate(last.date, lang) })}</p>
      ) : null}
    </Card>
  );
}

export function InsightsView() {
  const t = useT();
  const lang = useLang();
  const journal = useJournal((s) => s.journal);
  // The Archive law: a resting person counts in the statistics only where the
  // user decided so. The record itself is never touched.
  const sessions = useMemo(() => visibleSessions(journal, "stats"), [journal]);
  // Encounters obey the same Archive law as sessions: this view used
  // to read the raw list, so a resting person's spans still counted
  // in the bars, the years and the now-cards (RT2-H4 B1).
  const encounters = useMemo(() => visibleEncounters(journal, "stats"), [journal]);
  const weekStart = useJournal((s) => s.journal.settings.weekStart);
  const ratingStyle = useJournal((s) => s.journal.settings.ratingStyle);
  const compare = useJournal((s) => s.compare);
  const setCompare = useJournal((s) => s.setCompare);
  const openRange = useJournal((s) => s.openHistRange);
  const list = useMemo(() => sessionsSorted(sessions), [sessions]);

  // Every hook in this component runs on every render, above every
  // return: the empty state is a branch of the final return, never an
  // early exit. An early return above the useMemos below crashed the
  // whole app when a sync landed while Insights sat mounted on an
  // empty journal (RT-V5 B1 — React error #310/#300, blank screen).
  const total = list.length;
  const streak = longestStreak(list);
  const avgGlow = list.reduce((sum, session) => sum + (session.overall || 0), 0) / total;
  const avgDur = Math.round(list.reduce((sum, session) => sum + (session.durationMins || 0), 0) / total);
  const activeDays = new Set(list.map((session) => session.date)).size;
  const bars = comparisonBars(list, compare, weekStart, lang, encounters);
  const totalYears = new Set([...list.map((session) => session.date.slice(0, 4)), ...encounters.map((encounter) => encounter.startDate.slice(0, 4))]).size;
  const weekStartDay = startOfWeek(todayStr(), weekStart);
  const monthStart = `${todayStr().slice(0, 7)}-01`;
  const yearStart = `${todayStr().slice(0, 4)}-01-01`;
  const encountersNow = {
    week: spansIn(encounters, weekStartDay, addDays(weekStartDay, 6)),
    month: spansIn(encounters, monthStart, addDays(addDays(monthStart, 32).slice(0, 7) + "-01", -1)),
    year: spansIn(encounters, yearStart, `${todayStr().slice(0, 4)}-12-31`),
  };
  const weekdays = weekdayCounts(list);
  const bestWd = weekdays.indexOf(Math.max(...weekdays));
  const wdNameRaw = new Date(2024, 0, 7 + bestWd).toLocaleDateString(localeOf(lang), { weekday: "long" });
  const wdName = wdNameRaw.charAt(0).toUpperCase() + wdNameRaw.slice(1);
  const buckets = timeBuckets(list);
  const bucketNames = [t("bucketLateNight"), t("bucketMorning"), t("bucketAfternoon"), t("bucketEvening")];
  const bestBucket = buckets.indexOf(Math.max(...buckets));
  // The heading names the slot in a word so it fits one line; the meters below keep the hours.
  const bucketShort = [t("bucketShortLateNight"), t("bucketShortMorning"), t("bucketShortAfternoon"), t("bucketShortEvening")];
  const monthMap = new Map<string, number>();
  for (const session of list) {
    const key = session.date.slice(0, 7);
    monthMap.set(key, (monthMap.get(key) ?? 0) + 1);
  }
  const bestMonth = Array.from(monthMap.entries()).sort((a, b) => b[1] - a[1])[0];
  const bestMonthName = bestMonth
    ? new Date(Number(bestMonth[0].slice(0, 4)), Number(bestMonth[0].slice(5, 7)) - 1, 1).toLocaleDateString(
        localeOf(lang),
        { month: "long", year: "numeric" },
      )
    : "";
  const partners = topCounts(list.map((session) => session.partnerName || "—solo—"));
  const places = topCounts(list.map((session) => session.place));
  const positions = topCounts(list.flatMap((session) => session.positions));
  // Problems and contraception are recorded on every session; the statistics now read them too (Oscar, Nov 14 2026).
  const problemRows = topCounts(list.flatMap((session) => session.problems));
  const problemSessions = list.filter((session) => session.problems.length).length;
  const methodRows = topCounts(list.flatMap((session) => session.contraception));
  const problemLabel = (id: string) => {
    const key = knownProblem(id);
    return key ? t(key as CopyKey) : id;
  };
  const methodLabel = (id: string) => {
    const key = knownMethod(id);
    return key ? t(key as CopyKey) : id;
  };
  // One pass over the sessions builds every row's carrier set; the meters below read from these
  // maps instead of re-filtering the whole journal inside each row (the audit, Nov 14 2026).
  const groups = useMemo(() => {
    const byPartner = new Map<string, typeof list>();
    const byPosition = new Map<string, typeof list>();
    const byProblem = new Map<string, typeof list>();
    const byMethod = new Map<string, typeof list>();
    const push = (map: Map<string, typeof list>, key: string, session: (typeof list)[number]) => {
      const rows = map.get(key);
      if (rows) rows.push(session);
      else map.set(key, [session]);
    };
    for (const session of list) {
      push(byPartner, session.partnerName || "—solo—", session);
      for (const id of session.positions) push(byPosition, id, session);
      for (const id of session.problems) push(byProblem, id, session);
      for (const id of session.contraception) push(byMethod, id, session);
    }
    return { byPartner, byPosition, byProblem, byMethod };
  }, [list]);
  // A row is a window onto the history: tapping it opens History across the dates that carry it.
  const spanOf = (rows: typeof list) => {
    const dates = rows.map((row) => row.date).sort();
    return dates.length ? ([dates[0], dates[dates.length - 1]] as const) : null;
  };
  // Positions whose first appearance in the whole history is recent — the journal's new territory.
  const newPositions = Array.from(firstOccurrences(list).entries())
    .filter(([, session]) => session.date >= addDays(todayStr(), -30))
    .sort((a, b) => b[1].date.localeCompare(a[1].date));
  // The four dials every session carries (2.1.20): satisfaction, intensity, connection, energy —
  // recorded from the beginning, presented only now. Averaged over the sessions that rated them.
  const dials = useMemo(
    () =>
      (["satisfaction", "intensity", "connection", "energy"] as const)
        .map((field) => {
          const rated = list.filter((session) => session[field] > 0);
          return {
            field,
            rated: rated.length,
            mean: rated.length ? rated.reduce((sum, session) => sum + session[field], 0) / rated.length : 0,
            high: rated.filter((session) => session[field] >= 4).length,
            low: rated.filter((session) => session[field] <= 2).length,
          };
        })
        .filter((dial) => dial.rated > 0),
    [list],
  );
  // When it fell short (2.1.20): the low end of the same record — a session whose glow or whose
  // satisfaction landed at 2 or less, and what those sessions most often carried.
  const fellShort = useMemo(
    () => list.filter((session) => (session.overall > 0 && session.overall <= 2) || (session.satisfaction > 0 && session.satisfaction <= 2)),
    [list],
  );
  const fellProblems = useMemo(() => topCounts(fellShort.flatMap((session) => session.problems)), [fellShort]);

  if (list.length === 0) {
    return (
      <Card className="ag-glass px-6 py-12 text-center" data-spot="insights-top">
        <Sparkle className="mx-auto size-8 text-fg" />
        <h2 className="mt-5 font-display text-4xl leading-tight">{t("insightsEmptyTitle")}</h2>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-dim">{t("insightsEmptyBody")}</p>
      </Card>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-4 overflow-x-hidden" data-spot="insights-top">
      <div className="grid grid-cols-3 gap-2">
        <Stat value={String(total)} label={t(total === 1 ? "sessionWord" : "sessionsWord")} />
        <Stat value={String(encounters.length)} label={t(encounters.length === 1 ? "encounterWord" : "encountersWord")} />
        <Stat value={String(streak)} label={t("streakShort")} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Period
          label={t("periodWeek")}
          sessions={weekCount(list, weekStart)}
          encounters={encountersNow.week}
          sessionLabel={t("sessionWord")}
          sessionsLabel={t("sessionsWord")}
          encounterLabel={t("encounterWord")}
          encountersLabel={t("encountersWord")}
        />
        <Period
          label={t("periodMonth")}
          sessions={monthCount(list)}
          encounters={encountersNow.month}
          sessionLabel={t("sessionWord")}
          sessionsLabel={t("sessionsWord")}
          encounterLabel={t("encounterWord")}
          encountersLabel={t("encountersWord")}
        />
        <Period
          label={t("periodYear")}
          sessions={yearCount(list)}
          encounters={encountersNow.year}
          sessionLabel={t("sessionWord")}
          sessionsLabel={t("sessionsWord")}
          encounterLabel={t("encounterWord")}
          encountersLabel={t("encountersWord")}
        />
      </div>
      <CycleStats />
      <EachCycleCard />
      <CycleReasonsCards />
      <CycleTestsCard />
      <LoggedDaysCard />
      <Card className="ag-glass min-w-0 overflow-hidden">
        <h2 className="font-display text-2xl">{t("avgGlowLength")}</h2>
        <p className="mt-2 flex items-center gap-2 text-base">
          <RatingIcon style={ratingStyle} className="size-4" />
          <b className="tabular-nums">{avgGlow.toFixed(1)}</b> {t("avg")} · <b className="tabular-nums">{fmtDuration(avgDur)}</b>{" "}
          {t("avg")}
        </p>
      </Card>
      <Card className="ag-glass ag-aurora min-w-0 overflow-hidden">
        <h2 className="font-display text-2xl">{t("compareOverTime")}</h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group">
          {(["weeks", "months", "years"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCompare(mode)}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-semibold capitalize",
                compare === mode ? "border-accent bg-surface-2 text-fg" : "border-border bg-transparent text-dim",
              )}
            >
              {t(mode)}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-dim">
          <span className="text-fg">{t("sessionsWord")}</span>
          {" · "}
          <span className="text-accent">{t("encountersWord")}</span>
        </p>
        <div className="mt-3 flex h-44 items-end gap-1 overflow-hidden">
          {bars.map((bar, index) => (
            <button
              key={`${bar.label}-${index}`}
              type="button"
              className="flex h-full w-0 min-w-0 flex-1 flex-col items-center justify-end gap-1 overflow-hidden rounded-lg active:opacity-70"
              aria-label={`${bar.label} ${bar.n} ${t("sessionsWord")} ${bar.encounters} ${t("encountersWord")}`}
              onClick={() => openRange(bar.from, bar.to)}
            >
              <span className="text-xs font-semibold tabular-nums leading-none">{bar.n}</span>
              <span className="text-[10px] font-semibold tabular-nums leading-none text-accent">{bar.encounters}</span>
              <div
                className="ag-liquid-col w-full max-w-9 rounded-t-[10px] rounded-b-[4px]"
                style={{ height: `${Math.max(8, Math.round((bar.n / Math.max(1, ...bars.map((item) => item.n))) * 96))}px` }}
              />
              <span className="w-full truncate text-center text-[10px] leading-none text-dim">{bar.label}</span>
            </button>
          ))}
        </div>
        {compare === "years" && bars.length > 0 && totalYears > bars.length ? (
          <p className="mt-2 text-[11px] text-dim">{fill(t("insYearsWindow"), { n: bars.length })}</p>
        ) : null}
        {bars.length > 0 ? (
          <button
            type="button"
            className="mt-4 text-left text-sm leading-relaxed text-dim active:opacity-70"
            onClick={() => {
              const dates = list.map((session) => session.date).sort();
              if (dates.length) openRange(dates[0], dates[dates.length - 1]);
            }}
          >
            {t("howOftenA")} {activeDays} {t("activeDaysW")} ·{" "}
            <b className="text-fg">{activeDays ? (total / activeDays).toFixed(1) : "0"}</b> {t("aboutPerDay")} ·{" "}
            <b className="text-accent">{encounters.length}</b> {t(encounters.length === 1 ? "encounterWord" : "encountersWord")}. {t("averagesLive")}
          </button>
        ) : null}
      </Card>
      <AdvisorCard />
      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        {dials.length ? (
          <Card className="ag-glass min-w-0 overflow-hidden">
            <h2 className="font-display text-2xl">{t("insFelt")}</h2>
            <div className="mt-3">
              {dials.map((dial) => (
                <Meter
                  key={dial.field}
                  label={t(dial.field as CopyKey)}
                  value={dial.mean}
                  max={5}
                  aside={
                    <span>
                      {dial.mean.toFixed(1)} · {fill(t("insSplit"), { h: dial.high, l: dial.low })}
                    </span>
                  }
                />
              ))}
            </div>
          </Card>
        ) : null}
        <TwoVoicesCard sessions={sessions} />
        <Card className="ag-glass min-w-0 overflow-hidden">
          <h2 className="font-display text-2xl leading-tight break-words">
            {t("busiestDay")}: <span className="text-accent">{wdName}</span>
          </h2>
          <div className="mt-3">
            {weekdays.map((count, index) => (
              <Meter
                key={index}
                label={new Date(2024, 0, 7 + index).toLocaleDateString(localeOf(lang), { weekday: "short" })}
                value={count}
                max={Math.max(1, ...weekdays)}
              />
            ))}
          </div>
        </Card>
        <Card className="ag-glass min-w-0 overflow-hidden">
          <h2 className="font-display text-2xl leading-tight break-words">
            {t("timeOfDayShort")}: <span className="text-accent">{bucketShort[bestBucket]}</span>
          </h2>
          <div className="mt-3">
            {bucketNames.map((name, index) => (
              <Meter key={name} label={name} value={buckets[index]} max={Math.max(1, ...buckets)} />
            ))}
          </div>
        </Card>
        <Card className="ag-glass min-w-0 overflow-hidden">
          <h2 className="font-display text-2xl">{t("withWhomPartner")}</h2>
          <div className="mt-3">
            {partners.map(([name, count]) => {
              const solo = name === "—solo—";
              const label = solo ? t("soloMoment") : name;
              const rows = groups.byPartner.get(name) ?? [];
              const avg = rows.reduce((sum, session) => sum + (session.overall || 0), 0) / rows.length;
              return (
                <Meter
                  key={name}
                  label={label}
                  value={count}
                  max={Math.max(1, ...partners.map((row) => row[1]))}
                  sub={`${t("last")}: ${rows[0] ? fmtDate(rows[0].date, lang) : ""} · ${t("avg")} ${avg.toFixed(1)}`}
                />
              );
            })}
          </div>
        </Card>
        <Card className="ag-glass min-w-0 overflow-hidden">
          <h2 className="font-display text-2xl">{t("byPlace")}</h2>
          <div className="mt-3">
            {places.map(([name, count]) => (
              <Meter
                key={name}
                label={placeLabel(lang, name)}
                value={count}
                max={Math.max(1, ...places.map((row) => row[1]))}
              />
            ))}
          </div>
        </Card>
        <Card className="ag-glass min-w-0 overflow-hidden">
          <h2 className="font-display text-2xl">{t("byPosition")}</h2>
          <div className="mt-3">
            {positions.length === 0 ? (
              <p className="text-sm text-dim">{t("noPositionsYet")}</p>
            ) : (
              positions.map(([name, count]) => {
                const rows = groups.byPosition.get(name) ?? [];
                const avg = rows.reduce((sum, session) => sum + (session.overall || 0), 0) / (rows.length || 1);
                return (
                  <Meter
                    key={name}
                    label={positionLabel(lang, name)}
                    value={count}
                    max={Math.max(1, ...positions.map((row) => row[1]))}
                    aside={
                      <span className="inline-flex items-center gap-1">
                        {count} · {t("avg")} {avg.toFixed(1)}
                        <RatingIcon style={ratingStyle} className="size-3.5" />
                      </span>
                    }
                  />
                );
              })
            )}
          </div>
        </Card>
        {problemRows.length ? (
          <Card className="ag-glass min-w-0 overflow-hidden">
            <h2 className="font-display text-2xl">{t("problemsTitle")}</h2>
            <p className="mt-2 text-sm text-dim">{fill(t("probShare"), { n: problemSessions, total })}</p>
            <div className="mt-3">
              {problemRows.map(([id, count]) => {
                const rows = groups.byProblem.get(id) ?? [];
                const span = spanOf(rows);
                return (
                  <Meter
                    key={id}
                    label={problemLabel(id)}
                    value={count}
                    max={Math.max(1, ...problemRows.map((row) => row[1]))}
                    sub={`${t("last")}: ${rows[0] ? fmtDate(rows[0].date, lang) : ""}`}
                    onTap={span ? () => openRange(span[0], span[1]) : undefined}
                  />
                );
              })}
            </div>
          </Card>
        ) : null}
        {fellShort.length ? (
          <Card className="ag-glass min-w-0 overflow-hidden">
            <h2 className="font-display text-2xl">{t("insFellShort")}</h2>
            <p className="mt-2 text-sm text-dim">{fill(t("fellShare"), { n: fellShort.length, total })}</p>
            {fellProblems.length ? (
              <div className="mt-3">
                {fellProblems.map(([id, count]) => {
                  const rows = fellShort.filter((session) => session.problems.includes(id));
                  const span = spanOf(rows);
                  return (
                    <Meter
                      key={id}
                      label={problemLabel(id)}
                      value={count}
                      max={Math.max(1, ...fellProblems.map((row) => row[1]))}
                      sub={`${t("last")}: ${rows[0] ? fmtDate(rows[0].date, lang) : ""}`}
                      onTap={span ? () => openRange(span[0], span[1]) : undefined}
                    />
                  );
                })}
              </div>
            ) : null}
          </Card>
        ) : null}
        <QuietCard sessions={sessions} />
        {methodRows.length ? (
          <Card className="ag-glass min-w-0 overflow-hidden">
            <h2 className="font-display text-2xl">{t("contraception")}</h2>
            <div className="mt-3">
              {methodRows.map(([id, count]) => {
                const rows = groups.byMethod.get(id) ?? [];
                const avg = rows.reduce((sum, session) => sum + (session.overall || 0), 0) / (rows.length || 1);
                const span = spanOf(rows);
                return (
                  <Meter
                    key={id}
                    label={methodLabel(id)}
                    value={count}
                    max={Math.max(1, ...methodRows.map((row) => row[1]))}
                    aside={
                      <span className="inline-flex items-center gap-1">
                        {count} · {t("avg")} {avg.toFixed(1)}
                        <RatingIcon style={ratingStyle} className="size-3.5" />
                      </span>
                    }
                    onTap={span ? () => openRange(span[0], span[1]) : undefined}
                  />
                );
              })}
            </div>
          </Card>
        ) : null}
        {newPositions.length ? (
          <Card className="ag-glass min-w-0 overflow-hidden">
            <h2 className="font-display text-2xl">{t("insNewPositions")}</h2>
            <div className="mt-3 space-y-3">
              {newPositions.map(([name, session]) => (
                <button
                  key={name}
                  type="button"
                  className="block w-full text-left active:opacity-70"
                  onClick={() => openRange(session.date, session.date)}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-base font-semibold">{positionLabel(lang, name)}</span>
                    <span className="shrink-0 text-sm font-medium text-accent">{t("insFirstTime")}</span>
                  </span>
                  <span className="mt-0.5 block text-xs text-dim">
                    {fmtDate(session.date, lang)}
                    {session.partnerName ? ` · ${session.partnerName}` : ""}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        ) : null}
        <Card className="ag-glass ag-aurora min-w-0 overflow-hidden">
          <h2 className="flex items-center gap-2 font-display text-2xl">
            <Sparkle className="size-4 text-accent" />
            {t("yourStory")}
          </h2>
          <div className="mt-4 space-y-3">
            {bestMonth ? (
              <StoryLine>
                {t("funMonthA")} <b>{bestMonthName}</b> — {bestMonth[1]}{" "}
                {bestMonth[1] === 1 ? t("sessionWord") : t("sessionsWord")} {t("funMonthB")}
              </StoryLine>
            ) : null}
            <StoryLine>
              {wdName} {t("funWeekdayA")} — {weekdays[bestWd]} {t("funWeekdayOf")} {wdName}.
            </StoryLine>
            <StoryLine>
              {t("funPrimeA")} <b>{bucketNames[bestBucket]}</b> {t("funPrimeB")}
            </StoryLine>
            {streak > 0 ? (
              <StoryLine>
                {t("funStreakA")} <b>{streak}</b> {t("funStreakB")}
              </StoryLine>
            ) : null}
            <StoryLine>
              {t("funAvgA")} <b>{avgGlow.toFixed(1)}</b> {t("funAvgB")}
            </StoryLine>
            {problemSessions ? (
              <StoryLine>
                {fill(t("storyProblem"), {
                  n: problemSessions,
                  total,
                  top: problemLabel(problemRows[0][0]).replace(/^./, (c) => c.toLowerCase()),
                })}
              </StoryLine>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-border bg-surface-2 px-2 py-3 text-center">
      <b className="block truncate font-display text-3xl tabular-nums leading-none text-accent">{value}</b>
      <span className="mt-1.5 block truncate text-[11px] capitalize text-dim">{label}</span>
    </div>
  );
}

function Period({
  label,
  sessions,
  encounters,
  sessionLabel,
  sessionsLabel,
  encounterLabel,
  encountersLabel,
}: {
  label: string;
  sessions: number;
  encounters: number;
  sessionLabel: string;
  sessionsLabel: string;
  encounterLabel: string;
  encountersLabel: string;
}) {
  return (
    <div className="min-w-0 rounded-[14px] border border-border bg-surface-2 px-2 py-3 text-center">
      <p className="truncate text-[11px] font-semibold text-dim">{label}</p>
      <p className="mt-2 font-display text-2xl tabular-nums leading-none">{sessions}</p>
      <p className="mt-1 truncate text-[10px] text-dim">{sessions === 1 ? sessionLabel : sessionsLabel}</p>
      <p className="mt-2 font-display text-2xl tabular-nums leading-none text-accent">{encounters}</p>
      <p className="mt-1 truncate text-[10px] text-dim">{encounters === 1 ? encounterLabel : encountersLabel}</p>
    </div>
  );
}

function StoryLine({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2.5 text-sm leading-relaxed">
      <Sparkle className="mt-1 size-3 shrink-0 text-accent" />
      <span>{children}</span>
    </p>
  );
}

/* The day log, read back (2.1.20): flow, symptoms and mood are written day by day and, until
   now, only libido was ever read back. Self trackers only — a partner's tracker holds dates by
   design, and her day log is never surfaced. Shown once a week of days is logged. */
function LoggedDaysCard() {
  const t = useT();
  const cycles = useJournal((s) => s.journal.settings.cycles);
  const selected = useJournal(selectActiveCycle);
  const self =
    selected.perspective === "self" && selected.enabled ? selected : cycles.find((cycle) => cycle.perspective === "self" && cycle.enabled);
  const entries = useMemo(
    () => (self ? Object.values(self.days).filter((day) => day && (day.flow || day.mood || (day.symptoms && day.symptoms.length))) : []),
    [self],
  );
  if (!self || entries.length < 7) return null;
  const cap = (id: string) => id.charAt(0).toUpperCase() + id.slice(1);
  const flows = topCounts(entries.map((day) => day.flow ?? ""));
  const symptoms = topCounts(
    entries.flatMap((day) => day.symptoms ?? []).filter((id) => id !== "libidoHigh" && id !== "libidoLow"),
  ).slice(0, 5);
  const moods = topCounts(entries.map((day) => day.mood ?? ""));
  const group = (title: CopyKey, rows: [string, number][], keyOf: (id: string) => CopyKey) =>
    rows.length ? (
      <div className="mt-4">
        <p className="text-sm font-semibold">{t(title)}</p>
        <div className="mt-2">
          {rows.map(([id, count]) => (
            <Meter key={id} label={t(keyOf(id))} value={count} max={Math.max(1, ...rows.map((row) => row[1]))} />
          ))}
        </div>
      </div>
    ) : null;
  return (
    <Card className="ag-glass min-w-0 overflow-hidden">
      <h2 className="font-display text-2xl">{t("insLoggedDays")}</h2>
      {group("cyFlow", flows, (id) => `cyFlow${cap(id)}` as CopyKey)}
      {group("cySymptoms", symptoms, (id) => `cySym${cap(id)}` as CopyKey)}
      {group("cyMood", moods, (id) => `cyMood${cap(id)}` as CopyKey)}
    </Card>
  );
}

function Meter({
  label,
  value,
  max,
  sub,
  aside,
  onTap,
}: {
  label: string;
  value: number;
  max: number;
  sub?: string;
  aside?: ReactNode;
  onTap?: () => void;
}) {
  const width = Math.max(value > 0 ? 8 : 0, Math.round((value / max) * 100));
  const inner = (
    <>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-base font-semibold">{label}</span>
        <span className="shrink-0 text-sm text-dim tabular-nums">{aside ?? value}</span>
      </div>
      <div className="h-2.5 w-full max-w-full overflow-hidden rounded-full bg-surface-2">
        <div className="ag-liquid h-full max-w-full rounded-full" style={{ width: `${width}%` }} />
      </div>
      {sub ? <p className="mt-1 text-xs text-dim">{sub}</p> : null}
    </>
  );
  if (onTap) {
    return (
      <button type="button" onClick={onTap} className="mb-4 block w-full min-w-0 max-w-full text-left active:opacity-70">
        {inner}
      </button>
    );
  }
  return <div className="mb-4 min-w-0 max-w-full">{inner}</div>;
}
