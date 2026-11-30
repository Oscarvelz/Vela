/* The Advisor's own ear for talk about itself (2.2.67, Oscar's
 * design, saved with the name and the greeting as how an advisor
 * with a door is born). Two narrow families, heard at the door —
 * the journal's engine is not touched:
 *
 * - THE RENAME. The person gives the Advisor a name, or asks to:
 *   «quiero llamarte…», «can I call you…?», «me aburrí de tu
 *   nombre». Nothing is ever saved from the hearing alone: the
 *   door answers in the first person («¿Quieres llamarme “Lumi”
 *   desde ahora?») and only the person's own Sí saves. A hearing
 *   whose candidate is not name-shaped (a time word, a sentence)
 *   is no hearing at all and falls through to the engine.
 * - THE SELF QUESTIONS. Who it is, what it is called, whether it
 *   is ChatGPT or Gemini, how it works, whether it listens: the
 *   Advisor answers honestly and warmly, in the first person,
 *   from its own copy — it is Vela's internal advisor, it reads
 *   only this device's journal, it needs no servers.
 *
 * The patterns are deliberately few and explicit: an ordinary
 * question about the journal must never be caught here. */

const fold = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const NAME_STOPS = new Set([
  "manana", "hoy", "ahora", "luego", "despues", "ayer", "anoche",
  "tomorrow", "today", "now", "later", "tonight", "yesterday",
]);

/* A candidate name, cleaned: quotes and courtesy tails off, at
 * most three words, letters required, never a time word. Null
 * when what followed the verb is not name-shaped. */
export function cleanCandidate(raw: string): string | null {
  let s = raw.trim().replace(/^["“”«']+|["“”»']+$/g, "").trim();
  s = s.replace(/\b(desde ahora|a partir de ahora|por favor|from now on|please)\b.*$/i, "").trim();
  s = s.replace(/[.!?…]+$/g, "").trim();
  if (!s) return null;
  const words = s.split(/\s+/);
  if (words.length > 3) return null;
  if (NAME_STOPS.has(fold(s))) return null;
  if (!/[a-zA-ZáéíóúñüÁÉÍÓÚÑÜ]/.test(s)) return null;
  if (s.length > 30) return null;
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export type RenameIntent = { kind: "named"; name: string } | { kind: "open" } | null;

const NAMED_PATTERNS: RegExp[] = [
  /(?:quiero|puedo|quisiera|me gustaria) llamarte (.+)$/,
  /quiero ponerte (?:de nombre|por nombre) (.+)$/,
  /quiero que te llames (.+)$/,
  /quiero cambiar tu nombre (?:a|por) (.+)$/,
  /(?:i want to|i would like to|id like to|can i|may i|could i) call you (.+)$/,
  /(?:i want to|please) change your name to (.+)$/,
  /change your name to (.+)$/,
  /i want your name to be (.+)$/,
  /i want to name you (.+)$/,
];

const OPEN_PHRASES: string[] = [
  "quiero cambiar tu nombre",
  "quiero ponerte un nombre",
  "quiero darte un nombre",
  "me aburri de tu nombre",
  "ya no me gusta tu nombre",
  "quiero llamarte",
  "puedo llamarte",
  "i want to change your name",
  "i want to give you a name",
  "i want to name you",
  "i want to call you",
  "can i call you",
];

const RENAME_VERB = /(llamarte|ponerte (?:de nombre|por nombre)|que te llames|cambiar tu nombre|call you|change your name|name you)/;

export function renameIntent(text: string): RenameIntent {
  const q = fold(text);
  /* A quoted span after a rename verb is the name as the person
   * wrote it — the best fidelity the ear can offer. */
  const quoted = text.match(/[“"]([^“"]{1,30})[”"]/);
  if (quoted && RENAME_VERB.test(q)) {
    const name = cleanCandidate(quoted[1]);
    if (name) return { kind: "named", name };
  }
  for (const pattern of NAMED_PATTERNS) {
    const m = q.match(pattern);
    if (m) {
      const name = cleanCandidate(m[1]);
      if (name) return { kind: "named", name };
      return null;
    }
  }
  if (OPEN_PHRASES.some((p) => q === p || q.startsWith(p + " ") || q.endsWith(" " + p) || q.includes(" " + p + " "))) {
    if (NAMED_PATTERNS.some((p) => p.test(q))) return null;
    return { kind: "open" };
  }
  if (OPEN_PHRASES.some((p) => q.includes(p))) return { kind: "open" };
  return null;
}

/* THE NAME CALLED ALONE. The person writes only the Advisor's
 * name and sends — «Vela», «Lumí», whatever name they gave it.
 * There can be no silence there (Oscar's order): the Advisor
 * answers, varied so it feels human and never canned, under the
 * greeting law's own conditions — the full greeting (by the
 * stretch of the day, with «how can I help») only when the
 * arrival greeting is due, as on a first opening; otherwise a
 * short acknowledgment. It answers to its given name, to its
 * birth name, and to the app's name: it can be called Vela too. */
export function isNameCall(text: string, names: string[]): boolean {
  const q = fold(text).replace(/^[¡¿]+|[.!?…]+$/g, "").trim();
  if (!q) return false;
  return names.some((n) => fold(n) === q);
}

const CALL_SHORT: Record<"es" | "en", ((person: string | null) => string)[]> = {
  es: [
    (p) => (p ? `¿Sí, ${p}?` : "¿Sí?"),
    (p) => (p ? `Dime, ${p}.` : "Dime."),
    (p) => (p ? `Te escucho, ${p}.` : "Te escucho."),
    (p) => (p ? `Aquí estoy, ${p}.` : "Aquí estoy."),
  ],
  en: [
    (p) => (p ? `Yes, ${p}?` : "Yes?"),
    (p) => (p ? `Tell me, ${p}.` : "Tell me."),
    (p) => (p ? `I am listening, ${p}.` : "I am listening."),
    (p) => (p ? `Here I am, ${p}.` : "Here I am."),
  ],
};

const CALL_HELP: Record<"es" | "en", string[]> = {
  es: ["¿Cómo puedo ayudarte?", "¿Qué quieres saber?"],
  en: ["How can I help you?", "What would you like to know?"],
};

const CALL_GREET: Record<"es" | "en", Record<"morning" | "afternoon" | "night", string>> = {
  es: { morning: "Buenos días", afternoon: "Buenas tardes", night: "Buenas noches" },
  en: { morning: "Good morning", afternoon: "Good afternoon", night: "Good evening" },
};

/* The reply to a bare name. The variation is seeded by the day
 * and the name itself, so the same day hears one voice and
 * another day may hear another — varied, never random noise. */
export function callReply(
  lang: "es" | "en",
  part: "morning" | "afternoon" | "night",
  greetingDue: boolean,
  person: string | null,
  advisorName: string,
  now: Date,
): string {
  const seed = now.getDate() + now.getMonth() * 31 + advisorName.length;
  if (greetingDue) {
    const help = CALL_HELP[lang][seed % CALL_HELP[lang].length];
    const greet = CALL_GREET[lang][part];
    return person ? `${greet}, ${person}. ${help}` : `${greet}. ${help}`;
  }
  const pool = CALL_SHORT[lang];
  return pool[seed % pool.length](person);
}

export type SelfKind = "identity" | "name" | "model" | "privacy" | null;

const has = (q: string, ...needles: string[]) => needles.some((n) => q.includes(n));

export function selfKind(text: string): SelfKind {
  const q = fold(text);
  if (has(q, "como te llamas", "cual es tu nombre", "what is your name", "whats your name")) return "name";
  if (has(q, "eres chatgpt", "eres gemini", "are you chatgpt", "are you gemini", "are you gpt", "que modelo", "what model", "modelo de lenguaje", "language model")) return "model";
  if (has(q, "me escuchas", "escuchas lo que te digo", "guardas lo que te digo", "necesitas internet", "necesitas servidores", "necesitas conexion", "do you listen", "are you listening", "do you store what i", "do you need internet", "do you need servers")) return "privacy";
  if (has(q, "quien eres", "que eres", "que ia eres", "eres una ia", "eres un robot", "eres humano", "eres una persona", "eres real", "como funcionas", "who are you", "what are you", "are you a robot", "are you human", "are you a person", "are you real", "are you ai", "how do you work")) return "identity";
  return null;
}
