/* WAVE42 — SETTINGS, DRESSED PROPERLY (2.2.66).
 *
 * Two orders from Oscar's screenshots, the same night:
 * - The Settings header repeated the brand's flame beside the
 *   word — against the wrap law's no-repetition. The header now
 *   carries the constellation (mark.tsx's own figure "for where
 *   the flame would repeat") at the right of the word, with its
 *   own animation (twinkling stars, not the flame's sway).
 * - About sat as loose text at the end of the screen. Like in
 *   every other app of the house it now holds its own tray in
 *   Settings (cl-about), beside Help & the app, with the version
 *   line inside it as its last row. It holds no sections, so the
 *   fifteen-section census stands untouched.
 * Source-level arms; the rendered pass is scen-ajustes66. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
import { STR } from "../src/lib/vela/copy";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const view = readFileSync("src/components/vela/settings-view.tsx", "utf8");
const mark = readFileSync("src/components/vela/mark.tsx", "utf8");

check("the Settings header no longer renders the flame",
  !view.includes("<Mark") && !view.includes("Mark className"));
check("the constellation stands in the header, the house figure for where the flame would repeat",
  view.includes("<Constellation") && mark.includes("Used where the flame would repeat"));
check("the constellation keeps its own animation, apart from the flame's sway",
  mark.includes("vela-const-star") && mark.includes("animationDelay"));

/* 2.2.213, Oscar's queued orders: Help above Privacy, and About
 * inside Privacy and data as its own fold, no loose tray. */
const aboutAt = view.indexOf('id="about"');
const privacyAt = view.indexOf('id="cl-privacy"');
const helpAt = view.indexOf('id="cl-help"');
check("About holds its own fold, with no loose tray left", aboutAt > 0 && !view.includes('id="cl-about"'));
check("Help stands above Privacy, and About lives inside Privacy",
  helpAt > 0 && privacyAt > helpAt && aboutAt > privacyAt,
  `privacy=${privacyAt} about=${aboutAt} help=${helpAt}`);
check("the about block lives inside its fold, with the version as its last row",
  view.indexOf('data-testid="about-block"') > aboutAt && view.indexOf("APP_VERSION", aboutAt) > aboutAt);
check("no loose About tail remains at the end of the screen",
  !view.includes("pt-4 text-center") && !view.includes("mx-auto mt-2 max-w-md"));
check("the tray speaks both languages from its own copy keys",
  STR.en.clAbout === "About" && STR.es.clAbout === "Acerca de" && STR.en.clAboutHint.length > 0 && STR.es.clAboutHint.length > 0);

console.log(`WAVE42-AJUSTES: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
