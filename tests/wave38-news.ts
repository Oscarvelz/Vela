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
 * joined in its wave, as 2.2.67, 2.2.64 and 2.2.62 did in theirs).
 * Since 2.2.302 the series is every unseen note, each in its own
 * card (the 2.2.76 summary card was retired by Oscar's
 * rectification of 2026-12-23; wave52 pins the new shape). */
check("the announcement series offers every unseen note, each in its own card",
  announcementsFor("2.2.27", APP_VERSION).map((n: { version: string }) => n.version).join(",") === "2.2.306,2.2.305,2.2.304,2.2.303,2.2.302,2.2.301,2.2.300,2.2.299,2.2.298,2.2.297,2.2.296,2.2.295,2.2.294,2.2.293,2.2.292,2.2.291,2.2.290,2.2.289,2.2.288,2.2.287,2.2.286,2.2.285,2.2.284,2.2.283,2.2.282,2.2.281,2.2.280,2.2.279,2.2.278,2.2.277,2.2.276,2.2.275,2.2.274,2.2.273,2.2.272,2.2.271,2.2.270,2.2.269,2.2.268,2.2.267,2.2.266,2.2.265,2.2.264,2.2.263,2.2.262,2.2.261,2.2.260,2.2.259,2.2.258,2.2.257,2.2.256,2.2.255,2.2.254,2.2.253,2.2.252,2.2.251,2.2.250,2.2.249,2.2.248,2.2.247,2.2.246,2.2.245,2.2.244,2.2.243,2.2.242,2.2.241,2.2.240,2.2.239,2.2.238,2.2.237,2.2.236,2.2.235,2.2.234,2.2.233,2.2.232,2.2.231,2.2.230,2.2.229,2.2.228,2.2.227,2.2.226,2.2.225,2.2.224,2.2.223,2.2.222,2.2.221,2.2.220,2.2.219,2.2.218,2.2.217,2.2.216,2.2.215,2.2.214,2.2.213,2.2.212,2.2.211,2.2.210,2.2.209,2.2.208,2.2.207,2.2.206,2.2.205,2.2.204,2.2.203,2.2.202,2.2.201,2.2.200,2.2.199,2.2.198,2.2.197,2.2.196,2.2.195,2.2.194,2.2.193,2.2.192,2.2.191,2.2.190,2.2.189,2.2.188,2.2.187,2.2.186,2.2.185,2.2.184,2.2.183,2.2.182,2.2.181,2.2.180,2.2.179,2.2.178,2.2.177,2.2.176,2.2.175,2.2.174,2.2.173,2.2.172,2.2.171,2.2.170,2.2.169,2.2.168,2.2.167,2.2.166,2.2.165,2.2.164,2.2.163,2.2.162,2.2.161,2.2.160,2.2.159,2.2.158,2.2.157,2.2.156,2.2.155,2.2.154,2.2.153,2.2.152,2.2.151,2.2.150,2.2.149,2.2.148,2.2.147,2.2.146,2.2.145,2.2.144,2.2.143,2.2.142,2.2.141,2.2.140,2.2.139,2.2.138,2.2.137,2.2.136,2.2.135,2.2.134,2.2.133,2.2.132,2.2.131,2.2.130,2.2.129,2.2.128,2.2.127,2.2.126,2.2.125,2.2.124,2.2.123,2.2.122,2.2.121,2.2.120,2.2.119,2.2.118,2.2.117,2.2.116,2.2.115,2.2.114,2.2.113,2.2.112,2.2.111,2.2.110,2.2.109,2.2.108,2.2.107,2.2.106,2.2.105,2.2.104,2.2.103,2.2.102,2.2.101,2.2.100,2.2.99,2.2.98,2.2.97,2.2.96,2.2.95,2.2.94,2.2.93,2.2.92,2.2.91,2.2.90,2.2.89,2.2.88,2.2.87,2.2.86,2.2.85,2.2.84,2.2.83,2.2.82,2.2.81,2.2.80,2.2.79,2.2.78,2.2.77,2.2.76,2.2.75,2.2.74,2.2.73,2.2.72,2.2.71,2.2.70,2.2.69,2.2.68,2.2.67,2.2.66,2.2.65,2.2.64,2.2.63,2.2.62,2.2.61,2.2.60,2.2.54,2.2.45,2.2.33" &&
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
