/* wave155 — cacería 112: vecinos del trato. */
import { socialKind, socialReply } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Estoy enojado con Marta hoy.", "es"], ["I am angry with Marta today.", "en"], ["Marta no me entiende.", "es"], ["Marta does not understand me.", "en"], ["Quiero mucho a Marta.", "es"], ["I love Marta very much.", "en"], ["Hoy me siento cerca de Marta.", "es"], ["I feel close to Marta today.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && /Marta/.test(a.text) && !/comprobar que seas|cannot verify that you are|Base:|Basis:/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 150)}`);
}
for (const q of ["Hoy es un día especial.", "Today is a special day.", "Felicítame, pues.", "Congratulate me, then."]) check(q, socialKind(q) === "celebration", String(socialKind(q)));
check("con fecha", /Aniversario/.test(socialReply("celebration", "es", null, new Date(2026, 11, 10), "Aniversario inventado")));
check("sin fecha no inventa", /no trae una fecha/.test(socialReply("celebration", "es", null, new Date(2026, 11, 10))));
console.log(`wave155-caceria112-vecinos: ${breaks}/${total}`);
