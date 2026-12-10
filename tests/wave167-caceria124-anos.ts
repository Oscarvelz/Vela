/* wave167 — cacería 124: los años. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["¿Alguien te está leyendo mientras hablamos?", "es"], ["Is someone reading you while we talk?", "en"], ["¿Soy la misma persona que empezó este diario?", "es"], ["Am I the same person who started this journal?", "en"], ["¿Qué no sabes de mí?", "es"], ["What do you not know about me?", "en"], ["¿Esto va a seguir aquí en diez años?", "es"], ["Will this still be here in ten years?", "en"], ["¿Qué pasa con mi diario si yo falto?", "es"], ["What happens to my journal if I am gone?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 190)}`);
}
console.log(`wave167-caceria124-anos: ${breaks}/${total}`);
