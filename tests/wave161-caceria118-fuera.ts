/* wave161 — cacería 118: enseñarlo fuera. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["¿Cómo le enseño mi ciclo a mi doctora sin enseñarle todo?", "es"], ["How do I show my doctor my cycle without showing everything?", "en"], ["¿Hay una copia solo del ciclo?", "es"], ["Is there a copy of just the cycle?", "en"], ["Si exporto, ¿salen también las notas y los nombres?", "es"], ["If I export, do the notes and names come out too?", "en"], ["¿La hoja de cálculo trae lo que escribió Marta?", "es"], ["Does the spreadsheet carry what Marta wrote?", "en"], ["Si mando la copia, ¿la puedo recoger después?", "es"], ["If I send the copy, can I take it back later?", "en"], ["¿Qué copia es la segura para guardar yo?", "es"], ["Which copy is the safe one for me to keep?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/puerto|JSON legible|readable JSON/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
console.log(`wave161-caceria118-fuera: ${breaks}/${total}`);
