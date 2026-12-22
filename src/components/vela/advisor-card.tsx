/* The Advisor card (2.1.22) — the top of Insights. One aurora card, one voice:
   the days ahead for every person followed, the last time read back whole, the steps
   the journal's own patterns suggest, and one fact worth knowing. Every line carries
   its evidence; a section with nothing true to say does not render. The statistics
   below are its receipts — the reading comes from lib/vela/advisor.ts and nowhere else. */
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { knownMethod, knownProblem, placeLabel, positionLabel } from "@/lib/vela/catalog";
import type { CopyKey } from "@/lib/vela/copy";
import { fill, trackerLabel } from "@/lib/vela/cycle-words";
import { fmtDate, fmtDuration, fmtShort, todayStr } from "@/lib/vela/dates";
import { useLang, useT } from "@/lib/vela/i18n";
import { readAdvisor, type AdvisorLine } from "@/lib/vela/advisor";
import { countedTrackers, upcomingDates, visibleSessions, type UpcomingDate } from "@/lib/vela/anniversaries";
import { partnerPerson } from "@/lib/vela/people";
import { askVelaLogic, type LogicAnswer } from "@/lib/vela/logic-chat";
import { callReply, cleanCandidate, isNameCall, mirrorReply, renameIntent, selfKind, socialKind, socialReply, type SelfKind } from "@/lib/vela/advisor-self";
import { identityIntent, type IdentityIntent } from "@/lib/vela/advisor-identity";
import { dayPartOf, greetKey, greetingLine, markGreeted, shouldGreet } from "@/lib/vela/greeting";
import { QUIET_REASON_KEY } from "./quiet-sheet";
import { REASON_KEY } from "./cycle-reason";
import { useJournal } from "@/lib/vela/store";
import { Sparkle } from "./mark";
import { phaseKey } from "./cycle-card";
import { Card, RatingIcon } from "./ui";
import { Hint } from "./hint";

const BUCKET_KEYS: CopyKey[] = ["bucketShortLateNight", "bucketShortMorning", "bucketShortAfternoon", "bucketShortEvening"];
const CHIP_KEYS: CopyKey[] = ["askChipLast", "askChipRhythm", "askChipMost", "askChipSince"];

/* The engine appends its basis as the text's last sentence; the
   wrap lifts it into its own quiet line under a hairline, so the
   answer never reads as one long note (2.2.64). */
const splitBasis = (text: string): { body: string; basis: string | null } => {
  const at = Math.max(text.lastIndexOf(" Base: "), text.lastIndexOf(" Basis: "));
  if (at < 0) return { body: text, basis: null };
  return { body: text.slice(0, at), basis: text.slice(at + 1) };
};
const lc = (text: string) => (text ? text.charAt(0).toLowerCase() + text.slice(1) : text);

function Subhead({ children }: { children: string }) {
  return <p className="mt-5 text-sm font-semibold first:mt-4">{children}</p>;
}

function DialRow({ label, value, style }: { label: string; value: number; style: "flame" | "star" | "heart" }) {
  if (value <= 0) return null;
  return (
    <span className="flex items-center gap-2">
      <span className="w-16 shrink-0 truncate text-xs text-dim">{label}</span>
      <span className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((level) => (
          <RatingIcon key={level} style={style} className="size-3.5" active={value >= level} />
        ))}
      </span>
    </span>
  );
}

export function AdvisorCard() {
  const t = useT();
  const lang = useLang();
  const archivedPeople = useJournal((s) => s.journal.settings.archivedPeople);
  const ratingStyle = useJournal((s) => s.journal.settings.ratingStyle);
  const openRange = useJournal((s) => s.openHistRange);
  const selectCycle = useJournal((s) => s.selectCycle);
  const setCycleSheet = useJournal((s) => s.setCycleSheet);
  // The Archive law: the Advisor reads only what the user lets it
  // count — resolved in the shared selectors (Wave 4).
  const journal = useJournal((s) => s.journal);
  // Kept while the journal stays the same: a new list on every render made the
  // memo below read the whole diary again on every letter typed to the Advisor.
  const sessions = useMemo(() => visibleSessions(journal, "stats"), [journal]);
  const cycles = useMemo(() => countedTrackers(journal), [journal]);
  const today = todayStr();
  const anniversariesRaw = useJournal((s) => s.journal.settings.anniversaries);
  const childrenRaw = useJournal((s) => s.journal.settings.children);
  const upcoming = useMemo(
    () => upcomingDates({ anniversaries: anniversariesRaw, children: childrenRaw, archivedPeople }, today),
    [anniversariesRaw, childrenRaw, archivedPeople, today],
  );
  const coupleMode = useJournal((s) => s.journal.settings.coupleMode);
  const peopleList = useJournal((s) => s.journal.people);
  const quietMarks = useJournal((s) => s.journal.quietDays);
  const partner = partnerPerson(peopleList);
  const reading = useMemo(
    () => readAdvisor(sessions, cycles, today, upcoming, coupleMode && partner ? { partnerName: partner.name, partnerId: partner.id } : undefined, quietMarks ?? []),
    [sessions, cycles, today, upcoming, coupleMode, partner, quietMarks],
  );

  /* The Advisor's voice for the dates (2.1.25): it congratulates the time,
     never the quality of the years, and it always uses the person's name —
     never a word that presumes the relationship. */
  const dateText = (u: UpcomingDate): string => {
    if (u.source === "birthday") {
      if (u.daysUntil === 0) return fill(t("advBdayToday"), { name: u.label, age: u.turning ?? "" });
      if (u.daysUntil === 1) return fill(t("advBdayTomorrow"), { name: u.label, age: u.turning ?? "" });
      return fill(t("advBdaySoon"), { name: u.label, age: u.turning ?? "", n: u.daysUntil });
    }
    const withName = (base: string) => (u.personName && !u.label.includes(u.personName) ? `${base} · ${u.personName}` : base);
    if (u.daysUntil === 0) {
      let base: string;
      if (u.turning && u.turning >= 1) {
        if (u.kind === "married") base = u.personName ? fill(t("advAnnMarried"), { n: u.turning, name: u.personName }) : fill(t("advAnnMarriedSolo"), { n: u.turning });
        else if (u.kind === "met") base = u.personName ? fill(t("advAnnMet"), { n: u.turning, name: u.personName }) : fill(t("advAnnMetSolo"), { n: u.turning });
        else if (u.kind === "first") base = u.personName ? fill(t("advAnnFirst"), { n: u.turning, name: u.personName }) : fill(t("advAnnFirstSolo"), { n: u.turning });
        else base = fill(t("advAnnCustomYears"), { label: u.label, n: u.turning });
      } else {
        base = withName(fill(t("advDateToday"), { label: u.label }));
      }
      return u.milestone ? `${base} ${t("advCongrats")}` : base;
    }
    if (u.daysUntil === 1) return withName(fill(t("advDateTomorrow"), { label: u.label }));
    return withName(fill(t("advDateSoon"), { label: u.label, n: u.daysUntil }));
  };

  const problemLabel = (id: string) => {
    const known = knownProblem(id);
    return known ? t(known) : id;
  };
  const methodLabel = (id: string) => {
    const known = knownMethod(id);
    return known ? t(known) : id;
  };
  const lineText = (line: AdvisorLine): string => {
    switch (line.kind) {
      case "problemBucket":
        return fill(t("advProblemBucket"), { problem: problemLabel(line.problem), bucket: lc(t(BUCKET_KEYS[line.bucket])), n: line.n, m: line.m });
      case "bestShare": {
        const value =
          line.via === "position" ? positionLabel(lang, line.value) : line.via === "place" ? placeLabel(lang, line.value) : lc(t(BUCKET_KEYS[line.bucket]));
        return fill(t("advBestShare"), { value, n: line.n, m: line.m });
      }
      case "phaseBest":
        return fill(t("advPhaseBest"), { name: line.name, phase: lc(t(phaseKey(line.phase))), avg: line.avg.toFixed(1), n: line.n });
      case "rhythm":
        return fill(t("advRhythm"), { n: line.since, m: line.usual });
      case "explained":
        return fill(t("advExplained"), {
          n: line.days,
          cause: line.reason === "custom" ? (line.custom ?? "") : t(QUIET_REASON_KEY[line.reason]),
        });
      case "cycleNote": {
        const note = line.reasonId === "other" ? (line.noteText ?? "") : t(REASON_KEY[line.reasonId]);
        if (line.self) {
          return line.low < line.high
            ? fill(t("advCyNoteRange"), { n: line.days, a: line.low, b: line.high, note })
            : fill(t("advCyNoteOne"), { n: line.days, u: line.low, note });
        }
        return line.low < line.high
          ? fill(t("advCyNoteRangeP"), { name: line.name, n: line.days, a: line.low, b: line.high, note })
          : fill(t("advCyNoteOneP"), { name: line.name, n: line.days, u: line.low, note });
      }
      case "cycleProjected":
        return t("advCyProjected");
      case "methodNote":
        return fill(t("advMethodNote"), { method: methodLabel(line.method), avg: line.avg.toFixed(1), n: line.n });
    }
  };

  /* The Advisor's door (2.2.64, Oscar's order; the engine is
     logic-chat, the one that faces the user by his ruling). The bar
     grows as the question grows and contracts when it is asked —
     Faro's mechanism; the suggested questions live under the bar and
     only while no answer stands; the greeting is spent on arrival,
     once per stretch of the day, never as a filler. The card itself
     now stands even on a young diary: the Advisor is here from the
     first day, and its door stands with it. */
  /* The name's one home in Vela is the profile's display name —
     «What should Vela call you?» — the same place logic-chat reads
     it from; the greeting receives it already read. */
  const displayName = useJournal((s) => s.journal.profile?.displayName ?? "");
  const ownerName = displayName?.trim() ? displayName.trim() : null;
  /* The Advisor's own name (2.2.67): its home is the profile,
     beside the person's name; absent, it answers to its birth
     name. The card's title is that name, read at speaking time. */
  const advisorName = useJournal((s) => s.journal.profile?.advisorName ?? "");
  const saveAdvisorName = useJournal((s) => s.saveAdvisorName);
  const saveDisplayName = useJournal((s) => s.saveDisplayName);
  const setSpeakAs = useJournal((s) => s.setSpeakAs);
  const myName = advisorName.trim() ? advisorName.trim() : t("advTitle");
  const [askText, setAskText] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState<LogicAnswer | null>(null);
  /* Talk about the Advisor itself stands at the door, not in the
     engine: a rename awaiting its Sí, or a word of its own voice.
     Nothing renames without the confirmation tap. */
  const [door, setDoor] = useState<{ kind: "confirm"; name: string } | { kind: "identity"; intent: IdentityIntent } | { kind: "say"; text: string } | null>(null);
  const [awaitName, setAwaitName] = useState(false);
  const [awaitIdentity, setAwaitIdentity] = useState(false);
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  /* The greeting is derived, not frozen: it shows while this
     arrival's key stands, and a change of language or of the day's
     stretch re-derives it in the new tongue or the new stretch —
     the law's own mark (date + language + stretch) is the key. */
  const [shownGreetKey, setShownGreetKey] = useState<string | null>(null);
  const greetNow = new Date();
  const greetStamp = greetKey(greetNow, lang);
  const greet = shownGreetKey === greetStamp || shouldGreet(greetNow, lang)
    ? greetingLine(lang, ownerName, dayPartOf(greetNow))
    : null;
  useEffect(() => {
    if (greet && shownGreetKey !== greetStamp) {
      markGreeted(new Date(), lang);
      setShownGreetKey(greetStamp);
    }
  }, [greet, greetStamp, shownGreetKey, lang]);
  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [askText]);
  const selfText = (kind: Exclude<SelfKind, null>): string => {
    const mirror = mirrorReply(kind, lang, myName);
    if (mirror) return mirror;
    if (kind === "name") return advisorName.trim() ? fill(t("selfName"), { name: myName }) : t("selfNameDefault");
    if (kind === "model") return t("selfModel");
    if (kind === "privacy") return t("selfPrivacy");
    return t("selfIdentity");
  };
  const runAsk = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setAsked(text);
    setAskText("");
    /* The Advisor was asked for a name and this message is the
       name: it goes to the confirmation, never straight to the
       saving. */
    if (awaitIdentity) {
      setAwaitIdentity(false); setAnswer(null);
      const cand = text.replace(/[.!?]+$/g, "").trim().slice(0, 60);
      setDoor(cand && cand.split(/\s+/).length <= 5 ? { kind: "identity", intent: { kind: "name", name: cand } } : { kind: "say", text: t("renameBad") });
      return;
    }
    if (awaitName) {
      setAwaitName(false);
      setAnswer(null);
      const candidate = cleanCandidate(text);
      setDoor(candidate ? { kind: "confirm", name: candidate } : { kind: "say", text: t("renameBad") });
      return;
    }
    /* The name called alone is never met with silence: the
       Advisor answers, under the greeting law's conditions. A
       full greeting spent here marks the arrival as greeted, so
       the card's own greeting line does not spend it twice. */
    if (isNameCall(text, [myName, t("advTitle"), "Vela"])) {
      setAnswer(null);
      const now = new Date();
      const due = shouldGreet(now, lang);
      setDoor({ kind: "say", text: callReply(lang, dayPartOf(now), due, ownerName, myName, now) });
      if (due) {
        markGreeted(now, lang);
        setShownGreetKey(greetKey(now, lang));
      }
      return;
    }
    const ident = identityIntent(text, [...(journal.people ?? []).filter((x) => x.role !== "owner").map((x) => x.name), ...journal.partners]);
    if (ident?.kind === "askName") {
      setAnswer(null); setAwaitIdentity(true);
      setDoor({ kind: "say", text: lang === "es" ? "Claro. ¿Cómo quieres que te llame?" : "Of course. What should I call you?" });
      return;
    }
    if (ident) {
      setAnswer(null);
      setDoor({ kind: "identity", intent: ident });
      return;
    }
    const intent = renameIntent(text);
    if (intent?.kind === "named") {
      setAnswer(null);
      setDoor({ kind: "confirm", name: intent.name });
      return;
    }
    if (intent?.kind === "open") {
      setAnswer(null);
      setAwaitName(true);
      setDoor({ kind: "say", text: t("renameAskQ") });
      return;
    }
    const self = selfKind(text);
    if (self) {
      setAnswer(null);
      setDoor({ kind: "say", text: selfText(self) });
      return;
    }
    /* El espacio social (cacería 101): el trato se recibe en la
       puerta, nunca con una frontera de inventario. Una fecha
       guardada de hoy puede nombrar la celebración. */
    const social = socialKind(text);
    if (social) {
      setAnswer(null);
      const md = todayStr().slice(5);
      const todayLabel = (journal.settings.anniversaries ?? []).find((a) => a.monthDay === md)?.label
        ?? (journal.settings.children ?? []).find((c) => c.birthdate.slice(5) === md)?.name;
      setDoor({ kind: "say", text: socialReply(social, lang, ownerName, new Date(), todayLabel, text, journal.sessions.length === 0 && (journal.encounters ?? []).length === 0 && (journal.settings.anniversaries ?? []).length === 0) });
      return;
    }
    setDoor(null);
    setAnswer(askVelaLogic(text, journal, lang, todayStr()));
  };
  const confirmRename = () => {
    if (door?.kind !== "confirm") return;
    saveAdvisorName(door.name);
    setDoor({ kind: "say", text: fill(t("renameDone"), { name: door.name }) });
  };
  const declineRename = () => {
    if (door?.kind !== "confirm") return;
    setDoor({ kind: "say", text: fill(t("renameKept"), { name: myName }) });
  };
  const identityText = (i: IdentityIntent): string => {
    const es = lang === "es";
    if (i.kind === "askName") return es ? "¿Cómo quieres que te llame?" : "What should I call you?";
    if (i.kind === "name") return es ? `Tu nombre pasaría de ${ownerName ? `«${ownerName}»` : "sin nombre"} a «${i.name}». Nada se escribe hasta tu sí, y puedes corregirlo cuando quieras aquí o en Ajustes.` : `Your name would go from ${ownerName ? `"${ownerName}"` : "no name"} to "${i.name}". Nothing is written until your yes, and you can correct it any time here or in Settings.`;
    if (i.kind === "removeName") return es ? `Quitaría tu nombre${ownerName ? ` «${ownerName}»` : ""} y te hablaría sin nombre. Es reversible cuando quieras.` : `I would remove your name${ownerName ? ` "${ownerName}"` : ""} and speak without one. It is reversible any time.`;
    const word = i.value === "woman" ? (es ? "en femenino" : "as a woman") : i.value === "man" ? (es ? "en masculino" : "as a man") : (es ? "sin género" : "without gender");
    return es ? `Te hablaría ${word} desde tu sí. Puedes cambiarlo cuando quieras.` : `I would speak to you ${word} from your yes. You can change it any time.`;
  };
  const confirmIdentity = () => {
    if (door?.kind !== "identity") return;
    const i = door.intent; const es = lang === "es";
    if (i.kind === "askName") return es ? "¿Cómo quieres que te llame?" : "What should I call you?";
    if (i.kind === "name") { saveDisplayName(i.name); setDoor({ kind: "say", text: es ? `Hecho, ${i.name}. Así te llamo desde ahora.` : `Done, ${i.name}. That is what I call you from now on.` }); }
    else if (i.kind === "removeName") { saveDisplayName(""); setDoor({ kind: "say", text: es ? "Hecho. Sin nombre, hasta que tú digas otro." : "Done. No name, until you give another." }); }
    else { setSpeakAs(i.value); setDoor({ kind: "say", text: es ? "Hecho. Mi voz ya te trata así." : "Done. My voice already treats you that way." }); }
  };
  const declineIdentity = () => setDoor({ kind: "say", text: lang === "es" ? "Como estaba. No escribí nada." : "As it was. I wrote nothing." });
  const closeAnswer = () => {
    setAnswer(null);
    setDoor(null);
    setAwaitName(false);
    setAsked("");
  };
  const editAsked = () => {
    setAskText(asked);
    setAnswer(null);
    setDoor(null);
    setAwaitName(false);
    setAsked("");
    requestAnimationFrame(() => taRef.current?.focus());
  };
  const answerParts = answer ? splitBasis(answer.text) : null;

  const { people, last, lines, fact, basis, dates, voices } = reading;
  // A date that is today is the day's news: the rotating fact stands down.
  const shownFact = dates.today.length ? null : fact;
  const lastSession = last?.session;

  return (
    <Card className="ag-aurora min-w-0 overflow-hidden" data-testid="advisor-card" data-spot="advisor-card" data-anchor="advisor-ask">
      <div className="flex items-center gap-2">
        <Sparkle className="size-5 shrink-0 text-accent" />
        <h2 className="min-w-0 flex-1 truncate font-display text-2xl">{myName}</h2>
        <Hint topic="el-asesor" compact />
      </div>
      <p className="mt-1 text-xs text-dim">{basis.cycles === 1 ? fill(t("advBasisOne"), { n: basis.sessions }) : fill(t("advBasis"), { n: basis.sessions, m: basis.cycles })}</p>

      {dates.today.length ? (
        <>
          <Subhead>{t("todayBtn")}</Subhead>
          <div className="mt-2 space-y-2" data-testid="advisor-dates-today">
            {dates.today.map((u) => (
              <p key={u.key} className="flex gap-2 text-sm font-medium leading-relaxed">
                <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
                <span className="min-w-0">{dateText(u)}</span>
              </p>
            ))}
          </div>
        </>
      ) : null}

      {people.length ? (
        <>
          <Subhead>{t("advDaysAhead")}</Subhead>
          <div className="mt-2 space-y-3">
            {people.map((person) => (
              <button
                key={person.tracker.id}
                type="button"
                className="block w-full text-left active:opacity-70"
                onClick={() => {
                  selectCycle(person.tracker.id);
                  setCycleSheet(true);
                }}
              >
                <span className="block truncate text-base font-semibold">{trackerLabel(person.tracker, t)}</span>
                {person.fertileStart && person.ovulation ? (
                  <span className="mt-0.5 block text-sm text-dim">
                    {fill(t("advFertile"), { a: fmtShort(person.fertileStart, lang), b: fmtShort(person.ovulation, lang) })}
                  </span>
                ) : null}
                {person.ovulation ? (
                  <span className="block text-sm text-dim">{fill(t("advOvulation"), { d: fmtDate(person.ovulation, lang) })}</span>
                ) : null}
                {person.late > 0 ? (
                  <span className="block text-sm text-dim">{t("advPeriodLate")}</span>
                ) : person.nextPeriod ? (
                  <span className="block text-sm text-dim">{fill(t("advPeriod"), { d: fmtShort(person.nextPeriod, lang) })}</span>
                ) : null}
                {person.regularity === "irregular" ? (
                  <span className="block text-sm text-dim">{fill(t("advMargin"), { n: person.window })}</span>
                ) : null}
                {person.regularity === "learning" && person.lowMissing > 0 ? (
                  <span className="block text-sm text-dim">{fill(t("advLearning"), { n: person.lowMissing })}</span>
                ) : null}
                {person.lowReady && person.low.low ? (
                  <span className="block text-sm text-dim">
                    {fill(t("advLow"), { a: fmtShort(person.low.low.start, lang), b: fmtShort(person.low.low.end, lang) })}
                  </span>
                ) : null}
                {person.lowReady && person.low.early ? (
                  <span className="block text-sm text-dim">
                    {fill(t("advLow"), { a: fmtShort(person.low.early.start, lang), b: fmtShort(person.low.early.end, lang) })}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {lastSession ? (
        <>
          <Subhead>{t("advLastTime")}</Subhead>
          <button type="button" className="mt-2 block w-full text-left active:opacity-70" onClick={() => openRange(lastSession.date, lastSession.date)}>
            <span className="block text-sm leading-relaxed">
              <b>{lastSession.partnerName || t("solo")}</b> · {fmtDate(lastSession.date, lang)}
              {lastSession.durationMins ? <> · {fmtDuration(lastSession.durationMins)}</> : null}
              {lastSession.place ? <> · {placeLabel(lang, lastSession.place)}</> : null}
            </span>
            <span className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
              <DialRow label={t("overall")} value={lastSession.overall} style={ratingStyle} />
              <DialRow label={t("satisfaction")} value={lastSession.satisfaction} style={ratingStyle} />
              <DialRow label={t("intensity")} value={lastSession.intensity} style={ratingStyle} />
              <DialRow label={t("connection")} value={lastSession.connection} style={ratingStyle} />
              <DialRow label={t("energy")} value={lastSession.energy} style={ratingStyle} />
            </span>
            {lastSession.positions.length ? (
              <span className="mt-2 block text-sm text-dim">
                {t("positions")}: {lastSession.positions.map((id) => positionLabel(lang, id)).join(", ")}
              </span>
            ) : null}
            {lastSession.contraception.length ? (
              <span className="block text-sm text-dim">
                {t("contraception")}: {lastSession.contraception.map((id) => methodLabel(id)).join(", ")}
              </span>
            ) : null}
            {lastSession.problems.length ? (
              <span className="block text-sm text-dim">
                {t("advWhatOff")}: {lastSession.problems.map((id) => problemLabel(id)).join(", ")}
              </span>
            ) : null}
            {last && last.phase && last.phase !== "quiet" ? (
              <span className="block text-sm text-dim">{fill(t("advPhase"), { phase: lc(t(phaseKey(last.phase))) })}</span>
            ) : null}
          </button>
        </>
      ) : null}

      {lines.length || dates.soon.length ? (
        <>
          <Subhead>{t("advNext")}</Subhead>
          <div className="mt-2 space-y-2">
            {lines.map((line, index) => (
              <p key={index} className="flex gap-2 text-sm leading-relaxed">
                <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
                <span className="min-w-0">{lineText(line)}</span>
              </p>
            ))}
            {dates.soon.map((u) => (
              <p key={u.key} className="flex gap-2 text-sm leading-relaxed" data-testid="advisor-date-soon">
                <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
                <span className="min-w-0">{dateText(u)}</span>
              </p>
            ))}
          </div>
        </>
      ) : null}

      {voices ? (
        <>
          <Subhead>{t("tvTitle")}</Subhead>
          <p className="mt-2 flex gap-2 text-sm leading-relaxed" data-testid="advisor-voices">
            <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span className="min-w-0">
              {voices.gap
                ? fill(t("advVoicesGap"), {
                    dial: lc(t(voices.gap.dial === "overall" ? "overall" : voices.gap.dial)),
                    a: voices.gap.his.toFixed(1),
                    name: voices.partnerName,
                    b: voices.gap.hers.toFixed(1),
                  })
                : fill(t("advVoicesSame"), { k: voices.sameOverall, n: voices.paired })}
            </span>
          </p>
        </>
      ) : null}

      {shownFact ? (
        <>
          <Subhead>{t("advKnow")}</Subhead>
          <p className="mt-2 flex gap-2 text-sm leading-relaxed">
            <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span className="min-w-0">
              {shownFact.kind === "newPosition"
                ? fill(t("advFactNew"), { position: positionLabel(lang, shownFact.position), d: fmtDate(shownFact.date, lang) })
                : shownFact.kind === "streak"
                  ? `${t("funStreakA")} ${shownFact.days} ${t("funStreakB")}`
                  : shownFact.kind === "pattern"
                    ? fill(t("advPattern"), {
                        n: shownFact.n,
                        cause: shownFact.reason === "custom" ? (shownFact.custom ?? "") : t(QUIET_REASON_KEY[shownFact.reason]),
                      })
                    : shownFact.kind === "cyclePattern"
                      ? fill(t(shownFact.self ? "advCyPattern" : "advCyPatternP"), {
                          n: shownFact.n,
                          name: shownFact.name,
                          note: shownFact.reasonId === "other" ? (shownFact.noteText ?? "") : t(REASON_KEY[shownFact.reasonId]),
                        })
                      : fill(t("advFactFirmer"), { name: trackerLabel(shownFact.tracker, t), n: shownFact.missing })}
            </span>
          </p>
        </>
      ) : null}

      <Subhead>{t("askHead")}</Subhead>
      {greet ? (
        <div className="mt-2" data-testid="advisor-greet">
          <p className="text-[15px] font-medium leading-relaxed">{greet}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-dim">{t("askCanDo")}</p>
        </div>
      ) : null}
      <div className="mt-3 flex items-end gap-2">
        <textarea
          ref={taRef}
          rows={1}
          value={askText}
          onChange={(e) => setAskText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              runAsk(askText);
            }
          }}
          placeholder={t("askPlaceholder")}
          aria-label={t("askHead")}
          data-testid="advisor-ask"
          data-anchor="ask-input"
          className="max-h-[132px] min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl bg-surface-2 px-3.5 py-3 text-[15px] leading-snug text-fg placeholder:text-dim focus:outline-none"
        />
        <button
          type="button"
          aria-label={t("askSend")}
          data-testid="advisor-ask-send"
          disabled={!askText.trim()}
          onClick={() => runAsk(askText)}
          className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-opacity disabled:opacity-40"
        >
          <ArrowUp className="size-5" />
        </button>
      </div>
      {door ? (
        <div className="mt-3" data-testid="advisor-door" role="status" aria-live="polite">
          <div className="flex items-start gap-2">
            <button type="button" className="min-w-0 flex-1 text-left active:opacity-70" aria-label={t("askEditQ")} onClick={editAsked}>
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-dim">{t("askYourQ")}</span>
              <span className="mt-0.5 block text-sm font-medium leading-snug">{asked}</span>
            </button>
            <button
              type="button"
              aria-label={t("askClose")}
              data-testid="advisor-answer-close"
              onClick={closeAnswer}
              className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-dim active:opacity-70"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-2.5 rounded-[20px] bg-surface-2 px-4 py-3.5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]" data-testid="advisor-door-box">
            {door.kind === "identity" ? (
              <>
                <p className="text-[15px] leading-relaxed">{identityText(door.intent)}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" data-testid="advisor-identity-yes" onClick={confirmIdentity} className="flex-1 rounded-full bg-accent px-3 py-2 text-sm font-semibold text-on-accent active:opacity-80">{t("renameYes")}</button>
                  <button type="button" data-testid="advisor-identity-no" onClick={declineIdentity} className="flex-1 rounded-full bg-chip px-3 py-2 text-sm font-medium active:opacity-70">{t("renameNo")}</button>
                </div>
              </>
            ) : door.kind === "confirm" ? (
              <>
                <p className="text-[15px] leading-relaxed">{fill(t("renameConfirmQ"), { name: door.name })}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" data-testid="advisor-rename-yes" onClick={confirmRename} className="flex-1 rounded-full bg-accent px-3 py-2 text-sm font-semibold text-on-accent active:opacity-80">
                    {t("renameYes")}
                  </button>
                  <button type="button" data-testid="advisor-rename-no" onClick={declineRename} className="flex-1 rounded-full bg-chip px-3 py-2 text-sm font-medium active:opacity-70">
                    {t("renameNo")}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-[15px] leading-relaxed">{door.text}</p>
            )}
          </div>
        </div>
      ) : answer && answerParts ? (
        <div className="mt-3" data-testid="advisor-answer" role="status" aria-live="polite">
          <div className="flex items-start gap-2">
            <button type="button" className="min-w-0 flex-1 text-left active:opacity-70" aria-label={t("askEditQ")} onClick={editAsked}>
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-dim">{t("askYourQ")}</span>
              <span className="mt-0.5 block text-sm font-medium leading-snug">{asked}</span>
            </button>
            <button
              type="button"
              aria-label={t("askClose")}
              data-testid="advisor-answer-close"
              onClick={closeAnswer}
              className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-dim active:opacity-70"
            >
              <X className="size-4" />
            </button>
          </div>
          {answer.status === "answer" ? (
            <div className="mt-2.5 rounded-[20px] bg-surface-2 px-4 py-3.5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.06)]" data-testid="advisor-answer-box">
              <p className="text-[15px] leading-relaxed">{answerParts.body}</p>
              {answerParts.basis ? (
                <p className="mt-2.5 border-t border-border pt-2 text-xs leading-relaxed text-dim">{answerParts.basis}</p>
              ) : null}
            </div>
          ) : (
            <div
              className="mt-2.5 rounded-[20px] border border-dashed px-4 py-3.5"
              style={{ borderColor: "color-mix(in srgb, var(--ag-dim) 55%, transparent)" }}
              data-testid="advisor-answer-box"
            >
              <p className="text-sm leading-relaxed text-dim">{answerParts.body}</p>
              {answerParts.basis ? <p className="mt-2 text-xs leading-relaxed text-dim opacity-80">{answerParts.basis}</p> : null}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2" data-testid="advisor-chips">
          {CHIP_KEYS.map((k) => (
            <button key={k} type="button" onClick={() => runAsk(t(k))} className="rounded-full bg-chip px-3 py-2 text-left text-[13px] leading-snug active:opacity-70">
              {t(k)}
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
