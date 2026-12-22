import type { Lang } from "./copy";
import type { WeekStart } from "./catalog";

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

/* A stamp write that treats "__proto__" as data (Round 4,
 * RT4-H6 B8): a plain assignment to that key sets the object's
 * prototype instead of recording the tombstone, so the deletion
 * silently never happened. Every tombstone writer goes through
 * here — the store's, the wipe's, the merge's. */
export function setStamp(map: Record<string, number>, id: string, at: number) {
  Object.defineProperty(map, id, { value: at, enumerable: true, writable: true, configurable: true });
}

export function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowTime(d = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function parseDate(ds: string) {
  const [y, m, d] = ds.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

const DATE_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

/** A date string that names a day that actually exists. The shape alone is
 *  not enough: "2026-02-30" matches the shape and parseDate silently rolls
 *  it to March 2, so every cleaner that admits dates shares this one check
 *  (prejudice hunt V3-01/V3-13 — impossible dates corrupted timelines,
 *  quiet stretches and test records at every gate that only tested shape). */
export function isRealDate(ds: unknown): ds is string {
  if (typeof ds !== "string" || !DATE_SHAPE.test(ds)) return false;
  const [y, m, d] = ds.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** A stamp the gate may admit: a real, finite number. JSON's 1e999 parses
 * to Infinity and a typeof check alone waves it through — and one
 * non-finite stamp in a journal poisons every stamp minted after it
 * (stampNow takes the maximum) and serializes to null on the next save,
 * disarming the tombstone it rode on (Round 3, RT3-H6 B1). Every cleaner
 * that admits a timestamp shares this one check, the way every date
 * cleaner shares isRealDate. */
export function finiteStamp(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

export function addDays(ds: string, n: number) {
  const d = parseDate(ds);
  d.setDate(d.getDate() + n);
  return todayStr(d);
}

export function iso(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

export function localeOf(lang: Lang) {
  return lang === "es" ? "es-ES" : "en-US";
}

/* Building a date formatter is the slow part of writing a date, and a page of
 * History writes hundreds: each shape is built once per language and kept.
 * The day is formatted in UTC from its own year, month and day, so a kept
 * formatter stays right when the phone changes time zone. */
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatDay(ds: string, lang: Lang, shape: string, options: Intl.DateTimeFormatOptions) {
  const [y, m, d] = ds.split("-").map(Number);
  const at = Date.UTC(y, (m || 1) - 1, d || 1);
  // Not a date at all: the answer it always had.
  if (Number.isNaN(at)) return parseDate(ds).toLocaleDateString(localeOf(lang), options);
  const key = `${lang}:${shape}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(localeOf(lang), { ...options, timeZone: "UTC" });
    formatters.set(key, formatter);
  }
  return formatter.format(at);
}

/** "Mon, Oct 26" — the year only when it is not this year. */
export function fmtDateShort(ds: string, lang: Lang) {
  try {
    const now = parseDate(ds).getFullYear() === new Date().getFullYear();
    return formatDay(ds, lang, now ? "short" : "short-year", {
      weekday: "short",
      month: "short",
      day: "numeric",
      ...(now ? {} : { year: "numeric" as const }),
    });
  } catch {
    return ds;
  }
}

export function fmtDate(ds: string, lang: Lang) {
  try {
    return formatDay(ds, lang, "full", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return ds;
  }
}

export function fmtShort(ds: string, lang: Lang) {
  return formatDay(ds, lang, "day", { month: "short", day: "numeric" });
}

/** A short day range: "Oct 25–26" / "24–25 oct", "Oct 31–Nov 2" / "31 oct–2 nov". */
export function fmtRange(from: string, to: string, lang: Lang) {
  if (from.slice(0, 7) === to.slice(0, 7)) {
    const a = Number(from.slice(8));
    const b = Number(to.slice(8));
    return lang === "es" ? `${a}–${fmtShort(to, lang)}` : `${fmtShort(from, lang)}–${b}`;
  }
  return `${fmtShort(from, lang)}–${fmtShort(to, lang)}`;
}

export function fmtTime(tm: string, lang: Lang) {
  const [hs, ms] = (tm || "21:00").split(":");
  let h = Number(hs);
  const m = ms || "00";
  if (lang === "es") return `${pad(h)}:${m}`;
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
}

export function fmtDuration(mins: number, compact = false) {
  const n = Math.max(0, Math.round(Number(mins) || 0));
  if (n < 60) return compact ? `${n}m` : `${n} min`;
  const hours = Math.floor(n / 60);
  const rest = n % 60;
  if (rest === 0) return compact ? `${hours}h` : `${hours} h`;
  return compact ? `${hours}h ${rest}m` : `${hours} h ${rest} min`;
}

export function monthTitle(year: number, month: number, lang: Lang) {
  const raw = new Date(year, month, 1).toLocaleDateString(localeOf(lang), {
    month: "long",
    year: "numeric",
  });
  return raw.replace(/\p{L}+/gu, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

export function monthHeading(year: number, month: number, lang: Lang) {
  const name = new Date(year, month, 1).toLocaleDateString(localeOf(lang), { month: "long" });
  const pretty = name.charAt(0).toLocaleUpperCase(localeOf(lang)) + name.slice(1);
  return `${pretty} ${year}`;
}

export function weekdayHeads(weekStart: WeekStart, lang: Lang) {
  const heads: string[] = [];
  for (let i = 0; i < 7; i++) {
    const idx = weekStart === "monday" ? i : (i + 6) % 7;
    const label = new Date(2024, 0, 1 + idx)
      .toLocaleDateString(localeOf(lang), { weekday: "short" })
      .replace(".", "");
    heads.push(label.slice(0, 3).toUpperCase());
  }
  return heads;
}

export function monthMeta(year: number, month: number, weekStart: WeekStart) {
  const first = new Date(year, month, 1);
  let lead = first.getDay();
  if (weekStart === "monday") lead = (lead + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return { lead, days };
}

export function startOfWeek(ds: string, weekStart: WeekStart) {
  const d = parseDate(ds);
  const dow = d.getDay();
  const off = weekStart === "monday" ? (dow + 6) % 7 : dow;
  d.setDate(d.getDate() - off);
  return todayStr(d);
}
