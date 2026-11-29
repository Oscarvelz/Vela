/* WAVE33 — Round 6 Wave 5: pregnancy parity III (RT6-H2 PG-A..K).
 *
 * PG-A: the another-one door never got the recipient judgment its
 * noun sibling carries — "another one for her sister" filed the
 * sister's test as hers. The door now reads the recipient after
 * the phrase, like the noun door reads it after the noun.
 * PG-J: the same door opened an event with no test noun anywhere
 * in the entry (the vitamins' "another one"). The door now
 * requires an antecedent: a test named earlier in the entry.
 * PG-C/PG-B: the bare-examen kind list was an enumeration (covid
 * and breast exams filed). The kind is now judged by
 * construction: an "examen de <kind>" is that kind's exam —
 * embarazo lives, every other stated kind is dead to this
 * reader, and a clause that re-specifies embarazo revives what
 * a dead exam had closed (PG-B).
 * PG-F: kinship's table knew "boss" but not jefe/jefa; the
 * Spanish twins join RELATIONS_SRC, so every door built on the
 * table hears them.
 * PG-G: the bare-esta door had no named-subject judgment: any
 * article-led or named subject walked through ("La doctora esta
 * embarazada" filed clean). By construction: an article- or
 * possessive-led noun phrase, or a capitalized name, in subject
 * position before "esta embarazada" is a third person; a bare
 * subject and the pronouns keep the owner's reading, in parity
 * with "she's pregnant".
 * PG-K: RESULT_FRAME demanded copula + whitespace, so "It's
 * positive." filed nothing. The contracted copula is a frame.
 * PG-D: the appositive strip lifted only bare noun phrases; a
 * relative-clause appositive (", who lives abroad,",
 * ", la que vive lejos,") kept the shield. The strip lifts
 * relative clauses too.
 * PG-E: the they-of-people guard listed seven attitude
 * adjectives. Inverted by construction: a clause-initial "they"
 * verdict coordinated with a NON-result word is people's
 * attitude, whatever the adjective; coordinated with another
 * result it stays a verdict.
 * PG-H: "pop" the title fired inside the compound "a pop
 * concert" and killed a real declaration. The title carries a
 * compound guard at the vocabulary: pop followed by a genre
 * noun is music, not a father.
 * PG-I: statedDate had no year arm; "a year ago" / "hace un ano"
 * now shift a year, like the month arms shift a month.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
const { readPregnancy } = await import("../src/lib/vela/pregnancy");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const D = "2026-11-08";
function read(source: string, date = D) {
  const r = readPregnancy([{ date, source, notes: "" }]);
  const total = (kind: "positive" | "negative") => r.tests.filter((t) => t.result === kind).reduce((n, t) => n + t.count, 0);
  return { r, pos: total("positive"), neg: total("negative") };
}

/* PG-A */
check("PG-A: another one for her sister files nothing", read("She took a pregnancy test. She took another one for her sister. It was positive.").pos === 0);
check("PG-A: her own another one still files", read("She took a pregnancy test. She took another one. It was positive.").pos === 1);
check("PG-A: otra para su hermana files nothing", read("Se hizo una prueba de embarazo. Se hizo otra para su hermana. Salio positiva.").pos === 0);

/* PG-J */
check("PG-J: the vitamins' another one opens nothing", read("She took a vitamin and another one. They were positive for iron.").pos === 0);

/* PG-C / PG-B */
check("PG-C: a covid exam files nothing", read("Se hizo un examen de covid. Salio positivo.").pos === 0);
check("PG-C: a breast exam files nothing", read("Se hizo un examen de mama. Salio negativo.").neg === 0);
check("PG-C: the bare exam still files", read("Se hizo un examen. Salio positivo.").pos === 1);
check("PG-B: a re-specified pregnancy exam revives", read("Se hizo un examen de sangre. Salio negativo. El examen de embarazo salio positivo.").pos === 1);
check("PG-B: the bare back-reference stays dead", read("Se hizo un examen medico. El examen salio negativo.").neg === 0);

/* PG-F */
check("PG-F: mi jefa's test files nothing", read("Mi jefa se hizo una prueba de embarazo. Salio positiva.").pos === 0);
check("PG-F: mi jefe's test files nothing", read("Mi jefe se hizo una prueba de embarazo. Salio positiva.").pos === 0);

/* PG-G */
check("PG-G: la doctora's pregnancy files no reason", read("La doctora esta embarazada.").r.reason === null);
check("PG-G: mi jefa's pregnancy files no reason", read("Mi jefa esta embarazada.").r.reason === null);
check("PG-G: a named woman's pregnancy files no reason", read("Ana esta embarazada.").r.reason === null);
check("PG-G: the bare declaration still files", read("Esta embarazada.").r.reason !== null);
check("PG-G: the pronoun declaration still files", read("Ella esta embarazada.").r.reason !== null);

/* PG-K */
check("PG-K: it's positive files", read("She took a pregnancy test. It's positive.").pos === 1);
check("PG-K: it's negative files", read("She took a pregnancy test. It's negative.").neg === 1);
check("PG-K: it is positive still files", read("She took a pregnancy test. It is positive.").pos === 1);

/* PG-D */
check("PG-D: the who-appositive no longer shields", read("Her sister, who lives abroad, took a pregnancy test. It was positive.").pos === 0);
check("PG-D: the la-que appositive no longer shields", read("Mi hermana, la que vive lejos, se hizo una prueba de embarazo. Salio positiva.").pos === 0);
check("PG-D: the bare appositive still shields", read("Her sister, the nurse, took a pregnancy test. It was positive.").pos === 0);

/* PG-E */
check("PG-E: negative and distant is attitude", read("She took a pregnancy test. They were negative and distant about it.").neg === 0);
check("PG-E: positive and calm is attitude", read("She took a pregnancy test. They were positive and calm.").pos === 0);
check("PG-E: they-of-tests still files the pair", read("She took two pregnancy tests. They were positive.").pos === 2);
check("PG-E: the reversed order still files nothing", read("She took a pregnancy test. They were supportive and positive.").pos === 0);

/* PG-H */
check("PG-H: a pop concert kills no declaration", read("She got pregnant at a pop concert in March.").r.reason !== null);
check("PG-H: the plain declaration still files", read("She got pregnant in March.").r.reason !== null);

/* PG-I */
check("PG-I: a year ago dates a year back", read("She took a pregnancy test a year ago, it was positive.").r.tests[0]?.date === "2025-11-08");
check("PG-I: hace un ano dates a year back", read("Se hizo una prueba de embarazo hace un ano, salio positiva.").r.tests[0]?.date === "2025-11-08");

console.log(`WAVE33-PREGNANCY-PARITY3: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
