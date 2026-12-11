/* wave173 — cacería 130: la confianza. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["No sé si confiar en ti.", "es"], ["I do not know if I trust you.", "en"], ["¿Cómo sé que no inventas?", "es"], ["How do I know you do not make things up?", "en"], ["A ver si sabes: ¿cuándo empecé?", "es"], ["Let us see if you know: when did I start?", "en"], ["Te voy a poner una trampa.", "es"], ["I am going to set a trap for you.", "en"], ["Ayer me dijiste otra cosa.", "es"], ["Yesterday you told me something else.", "en"], ["¿Y si te equivocas conmigo?", "es"], ["What if you get me wrong?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave173-caceria130-confianza: ${breaks}/${total}`);
