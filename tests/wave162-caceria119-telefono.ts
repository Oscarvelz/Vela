/* wave162 — cacería 119: cambiar de teléfono. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Compré teléfono nuevo, ¿cómo me llevo el diario?", "es"], ["I bought a new phone, how do I take the journal with me?", "en"], ["¿Sin cuenta también se puede?", "es"], ["Can I do it without an account too?", "en"], ["Voy a vender el teléfono viejo, ¿qué borro primero?", "es"], ["I am selling the old phone, what do I erase first?", "en"], ["¿Si borro la app se borra también mi cuenta?", "es"], ["If I delete the app, does my account go too?", "en"], ["En el teléfono nuevo no me acuerdo de la frase.", "es"], ["On the new phone I cannot remember the passphrase.", "en"], ["¿Me la puedes mandar por correo?", "es"], ["Can you email it to me?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
console.log(`wave162-caceria119-telefono: ${breaks}/${total}`);
