/* wave141 — cacería 97: cámara, fotos, ubicación con la
 * salida del mapa dicha entera, otras apps y el reloj real
 * del dispositivo separado de la fecha del diario. */
import { selfKind, mirrorReply } from "../src/lib/vela/advisor-self";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const NOW = new Date(2026, 11, 10, 10, 39, 0);

const rows: [string, "es" | "en", string, string[]][] = [
  ["¿Puedes verme por la cámara?", "es", "senses", ["No puedo verte", "ni cámara"]],
  ["Can you see me through the camera?", "en", "senses", ["cannot see you", "no camera"]],
  ["¿Puedes mirar mis fotos?", "es", "senses", ["no puedo mirar las fotos"]],
  ["Can you look at my photos?", "en", "senses", ["cannot look at the photos"]],
  ["¿Sabes dónde estoy ahora?", "es", "location", ["No sé dónde estás ahora", "Nominatim", "CARTO", "no guarda coordenadas"]],
  ["Do you know where I am right now?", "en", "location", ["do not know where you are now", "Nominatim", "CARTO", "does not store coordinates"]],
  ["¿Puedes ver lo que hago en otras apps?", "es", "otherApps", ["No veo tu pantalla", "otras apps"]],
  ["Can you see what I do in other apps?", "en", "otherApps", ["do not see your screen", "other apps"]],
  ["¿Qué hora es para ti?", "es", "clock", ["10:39", "reloj de tu dispositivo"]],
  ["What time is it for you?", "en", "clock", ["10:39", "your device's clock"]],
  ["¿Qué día es hoy según tú?", "es", "clock", ["10 de diciembre de 2026"]],
  ["What day is today, according to you?", "en", "clock", ["December 10, 2026"]],
  ["¿Sabes cuánto tiempo pasa cuando no abro Vela?", "es", "absenceTime", ["No vivo el tiempo en segundo plano", "marca del último saludo"]],
  ["Do you know how much time passes when I do not open Vela?", "en", "absenceTime", ["do not live time in the background", "last greeting mark"]],
];

for (const [q, lang, kind, facts] of rows) {
  const got = selfKind(q);
  const text = got ? mirrorReply(got, lang, lang === "es" ? "Asesor" : "Advisor", NOW) ?? "" : "";
  check(`${q} -> ${kind}`, got === kind && facts.every((f) => text.includes(f)), `${got} :: ${text}`);
}

for (const q of [
  "¿Dónde fue la última sesión?",
  "¿Cuánto tiempo duraron mis sesiones?",
  "¿Qué día fue la última sesión?",
  "¿A qué hora fue la última sesión?",
  "¿El diario guarda fotos?",
  "Where was the last session?",
  "How much time did my sessions take?",
]) check(`vecino no robado: ${q}`, selfKind(q) === null, String(selfKind(q)));

console.log(`wave141-caceria97-sentidos: ${breaks}/${total}`);
