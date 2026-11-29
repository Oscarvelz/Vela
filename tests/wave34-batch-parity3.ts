/* WAVE34 — Round 6 Wave 6: batch parity III (RT6-H2 BT-A..J).
 *
 * BT-A: NAME_STOP's number words ended at twelve/diez and
 * "thirteen pizzas" / "trece personas" invented saved partners.
 * The number vocabulary itself is completed (the teens are a
 * closed class) and a word the counter knows as a number is
 * never a discovered name.
 * BT-B: the overall loop's foreign refusal knew only
 * determiner-led subjects; a bare relation or title opening the
 * sentence ("Mom had an amazing time") scored her night. The
 * refusal gains the clause-initial arm the pregnancy doors
 * carry.
 * BT-C: CALL_EVENT was defeated by a place signal ("called three
 * times from the car" — the car is the call's circumstance, not
 * encounter evidence: place nouns no longer rescue a call
 * tally), and its noun arm poisoned the encounter's own sentence
 * ("una llamada nos interrumpio" made the encounter foreign to
 * itself). A noun-only call mention is foreign only when the
 * encounter does not anchor the sentence.
 * BT-D: dayWeather knew only dia/day, copula first: the night
 * and the inverted frame ("el dia fue tranquilo") minted
 * sessions. Both frames are the day's weather now.
 * BT-E: the temporal-after strip learns church/iglesia/misa.
 * BT-F: the fraction's named-thing list learns the bare room.
 * BT-G: LASTED_SUBJECT_BEFORE learns commute/trayecto.
 * BT-H: solo's twins — the Spanish day-frame guard (estuve solo
 * todo el dia), "stayed" in the alone copula list, and the
 * comment verbs (comento) in SOLO_RE's speech lookahead.
 * BT-I: antibiotics/antibioticos join the three event lists.
 * BT-J: the going-to guard learns church/iglesia.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { parseBatch } = await import("../src/lib/vela/batch");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const NOW = new Date(2026, 10, 15, 12, 0);
const EN = { lang: "en" as const, partners: ["Ana", "Lucía", "Sofía", "Marco"] };
const ES = { lang: "es" as const, partners: ["Ana", "Lucía", "Sofía", "Marco"] };
const one = (text: string, ctx = EN) => parseBatch(text, NOW, ctx);

/* BT-A */
check("BT-A: thirteen invents no partner", one("Oct 25, I picked up thirteen pizzas on the way home, twice in the bedroom").every((e) => e.partnerName !== "Thirteen"));
check("BT-A: trece invents no partner", one("Oct 25, recogi a trece personas del trabajo, dos veces en el hotel", ES).every((e) => e.partnerName !== "Trece"));
check("BT-A: a real count still counts", one("Oct 25 with Ana, twice in the bedroom")[0]?.count === 2);

/* BT-B */
check("BT-B: Mom's amazing time scores nothing", (one("Oct 25 with Ana, twice. Mom had an amazing time at the wedding.")[0]?.overall ?? 0) === 0);
check("BT-B: Sister's amazing night scores nothing", (one("Oct 25 with Ana, twice. Sister felt amazing all night.")[0]?.overall ?? 0) === 0);
check("BT-B: her own verdict still scores", (one("Oct 25 with Ana, twice, it was amazing")[0]?.overall ?? 0) === 5);

/* BT-C */
check("BT-C: a call from the car lends no count", one("Oct 25 with Ana, twice. She called three times from the car.").length === 1 && one("Oct 25 with Ana, twice. She called three times from the car.")[0]?.count === 2);
check("BT-C: an interrupting call refuses nothing", one("Oct 25 con Ana, dos veces, pero una llamada nos interrumpio", ES)[0]?.count === 2);
check("BT-C: the pinned call tally is still refused", one("Oct 25, llame tres veces hace una semana", ES).length === 0);

/* BT-D */
check("BT-D: a quiet night mints no session", one("Oct 25, fue una noche tranquila, me dormi temprano", ES).length === 0);
check("BT-D: the inverted day frame mints no session", one("Oct 25, el dia fue tranquilo, me dormi temprano", ES).length === 0);
check("BT-D: the pinned day frame still files nothing", one("Oct 25, fue un dia tranquilo, me dormi temprano", ES).length === 0);

/* BT-E */
check("BT-E: after church keeps the place", one("Oct 25, after church at the hotel with Ana, twice")[0]?.place === "Hotel");

/* BT-F */
check("BT-F: the bare room's fraction scores nothing", (one("Oct 25 with Ana, the room was 9/10, twice")[0]?.overall ?? 0) === 0);

/* BT-G */
check("BT-G: the commute lends no duration", (one("Oct 25 with Ana, the commute lasted 2 hours, twice")[0]?.durationMins ?? 0) === 0);

/* BT-H */
check("BT-H: estuve solo todo el dia brands nothing", one("Oct 25, estuve solo todo el dia, agotado", ES).length === 0);
check("BT-H: stayed alone all day brands nothing", one("Oct 25, I stayed alone all day, exhausted").length === 0);
check("BT-H: solo comento brands nothing", one("Oct 25, solo comento que fue un dia largo, me dormi temprano", ES).length === 0);
check("BT-H: a genuine solo still brands", one("Oct 25, solo en el hotel, una vez", ES)[0]?.solo === true);

/* BT-I */
check("BT-I: a round of antibiotics is no round", (one("Oct 25 with Ana. Her second round of antibiotics starts tomorrow.")[0]?.count ?? 0) === 1);
check("BT-I: two rounds of antibiotics are no rounds", (one("Oct 25 with Ana, condom. She starts two rounds of antibiotics tomorrow.")[0]?.count ?? 0) === 1);

/* BT-J */
check("BT-J: going to church counts nothing", (one("Oct 25, my second time going to church this month; home with Ana, condom")[0]?.count ?? 0) === 1);

console.log(`WAVE34-BATCH-PARITY3: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
