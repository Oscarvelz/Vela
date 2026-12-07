/*
 * Natural-language batch reader. Turns a free-form paste (English, Spanish,
 * Spanglish, typos) into encounters with the same fields the session form
 * fills: date, time, count, place, positions, contraception, problems,
 * partner, duration, the four feelings and the overall rating. Bubbles are
 * matched against the built-in catalog AND the user's own bubbles from
 * Settings. Anything that was not turned into a bubble stays in the note.
 * Nothing is invented: a field the text does not speak to stays empty (0).
 */
import { NAMED_PLACES } from "./catalog";
import {
  FILLER,
  FUZZY_STOP,
  FUZZY_WORDS,
  INSTEAD,
  METHOD_RULES,
  MONTHS,
  MULTI_RULES,
  NEGATORS,
  NOT_NEGATION,
  NUMBER_WORDS,
  OVERALL_RULES,
  PLACE_RULES,
  POSITION_RULES,
  PROBLEM_RULES,
  RATING_RULES,
  SCOPE_BREAK,
  WEEKDAYS,
  type Rule,
} from "./batch-lexicon";
import { DETERMINERS_SRC, RELATIONS_SRC, TITLES } from "./kinship";

export type BatchEntry = {
  title: string;
  /** Local date, YYYY-MM-DD. */
  date: string;
  /** False when the text gave no date and today was assumed. */
  dateStated: boolean;
  /** HH:MM, 24 h. */
  time: string;
  /** False when the text gave no time and 21:00 was assumed. */
  timeStated: boolean;
  /** Every clock time the text gave, in order (used for the rounds of one encounter). */
  times: string[];
  place: string;
  count: number;
  nextDay: boolean;
  /** The part of the text that was not turned into bubbles or fields. */
  notes: string;
  contraception: string[];
  problems: string[];
  partnerName: string;
  /** 0 = not stated. */
  durationMins: number;
  positions: string[];
  intensity: number;
  connection: number;
  satisfaction: number;
  energy: number;
  /** 1–5, 0 = not stated. */
  overall: number;
  /** The original text this entry was read from. */
  source: string;
  /** Last day of a stated range ("Oct 1-3", "del 1 al 3"); same as `date` otherwise. */
  endDate: string;
  /** The text says it was a solo moment (solo, alone, por mi cuenta…): never given the batch partner. */
  solo: boolean;
  /** The text stated a count of zero ("0 times, we just talked"): no
   * session happened, and parseBatch drops the entry (RT-V2 B7). */
  zero?: boolean;
  /** A date was stated but cannot exist ("Feb 30", "13/13/2026"): the
   * entry is clamped or left undated, the typed words stay in the
   * note, and this flag says the date needs the reader's eye (B5). */
  dateUnreadable?: boolean;
  /** Other people the text names (offered as chips in the preview). */
  partnerAlts?: string[];
  /** Two names were about equally likely: the preview asks for a check. */
  partnerUnsure?: boolean;
};

export type BatchContext = {
  /** App language: "es" reads an ambiguous 2/11 as 2 Nov (a Spanish line does too, whatever the app language). */
  lang?: "en" | "es";
  partners?: string[];
  customPlaces?: string[];
  customPositions?: string[];
  customProblems?: string[];
};

type Span = { start: number; end: number };
type Hit = Span & { rule: Rule; negated: boolean };

// ------------------------------------------------------------------ helpers

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function isoOf(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function shift(base: Date, days: number) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

/** Lower case, accents off, one output char per input UTF-16 unit, so indices line up with the original. */
export function fold(text: string) {
  let out = "";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const code = ch.charCodeAt(0);
    if (code >= 0xd800 && code <= 0xdfff) {
      out += " ";
      continue;
    }
    if (ch === "’" || ch === "‘" || ch === "´" || ch === "`") {
      out += "'";
      continue;
    }
    let f = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (f.length !== 1) f = f ? f[0] : " ";
    out += f;
  }
  return out;
}

function escapeRe(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function overlaps(a: Span, b: Span) {
  return a.start < b.end && b.start < a.end;
}

function freeOf(spans: Span[], span: Span) {
  return !spans.some((s) => overlaps(s, span));
}

function* matches(re: RegExp, text: string) {
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    yield m;
  }
}

// ------------------------------------------------------------------ negation

function clauseBefore(folded: string, index: number) {
  const before = folded.slice(Math.max(0, index - 80), index);
  const cut = Math.max(before.lastIndexOf(","), before.lastIndexOf("."), before.lastIndexOf(";"), before.lastIndexOf("!"), before.lastIndexOf("?"), before.lastIndexOf("\n"), before.lastIndexOf(":"), before.lastIndexOf("("));
  let clause = cut >= 0 ? before.slice(cut + 1) : before;
  for (const re of NOT_NEGATION) {
    clause = clause.replace(re, (all) => " ".repeat(all.length));
  }
  return clause;
}

/* La compañía desdicha en su cláusula («ayer no estuve con
   Marina, estuve con Valeria»): la cláusula cierra en la señal
   de compañía, trae un negador y un verbo de encuentro. Esa
   mención no nombra a la pareja del encuentro: la nombra para
   desnombrarla (cacería 6: la corrección por negación guardaba
   a la persona negada, como segunda sesión del día). */
function deniedCompanion(folded: string, start: number): boolean {
  const clause = clauseBefore(folded, start);
  const cue = /\b(?:con|with)\s*$/.exec(clause);
  if (!cue) return false;
  /* El alcance de la negación se corta en la señal de compañía
     anterior: en «no estuve con Marina, estuve con Valeria» la
     negación manda sobre la primera señal; la segunda abre un
     alcance nuevo donde ya no manda. Sin señal anterior, el
     alcance es la cláusula entera. */
  const beforeCue = clause.slice(0, cue.index);
  const prevCues = [...beforeCue.matchAll(/\b(?:con|with)\s+/g)];
  const scope = prevCues.length ? beforeCue.slice((prevCues[prevCues.length - 1].index ?? 0) + prevCues[prevCues.length - 1][0].length) : beforeCue;
  return /\b(?:no|not|never|nunca|jamas)\b/.test(scope) && /\b(?:estuve|estuvimos|estaba|estaban|fue|era|was|were|salio|sali|salimos|quede|quedamos|anduve)\b/.test(scope);
}

function negatedAt(folded: string, start: number, end: number) {
  const clause = clauseBefore(folded, start);
  if (INSTEAD.test(clause)) return true;
  let scope = clause;
  let lastBreak = -1;
  for (const m of matches(SCOPE_BREAK, clause)) lastBreak = (m.index ?? 0) + m[0].length;
  if (lastBreak >= 0) scope = clause.slice(lastBreak);
  // Composed negation resolves positive: "never … without a condom",
  // "not without a condom", "nunca … sin condón" state the method WAS
  // used — two negators in one scope cancel (RT-V2 B17, RT-V2M M14).
  if (/\b(?:never|not|no|nunca|jamas)\b[^.;]{0,40}?\b(?:without|sin)\b/.test(scope)) return false;
  // The whole scope speaks, not its last five words: a denial stretched
  // over a long clause ("we did not at any point during the night use…")
  // denies just the same (RT-V2M M11).
  const words = scope.split(/[^a-z0-9'/]+/).filter(Boolean);
  const negators = words.filter((w) => NEGATORS.has(w));
  if (negators.length) {
    // A near-miss "forgot" is a rescue, not a denial: "she almost forgot
    // the condom but grabbed one" — the condom was used (RT-V2M M13).
    const forgotOnly = negators.every((w) => w === "forgot" || w === "olvido" || w === "olvidamos" || w === "olvide");
    if (!(forgotOnly && /\b(?:almost|nearly|casi)\b/.test(scope))) return true;
  }
  // "condom: no", "pain? none"
  if (/^\s*[:\-=?]+\s*(?:no|none|nope|nada|ninguno|ninguna|0)\b/.test(folded.slice(end, end + 14))) return true;
  // A denial in ordinary sentence position after the word: "a condom was
  // there but not used" (RT-V2M M12).
  const after = folded.slice(end, end + 48).split(/[.;\n]/)[0];
  if (/\b(?:but|pero)\s+(?:not|no|nunca|never)\s+(?:used|usad\w+|se\s+uso|fue\s+usado)(?!\s+to\b)/.test(after)) return true;
  if (/^\s*(?:was|were|is|fue|quedo|estaba)?\s*(?:not|never|no|nunca)\s+(?:used|usad\w+|se\s+uso)(?!\s+to\b)/.test(after)) return true;
  return false;
}

// ------------------------------------------------------------------ dates & times

type Anchor = Span & { date: string; stated: "explicit" | "relative"; year?: number; yearGiven?: boolean; to?: string; weak?: boolean; invalid?: boolean };

/** Longest stated range read as one encounter (days). */
const MAX_RANGE_DAYS = 14;

/* La fecha dicha y deformada (cacería 21): el mes o el día
 * deformado dejaba la entrada sin ancla, y sin ancla no
 * quedaba ni la sesión: pérdida total, la mayor de la
 * corrida en la entrada. Las palabras de la fecha generan
 * sus deformadas por las familias de la casa, con la c
 * dicha z ante e/i, que es como el dictado escribe el
 * sonido de «diciembre»; la variante que dos palabras
 * reclaman se borra, y la lectura pasa por monthOf y
 * weekdayOf, nunca sobre el texto. */
const DEFORMED_DATE: ReadonlyMap<string, string> = (() => {
  const out = new Map<string, string>();
  const claim = (v: string, w: string) => {
    if (v.length < 4 || v === w) return;
    if (Object.prototype.hasOwnProperty.call(MONTHS, v) || Object.prototype.hasOwnProperty.call(WEEKDAYS, v)) return;
    const prev = out.get(v);
    if (prev === undefined) out.set(v, w);
    else if (prev !== w) out.delete(v);
  };
  const sources = [...Object.keys(MONTHS), ...Object.keys(WEEKDAYS)].filter((w) => w.length >= 5 && !w.includes(" "));
  for (const w of sources) {
    for (let i = 0; i < w.length; i += 1) claim(w.slice(0, i) + w.slice(i + 1), w);
    for (let i = 0; i < w.length; i += 1) {
      if (w[i] === "b") claim(w.slice(0, i) + "v" + w.slice(i + 1), w);
      if (w[i] === "v") claim(w.slice(0, i) + "b" + w.slice(i + 1), w);
      if (w[i] === "c" && (w[i + 1] === "e" || w[i + 1] === "i")) {
        claim(w.slice(0, i) + "s" + w.slice(i + 1), w);
        claim(w.slice(0, i) + "z" + w.slice(i + 1), w);
      }
      if (w[i] === "s" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "c" + w.slice(i + 1), w);
      if (w[i] === "j") claim(w.slice(0, i) + "h" + w.slice(i + 1), w);
      /* Las nasales se dicen la una por la otra: «Novenber»
       * trae la m dicha n, sustitución y no caída. */
      if (w[i] === "m") claim(w.slice(0, i) + "n" + w.slice(i + 1), w);
      if (w[i] === "n") claim(w.slice(0, i) + "m" + w.slice(i + 1), w);
      /* La i dicha y, la cara inglesa de la familia
       * (cacería 22: «Fryday» perdía la entrada). */
      if (w[i] === "i") claim(w.slice(0, i) + "y" + w.slice(i + 1), w);
    }
  }
  return out;
})();
/* Cada variante va solo a su propio patrón: una variante
 * de mes en el patrón del día de semana dejaba que «on
 * Novenber» se leyera como día y la fecha salía en NaN. */
const MONTH_VARIANTS = [...DEFORMED_DATE.entries()].filter(([, w]) => MONTHS[w] !== undefined).map(([v]) => v).sort((a, b) => b.length - a.length);
const WEEKDAY_VARIANTS = [...DEFORMED_DATE.entries()].filter(([, w]) => WEEKDAYS[w] !== undefined).map(([v]) => v).sort((a, b) => b.length - a.length);
function monthOf(word: string): number | undefined {
  return MONTHS[word] ?? MONTHS[DEFORMED_DATE.get(word) ?? ""];
}
function weekdayOf(word: string): number | undefined {
  return WEEKDAYS[word] ?? WEEKDAYS[DEFORMED_DATE.get(word) ?? ""];
}

/* Las portadoras relativas (cacería 22): «ayer»,
 * «anteayer» y «yesterday» anclan la entrada y sus
 * deformadas la perdían entera, porque el lector de
 * anclas no tenía familias para ellas y la reparación
 * del chat no lo alcanza. Generan sus variantes por las
 * familias de la casa (la caída y la y dicha ll) y los
 * patrones de ancla las leen por la alternación. */
const REL_VARIANTS: ReadonlyMap<string, string[]> = (() => {
  const byWord = new Map<string, Set<string>>();
  /* Una variante que ya es palabra corriente no ancla:
   * la caída de la primera letra de «anoche» deja «noche»,
   * y «la noche» pasaría a leerse como ayer (lo cazó
   * batch-mixed: tres especímenes caían a la fecha de
   * ayer y la hora dicha perdía su palabra). */
  const REL_STOP = new Set(["noche"]);
  const claim = (w: string, v: string) => {
    if (v.length < 4 || v === w || REL_STOP.has(v)) return;
    if (!byWord.has(w)) byWord.set(w, new Set());
    byWord.get(w)!.add(v);
  };
  for (const w of ["ayer", "anteayer", "antier", "anoche", "yesterday"]) {
    for (let i = 0; i < w.length; i += 1) claim(w, w.slice(0, i) + w.slice(i + 1));
    for (let i = 0; i < w.length; i += 1) {
      if (w[i] === "y") claim(w, w.slice(0, i) + "ll" + w.slice(i + 1));
      if (w[i] === "l" && w[i + 1] === "l") claim(w, w.slice(0, i) + "y" + w.slice(i + 2));
    }
  }
  return new Map([...byWord].map(([w, set]) => [w, [...set].sort((a, b) => b.length - a.length)] as [string, string[]]));
})();
function relAlt(word: string): string {
  const vs = REL_VARIANTS.get(word) ?? [];
  return vs.length ? `(?:${[word, ...vs].join("|")})` : word;
}

/* La palabra del lugar (cacería 23, la repesada): las
 * palabras cortas del catálogo no están en la lista difusa
 * y su deformada perdía el lugar de la sesión archivada
 * («en el otel» sin lugar, y con ella cohe, cma, duha,
 * cuato, soa, plalla). Las palabras del catálogo generan
 * sus variantes por las familias de la casa y se leen solo
 * dentro de su marco («en el…», «at the…»): fuera del
 * marco la variante no reclama nada, y el catálogo sigue
 * cerrado — no se inventa ningún lugar. */
const PLACE_WORDS: [string, string][] = [
  ["hotel", "Hotel"], ["motel", "Hotel"], ["hostal", "Hotel"],
  ["cama", "Bedroom"], ["cuarto", "Bedroom"], ["habitacion", "Bedroom"], ["recamara", "Bedroom"], ["dormitorio", "Bedroom"], ["bedroom", "Bedroom"],
  ["sofa", "Living room"],
  ["ducha", "Shower"], ["banera", "Shower"], ["regadera", "Shower"], ["shower", "Shower"],
  ["carro", "Car"], ["coche", "Car"], ["camioneta", "Car"], ["truck", "Car"],
  ["oficina", "Office"], ["office", "Office"],
  ["playa", "Outdoors"], ["parque", "Outdoors"], ["bosque", "Outdoors"], ["piscina", "Outdoors"], ["alberca", "Outdoors"], ["lago", "Outdoors"], ["beach", "Outdoors"],
];
const DEFORMED_PLACE: ReadonlyMap<string, string> = (() => {
  const out = new Map<string, string>();
  const words = new Set(PLACE_WORDS.map(([w]) => w));
  /* El marco es la guardia, así que la variante puede
   * bajar a tres letras («cma», «soa»); las que ya son
   * palabra corriente con otro sentido quedan fuera. */
  const PLACE_STOP = new Set(["ama", "ago"]);
  const claim = (v: string, value: string) => {
    if (v.length < 3 || words.has(v) || PLACE_STOP.has(v)) return;
    const prev = out.get(v);
    if (prev === undefined) out.set(v, value);
    else if (prev !== value) out.delete(v);
  };
  for (const [w, value] of PLACE_WORDS) {
    for (let i = 0; i < w.length; i += 1) claim(w.slice(0, i) + w.slice(i + 1), value);
    for (let i = 0; i < w.length; i += 1) {
      if (w[i] === "b") claim(w.slice(0, i) + "v" + w.slice(i + 1), value);
      if (w[i] === "v") claim(w.slice(0, i) + "b" + w.slice(i + 1), value);
      if (w[i] === "c" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "s" + w.slice(i + 1), value);
      if (w[i] === "s" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "c" + w.slice(i + 1), value);
      if (w[i] === "h") claim(w.slice(0, i) + "j" + w.slice(i + 1), value);
      if (w[i] === "j") claim(w.slice(0, i) + "h" + w.slice(i + 1), value);
      if (w[i] === "y") claim(w.slice(0, i) + "ll" + w.slice(i + 1), value);
      if (w[i] === "l" && w[i + 1] === "l") claim(w.slice(0, i) + "y" + w.slice(i + 2), value);
    }
  }
  return out;
})();
const PLACE_VARIANT_RE = new RegExp(`\\b(?:en|at)\\s+(?:(?:el|la|los|las|un|una|the|a|an|my|her|his|our|their)\\s+)?(${[...DEFORMED_PLACE.keys()].sort((a, b) => b.length - a.length).join("|")})\\b`, "g");

const MONTH_RE = [...Object.keys(MONTHS), ...MONTH_VARIANTS].sort((a, b) => b.length - a.length).join("|");
const WEEKDAY_ABBR = "mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday|lun|lunes|mar|martes|mie|miercoles|jue|jueves|vie|viernes|sab|sabado|dom|domingo|" + WEEKDAY_VARIANTS.join("|");
const WEEKDAY_FULL = [...Object.keys(WEEKDAYS), ...WEEKDAY_VARIANTS].join("|");
const NUM_WORD_RE = "\\d+|one|two|three|four|five|six|seven|eight|nine|ten|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|a couple of|a couple|couple of|un par de";

function fullYear(value: string) {
  if (value.length === 4) return Number(value);
  const n = Number(value);
  return n <= 50 ? 2000 + n : 1900 + n;
}

function validDay(year: number, month: number, day: number) {
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(year, month, 0).getDate();
}

type YearState = { carried: number | null; dayFirst?: boolean; lastDate?: string };

const ES_WORDS = /\b(?:con|ayer|anoche|antier|hoy|veces|vez|noche|semana|finde|despues|fue|fuimos|hicimos|estuvo|muy|pero|cama|sofa|ducha|carro|coche|sin|el dia|la|las|los|del|al|en la|en el|mi|nos|que|y)\b/g;
const EN_WORDS = /\b(?:with|yesterday|last|night|today|times|twice|once|week|weekend|after|was|we|very|but|bed|couch|shower|car|without|the|and|on|in|at|my|her|his|that)\b/g;

/** Whether a piece of text reads as Spanish (more Spanish function words than English ones). */
export function looksSpanish(folded: string) {
  const es = folded.match(ES_WORDS)?.length ?? 0;
  const en = folded.match(EN_WORDS)?.length ?? 0;
  return es > en;
}

/** The most recent past day `day` of a month (today counts): "el 28" on Nov 2 → Oct 28. */
function recentDay(day: number, now: Date) {
  let month = now.getMonth() + 1;
  let year = now.getFullYear();
  if (day > now.getDate()) {
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return { month, year };
}

function settleYear(month: number, day: number, now: Date, state: YearState, given: number | null) {
  if (given) {
    state.carried = given;
    return given;
  }
  if (state.carried) return state.carried;
  let year = now.getFullYear();
  const candidate = new Date(year, month - 1, day);
  if (candidate.getTime() - shift(now, 1).getTime() > 0) year -= 1;
  return year;
}

/** English "ago" ("2 years ago. 9:16") and the verb "set" are not months; "ago 9" / "set. 21" / "21 set" still are. */
const AGO_AFTER = /\b(?:years?|yrs?|days?|weeks?|wks?|months?|hours?|hrs?|minutes?|mins?|while|time|long|decades?|nights?|mornings?|ages|moons?)\s*$/;
function falseMonth(folded: string, span: Span) {
  const piece = folded.slice(span.start, span.end);
  for (const m of matches(/\b(ago|set)\b(\.?)/g, piece)) {
    const at = span.start + (m.index ?? 0);
    const lead = folded.slice(Math.max(0, at - 24), at);
    if (m[1] === "ago" && AGO_AFTER.test(lead)) return true;
    // "set" as a month: "set." / "21 (de) set" / a Spanish line; never "set 2 alarms"
    if (m[1] === "set" && !m[2] && !/\d\s*(?:de\s+)?$/.test(lead) && !looksSpanish(folded)) return true;
  }
  return false;
}

/** Finds every date mention. Ratings like 8/10 must already be in `blocked`. */
function findAnchors(folded: string, now: Date, state: YearState, blocked: Span[]): Anchor[] {
  const found: (Anchor & { month?: number; day?: number; givenYear?: number | null; month2?: number; day2?: number })[] = [];
  const push = (a: (typeof found)[number]) => {
    if (freeOf(blocked, a) && !(a.month && falseMonth(folded, a))) found.push(a);
  };
  const monthFirst = new RegExp(
    `(?:\\b(?:${WEEKDAY_ABBR})\\b[,.]?\\s+)?\\b(${MONTH_RE})\\b\\.?,?\\s*(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*(?:veces|times|x\\b|rounds|rondas|min|mins|minutes|minutos|hours?|horas?|hrs?)\\b)\\.?(?:,?\\s*((?:19|20)\\d{2})\\b)?`,
    "g",
  );
  const dayFirst = new RegExp(
    `(?:\\b(?:${WEEKDAY_ABBR})\\b[,.]?\\s+)?\\b(?:the\\s+|el\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+(?:de|of))?\\s+(${MONTH_RE})\\b\\.?(?:,?\\s*(?:de(?:l)?\\s+)?((?:19|20)\\d{2})\\b)?`,
    "g",
  );
  for (const m of matches(monthFirst, folded)) {
    const month = monthOf(m[1]);
    const day = Number(m[2]);
    if (/^(?:mar|may|sat|sun)$/.test(m[1]) && !/\d/.test(m[0])) continue;
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month, day, givenYear: m[3] ? Number(m[3]) : null });
  }
  for (const m of matches(dayFirst, folded)) {
    const month = monthOf(m[2]);
    const day = Number(m[1]);
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month, day, givenYear: m[3] ? Number(m[3]) : null });
  }
  for (const m of matches(/(?<![\d/.])\b(\d{1,4})([./-])(\d{1,2})\2(\d{2,4})\b/g, folded)) {
    const first = m[1];
    const sep = m[2];
    let month = 0;
    let day = 0;
    let year = 0;
    if (first.length === 4) {
      year = Number(first);
      month = Number(m[3]);
      day = Number(m[4]);
    } else {
      const a = Number(first);
      const b = Number(m[3]);
      year = fullYear(m[4]);
      if (a > 12 && b <= 12) [day, month] = [a, b];
      else if (b > 12 && a <= 12) [month, day] = [a, b];
      else if (sep === "." || state.dayFirst) [day, month] = [a, b];
      else [month, day] = [a, b];
    }
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month, day, givenYear: year });
  }
  // 10/29 (no year). 8/10-style ratings are blocked before this runs.
  for (const m of matches(/(?<![\d/.:])\b(\d{1,2})\/(\d{1,2})\b(?![\d/])/g, folded)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    let month = a;
    let day = b;
    if (a > 12 && b <= 12) [day, month] = [a, b];
    // Spanish writes day/month: 2/11 = 2 Nov (when both readings are valid).
    else if (state.dayFirst && b <= 12 && a <= 31) [day, month] = [a, b];
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month, day, givenYear: null });
  }
  // on the 28th / el dia 28 / el 28 (the most recent past 28th)
  for (const m of matches(/\b(?:on the|the|el dia|el)\s+(\d{1,2})(?:st|nd|rd|th)\b|\bel dia (\d{1,2})\b|\bel (\d{1,2})\b(?!\s*(?:de|del|of|veces|vez|times|x|rondas?|rounds?|min|mins|minutos?|horas?|hrs?|h|am|pm|estrellas?|stars?|%)\b)(?![\d/:.,]\d)/g, folded)) {
    const day = Number(m[1] || m[2] || m[3]);
    const { month, year } = recentDay(day, now);
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month, day, givenYear: year });
  }
  // Ranges: "Oct 1-3", "Oct 25 - Oct 26", "Oct 31 to Nov 2", "1-3 de octubre", "del 1 al 3 (de octubre)".
  const NOT_COUNT = "(?!\\s*(?:veces|vez|times|x\\b|rounds|rondas|min|mins|minutes|minutos|hours?|horas?|hrs?|am|pm|a\\.m|p\\.m)\\b)";
  const DASH = "\\s*(?:-|–|—|to|thru|through|until|till|hasta|al)\\s*";
  const ranges: [RegExp, (m: RegExpExecArray) => [number, number, number, number]][] = [
    [new RegExp(`\\b(${MONTH_RE})\\b\\.?\\s*(\\d{1,2})(?:st|nd|rd|th)?${DASH}(?:(${MONTH_RE})\\b\\.?\\s*)?(\\d{1,2})(?:st|nd|rd|th)?\\b${NOT_COUNT}`, "g"),
      (m) => [monthOf(m[1]), Number(m[2]), m[3] ? monthOf(m[3]) : monthOf(m[1]), Number(m[4])]],
    [new RegExp(`\\b(?:del?\\s+|from\\s+(?:the\\s+)?)?(\\d{1,2})(?:st|nd|rd|th)?${DASH}(?:el\\s+|the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:de\\s+|of\\s+)?(${MONTH_RE})\\b`, "g"),
      (m) => [monthOf(m[3]), Number(m[1]), monthOf(m[3]), Number(m[2])]],
    [/\bdel\s+(\d{1,2})\s+al\s+(\d{1,2})\b(?!\s*(?:de|of)\b)/g,
      (m) => { const b = recentDay(Number(m[2]), now); return [b.month, Number(m[1]), b.month, Number(m[2])]; }],
    // "between Oct 25 and Oct 27" / "entre el 25 y el 27 de octubre" (RT-V2M M30).
    [new RegExp(`\\bbetween\\s+(${MONTH_RE})\\b\\.?\\s*(\\d{1,2})(?:st|nd|rd|th)?\\s+and\\s+(?:(${MONTH_RE})\\b\\.?\\s*)?(\\d{1,2})(?:st|nd|rd|th)?\\b`, "g"),
      (m) => [monthOf(m[1]), Number(m[2]), m[3] ? monthOf(m[3]) : monthOf(m[1]), Number(m[4])]],
    [new RegExp(`\\bentre\\s+el\\s+(\\d{1,2})\\s+y\\s+el\\s+(\\d{1,2})\\s+de\\s+(${MONTH_RE})\\b`, "g"),
      (m) => [monthOf(m[3]), Number(m[1]), monthOf(m[3]), Number(m[2])]],
  ];
  for (const [re, read] of ranges) {
    for (const m of matches(re, folded)) {
      const [m1, d1, m2, d2] = read(m);
      if (!m1 || !m2) continue;
      push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: "", stated: "explicit", month: m1, day: d1, givenYear: null, month2: m2, day2: d2 });
    }
  }
  // the weekend / el finde / este fin de semana → that weekend's Saturday; "last weekend" on a weekend → the one before.
  for (const m of matches(/\b(?:(last|this past|past|this|the|over the|on the|el|este|ese|del)\s+)?(weekend|finde|fin de semana)(\s+pasado)?\b/g, folded)) {
    if (!m[1] && !m[3]) continue; // a bare "weekend" ("weekend getaway") isn't a date by itself
    const day = now.getDay();
    let back = (day - 6 + 7) % 7; // days since the most recent Saturday (today counts)
    if ((m[1] === "last" || Boolean(m[3])) && (day === 6 || day === 0)) back += 7;
    push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: isoOf(shift(now, -back)), stated: "relative", weak: true });
  }
  const rel = (re: RegExp, days: (m: RegExpExecArray) => number | null) => {
    for (const m of matches(re, folded)) {
      const n = days(m);
      if (n === null) continue;
      push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, date: isoOf(shift(now, n)), stated: "relative" });
    }
  };
  rel(new RegExp(`\\b(?:the )?day before yesterday\\b|\\b${relAlt("antier")}\\b|\\b${relAlt("anteayer")}\\b|\\bantes de ayer\\b|\\bantier en la noche\\b`, "g"), () => -2);
  /* «El otro día» nombra un día pasado sin decir cuál, y la
     sesión que lo trae es real: sin ancla, la entrada moría
     entera por falta de fecha dicha (cacería 2). Se asienta en
     el escalón que la lengua le da — ni ayer, que tiene su
     palabra, ni hoy — y la vista previa muestra el día para
     que la mano lo confirme, como con toda fecha relativa. */
  rel(/\bel otro dia\b|\bthe other day\b/g, () => -2);
  rel(new RegExp(`\\b${relAlt("yesterday")}\\b|\\blast night\\b|\\blate last night\\b|\\b${relAlt("ayer")}\\b|\\b${relAlt("anoche")}\\b`, "g"), () => -1);
  rel(/\btoday\b|\btonight\b|\bthis (?:morning|afternoon|evening)\b|\bearlier today\b|\bhoy\b|\besta (?:manana|tarde|noche|madrugada)\b/g, () => 0);
  /* El marco deformado (cacería 24): «hase» con la c dicha
   * s y el «ago» partido en dos perdían la entrada entera;
   * la junta y la reparación viven en el chat y no alcanzan
   * a este lector. El verbo del marco trae sus formas
   * (sin «ace», que ya es palabra corriente) y el «ago» se
   * lee entero o partido, como en la cura del chat. */
  rel(new RegExp(`\\b(${NUM_WORD_RE}) days? (?:ago|a go)\\b|\\b(?:hace|hase|hae|hce) (${NUM_WORD_RE}) dias?\\b`, "g"), (m) => {
    const word = m[1] || m[2];
    const n = /^\d+$/.test(word) ? Number(word) : NUMBER_WORDS[word] ?? null;
    return n && n < 400 ? -n : null;
  });
  rel(/\b(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\.?(?=\s+(?:night|morning|afternoon|evening|am|pm|noche|manana|tarde)\b)/g, (m) => {
    const full: Record<string, number> = { mon: 1, tue: 2, tues: 2, wed: 3, thu: 4, thur: 4, thurs: 4, fri: 5, sat: 6, sun: 0 };
    // A bare weekday named on its own day is that day ("Mon night", written Monday
    // night, is tonight) — only an explicit earlier-week marker sends it back 7.
    let back = (now.getDay() - full[m[1]] + 7) % 7;
    if (back === 0 && /(?:last|past)\s+$/.test(folded.slice(Math.max(0, (m.index ?? 0) - 6), m.index ?? 0))) back = 7;
    return -back;
  });
  rel(/\b(?:a|one) week (?:ago|a go)\b|\b(?:hace|hase|hae|hce) una semana\b/g, () => -7);
  // Plural weeks are dates too: "two weeks ago" is a fortnight back,
  // not today (RT-V2M M29).
  rel(new RegExp(`\\b(${NUM_WORD_RE}) weeks? (?:ago|a go)\\b|\\b(?:hace|hase|hae|hce) (${NUM_WORD_RE}) semanas?\\b`, "g"), (m) => {
    const word = m[1] || m[2];
    const n = /^\d+$/.test(word) ? Number(word) : NUMBER_WORDS[word] ?? null;
    return n && n < 60 ? -7 * n : null;
  });
  rel(new RegExp(`\\b(?:(?:last|this past|past|on|el|este)\\s+)?(${WEEKDAY_FULL})(?:\\s+pasado)?\\b`, "g"), (m) => {
    const target = weekdayOf(m[1]);
    let back = (now.getDay() - target + 7) % 7;
    // Same rule: "Monday" written on a Monday is today; "last Monday" / "el lunes
    // pasado" names the earlier week on purpose and keeps the full step back.
    if (back === 0 && /\b(?:last|past)\b|pasado/.test(m[0])) back = 7;
    return -back;
  });
  found.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
  const kept: Anchor[] = [];
  let end = -1;
  for (const item of found) {
    if (item.start < end) continue;
    if (item.stated === "explicit") {
      const month = item.month ?? 0;
      const day = item.day ?? 0;
      const year = item.givenYear && item.givenYear > 1900 ? item.givenYear : null;
      if (item.month2) {
        // A range: both ends valid, in order, under two weeks; the year follows the end day.
        const m2 = item.month2;
        const d2 = item.day2 ?? 0;
        const y2 = settleYear(m2, d2, now, { ...state }, year);
        const y1 = m2 < month ? y2 - 1 : y2;
        if (!validDay(y1, month, day) || !validDay(y2, m2, d2)) continue;
        const from = `${y1}-${pad(month)}-${pad(day)}`;
        const to = `${y2}-${pad(m2)}-${pad(d2)}`;
        const days = Math.round((new Date(y2, m2 - 1, d2).getTime() - new Date(y1, month - 1, day).getTime()) / 86_400_000);
        if (to <= from || days >= MAX_RANGE_DAYS) continue;
        settleYear(m2, d2, now, state, year);
        kept.push({ start: item.start, end: item.end, date: from, stated: "explicit", to });
        end = item.end;
        continue;
      }
      const settled = settleYear(month, day, now, state, year);
      if (!validDay(settled, month, day)) {
        // A stated date that cannot exist is the reader's loudest
        // signal, not a reason to file the session under today
        // (RT-V2 B5): a day past the month's end clamps to its last
        // day and is flagged; a month that does not exist leaves the
        // entry undated and flagged, its typed words kept in the note.
        const daysIn = month >= 1 && month <= 12 ? new Date(settled, month, 0).getDate() : 0;
        if (daysIn && day > daysIn) {
          item.date = `${settled}-${pad(month)}-${pad(daysIn)}`;
          kept.push({ start: item.start, end: item.end, date: item.date, stated: item.stated, invalid: true });
          end = item.end;
        } else if (!daysIn) {
          kept.push({ start: item.start, end: item.end, date: "", stated: item.stated, invalid: true });
          end = item.end;
        }
        continue;
      }
      item.date = `${settled}-${pad(month)}-${pad(day)}`;
      // A carried year never moves an entry to before the entry that
      // carried it: a December paste naming 2023 makes its January
      // 2024's (RT-V2 B3).
      if (!year && state.carried && state.lastDate && item.date < state.lastDate) {
        for (let y = settled + 1; y <= settled + 3; y += 1) {
          if (!validDay(y, month, day)) continue;
          const cand = `${y}-${pad(month)}-${pad(day)}`;
          if (cand >= state.lastDate) {
            item.date = cand;
            break;
          }
        }
      }
      if (item.date) state.lastDate = item.date;
    }
    kept.push({ start: item.start, end: item.end, date: item.date, stated: item.stated, weak: item.weak });
    end = item.end;
  }
  // "the weekend" only dates a piece that names no other day ("Oct 24, the weekend at the cabin" is Oct 24).
  return kept.some((a) => !a.weak) ? kept.filter((a) => !a.weak) : kept;
}

type TimeHit = Span & { time: string; exact: boolean };

const SLOTS: { re: RegExp; time: string; part: "night" | "morning" | "afternoon" | "late" }[] = [
  { re: /\b(?:de |en la |esta |la )?madrugada\b|\bin the middle of the night\b/g, time: "02:00", part: "late" },
  { re: /\blate (?:last )?night\b|\blate at night\b|\btarde en la noche\b|\bya tarde\b/g, time: "00:30", part: "late" },
  { re: /\bearly (?:this )?morning\b|\bearly in the morning\b|\b(?:en la |por la |esta |la )?manana temprano\b|\btemprano en la manana\b|\bat dawn\b|\bal amanecer\b/g, time: "06:00", part: "morning" },
  { re: /\bmidnight\b|\bmedianoche\b/g, time: "00:00", part: "late" },
  { re: /\bnoon\b|\bmidday\b|\bmediodia\b/g, time: "12:00", part: "afternoon" },
  { re: /\blunch(?: ?break| time)?\b|\b(?:hora del )?almuerzo\b/g, time: "13:00", part: "afternoon" },
  { re: /\bmornings?\b|\b(?:en|por|de|esta|la) manana\b/g, time: "09:00", part: "morning" },
  { re: /\bafternoon\b|\b(?:en|por|de|esta) (?:la )?tarde\b|\bla tarde\b/g, time: "15:00", part: "afternoon" },
  { re: /\bevening\b|\bnight\b|\btonight\b|\banoche\b|\b(?:en|por|de|esta) (?:la )?noche\b|\bla noche\b|\bafter dinner\b|\bdespues de (?:cenar|la cena)\b/g, time: "21:00", part: "night" },
];

/* La banda del día también se deforma al dictado
 * (cacería 70): «mañna» y «mornin» no eran banda para
 * ningún lector, y la hora caía por la convención en
 * la tarde marcada como dicha: un dato falso con la
 * marca de la confianza. Las variantes de una letra
 * caída de las palabras de la banda viajan por este
 * mapa, como los números deformados; la banda solo
 * cuenta dentro de sus marcos (tras la hora y su
 * preposición), que la cercan. */
const BAND_WORDS = ["noche", "night", "evening", "tarde", "afternoon", "manana", "morning", "madrugada"];
const BAND_STOP = new Set(["arde"]);
const DEFORMED_BAND: Map<string, string> = (() => {
  const claims = new Map<string, string[]>();
  for (const w of BAND_WORDS) {
    for (let i = 0; i < w.length; i++) {
      const v = w.slice(0, i) + w.slice(i + 1);
      if (v.length < 4 || BAND_WORDS.includes(v) || BAND_STOP.has(v)) continue;
      claims.set(v, [...(claims.get(v) ?? []), w]);
    }
  }
  const out = new Map<string, string>();
  for (const [v, ws] of claims) if (ws.length === 1) out.set(v, ws[0]);
  return out;
})();
const BAND_ALT = [...BAND_WORDS, ...DEFORMED_BAND.keys()].sort((a, b) => b.length - a.length).join("|");
const bandCanon = (w: string) => DEFORMED_BAND.get(w) ?? w;

function partOfDay(folded: string): "night" | "morning" | "afternoon" | "late" | null {
  let best: { index: number; part: "night" | "morning" | "afternoon" | "late" } | null = null;
  for (const slot of SLOTS) {
    for (const m of matches(slot.re, folded)) {
      if (!best || (m.index ?? 0) < best.index) best = { index: m.index ?? 0, part: slot.part };
      break;
    }
  }
  return best?.part ?? null;
}

function resolveHour(hour: number, minute: number, mer: string | null, context: string, wholeContext: string | null) {
  let h = hour;
  if (mer) {
    const pm = mer.startsWith("p");
    if (h === 12) h = pm ? 12 : 0;
    else if (pm) h += 12;
    return `${pad(h)}:${pad(minute)}`;
  }
  if (h >= 13 || h === 0) return `${pad(h % 24)}:${pad(minute)}`;
  const local = new RegExp(`^\\s*(?:de la |en la |por la |in the |at |la )?(${BAND_ALT})\\b`).exec(context);
  const part = local ? bandCanon(local[1]) : wholeContext;
  if (part === "manana" || part === "morning") return `${pad(h === 12 ? 12 : h)}:${pad(minute)}`;
  if (part === "madrugada" || part === "late") return `${pad(h === 12 ? 0 : h)}:${pad(minute)}`;
  if (part === "noche" || part === "night" || part === "evening") {
    if (h === 12) return `00:${pad(minute)}`;
    if (h <= 4) return `${pad(h)}:${pad(minute)}`;
    return `${pad(h + 12)}:${pad(minute)}`;
  }
  // afternoon or nothing said: 1–11 read as p.m. (most entries are evenings)
  return `${pad(h === 12 ? 12 : h + 12)}:${pad(minute)}`;
}

function findTimes(folded: string, blocked: Span[]): TimeHit[] {
  const out: TimeHit[] = [];
  const whole = partOfDay(folded);
  const add = (hit: TimeHit) => {
    if (freeOf(blocked, hit) && freeOf(out, hit)) out.push(hit);
  };
  // 11pm, 11:30 p.m., 1am
  for (const m of matches(/(?<![\d.:])\b(\d{1,2})(?:[:.h](\d{2}))?\s*([ap])\.?\s?m\b\.?/g, folded)) {
    const h = Number(m[1]);
    const min = Number(m[2] || 0);
    if (h > 12 || min > 59) continue;
    add({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, time: resolveHour(h, min, m[3], "", null), exact: true });
  }
  // 22:30, 10:30 (+ "de la noche"), 22h
  for (const m of matches(/(?<![\d/])\b(\d{1,2}):(\d{2})\b(?:\s*(?:h|hrs|horas)\b)?/g, folded)) {
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h > 23 || min > 59) continue;
    const after = folded.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 20);
    add({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, time: resolveHour(h, min, null, after, whole), exact: true });
  }
  // 9 de la noche, 9.16 de la mañana, 10 at night, 7 in the morning (either language, any mix)
  for (const m of matches(new RegExp(`(?<![\\d/.:])\\b(\\d{1,2})(?:[.h](\\d{2}))?\\s+(?=(?:de la|en la|por la|in the|at)\\s+(?:${BAND_ALT})\\b)`, "g"), folded)) {
    const h = Number(m[1]);
    const min = Number(m[2] || 0);
    if (h > 12 || min > 59) continue;
    const end = (m.index ?? 0) + m[0].length;
    add({ start: m.index ?? 0, end, time: resolveHour(h, min, null, folded.slice(end, end + 20), whole), exact: true });
  }
  // at 10 / around 11 / a las 10 (de la noche)
  for (const m of matches(/\b(?:at|around|about|by|like|approx(?:imately)?|como a las|a eso de las|eso de las|alrededor de las|cerca de las|tipo|a las|las)\s+(\d{1,2})(?:\s*(?:o'?clock|en punto|y media|y cuarto|ish))?\b(?!\s*(?:\/|:|de (?:\d|octubre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|noviembre|diciembre)|times|veces|x\b|min|mins|minutes|minutos|hours?|horas?|hrs?|days?|dias?|people|personas|st\b|nd\b|rd\b|th\b|stars?|estrellas?|out of|de 10|%))/g, folded)) {
    const h = Number(m[1]);
    if (h > 23) continue;
    const min = /y media/.test(m[0]) ? 30 : /y cuarto/.test(m[0]) ? 15 : 0;
    const after = folded.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 20);
    add({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, time: resolveHour(h, min, null, after, whole), exact: true });
  }
  /* La hora dicha en palabras (cacería 19): findTimes solo
   * leía cifras, así que «a las nueve» no archivaba hora
   * alguna y «diez de la noche» archivaba la hora fija de la
   * franja, 21:00, marcada como dicha: la palabra de la hora
   * no tenía lector en ninguna de sus formas. La hora en
   * palabra se lee aquí con el mismo convenio de
   * resolveHour, y sus deformadas viajan por el mapa del
   * número dicho («nuebe» entra; «nien», trasposición, queda
   * fuera como en toda la casa). */
  const hourWords = Object.keys(NUMBER_WORDS).filter((w) => !w.includes(" ") && NUMBER_WORDS[w] >= 1 && NUMBER_WORDS[w] <= 12);
  const hourVariants = [...DEFORMED_NUMBER.entries()].filter(([, t]) => hourWords.includes(t)).map(([v]) => v);
  const HOUR_WORD_RE = [...hourWords, ...hourVariants].sort((a, b) => b.length - a.length).join("|");
  const NOT_TIME_AFTER = `\\s*(?:\\/|de (?:\\d|octubre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|noviembre|diciembre)|times|veces|rounds|rondas|x\\b|min|mins|minutes|minutos|hours?|horas?|hrs?|days?|dias?|people|personas|stars?|estrellas?|out of|%)`;
  for (const m of matches(new RegExp(`\\b(?:at|around|about|a las|a la|las|la)\\s+(${HOUR_WORD_RE})(?:\\s+y media|\\s+y cuarto)?\\s*([ap])\\.?\\s?m\\b\\.?`, "g"), folded)) {
    const v = numberValue(m[1]);
    if (v === null) continue;
    const min = /y media/.test(m[0]) ? 30 : /y cuarto/.test(m[0]) ? 15 : 0;
    add({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, time: resolveHour(v, min, m[2], "", null), exact: true });
  }
  for (const m of matches(new RegExp(`\\b(?:at|around|about|by|como a las|a eso de las|eso de las|alrededor de las|cerca de las|a las|a la|las|la)\\s+(${HOUR_WORD_RE})(?:\\s*(?:o'?clock|en punto|y media|y cuarto))?\\b(?!${NOT_TIME_AFTER})`, "g"), folded)) {
    const v = numberValue(m[1]);
    if (v === null) continue;
    const min = /y media/.test(m[0]) ? 30 : /y cuarto/.test(m[0]) ? 15 : 0;
    const end = (m.index ?? 0) + m[0].length;
    add({ start: m.index ?? 0, end, time: resolveHour(v, min, null, folded.slice(end, end + 20), whole), exact: true });
  }
  for (const m of matches(new RegExp(`\\b(${HOUR_WORD_RE})\\s+(?=(?:de la|en la|por la|in the|at)\\s+(?:${BAND_ALT})\\b)`, "g"), folded)) {
    const v = numberValue(m[1]);
    if (v === null) continue;
    const end = (m.index ?? 0) + m[0].length;
    add({ start: m.index ?? 0, end, time: resolveHour(v, 0, null, folded.slice(end, end + 20), whole), exact: true });
  }
  // part-of-day words
  for (const slot of SLOTS) {
    for (const m of matches(slot.re, folded)) {
      add({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, time: slot.time, exact: false });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// ------------------------------------------------------------------ duration, count, ratings

/* El dictado deforma también los números dichos (cacería
 * 18): «treita» archivaba duración cero con la frase viva en
 * la nota. Las variantes salen de las familias de la casa
 * (la letra que cae, la b por la v, la s por la c ante e/i,
 * la c por la z ante e/i y la z por la s, como en el mapa
 * de fechas; la cacería 71 dejó «dies» fuera por su z)
 * sobre las palabras del léxico de números; la variante que
 * dos palabras reclaman se borra, y «fourty» entra como el
 * error asentado que el dictado hace con «forty». La
 * reparación vive en la lectura del número (numberValue y la
 * alternancia de la duración), nunca sobre el texto: las
 * palabras de la diarista quedan como las dijo. */
const DEFORMED_NUMBER: ReadonlyMap<string, string> = (() => {
  const out = new Map<string, string>([["fourty", "forty"]]);
  const claim = (v: string, w: string) => {
    if (v.length < 3 || v === w) return;
    if (Object.prototype.hasOwnProperty.call(NUMBER_WORDS, v)) return;
    const prev = out.get(v);
    if (prev === undefined) out.set(v, w);
    else if (prev !== w) out.delete(v);
  };
  for (const w of Object.keys(NUMBER_WORDS)) {
    if (w.includes(" ") || w.length < 4) continue;
    for (let i = 0; i < w.length; i += 1) claim(w.slice(0, i) + w.slice(i + 1), w);
    for (let i = 0; i < w.length; i += 1) {
      if (w[i] === "b") claim(w.slice(0, i) + "v" + w.slice(i + 1), w);
      if (w[i] === "v") claim(w.slice(0, i) + "b" + w.slice(i + 1), w);
      if (w[i] === "c" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "s" + w.slice(i + 1), w);
      if (w[i] === "s" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "c" + w.slice(i + 1), w);
      if (w[i] === "c" && (w[i + 1] === "e" || w[i + 1] === "i")) claim(w.slice(0, i) + "z" + w.slice(i + 1), w);
      if (w[i] === "z") claim(w.slice(0, i) + "s" + w.slice(i + 1), w);
    }
  }
  return out;
})();
const DEFORMED_NUMBER_RE = [...DEFORMED_NUMBER.keys()].sort((a, b) => b.length - a.length).join("|");

function numberValue(word: string) {
  const w = word.trim().replace(",", ".");
  if (/^\d+(?:\.\d+)?$/.test(w)) return Number(w);
  return NUMBER_WORDS[w] ?? NUMBER_WORDS[DEFORMED_NUMBER.get(w) ?? ""] ?? null;
}

const DUR_NUM = "\\d+(?:[.,]\\d+)?|one|two|three|four|five|ten|fifteen|twenty|thirty|forty[- ]five|forty|sixty|ninety|un|una|uno|dos|tres|cuatro|cinco|diez|quince|veinte|treinta|cuarenta y cinco|cuarenta|sesenta|noventa|a couple of|a couple|couple of|un par de|an|a|" + DEFORMED_NUMBER_RE;
const NOT_DURATION_AFTER = /^\s*(?:later|after|afterwards|before|ago|earlier|late|early|of fame|despues|antes|mas tarde|tarde|from now|de distancia|away|a day|per day|each day|al dia|por dia|drive|flight|trip|meeting|commute|walk|hike|ride|movie|film|pelicula|class|clase|lesson|lecture|concert|concierto|show|nap|siesta|shift|turno|call|llamada|exam|examen|interview|entrevista)\b/;
const SLEPT_BEFORE = /\b(?:slept|sleeping|sleep|napped|napping|durmio|dormi|durmiendo)\s*$/;
/* A thing that "lasted N hours" lends its length only when the thing
 * is the encounter (Round 4, B4-5): "the meeting lasted 3 hours" and
 * "the movie lasted two hours" state the meeting's and the movie's
 * length — the subject-before-number frame the movie pin never
 * guarded, because its specimen put the number first. */
const LASTED_SUBJECT_BEFORE = /\b(?:meeting|movie|film|pelicula|show|concert|concierto|class|clase|exam|examen|interview|entrevista|shift|turno|call|llamada|party|fiesta|game|partido|flight|vuelo|drive|trip|ceremony|ceremonia|viaje|journey|commute|trayecto)\s+(?:lasted|duro|duraron|dura)\s*$/;
const NOT_DURATION_BEFORE = /\b(?:hace|after|following|within|every|cada|despues de|tras|during|durante)\s+(?:(?:a|an|the|un|una|el|la)\s+)?$/;
const WORK_BEFORE = /\b(?:works?|worked|working|trabaj\w+|shift|turno)\s*$/;

function findDuration(folded: string, blocked: Span[]): (Span & { mins: number }) | null {
  const candidates: (Span & { mins: number })[] = [];
  const add = (m: RegExpExecArray, mins: number) => {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    if (!mins || !freeOf(blocked, { start, end })) return;
    if (NOT_DURATION_AFTER.test(folded.slice(end, end + 16))) return;
    if (NOT_DURATION_BEFORE.test(folded.slice(Math.max(0, start - 24), start))) return;
    // "She works 8 hours a day" is a shift, not a session (RT-V2M M25).
    if (WORK_BEFORE.test(folded.slice(Math.max(0, start - 14), start))) return;
    // "She finally slept 8 hours straight" is a night's sleep, not a
    // session's length (Round 3, B3-10).
    if (SLEPT_BEFORE.test(folded.slice(Math.max(0, start - 20), start))) return;
    if (LASTED_SUBJECT_BEFORE.test(folded.slice(Math.max(0, start - 30), start))) return;
    candidates.push({ start, end, mins });
  };
  /* La palabra de la mitad tampoco es palabra del léxico
   * de números (cacería 19): «meda» y «haf» archivaban 60
   * contra los 90 de sus gemelas. Sus letras caídas entran
   * en los marcos fijos de la compuesta, donde el marco las
   * protege. */
  const halfDrops = (w: string) => Array.from({ length: w.length }, (_, i) => w.slice(0, i) + w.slice(i + 1));
  const HALF_ES_RE = ["media", ...halfDrops("media")].join("|");
  const HALF_EN_RE = ["half", ...halfDrops("half")].join("|");
  for (const m of matches(new RegExp(`\\b(?:an |one |1 |una |1 )?(?:hour|our) (?:and|an) a (?:${HALF_EN_RE})\\b|\\b(?:una )?(?:hora|ora) y (?:${HALF_ES_RE})\\b|\\b1\\.5 ?(?:hours?|hrs?|horas?|oras?|ours?)\\b`, "g"), folded)) add(m, 90);
  for (const m of matches(new RegExp(`\\b(?:${HALF_EN_RE}) an (?:hour|our)\\b|\\b(?:${HALF_EN_RE}) (?:hour|our)\\b|\\b(?:${HALF_ES_RE}) (?:hora|ora)\\b`, "g"), folded)) add(m, 30);
  for (const m of matches(new RegExp(`\\b(${DUR_NUM})\\s*(?:horas?|oras?) y (?:${HALF_ES_RE})\\b`, "g"), folded)) {
    const n = numberValue(m[1]);
    if (n === null) continue;
    add(m, Math.round(n * 60 + 30));
  }
  for (const m of matches(new RegExp(`\\b(${DUR_NUM})\\s*(?:hours?|ours?) (?:and|an) a (?:${HALF_EN_RE})\\b`, "g"), folded)) {
    const n = numberValue(m[1]);
    if (n === null) continue;
    add(m, Math.round(n * 60 + 30));
  }
  for (const m of matches(new RegExp(`\\b(${DUR_NUM})\\s*(?:hours?|hrs?|horas?|oras?|ours?|h)\\b(?:\\s*(?:and\\s*|y\\s*)?(\\d+)\\s*(?:min|mins|minutes|minutos)\\b)?`, "g"), folded)) {
    const n = numberValue(m[1]);
    if (n === null) continue;
    if (/\b(?:a|las)\s*$/.test(folded.slice(Math.max(0, (m.index ?? 0) - 4), m.index ?? 0)) && /h\b/.test(m[0])) continue;
    add(m, Math.round(n * 60 + Number(m[2] || 0)));
  }
  for (const m of matches(new RegExp(`\\b(${DUR_NUM})(?:\\s*(?:-|to|a|o)\\s*(\\d+))?\\s*(?:min|mins|minutes?|minutos?|minuts?)\\b`, "g"), folded)) {
    const a = numberValue(m[1]);
    if (a === null) continue;
    const b = m[2] ? Number(m[2]) : a;
    add(m, Math.round((a + b) / 2));
  }
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const first = candidates.find((c) => freeOf(candidates.filter((o) => o !== c && o.end - o.start > c.end - c.start), c));
  if (!first) return null;
  return { ...first, mins: Math.min(240, Math.max(5, first.mins)) };
}

/* Round 4 (B4-7): the object list reaches the verdicts people
 * actually write — luck, a point, an idea, a fail, hair, an ordinary
 * day. The guard is word-agnostic (it judges what FOLLOWS the
 * verdict word), so "epic" and "regular", which carried no guard of
 * their own, are covered by the same door. */
const VERDICT_OBJECT_AFTER = /^\s+(?:traffic|pizza|weather|dinner|food|movie|film|room|car|dress|condom|quality|service|hotel|flight|trip|game|show|book|song|view|views|conversation|scenery|sunset|back pain|headache|toothache|news|score|exam|concert|class|grade|grades|luck|points?|ideas?|jobs?|questions?|fails?|failures?|hair|days?|calls?)\b/;
function verdictAboutOtherThing(folded: string, h: Hit) {
  const before = folded.slice(Math.max(0, h.start - 20), h.start);
  const after = folded.slice(h.end, h.end + 24);
  const word = folded.slice(h.start, h.end);
  if ((word === "good" || word.startsWith("good ")) && /^\s+(?:night|morning|afternoon)\b/.test(after)) return true;
  if (VERDICT_OBJECT_AFTER.test(after)) return true;
  if (/\bback to\s*$/.test(before)) return true;
  if (/\b(?:looked|looks|looking|se veia?|parec\w+|lucia)\s*$/.test(before)) return true;
  return false;
}

const COUNT_WORDS: [RegExp, number][] = [
  [/\b(?:once|one time|una vez|1 vez|un round|one round|una ronda)\b/g, 1],
  [/\b(?:a couple (?:of )?times|un par de (?:veces|rounds|rondas)|two veces|dos (?:times|rounds))\b/g, 2],
  [/\b(?:three veces|tres (?:times|rounds))\b/g, 3],
  [/\b(?:four veces|cuatro (?:times|rounds))\b/g, 4],
  [/\b(?:twice|two times|two rounds|both times|dos veces|dos rondas|2 rounds|2 rondas|ambas veces|las dos veces)\b/g, 2],
  [/\b(?:thrice|three times|three rounds|tres veces|tres rondas|3 rounds|3 rondas)\b/g, 3],
  [/\b(?:four times|four rounds|cuatro veces|cuatro rondas)\b/g, 4],
  [/\b(?:five times|cinco veces)\b/g, 5],
  [/\b(?:six times|seis veces)\b/g, 6],
];
const AGAIN = /\b(?:round (?:two|2)|second round|another round|one more round|(?:did it|do it|went at it|had sex|made love|fucked|we went) again|again (?:later|after|that night|in the morning|(?:the )?(?:next|following) (?:day|morning|night|afternoon))|otra ronda|segunda ronda|lo hicimos (?:otra vez|de nuevo)|otra vez mas tarde|una vez mas|volvimos a hacerlo|volvimos a hacer|lo volvimos a hacer|repetimos|lo repetimos|(?:otra vez|de nuevo) (?:al dia siguiente|el dia siguiente|a la manana siguiente|la manana siguiente|al otro dia|en la manana|por la manana))\b/g;
/** "again at 1am" / "otra vez a las 2": a second round at a stated time. */
const AGAIN_AT = /\b(?:again|otra vez|de nuevo)\s+(?:at|around|a las?|como a las?|sobre las?)\s+\d/g;

/** "The second time was…" / "la segunda vez fue…": the encounter had at least that many rounds. Not "for the second time" / "por segunda vez" / "the second time we met". */
const ORDINAL_ROUND = /\b(?:(?:the|our|my|that|a|el|la|su|mi|nuestra)\s+)?(second|2nd|third|3rd|fourth|4th|segunda|segundo|tercera|tercer|tercero|cuarta|cuarto|2da|2a|3ra|3a)\s+(?:time|round|one|go|vez|ronda|round)\b|\b(?:round|ronda)\s+(?:two|three|four|dos|tres|cuatro|[234])\b/g;
const ORDINAL_VALUE: Record<string, number> = { second: 2, "2nd": 2, segunda: 2, segundo: 2, "2da": 2, "2a": 2, third: 3, "3rd": 3, tercera: 3, tercer: 3, tercero: 3, "3ra": 3, "3a": 3, fourth: 4, "4th": 4, cuarta: 4, cuarto: 4, two: 2, three: 3, four: 4, dos: 2, tres: 3, cuatro: 4, "2": 2, "3": 3, "4": 4 };

function ordinalRounds(folded: string, blocked: Span[]) {
  let n = 0;
  const spans: Span[] = [];
  for (const m of matches(ORDINAL_ROUND, folded)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    if (!freeOf(blocked, { start, end })) continue;
    const before = folded.slice(Math.max(0, start - 10), start);
    const after = folded.slice(end, end + 24);
    if (/\b(?:for|por)\s*$/.test(before)) continue;
    // A round OF something else — the fight, the match, the menu —
    // belongs to that event, not to the encounter (Round 2).
    // Round 4 (B4-4): the rest of life's rounds join — applause,
    // golf, appetizers, interviews.
    if (/^\s*(?:of|de|del)\s+(?:the\s+|la\s+|el\s+)?(?:\w+\s+)?(?:fight|match|game|partido|pelea|combate|juego|tournament|torneo|playoffs|championship|campeonato|league|liga|season|temporada|applause|aplausos|golf|appetizers|aperitivos|interviews|entrevistas|desserts|postres|chemo|quimioterapia|negotiations|negociaciones|antibiotics|antibioticos)\b/.test(after)) continue;
    // A "second time AT" an appointment is that appointment's count
    // (Round 4, B4-4): the guard used to ask only what followed the
    // ordinal, never what the time was spent at.
    if (/^\s*(?:at|en|a)\s+(?:the\s+|la\s+|el\s+)?(?:dentist|dentista|doctor|medico|school|escuela|gym|gimnasio|clinic|clinica|hospital|church|iglesia)\b/.test(after)) continue;
    /* The same appointment reached by GOING (Round 5, B5-4): "my
     * second time going to the dentist this year" is the dentist's
     * count — the adjacency the at-guard demanded was one word too
     * strict. */
    if (/^\s*going to\s+(?:the\s+|la\s+|el\s+)?(?:dentist|dentista|doctor|medico|school|escuela|gym|gimnasio|clinic|clinica|hospital|work|trabajo|church|iglesia)\b/.test(after)) continue;
    if (/^\s*(?:on|en)\s+(?:the\s+|la\s+|el\s+)?(?:menu|list|page|carta|table|mesa)\b/.test(after)) continue;
    if (/^\s*(?:(?:that|que)\s+)?(?:we|i|she|he|they|ever|in|this|that|que|nos|lo|la|me|en|this year|este)\b/.test(after) && !/^\s*(?:was|fue|felt|se sintio|estuvo|lasted|duro)\b/.test(after)) continue;
    const key = (m[1] ?? m[0].split(/\s+/).pop() ?? "").trim();
    const value = ORDINAL_VALUE[key] ?? 0;
    if (!value) continue;
    spans.push({ start, end });
    n = Math.max(n, value);
  }
  return { n, spans };
}

/* A sentence that talks about something else — a pregnancy test, a
 * third person, a meal — never lends its numbers to the encounter
 * (RT-V2 B1, RT-V2M M8). A meal sentence that also carries the
 * encounter (its place, its method, its verb) is the encounter's own. */
/* Round 3 (B3-4): determiner × relation, the same construction the
 * pregnancy reader adopted — the phrase list ended at the mother and
 * the sister while the aunt, the daughter and the parents lent their
 * counts, their rounds and their aftermath freely. One vocabulary,
 * every foreign-subject door (counts, the multi rule's feelings,
 * the phantom filter's aftermath). */
/* Round 4 (B4-1): the vocabulary is kinship.ts's — the same
 * determiners and relations the pregnancy reader judges by. This
 * list claimed to be that table and stopped short of grandma,
 * colleague, the suegra and "our/nuestra" itself; family phone
 * calls lent their counts to the encounter. `parents|padres` and
 * the team phrases ride along: a plural subject with no singular
 * relation word. */
/* Round 6 (BT-B): the determiner arm alone left the bare subject
 * standing: "Mom had an amazing time" opened its sentence with no
 * determiner, so the verdict loop scored HER night on the
 * encounter. A sentence that OPENS with a bare relation or title
 * is that person's sentence — the same clause-initial arm the
 * pregnancy doors carry. */
const FOREIGN_SUBJECT = new RegExp(`\\b(?:(?:${DETERMINERS_SRC})\\s+(?:${RELATIONS_SRC}|parents|padres)\\b|the team|el equipo)\\b|^\\s*(?:${RELATIONS_SRC}|${TITLES.join("|")})\\b`);
const FOREIGN_FOOD = /\b(eaten|ate|eating|dinner|lunch|breakfast|brunch|comimos|cenamos|almorzamos|comiendo|cenando|comer|comida|restaurant|restaurante)\b/;
const ENCOUNTER_SIGNAL = /\b(condom|condon|pill|pastilla|hotel|motel|bed|cama|shower|ducha|car|carro|couch|sofa|sex|sexo|love|hicimos|fuimos|tuvimos|did it|made love|hooked up|solo|alone)\b/;
const TEST_WORDS = /\b(pregnancy tests?|pruebas? de embarazo|tests? de embarazo)\b/;
/* A count spread over a span of days ("worked 3 times that week") is
 * a week's tally, not this encounter's rounds (Round 2). */
/* Round 4 (B4-2): the past frames join — a tally is reported with
 * "last week / la semana pasada / last month", and those were the
 * unframed ones, so the tally's count landed on the encounter. */
const WEEK_FRAME = /\b(that week|this week|last week|this past week|the past week|the previous week|esa semana|esta semana|la semana pasada|la semana anterior|la semana previa|per week|por semana|that month|this month|last month|the previous month|ese mes|este mes|el mes pasado|el mes anterior|per month|por mes|that year|this year|last year|ese ano|este ano|el ano pasado)\b/;

function sentenceSpans(folded: string): Span[] {
  const out: Span[] = [];
  for (const m of folded.matchAll(/[^.!?;\n]+[.!?;\n]*/g)) out.push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  return out;
}

/* A phone call's tally is not the encounter's (Round 5, H2
 * lead 1, convicted at the cure wave): "llame tres veces hace
 * una semana" carried no encounter signal at all, yet the
 * anchor door minted a past-dated entry wearing count 3 —
 * calls are not rounds, in either language. */
const CALL_EVENT = /\b(?:llam(?:e|o|aron|aba|ando|aste)|called|phoned|llamadas?|phone calls?)\b/;
const CALL_VERB = /\b(?:llam(?:e|o|aron|aba|ando|aste)|called|phoned)\b/;
/* Round 6 (BT-C): two seams in the call law. (1) A PLACE signal
 * rescued the tally — "she called three times from the car" let
 * the car stand as encounter evidence, but a place is the call's
 * circumstance, not the encounter's act: only ACT signals rescue
 * a call tally now. (2) The noun arm poisoned the encounter's own
 * sentence — "una llamada nos interrumpio" made the encounter
 * foreign to itself and refused its stated count. A call named by
 * noun alone is an event of its own only when the encounter does
 * not anchor the sentence; inside the encounter's sentence it is
 * an aside. */
const ENCOUNTER_ACT = /\b(condom|condon|pill|pastilla|sex|sexo|love|hicimos|fuimos|tuvimos|did it|made love|hooked up|solo|alone)\b/;
const ENCOUNTER_ANCHOR = new RegExp(`(?:${ENCOUNTER_ACT.source})|\\b(?:con|with)\\s+[a-z]+\\b`);
function foreignSentence(sentence: string) {
  if (TEST_WORDS.test(sentence) || FOREIGN_SUBJECT.test(sentence)) return true;
  if (CALL_VERB.test(sentence) && !ENCOUNTER_ACT.test(sentence)) return true;
  if (!CALL_VERB.test(sentence) && CALL_EVENT.test(sentence) && !ENCOUNTER_ANCHOR.test(sentence)) return true;
  if (WEEK_FRAME.test(sentence) && !ENCOUNTER_SIGNAL.test(sentence)) return true;
  return FOREIGN_FOOD.test(sentence) && !ENCOUNTER_SIGNAL.test(sentence);
}

/* An again/second-round phrase raises the count only when its own
 * sentence says the round HAPPENED — not when it was denied, nearly
 * happened, wanted, planned, or slept through (RT-V2 B2, RT-V2M M15). */
const UNHAPPENED = /\b(never|didn'?t|did not|couldn'?t|could not|was no|there was no|no hubo|almost|casi|nearly|wanted|queria|quiso|quisimos|were going to|was going to|going to|ibamos a|pensamos|planned|too tired|cansad\w+|agotad\w+|fell asleep|se durmio|nos dormimos|quedamos dormidos|no pudimos|no se pudo|weren'?t able|were not able|wasn'?t able|was not able|not able to)\b/;
function roundHappened(folded: string, start: number, end: number) {
  const from = Math.max(folded.lastIndexOf(".", start - 1), folded.lastIndexOf(";", start - 1), folded.lastIndexOf("\n", start - 1), folded.lastIndexOf("!", start - 1), folded.lastIndexOf("?", start - 1)) + 1;
  const rest = folded.slice(end);
  const nextStop = rest.search(/[.!?;\n]/);
  const segment = folded.slice(from, nextStop < 0 ? folded.length : end + nextStop);
  return !UNHAPPENED.test(segment);
}

const COUNT_NUMBER_RE = (() => {
  const words = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length).map((w) => escapeRe(w).replace(/\s+/g, "\\s+"));
  return new RegExp(`\\b(${words.join("|")}|\\d{1,3})\\s*(times|veces|rounds|rondas)\\b`, "g");
})();

function findCount(folded: string, blocked: Span[]): { n: number; spans: Span[]; again: boolean; zero: boolean } {
  const spans: Span[] = [];
  let n = 0;
  let zero = false;
  const sentences = sentenceSpans(folded);
  const foreign = (at: number) => {
    const s = sentences.find((x) => at >= x.start && at < x.end);
    return s ? foreignSentence(folded.slice(s.start, s.end)) : false;
  };
  // A self-correction replaces, never competes: everything counted
  // before the last "no wait" / "mejor dicho" is the discarded draft
  // (RT-V2 B1). "I mean" joins them only when it truly corrects —
  // a count on both sides of it; as bare filler it discards nothing
  // (Round 2: "three times, I mean, twice" filed three).
  let correctionAt = -1;
  for (const m of matches(/\b(?:no wait|mejor dicho|correction)\b/g, folded)) correctionAt = m.index ?? 0;
  const COUNTISH = /\b\d+\s*(?:times|veces|rounds|rondas)\b|\b(?:once|twice|thrice|una vez|dos veces|tres veces|cuatro veces|cinco veces|two times|three times|four times|five times|two rounds|three rounds)\b/;
  /* "actually" and "perdón" correct under the same two-sided law as
   * "i mean" (Round 3, B3-7): the two readers' correction inventories
   * had diverged, and the discarded count won by max here.
   * Round 4 (B4-3): the inventory is kinship.ts's CORRECTION_SRC —
   * "sorry", "digo" and the bare "wait" correct here too, under the
   * same two-sided law (a count on both sides), so filler uses
   * ("wait for me", "sorry I'm late") discard nothing.
   * Round 5 (B5-8): "en realidad" joins the two-sided family — it
   * sat in the unconditional list above, so a TRAILING "en
   * realidad" ("tres veces en realidad", pure emphasis, nothing
   * after it) discarded the only count the words stated. A marker
   * corrects only when a count follows it; the pregnancy reader's
   * survivor logic has always judged it so. */
  for (const m of matches(new RegExp(`\\b(?:i mean|actually|perdon|sorry|digo|wait|lo siento|en realidad)\\b`, "g"), folded)) {
    const at = m.index ?? 0;
    if (COUNTISH.test(folded.slice(0, at)) && COUNTISH.test(folded.slice(at + m[0].length))) correctionAt = Math.max(correctionAt, at);
  }
  const usable = (span: Span) => freeOf(blocked, span) && !foreign(span.start) && span.start > correctionAt;
  // Rounds of drinks are a bar's rounds, not the encounter's: a
  // rounds/rondas count governed by a drink noun lends nothing
  // (Round 2).
  const foreignRound = (span: Span) => /(?:round|ronda|rounds|rondas)$/.test(folded.slice(span.start, span.end)) &&
    /^\s+(?:of|de)\s+(?:drinks?|tragos?|bebidas?|cervezas?|beers?|shots?|copas?|vino|wine|whiskey|tequila|ron|applause|aplausos|golf|appetizers|aperitivos|interviews|entrevistas|chemo|quimioterapia|negotiations|negociaciones|antibiotics|antibioticos)\b/.test(folded.slice(span.end, span.end + 20));
  for (const m of matches(/\b(\d{1,3})\s*(?:times|veces|x|rounds|rondas)\b|\bx\s?(\d)\b/g, folded)) {
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
    if (!freeOf(blocked, span) || foreign(span.start) || foreignRound(span)) continue;
    spans.push(span);
    const value = Number(m[1] || m[2]);
    if (span.start <= correctionAt) continue;
    if (value === 0) zero = true;
    n = Math.max(n, value);
  }
  for (const [re, value] of COUNT_WORDS) {
    for (const m of matches(re, folded)) {
      const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
      if (!freeOf(blocked, span) || !freeOf(spans, span) || !usable(span) || foreignRound(span)) continue;
      // "una vez" inside "una vez mas" is the again-rule's job
      if (/^\s*mas\b/.test(folded.slice(span.end, span.end + 5))) continue;
      spans.push(span);
      n = Math.max(n, value);
    }
  }
  // The general number path: any number word the lexicon knows, in
  // either language, with any count unit — "eleven times", "five
  // rounds", "once veces" (RT-V2 B6).
  for (const m of matches(COUNT_NUMBER_RE, folded)) {
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
    if (!freeOf(blocked, span) || !freeOf(spans, span) || !usable(span) || foreignRound(span)) continue;
    spans.push(span);
    const value = /^\d+$/.test(m[1]) ? Number(m[1]) : NUMBER_WORDS[m[1].replace(/\s+/g, " ")] ?? 0;
    if (value === 0) zero = true;
    n = Math.max(n, value);
  }
  // Stated zeroes in words ("cero veces", "zero times") (RT-V2 B7).
  for (const m of matches(/\b(?:cero|zero)\s+(?:veces|times|rounds|rondas)\b/g, folded)) {
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
    if (!freeOf(blocked, span) || foreign(span.start)) continue;
    spans.push(span);
    zero = true;
  }
  // One typo away still counts ("twcie", "trhee times", "tres vecse").
  for (const m of matches(/[a-z]{4,}/g, folded)) {
    const word = m[0];
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + word.length };
    if (!freeOf(blocked, span) || !freeOf(spans, span) || !usable(span)) continue;
    const tail = folded.slice(span.end, span.end + 14);
    const unit = tail.match(/^\s+(times|veces|rounds|rondas)\b/);
    const fuzzyUnit = tail.match(/^\s+([a-z]{4,})\b/);
    let value = 0;
    if (unit) {
      for (const key of Object.keys(NUMBER_WORDS)) {
        if (key.length < 3 || key.includes(" ") || key[0] !== word[0]) continue;
        if (editDistance(word, key) === 1) { value = NUMBER_WORDS[key]; break; }
      }
    } else if (fuzzyUnit && (editDistance(fuzzyUnit[1], "times") === 1 || editDistance(fuzzyUnit[1], "veces") === 1)) {
      value = NUMBER_WORDS[word] ?? 0;
      if (value) spans.push({ start: span.end + 1, end: span.end + 1 + fuzzyUnit[1].length });
    } else {
      for (const key of ["once", "twice", "thrice"]) {
        if (key[0] === word[0] && editDistance(word, key) === 1) { value = NUMBER_WORDS[key === "once" ? "one" : key === "twice" ? "two" : "three"]; break; }
      }
    }
    if (value) {
      spans.push(span);
      n = Math.max(n, value);
    }
  }
  /* El espejo del camino difuso (cacería 20): el número
   * corto y exacto con la unidad deformada («dos veses»)
   * no lo miraba nadie, porque el camino difuso parte de
   * la palabra larga y aquí la larga es la unidad. El par
   * se lee anclado en el número, con la unidad a distancia
   * uno de la suya. */
  for (const m of matches(/\b([a-z]+)\s+([a-z]{4,})\b/g, folded)) {
    const value = NUMBER_WORDS[m[1]] ?? 0;
    if (!value) continue;
    if (editDistance(m[2], "veces") !== 1 && editDistance(m[2], "times") !== 1) continue;
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
    if (!freeOf(blocked, span) || !freeOf(spans, span) || !usable(span) || foreignRound(span)) continue;
    spans.push(span);
    n = Math.max(n, value);
  }
  // An ordinal only raises the count when no count was stated ("twice … the second time was…" stays 2).
  const ordinal = ordinalRounds(folded, [...blocked, ...spans]);
  if (ordinal.n) {
    spans.push(...ordinal.spans);
    if (!n) n = ordinal.n;
  }
  // …except an ADDITIVE ordinal after a stated one: "once, and a second
  // time" is the second round being added, not a restatement (M18).
  if (n === 1) {
    const add = folded.match(/\b(?:and|y|then|luego|despues),?\s+(?:a\s+|una\s+)?(?:second|segunda)\s+(?:time|vez|round|ronda)\b/);
    if (add && !foreign(add.index ?? 0)) n = 2;
  }
  // A round phrase governed by another event — "round two of the
  // boxing match", "la segunda ronda del partido", "otra ronda de
  // tragos" — is that event's round, not the encounter's (Round 2).
  const EVENT_AFTER = /^\s*(?:of|de|del)\s+(?:the\s+|la\s+|el\s+)?(?:\w+\s+)?(?:fight|match|game|partido|pelea|combate|juego|tournament|torneo|playoffs|championship|campeonato|league|liga|season|temporada|applause|aplausos|golf|appetizers|aperitivos|interviews|entrevistas|desserts|postres|chemo|quimioterapia|negotiations|negociaciones|antibiotics|antibioticos)\b/;
  const againForeign = (span: Span) => foreignRound(span) || EVENT_AFTER.test(folded.slice(span.end, span.end + 26));
  let again = false;
  for (const m of matches(AGAIN_AT, folded)) {
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length - 1 };
    if (!freeOf(blocked, { start: span.start, end: span.start + 5 })) continue;
    if (!roundHappened(folded, span.start, span.end) || foreign(span.start) || againForeign(span)) continue;
    again = true;
  }
  for (const m of matches(AGAIN, folded)) {
    const span = { start: m.index ?? 0, end: (m.index ?? 0) + m[0].length };
    // "again the next morning": the time-of-day word inside is fine, only the start must be free
    if (!freeOf(blocked, { start: span.start, end: Math.min(span.end, span.start + 5) })) continue;
    if (!roundHappened(folded, span.start, span.end) || foreign(span.start) || againForeign(span)) continue;
    spans.push(span);
    again = true;
  }
  // An explicit total outranks an inferred extra round: "we did it only once … too tired to
  // attempt a second round" is ONE encounter — the second round was mentioned to say it never
  // happened (Oscar's item 37, Nov 9 2026). The guard knows the MEANING
  // now, not one wording: a single time / una única vez say it too (M16).
  if (/\b(?:only|just) (?:once|one (?:time|round))\b|\ba single time\b|\bone single time\b|\buna sola vez\b|\bsolo una vez\b|\buna unica vez\b|\bsolamente una vez\b|\buna vez nada mas\b/.test(folded)) {
    again = false;
    if (n > 1) n = 1;
  }
  return { n: Math.min(12, n), spans, again, zero };
}

type Numeric = Span & { level: number; dim: keyof typeof DIM_WORDS | "overall" };
const DIM_WORDS = {
  intensity: /\b(?:intensity|intensidad)\b/,
  connection: /\b(?:connection|conexion)\b/,
  satisfaction: /\b(?:satisfaction|satisfaccion|pleasure|placer)\b/,
  energy: /\b(?:energy|energia)\b/,
};

function findNumericRatings(folded: string): Numeric[] {
  const out: Numeric[] = [];
  const add = (start: number, end: number, value: number, scale: number) => {
    if (value < 0 || value > scale || scale <= 0) return;
    const level = Math.max(1, Math.min(5, Math.round((value / scale) * 5)));
    const before = folded.slice(Math.max(0, start - 22), start);
    let dim: Numeric["dim"] = "overall";
    for (const [key, re] of Object.entries(DIM_WORDS)) if (re.test(before)) dim = key as Numeric["dim"];
    out.push({ start, end, level, dim });
  };
  for (const m of matches(/(?<![\d/])\b(\d{1,2}(?:[.,]\d)?)\s*(?:\/|out of|de|over|sobre)\s*(10|5)\b(?![\d/])/g, folded)) {
    const value = Number(m[1].replace(",", "."));
    const scale = Number(m[2]);
    // 10/29-style dates are not ratings; only N/10 and N/5 with N within the scale count.
    if (value > scale) continue;
    // A fraction scoring a named thing — "the movie was 10/10" —
    // scores that thing, not the night (Round 2).
    if (/\b(?:movie|film|pelicula|hotel|hotel room|room|cuarto|habitacion|restaurant|restaurante|game|partido|book|libro|dinner|cena|food|comida|show|service|servicio|concert|concierto|flight|vuelo|meal|massage|masaje)\s+(?:was|fue|es|estuvo|era)?\s*$/.test(folded.slice(Math.max(0, (m.index ?? 0) - 26), m.index ?? 0))) continue;
    // A fraction standing after "on" is a date the words state —
    // "we first met back on 10/10" is October 10, not a perfect
    // score (Round 3, B3-3).
    if (/\b(?:on|del|el)\s*$/.test(folded.slice(Math.max(0, (m.index ?? 0) - 12), m.index ?? 0))) continue;
    add(m.index ?? 0, (m.index ?? 0) + m[0].length, value, scale);
  }
  for (const m of matches(/\b([1-5](?:[.,]5)?)\s*(?:stars?|estrellas?|flames?|llamas?|hearts?|corazones)\b/g, folded)) {
    // A five-star hotel is a building's rating, not the night's (RT-V2 B12).
    if (/^\s+(?:hotel|motel|resort|restaurant|room|place|bar|hostel|airbnb)\b/.test(folded.slice((m.index ?? 0) + m[0].length, (m.index ?? 0) + m[0].length + 16))) continue;
    // …and so is a hotel the text GAVE its stars to: "we gave the
    // hotel 5 stars online" rates the hotel (Round 2).
    if (/\b(?:gave|gives|given|rated|le di|le doy)\s+(?:the\s+|a\s+|el\s+|la\s+)?(?:hotel|motel|resort|restaurant|room|place|bar|movie|film|concert|concierto|flight|vuelo|meal|comida)\s*$/.test(folded.slice(Math.max(0, (m.index ?? 0) - 26), m.index ?? 0))) continue;
    add(m.index ?? 0, (m.index ?? 0) + m[0].length, Number(m[1].replace(",", ".")), 5);
  }
  /* «Nota 5» es la forma llana española de decir la nota general,
     y no la oía ninguna regla: el número dicho se perdía y la
     tarjeta tomaba en su lugar la palabra de veredicto que
     anduviera cerca («todo bien» puso un 3 donde el dictado dijo
     5, y la sesión de al lado quedó en 0 con su 3 dicho —
     cacería 13). «Calificación» corre la misma suerte. */
  for (const m of matches(/\b(?:rated?(?: it)?|rating|score|nota|calificacion|le doy|le di|un|a)\s+(10|[1-9])\b(?!\s*(?:\/|de|out|times|veces|min|hours?|horas?|am|pm|:|dias?|days?))/g, folded)) {
    const start = m.index ?? 0;
    if (/^(?:un|a)\b/.test(m[0]) && !/(?:fue|estuvo|es|un|was|were|mejor dicho|i mean|digo|doy|di|give it|gave it|actually|overall|en general|general)\s*$/.test(folded.slice(Math.max(0, start - 24), start)) && !/[,;:]\s*$/.test(folded.slice(Math.max(0, start - 24), start)) && folded.slice(0, start).trim() !== "") continue;
    // A bare digit reads on the house scale when it fits it: the app
    // stores 1–5, so «fue un 5» is a five, not a five out of ten.
    // Digits above the house scale can only be tens («le doy un 8»).
    const value = Number(m[1]);
    add(start, start + m[0].length, value, value <= 5 ? 5 : 10);
  }
  return out;
}

// ------------------------------------------------------------------ bubbles

function labelRule(kind: Rule["kind"], label: string, prio: number): Rule | null {
  const f = fold(label).trim();
  if (f.length < 2) return null;
  const body = escapeRe(f).replace(/\s+/g, "\\s+");
  return { kind, value: label, prio, re: new RegExp(`(?<![a-z0-9])${body}(?:s|es)?(?![a-z0-9])`, "g") };
}

function editDistance(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

function buildRules(ctx: BatchContext) {
  const bubble: Rule[] = [...METHOD_RULES, ...PROBLEM_RULES, ...POSITION_RULES, ...PLACE_RULES, ...MULTI_RULES];
  for (const place of NAMED_PLACES) {
    bubble.push({ kind: "place", value: place.name, prio: 3, re: new RegExp(place.re.source, "gi") });
  }
  const fuzzy = FUZZY_WORDS.slice();
  const custom: [Rule["kind"], string[] | undefined][] = [
    ["place", ctx.customPlaces],
    ["position", ctx.customPositions],
    ["problem", ctx.customProblems],
  ];
  for (const [kind, list] of custom) {
    for (const label of list ?? []) {
      if (!label || !label.trim()) continue;
      const rule = labelRule(kind, label.trim(), 5);
      if (rule) bubble.push(rule);
      const f = fold(label.trim());
      if (!/\s/.test(f) && f.length >= 6) fuzzy.push({ word: f, kind, value: label.trim() });
    }
  }
  const feeling: Rule[] = [...RATING_RULES, ...OVERALL_RULES, ...MULTI_RULES];
  return { bubble, feeling, fuzzy };
}

function runRules(rules: Rule[], folded: string, blocked: Span[]): Hit[] {
  const all: Hit[] = [];
  for (const rule of rules) {
    for (const m of matches(rule.re, folded)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (!freeOf(blocked, { start, end })) continue;
      all.push({ start, end, rule, negated: false });
    }
  }
  all.sort((a, b) => (b.rule.prio ?? 0) - (a.rule.prio ?? 0) || b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: Hit[] = [];
  for (const hit of all) {
    if (!freeOf(kept, hit)) continue;
    kept.push(hit);
  }
  for (const hit of kept) {
    if (!hit.rule.selfNeg && hit.rule.kind !== "block" && hit.rule.kind !== "multi") hit.negated = negatedAt(folded, hit.start, hit.end);
  }
  return kept.sort((a, b) => a.start - b.start);
}

function fuzzyHits(folded: string, fuzzy: ReturnType<typeof buildRules>["fuzzy"], taken: Span[]): Hit[] {
  const hits: Hit[] = [];
  for (const m of matches(/[a-z]{5,}/g, folded)) {
    const word = m[0];
    const start = m.index ?? 0;
    const span = { start, end: start + word.length };
    if (!freeOf(taken, span) || FUZZY_STOP.has(word)) continue;
    let best: (typeof fuzzy)[number] | null = null;
    let bestD = 9;
    for (const item of fuzzy) {
      if (item.word[0] !== word[0] || Math.abs(item.word.length - word.length) > 2) continue;
      const limit = item.word.length >= 9 ? 2 : item.word.length >= 6 ? 1 : 0;
      if (!limit) continue;
      const d = editDistance(word, item.word);
      if (d > 0 && d <= limit && d < bestD) {
        best = item;
        bestD = d;
      }
    }
    if (!best) continue;
    const rule: Rule = { kind: best.kind, value: best.value, dim: best.dim, level: best.level, re: /$^/ };
    hits.push({ ...span, rule, negated: negatedAt(folded, span.start, span.end) });
  }
  return hits;
}

// ------------------------------------------------------------------ partner

/** A solo moment, said in the text. Bare "solo"/"alone" brand the
 * encounter wherever they stand as its marker — "solo night", "alone
 * at the cabin", "solo en el hotel" (RT-V2M M26) — except the phrases
 * where the word does another job ("solo una vez" is a count, "solo
 * con…" is company, "solo quiero…" is "I only want"). Whether the
 * brand survives company elsewhere in the entry is judged in
 * readEntry, inside the marker's own clause (RT-V2 B10, RT-V2M M27). */
const SOLO_STRONG = /\b(?:masturbat\w*|masturb\w*|jerk(?:ed|ing)? off|jack(?:ed|ing)? off|by myself|on my own|just me|solo (?:session|moment|time)|me toque|me hice una paja|una paja|por mi cuenta|yo sol[oa]|a solas|solit[oa]|en solitario|momento en solitario)\b/;
const SOLO_RE = /\b(?:masturbat\w*|masturb\w*|jerk(?:ed|ing)? off|jack(?:ed|ing)? off|by myself|on my own|just me|solo (?:session|moment|time)|me toque|me hice una paja|una paja|por mi cuenta|yo sol[oa]|a solas|solit[oa]|en solitario|momento en solitario)\b|(?<!guitar |guitarra |piano |violin |bateria |saxo |trompeta |flauta )\bsol[oa]\b(?!\s*(?:una vez|un rato|un momento|un poco|una noche|esta noche|esta manana|esta tarde|ese dia|esa noche|hoy|ayer|anoche|con\b|quiero|queria|fue\b|era\b|para\b|porque\b|eso\b|pienso|piensa|pensaba|pensando|creo|cree|creia|dije|dijo|dice|digo|decia|comento|comentaba|comenta|comentando|hablo|habla|de (?:guitarra|piano|violin|bateria|saxo|trompeta|flauta)))|\balone\b/;
const WE_RE = /\b(?:we|us|our|together|nosotros|juntos|lo hicimos|hicimos|fuimos|estuvimos)\b/;
/** Another person taking part, named or not: in a first-person encounter log, a she/her/he/him
 * on stage IS the partner ("she stimulated me", "I made her finish"). Solo is a conclusion of
 * absence — a solo marker only brands the encounter when nobody else appears in it at all.
 * A preliminary solo act ("I masturbated before, at home") never outvotes the encounter itself,
 * and with no solo reading the batch partner applies, as the batch promises. */
const PARTNER_SIGNS = /\b(?:she|her|he|him|ella)\b/;

const NAME_STOP = new Set(
  (
    "the a an my her his him our their your me us it this that el la los las un una mi su sus tu nosotros ella el ellos condom condon lube lubricante protection proteccion nothing nada " +
    // "solo" is the alone/only adverb, never a discovered name: a
    // partnerless "solo dos veces" used to invent a partner called
    // Solo (Round 2). A SAVED partner named Solo still matches
    // through the saved-name path, which never consults this set.
    // (The parentheses matter: without them .split bound to the
    // second string alone, string + array coerced the array to a
    // comma-joined string, and the set held single characters —
    // the stop list was dead code until Round 2.)
    "solo sola music musica love amor pleasure placer wine vino friends amigos everyone todos " +
    // Count words are not people either: "my parents visited twice"
    // offered the word after the cue — "visited" — as a partner
    // named Twice (Round 3, B3-11).
    "once twice thrice times veces rounds rondas " +
    // Time adverbs and errand objects are not people (Round 4,
    // B4-8): "llego tarde" invented a partner named Tarde, "picked
    // up groceries" one named Groceries, "showed up late" one
    // named Late.
    "tarde temprano late early groceries " +
    // Number words and indefinite pronouns are not people either
    // (Round 5, B5-1): "picked up two pizzas" invented Two,
    // "slept with someone" invented Someone, "con alguien" one
    // named Alguien. A person is a name; these are quantities and
    // placeholders, in both languages.
    "two three four five six seven eight nine ten eleven twelve uno dos tres cuatro cinco seis siete ocho nueve diez " +
    "someone somebody anyone alguien nadie"
  ).split(" "),
);
/* Round 6 (BT-A): the stop list above enumerated the number words
 * by hand and ended at twelve/diez — "thirteen pizzas" and "trece
 * personas" invented saved partners named Thirteen and Trece, and
 * discovered names are SAVED names. The judgment is by
 * construction now: every word the counter itself knows as a
 * number (NUMBER_WORDS, teens included since this wave) is in the
 * stop set, so no count word in either language can ever be
 * offered as a person. */
for (const w of Object.keys(NUMBER_WORDS)) NAME_STOP.add(w);

/* The discovery cue set: PARTNER_CUE minus the bare arrival verbs.
 * "Llego / vino / showed up" are intransitive — the word after them
 * is an adverb ("tarde", "late"), and the person, when named, stands
 * BEFORE the verb, where ARRIVAL_AFTER already listens (Round 4,
 * B4-8). PARTNER_CUE itself keeps them for scoring saved names. */
const DISCOVERY_CUE = /(?:\b(?:with|con|w\/|junto (?:a|con)|y con|and with|esperando (?:por|a)|esperaba (?:por|a)|espere (?:a|por)|waiting (?:for|on)|waited (?:for|on)|met up with|hooked up with|me vi con|nos vimos con|estuve con|estaba con|slept with|dormi con|visited|visite a|fui a ver a|went to see|picked up|recogi a|pase por)\s+)$/;

/** Words right before a name that say "the person I was with" (English, Spanish, any mix). */
const PARTNER_CUE = /(?:\b(?:with|con|w\/|junto (?:a|con)|y con|and with|esperando (?:por|a)|esperaba (?:por|a)|espere (?:a|por)|waiting (?:for|on)|waited (?:for|on)|met up with|hooked up with|me vi con|nos vimos con|estuve con|estaba con|slept with|dormi con|visited|visite a|fui a ver a|went to see|picked up|recogi a|pase por|came over to|llego|vino|came over|showed up|appeared)\s+)$/;
/** "met Ana 2 years ago", "conocí a Ana hace 2 años", "anniversary with Ana": a remark about the past, not tonight's partner. */
const PAST_REMARK_BEFORE = /\b(?:met|meet|known|conoci a|conoci|conozco a|anniversary (?:with|of)|aniversario (?:con|de)|since i met|desde que conoci a)\s+$/;
const PAST_REMARK_AFTER = /^[^.;!?\n]{0,30}\b(?:ago|hace|years?|anos|meses|months|anniversary|aniversario)\b/;
/** "Lucia came over", "Lucia llegó": a name followed by arrival words. */
const ARRIVAL_AFTER = /^\s+(?:came over|came by|showed up|arrived|got here|llego|vino|paso por|se quedo)\b/;
const NAME_TOKEN = /[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]+(?:\s+[A-ZÁÉÍÓÚÑÜ][a-záéíóúñü]+)?/g;

type PartnerPick = { best: (Span & { name: string }) | null; alts: string[]; unsure: boolean };

function partnerCandidates(text: string, folded: string, partners: string[], bubbleTaken: Span[]) {
  const seen = new Map<string, Span & { name: string; score: number }>();
  const scoreAt = (start: number, end: number) => {
    const before = folded.slice(Math.max(0, start - 30), start);
    const after = folded.slice(end, end + 40);
    let score = 1;
    if (PARTNER_CUE.test(before) || ARRIVAL_AFTER.test(after)) score = 3;
    if (PAST_REMARK_BEFORE.test(before) || (PAST_REMARK_AFTER.test(after) && !PARTNER_CUE.test(before))) score = -1;
    return score;
  };
  const offer = (name: string, start: number, end: number, score: number) => {
    const key = fold(name).trim();
    const prev = seen.get(key);
    if (!prev || score > prev.score) seen.set(key, { start: prev && prev.start < start && prev.score >= score ? prev.start : start, end, name, score });
  };
  // A saved name that is also an ordinary word ("May", "Una") is only
  // the partner when the text capitalises it or a cue carries it —
  // the modal verb and the article are not people (RT-V2 B11).
  const FUNCTION_NAMES = new Set(["may", "una", "un", "uno", "sol", "mar", "el", "la", "los", "las", "mi", "su", "con", "por", "para", "sin", "son", "era", "fue", "paz", "luz", "sal", "fe"]);
  for (const name of partners) {
    const f = fold(name).trim();
    if (f.length < 2) continue;
    const re = new RegExp(`(?<![a-z0-9])${escapeRe(f).replace(/\s+/g, "\\s+")}(?![a-z0-9])`, "g");
    for (const m of matches(re, folded)) {
      const start = m.index ?? 0;
      if (deniedCompanion(folded, start)) continue;
      // A saved name that is also a month ("April", "May") is the
      // month when a temporal preposition governs it — "back in
      // April we laughed" is a date, not a partner (Round 2). A
      // partner cue ("with April") still names the person.
      if (MONTHS[f] !== undefined) {
        const before = folded.slice(Math.max(0, start - 30), start);
        if (!PARTNER_CUE.test(before) && /(?:back in|in|since|until|from|during|last|next|en|de|desde|hasta|after|before|tras)\s*$/.test(before)) continue;
      }
      if (FUNCTION_NAMES.has(f)) {
        const capitalised = /^[A-ZÁÉÍÓÚÑÜ]/.test(text.slice(start, start + 1));
        if (!capitalised && scoreAt(start, start + m[0].length) < 3) continue;
      }
      offer(name, start, start + m[0].length, scoreAt(start, start + m[0].length));
    }
  }
  const savedFound = seen.size > 0;
  // A capitalised name nobody saved yet: only after a partner cue, an arrival, or a "met X" remark.
  for (const m of matches(NAME_TOKEN, text)) {
    const raw = m[0].split(/\s+/)[0];
    const fRaw = fold(raw);
    const start = m.index ?? 0;
    const span = { start, end: start + raw.length };
    if (NAME_STOP.has(fRaw) || fRaw.length < 2 || MONTHS[fRaw] || WEEKDAYS[fRaw] !== undefined) continue;
    if (!freeOf(bubbleTaken, span)) continue;
    const before = folded.slice(Math.max(0, start - 30), start);
    const after = folded.slice(span.end, span.end + 40);
    // A name standing in subject position right after the date, with
    // the encounter on its heels ("Oct 25 Diego twice…", "Diego y yo")
    // is offered too — the cue is the grammar, not a preposition
    // (RT-V2M M28).
    const subject = /^(?:\s*(?:[a-z]{3,9}\.?\s+\d{1,2}|\d{1,2}\s+(?:de\s+)?[a-z]{3,9}|\d{1,2}[/.]\d{1,2}(?:[/.]\d{2,4})?)\s*,?\s*)?$/.test(before) &&
      /^\s+(?:twice|once|dos veces|una vez|veces|y yo|and i|and me)\b/.test(after);
    const cued = PARTNER_CUE.test(before) || ARRIVAL_AFTER.test(after) || subject;
    const remark = PAST_REMARK_BEFORE.test(before);
    if (!cued && !remark) continue;
    if (deniedCompanion(folded, span.start)) continue;
    // a nickname or typo of someone already saved ("Sofi" → Sofía, "Ana" ← "Anna")
    // El error de dictado se mide también contra el primer nombre:
    // contra el nombre entero guardado («Marina Simulada») la
    // distancia de «mariba» nunca llega, y el dictado creaba una
    // persona nueva en vez de caer en la conocida (cacería 6).
    const known = partners.find((name) => {
      const f = fold(name).trim();
      const first = f.split(/\s+/)[0];
      return (fRaw.length >= 3 && (f.startsWith(fRaw) || first.startsWith(fRaw))) || (fRaw.length >= 4 && (editDistance(fRaw, f) <= 1 || editDistance(fRaw, first) <= 1));
    });
    offer(known ?? raw, span.start, span.end, scoreAt(span.start, span.end));
  }
  // A cued name in any case: everything else in the reader is folded,
  // so "with diego" and "WITH DIEGO" name the partner too — the cue
  // does the disambiguating the capital letter used to do (RT-V2 B14).
  // Only when no saved partner appears at all: with one present, a
  // cued common word ("with candles") is not a rival candidate.
  const CUE_G = new RegExp(DISCOVERY_CUE.source.replace(/\$$/, ""), "g");
  const anyCandidate = seen.size > 0;
  for (const m of matches(CUE_G, folded)) {
    if (savedFound) break;
    const at = (m.index ?? 0) + m[0].length;
    const tok = text.slice(at).match(/^[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+/);
    if (!tok) continue;
    const raw = tok[0];
    const fRaw = fold(raw);
    if (NAME_STOP.has(fRaw) || fRaw.length < 2 || MONTHS[fRaw] || WEEKDAYS[fRaw] !== undefined) continue;
    // A lowercase cued word only names someone when the text offers
    // no capitalised candidate at all (the all-lowercase log line);
    // beside a real candidate it is a common word ("with candles").
    if (anyCandidate && !/^[A-ZÁÉÍÓÚÑÜ]/.test(raw)) continue;
    const span = { start: at, end: at + raw.length };
    if (!freeOf(bubbleTaken, span)) continue;
    if (deniedCompanion(folded, span.start)) continue;
    const known = partners.find((name) => {
      const f = fold(name).trim();
      const first = f.split(/\s+/)[0];
      return (fRaw.length >= 3 && (f.startsWith(fRaw) || first.startsWith(fRaw))) || (fRaw.length >= 4 && (editDistance(fRaw, f) <= 1 || editDistance(fRaw, first) <= 1));
    });
    offer(known ?? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase(), span.start, span.end, 2);
  }
  // Subject position in any case, when nothing saved and nothing
  // capitalised was found: "oct 25 diego twice…" (RT-V2 B14).
  if (!savedFound && !anyCandidate) {
    const lead = folded.match(/^\s*(?:[a-z]{3,9}\.?\s+\d{1,2}|\d{1,2}\s+(?:de\s+)?[a-z]{3,9}|\d{1,2}[/.]\d{1,2}(?:[/.]\d{2,4})?)?\s*,?\s*([a-z]+)/);
    if (lead) {
      const at = (lead.index ?? 0) + lead[0].length - lead[1].length;
      const raw = text.slice(at, at + lead[1].length);
      const fRaw = fold(raw);
      const after = folded.slice(at + lead[1].length, at + lead[1].length + 24);
      if (!NAME_STOP.has(fRaw) && fRaw.length >= 2 && !MONTHS[fRaw] && WEEKDAYS[fRaw] === undefined &&
        /^\s+(?:twice|once|dos veces|una vez|veces|y yo|and i|and me)\b/.test(after) && freeOf(bubbleTaken, { start: at, end: at + raw.length })) {
        offer(raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase(), at, at + raw.length, 2);
      }
    }
  }
  return [...seen.values()].sort((a, b) => b.score - a.score || a.start - b.start);
}

/**
 * Who the encounter was with. Several names can appear ("I met Ana 2 years ago… esperando por Lucia"):
 * a name after a partner cue beats a plain mention, which beats a "met X … ago" remark. When two names are
 * equally likely the best is still picked, never dropped, and `unsure` asks the preview to flag it.
 */
function pickPartner(text: string, folded: string, partners: string[], bubbleTaken: Span[]): PartnerPick {
  const list = partnerCandidates(text, folded, partners, bubbleTaken);
  if (!list.length) return { best: null, alts: [], unsure: false };
  const [top, second] = list;
  const unsure = Boolean(second && second.score >= top.score - 1) || top.score < 0;
  return { best: { start: top.start, end: top.end, name: top.name }, alts: list.slice(1).map((c) => c.name), unsure };
}

function findPartner(text: string, folded: string, partners: string[], bubbleTaken: Span[]): (Span & { name: string }) | null {
  return pickPartner(text, folded, partners, bubbleTaken).best;
}

// ------------------------------------------------------------------ notes

function remainder(text: string, folded: string, taken: Span[]) {
  const mask = folded.split("");
  for (const span of taken) for (let i = span.start; i < span.end; i += 1) mask[i] = " ";
  const masked = mask.join("");
  const pieces: { text: string; delim: string; keep: boolean }[] = [];
  const re = /([^,;.!?\n]+)([,;.!?\n]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (!m[0]) {
      re.lastIndex += 1;
      continue;
    }
    const start = m.index;
    const end = start + m[1].length;
    const words = masked.slice(start, end).split(/[^a-z']+/).filter((w) => w.length >= 2);
    const keep = words.some((w) => !FILLER.has(w.replace(/'/g, "")) && !FILLER.has(w));
    pieces.push({ text: m[1].trim().replace(/^[()\s]+|[()\s]+$/g, (s) => (s.includes("(") && !m![1].includes(")") ? "" : s.trim())), delim: m[2], keep });
  }
  let out = "";
  for (const piece of pieces) {
    const enders = /[.!?;\n]/.test(piece.delim);
    if (piece.keep && piece.text) {
      const clean = piece.text.replace(/\s+/g, " ").replace(/^[\s(]*\)|\(\s*$/g, "").trim();
      if (!clean) continue;
      const atStart = out === "" || /[.!?]\s$/.test(out);
      out += (atStart ? clean.charAt(0).toUpperCase() + clean.slice(1) : clean);
      const d = piece.delim.replace(/\n/g, "").trim();
      out += enders ? `${(d.match(/[.!?]/) || ["."])[0]} ` : ", ";
    } else if (enders && out.endsWith(", ")) {
      out = `${out.slice(0, -2)}. `;
    }
  }
  return out
    .replace(/,\s*$/, "")
    .replace(/\s+([,.!?])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Words of story (letters, either language) in a piece of text. */
function storyWords(text: string) {
  return text.split(/\s+/).filter((w) => /[a-záéíóúñü]{2,}/i.test(w)).length;
}

/** Words that carry no story once the captured fields are masked: connectors and count words. */
const ECHO_RESIDUE = new Set("once twice thrice plus all place lugar".split(" "));

/**
 * Oscar's echo rule (Nov 9 2026): what the reader captured as structured data is not restated in
 * the note. It began with the contraceptive method ("Pull out and pill.", "(Twice) Condom plus
 * pill.") and extends to the date and the place ("August 20th at Mi Tierra place."): a note
 * sentence that says nothing else comes out. Whole sentences only, and only the CAPTURED mention
 * is masked — a different date, a different place, or a method the reader did not turn into a
 * bubble keeps its sentence (that is the ambiguity he excepted, and nothing is lost). A sentence
 * carrying any story word — above all a description of the place beyond its name — stays word
 * for word.
 */
function dropEchoes(note: string, rules: ReturnType<typeof buildRules>, entry: BatchEntry, now: Date, state: YearState) {
  if (!note) return note;
  const fieldRules = rules.bubble.filter((rule) => rule.kind === "method" || rule.kind === "place");
  const onlyEcho = (segment: string) => {
    const folded = fold(segment);
    const spans: Span[] = [];
    for (const anchor of findAnchors(folded, now, state, [])) {
      if (anchor.date === entry.date) spans.push(anchor);
    }
    for (const hit of runRules(fieldRules, folded, [])) {
      if (hit.negated) continue;
      if (hit.rule.kind === "place" && hit.rule.value !== entry.place) continue;
      spans.push(hit);
    }
    if (!spans.length) return false;
    const mask = folded.split("");
    for (const span of spans) for (let i = span.start; i < span.end; i += 1) mask[i] = " ";
    const words = mask.join("").split(/[^a-z0-9']+/).filter((w) => w.length >= 2);
    return words.every((w) => FILLER.has(w.replace(/'/g, "")) || FILLER.has(w) || ECHO_RESIDUE.has(w));
  };
  return sentences(note).filter((segment) => !onlyEcho(segment)).join(" ").replace(/\s{2,}/g, " ").trim();
}

/** From this many words on, an entry is a diary paragraph: its note keeps the whole text, word for word. */
export const NARRATIVE_WORDS = 18;

/**
 * The note for one encounter. A short tag-like entry keeps only what was not turned into fields
 * ("Oct 28 bedroom, condom" → nothing left over). A real paragraph keeps the whole original text, since
 * the fields only summarise it. Never empty when the reader could not use a word of the text.
 */
function noteFor(text: string, rest: string) {
  const whole = text.replace(/\s+/g, " ").trim();
  if (storyWords(whole) >= NARRATIVE_WORDS) return whole;
  return rest;
}

// ------------------------------------------------------------------ reading one entry

const NEXT_DAY = /\b(?:the )?(?:next|following) (?:day|morning|afternoon|night)\b|\bal dia siguiente\b|\bel dia siguiente\b|\ba la manana siguiente\b|\bla manana siguiente\b|\bal otro dia\b/g;

function readEntry(text: string, title: string, now: Date, ctx: BatchContext, state: YearState, rules: ReturnType<typeof buildRules>): BatchEntry {
  const folded = fold(text);
  const taken: Span[] = [];

  const numeric = findNumericRatings(folded);
  taken.push(...numeric);
  const anchors = findAnchors(folded, now, state, taken);
  taken.push(...anchors);
  const duration = findDuration(folded, taken);
  if (duration) taken.push(duration);
  // "the next morning" says when the last round was, not when the encounter started.
  const nextPhrases = [...matches(NEXT_DAY, folded)].map((m) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
  const times = findTimes(folded, [...numeric, ...(duration ? [duration] : []), ...anchors.filter((a) => a.stated === "explicit")])
    .filter((t) => t.exact || freeOf(nextPhrases, t));
  taken.push(...times);

  const bubbleHits = runRules(rules.bubble, folded, taken);
  const fuzzy = fuzzyHits(folded, rules.fuzzy, [...taken, ...bubbleHits]);
  /* El lugar deformado dentro de su marco (cacería 23):
   * solo cuando ningún lector encontró lugar, la variante
   * del catálogo en su marco reclama el suyo, y entra como
   * un golpe más para que el «vine de» la juzgue igual. */
  if (![...bubbleHits, ...fuzzy].some((h) => h.rule.kind === "place" && !h.negated)) {
    for (const m of matches(PLACE_VARIANT_RE, folded)) {
      const value = DEFORMED_PLACE.get(m[1]);
      if (!value) continue;
      const end = (m.index ?? 0) + m[0].length;
      const span = { start: end - m[1].length, end };
      if (!freeOf(taken, span) || !freeOf(bubbleHits, span)) continue;
      fuzzy.push({ ...span, rule: { kind: "place", value, re: /$^/ }, negated: negatedAt(folded, span.start, span.end) });
      break;
    }
  }
  const feelingHits = runRules(rules.feeling, folded, [...taken, ...bubbleHits.filter((h) => h.rule.kind !== "multi")]);
  const multi = bubbleHits.filter((h) => h.rule.kind === "multi");
  const count = findCount(folded, [...taken, ...multi]);
  taken.push(...count.spans);
  const nextSpans = [...matches(NEXT_DAY, folded)].map((m) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
  taken.push(...nextSpans);

  const positive = (kind: Rule["kind"]) => [...bubbleHits, ...fuzzy].filter((h) => h.rule.kind === kind && !h.negated).sort((a, b) => a.start - b.start);
  const unique = (list: string[]) => list.filter((v, i) => list.indexOf(v) === i);

  // "after a long day at work … ya en el cuarto": a place you came from is not where it happened.
  const placeHits = positive("place");
  const cameFrom = (h: Hit) => {
    const clause = clauseBefore(folded, h.start).slice(-48);
    // A place word naming an event ("the office party") is where the
    // evening started, not where it happened (RT-V2M M24).
    if (/^\s+(?:party|fiesta)\b/.test(folded.slice(h.end, h.end + 10))) return true;
    // A meeting point is a came-from too: "met at the office, then
    // the hotel" happened at the hotel (Round 2).
    /* "Day" alone no longer governs (Round 4, B4-15): "that day at
     * the cabin" sets the scene ON that day — the cabin is where it
     * happened. A SPENT day governs: "after a long day at the
     * office", "a rough day at work" — the day is over and the
     * place is where it was spent. */
    const spentDay = /\b(?:after|despues de|tras)\b[^.;]{0,24}\b(?:day|dia)\b/.test(clause) ||
      /\b(?:long|rough|hard|busy|tough|whole|largo|larga|duro|dura)\s+(?:day|dia)\b/.test(clause);
    /* A temporal "after" names WHEN, not where-from (Round 5,
     * B5-6): "after dinner at the hotel" and "after work we went
     * to the cabin" lost their scenes to the bare governor, though
     * dinner and work are times, not places departed. The phrase
     * lifts out before the governors judge; a spent day still
     * governs through spentDay above, and a meeting point through
     * "met". */
    const temporal = clause.replace(/\b(?:after|despues de)\s+(?:dinner|lunch|breakfast|brunch|work|school|class|church|iglesia|misa|templo|cenar|comer|almorzar|la cena|la comida|el almuerzo|el trabajo)\b/g, " ");
    return spentDay || /\b(?:after|despues de|from|back from|coming back from|on the way (?:back )?from|left|leaving|met|meet|meetings?|saw|seen|vimos|vieron|vi|de vuelta de|volviendo de|volvimos de|regrese de|regresamos de|saliendo de|salimos de|shift|turno|jornada)\b/.test(temporal);
  };
  // A place the text only came FROM files no place at all: falling
  // back to it put the encounter at the office after "a rough day at
  // work" (RT-V2M M22). No scene named, no scene filed.
  let placeHit = placeHits.find((h) => !cameFrom(h));
  /* El lugar corregido en su propia cláusula («no fue en el
     hotel, fue en casa»): la corrección reemplaza, no compite —
     el lugar es el que la corrección afirma, leído desde su
     cláusula, y si esa cláusula no nombra ningún lugar del
     catálogo, el primer lugar queda borrado, no guardado
     (cacería 13: la sesión quedó en el hotel que el dictado
     mismo desdijo). */
  const placeCorr = /\bno (?:fue|era|es|estuvo) en\s+(?:el\s+|la\s+|un\s+|una\s+)?/.exec(folded);
  if (placeCorr) {
    const restAt = placeCorr.index + placeCorr[0].length;
    const affirm = /\b(?:fue|era|es) en\s+(?:el\s+|la\s+|un\s+|una\s+)?/.exec(folded.slice(restAt));
    if (affirm) {
      const at = restAt + (affirm.index ?? 0) + affirm[0].length;
      placeHit = placeHits.find((h) => h.start >= at - 2 && h.start <= at + 24 && !cameFrom(h));
    } else {
      placeHit = undefined;
    }
  }
  const positions = unique(positive("position").map((h) => h.rule.value));
  let contraception = unique(positive("method").map((h) => h.rule.value));
  if (contraception.length > 1) contraception = contraception.filter((id) => id !== "none");
  const problems = unique(positive("problem").map((h) => h.rule.value));

  const levels = { intensity: 0, connection: 0, satisfaction: 0, energy: 0 };
  let overall = 0;
  /* A feeling that describes the DAY is the day's weather, not the
   * encounter's rating (Round 5, B5-7's root): "fue un dia
   * tranquilo" states how the day went — the substance filter has
   * always refused problems on that basis, but the rating the day
   * word carried ("tranquilo" → energy) survived and minted a
   * session out of a quiet day. The frame is a copula + article +
   * day noun standing just before the feeling word. */
  /* Round 6 (BT-D): the frame learns the night and the inverted
   * order. "fue una noche tranquila" is the night's weather in
   * the same grammar, and "el dia fue tranquilo" puts the noun
   * before the copula — both minted sessions out of quiet days. */
  const dayWeather = (at: number) => {
    const before = folded.slice(Math.max(0, at - 36), at);
    return (
      /\b(?:fue|era|es|estuvo|was|were)\s+(?:un|una|a|an)\s+(?:\w+\s+){0,3}?(?:dia|day|noche|night)\s+(?:\w+\s+){0,2}?$/.test(before) ||
      /\b(?:el|la|the)\s+(?:dia|day|noche|night)\s+(?:fue|era|es|estuvo|was|were)\s+(?:muy\s+|tan\s+|so\s+|very\s+)?$/.test(before)
    );
  };
  const feelings = [...feelingHits, ...fuzzy.filter((h) => h.rule.kind === "rating" || h.rule.kind === "overall")].sort((a, b) => a.start - b.start);
  for (const hit of feelings) {
    const rule = hit.rule;
    if ((rule.kind === "rating" || rule.kind === "multi") && rule.dim && rule.level) {
      if (hit.negated) continue;
      if (dayWeather(hit.start)) continue;
      // A multi-orgasm claim inside someone else's sentence — "her
      // sister came twice that week to visit" — is not this
      // encounter's rating (RT-V2M M22).
      if (rule.kind === "multi") {
        const s = sentenceSpans(folded).find((sp) => hit.start >= sp.start && hit.start < sp.end);
        if (s && foreignSentence(folded.slice(s.start, s.end))) continue;
      }
      levels[rule.dim] = Math.max(levels[rule.dim], rule.level);
    }
  }
  // "distant / disconnected" is the weak-connection problem and, unless something warmer was said, connection level 1
  if (!levels.connection && bubbleHits.some((h) => h.rule.value === "connection" && h.rule.kind === "problem" && !h.negated && /distan|disconnect|desconect/.test(folded.slice(h.start, h.end)))) {
    levels.connection = 1;
  }
  for (const hit of feelings) {
    const rule = hit.rule;
    if (rule.kind !== "overall" || !rule.level) continue;
    // A negated verdict is the text declining to score the night; it
    // files nothing. (It used to be flipped into a number — "not
    // amazing" became a two-star night. RT-V2M M31: a field the text
    // speaks against stays empty, like one it never mentions.)
    if (hit.negated) continue;
    // A verdict word aimed at something else — insane traffic, the
    // best pizza, perfect weather, a regular condom, "back to
    // normal", how she looked, a said good night — scores that thing,
    // not the encounter (RT-V2 B12, RT-V2M M23).
    if (verdictAboutOtherThing(folded, hit)) continue;
    /* A verdict inside somebody else's sentence is that person's
     * verdict (Round 5, B5-2): counts, plain ratings and the multi
     * rule all refuse foreign sentences — the overall loop never
     * asked, so "her sister had an amazing time" scored HER night. */
    const vs = sentenceSpans(folded).find((sp) => hit.start >= sp.start && hit.start < sp.end);
    if (vs && foreignSentence(folded.slice(vs.start, vs.end))) continue;
    if (dayWeather(hit.start)) continue;
    overall = rule.level; // the last verdict in the text wins ("meh at first, then amazing")
  }
  for (const n of numeric) {
    if (n.dim === "overall") {
      overall = n.level; // the last numeric verdict wins, like the word rules: a correction restates it
    }
  }
  for (const n of numeric) if (n.dim !== "overall") levels[n.dim] = n.level;

  const pick = pickPartner(text, folded, ctx.partners ?? [], bubbleHits);
  let partner = pick.best;
  /* La pareja corregida entre frases («Estuve con Carmen ayer.
     No, fue con Lucía»): la corrección manda con su último
     veredicto y no compite por puntos con el nombre que
     corrige — el lector de conteos ya juzga así sus
     correcciones, y la pareja quedaba fuera de esa ley
     (cacería 2). La última corrección del texto es la que vale. */
  const partnerCorr = [...matches(/\b(?:no|mejor dicho|bueno|en realidad|digo|actually|no wait)\b[^.;]{0,24}?\b(?:fue|era|es|it was|was)\s+(?:con|with)\s+/g, folded)].pop();
  if (partnerCorr) {
    const from = partnerCorr.index ?? 0;
    const named = findPartner(text.slice(from, from + 64), folded.slice(from, from + 64), ctx.partners ?? [], []);
    if (named) partner = { start: from + named.start, end: from + named.end, name: named.name };
  }
  // Solo is judged inside the marker's own clause: an absent partner
  // named in another clause ("solo, Ana was out of town"), a "we" from
  // a phone call, a "her" that owns a book — none of them were there
  // (RT-V2 B10, RT-V2M M27). Company inside the clause, or a cued
  // partner for the strong forms, still vetoes.
  let solo = false;
  let soloAt = folded.search(SOLO_RE);
  /* "Alone" as a FEELING is loneliness, not a solo act (Round 4,
   * B4-9): "I felt alone all day, exhausted" filed a phantom solo
   * session whose only substance was a problem word. When the match
   * is the bare "alone" governed by a feel verb, it is no marker. */
  if (soloAt >= 0 && folded.slice(soloAt, soloAt + 5) === "alone" &&
    /\b(?:felt|feel|feeling|feels)\s+(?:so\s+|very\s+|really\s+|all\s+)?$/.test(folded.slice(Math.max(0, soloAt - 16), soloAt))) soloAt = -1;
  /* The copula twin of the same loneliness (Round 5, B5-7): "I was
   * alone all day, exhausted" is a day reported, not an act — the
   * feel-verb guard never saw it because no feel verb stands
   * there. A copula + a day-frame after the word is the same
   * statement in the other grammar. */
  if (soloAt >= 0 && folded.slice(soloAt, soloAt + 5) === "alone" &&
    /\b(?:was|were|estaba|estuve|stayed|remained)\s+(?:so\s+|very\s+|really\s+)?$/.test(folded.slice(Math.max(0, soloAt - 16), soloAt)) &&
    /^\s+(?:all\s+(?:day|night)|todo\s+el\s+dia|toda\s+la\s+noche)\b/.test(folded.slice(soloAt + 5, soloAt + 28))) soloAt = -1;
  /* Round 6 (BT-H): the Spanish twin of the same day report —
   * "estuve solo todo el dia, agotado" is a day told, not an act.
   * The bare sol[oa] governed by a copula with a day-frame after
   * it is the same statement in the other language; "stayed" joins
   * the English copula list above for the same reason. */
  if (soloAt >= 0 && /^sol[oa]$/.test(folded.slice(soloAt, soloAt + 4)) &&
    /\b(?:estuve|estaba|fui|era|quede|me quede|was|were|stayed)\s+(?:muy\s+|tan\s+|so\s+|very\s+)?$/.test(folded.slice(Math.max(0, soloAt - 18), soloAt)) &&
    /^\s+(?:todo\s+el\s+dia|toda\s+la\s+noche|all\s+(?:day|night))\b/.test(folded.slice(soloAt + 4, soloAt + 28))) soloAt = -1;
  if (SOLO_STRONG.test(folded)) {
    // A strong form (masturbation, by myself, por mi cuenta) brands
    // the encounter only when nobody else takes part anywhere in it:
    // a preliminary solo act never outvotes the encounter itself.
    solo = !partner && !WE_RE.test(folded) && !PARTNER_SIGNS.test(folded);
  } else if (soloAt >= 0) {
    const from = Math.max(folded.lastIndexOf(",", soloAt - 1), folded.lastIndexOf(".", soloAt - 1), folded.lastIndexOf(";", soloAt - 1), folded.lastIndexOf("\n", soloAt - 1)) + 1;
    const rest = folded.slice(soloAt);
    const stop = rest.search(/[,.;\n]/);
    const clauseEnd = stop < 0 ? folded.length : soloAt + stop;
    const clause = folded.slice(from, clauseEnd);
    const leaveIt = /(?:leave|left|dejame|dejo)\s+(?:me\s+)?$/.test(folded.slice(Math.max(0, soloAt - 10), soloAt));
    const clausePartner = pickPartner(text.slice(from, clauseEnd), clause, ctx.partners ?? [], []).best;
    const partnerCued = partner
      ? PARTNER_CUE.test(folded.slice(Math.max(0, partner.start - 30), partner.start)) || ARRIVAL_AFTER.test(folded.slice(partner.end, partner.end + 40))
      : false;
    // A partner who ARRIVES after the marker and acts ("then Ana came
    // over and we did it twice") was there for the encounter the entry
    // files; the solo moment is its prelude, not its brand (Wave 3
    // re-hunt RH8). A partner merely mentioned — out of town, on the
    // phone — still does not veto.
    const partnerActs = Boolean(partner && partnerCued && partner.start > clauseEnd &&
      (ARRIVAL_AFTER.test(folded.slice(partner.end, partner.end + 40)) || WE_RE.test(folded.slice(partner.end))));
    // A partner the text CUES as taking part ("solo dos veces, con
    // Ana") vetoes the brand outright: "solo" there is the adverb
    // "only", and the encounter is hers too. Until Round 2 this case
    // survived by accident — the phantom partner "Solo" discovered
    // inside the marker's own clause vetoed the brand in the fake
    // partner's name; with the phantom dead, the real partner's cue
    // does the veto in her own.
    solo = !leaveIt && !clausePartner && !WE_RE.test(clause) && !PARTNER_SIGNS.test(clause) && !partnerCued && !partnerActs;
  }
  // The note strips only what the entry actually captured: the FIRST anchor is the date and
  // placeHit is the place. Any other date or place the text mentions is ambiguous — it was not
  // turned into a field — so its words stay in the note (Oscar's exception, Nov 9 2026).
  const claimed: Span[] = [
    ...taken.filter((s) => !anchors.some((a) => a === s) || s === anchors[0]),
    ...bubbleHits.filter((h) => !h.negated && h.rule.kind !== "multi" && (h.rule.kind !== "place" || h === placeHit)),
    ...fuzzy.filter((h) => !h.negated && (h.rule.kind !== "place" || h === placeHit)),
    ...feelingHits.filter((h) => !h.negated && h.rule.kind !== "multi"),
  ];
  if (partner && !solo) claimed.push(partner);

  const firstAnchor = anchors[0];
  const endDate = firstAnchor?.to || firstAnchor?.date || isoOf(now);
  const dateUnreadable = anchors.some((a) => a.invalid);
  let notes = noteFor(text, remainder(text, folded, claimed));
  if (dateUnreadable) {
    // The typed date stays visible in the note — never masked away
    // (RT-V2 B5: the numeric form used to erase the evidence entirely).
    const bad = anchors.find((a) => a.invalid);
    const typed = bad ? text.slice(bad.start, bad.end).trim() : "";
    if (typed && !notes.includes(typed)) notes = notes ? `${typed}. ${notes}` : typed;
  }
  const rangeDays = firstAnchor?.to ? Math.round((new Date(`${firstAnchor.to}T12:00`).getTime() - new Date(`${firstAnchor.date}T12:00`).getTime()) / 86_400_000) + 1 : 1;
  const exactTimes = times.filter((t) => t.exact).map((t) => t.time);
  // A later round at an earlier clock time ("10pm and again at 1am") ran past midnight.
  const pastMidnight = (count.again || /\b(?:until|till|hasta)\b/.test(folded)) && exactTimes.length >= 2 && exactTimes[exactTimes.length - 1] < exactTimes[0];
  const exact = times.find((t) => t.exact);
  const slot = times.find((t) => !t.exact);
  const time = exact?.time ?? slot?.time ?? "21:00";
  // A stated range is ONE encounter spanning it — its days are not a
  // daily count the text never gave (RT-V2 B8).
  const baseCount = count.n || 1;

  return {
    title,
    date: firstAnchor?.date || isoOf(now),
    dateUnreadable: dateUnreadable || undefined,
    dateStated: Boolean(firstAnchor),
    time,
    timeStated: Boolean(exact || slot),
    times: times.filter((t) => t.exact).map((t) => t.time),
    place: placeHit?.rule.value ?? "",
    count: count.again ? Math.max(baseCount, 2) : baseCount,
    nextDay: rangeDays === 1 && (nextSpans.length > 0 || pastMidnight),
    notes,
    contraception,
    problems,
    partnerName: solo ? "" : partner?.name ?? "",
    durationMins: duration?.mins ?? 0,
    positions,
    ...levels,
    overall,
    source: text.trim(),
    endDate,
    solo,
    zero: count.zero || undefined,
    partnerAlts: pick.alts,
    partnerUnsure: Boolean(partner) && pick.unsure,
  };
}

// ------------------------------------------------------------------ splitting

// A line's heading, in heading form only: "2nd time." (period, or the line is just the marker).
// "2nd time, …" opening a line is narrative continuing an encounter, never a title — same rule
// as the mid-line split above.
const TITLE_RE = /^(?:(\d+)(?:st|nd|rd|th)\s+time(?:\.(?=\s|$)|\s*$)|(\d+)\.?\s*(?:ª|º|a)?\s*vez\b\.?\s*|(primera|segunda|tercera|cuarta|quinta)\s+vez\b\.?\s*)/i;
const THROUGH = /\b(?:through|thru|until|till|to|hasta|al)\s*$/;

/** Sentence-ish pieces of one line. Keeps "Oct." "a.m." decimals and (parentheses) together. */
function sentences(line: string) {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "(") depth += 1;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (depth > 0) continue;
    if (ch === ";" || ch === "!" || ch === "?" || ch === ".") {
      if (ch === ".") {
        const before = line.slice(Math.max(0, i - 5), i).toLowerCase();
        const next = line[i + 1] ?? "";
        if (/\d$/.test(before) && /\d/.test(next)) continue;
        // "2 years ago. 9:16" ends a sentence; "ago. 9" (agosto) does not
        const agoEnd = /\bago$/.test(before) && AGO_AFTER.test(line.slice(Math.max(0, i - 30), i - 3).toLowerCase());
        if (!agoEnd && /\b(?:[ap]|[ap]\.m|oct|sept?|set|nov|dec|dic|jan|ene|feb|mar|apr|abr|aug|ago|jun|jul|dr|mr|mrs|st|vs|etc)$/.test(before) && next !== "\n") {
          if (/\b(?:[ap]\.m|[ap])$/.test(before) && /^\s*[A-ZÁÉÍÓÚÑ]/.test(line.slice(i + 1))) {
            // "11 p.m. Then" — a real end
          } else continue;
        }
      }
      while (i + 1 < line.length && /[.;!?)]/.test(line[i + 1])) i += 1;
      out.push(line.slice(start, i + 1));
      start = i + 1;
    }
  }
  if (start < line.length) out.push(line.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Cuts a sentence where a second, different date starts ("Oct 28 ... and Oct 29 ..."). */
function cutAtDates(sentence: string, now: Date, state: YearState) {
  const folded = fold(sentence);
  const blocked = findNumericRatings(folded);
  const anchors = findAnchors(folded, now, { ...state }, blocked);
  if (anchors.length < 2) return [sentence];
  const parts: string[] = [];
  let cursor = 0;
  let current = anchors[0].date;
  for (const anchor of anchors.slice(1)) {
    if (anchor.date === current) continue;
    if (THROUGH.test(folded.slice(Math.max(0, anchor.start - 10), anchor.start))) continue;
    // cut at the nearest clause break before this date, if any
    const lead = folded.slice(cursor, anchor.start);
    const brk = Math.max(lead.lastIndexOf(","), lead.lastIndexOf(" and "), lead.lastIndexOf(" y "), lead.lastIndexOf(" then "), lead.lastIndexOf(" luego "));
    const at = brk > 0 ? cursor + brk : anchor.start;
    const piece = sentence.slice(cursor, at).trim();
    if (piece) parts.push(piece);
    cursor = at;
    current = anchor.date;
  }
  parts.push(sentence.slice(cursor).replace(/^\s*(?:,|and\b|y\b|then\b|luego\b)\s*/i, "").trim());
  return parts.filter(Boolean);
}

/** Words that head a line with a colon but are not a partner ("Notes: …"). */
const HEAD_STOP = new Set("notes note notas nota update today hoy ayer yesterday week semana total recap summary resumen esta this last ultima mood ps".split(" "));

/** Cuts "with Ana, then later with Marco" before the second "with <another known partner>" (a clause break must lead it). */
function cutAtPartners(sentence: string, partners: string[]) {
  const folded = fold(sentence);
  const hits: { at: number; key: string }[] = [];
  for (const name of partners) {
    const key = fold(name).trim();
    if (key.length < 2) continue;
    for (const m of matches(new RegExp(`\\b(?:with|con|w/)\\s+${escapeRe(key)}(?![a-z0-9])`, "g"), folded)) hits.push({ at: m.index ?? 0, key });
  }
  hits.sort((a, b) => a.at - b.at);
  const parts: string[] = [];
  let cursor = 0;
  let current = hits[0]?.key;
  for (const hit of hits.slice(1)) {
    if (hit.key === current) continue;
    const lead = folded.slice(cursor, hit.at);
    const brk = Math.max(lead.lastIndexOf(","), lead.lastIndexOf(" and "), lead.lastIndexOf(" y "), lead.lastIndexOf(" then "), lead.lastIndexOf(" luego "));
    if (brk <= 0) continue;
    parts.push(sentence.slice(cursor, cursor + brk).replace(/[,\s]+$/, "").trim());
    cursor += brk;
    current = hit.key;
  }
  parts.push(sentence.slice(cursor).replace(/^\s*(?:,|and\b|y\b|then\b|luego\b)\s*/i, "").trim());
  return parts.filter(Boolean);
}

/** Does a piece carry an encounter of its own — a partner, a count, a
 * method, a place, a solo mark, an encounter verb? */
const SEGMENT_SIGNAL = /\b(condom|condon|pill|pastilla|hotel|motel|bed|cama|shower|ducha|carro|coche|couch|sofa|twice|once|veces|vez|rounds|rondas|times|solo|alone|sex|sexo|hicimos|fuimos|tuvimos|did it|made love)\b/;
function segmentSignal(piece: string, partners: string[]) {
  const folded = fold(piece);
  return SEGMENT_SIGNAL.test(folded) || findPartner(piece, folded, partners, []) !== null;
}

/** "1." "2)" "(3)" "#4" "5 -" at the start of a line: a numbered list item. */
const LIST_RE = /^\s*(?:\(\s*(\d{1,2})\s*\)|#\s*(\d{1,2})\b[.):\-–—]?|(\d{1,2})\s*[.)\-–—:](?!\d))\s*/;

/**
 * Splits numbered lists into one line per item. A line that opens with "1." (or "1)" "(1)" "#1") is cut
 * before "2." "3." … in order; a line that does not open with a marker is only cut when it holds a
 * whole run "1) … 2) …" (so "rated it 4. 2 rounds" is never read as a list).
 */
function splitLists(line: string): { text: string; item: boolean }[] {
  const lead = line.match(LIST_RE);
  const markerAt = (n: number, from: number) => {
    const re = new RegExp(`(?:^|[\\s:;,])(\\(\\s*${n}\\s*\\)|#\\s*${n}\\b[.):\\-–—]?|${n}\\s*[.)](?!\\d))\\s`, "g");
    re.lastIndex = from;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) {
      const at = m.index + m[0].length - m[1].length - 1;
      // A number right after a month name is a DATE, never a list marker: inside item 28,
      // "July 29." is the 29th of July — cutting there invented item 29 out of the date and
      // left a phantom card whose whole note was "July" (Oscar, Nov 9 2026).
      const digitsAt = at + m[1].search(/\d/);
      if (new RegExp(`\\b(?:${MONTH_RE})\\.?\\s*$`).test(fold(line.slice(0, digitsAt)))) continue;
      return at;
    }
    return -1;
  };
  let first = -1;
  let n = 1;
  if (lead) {
    first = 0;
    n = Number(lead[1] ?? lead[2] ?? lead[3]);
  } else {
    const one = markerAt(1, 0);
    if (one < 0 || markerAt(2, one + 2) < 0) return [{ text: line, item: false }];
    first = one;
    n = 1;
  }
  const cuts = [first];
  for (let next = n + 1; ; next += 1) {
    const at = markerAt(next, cuts[cuts.length - 1] + 2);
    if (at < 0) break;
    cuts.push(at);
  }
  const out: { text: string; item: boolean }[] = [];
  // Words before the list ("Last week:") lead into the first item rather than standing alone.
  let preamble = first > 0 ? line.slice(0, first).trim() : "";
  cuts.forEach((at, i) => {
    const piece = line.slice(at, cuts[i + 1] ?? line.length).trim().replace(LIST_RE, "").trim();
    if (!piece) return;
    out.push({ text: preamble ? `${preamble} ${piece}` : piece, item: true });
    preamble = "";
  });
  return out;
}

export function parseBatch(text: string, now = new Date(), ctx: BatchContext = {}): BatchEntry[] {
  const rules = buildRules(ctx);
  const state: YearState = { carried: null };
  const source = (text || "").normalize("NFC").replace(/\r\n?/g, "\n");
  // lines, and old-style "2nd time." / "2.ª vez" markers mid-line. A marker only splits in its
  // heading form — "2nd time." with its period, like the Spanish "segunda vez." below. The comma
  // form is narrative, not a heading: "Mar 12. Twice. 2nd time, the erection was difficult…"
  // is ONE encounter whose second round is being told, and cutting before "2nd" orphaned the
  // story into a dateless entry dated today (Oscar, Nov 9 2026).
  const MARKER_SPLIT = /(?=\b\d+(?:st|nd|rd|th)\s+time\b\s*\.)|(?=\b\d+\.?\s*(?:ª|º)\s*vez\b)|(?=\b(?:primera|segunda|tercera|cuarta|quinta)\s+vez\b\.)/i;
  const lines = source
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap(splitLists)
    // The "2nd time." / "segunda vez." headings cut an UNNUMBERED log into encounters. Inside a
    // numbered item they are the item's own rounds: the numbers are the author's count, counted
    // exactly, and a headed round never starts a new encounter there (Oscar, Nov 9 2026: his 37
    // numbered items imported as 39 because two items narrated a round under a heading).
    .flatMap((line) => (line.item ? [line] : line.text.split(MARKER_SPLIT).map((t) => t.trim()).filter(Boolean).map((text) => ({ text, item: false }))))
    // A heading line ("Esta semana:") right before a numbered list leads into its first item.
    .reduce<{ text: string; item: boolean }[]>((out, line) => {
      const prev = out[out.length - 1];
      if (prev && !prev.item && line.item && /:\s*$/.test(prev.text)) out[out.length - 1] = { text: `${prev.text} ${line.text}`, item: true };
      else out.push(line);
      return out;
    }, []);

  type Draft = { title: string; parts: string[]; date: string | null; dayFirst: boolean; hint: string; partner: string; explicit?: boolean; item?: boolean };
  const drafts: Draft[] = [];
  const known = ctx.partners ?? [];
  const partnerOf = (piece: string) => findPartner(piece, fold(piece), known, [])?.name ?? "";

  for (const { text: rawLine, item } of lines) {
    let line = rawLine;
    // Spanish writes day/month (2/11 = 2 Nov): when the app is in Spanish or the line reads as Spanish.
    state.dayFirst = ctx.lang === "es" || looksSpanish(fold(line));
    // "Ana: Oct 25 twice, Oct 27 once" — a partner heading applies to every entry on the line.
    let hint = "";
    const head = line.match(/^\s*([^\s:][^:\n]{0,30}?)\s*:\s+(?=\S)/);
    if (head && !findAnchors(fold(head[1]), now, { ...state }, []).length) {
      const name = known.find((p) => fold(p).trim() === fold(head[1]).trim()) ?? (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]{1,20}$/.test(head[1].trim()) && !HEAD_STOP.has(fold(head[1]).trim()) && !MONTHS[fold(head[1]).trim()] && WEEKDAYS[fold(head[1]).trim()] === undefined ? head[1].trim() : "");
      if (name) {
        hint = name;
        line = line.slice(head[0].length);
      }
    }
    const titleMatch = line.match(TITLE_RE);
    const title = titleMatch ? titleMatch[0].replace(/[.\s]+$/g, "") : "";
    if (titleMatch) line = line.slice(titleMatch[0].length);
    if (!line.trim() && !title) continue;
    const pieces = sentences(line).flatMap((s) => cutAtDates(s, now, state)).flatMap((s) => cutAtPartners(s, known));
    let lineStarted = false;
    for (const piece of pieces) {
      const folded = fold(piece);
      const blocked = findNumericRatings(folded);
      const anchor = findAnchors(folded, now, { ...state }, blocked)[0] ?? null;
      const current = drafts[drafts.length - 1];
      const piecePartner = partnerOf(piece);
      const startNew = (date: string | null = anchor?.date ?? null) => {
        // A fragment that carries no date of its own (a headed item, a numbered item) opens on
        // the day the text was last on — the same rule as a partner split below — never on
        // today: the day he is typing is the one date the story is almost never about. If its
        // own pieces state a date, readEntry's stated date wins and this is ignored.
        drafts.push({ title: lineStarted ? "" : title, parts: [piece], date: date ?? drafts[drafts.length - 1]?.date ?? null, dayFirst: Boolean(state.dayFirst), hint, partner: piecePartner, explicit: anchor?.stated === "explicit", item });
        lineStarted = true;
      };
      const join = (draft: Draft) => {
        draft.parts.push(piece);
        if (!draft.partner && piecePartner) draft.partner = piecePartner;
      };
      // A different partner on the same day is its own encounter ("Oct 25 with Ana. Oct 25 later with Marco").
      const otherPartner = (draft: Draft | undefined) =>
        Boolean(draft && draft.partner && piecePartner && fold(draft.partner) !== fold(piecePartner) &&
          ((anchor && anchor.date === draft.date) || new RegExp(`\\b(?:with|con|w/|y con|and with)\\s+${escapeRe(fold(piecePartner))}`).test(fold(piece))));
      if (!lineStarted) {
        // Inside a numbered item, a following line that is not itself an item belongs to the
        // item — its headed rounds and continuations included — until the next number.
        if (current?.item && !item && !hint) {
          join(current);
          lineStarted = true;
          continue;
        }
        // A new line opens a new encounter when it carries a date or a title; otherwise it continues the last one.
        if (anchor || title || item || !current || hint) startNew();
        else if (otherPartner(current)) startNew(current.date);
        else {
          join(current);
          lineStarted = true;
        }
        continue;
      }
      const open = drafts[drafts.length - 1];
      // One numbered item is one encounter, however many dates or names its story mentions
      // ("34. Sept 21. I met Ana 2 years ago…" is one encounter on Sep 21).
      if (item || open.item) {
        if (!open.date && anchor) open.date = anchor.date;
        join(open);
        continue;
      }
      /* Una corrección no abre su propio encuentro: la cláusula
         que desdice un campo («no fue en el hotel, fue en casa»)
         vuelve al encuentro que corrige — el de su fecha, aunque
         el dictado ya vaya por otro — y el fragmento que trae el
         objeto de una corrección abierta («No, fue» + «con
         Lucía») se queda con ella en vez de partir por la pareja
         nueva (cacerías 2 y 13). Los lectores de campos de ese
         encuentro hacen el resto. */
      const isCorrection = /\bno,?\s+(?:fue|era|es|estuvo)\b/.test(folded) || /\b(?:mejor dicho|en realidad)\b[^.;]{0,24}\b(?:fue|era|es)\b/.test(folded) ||
        (/^\s*(?:no|bueno|digo|actually|no wait)\b/.test(folded) && /\b(?:fue|era|es|it was|was)\s+(?:con|with)\b/.test(folded));
      if (isCorrection && anchor && anchor.date !== open.date) {
        const target = [...drafts].reverse().find((d) => d.date === anchor.date);
        if (target) {
          join(target);
          continue;
        }
      }
      if (isCorrection && !anchor) {
        join(open);
        continue;
      }
      /* Un fragmento que solo desdice una compañía («no con
         Marina» tras el encuentro dicho) es un aparte de la
         corrección, no un encuentro suyo: se queda con el
         encuentro abierto en vez de partir y guardar a la
         persona desdicha con la fecha heredada (cacería 6). */
      if (/^\s*(?:no|not|nunca|never)\s+(?:con|with)\s+\S/.test(folded) && !anchor && !segmentSignal(piece.replace(/^\s*(?:no|not|nunca|never)\s+(?:con|with)\s+\S+/i, ""), known)) {
        join(open);
        continue;
      }
      const corrPending = /(?:\bno|\bmejor dicho|\bbueno|\ben realidad|\bdigo)\s*,?\s*(?:fue|era|es)?\s*(?:con|with)?\s*$/.test(fold(open.parts[open.parts.length - 1] ?? ""));
      if (corrPending) {
        join(open);
        continue;
      }
      if (otherPartner(open)) {
        startNew(anchor?.date ?? open.date);
        continue;
      }
      if (!anchor) {
        join(open);
        continue;
      }
      if (!open.date) {
        open.date = anchor.date;
        join(open);
        continue;
      }
      // "Nov 1. … twice tonight": today/tonight after a stated date on the same line means that date,
      // and a piece that is only a date ("Sept 21.") never stands alone as an empty encounter.
      const todayWord = /\b(?:today|tonight|this (?:morning|afternoon|evening)|hoy|esta (?:noche|manana|tarde|madrugada))\b/.test(folded);
      const dateOnly = open.parts.length === 1 && storyWords(fold(open.parts[0]).replace(/\b(?:[a-z]{3,10})\b\.?\s*\d{1,2}|\d{1,2}\s*(?:de\s+)?[a-z]{3,10}\b/g, " ")) === 0;
      if ((todayWord && open.explicit && anchor.date === isoOf(now) && open.date !== anchor.date) || dateOnly) {
        join(open);
        continue;
      }
      if (anchor.date === open.date) {
        join(open);
        continue;
      }
      // A dated sentence with no encounter in it is a note on the open
      // encounter, not an encounter of its own: "Her period started
      // Nov 1" rides the Nov 10 entry instead of becoming a phantom
      // session on Nov 1 (RT-V2M M10). A different partner, a count, a
      // method, a place or a solo mark would make it its own.
      if (!segmentSignal(piece, known)) {
        join(open);
        continue;
      }
      startNew();
    }
  }

  return drafts
    .map((draft) => {
      state.dayFirst = draft.dayFirst;
      const entry = readEntry(draft.parts.join(" "), draft.title, now, ctx, state, rules);
      if (!entry.partnerName && !entry.solo && draft.hint) entry.partnerName = draft.hint;
      // Split off for another partner without repeating the date: same day as the entry it came from.
      if (!entry.dateStated && draft.date) {
        entry.date = draft.date;
        entry.endDate = draft.date;
        entry.dateStated = true;
      }
      entry.notes = dropEchoes(entry.notes, rules, entry, now, state);
      return entry;
    })
    // A stated zero is a session that never happened (RT-V2 B7), and a
    // fragment with nothing in it — a lone date, a lone name — is not
    // a session either (RT-V2 B9): it manufactured phantom cards that
    // blocked imports or inherited the batch partner. A dated line
    // naming a partner still reads as a log line and stays.
    .filter((entry) => {
      if (entry.zero) return false;
      /* Los vetos de la entrada (L17): una proposición negada, deseada,
         planeada, oída de terceros o vivida por otra persona no es un
         encuentro del que reporta, aunque nombre pareja, lugar y fecha.
         El cero dicho en cualquier parte de su propio texto veta igual
         que el cero contado (B7 vivía solo en el fragmento contado). */
      const src = fold(entry.source);
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (/\b(?:cero|zero)\s+(?:veces|times|rounds|rondas)\b/.test(src)) return false;
      if (/\b(?:no paso nada|nada paso|no hice nada|no hicimos nada|nothing happened|nothing went on|did nothing|we did nothing)\b/.test(src)) return false;
      if (/\b(?:dicen que|se dice que|they say|told me that)\b/.test(src)) return false;
      /* Lo oído veta cuando gobierna la proposición («me contó que
         estuvo…», «she told me she was…»); cuando introduce un tema
         («me contó sobre el trabajo misionero», «she told me about
         the missionary work») el encuentro propio de la línea queda
         en pie y el contenido oído no archiva como campo: lo juzgan
         las guardas de cada campo, no este veto (M19a contra L17). */
      if (/\bme (?:conto|contaron)\b(?! (?:sobre|acerca)\b)/.test(src)) return false;
      if (/\b(?:she|he) told me\b(?! about\b)/.test(src)) return false;
      const futureWord = /\b(?:ojala|i hope|i wish|voy a|vamos a|i am going to|i'm going to|planeo|reserve|reserv[eé]|booked|manana|tomorrow)\b/.test(src);
      const wishVerb = /\b(?:quiero|espero|deseo|i want)\b[^.]{0,40}\b(?:ver|estar|salir|see|be|meet)\b/.test(src);
      if ((futureWord || wishVerb) && (!entry.dateStated || entry.date > todayIso)) return false;
      const thirdSubject = /\b(?:mi hermano|mi hermana|my brother|my sister|mi amigo|mi amiga|my friend)\b/.test(src);
      const thirdVerb = /\b(?:estuvo|tuvo|fue|was with|hooked up)\b/.test(src);
      const ownVerb = /\b(?:estuve|estuvimos|fuimos|hice|hicimos|i was|we were|we had|i had)\b/.test(src);
      if (thirdSubject && thirdVerb && !ownVerb) return false;
      /* El reporte sobre la pareja con un tercero es del mismo
         veto: «Carmen estuvo con su ex ayer» guardaba una sesión
         sin pareja, con fecha y hotel, porque el veto solo
         miraba a los parientes nombrados y no a la pareja con
         su propia tercera persona (cacería 2). Sin verbo propio
         en primera persona, lo de la pareja con otro no entra. */
      const partnerThird = (ctx.partners ?? []).some((p) => {
        const full = fold(p).trim();
        const first = full.split(/\s+/)[0];
        return [full, first].some((n) => n && new RegExp(`\\b${escapeRe(n)}\\s+(?:estuvo|tuvo|estaba|salio|fue)\\b`).test(src));
      }) && /\bcon su (?:ex|novio|novia|esposo|esposa|marido|pareja|amante)\b|\bcon otro\b|\bcon otra\b/.test(src);
      if (partnerThird && !ownVerb) return false;
      // Problems alone are a day's weather, not an encounter: a line
      // carrying only how the day felt ("exhausted and stressed all
      // day", "terrible back pain all day") files no session
      // (Round 2). They keep their force as fields ON an encounter
      // that something else establishes.
      const substance =
        (entry.solo && entry.dateStated) || entry.contraception.length > 0 || entry.positions.length > 0 || Boolean(entry.place) ||
        entry.durationMins > 0 || entry.overall > 0 || entry.intensity > 0 || entry.connection > 0 ||
        entry.satisfaction > 0 || entry.energy > 0 || entry.count > 1 || entry.nextDay;
      if (substance) return true;
      // …unless the problem is stated as the encounter's aftermath:
      // "some burning afterwards, she felt irritated down there" is a
      // session's consequence, not a day's weather. The marker is an
      // aftermath word, or a partner on stage with no all-day frame.
      if (entry.problems.length > 0) {
        const src = fold(entry.source);
        // The aftermath exception asks WHOSE problem it is (Round 3,
        // B3-11): her sister's back pain, plus the word "afterwards",
        // filed a session for the owner. A foreign sentence's problem
        // is never this encounter's aftermath — the exception is
        // skipped for it, while the partner fallback below still
        // judges the line on its own terms.
        if (!foreignSentence(src)) {
          const aftermath = /\b(afterwards?|despues|al terminar|down there|ahi abajo|entre las piernas)\b/.test(src);
          const dayFrame = /\b(all day|todo el dia|all week|toda la semana)\b/.test(src);
          const partnerSign = /\b(?:she|her|ella)\b/.test(src);
          if (aftermath || (partnerSign && !dayFrame)) return true;
        }
      }
      return Boolean(entry.partnerName) && entry.dateStated;
    });
}
