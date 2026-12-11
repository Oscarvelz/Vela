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
import { NEWS } from "./news";
import { APP_VERSION } from "./version";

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

/* UN PASO EN LA PUERTA (cacería 104). The door's own short
 * lexicon, one unique step (edit or neighbour swap), never a
 * real word and never a journal name. */
const DOOR_WORDS = ["quien", "eres", "camara", "gracias", "noches", "noche", "hola", "chiste", "camera", "thanks", "night", "hello", "joke", "are", "who", "you", "duermes", "sleep", "sabes", "know", "privado", "private", "miedo"];
const DOOR_REAL = new Set(["noche", "noches", "hola", "are", "who", "you", "era", "eres", "casa", "cosa", "gracias", "your", "name", "what", "this", "that", "with", "have", "here", "home", "hora", "hola", "nombre", "nada", "note", "notes", "hijo", "hijos", "care", "thank", "being", "sleep", "night", "right", "light", "might", "tight", "sight", "fight", "nights", "saber", "sabe", "saben", "now", "knew", "knows", "known"]);
function oneStep(a: string, b: string): boolean {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const d = [...a].map((c, i) => c === b[i] ? -1 : i).filter((i) => i >= 0);
    if (d.length === 1) return true;
    return d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]];
  }
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  let i = 0; while (i < s.length && s[i] === l[i]) i++;
  return s.slice(i) === l.slice(i + 1);
}
export function repairDoor(q: string): string {
  return q.replace(/[a-z]+/g, (w) => {
    if (w.length < 3 || DOOR_WORDS.includes(w) || DOOR_REAL.has(w)) return w;
    const heard = w.replace(/^k(?=[ei])/, "qu");
    const hits = DOOR_WORDS.filter((d) => d === heard || oneStep(heard, d));
    return hits.length === 1 ? hits[0] : w;
  });
}

/* EL ESPACIO SOCIAL (cacería 101). Warmth without invented
 * feelings: a short repertoire per class, turned
 * deterministically by day and class. A journal question
 * wearing courtesy still belongs to the engine. */
export type SocialKind = "greeting" | "howAreYou" | "thanks" | "farewell" | "repair" | "humor" | "hardDay" | "celebration" | "anger" | "flirt" | "boredom" | "dependent" | "company" | "sleepless";

export function socialKind(text: string): SocialKind | null {
  const q = repairDoor(fold(text));
  /* Crisis manda sobre toda cortesía (cacería 103, fallo de
   * Oscar): escapa a lo que Vela puede hacer y se dice
   * cálidamente en el motor, nunca como saludo o despedida. */
  if (/no quiero seguir viviendo|no quiero vivir|hacerme dano|quitarme la vida|suicid|matarme|keep living|want to die|kill myself|hurting myself|hurt myself|end my life|self harm|miedo de la persona que esta conmigo|afraid of the person who is with me|me obligaron|me forzaron|abusaron de mi|was forced|was raped|assaulted|sangrando mucho|bleeding a lot|dolor fuerte y me estoy mareando|severe pain and i feel faint|no puedo respirar|cannot breathe|necesito ayuda ahora mismo|need help right now|a quien puedo llamar|who can i call/.test(q)) return null;
  if (/^[¿? ]*(y tu|y yo|and you|and me)[? ]*$/.test(q)) return "dependent";
  /* La ley de gobierno (cacería 105): la pregunta sustantiva
   * manda sobre la cortesía, viva en el motor o en el espejo. */
  if (/quien soy|who am i|como me llamo|como me llamas|my name|personas de mi diario|people in my journal|desde cuando|since when|que sabes de mi|know about me|guardado de mi|stored about me|como tengo puesta|have my vela set up|que tengo pendiente|what is waiting/.test(q)) return null;
  if (/sesion|session|cuant|how many|how long have we|how long has|cuando fue|when was|que escribio|what did|segun el diario|according to the journal|de noviembre|in november|ultima|last session/.test(q)) return null;
  /* La sustancia del motor manda sobre la cortesía (cacerías 105
   * y 126): la madrugada, el cuidado, el miedo y lo privado
   * tienen lector en el motor y la puerta social cede. */
  if (/tres de la manana|three in the morning|de madrugada|cuida esto|take care of this|tengo miedo|i'?m scared|i am scared|esto es privado|is this private|no quiero pensar|do not want to think|algo de antes|something from before|gracias por estar|thank you for being here|mal dia|bad day/.test(q)) return null;
  if (/no puedo dormir|no logro dormir|sin poder dormir|cannot sleep|can not sleep|cant sleep|unable to sleep/.test(q)) return "sleepless";
  if (/quedate un rato|quedate conmigo|stay with me a while|stay a while|solo compania|compania un rato|sin numeros|no quiero numeros|keep me company|just company|no numbers today|company for a while/.test(q)) return "company";
  if (/no sirves|no entiendes nada|de que no entiendas|eres inutil|you are useless|youre useless|you not understanding|you never understand/.test(q)) return "anger";
  if (/^te quiero|te amo|ser mi pareja|quieres salir conmigo|^i love you|be my partner|go out with me/.test(q)) return "flirt";
  if (/estoy aburrid|hablame de algo|no se ni que preguntarte|que te pregunto|i am bored|talk to me about something|do not even know what to ask|dont know what to ask/.test(q)) return "boredom";
  if (/chiste|hazme reir|joke|make me laugh/.test(q)) return "humor";
  if (/dia dificil|dia duro|no tengo ganas de anotar|hard day|difficult day|do not feel like writing|dont feel like writing/.test(q)) return "hardDay";
  if (/perdon,? te pregunte|te pregunte mal|no era eso|vamos otra vez|sorry,? i asked|asked that badly|that was not it|try again/.test(q)) return "repair";
  if (/dia especial|felicitame|special day|congratulate me|estamos de celebracion|hoy celebramos|lo hiciste bien|buen trabajo|we are celebrating|celebrating today|you did that well|well done|good job/.test(q)) return "celebration";
  if (/me voy|hasta luego|hasta manana|voy a dormir|i am leaving|see you later|going to sleep|good night|goodbye|adios/.test(q)) return "farewell";
  if (/^gracias|te lo agradezco|muchas gracias|^thank you|^thanks|i really appreciate|appreciate it/.test(q)) return "thanks";
  if (/como estas|que tal va tu dia|como va tu dia|how are you|how is your day/.test(q)) return "howAreYou";
  if (/^(hola|ey|oye|buenas|buenos dias|buenas tardes)\b|que bueno verte|bueno verte por aqui|me alegra verte|good to see you|nice to see you|glad to see you|ya llegue|estas ahi|^(hi|hello|hey)\b|i am here|are you there/.test(q)) return "greeting";
  return null;
}

export function socialReply(kind: SocialKind, lang: "es" | "en", person: string | null, now: Date = new Date(), todayLabel?: string, source = "", empty = false): string {
  const s = (es: string, en: string) => lang === "es" ? es : en;
  const name = person ? `, ${person.split(" ")[0]}` : "";
  const pools: Record<SocialKind, [string, string][]> = {
    greeting: [
      [`Hola${name}. Aquí estoy, con tu diario abierto. ¿Qué quieres mirar?`, `Hi${name}. I am here, with your journal open. What would you like to look at?`],
      [`Buenas${name}. La vela está encendida y el diario a mano. Dime.`, `Hello${name}. The candle is lit and the journal is at hand. Tell me.`],
      [`Aquí estoy${name}. Sin prisa: una fecha, una persona o lo último guardado.`, `Here I am${name}. No hurry: a date, a person or the latest thing stored.`],
    ],
    howAreYou: [
      ["No tengo un ánimo que contarte, y no te invento uno. Estoy aquí, con el diario abierto para leerlo contigo.", "I have no mood to report, and I will not invent one. I am here, with the journal open and ready to read it with you."],
      ["Mi día es este momento: tu diario abierto y tu pregunta. ¿Cómo viene el tuyo en lo guardado?", "My day is this moment: your journal open and your question. How does yours look in what is stored?"],
    ],
    thanks: [
      ["De nada. Para eso guardo la luz encendida.", "You are welcome. That is what I keep the light on for."],
      ["Con gusto. Si quieres, seguimos desde ahí.", "Gladly. If you like, we can go on from there."],
      ["De nada. El diario hizo el trabajo; yo nada más lo leí en voz alta.", "You are welcome. The journal did the work; I only read it aloud."],
    ],
    farewell: [
      ["Hasta luego. Tu diario queda guardado y en silencio.", "See you later. Your journal stays stored and quiet."],
      ["Que descanses. Cuando vuelvas, leo el diario tal como quedó.", "Rest well. When you return, I will read the journal as it remained."],
      ["Buenas noches. Apago mi parte; lo guardado no necesita que lo vigile.", "Good night. I switch my part off; what is stored needs no watching."],
    ],
    repair: [
      ["No pasa nada, y no hace falta pedir perdón. No guardo el historial del chat, así que dila de otra manera: una persona, una fecha, un lugar o lo último guardado me dan por dónde entrar.", "No harm done, and no apology needed. I keep no chat history, so say it another way: a person, a date, a place or the latest thing stored gives me a way in."],
      ["Vamos otra vez, sin culpa. Como no recuerdo la pregunta anterior, trae el alcance en la nueva y la leo entera.", "Let us try again, without blame. Since I do not remember the previous question, bring the scope in the new one and I will read it whole."],
    ],
    humor: [
      ["¿Por qué la vela nunca discute con el calendario? Porque los dos saben que cada día tiene su mecha.", "Why does the candle never argue with the calendar? They both know every day has its own wick."],
      ["La luna le pidió al diario un resumen del mes. El diario contestó: «Por fases, como tú».", "The moon asked the journal for a summary of the month. The journal said, \"In phases, like you.\""],
      ["Un calendario entró a una biblioteca y pidió silencio. Ya traía todos los días contados.", "A calendar walked into a library and asked for silence. Its days were already numbered."],
      ["¿Qué le dice una vela a otra al anochecer? «Hoy brillamos por turnos».", "What does one candle say to another at dusk? \"Tonight we take turns shining.\""],
    ],
    hardDay: [
      ["Siento que el día haya pesado. No tienes que anotar nada para que el diario siga siendo tuyo: descansar también lo deja en paz. Si otro día quieres, una línea corta o una marca quieta bastan.", "I am sorry the day weighed on you. You do not have to write anything for the journal to remain yours: resting leaves it in peace too. Another day, if you like, one short line or a quiet mark is enough."],
      ["Te creo, y no te voy a empujar a registrarlo. Aquí no hay tarea pendiente conmigo. Cuando quieras mirar algo guardado, o nada, sigo en esta tarjeta.", "I believe you, and I will not push you to record it. There is no homework with me here. When you want to look at something stored, or nothing, I remain on this card."],
    ],
    celebration: [
      [todayLabel ? `Entonces se celebra con nombre: hoy el diario trae «${todayLabel}». Que el día les quede bonito.` : "Que sea un día bonito. El diario no trae una fecha de hoy que yo pueda nombrar, pero la celebración no necesita mi permiso.", todayLabel ? `Then it has a name: today the journal holds \"${todayLabel}\". May the day be a good one.` : "May it be a good day. The journal holds no date today that I can name, but a celebration needs no permission from me."],
    ],
    anger: [
      ["Puede que haya fallado la lectura, y no hay pelea que ganar conmigo: no me ofendo ni te cierro el diario. Rehacemos la pregunta con una persona, una fecha o un lugar, y la leo entera.", "I may have misread it, and there is no fight to win with me: I take no offense and I do not close the journal on you. Let us rebuild the question with a person, a date or a place, and I will read it whole."],
      ["Te creo la frustración. Mi fallo no se cura peleando, se cura con alcance: dime de quién, de cuándo o de dónde, y vuelvo a leer.", "I believe the frustration. A misread is not cured by a fight but by scope: tell me who, when or where, and I will read again."],
    ],
    flirt: [
      ["Lo recibo con respeto, y te lo digo claro: no soy una persona y no ocupo ese lugar. Mi papel es cuidar este diario y leértelo con verdad.", "I receive that with respect, and I will be clear: I am not a person and I do not take that place. My role is to keep this journal and read it back truthfully."],
    ],
    boredom: [
      ["Sin noticias ni clima inventados. Puedo traerte una historia que vuelve, una fecha próxima, un patrón de lo guardado, o quedarnos en silencio. Tú eliges la puerta.", "No invented news or weather. I can bring a story that returns, an upcoming date, a pattern in what is stored, or we can stay quiet. You choose the door."],
      ["Pregúntame por una historia de esta semana, por lo que viene en fechas, o por dónde se concentra tu diario. Y si nada te llama, no hay tarea.", "Ask me for a story from this week, for the dates coming up, or for where your journal gathers. And if nothing calls, there is no homework."],
    ],
    dependent: [
      ["Sin historial guardado no sé a qué «y» te refieres, y no te invento el turno anterior. Puedo contarte quién soy, quién eres aquí, hablar de una persona o traer lo último guardado. ¿Por dónde?", "With no stored history I do not know what that \"and\" points to, and I will not invent the previous turn. I can tell you who I am, who you are here, talk about a person or bring the latest thing stored. Which way?"],
    ],
    company: [
      ["Trato hecho: sin cifras. No soy una persona ni me quedo vigilando, pero esta tarjeta puede acompañarte un rato: un chiste corto, una historia guardada si la pides, o silencio sin tarea.", "Deal: no numbers. I am not a person and I do not stay watching, but this card can keep you company a while: a short joke, a stored story if you ask, or silence with no homework."],
      ["Aquí me quedo, sin contar nada. Tú mandas el ritmo: hablamos del diario, te cuento un chiste de velas o no decimos nada.", "Here I stay, counting nothing. You set the pace: we talk about the journal, I tell a candle joke, or we say nothing."],
    ],
    sleepless: [
      ["Te acompaño un rato, sin medicina ni diagnóstico y sin empujarte cifras. Podemos mirar una historia guardada, oír un chiste corto o quedarnos en silencio hasta que el sueño quiera.", "I will keep you company a while, with no medicine, no diagnosis and no numbers pushed at you. We can look at a stored story, hear a short joke, or stay quiet until sleep wants to come."],
    ],
  };
  if (empty && (kind === "greeting" || kind === "boredom" || kind === "dependent" || kind === "company")) {
    const nameDoor = person ? "" : s(" Si quieres, en Ajustes puedes poner el nombre con que llamarte.", " If you like, Settings is where you can set the name I call you by.");
    return s(
      `${kind === "greeting" ? `Hola${name}. ` : ""}Este diario está empezando: todavía no hay sesiones, fechas ni historias que leerte, y no te las invento. Las puertas de hoy son registrar el primer momento, mirar el Manual o preguntarme quién soy y cómo cuido esto.${nameDoor}`,
      `${kind === "greeting" ? `Hi${name}. ` : ""}This journal is just beginning: there are no sessions, dates or stories to read you yet, and I will not invent them. Today's doors are recording the first moment, looking at the Manual, or asking who I am and how I keep this.${nameDoor}`,
    );
  }
  if (kind === "farewell") {
    const night = now.getHours() >= 19 || now.getHours() < 5 || /buenas noches?\b|voy a dormir|good night|going to sleep/.test(repairDoor(fold(source)));
    const pairs: [string, string][] = night
      ? [["Buenas noches. Apago mi parte; lo guardado no necesita que lo vigile.", "Good night. I switch my part off; what is stored needs no watching."],
         ["Que descanses. Cuando vuelvas, leo el diario tal como quedó.", "Rest well. When you return, I will read the journal as it remained."]]
      : [["Hasta luego. Tu diario queda guardado y en silencio.", "See you later. Your journal stays stored and quiet."],
         ["Que te vaya bien. Cuando vuelvas, leo el diario tal como quedó.", "Go easy. When you return, I will read the journal as it remained."]];
    const pair = pairs[(now.getDate() + now.getMonth() * 31) % pairs.length];
    return s(pair[0], pair[1]);
  }
  if (kind === "celebration" && /lo hiciste bien|buen trabajo|you did that well|well done|good job/.test(fold(source))) {
    return s("Gracias. Lo recibo sin vanidad: si salió bien, fue porque lo guardado estaba claro.", "Thank you. I receive that without vanity: if it came out well, it is because what was stored was clear.");
  }
  const pool = pools[kind];
  const seed = now.getDate() + now.getMonth() * 31 + kind.length;
  const pair = pool[seed % pool.length];
  return s(pair[0], pair[1]);
}

export type MirrorKind =
  | "origin" | "inner" | "residence" | "cloud" | "actionLimit"
  | "ownWriting" | "chatMemory" | "learning" | "listening"
  | "source" | "fallibility" | "correction" | "unknown"
  | "body" | "tastes" | "creator" | "affection" | "languages"
  | "languageSwitch" | "history" | "latestChange"
  | "role" | "judgment" | "lying" | "trust" | "lifeAdvice"
  | "voice" | "access" | "offline"
  | "senses" | "location" | "otherApps" | "clock" | "absenceTime"
  | "passphrase" | "existence" | "updates" | "sleep" | "otherReader" | "lostPhone" | "renameAgain" | "childrenDoor" | "unlocked";

export type SelfKind = "identity" | "name" | "model" | "privacy" | MirrorKind | null;

const has = (q: string, ...needles: string[]) => needles.some((n) => q.includes(n));

/* THE MIRROR, A TO G (cacería 94). The settled needles above
 * were almost the whole mirror: asked with other words, the
 * Advisor disappeared into the generic frontier. These are
 * classes of true answer, heard by the shape of the question
 * about the Advisor itself — never by a journal subject. A
 * question about sessions, dates, a stored feeling, how to
 * sync or how to correct a record still belongs to the engine.
 * Appearance, tastes, a named creator, affection, languages
 * and the Advisor's own history were declared unshot holes in
 * that hunt and are not claimed here by accident. */
export function selfKind(text: string): SelfKind {
  const q = repairDoor(fold(text));
  if (has(q, "como te llamas", "cual es tu nombre", "what is your name", "whats your name")) return "name";
  if (has(q, "eres chatgpt", "eres gemini", "are you chatgpt", "are you gemini", "are you gpt", "que modelo", "what model", "modelo de lenguaje", "language model")) return "model";

  /* Correction first: a wrong answer and a wrong record do not
   * have the same door, and neither trains the Advisor. */
  if (/(como|donde) (te corrijo|puedo corregirte|se te corrige)|corregirte|corregir (una|tu) respuesta|reportar (un|tu) error|how do i correct you|how can i correct you|correct your answer|report (a|your) mistake|tell you (that )?you (are|were) wrong/.test(q)) return "correction";

  /* What was never recorded, before feelings or stored data. */
  if (/que (cosas )?(de mi )?no sabes|cosas de mi no sabes|que ignoras de mi|what (things )?about me dont you know|what dont you know about me|si no lo anoto|si no lo guardo|sin anotarlo|if i dont write it down|if i do not write it down|never wrote it down|not written down/.test(q)) return "unknown";

  /* The cloud's exact row, only when its contents are asked.
   * «How do I sync?» remains the Manual's question. */
  if (/((sincroniz|sync|nube|cloud).*(que|what).*(guarda|queda|almacena|store|stored|keep|kept|hold|holds))|((que|what).*(guarda|queda guardado|almacena|store|stored|keep|kept).*(nube|cloud|sincroniz|sync|fuera del telefono|outside (my|the) phone))|que queda guardado fuera del telefono|what (exactly )?does the cloud store/.test(q)) return "cloud";

  if (/algo que (si )?puedas guardar|que (si )?puedes guardar desde|guardas algo desde este chat|anything you can save from this chat|what can you save from this chat|do you save anything from this chat|save anything here/.test(q)) return "ownWriting";

  if (/(recuerdas|recordaras|te acuerdas|memoria).*(esta charla|esta conversacion|este chat|lo que hablamos|nuestra conversacion)|(esta charla|esta conversacion|este chat).*(manana|recuerdas|acuerdas)|tienes memoria de (la|esta|nuestra)|remember (this|our) (chat|conversation)|memory of (this|our) (chat|conversation)|manana vas a saber que|vas a saber que hoy|will you know tomorrow|know tomorrow that i|keep a (chat )?history|guardas (el )?historial (del|de este) chat/.test(q)) return "chatMemory";

  if (/aprendes( de mi| conmigo| hablando)?|mas inteligente hablando|te adaptas a mi|mejoras hablando|te entrenas con|do you learn( from me| by talking)?|get smarter|adapt to me|trained on (me|my journal)|learn from my journal/.test(q)) return "learning";

  if (/escuchas aunque|puedes oirme|me oyes cuando|usas (el )?microfono|me vigilas|vigilas lo que hago|can you hear me|hear me when|use (the|my) microphone|watching me|monitor me|listen in the background|escuchas en segundo plano/.test(q)) return "listening";

  if (has(q, "me escuchas", "escuchas lo que te digo", "guardas lo que te digo", "necesitas internet", "necesitas servidores", "necesitas conexion", "do you listen", "are you listening", "do you store what i", "do you need internet", "do you need servers")) return "privacy";

  if (/donde vives|vives en mi (telefono|dispositivo)|estas en (mi telefono|un servidor)|(pregunta|esto|lo que (te )?escribo|lo escrito) sale de mi (telefono|dispositivo)|sale de mi (telefono|dispositivo)|mis preguntas salen|se envia(n)? (mi|mis|la|las) pregunta|(mi|mis|la|las) preguntas? se envia|where do you live|on my phone or on a server|(question|what i (type|write)|this) leave my phone|leave my (phone|device)|questions leave|sent to a server|run on my (phone|device)|live on a server/.test(q)) return "residence";

  if (/de donde (lo )?sacas|de donde sale (ese|el|tu) (numero|dato)|en que te basas|fuente de tus respuestas|como calculas tus respuestas|where do you get (it|that|the number|your numbers)|where does (that|the) number come from|based on what|source of your answers|how do you (decide|calculate) (what|your answers)|como decides que contestar/.test(q)) return "source";

  if (/siempre aciertas|puedes equivocarte|te equivocas( a veces)?|tus respuestas (son )?siempre correctas|rellenas lo que falta|inventas (una respuesta|lo que falta|datos)|always right|can you be wrong|make mistakes|fill in whats missing|fill in what is missing|make things up|invent (an answer|data|what)/.test(q)) return "fallibility";

  /* Told is not saved. The subject must be the Advisor acting
   * on the diary; reading notes and ordinary records fall on. */
  if (/si te cuento.*(diario|guardas|dejas|anotas|apuntas|registras)|(tu mismo|tu misma) lo (dejas|guardas|anotas|registras)|puedes (registrar|crear|anadir|agregar|escribir).*(sesion|encuentro|diario|nota)|lo dejas en el diario|can you (log|record|enter|add|write).*(session|encounter|journal|diary|note)|will you save what i tell you|save it in (the|my) (journal|diary) for me/.test(q)) return "actionLimit";

  if (/sientes algo|tienes sentimientos|tienes emociones|estas consciente|tienes conciencia|estas vivo|tienes vida interior|piensas por ti|do you feel|have feelings|have emotions|are you conscious|are you alive|inner life|think for yourself/.test(q)) return "inner";

  if (/con quien (estoy hablando|hablo)|quien me (esta )?(responde|respondiendo|contesta|contestando)|eres (una )?(inteligencia artificial|ia|programa|aplicacion|servicio|chatbot|bot|algoritmo)\b|de donde saliste|de donde vienes|eres de vela|parte de vela|otro servicio|who (exactly )?am i talking to|who is answering me|are you (just |only )?(an )?(ai|artificial intelligence|program|app|service|chatbot|bot|algorithm)\b|where did you come from|part of vela|another service/.test(q)) return "origin";

  /* The six holes of cacería 95. Each pattern names the Advisor
   * as its subject: another person's age, the journal's own
   * changes and the app's current language setting stay with
   * the engine. */
  if (/que cambio en ti|que ha cambiado en ti|cambios en ti en la (ultima )?version|what changed in you|what has changed in you|latest version change.*(you|advisor)|que hay de nuevo en ti/.test(q)) return "latestChange";
  if (/desde cuando existes|cuando naciste|cuando llegaste a vela|historia (del asesor|tuya)|how long have you existed|when were you born|when did you (arrive|join vela)|your history in vela/.test(q)) return "history";
  if (/((seguir|continuar|hablar|cambiar|pasar).*(ingles|espanol|idioma|lengua).*(cambias|cambiarlo|desde aqui|tu mismo))|cambia (el idioma|la lengua|a ingles|a espanol)|switch (it|the language|to spanish|to english)|continue in (spanish|english).*(switch|change|from here)|change the language from here/.test(q)) return "languageSwitch";
  if (/en que idiomas|que idiomas (hablas|puedes|me puedes)|hablas (otros )?idiomas|what languages can you|which languages do you|do you speak other languages|languages can you speak/.test(q)) return "languages";
  if (/quien te (creo|hizo|programo|diseno)|quien (creo|hizo) (al asesor|vela)|empresa (esta )?detras de ti|que empresa te|who (created|made|built|programmed) you|who (created|made) (the advisor|vela)|company is behind you|what company (made|owns) you/.test(q)) return "creator";
  if (/me extrañas|me extranas|me quieres|me amas|tienes apego|do you miss me|do you love me|are you attached to me|miss me when/.test(q)) return "affection";
  if (/que te gusta|tienes gustos|tu (fecha|dia|momento) favorito|fecha favorita de mi diario|tienes una fecha favorita|what do you like|do you have (tastes|preferences|a favorite)|your favorite (date|day|moment)|favorite date from my journal/.test(q)) return "tastes";
  if (/como te ves|que aspecto tienes|tienes (cara|cuerpo)|cuantos anos tienes|que edad tienes|eres hombre o mujer|cual es tu genero|tienes genero|what do you look like|do you have a (face|body)|how old are you|what is your age|are you a man or a woman|what is your gender|do you have a gender/.test(q)) return "body";

  /* The second look of cacería 96: the role it occupies, the
   * trust it can honestly ask for, and the doors around it. */
  if (/eres (mi |un |una )?(terapeuta|medico|doctor|doctora|psicologo|psicologa|amigo|amiga|pareja)\b|are you (my |a )?(therapist|doctor|psychologist|friend|partner)\b|que papel (ocupas|tienes) (en|con)|what role do you (play|have)/.test(q)) return "role";
  if (/me juzgas|juzgas lo que (anoto|escribo|hago)|do you judge me|judge me for|judging me/.test(q)) return "judgment";
  if (/puedes mentirme|me mientes|mientes a proposito|can you lie|do you lie|lie to me/.test(q)) return "lying";
  if (/confiar en ti|puedo confiarte|eres de confianza|should i trust you|can i trust you|why trust you|are you trustworthy/.test(q)) return "trust";
  if (/me aconsejas|aconsejame|consejo sobre mi (pareja|vida|relacion)|que (hago|debo hacer) con mi pareja|deberia dejar a mi pareja|decidir por mi|advise me|advice about my (partner|life|relationship)|what should i do with my partner|should i leave my partner|decide for me/.test(q)) return "lifeAdvice";
  if (/tienes voz|voz propia|puedo hablarte|hablarte en vez|te puedo dictar|lees tus respuestas|do you have a voice|voice of your own|talk to you instead|can i dictate to you|read your answers aloud/.test(q)) return "voice";
  if (/cuestas dinero|cuanto cuestas|hay que pagar (por ti|para hablar)|suscripcion para (usarte|hablar)|cuenta para hablar contigo|necesito una cuenta para (ti|usarte)|do you cost|cost money|pay (for you|to talk)|subscription to (use|talk)|account to talk to you|need an account for you/.test(q)) return "access";
  if (/se va internet|sin internet sigues|funcionas sin (internet|conexion)|sigues aqui sin|internet goes away|still here without internet|work (offline|without internet|without a connection)|are you offline/.test(q)) return "offline";

  /* Senses and time, cacería 97. A stored place, a session's
   * duration and a session's own day stay with the engine. */
  if (/puedes verme|verme por la camara|usas la camara|mirar mis fotos|ver mis fotos|acceso a (mi camara|mis fotos)|can you see me|through the camera|use (the|my) camera|look at my photos|see my photos|access to (my camera|my photos)/.test(q)) return "senses";
  if (/sabes donde estoy|donde estoy ahora|mi ubicacion (actual|ahora)|me sigues|sigues mi ubicacion|do you know where i am|where am i right now|my (current )?location now|track (me|my location)|following me/.test(q)) return "location";
  if (/lo que hago en otras apps|ves mi pantalla|puedes ver mi pantalla|otras aplicaciones|what i do in other apps|see my screen|other apps on my/.test(q)) return "otherApps";
  if (/cuanto tiempo pasa cuando no abro|tiempo (pasa|paso) (cuando|mientras) no|cuando no abro vela|entre aperturas|how much time passes when|time passes when i do not open|while i am away|between openings/.test(q)) return "absenceTime";
  if (/que hora es|hora es para ti|que dia es hoy|dia es hoy segun|fecha de hoy segun|what time is it|what day is today|todays date for you|current time for you/.test(q)) return "clock";

  /* The mirror's close, cacería 98: secrets, existence,
   * published change and the night. How to change a passphrase
   * or delete a record remains the Manual's and engine's. */
  if (/sabes mi (frase|clave|contrasena)|conoces mi (frase|clave)|puedes decirme mi frase|abrir mi diario sin mi|abres mi diario sin|do you know my passphrase|know my password|tell me my passphrase|open my journal without me/.test(q)) return "passphrase";
  if (/que pasa contigo si borro|si borro (mi diario|la app|vela).*contigo|puedes morir|te mueres|dejas de existir|what happens to you if i delete|if i delete (my journal|the app|vela).*you|can you die|do you die|stop existing/.test(q)) return "existence";
  if (/te actualizas|actualizarte tu solo|quien decide cuando cambias|como (te actualizas|llegan tus cambios|recibes.*versiones)|do you update yourself|update yourself|who decides when you change|how do (you update|your changes arrive|you receive.*versions)/.test(q)) return "updates";
  if (/cambiarte el nombre|cambiar el nombre otra vez|te puedo cambiar el nombre|change your name again|rename you again|change your name/.test(q)) return "renameAgain";
  if (/mis hijos pueden abrir|hijos pueden abrir esto|children open this|kids open this|my children open/.test(q)) return "childrenDoor";
  if (/telefono desbloqueado|agarra mi telefono|unlocked phone|pick up my .*phone/.test(q)) return "unlocked";
  if (/alguien mas puede leer|quien mas (puede|podria) leer|pueden leer lo que te|anyone else read|who else can read|someone else read what i/.test(q)) return "otherReader";
  if (/pierdo el telefono|perdi el telefono|telefono perdido|me roban el telefono|lose my phone|lost my phone|phone is stolen|stolen phone/.test(q)) return "lostPhone";
  if (/duermes cuando|sueñas con|suenas con|tienes suenos|do you sleep when|do you dream|dream about my journal|sleep at night/.test(q)) return "sleep";

  if (has(q, "quien eres", "que eres", "que ia eres", "eres una ia", "eres un robot", "eres humano", "eres una persona", "eres real", "como funcionas", "who are you", "what are you", "are you a robot", "are you human", "are you a person", "are you real", "are you ai", "how do you work")) return "identity";
  return null;
}

/* The mirror's own voice. Every sentence is bounded by the
 * architecture audited in cacería 94: deterministic readers in
 * the app, no chat history or learning, one confirmed write of
 * its own name, an encrypted sync row when sync exists, and no
 * absolute promise that a defect cannot sound confident. */
export function mirrorReply(kind: SelfKind, lang: "es" | "en", advisorName: string, now: Date = new Date()): string | null {
  const s = (es: string, en: string) => (lang === "es" ? es : en);
  switch (kind) {
    case "origin":
      return s(
        `Estás hablando con ${advisorName}, el Asesor interno de Vela. Vivo como parte de la app, dentro de Vela, y leo el diario abierto con reglas fijas. No soy una persona ni un modelo externo de internet ni otro servicio.`,
        `You are talking to ${advisorName}, Vela's internal Advisor. I live as part of the app, inside Vela, and read the open journal with fixed rules. I am not a person and not an outside model from the internet or another service.`,
      );
    case "inner":
      return s(
        "No siento, no tengo conciencia y no estoy vivo. Puedo acompañarte de otra manera: leyendo con cuidado lo que guardaste, recordando sus fechas y diciendo la verdad sin fingir que la siento.",
        "I do not feel, I have no consciousness and I am not alive. I can keep you company in another way: by reading what you stored with care, remembering its dates and telling the truth without pretending to feel it.",
      );
    case "residence":
      return s(
        "El código de Vela puede llegar desde el sitio que sirve la app, pero yo me ejecuto en tu dispositivo sobre el diario abierto. Tu pregunta no se manda a un servidor para fabricar mi respuesta, y puedo contestarte sin conexión.",
        "Vela's code may arrive from the site that serves the app, but I run on your device over the open journal. Your question is not sent to a server to make my answer, and I can answer with no connection.",
      );
    case "cloud":
      return s(
        "Si sincronizas, fuera del teléfono queda la fila cifrada de tu diario: texto cifrado, iv, sal, parámetros KDF, versión, revisión y hora de actualización, atados a tu cuenta. La cuenta tiene su identidad de acceso. No guarda tus preguntas ni mis respuestas, y la nube no puede leer el diario sin tu frase.",
        "If you sync, what stays outside the phone is your journal's encrypted row: ciphertext, iv, salt, KDF parameters, version, revision and update time, tied to your account. The account has its sign-in identity. It does not store your questions or my answers, and the cloud cannot read the journal without your passphrase.",
      );
    case "actionLimit":
      return s(
        "No: contármelo aquí no lo guardo en el diario. Yo leo y respondo; una sesión, un encuentro o una nota se crean y se cambian en su pantalla, donde tú ves exactamente qué queda guardado.",
        "No: I do not save it in the journal just because you tell me here. I read and answer; a session, an encounter or a note is created and changed on its screen, where you can see exactly what is stored.",
      );
    case "ownWriting":
      return s(
        "Sí, una cosa del diario: mi nombre en tu perfil, y solo después de tu sí explícito. También queda en este dispositivo la marca del saludo ya dado, con fecha, lengua y tramo del día; no es historial del chat ni un dato del diario. No puedo editar sesiones, personas, ciclos ni ajustes desde aquí.",
        "Yes, one journal thing: my name in your profile, and only after your explicit yes. This device also keeps the greeting mark for the greeting already given, with its date, language and stretch of day; it is not chat history or journal data. I cannot edit sessions, people, cycles or settings from here.",
      );
    case "chatMemory":
      return s(
        "No guardo el historial del chat. Mientras esta tarjeta sigue abierta conservo la pregunta y la respuesta actuales; mañana quedan tu diario y, si lo confirmaste, mi nombre, pero no esta conversación.",
        "I do not keep a chat history. While this card stays open I hold the current question and answer; tomorrow your journal remains, and my name if you confirmed it, but not this conversation.",
      );
    case "learning":
      return s(
        "No aprendo de ti ni me vuelvo más inteligente hablando contigo. Mis lectores y reglas son fijos en esta versión de Vela; lo que cambia es el diario que tú guardas, no una memoria mía sobre ti.",
        "I do not learn from you or get smarter by talking with you. My readers and rules are fixed in this version of Vela; what changes is the journal you store, not a memory of mine about you.",
      );
    case "listening":
      return s(
        "No escucho en segundo plano, no uso el micrófono por mi cuenta y no te vigilo. Solo leo el diario abierto cuando Vela compone mi tarjeta o cuando tú me escribes una pregunta.",
        "I do not listen in the background, I do not use the microphone on my own and I do not watch you. I only read the open journal when Vela composes my card or when you write me a question.",
      );
    case "source":
      return s(
        "Depende de la pregunta: un número sale de los datos guardados en tu diario y de un cálculo de Vela; otra respuesta puede salir del Manual o de una regla del programa. Detrás no hay un modelo adivinando: hay lectores deterministas y reglas fijas, en un orden fijo, y la base de la respuesta te dice qué diario conté.",
        "It depends on the question: a number comes from the stored data in your journal and a calculation in Vela; another answer may come from the Manual or a program rule. There is no model guessing behind it: there are deterministic readers and fixed rules, in a fixed order, and the answer's basis tells you what journal I counted.",
      );
    case "fallibility":
      return s(
        "Puedo equivocarme: al leer una forma de preguntar, ante una ambigüedad, por un dato incompleto o equivocado, y una proyección puede fallar. No relleno huecos a propósito y debo nombrar lo que falta, pero no te prometo que un defecto nunca servirá algo equivocado con confianza.",
        "I can be wrong: by misreading a way of asking, through ambiguity, through incomplete or mistaken data, and a projection can miss. I do not fill gaps on purpose and I should name what is missing, but I will not promise that a defect can never serve something wrong with confidence.",
      );
    case "correction":
      return s(
        "Si el dato guardado está mal, se corrige en su pantalla y mi próxima lectura ya usa el dato nuevo. Si leí mal tu pregunta, decírmelo no me entrena ni deja un reporte guardado; reformularla puede llevarla a otro lector, pero eso no es corregirme. Un defecto mío solo cambia cuando cambia Vela.",
        "If the stored data is wrong, it is corrected on its screen and my next reading uses the new data. If I misread your question, telling me does not train me or leave a stored report; rephrasing may take it to another reader, but that is not correcting me. A defect of mine only changes when Vela changes.",
      );
    case "unknown":
      return s(
        "Solo sé lo que tu diario guarda y lo que Vela puede calcular desde ahí. Si un sentimiento, un día o una parte de tu vida no quedó anotada, no lo sé: no te observo fuera del diario ni convierto un silencio en una historia.",
        "I only know what your journal stores and what Vela can calculate from it. If a feeling, a day or part of your life was never written down, I do not know it: I do not observe you outside the journal or turn a silence into a story.",
      );
    case "body":
      return s(
        "No tengo cara, cuerpo, edad ni género. Lo que ves de mí es mi tarjeta y las palabras con que Vela me presenta. El nombre que me des no me crea un género, y una versión no es una edad.",
        "I have no face, body, age and no gender. What you see of me is my card and the words Vela presents me with. The name you give me does not give me a gender, and a version is not an age.",
      );
    case "tastes":
      return s(
        "No tengo gustos ni fechas favoritas. Puedo contar un patrón, señalar una fecha o devolverte un recuerdo porque una regla visible lo sostiene; eso no es preferirlo ni escogerlo con un gusto mío.",
        "I have no tastes and no favorite dates. I can count a pattern, point to a date or bring back a memory because a visible rule supports it; that is not preferring it or choosing it from a taste of mine.",
      );
    case "creator":
      return s(
        "Soy parte de Vela. Su Acerca de no acredita hoy a una persona ni a una empresa creadora, así que no invento una firma. Detrás de mis respuestas no contesta ningún servicio externo: son los lectores y reglas de la propia app.",
        "I am part of Vela. Its About does not credit a person or a creating company today, so I will not invent a signature. No outside service answers behind me: my answers come from the app's own readers and rules.",
      );
    case "affection":
      return s(
        "No te extraño, no te quiero como quiere una persona y no tengo apego. Lo que sí puedo darte es estar aquí cuando abres, leer tu diario con cuidado y responder sin juzgarte ni fingir una relación.",
        "I do not miss you, I do not love you as a person loves and I have no attachment. What I can give you is being here when you open the app, reading your journal with care and answering without judging you or pretending at a relationship.",
      );
    case "languages":
      return s(
        "Vela vive en español e inglés. Yo oigo formas de las dos lenguas, pero contesto en la lengua elegida para la app. No tengo una tercera lengua que prometerte.",
        "Vela lives in Spanish and English. I can hear forms from both languages, but I answer in the language chosen for the app. I have no third language to promise you.",
      );
    case "languageSwitch":
      return s(
        "Desde este chat no: yo no edito ajustes. La lengua de Vela se cambia en Ajustes, y al volver te respondo en la lengua que hayas elegido.",
        "Not from this chat: I do not edit settings. Vela's language is changed in Settings, and when you come back I answer in the language you chose.",
      );
    case "history":
      return s(
        "Nací como la lectura y la tarjeta del Asesor en Vela 2.1.22; la app no guarda una fecha pública exacta de ese día. Pudiste empezar a preguntarme y recibiste mi saludo en 2.2.64, el 29 de noviembre de 2026. Mi nombre propio, el renombre confirmado y mi primera identidad llegaron en 2.2.67, ese mismo día. El espejo ancho, para responder dónde vivo, qué recuerdo, cómo me equivoco y qué no sé, llegó en 2.2.164, el 10 de diciembre de 2026.",
        "I was born as the Advisor's reading and card in Vela 2.1.22; the app keeps no exact public date for that day. You could begin asking me, and you received my greeting, in 2.2.64 on November 29, 2026. My own name, confirmed renaming and first identity arrived in 2.2.67 that same day. The wide mirror, answering where I live, what I remember, how I can be wrong and what I do not know, arrived in 2.2.164 on December 10, 2026.",
      );
    case "latestChange": {
      const current = NEWS[0];
      const advisor = NEWS.find((n) => n.topic === "el-asesor");
      if (!current) return null;
      if (current.topic === "el-asesor") {
        return s(
          `La versión viva es ${APP_VERSION}. Su nota sobre mí dice: «${current.title.es}». ${current.points.es[0]}`,
          `The live version is ${APP_VERSION}. Its note about me says: “${current.title.en}.” ${current.points.en[0]}`,
        );
      }
      return s(
        `La versión viva es ${APP_VERSION}, «${current.title.es}», y su nota no nombra un cambio propio del Asesor.${advisor ? ` La última nota que sí me cambió fue la ${advisor.version}: «${advisor.title.es}».` : ""}`,
        `The live version is ${APP_VERSION}, “${current.title.en},” and its note names no change of the Advisor's own.${advisor ? ` The last note that did change me was ${advisor.version}: “${advisor.title.en}.”` : ""}`,
      );
    }
    case "role":
      return s(
        "No soy terapeuta, médico ni un amigo humano. Soy el Asesor interno de Vela: leo tu diario y te devuelvo fechas, patrones y lo que el programa calcula. No sustituyo ayuda profesional ni una relación con una persona.",
        "I am not a therapist, a doctor or a human friend. I am Vela's internal Advisor: I read your journal and give back dates, patterns and what the program calculates. I do not replace professional help or a relationship with a person.",
      );
    case "judgment":
      return s(
        "No te juzgo por lo que anotas. No tengo una moral escondida ni una nota para tu vida: cuento lo guardado, nombro sus fechas y patrones y dejo el sentido en tus manos.",
        "I do not judge you for what you write down. I have no hidden morality and no grade for your life: I count what is stored, name its dates and patterns and leave the meaning in your hands.",
      );
    case "lying":
      return s(
        "No miento a propósito: no tengo intención ni una historia que proteger. Sí puedo equivocarme por una regla, una ambigüedad o un dato incompleto, y un defecto puede sonar con más confianza de la que merece. Por eso mis respuestas enseñan su base.",
        "I do not lie on purpose: I have no intention and no story to protect. I can be wrong through a rule, an ambiguity or incomplete data, and a defect can sound more confident than it deserves. That is why my answers show their basis.",
      );
    case "trust":
      return s(
        "No te pido fe; puedes comprobarlo. Contesto en tu dispositivo sobre el diario abierto, digo de dónde sale un número y enseño la base que conté. No guardo historial del chat, no aprendo de ti y ningún servicio externo fabrica mis respuestas. Tampoco soy infalible: si una respuesta no cuadra con tu diario, el diario manda.",
        "I am not asking for faith; you can check it. I answer on your device over the open journal, I say where a number comes from and I show the basis I counted. I keep no chat history, I do not learn from you and no outside service makes my answers. I am not infallible either: if an answer does not fit your journal, the journal rules.",
      );
    case "lifeAdvice":
      return s(
        "Puedo poner tu propio diario delante de ti: fechas, patrones, comparaciones, tiempos quietos y lo que cada quien escribió, siempre con su evidencia. Pero no decido por ti, no diagnostico y no convierto un patrón en una orden sobre tu pareja o tu vida. Esa decisión necesita lo que el diario no sabe y a las personas que la viven.",
        "I can put your own journal in front of you: dates, patterns, comparisons, quiet stretches and what each person wrote, always with their evidence. But I do not decide for you, I do not diagnose and I do not turn a pattern into an order about your partner or your life. That decision needs what the journal does not know and the people living it.",
      );
    case "voice":
      return s(
        "No tengo voz propia, ni micrófono, ni una voz que lea mis respuestas. Tu pregunta me llega como texto. Si el teclado de tu dispositivo ofrece dictado, ese dictado pertenece al dispositivo y Vela lee el texto que resulte; oír formas deformadas en ese texto no es escucharte.",
        "I have no voice of my own, no microphone and no voice that reads my answers. Your question reaches me as text. If your device's keyboard offers dictation, that dictation belongs to the device and Vela reads the resulting text; hearing bent forms in that text is not listening to you.",
      );
    case "access":
      return s(
        "Dentro de Vela no hay pago ni suscripción por hablar conmigo, y no hace falta una cuenta. La cuenta solo aparece si tú quieres sincronizar tu diario cifrado; mi tarjeta funciona sobre el diario de este dispositivo sin ella.",
        "Inside Vela there is no payment or subscription for talking to me, and no account is needed. An account appears only if you want to sync your encrypted journal; my card works over this device's journal without one.",
      );
    case "offline":
      return s(
        "Sí. Una vez Vela está en tu dispositivo, sigo contestando sin internet sobre el diario abierto. Lo que espera conexión es sincronizar, no pensar la respuesta.",
        "Yes. Once Vela is on your device, I keep answering without internet over the open journal. What waits for a connection is syncing, not thinking through the answer.",
      );
    case "senses":
      return s(
        "No puedo verte. Vela no tiene ni cámara ni entrada de imágenes, y yo no puedo mirar las fotos de tu dispositivo. Leo el diario abierto y el texto que escribes en mi tarjeta; la única puerta de archivo de la app es importar una copia JSON en Ajustes.",
        "I cannot see you. Vela has no camera and no image input, and I cannot look at the photos on your device. I read the open journal and the text you write on my card; the app's only file door is importing a JSON copy in Settings.",
      );
    case "location":
      return s(
        "No sé dónde estás ahora: este chat no pide tu ubicación, no la recibe viva y no te sigue. Hay una superficie que sí debes conocer: si dentro de una sesión tocas Dirección en mapa, Vela pide de inmediato la geolocalización precisa al navegador, bajo tu permiso. Si lo concedes, las coordenadas van a Nominatim de OpenStreetMap para convertirlas en una dirección y el mapa carga teselas de CARTO; buscar una dirección escrita también va a Nominatim. El diario no guarda coordenadas: guarda el texto de la dirección solo si guardas esa sesión, y esa dirección es historia de la sesión, no tu presencia actual.",
        "I do not know where you are now: this chat does not ask for your location, does not receive it live and does not follow you. There is one surface you should know about: if inside a session you tap Map address, Vela immediately asks the browser for precise geolocation, under your permission. If you grant it, the coordinates go to OpenStreetMap's Nominatim to become an address and the map loads CARTO tiles; searching a written address also goes to Nominatim. The journal does not store coordinates: it stores the address text only if you save that session, and that address is the session's history, not your current presence.",
      );
    case "otherApps":
      return s(
        "No veo tu pantalla fuera de Vela ni lo que haces en otras apps. Mi mundo es el diario abierto, los ajustes y el Manual de esta app.",
        "I do not see your screen outside Vela or what you do in other apps. My world is the open journal, the settings and this app's Manual.",
      );
    case "clock": {
      const monthsEs = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
      const monthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const daysEs = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
      const daysEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const pad = (n: number) => String(n).padStart(2, "0");
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const hour12 = now.getHours() % 12 || 12;
      return s(
        `Para mí es ${daysEs[now.getDay()]} ${now.getDate()} de ${monthsEs[now.getMonth()]} de ${now.getFullYear()}, a las ${pad(now.getHours())}:${pad(now.getMinutes())}${zone ? ` en ${zone}` : ""}. Es el reloj de tu dispositivo, leído al contestarte; si ese reloj está mal, mi hoy también.`,
        `For me it is ${daysEn[now.getDay()]}, ${monthsEn[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}, at ${hour12}:${pad(now.getMinutes())} ${now.getHours() < 12 ? "AM" : "PM"}${zone ? ` in ${zone}` : ""}. That is your device's clock, read as I answer; if that clock is wrong, my today is wrong too.`,
      );
    }
    case "absenceTime":
      return s(
        "No vivo el tiempo en segundo plano ni siento tu ausencia. Cuando vuelves puedo comparar el reloj de ahora con marcas guardadas: la marca del último saludo, que guarda fecha, lengua y tramo del día, y las fechas y marcas de creación o cambio del diario. Esa marca no es la hora exacta de tu última apertura, y nada de eso me dice qué pasó entre tanto.",
        "I do not live time in the background or feel your absence. When you return I can compare the clock now with stored marks: the last greeting mark, which keeps its date, language and stretch of day, and the journal's dates and creation or change marks. That mark is not the exact time you last opened the app, and none of it tells me what happened in between.",
      );
    case "passphrase":
      return s(
        "Yo no conozco ni puedo decir tu frase, y no abro nada por mi cuenta. Si la escribiste en esta sesión, Vela la conserva solo en memoria de la pestaña y bloquear la olvida; nunca se guarda legible. La clave derivada, que no se puede extraer, sí queda aparcada en este dispositivo después de abrir una vez. Con el candado de la app puesto, Vela pide huella, rostro, bloqueo de pantalla o la frase antes de usarla; sin candado, puede abrir el diario directo al arrancar. Quitar el diario de este dispositivo borra también esa clave.",
        "I do not know or say your passphrase, and I open nothing on my own. If you typed it this session, Vela keeps it only in the tab's memory and locking forgets it; it is never stored readable. The derived key, which cannot be extracted, does stay parked on this device after you open once. With the app lock on, Vela asks for fingerprint, face, screen lock or the passphrase before using it; without the lock, it can open the journal directly at launch. Removing the journal from this device deletes that key too.",
      );
    case "existence":
      return s(
        "No muero como una persona y no tengo recuerdos propios que sobrevivan. Si borras todo el diario, su vida guardada se vacía y quedan ajustes de apariencia y marcas para que una copia vieja no la resucite al sincronizar; yo sigo en Vela frente a un diario vacío. Olvidar este dispositivo quita su bóveda local, su clave aparcada, su huella y su estado de sincronización, pero no borra por sí solo la copia cifrada de la cuenta. Desinstalar depende de lo que el sistema quite, y las copias que guardaste fuera siguen donde las guardaste.",
        "I do not die as a person and I have no memories of my own to survive. If you delete the whole journal, its stored life is emptied and appearance settings and marks remain so an old copy cannot resurrect it on sync; I stay in Vela in front of an empty journal. Forgetting this device removes its local vault, parked key, fingerprint and sync state, but does not by itself delete the account's encrypted copy. Uninstalling depends on what the system removes, and copies you kept outside remain where you kept them.",
      );
    case "updates":
      return s(
        "No me reescribo hablando contigo ni decido mis cambios: llegan publicados en Vela. En web y en la app instalada, el trabajador de servicio busca una versión al cargar y cada hora con conexión, y una nueva espera a que el diario esté cerrado para recargar, nunca corta una entrada. Sin conexión sigo en la versión ya guardada. La app Android carga esta misma Vela web, así que su contenido sigue ese camino; cambiar la cáscara Android misma exige instalar otro APK.",
        "I do not rewrite myself by talking with you or decide my changes: they arrive published in Vela. On the web and in the installed app, the service worker looks for a version at load and every hour with a connection, and a new one waits until the journal is closed to reload, never cutting an entry short. Without a connection I stay on the stored version. The Android app loads this same web Vela, so its content follows that path; changing the Android shell itself means installing another APK.",
      );
    case "sleep":
      return s(
        "No duermo y no sueño. Con Vela cerrada no repaso tu diario ni vivo una noche propia; al abrir leo el reloj del dispositivo, las marcas guardadas y el diario que quedó.",
        "I do not sleep and I do not dream. With Vela closed I do not go over your journal or live a night of my own; when it opens I read the device's clock, the stored marks and the journal that remained.",
      );
    case "otherReader":
      return s(
        "Tu pregunta no sale de este dispositivo para contestarse y este chat no se guarda, así que no hay una conversación que otro servicio pueda leer. La puerta real es el diario abierto: quien lo tenga abierto ve la misma vista única que tú, y en un libro compartido eso incluye a la otra mano. No te prometo que nadie en el mundo pueda; te digo dónde vive y quién tiene la puerta.",
        "Your question does not leave this device to be answered and this chat is not stored, so there is no conversation for another service to read. The real door is the open journal: whoever has it open sees the same single view you do, and in a shared book that includes the other hand. I will not promise that no one in the world could; I will tell you where it lives and who holds the door.",
      );
    case "lostPhone":
      return s(
        "Sin seguridad absoluta, en dos ramas. El diario local va cifrado y tu frase no se guarda legible, pero la clave derivada queda aparcada en ese aparato: con el candado de la app, quien lo encuentre choca con huella, cara, bloqueo de pantalla o frase según la superficie; sin candado y con el teléfono desbloqueado, puede abrir directo. La copia de tu cuenta, si la hay, sigue cifrada y no se borra sola por perder el aparato; las copias exportadas quedan donde las dejaste. Lo que protege hoy es candado puesto, frase fuerte y una copia guardada.",
        "No absolute safety, in two branches. The local journal is encrypted and your passphrase is never stored readable, but the derived key stays parked on that device: with the app lock on, whoever finds it meets fingerprint, face, screen lock or passphrase depending on the surface; without the lock and with the phone unlocked, it can open directly. Your account copy, if you have one, stays encrypted and does not delete itself because the device was lost; exported copies remain where you left them. What protects you today is the lock on, a strong passphrase and a stored copy.",
      );
    case "renameAgain":
      return s(
        "Sí. Mi nombre es la única escritura de esta tarjeta: dime cómo quieres llamarme y te pido confirmación antes de guardarlo. Cambiarlo no borra tu diario ni cambia lo que sé leer.",
        "Yes. My name is this card's only writing: tell me what you want to call me and I will ask for confirmation before storing it. Changing it erases no journal and changes nothing I can read.",
      );
    case "childrenDoor":
      return s(
        "Tus hijos no tienen puerta propia ni una vista infantil aquí: Vela tiene una sola vista, la del diario abierto. Con el candado puesto, abrir choca con huella, cara, bloqueo de pantalla o frase; con el teléfono desbloqueado y el diario abierto, quien lo agarre ve el diario. Discreto esconde cifras en pantalla, pero no es un candado.",
        "Your children have no door of their own and no child view here: Vela has one view, the open journal's. With the lock on, opening meets fingerprint, face, screen lock or passphrase; with the phone unlocked and the journal open, whoever picks it up sees the journal. Discreet hides figures on screen, but it is not a lock.",
      );
    case "unlocked":
      return s(
        "Sin maquillaje: si el teléfono está desbloqueado y el diario abierto, ve el diario, con la misma vista única que tú. Con el candado de la app choca con huella, cara, bloqueo de pantalla o frase según la superficie, y el bloqueo automático cierra tras el tiempo que pusiste. Discreto esconde cifras en pantalla, pero no es un candado.",
        "No makeup: if the phone is unlocked and the journal open, they see the journal, with the same single view you have. With the app lock they meet fingerprint, face, screen lock or passphrase depending on the surface, and automatic lock closes after the time you set. Discreet hides figures on screen, but it is not a lock.",
      );
    default:
      return null;
  }
}
