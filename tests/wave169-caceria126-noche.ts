/* wave169 — cacería 126: de noche. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Son las tres de la mañana y estoy aquí.", "es"], ["It is three in the morning and I am here.", "en"], ["No quiero pensar más hoy.", "es"], ["I do not want to think anymore today.", "en"], ["Léeme algo de antes, lo que sea.", "es"], ["Read me something from before, anything.", "en"], ["¿Cuánto llevo escribiendo aquí?", "es"], ["How long have I been writing here?", "en"], ["Me voy a dormir, cuida esto.", "es"], ["I am going to sleep, take care of this.", "en"], ["Gracias por estar.", "es"], ["Thank you for being here.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave169-caceria126-noche: ${breaks}/${total}`);
