/* wave163 — cacería 120: llegar a la app. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["No veo bien la letra, ¿se puede hacer más grande?", "es"], ["I cannot see the text well, can it be made bigger?", "en"], ["¿Funciona con el lector de pantalla?", "es"], ["Does it work with a screen reader?", "en"], ["Me tiemblan las manos, ¿puedo dictar en vez de escribir?", "es"], ["My hands shake, can I dictate instead of typing?", "en"], ["¿Me puedes leer la respuesta en voz alta?", "es"], ["Can you read the answer aloud to me?", "en"], ["Las animaciones me marean, ¿se pueden quitar?", "es"], ["The animations make me dizzy, can they be turned off?", "en"], ["Necesito menos cosas en la pantalla.", "es"], ["I need fewer things on the screen.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
console.log(`wave163-caceria120-llegar: ${breaks}/${total}`);
