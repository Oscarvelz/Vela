import { personWordTraces, useJournal } from "@/lib/vela/store";
import { useT } from "@/lib/vela/i18n";
import { fill } from "@/lib/vela/cycle-words";

/** The warning window's words line (Oscar's ruling, 2026-11-27:
 * nothing happens without notice). Before a person is deleted
 * forever — at the typed door or on a proposal card — the words
 * stored with their name are counted and named: quiet-day marks
 * and pregnancy records that name them go with everything else.
 * When nothing names them, the line is not there. */
export function WordsNotice({ name, className }: { name: string; className?: string }) {
  const t = useT();
  const journal = useJournal((s) => s.journal);
  if (!name) return null;
  const traces = personWordTraces(journal, name);
  if (traces.quiet === 0 && traces.tests === 0) return null;
  const parts: string[] = [];
  if (traces.quiet > 0) parts.push(traces.quiet === 1 ? t("arcWordsQuietOne") : fill(t("arcWordsQuietMany"), { n: traces.quiet }));
  if (traces.tests > 0) parts.push(traces.tests === 1 ? t("arcWordsTestsOne") : fill(t("arcWordsTestsMany"), { n: traces.tests }));
  return (
    <p className={className ?? "text-sm leading-relaxed text-dim"} data-testid="words-notice">
      {fill(t("arcWordsHead"), { name })} {parts.join(" · ")}.
    </p>
  );
}
