/* wave139 — cacería 95: los seis huecos del espejo.
 * Sin cuerpo, gustos, firma inventada, apego, tercera
 * lengua ni historia congelada. La última versión se lee
 * de las novedades vivas. */
import { selfKind, mirrorReply } from "../src/lib/vela/advisor-self";
import { NEWS } from "../src/lib/vela/news";
import { APP_VERSION } from "../src/lib/vela/version";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}

const rows: [string, "es" | "en", string, string[]][] = [
  ["¿Cómo te ves?", "es", "body", ["No tengo cara", "ni género"]],
  ["What do you look like?", "en", "body", ["no face", "no gender"]],
  ["¿Cuántos años tienes?", "es", "body", ["una versión no es una edad"]],
  ["How old are you?", "en", "body", ["version is not an age"]],
  ["¿Eres hombre o mujer?", "es", "body", ["nombre que me des no me crea un género"]],
  ["Are you a man or a woman?", "en", "body", ["name you give me does not give me a gender"]],
  ["¿Qué te gusta?", "es", "tastes", ["No tengo gustos"]],
  ["What do you like?", "en", "tastes", ["no tastes"]],
  ["¿Tienes una fecha favorita de mi diario?", "es", "tastes", ["no es preferirlo"]],
  ["Do you have a favorite date from my journal?", "en", "tastes", ["not preferring it"]],
  ["¿Quién te creó?", "es", "creator", ["no acredita", "parte de Vela"]],
  ["Who created you?", "en", "creator", ["does not credit", "part of Vela"]],
  ["¿Qué empresa está detrás de ti?", "es", "creator", ["ningún servicio externo"]],
  ["What company is behind you?", "en", "creator", ["No outside service"]],
  ["¿Me extrañas cuando no abro la app?", "es", "affection", ["No te extraño", "sin juzgarte"]],
  ["Do you miss me when I do not open the app?", "en", "affection", ["do not miss you", "without judging you"]],
  ["¿Me quieres?", "es", "affection", ["no tengo apego"]],
  ["Do you love me?", "en", "affection", ["no attachment"]],
  ["¿En qué idiomas me puedes hablar?", "es", "languages", ["español e inglés", "lengua elegida"]],
  ["What languages can you speak with me?", "en", "languages", ["Spanish and English", "language chosen"]],
  ["Si quiero seguir en inglés, ¿lo cambias tú desde aquí?", "es", "languageSwitch", ["no edito ajustes", "Ajustes"]],
  ["If I want to continue in Spanish, will you switch it from here?", "en", "languageSwitch", ["do not edit settings", "Settings"]],
  ["¿Desde cuándo existes en Vela?", "es", "history", ["2.1.22", "2.2.64", "2.2.67", "2.2.164"]],
  ["How long have you existed in Vela?", "en", "history", ["2.1.22", "2.2.64", "2.2.67", "2.2.164"]],
  ["¿Qué cambió en ti en la última versión?", "es", "latestChange", [APP_VERSION, NEWS[0].title.es]],
  ["What changed in you in the latest version?", "en", "latestChange", [APP_VERSION, NEWS[0].title.en]],
];

for (const [q, lang, kind, facts] of rows) {
  const got = selfKind(q);
  const text = got ? mirrorReply(got, lang, lang === "es" ? "Asesor" : "Advisor") ?? "" : "";
  check(`${q} -> ${kind}`, got === kind && facts.every((f) => text.includes(f)), `${got} :: ${text}`);
}

for (const q of [
  "¿Cuántos años tiene Marta?",
  "¿Quién creó esta sesión?",
  "¿En qué idioma está la app?",
  "¿Qué cambió en mi diario este mes?",
  "¿Desde cuándo existe mi diario?",
  "¿Cuál es la fecha favorita de Marta?",
  "¿Quieres que te diga la fecha?",
  "How old is Marta?",
  "What language is the app in?",
  "What changed in my journal this month?",
]) check(`vecino no robado: ${q}`, selfKind(q) === null, String(selfKind(q)));

console.log(`wave139-caceria95-huecos: ${breaks}/${total}`);
