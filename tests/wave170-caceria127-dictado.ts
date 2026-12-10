/* wave170 — cacería 127: el dictado, superficie real. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { selfKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
check("duermess", selfKind("¿Tú duermess cuando cierro?") === "sleep", String(selfKind("¿Tú duermess cuando cierro?")));
check("sleeep", selfKind("Do you sleeep when I close?") === "sleep", String(selfKind("Do you sleeep when I close?")));
for (const [q, lang] of [["Tengo miedoo.", "es"], ["I am scaredd.", "en"], ["Mal diaa.", "es"], ["Bad dayy.", "en"], ["¿Esto es privaddo?", "es"], ["Is this privatte?", "en"], ["Me robaronn el teléfono.", "es"], ["My phone was stolenn.", "en"], ["¿Qué no sabess de mí?", "es"], ["What do you not knoww about me?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer", `${a.family} ${a.status} :: ${a.text.slice(0, 170)}`);
}
console.log(`wave170-caceria127-dictado: ${breaks}/${total}`);
