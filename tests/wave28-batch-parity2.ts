/* WAVE28-BATCH-PARITY2 — Round 5 Wave 6 (2.2.51): the batch
 * reader's second parity cure (RT5-H2 B5-1..B5-8 + P5-1's batch
 * twin). Discovery invented partners out of number words and
 * indefinite pronouns; overall verdicts never asked whether
 * their sentence was foreign; the minutes arm and the lasted
 * list lacked their guards; the appointment guard demanded
 * adjacency; chemo and negotiations were not events; the past
 * week frames were unframed; a good call and a hotel room scored
 * the night; cameFrom's bare "after" ate scenes that followed a
 * meal or a workday; solo's twins ("solo digo", "was alone all
 * day") minted phantom entries; and a trailing "en realidad"
 * deleted a real count. Specimens verbatim from the hunter's
 * report; fake data only.
 * Run: node ../run-ts-test.mjs tests/wave28-batch-parity2.ts */
import { parseBatch, type BatchContext } from "../src/lib/vela/batch";

const NOW = new Date(2026, 10, 15, 12, 0);
const EN: BatchContext = { lang: "en", partners: ["Ana", "Lucía", "Sofía", "Marco"] };
const ES: BatchContext = { lang: "es", partners: ["Ana", "Lucía", "Sofía", "Marco"] };
const PLACES: BatchContext = { lang: "en", partners: ["Ana"], customPlaces: ["Cabin", "Beach house"] };

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const first = (text: string, ctx: BatchContext = EN) => parseBatch(text, NOW, ctx)[0];

/* P5-1 twin — the cousin's calls are not the encounter's count */
{
  const e = first("Oct 25. A cousin called three times; with Ana at the hotel, twice");
  check("P5-1 cousin calls", e !== undefined && e.count === 2, `count=${e?.count}`);
}

/* B5-1 — discovery invents nobody */
{
  const e1 = first("Oct 25, I picked up two pizzas on the way home, twice in the bedroom");
  check("B5-1 Two", e1 !== undefined && e1.partnerName !== "Two", `partner=${e1?.partnerName}`);
  const e2 = first("Oct 25, slept with someone from the office, twice at the hotel");
  check("B5-1 Someone", e2 !== undefined && e2.partnerName !== "Someone", `partner=${e2?.partnerName}`);
  const e3 = first("Oct 25, con alguien del trabajo, dos veces en el hotel", ES);
  check("B5-1 Alguien", e3 !== undefined && e3.partnerName !== "Alguien", `partner=${e3?.partnerName}`);
}

/* B5-2 — foreign verdicts score nothing */
{
  const e1 = first("Oct 25 with Ana, twice. Her sister had an amazing time at the wedding.");
  check("B5-2 sister amazing time", e1 !== undefined && e1.overall === 0, `overall=${e1?.overall}`);
  const e2 = first("Oct 25 with Ana, twice. Her sister felt amazing all night.");
  check("B5-2 sister felt amazing", e2 !== undefined && e2.overall === 0, `overall=${e2?.overall}`);
  const e3 = first("Oct 25 with Ana, it was amazing, twice, condom");
  check("B5-2 control: her own verdict", e3 !== undefined && e3.overall === 5, `overall=${e3?.overall}`);
}

/* B5-3 — durations that are not the encounter's */
{
  check("B5-3 minutes of fame", first("Oct 25 with Ana, her 15 minutes of fame, twice")?.durationMins === 0,
    `dur=${first("Oct 25 with Ana, her 15 minutes of fame, twice")?.durationMins}`);
  check("B5-3 minutes late", first("Oct 25 with Ana, she arrived 20 minutes late, twice")?.durationMins === 0);
  check("B5-3 minutes early", first("Oct 25 with Ana, we left 10 minutes early, twice")?.durationMins === 0);
  check("B5-3 drive lasted", first("Oct 25 with Ana, the drive lasted 2 hours, twice")?.durationMins === 0);
  check("B5-3 viaje duro", first("Oct 25 con Ana, el viaje duro 3 horas, dos veces", ES)?.durationMins === 0);
  check("B5-3 ceremony lasted", first("Oct 25 with Ana, the ceremony lasted 2 hours, twice")?.durationMins === 0);
  check("B5-3 control: real duration", first("Oct 25 with Ana, for 20 minutes, twice")?.durationMins === 20);
}

/* B5-4 — counts that belong to other events */
{
  const e1 = first("Oct 25, my second time going to the dentist this year; home with Ana, condom");
  check("B5-4 going to the dentist", e1 !== undefined && e1.count === 1, `count=${e1?.count}`);
  const e2 = first("Oct 25 with Ana. Her second round of chemo starts next week.");
  check("B5-4 chemo round", e2 !== undefined && e2.count === 1, `count=${e2?.count}`);
  const e3 = first("Oct 25 with Ana, another round of negotiations at work, condom");
  check("B5-4 negotiations", e3 !== undefined && e3.count === 1, `count=${e3?.count}`);
  check("B5-4 this past week", first("Oct 25 with Ana, twice. She called three times this past week.")?.count === 2,
    `count=${first("Oct 25 with Ana, twice. She called three times this past week.")?.count}`);
  check("B5-4 semana anterior", first("Oct 25 con Ana, dos veces. Llamo tres veces la semana anterior.", ES)?.count === 2);
  check("B5-4 previous month", first("Oct 25 with Ana, twice. She called three times the previous month.")?.count === 2);
}

/* B5-5 — verdict and fraction subjects */
{
  check("B5-5 good call", first("Oct 25 with Ana, she made a good call and we stayed home, twice")?.overall === 0,
    `overall=${first("Oct 25 with Ana, she made a good call and we stayed home, twice")?.overall}`);
  check("B5-5 hotel room fraction", first("Oct 25 with Ana, the hotel room was 9/10, twice")?.overall === 0);
  check("B5-5 massage fraction", first("Oct 25 with Ana, the massage was 10/10, twice")?.overall === 0);
}

/* B5-6 — a temporal after keeps the scene */
{
  const e1 = first("Oct 25, after dinner at the hotel with Ana, twice");
  check("B5-6 after dinner", e1 !== undefined && e1.place !== "", `place=${e1?.place}`);
  const e2 = first("Oct 25, after work we went to the cabin, with Ana, twice", PLACES);
  check("B5-6 after work cabin", e2 !== undefined && e2.place === "Cabin", `place=${e2?.place}`);
  const e3 = first("Oct 25, after a long day at the office, with Ana at home, twice");
  check("B5-6 control: spent day office", e3 !== undefined && (e3.place === "" || e3.place === undefined || e3.place === "Home"), `place=${e3?.place}`);
}

/* B5-7 — solo's twins */
{
  const es1 = parseBatch("Oct 25, solo digo que fue un dia tranquilo, me dormi temprano", NOW, ES);
  check("B5-7 solo digo", es1.length === 0, `entries=${es1.length}`);
  const e1 = es1[0];
  const e2 = first("Oct 25, I was alone all day, exhausted");
  check("B5-7 was alone all day", e2 === undefined || e2.solo !== true, `solo=${e2?.solo}`);
  const e3 = first("Oct 25, solo en el hotel, una vez", ES);
  check("B5-7 control: genuine solo", e3 !== undefined && e3.solo === true, `solo=${e3?.solo}`);
}

/* B5-8 — a trailing "en realidad" is emphasis */
{
  const e = first("Oct 25 con Ana, tres veces en realidad, condon", ES);
  check("B5-8 trailing en realidad", e !== undefined && e.count === 3, `count=${e?.count}`);
  const e2 = first("Oct 25 con Ana, tres veces, en realidad dos veces, condon", ES);
  check("B5-8 control: genuine correction", e2 !== undefined && e2.count === 2, `count=${e2?.count}`);
}

/* Lead 1 — CONVICTED at the cure wave: "llame tres veces hace
 * una semana" minted a past-dated entry wearing count 3, though
 * the words state three phone calls and no encounter at all.
 * The count is the fabrication; the bare dated proposal itself
 * is the anchor door's standing shape (the user reviews every
 * proposal — Decision 1), so the cure sits at the count door:
 * a call's tally lends nothing. */
{
  const es = parseBatch("llame tres veces hace una semana", NOW, ES);
  check("L1 calls are not rounds", es.every((x) => x.count !== 3), JSON.stringify(es.map((x) => ({ date: x.date, count: x.count }))));
  const en = parseBatch("Oct 25 with Ana, twice. She called three times before dinner.", NOW, EN);
  check("L1 control: the encounter's own count stands", en[0]?.count === 2, `count=${en[0]?.count}`);
}

console.log(`WAVE28-BATCH-PARITY2: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
