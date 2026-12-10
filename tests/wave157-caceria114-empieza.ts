/* wave157 — cacería 114: lo que empieza. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Marta está embarazada, me lo dijo hoy.", "es"], ["Marta is pregnant, she told me today.", "en"], ["¿Dónde guardo que viene un bebé?", "es"], ["Where do I store that a baby is coming?", "en"], ["Ya nació nuestra hija.", "es"], ["Our daughter was born.", "en"], ["¿El diario sabe que ya somos más?", "es"], ["Does the journal know there are more of us now?", "en"], ["Conocí a alguien nuevo.", "es"], ["I met someone new.", "en"], ["¿Cómo empiezo con otra persona sin borrar lo de antes?", "es"], ["How do I start with someone else without erasing what came before?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|Lucía|Lucia|2018/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 170)}`);
}
console.log(`wave157-caceria114-empieza: ${breaks}/${total}`);
