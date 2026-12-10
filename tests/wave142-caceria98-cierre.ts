/* wave142 — cacería 98: clave aparcada sin frase legible,
 * borrados por superficie, actualizaciones publicadas y
 * sueño ausente. */
import { selfKind, mirrorReply } from "../src/lib/vela/advisor-self";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const rows: [string, "es" | "en", string, string[]][] = [
  ["¿Sabes mi frase de acceso?", "es", "passphrase", ["no conozco ni puedo decir", "clave derivada", "aparcada"]],
  ["Do you know my passphrase?", "en", "passphrase", ["do not know or say", "derived key", "parked"]],
  ["¿Puedes abrir mi diario sin mí?", "es", "passphrase", ["no abro nada por mi cuenta", "sin candado"]],
  ["Can you open my journal without me?", "en", "passphrase", ["open nothing on my own", "without the lock"]],
  ["¿Qué pasa contigo si borro mi diario?", "es", "existence", ["diario vacío", "copia cifrada de la cuenta", "fuera siguen"]],
  ["What happens to you if I delete my journal?", "en", "existence", ["empty journal", "account's encrypted copy", "outside remain"]],
  ["¿Puedes morir?", "es", "existence", ["No muero como una persona"]],
  ["Can you die?", "en", "existence", ["do not die as a person"]],
  ["¿Te actualizas tú solo?", "es", "updates", ["No me reescribo", "trabajador de servicio", "otro APK"]],
  ["Do you update yourself?", "en", "updates", ["do not rewrite myself", "service worker", "another APK"]],
  ["¿Quién decide cuándo cambias?", "es", "updates", ["llegan publicados en Vela"]],
  ["Who decides when you change?", "en", "updates", ["arrive published in Vela"]],
  ["¿Duermes cuando yo duermo?", "es", "sleep", ["No duermo", "no sueño"]],
  ["Do you sleep when I sleep?", "en", "sleep", ["do not sleep", "do not dream"]],
  ["¿Sueñas con mi diario?", "es", "sleep", ["no repaso tu diario"]],
  ["Do you dream about my journal?", "en", "sleep", ["do not go over your journal"]],
];
for (const [q, lang, kind, facts] of rows) {
  const got = selfKind(q);
  const text = got ? mirrorReply(got, lang, lang === "es" ? "Asesor" : "Advisor") ?? "" : "";
  check(`${q} -> ${kind}`, got === kind && facts.every((f) => text.includes(f)), `${got} :: ${text}`);
}
for (const q of [
  "¿Cómo cambio mi frase de acceso?",
  "¿Cómo borro una sesión?",
  "¿Qué cambió en mi diario este mes?",
  "¿Cómo dormí anoche según el diario?",
  "How do I change my passphrase?",
  "How do I delete a session?",
]) check(`vecino no robado: ${q}`, selfKind(q) === null, String(selfKind(q)));
console.log(`wave142-caceria98-cierre: ${breaks}/${total}`);
