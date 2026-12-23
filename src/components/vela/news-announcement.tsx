/* The What's new announcement (2.2.62; the system born in Faro
 * 1.3.346, traveled to Weekly 1.9.77): on the first open after an
 * update, EVERY unseen note gets its moment, as a series the
 * reader pages through — however many versions were skipped
 * (since 2.2.302 the minors page too, each with its own note;
 * the single summary card that deferred the reading to Settings
 * is retired, by Oscar's rectification of 2026-12-23). The
 * last page's «Got it» marks the watermark seen; closing early
 * leaves the watermark where it was, and the series returns on the
 * next open. A fresh install is marked seen in silence in the same
 * mount: no card on the first open, ever. The card carries no
 * doors — doors live in the Settings fold. */
import { useState } from "react";
import { createPortal } from "react-dom";
import { useBackLayer } from "@/lib/vela/back-stack";
import { useLang, useT } from "@/lib/vela/i18n";
import { announcementsFor, readNewsSeen, writeNewsSeen, type NewsEntry } from "@/lib/vela/news";
import { APP_VERSION } from "@/lib/vela/version";
import { Sparkle } from "./mark";

export function NewsAnnouncement() {
  const t = useT();
  const lang = useLang();
  const [series] = useState<NewsEntry[]>(() => {
    const seen = readNewsSeen();
    if (seen == null) {
      writeNewsSeen(APP_VERSION);
      return [];
    }
    return announcementsFor(seen, APP_VERSION);
  });
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const open = series.length > 0 && !done;
  useBackLayer(open, () => setDone(true), { name: "news" });
  if (!open) return null;
  const entry = series[Math.min(index, series.length - 1)];
  const last = index >= series.length - 1;
  const finish = () => {
    writeNewsSeen(APP_VERSION);
    setDone(true);
  };
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("newsTitle")}
        className="ag-panel w-full max-w-sm rounded-[1.6rem] border border-accent/35 px-5 py-6"
        data-noswipe
        data-testid="news-announcement"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          {t("newsTitle")} · {entry.version}
          {series.length > 1 ? <span className="text-dim"> · {index + 1} / {series.length}</span> : null}
        </p>
        <h2 className="mt-2 font-display text-2xl leading-tight">{entry.title[lang]}</h2>
        <div className="mt-3 space-y-2">
          {entry.points[lang].map((point, i) => (
            <p key={i} className="flex gap-2 text-sm leading-relaxed">
              <Sparkle className="mt-0.5 size-3.5 shrink-0 text-accent" />
              <span className="min-w-0">{point}</span>
            </p>
          ))}
        </div>
        <button
          type="button"
          data-testid="news-announcement-next"
          className="mt-5 w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-bg active:opacity-80"
          onClick={() => (last ? finish() : setIndex(index + 1))}
        >
          {last ? t("newsGotIt") : t("newsNext")}
        </button>
      </div>
    </div>,
    document.body,
  );
}
