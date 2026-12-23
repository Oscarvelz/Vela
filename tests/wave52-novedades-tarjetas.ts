/* WAVE52 — What's new presents itself in cards.
 * Born in 2.2.76 under Oscar's order of 2026-12-04: every unseen
 * major note its own card, and the unseen minor stretch collapsed
 * into ONE synthetic summary card («from X to Y») whose single
 * point sent the reader to the Settings fold.
 *
 * REWRITTEN in 2.2.302 under Oscar's rectification of 2026-12-23:
 * the summary card «no funciona» — the What's new window exists so
 * the user reads the new notes there, in short form, point by
 * point, not a tiny summary that sends him to Settings to read
 * them. The series is now EVERY unseen note, each in its own card
 * with its own title and its own points; no synthetic card exists.
 * What survives from the old form: the fold keeps every note for
 * re-reading, and a fresh install is marked seen in silence (his
 * Faro amendment), so a new user never faces the whole history. */
process.on("unhandledRejection", () => undefined);
const { NEWS, announcementsFor, newsBetween } = await import("../src/lib/vela/news");
const { APP_VERSION } = await import("../src/lib/vela/version");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const from67 = announcementsFor("2.2.67", APP_VERSION);
const unseen67 = newsBetween("2.2.67", APP_VERSION);
check("the series is the unseen notes themselves, every one, in order",
  from67.length === unseen67.length && from67.every((n: { version: string }, i: number) => n.version === unseen67[i].version),
  `${from67.length} vs ${unseen67.length}`);
check("every card in the series is a real NEWS entry, none synthetic",
  from67.every((n: object) => NEWS.includes(n)));
check("no card carries a range for a version",
  from67.every((n: { version: string }) => !n.version.includes("–")) && NEWS.every((n: { version: string }) => !n.version.includes("–")));
check("the series opens with the current version and closes with the oldest unseen",
  from67[0].version === APP_VERSION && from67[from67.length - 1].version === "2.2.68");
check("each card carries its own note: no point sends the reader to the fold to read it",
  from67.every((n: { points: { es: string[]; en: string[] } }) =>
    !n.points.es.some((p: string) => p.includes("su nota vive en Ajustes")) &&
    !n.points.en.some((p: string) => p.includes("its note lives in Settings"))));
const single = announcementsFor("2.2.162", "2.2.163");
const real163 = NEWS.find((n: { version: string }) => n.version === "2.2.163");
check("a single unseen minor presents as its own real card, with its own title and points",
  single.length === 1 && single[0] === real163);
check("nothing unseen, no series",
  announcementsFor(APP_VERSION, APP_VERSION).length === 0);
check("the 2.2.76 note, the one that brought the cards, was born major, as Oscar's orders are",
  NEWS.find((n: { version: string }) => n.version === "2.2.76")?.level === "major");
check("the 2.2.302 note, the one that retired the summary, was born major",
  NEWS.find((n: { version: string }) => n.version === "2.2.302")?.level === "major");

console.log(`wave52-novedades-tarjetas: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
