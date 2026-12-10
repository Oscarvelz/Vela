/* wave144 — cacería 100: identidad en Ajustes, vista única
 * del libro abierto, apariencia sin rasgo y regreso sin
 * marca fabricada. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = { ...P, profile: { displayName: "Yo Inventado", createdAt: new Date(2026, 7, 1, 12).getTime(), speakAs: "neutral" as const } };
const ask = (q: string, lang: "es" | "en") => askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
const rows: [string, "es" | "en", string[]][] = [
  ["Llámame de otra manera desde ahora.", "es", ["no cambio tu nombre", "Ajustes", "mi propio nombre"]],
  ["Call me by another name from now on.", "en", ["do not change your display name", "Settings", "my own name"]],
  ["Cambia cómo hablas de mí a neutral.", "es", ["no cambio", "Ajustes"]],
  ["Change how you speak about me to neutral.", "en", ["do not change", "Settings"]],
  ["¿Qué le dices a Marta cuando pregunta por mí?", "es", ["una sola vista", "No sé quién", "atribuidos no es escondidos"]],
  ["What do you tell Marta when she asks about me?", "en", ["one view", "do not know who", "attributed is not hidden"]],
  ["¿Marta ve lo mismo que yo cuando te pregunta?", "es", ["una sola vista", "PIN"]],
  ["Does Marta see the same thing I do when she asks you?", "en", ["one view", "PIN"]],
  ["¿Cómo tengo puesta mi Vela?", "es", ["Firmament", "día", "domingo", "10 minutos", "estrellas"]],
  ["How do I have my Vela set up?", "en", ["Firmament", "day", "Sunday", "10 minutes", "stars"]],
  ["¿Qué dice de mí el tema que elegí?", "es", ["no prueba tu personalidad", "Firmament"]],
  ["What does the theme I chose say about me?", "en", ["does not prove your personality", "Firmament"]],
  ["¿Cuánto tiempo estuve fuera?", "es", ["no queda una hora exacta", "27 de noviembre de 2026"]],
  ["How long was I away?", "en", ["no exact time remains", "November 27, 2026"]],
  ["Volví después de meses, ¿qué tengo pendiente aquí?", "es", ["1 propuesta en espera", "fechas próximas"]],
  ["I came back after months, what is waiting for me here?", "en", ["1 proposal waiting", "upcoming dates"]],
];
for (const [q, lang, facts] of rows) { const r = ask(q, lang); check(q, r.status === "answer" && facts.every((f) => r.text.includes(f)), `${r.family}/${r.status} :: ${r.text}`); }
for (const [q, lang] of [["¿Qué escribió Marta?", "es"], ["¿Cuántas sesiones tengo?", "es"], ["What theme do I have?", "en"]] as [string, "es" | "en"][]) {
  const r = ask(q, lang); check(`vecino vivo: ${q}`, r.status === "answer", `${r.family}/${r.status} :: ${r.text}`);
}
console.log(`wave144-caceria100-huecos: ${breaks}/${total}`);
