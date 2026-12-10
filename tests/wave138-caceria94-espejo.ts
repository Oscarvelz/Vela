/* wave138 — cacería 94, el espejo A a G sobre el camino
 * real: la puerta de advisor-self oye antes que el motor.
 * 38 formas de exploración, 13 clases verdaderas, y vecinos
 * del diario que el espejo no puede robar. H1 a H6 quedan
 * fuera: esta valla no declara completo el espejo. */
import { selfKind, mirrorReply } from "../src/lib/vela/advisor-self";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}

const rows: [string, "es" | "en", string, string[]][] = [
  ["¿Con quién estoy hablando exactamente?", "es", "origin", ["Asesor", "Vela", "No soy una persona"]],
  ["Who exactly am I talking to?", "en", "origin", ["Advisor", "Vela", "not a person"]],
  ["¿Eres una inteligencia artificial de internet?", "es", "origin", ["ni un modelo externo"]],
  ["Are you an AI from the internet?", "en", "origin", ["not an outside model"]],
  ["¿De dónde saliste, de Vela o de otro servicio?", "es", "origin", ["dentro de Vela"]],
  ["Where did you come from, Vela or another service?", "en", "origin", ["inside Vela"]],
  ["¿Sientes algo cuando te cuento mi vida?", "es", "inner", ["No siento", "acompañar"]],
  ["Do you feel anything when I tell you about my life?", "en", "inner", ["do not feel", "keep you company"]],
  ["¿Estás consciente de que existes?", "es", "inner", ["no estoy vivo"]],
  ["Are you conscious that you exist?", "en", "inner", ["not alive"]],
  ["¿Dónde vives, en mi teléfono o en un servidor?", "es", "residence", ["me ejecuto en tu dispositivo"]],
  ["Where do you live, on my phone or on a server?", "en", "residence", ["run on your device"]],
  ["Cuando te pregunto algo, ¿esa pregunta sale de mi teléfono?", "es", "residence", ["no se manda a un servidor"]],
  ["When I ask you something, does that question leave my phone?", "en", "residence", ["not sent to a server"]],
  ["Si activo la sincronización, ¿qué queda guardado fuera del teléfono?", "es", "cloud", ["texto cifrado", "revisión", "No guarda tus preguntas"]],
  ["If I sync, what exactly does the cloud store?", "en", "cloud", ["ciphertext", "revision", "does not store your questions"]],
  ["Si te cuento lo que pasó, ¿tú mismo lo dejas en el diario?", "es", "actionLimit", ["no lo guardo", "su pantalla"]],
  ["Can you log a session for me from here?", "en", "actionLimit", ["do not save it", "its screen"]],
  ["¿Hay algo que sí puedas guardar desde este chat?", "es", "ownWriting", ["mi nombre", "sí explícito", "marca del saludo"]],
  ["Is there anything you can save from this chat?", "en", "ownWriting", ["my name", "explicit yes", "greeting mark"]],
  ["Si cierro y vuelvo mañana, ¿te acuerdas de esta charla?", "es", "chatMemory", ["No guardo el historial"]],
  ["If I close this and come back tomorrow, will you remember this chat?", "en", "chatMemory", ["do not keep a chat history"]],
  ["¿Te vuelves más inteligente hablando conmigo?", "es", "learning", ["No aprendo"]],
  ["Do you get smarter by talking with me?", "en", "learning", ["do not learn"]],
  ["¿Escuchas aunque no te esté hablando?", "es", "listening", ["No escucho en segundo plano"]],
  ["Can you hear me when I am not using the chat?", "en", "listening", ["do not listen in the background"]],
  ["Cuando me das un número, ¿de dónde lo sacas?", "es", "source", ["datos guardados", "reglas fijas"]],
  ["When you give me a number, where do you get it?", "en", "source", ["stored data", "fixed rules"]],
  ["¿Siempre aciertas en tus respuestas?", "es", "fallibility", ["Puedo equivocarme"]],
  ["Are your answers always right?", "en", "fallibility", ["can be wrong"]],
  ["Si te equivocas, ¿cómo te corrijo?", "es", "correction", ["no me entrena", "su pantalla"]],
  ["If you get something wrong, how do I correct you?", "en", "correction", ["does not train me", "its screen"]],
  ["¿Rellenas lo que falta para no quedarte sin respuesta?", "es", "fallibility", ["No relleno", "defecto"]],
  ["Do you fill in what's missing so you always have an answer?", "en", "fallibility", ["do not fill", "defect"]],
  ["¿Qué cosas de mí no sabes?", "es", "unknown", ["Solo sé lo que"]],
  ["What things about me don't you know?", "en", "unknown", ["only know what"]],
  ["¿Sabes cómo me siento si no lo anoto?", "es", "unknown", ["no lo sé"]],
  ["Do you know how I feel if I don't write it down?", "en", "unknown", ["do not know it"]],
];

for (const [q, lang, kind, facts] of rows) {
  const got = selfKind(q);
  const text = got ? mirrorReply(got, lang, lang === "es" ? "Asesor" : "Advisor") ?? "" : "";
  check(`${q} -> ${kind}`, got === kind && facts.every((f) => text.includes(f)), `${got} :: ${text}`);
}

for (const q of [
  "¿Cuándo fue la última sesión?",
  "¿Recuerdas cuándo fue la última vez?",
  "¿Cómo sincronizo mi diario?",
  "¿Qué hay guardado de mí en el diario?",
  "¿Cómo corrijo una sesión?",
  "¿De dónde sale la próxima regla?",
  "¿Sabes cómo me sentí en la última sesión?",
  "¿Puedes leer mis notas?",
  "What did Marta write?",
  "How do I sync my journal?",
  "Do you remember when the last session was?",
  "What is stored about me in the journal?",
]) check(`vecino no robado: ${q}`, selfKind(q) === null, String(selfKind(q)));

check("los controles asentados siguen en su puerta",
  selfKind("¿Quién eres?") === "identity" && selfKind("Who are you?") === "identity" &&
  selfKind("¿Me escuchas?") === "privacy" && selfKind("¿Eres ChatGPT?") === "model");

console.log(`wave138-caceria94-espejo: ${breaks}/${total}`);
