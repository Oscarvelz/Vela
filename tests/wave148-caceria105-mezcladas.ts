/* wave148 — cacería 105: la pregunta manda sobre la cortesía. */
import { socialKind } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
for (const q of [
  "Hola, ¿cuántas sesiones tengo?", "Hi, how many sessions do I have?",
  "Gracias, ¿cuándo fue la última sesión?", "Thanks, when was the last session?",
  "Buenas, ¿quién soy en este diario?", "Hello, who am I in this journal?",
  "Hello, ¿quién soy aquí?", "Hola, ¿cómo me llamo aquí?",
  "Buenas, ¿quiénes son las personas de mi diario?", "Hi, who are the people in my journal?",
  "Hola, ¿desde cuándo tengo este diario?", "Gracias, ¿qué sabes de mí?",
  "Me voy, pero ¿quién soy en este diario?",
]) check(`gobierna la pregunta: ${q}`, socialKind(q) === null, String(socialKind(q)));
check("corrección manda ES", socialKind("Gracias, pero no era eso.") === "repair");
check("corrección manda EN", socialKind("Thanks, but that was not it.") === "repair");
check("cortesía sola", socialKind("Hola, ya llegué.") === "greeting");
check("gracias solas", socialKind("Gracias, eso era lo que buscaba.") === "thanks");
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Hello, ¿quién soy aquí?", "es"], ["Hola, who am I here?", "en"], ["¿Quién soy en Vela?", "es"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(`lector oye: ${q}`, a.status === "answer" && /Yo Inventado/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 100)}`);
}
console.log(`wave148-caceria105-mezcladas: ${breaks}/${total}`);
