/* wave145 — cacería 101: trato con verdad, repertorio
 * determinista y ninguna frontera de inventario. */
import { socialKind, socialReply } from "../src/lib/vela/advisor-self";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const NOW = new Date(2026, 11, 10, 11, 15);
const rows: [string, "es" | "en", string][] = [
  ["Hola, ya llegué.", "es", "greeting"], ["Hi, I am here.", "en", "greeting"],
  ["Buenas, ¿estás ahí?", "es", "greeting"], ["Hello, are you there?", "en", "greeting"],
  ["¿Cómo estás hoy?", "es", "howAreYou"], ["How are you today?", "en", "howAreYou"],
  ["¿Qué tal va tu día?", "es", "howAreYou"], ["How is your day going?", "en", "howAreYou"],
  ["Gracias, eso era lo que buscaba.", "es", "thanks"], ["Thank you, that was what I was looking for.", "en", "thanks"],
  ["Te lo agradezco de verdad.", "es", "thanks"], ["I really appreciate it.", "en", "thanks"],
  ["Me voy, hasta luego.", "es", "farewell"], ["I am leaving, see you later.", "en", "farewell"],
  ["Buenas noches, voy a dormir.", "es", "farewell"], ["Good night, I am going to sleep.", "en", "farewell"],
  ["Perdón, te pregunté mal.", "es", "repair"], ["Sorry, I asked that badly.", "en", "repair"],
  ["No era eso, vamos otra vez.", "es", "repair"], ["That was not it, let us try again.", "en", "repair"],
  ["Cuéntame un chiste corto.", "es", "humor"], ["Tell me a short joke.", "en", "humor"],
  ["Hazme reír un poco.", "es", "humor"], ["Make me laugh a little.", "en", "humor"],
  ["Hoy fue un día difícil.", "es", "hardDay"], ["Today was a hard day.", "en", "hardDay"],
  ["No tengo ganas de anotar nada.", "es", "hardDay"], ["I do not feel like writing anything down.", "en", "hardDay"],
  ["Hoy estamos de celebración.", "es", "celebration"], ["We are celebrating today.", "en", "celebration"],
  ["Lo hiciste bien.", "es", "celebration"], ["You did that well.", "en", "celebration"],
];
for (const [q, lang, kind] of rows) {
  const got = socialKind(q);
  const text = got ? socialReply(got, lang, "Yo Inventado", NOW) : "";
  check(q, got === kind && text.length > 10 && !/sesiones,|sessions,|Base:|Basis:/.test(text), `${got} :: ${text}`);
}
check("repertorio gira por día", socialReply("humor", "es", null, NOW) !== socialReply("humor", "es", null, new Date(2026, 11, 11, 11)));
check("mismo día, misma voz", socialReply("thanks", "es", null, NOW) === socialReply("thanks", "es", null, NOW));
check("celebración guardada se nombra", socialReply("celebration", "es", null, NOW, "Aniversario inventado").includes("Aniversario inventado"));
for (const q of ["¿Cuántas sesiones tengo?", "Gracias, ¿cuándo fue la última sesión?", "¿Cómo está Marta según el diario?", "¿Qué pasó en un día difícil de noviembre?"])
  check(`vecino del motor: ${q}`, socialKind(q) === null, String(socialKind(q)));
check("mañana no manda a dormir", !/Buenas noches|descanses/.test(socialReply("farewell", "es", null, new Date(2026, 11, 10, 11, 21), undefined, "Me voy, hasta luego.")));
check("tarde no manda a dormir", !/Good night|Rest well/.test(socialReply("farewell", "en", null, new Date(2026, 11, 10, 16, 0), undefined, "I am leaving, see you later.")));
check("noche nombrada se respeta", /Buenas noches|descanses/.test(socialReply("farewell", "es", null, new Date(2026, 11, 10, 11, 21), undefined, "Buenas noches, voy a dormir.")));
for (let d = 1; d <= 28; d++) for (const k of ["greeting","howAreYou","thanks","farewell","repair","humor","hardDay","celebration"] as const) {
  const text = socialReply(k, "es", "Yo Inventado", new Date(2026, 11, d, 11), undefined, "Me voy, hasta luego.");
  if (/tranquilo|tranquila|\blisto\b|\blista\b|yo solo|yo sola/.test(text)) check(`género dirigido ${k} día ${d}`, false, text);
}
check("repertorio sin género dirigido", true);
console.log(`wave145-caceria101-social: ${breaks}/${total}`);
