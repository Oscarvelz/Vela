import { useCallback } from "react";
import type { CopyKey } from "./copy";
import type { CycleStage } from "./cycle";
import { useT } from "./i18n";
import { selectActiveCycle, useJournal } from "./store";

/** Phrases that change with the tracking perspective ("I track my own" vs "I follow my partner's"). */
export type CycleWordKey = "cyTitle" | "cyPeriodStarted" | "cyPeriodEnded" | "cyFirstTitle" | "cyFirstBody" | "cyMarkStart" | "cyMarkEnd" | "cyConfirmStartQ" | "cyConfirmEndQ";

const SELF: Record<CycleWordKey, CopyKey> = {
  cyTitle: "cycleTitle",
  cyPeriodStarted: "cyPeriodStarted",
  cyPeriodEnded: "cyPeriodEnded",
  cyFirstTitle: "cyFirstTitle",
  cyFirstBody: "cyFirstBody",
  cyMarkStart: "cyMarkStart",
  cyMarkEnd: "cyMarkEnd",
  cyConfirmStartQ: "cyConfirmStartQ",
  cyConfirmEndQ: "cyConfirmEndQ",
};

export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => (key in values ? String(values[key]) : `{${key}}`));
}

export function useCycleWords() {
  const t = useT();
  const perspective = useJournal((s) => selectActiveCycle(s).perspective);
  const name = useJournal((s) => selectActiveCycle(s).partnerName).trim();
  const partner = perspective === "partner";
  const w = useCallback(
    (key: CycleWordKey) => {
      if (!partner) return t(SELF[key]);
      return name ? fill(t(`${key}N` as CopyKey), { name }) : t(`${key}P` as CopyKey);
    },
    [t, partner, name],
  );
  return { partner, w, t };
}

const STAGE_KEY: Record<CycleStage, CopyKey> = {
  period: "cyStagePeriod",
  follicular: "cyStageFollicular",
  fertile: "cyStageFertile",
  ovulation: "cyStageOvulation",
  luteal: "cyStageLuteal",
  late: "cyStageLate",
};

const DISCREET_KEY: Record<CycleStage, CopyKey> = {
  period: "cyDiscPeriod",
  follicular: "cyDiscFollicular",
  fertile: "cyDiscFertile",
  ovulation: "cyDiscOvulation",
  luteal: "cyDiscLuteal",
  late: "cyDiscLate",
};

export function stageKey(stage: CycleStage, discreet = false) {
  return discreet ? DISCREET_KEY[stage] : STAGE_KEY[stage];
}

/** Short name for a tracker in switchers, the header pill and legends: the partner's name, else "Me" / "Partner". */
export function trackerLabel(tracker: { perspective: string; partnerName: string; partnerLink?: string }, t: (key: CopyKey) => string) {
  if (tracker.perspective !== "partner") return t("cyMe");
  return (tracker.partnerLink || tracker.partnerName || "").trim() || t("cyPartnerUnnamed");
}

type LabelTracker = { id: string; perspective: string; partnerName: string; partnerLink?: string };

/**
 * The label where several cycles stand side by side (the switcher, the
 * each-cycle card, the whose-cycle chips). An unnamed partner cycle keeps
 * "Pareja" only when it is the only one followed: beside a named person,
 * "Pareja" reads as a category, not as a cycle, so an unnamed one reads
 * "Otro ciclo" ("Another cycle"), numbered when several are unnamed.
 */
export function trackerSwitchLabel(tracker: LabelTracker, trackers: LabelTracker[], t: (key: CopyKey) => string) {
  if (tracker.perspective !== "partner" || (tracker.partnerLink || tracker.partnerName || "").trim() || trackers.length < 2) {
    return trackerLabel(tracker, t);
  }
  const unnamed = trackers.filter((x) => x.perspective === "partner" && !(x.partnerLink || x.partnerName || "").trim());
  const index = unnamed.findIndex((x) => x.id === tracker.id);
  return index > 0 ? `${t("cyOtherCycle")} ${index + 1}` : t("cyOtherCycle");
}

// A person's name is never cut with dots to make it fit (Oscar's wrap
// law, the cut-with-dots class; the card title has shrunk its tracking
// since 2.2.297). Name slots step their type down as the name grows,
// so the whole name always shows. (2.2.301.)
export function nameFitClass(name: string): string {
  if (name.length > 26) return "text-[10px] tracking-tight";
  if (name.length > 18) return "text-[11px]";
  return "";
}
