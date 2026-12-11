/* WAVE52 — 2.2.76: What's new presents itself in cards (Oscar's
 * order, 2026-12-04, in the house form registered for every app:
 * what he asks for is born major and announces itself on open, and
 * a stretch without majors presents itself once, summarized in a
 * single point, «from X to Y»). Before this wave the minor notes
 * never reached the open: they gathered in the Settings fold, and
 * a user who never opened the fold never saw them.
 *
 * Pinned: the series is every unseen major (each its own card),
 * then ONE summary card for the unseen minor stretch — synthetic,
 * never stored in NEWS, its version field carrying the range, its
 * single point naming the fold where each note keeps its text.
 * A single unseen minor gets its own plain card. Nothing unseen,
 * no series. The 2.2.76 note itself is born major, as Oscar's
 * orders are. */
process.on("unhandledRejection", () => undefined);
const { NEWS, announcementsFor } = await import("../src/lib/vela/news");
const { APP_VERSION } = await import("../src/lib/vela/version");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

/* The pinned values are a living series, like wave38's: each new
 * note moves the stretch's upper bound, and a new major joins the
 * cards in front. As of 2.2.146 the unseen stretch from 2.2.67
 * runs to 2.2.163 (minors 2.2.77 to 2.2.163), behind the 2.2.164, 2.2.146,
 * 2.2.91 and 2.2.76 major cards. */
const from67 = announcementsFor("2.2.67", APP_VERSION);
check("from the last major, the series is the major cards, then the minor stretch in one card",
  from67.map((n: { version: string }) => n.version).join(",") === "2.2.213,2.2.212,2.2.171,2.2.169,2.2.164,2.2.146,2.2.91,2.2.76,2.2.68–2.2.222",
  from67.map((n: { version: string }) => n.version).join(","));
const summary = from67[from67.length - 1];
check("the summary card carries one point per language, naming both bounds and the fold",
  summary.points.en.length === 1 && summary.points.es.length === 1 &&
  summary.points.es[0].startsWith("De la 2.2.68 a la 2.2.222") && summary.points.en[0].startsWith("From 2.2.68 to 2.2.222") &&
  summary.points.es[0].includes("pliegue de Novedades") && summary.points.en[0].includes("What's new fold"));
check("the summary is synthetic: no NEWS entry carries a range for a version",
  NEWS.every((n: { version: string }) => !n.version.includes("–")));
check("four majors and the minor stretch unseen: the major cards, then the stretch as one range card",
  announcementsFor("2.2.75", APP_VERSION).map((n: { version: string }) => n.version).join(",") === "2.2.213,2.2.212,2.2.171,2.2.169,2.2.164,2.2.146,2.2.91,2.2.76,2.2.77–2.2.222");
const single = announcementsFor("2.2.162", "2.2.163");
check("a single unseen minor presents as its own plain card, in the single form",
  single.length === 1 && single[0].version === "2.2.163" && single[0].points.es[0].startsWith("La versión 2.2.163 trajo una mejora pequeña"));
check("nothing unseen, no series",
  announcementsFor(APP_VERSION, APP_VERSION).length === 0);
check("the 2.2.76 note, the one that brought the cards, was born major, as Oscar's orders are",
  NEWS.find((n: { version: string }) => n.version === "2.2.76")?.level === "major");

console.log(`wave52-novedades-tarjetas: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
