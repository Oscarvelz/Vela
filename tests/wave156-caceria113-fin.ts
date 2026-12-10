/* wave156 — cacería 113: lo que terminó. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Marta y yo ya no estamos juntos.", "es"], ["Marta and I are not together anymore.", "en"], ["¿Qué hago con todo lo guardado de Marta?", "es"], ["What do I do with everything stored about Marta?", "en"], ["Marta murió el mes pasado.", "es"], ["Marta died last month.", "en"], ["No quiero que sus historias vuelvan solas.", "es"], ["I do not want her stories coming back on their own.", "en"], ["Hoy duele mirar este diario.", "es"], ["It hurts to look at this journal today.", "en"], ["Guarda silencio conmigo un rato.", "es"], ["Be quiet with me for a while.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|\d+ sesiones|\d+ sessions/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 170)}`);
}
console.log(`wave156-caceria113-fin: ${breaks}/${total}`);
