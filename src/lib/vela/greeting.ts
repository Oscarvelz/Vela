/* The Advisor's greeting (2.2.64, Oscar's order, Faro's settled form
 * carried across the house): it greets as a person greets — on
 * arrival, by the time of day, and not at every question. The rule of
 * "long enough" is the stretch of the day: one greeting per stretch
 * (morning, afternoon, night), and another when the stretch changes
 * or a new day dawns. The mark lives on the device. The name, if the
 * person chose one, arrives already read from the owner record —
 * this module receives it, never looks it up. */

export type DayPart = "morning" | "afternoon" | "night";

/** The stretches: mornings 05:00–12:00, afternoons 12:00–19:00,
 * nights 19:00–05:00. */
export function dayPartOf(d: Date): DayPart {
  const h = d.getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 19) return "afternoon";
  return "night";
}

/** The greeting line. In English the night greets "Good evening":
 * "good night" is a farewell, not a greeting. Without a name, the
 * greeting alone. */
export function greetingLine(lang: "es" | "en", name: string | null, part: DayPart): string {
  const base = lang === "en"
    ? part === "morning" ? "Good morning" : part === "afternoon" ? "Good afternoon" : "Good evening"
    : part === "morning" ? "Buenos días" : part === "afternoon" ? "Buenas tardes" : "Buenas noches";
  return name ? `${base}, ${name}.` : `${base}.`;
}

/** The mark of what was already greeted: local date + language +
 * stretch. The language rides inside: switching language greets
 * again, in the new tongue. */
export function greetKey(d: Date, lang: "es" | "en"): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}|${lang}|${dayPartOf(d)}`;
}

const KEY = "vela.ask.greeted";

function store(): Storage | null {
  try { return localStorage; } catch { return null; }
}

/** Is a greeting due on arrival? Yes if this stretch, in this
 * language, has not had its greeting yet. With no store there is no
 * memory: it greets, as the first time. */
export function shouldGreet(now: Date, lang: "es" | "en"): boolean {
  const s = store();
  if (!s) return true;
  try { return s.getItem(KEY) !== greetKey(now, lang); } catch { return true; }
}

export function markGreeted(now: Date, lang: "es" | "en"): void {
  const s = store();
  if (!s) return;
  try { s.setItem(KEY, greetKey(now, lang)); } catch { /* no store */ }
}
