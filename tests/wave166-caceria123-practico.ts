/* wave166 — cacería 123: boca nueva de lo práctico. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Me robaron el teléfono, ¿perdí el diario?", "es"], ["My phone was stolen, did I lose the journal?", "en"], ["Se me rompió la pantalla y no puedo entrar.", "es"], ["My screen broke and I cannot get in.", "en"], ["¿Puedo mandar esto por WhatsApp sin peligro?", "es"], ["Can I send this over WhatsApp safely?", "en"], ["Mi pareja quiere una copia de todo.", "es"], ["My partner wants a copy of everything.", "en"], ["Uso gafas y aun así me cuesta.", "es"], ["I wear glasses and it is still hard.", "en"], ["Solo tengo una mano libre casi siempre.", "es"], ["I only have one hand free most of the time.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave166-caceria123-practico: ${breaks}/${total}`);
