/* wave165 — cacería 122: boca nueva del trato. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Se acabó lo de Marta y yo.", "es"], ["Marta and I are done.", "en"], ["Perdí a Marta hace poco.", "es"], ["I lost Marta recently.", "en"], ["Tengo un atraso y no dejo de pensarlo.", "es"], ["I am late and I cannot stop thinking about it.", "en"], ["¿Y si la prueba sale positiva?", "es"], ["What if the test comes out positive?", "en"], ["Esto queda entre tú y yo, ¿verdad?", "es"], ["This stays between you and me, right?", "en"], ["Siento que somos los únicos así.", "es"], ["I feel like we are the only ones like this.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|no hay atraso|Lucía/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave165-caceria122-boca: ${breaks}/${total}`);
