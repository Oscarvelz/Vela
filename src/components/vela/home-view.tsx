import { useEffect, useState } from "react";
import { Check, CircleHelp, Layers, PenLine, Plus, Repeat2, X } from "lucide-react";
import { visibleSessions } from "@/lib/vela/anniversaries";
import { useLang, useT } from "@/lib/vela/i18n";
import { sessionsSorted } from "@/lib/vela/stats";
import { blankDraft, sessionToDraft, useJournal } from "@/lib/vela/store";
import { PLACES } from "@/lib/vela/catalog";
import type { Draft } from "@/lib/vela/types";
import { cn } from "@/lib/cn";
import { Constellation, Sparkle } from "./mark";
import { SessionCard } from "./session-card";
import { SessionForm } from "./session-form";
import { BatchLog } from "./batch-log";
import { CycleCard } from "./cycle-card";
import { StoriesRail } from "./stories-rail";
import { Button, Card } from "./ui";
import { useBackLayer } from "@/lib/vela/back-stack";
import { findOnStage } from "@/lib/vela/on-stage";

export function HomeView() {
  const t = useT();
  const lang = useLang();
  const sessions = useJournal((s) => s.journal.sessions);
  const showForm = useJournal((s) => s.showForm);
  const setShowForm = useJournal((s) => s.setShowForm);
  const quickLog = useJournal((s) => s.quickLog);
  const saveNew = useJournal((s) => s.saveNew);
  const saveMany = useJournal((s) => s.saveMany);
  const showToast = useJournal((s) => s.showToast);
  const deleteSession = useJournal((s) => s.deleteSession);
  // "Count one session now" asks once: armed = when the first tap came (0 = resting). Reverts after 5 s.
  const [armed, setArmed] = useState(0);
  useEffect(() => {
    if (!armed) return;
    const id = window.setTimeout(() => setArmed(0), 5000);
    return () => window.clearTimeout(id);
  }, [armed]);
  useBackLayer(armed > 0, () => setArmed(0), { name: "count-confirm" });
  const [formKey, setFormKey] = useState(0);
  // The batch card's raised state lives in the store: the Manual's
  // doors must be able to open the card they ring (RT-V5 B3).
  const showBatch = useJournal((s) => s.showBatch);
  const setShowBatch = useJournal((s) => s.setShowBatch);
  const [help, setHelp] = useState(false);
  const [preset, setPreset] = useState<Draft | undefined>(undefined);
  const customPlaces = useJournal((s) => s.journal.settings.customPlaces);
  const journal = useJournal((s) => s.journal);
  // Recent is a diary surface: it reads History's visible sessions, so
  // a person archived out of History goes quiet here too (RT-V4 B9).
  const list = sessionsSorted(visibleSessions(journal, "history"));
  // Back / gesture: the open tooltip first, then a Repeat form or Batch closes (what was typed stays, just
  // hidden). The plain Details form is Home's resting state (open by default), so it is not a back step.
  useBackLayer(showForm && Boolean(preset), () => {
    setShowForm(false);
    setHelp(false);
    setPreset(undefined);
  }, { tier: 2, name: "form" });
  useBackLayer(showBatch, () => setShowBatch(false), { tier: 2, name: "batch" });
  // Tapping a main tile takes him to what opened (Oscar, 2026-12-23;
  // the same logic as Faro's Central widgets): a tap that opens the
  // form or the batch card — or reopens the form as a repeat — scrolls
  // the view on its own to that card. A tap that closes never scrolls.
  const goToSpot = (spot: "log-form" | "batch-card") => {
    window.setTimeout(() => {
      findOnStage(`[data-spot="${spot}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };
  useBackLayer(help && showForm, () => setHelp(false), { name: "help" });
  const total = list.length;
  const today = new Intl.DateTimeFormat(lang === "es" ? "es" : "en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  return (
    <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-5" data-spot="home-top">
      <div className="space-y-4">
        <Card className={cn("ag-hero ag-glass relative isolate overflow-hidden px-5 pb-5 pt-6", "is-empty")}>
          <div className="ag-hero-sky" aria-hidden>
            <Constellation className="ag-hero-mark" />
          </div>
          <div className="ag-hero-head">
            <p className="ag-hero-eyebrow">{today}</p>
            <h2 className="ag-hero-title font-display">
              {total > 0 ? t("homeWelcome") : t("homeEmptyTitle")}
            </h2>
          </div>
          <p className="ag-hero-body">{t("homeEmptyBody")}</p>
          {/* One tap asks (same spot, same height), the second counts; then Undo in the toast (Nov 6 2026:
              single taps, some at the end of a swipe, had counted sessions by mistake). */}
          <div className="mt-6 flex gap-2">
            <Button
              className={cn("ag-hero-cta min-w-0 flex-1 whitespace-nowrap text-[15px]", armed ? "px-3" : "px-5")}
              data-testid="hero-count"
              data-armed={armed ? "true" : undefined}
              onClick={() => {
                if (!armed) {
                  setArmed(Date.now());
                  return;
                }
                // A double tap is not a confirmation: the second tap must come a moment after the first.
                if (Date.now() - armed < 350) return;
                setArmed(0);
                const id = quickLog();
                showToast(t("quickDoneMsg"), {
                  label: t("cyUndo"),
                  run: () => {
                    if (useJournal.getState().journal.sessions.some((item) => item.id === id)) {
                      deleteSession(id);
                      showToast(t("cyUndone"));
                    }
                  },
                });
              }}
            >
              {armed ? (
                <Check className="size-[18px]" strokeWidth={2.4} aria-hidden />
              ) : (
                <Plus className="size-[18px]" strokeWidth={2.4} aria-hidden />
              )}
              {armed ? t("heroCountConfirm") : t("countOneNowLabel")}
            </Button>
            {armed ? (
              <Button
                variant="ghost"
                className="ag-hero-cta w-[3.35rem] shrink-0 px-0"
                aria-label={t("heroCountCancelAria")}
                data-testid="hero-count-cancel"
                onClick={() => setArmed(0)}
              >
                <X className="size-[18px]" strokeWidth={2.2} aria-hidden />
              </Button>
            ) : null}
          </div>
          <div className="ag-hero-actions mt-3 grid grid-cols-3 gap-2.5" role="group" aria-label={t("logMoment")}>
            <button
              type="button"
              aria-pressed={showForm && !preset}
              aria-label={t("logWithDetails")}
              className={cn("ag-hero-tile", showForm && !preset && "is-on")}
              onClick={() => {
                if (preset) {
                  setPreset(undefined);
                  setFormKey((key) => key + 1);
                  setShowForm(true);
                  setShowBatch(false);
                  goToSpot("log-form");
                  return;
                }
                const next = !showForm;
                setShowForm(next);
                if (next) {
                  setShowBatch(false);
                  goToSpot("log-form");
                }
              }}
            >
              <span className="ag-hero-tile-ico"><PenLine className="size-[18px]" aria-hidden /></span>
              <span className="ag-hero-tile-label">{t("heroDetails")}</span>
            </button>
            <button
              type="button"
              aria-pressed={showBatch}
              aria-label={t("batchLog")}
              className={cn("ag-hero-tile", showBatch && "is-on")}
              onClick={() => {
                const next = !showBatch;
                setShowBatch(next);
                if (next) {
                  setShowForm(false);
                  setPreset(undefined);
                  goToSpot("batch-card");
                }
              }}
            >
              <span className="ag-hero-tile-ico"><Layers className="size-[18px]" aria-hidden /></span>
              <span className="ag-hero-tile-label">{t("heroBatch")}</span>
            </button>
            <button
              type="button"
              data-testid="hero-repeat"
              aria-label={t("heroRepeatAria")}
              aria-pressed={showForm && Boolean(preset)}
              disabled={list.length === 0}
              className={cn("ag-hero-tile", showForm && preset && "is-on", list.length === 0 && "is-idle")}
              onClick={() => {
                const last = list[0];
                if (!last) return;
                if (showForm && preset) {
                  setShowForm(false);
                  setPreset(undefined);
                  return;
                }
                // Prefill who/where/how from the latest moment; fresh date, time, ratings and notes.
                const base = sessionToDraft(last, [...PLACES, ...customPlaces]);
                const fresh = blankDraft();
                setPreset({
                  ...fresh,
                  partnerName: base.partnerName,
                  place: base.place,
                  customPlace: base.customPlace,
                  durationMins: base.durationMins,
                  positions: base.positions,
                  contraception: base.contraception,
                });
                setFormKey((key) => key + 1);
                setShowBatch(false);
                setShowForm(true);
                goToSpot("log-form");
              }}
            >
              <span className="ag-hero-tile-ico"><Repeat2 className="size-[18px]" aria-hidden /></span>
              <span className="ag-hero-tile-label">{t("heroRepeat")}</span>
            </button>
          </div>
        </Card>
        <StoriesRail />
        <CycleCard />
        <Card className={cn("scroll-mt-3", showForm ? "" : "hidden")} data-spot="log-form">
          <div className="relative mb-4 flex items-start justify-between gap-3">
            <h2 className="font-display text-2xl">{preset ? t("heroRepeatTitle") : t("logMoment")}</h2>
            <button
              type="button"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-fg/25 text-fg/80"
              aria-label={t("sameDayTip")}
              aria-expanded={help}
              onClick={() => setHelp((open) => !open)}
            >
              <CircleHelp className="size-4" />
            </button>
            {help ? (
              <p className="absolute right-0 top-10 z-20 w-[min(18rem,calc(100%-1rem))] rounded-xl border border-fg/20 bg-surface px-3 py-2 text-sm leading-relaxed text-fg/80 shadow-lift">
                {t("sameDayTip")}
              </p>
            ) : null}
          </div>
          <SessionForm
            key={formKey}
            live={showForm}
            initial={preset}
            onSave={(draft) => {
              saveNew(draft);
              setPreset(undefined);
              setFormKey((key) => key + 1);
              showToast(`${t("saveMoment")} ✓`);
            }}
            onSaveAll={(drafts) => {
              saveMany(drafts);
              setPreset(undefined);
              setFormKey((key) => key + 1);
              showToast(`${t("saveThese")} ✓`);
            }}
          />
        </Card>
        <Card className={cn("vb-card-shell relative isolate scroll-mt-3 overflow-hidden px-5 pb-5 pt-6", showBatch ? "" : "hidden")} aria-label={t("batchTitle")} data-spot="batch-card">
          <BatchLog
            live={showBatch}
            onSaved={() => {
              setShowBatch(false);
              showToast(`${t("batchSave")} ✓`);
            }}
          />
        </Card>
      </div>
      <div className="mt-4 space-y-4 lg:mt-0">
        <div>
          <h2 className="mb-3 font-display text-2xl">{t("recent")}</h2>
          {list.length === 0 ? (
            <Card className="py-8 text-center">
              <Sparkle className="mx-auto size-6 text-fg" />
              <p className="mt-3 font-display text-2xl">{t("nothingYet")}</p>
              <p className="mt-1 text-sm text-dim">{t("recentEmpty")}</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {list.slice(0, 3).map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
