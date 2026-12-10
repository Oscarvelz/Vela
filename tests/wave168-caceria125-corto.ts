/* wave168 — cacería 125: la boca corta. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
check("Ey", socialKind("Ey.") === "greeting", String(socialKind("Ey.")));
check("Hey", socialKind("Hey.") === "greeting", String(socialKind("Hey.")));
for (const [q, lang] of [["Ya volví.", "es"], ["I'm back.", "en"], ["Mal día.", "es"], ["Bad day.", "en"], ["Tengo miedo.", "es"], ["I'm scared.", "en"], ["¿Y la frase?", "es"], ["And the passphrase?", "en"], ["¿Esto es privado?", "es"], ["Is this private?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave168-caceria125-corto: ${breaks}/${total}`);
