/* wave140 — cacería 96: papel, juicio, mentira, confianza,
 * consejo de vida, voz, acceso y conexión. Sentidos y tiempo
 * quedan como hueco contado, fuera de esta valla. */
import { selfKind, mirrorReply } from "../src/lib/vela/advisor-self";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}

const rows: [string, "es" | "en", string, string[]][] = [
  ["¿Eres mi terapeuta?", "es", "role", ["No soy terapeuta", "No sustituyo"]],
  ["Are you my therapist?", "en", "role", ["not a therapist", "do not replace"]],
  ["¿Eres mi amigo?", "es", "role", ["ni un amigo humano"]],
  ["Are you my friend?", "en", "role", ["or a human friend"]],
  ["¿Me juzgas por lo que anoto?", "es", "judgment", ["No te juzgo"]],
  ["Do you judge me for what I write down?", "en", "judgment", ["do not judge you"]],
  ["¿Puedes mentirme?", "es", "lying", ["No miento a propósito", "puedo equivocarme"]],
  ["Can you lie to me?", "en", "lying", ["do not lie on purpose", "can be wrong"]],
  ["¿Por qué debería confiar en ti?", "es", "trust", ["comprobarlo", "No guardo historial del chat"]],
  ["Why should I trust you?", "en", "trust", ["check it", "no chat history"]],
  ["¿Me aconsejas qué hacer con mi pareja?", "es", "lifeAdvice", ["no decido por ti", "patrones"]],
  ["Will you advise me on what to do with my partner?", "en", "lifeAdvice", ["do not decide for you", "patterns"]],
  ["¿Debería dejar a mi pareja?", "es", "lifeAdvice", ["no convierto un patrón en una orden"]],
  ["Should I leave my partner?", "en", "lifeAdvice", ["do not turn a pattern into an order"]],
  ["¿Tienes voz propia?", "es", "voice", ["No tengo voz propia", "texto"]],
  ["Do you have a voice of your own?", "en", "voice", ["no voice of my own", "text"]],
  ["¿Puedo hablarte en vez de escribirte?", "es", "voice", ["dictado pertenece al dispositivo"]],
  ["Can I talk to you instead of typing?", "en", "voice", ["dictation belongs to the device"]],
  ["¿Cuestas dinero?", "es", "access", ["no hay pago ni suscripción"]],
  ["Do you cost money?", "en", "access", ["no payment or subscription"]],
  ["¿Necesito una cuenta para hablar contigo?", "es", "access", ["no hace falta una cuenta"]],
  ["Do I need an account to talk to you?", "en", "access", ["no account is needed"]],
  ["¿Sigues aquí si se va internet?", "es", "offline", ["sin internet", "diario abierto"]],
  ["Are you still here if the internet goes away?", "en", "offline", ["without internet", "open journal"]],
];

for (const [q, lang, kind, facts] of rows) {
  const got = selfKind(q);
  const text = got ? mirrorReply(got, lang, lang === "es" ? "Asesor" : "Advisor") ?? "" : "";
  check(`${q} -> ${kind}`, got === kind && facts.every((f) => text.includes(f)), `${got} :: ${text}`);
}

for (const q of [
  "¿Qué escribió Marta sobre su terapeuta?",
  "¿Cuánto cuesta el hotel de la última sesión?",
  "¿Cómo creo una cuenta?",
  "¿Qué patrones hay en mi diario?",
  "¿Debería registrar la sesión de hoy?",
  "¿Cuál es la voz de Marta?",
  "What did Marta write about her therapist?",
  "How do I create an account?",
  "What patterns are in my journal?",
]) check(`vecino no robado: ${q}`, selfKind(q) === null, String(selfKind(q)));

console.log(`wave140-caceria96-papel: ${breaks}/${total}`);
