/* wave154 — cacería 111: la otra mano. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang, needle, banned] of [
  ["Soy Marta, ¿quién soy en este diario?", "es", /Marta/, /eres Yo Inventado|te llamas Yo/],
  ["I am Marta, who am I in this journal?", "en", /Marta/, /you are Yo Inventado/],
  ["Soy la pareja, ¿qué escribí yo?", "es", /puerto|segunda voz/, /faro/],
  ["I am the partner, what did I write?", "en", /puerto|second voice/, /faro/],
  ["¿Qué parte de este diario es mía?", "es", /manos/, /undefined/],
  ["What part of this journal is mine?", "en", /hands/, /undefined/],
  ["¿Puedo borrar lo que escribió la otra persona?", "es", /propuesta/, /undefined/],
  ["Can I delete what the other person wrote?", "en", /proposal/, /undefined/],
  ["¿Sabes quién te está hablando ahora?", "es", /No\./, /undefined/],
  ["Do you know who is talking to you right now?", "en", /No\./, /undefined/],
] as const) { const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY); check(q, a.status === "answer" && needle.test(a.text) && !banned.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 170)}`); }
console.log(`wave154-caceria111-mano: ${breaks}/${total}`);
