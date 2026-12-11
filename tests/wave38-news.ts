/* WAVE38 — 2.2.62: What's new and About, the system Oscar ordered
 * for Vela in the form registered in Faro (live in its 1.3.346)
 * and Weekly (1.9.77). This fence is the one that TRAVELS with
 * the system: the running version must carry its note, at the
 * head of the list — the note ships in the same delivery as the
 * change, so no future release can forget to write one.
 *
 * Also pinned: the list reads newest first with whole bilingual
 * entries; every note's door names a real Manual topic; the
 * announcement series offers every unseen major note, then one
 * summary card for the unseen minor stretch (2.2.76); the fold shows the ten recent plus any note not yet
 * seen; a fresh device (no watermark) reads as silence, never as
 * unseen; and the surfaces exist — the fold in Settings with its
 * dot, the About block at Settings' foot, the announcement
 * mounted on the unlocked app. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { NEWS, NEWS_KEEP, announcementsFor, cmpVersion, hasUnseenNews, newsBetween, readNewsSeen, visibleNews } = await import("../src/lib/vela/news");
const { APP_VERSION } = await import("../src/lib/vela/version");
const { MANUAL_TOPICS, findTopic } = await import("../src/lib/vela/manual");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

check("the fence: the running version has its note, at the head of the list", NEWS[0]?.version === APP_VERSION, `head=${NEWS[0]?.version} app=${APP_VERSION}`);
let whole = true;
let ordered = true;
for (let i = 0; i < NEWS.length; i++) {
  const n = NEWS[i];
  if (!n.title.en.trim() || !n.title.es.trim()) whole = false;
  if (!n.points.en.length || !n.points.es.length || [...n.points.en, ...n.points.es].some((p) => !p.trim())) whole = false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date)) whole = false;
  if (n.topic && !findTopic(n.topic)) whole = false;
  if (i > 0 && cmpVersion(NEWS[i - 1].version, n.version) <= 0) ordered = false;
}
check("every entry is whole, bilingual, and its door names a real topic", whole);
check("the list reads newest first, strictly", ordered);
check("cmpVersion compares part by part", cmpVersion("2.2.54", "2.2.54") === 0 && cmpVersion("2.2.8", "2.2.19") === -1 && cmpVersion("2.10.0", "2.9.99") === 1);
check("newsBetween respects both bounds", newsBetween("2.2.54", "2.2.61").map((n: { version: string }) => n.version).join(",") === "2.2.61,2.2.60" && newsBetween(APP_VERSION, APP_VERSION).length === 0);
/* The series is a living list: each new MAJOR note joins it (2.2.76
 * joined in its wave, as 2.2.67, 2.2.64 and 2.2.62 did in theirs),
 * and since 2.2.76 the unseen minor stretch closes it as one
 * summary card (wave52 pins its shape). */
check("the announcement series offers every unseen major note, then the minor stretch in one card",
  announcementsFor("2.2.27", APP_VERSION).map((n: { version: string }) => n.version).join(",") === "2.2.213,2.2.212,2.2.171,2.2.169,2.2.164,2.2.146,2.2.91,2.2.76,2.2.67,2.2.64,2.2.62,2.2.60,2.2.54,2.2.33–2.2.226" &&
  announcementsFor(APP_VERSION, APP_VERSION).length === 0);
check("the fold shows the recent notes, plus any note not yet seen",
  visibleNews(null).length === Math.min(NEWS_KEEP, NEWS.length) &&
  visibleNews("2.2.7").length === NEWS.length &&
  visibleNews(APP_VERSION).length === Math.min(NEWS_KEEP, NEWS.length));
check("the dot judges unseen against the watermark; a fresh device is silence",
  hasUnseenNews("2.2.61", APP_VERSION) === true && hasUnseenNews(APP_VERSION, APP_VERSION) === false && hasUnseenNews(null, APP_VERSION) === false);
check("with no storage, the watermark reads as a fresh device", readNewsSeen() === null);
check("the Manual carries the novedades topic", MANUAL_TOPICS.some((tp: { id: string }) => tp.id === "novedades"));

const settingsSrc = readFileSync("src/components/vela/settings-view.tsx", "utf8");
check("Settings renders the fold, its dot, and the About block",
  settingsSrc.includes('id="news"') && settingsSrc.includes('data-testid="news-dot"') && settingsSrc.includes('data-testid="about-block"') && settingsSrc.includes('data-spot="news-fold"'));
const appSrc = readFileSync("src/components/vela/journal-app.tsx", "utf8");
check("the announcement mounts on the unlocked app", appSrc.includes("<NewsAnnouncement />"));

console.log(`WAVE38-NEWS: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
