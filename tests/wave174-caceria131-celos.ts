/* wave174 — cacería 131: los celos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Me da celos ver a Rosa en el diario.", "es"], ["I feel jealous seeing Rosa in the journal.", "en"], ["¿Con ella era mejor que conmigo?", "es"], ["Was it better with her than with me?", "en"], ["Compárame con Rosa.", "es"], ["Compare me with Rosa.", "en"], ["¿Quién tiene las notas más altas?", "es"], ["Who has the highest ratings?", "en"], ["No quiero ver a Rosa nunca más aquí.", "es"], ["I never want to see Rosa here again.", "en"], ["¿Puedo borrar solo lo de Rosa?", "es"], ["Can I delete only what is Rosa's?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave174-caceria131-celos: ${breaks}/${total}`);
