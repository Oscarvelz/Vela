/* wave172 — cacería 129: la alegría. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Hoy es un buen día.", "es"], ["Today is a good day.", "en"], ["Nos reímos muchísimo ayer.", "es"], ["We laughed so much yesterday.", "en"], ["Cumplimos años esta semana.", "es"], ["Our anniversary is this week.", "en"], ["Quiero celebrar algo bonito.", "es"], ["I want to celebrate something good.", "en"], ["Estoy orgulloso de nosotros.", "es"], ["I am proud of us.", "en"], ["Este diario me hace bien.", "es"], ["This journal does me good.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/0 sesiones|0 sessions|undefined/.test(a.text), `${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave172-caceria129-alegria: ${breaks}/${total}`);
