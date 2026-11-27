/* WAVE27-PREGNANCY-PARITY2 — Round 5 Wave 5 (2.2.50): the
 * pregnancy reader's second parity cure (RT5-H2 P5-1..P5-14).
 * The shared kinship table lacked the article "a/an", the spoken
 * relations (stepmom, auntie, granny, comadre) and the titles at
 * the subject/recipient doors; the correction inheritance kept a
 * private pre-R4 marker list; "another one" opened no event;
 * "resultados" donated a phantom count; bare "examen" filed
 * blood and medical exams; the seeming verbs, the "they" of
 * people, "no solo", third-person expecting and "a month ago"
 * were all unheard. Specimens verbatim from the hunter's report;
 * fake data only.
 * Run: node ../run-ts-test.mjs tests/wave27-pregnancy-parity2.ts */
import { readPregnancy } from "../src/lib/vela/pregnancy";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const read = (text: string, date = "2026-11-08") => readPregnancy([{ date, source: text, notes: "" }]);
const total = (text: string, result: "positive" | "negative", date?: string) =>
  read(text, date).tests.filter((t) => t.result === result).reduce((n, t) => n + t.count, 0);
const none = (text: string) => read(text).tests.length === 0 && read(text).reason === null;

/* P5-1 — the article "a/an" (kinship) */
check("P5-1 a friend", none("A friend took a pregnancy test. It was positive."));
check("P5-1 an aunt", none("An aunt took a pregnancy test. It was positive."));
check("P5-1 a coworker, reported", none("She said a coworker took a pregnancy test, it was positive."));

/* P5-2 — the spoken relations */
check("P5-2 stepmom", none("Her stepmom took a pregnancy test. It was positive."));
check("P5-2 stepdad", none("Her stepdad took a pregnancy test. It was positive."));
check("P5-2 auntie", none("Her auntie took a pregnancy test. It was positive."));
check("P5-2 granny", none("Her granny took a pregnancy test. It was positive."));
check("P5-2 comadre", none("Su comadre se hizo una prueba de embarazo. Salio positiva."));
check("P5-2 compadre", none("Su compadre se hizo una prueba de embarazo. Salio positiva."));

/* P5-3 — titles at the subject and recipient doors */
check("P5-3 Mom took", none("Mom took a pregnancy test. It was positive."));
check("P5-3 a mi mama", none("Le compre una prueba de embarazo a mi mama. Salio positiva."));
check("P5-3 for my mom", none("She bought a pregnancy test for my mom, it was positive."));

/* P5-4 — the correction inheritance speaks the shared inventory */
check("P5-4 sorry", total("She took a pregnancy test, it was positive, sorry, negative.", "negative") === 1 &&
  total("She took a pregnancy test, it was positive, sorry, negative.", "positive") === 0);
check("P5-4 en realidad", total("Se hizo una prueba de embarazo, salio positiva, en realidad, negativa.", "negative") === 1 &&
  total("Se hizo una prueba de embarazo, salio positiva, en realidad, negativa.", "positive") === 0);
check("P5-4 lo siento", total("She took a pregnancy test, it was positive, lo siento, negative.", "negative") === 1 &&
  total("She took a pregnancy test, it was positive, lo siento, negative.", "positive") === 0);

/* P5-5 — the appositive comma */
check("P5-5 la mayor", none("Mi hermana, la mayor, se hizo una prueba de embarazo. Salio positiva."));
check("P5-5 the nurse", none("Her sister, the nurse, took a pregnancy test. It was positive."));

/* P5-6 — report and display frames */
check("P5-6 says", total("She took a pregnancy test. The test says positive.", "positive") === 1);
check("P5-6 dice", total("Se hizo una prueba de embarazo. La prueba dice positivo.", "positive") === 1);
check("P5-6 mostro", total("Se hizo una prueba de embarazo. La prueba mostro positivo.", "positive") === 1);
check("P5-6 arrojo", total("Se hizo una prueba de embarazo. La prueba arrojo positivo.", "positive") === 1);
check("P5-6 orphan says", total("It says positive. She took a pregnancy test.", "positive") === 1);

/* P5-7 — another one is an event; the plural verdict covers both */
check("P5-7 one and another", total("She took a pregnancy test. She took another one. The results were negative.", "negative") === 2,
  JSON.stringify(read("She took a pregnancy test. She took another one. The results were negative.").tests));
check("P5-7 two and another", total("She took two pregnancy tests. She took another one. The results were negative.", "negative") === 3,
  JSON.stringify(read("She took two pregnancy tests. She took another one. The results were negative.").tests));

/* P5-8 — "resultados" is not the number two */
check("P5-8 resultados", total("Se hizo una prueba de embarazo. Los resultados fueron negativos.", "negative") === 1,
  JSON.stringify(read("Se hizo una prueba de embarazo. Los resultados fueron negativos.").tests));

/* P5-9 — other exams */
check("P5-9 sangre", none("Se hizo un examen de sangre. Salio negativo."));
check("P5-9 medico", none("Se hizo un examen medico completo. El examen salio negativo."));

/* P5-10 — the seeming verbs */
check("P5-10 seems", read("It seems she is pregnant.").reason === null);
check("P5-10 apparently", read("Apparently she is pregnant.").reason === null);
check("P5-10 looks like", read("It looks like she is pregnant.").reason === null);

/* P5-11 — the "they" of people */
check("P5-11 supportive", read("She took a pregnancy test. They were positive and supportive, whatever it said.").tests.length === 0);

/* P5-12 — "no solo" is emphasis */
check("P5-12 no solo", total("La prueba de embarazo no solo salio positiva.", "positive") === 1);

/* P5-13 — third-person expecting and the fiancee */
check("P5-13 ella esperando", read("Ella esta esperando un bebe.").reason !== null);
check("P5-13 Ana esperando", read("Ana esta esperando un bebe.").reason !== null);
check("P5-13 fiancee", read("My fiancee is pregnant.").reason !== null);

/* P5-14 — a month ago */
{
  const r = read("She took a pregnancy test a month ago, it was positive.", "2026-11-08");
  check("P5-14 a month ago", r.tests.length === 1 && r.tests[0].date === "2026-10-08", JSON.stringify(r.tests));
}

/* Controls — the standing pins */
check("C sister pin", none("Her sister took a pregnancy test. It was positive."));
check("C her own test", total("She took a pregnancy test. It was positive.", "positive") === 1 && read("She took a pregnancy test. It was positive.").reason !== null);
check("C twice both", total("She took a pregnancy test twice, both were negative.", "negative") === 2);
check("C bare examen heard", total("Se hizo un examen. Salio positivo.", "positive") === 1);
check("C they = the tests", total("She took two pregnancy tests. They were positive.", "positive") === 2);
check("C sister called pin", total("Her sister called during dinner, she took a pregnancy test, it was positive.", "positive") === 1);

console.log(`WAVE27-PREGNANCY-PARITY2: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
