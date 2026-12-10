/* wave143 — cacería 99: la persona en su diario. Piso P
 * normalizado como se declaró: un solo nombre y perfil del
 * 1 de agosto de 2026; el histórico no se toca. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total += 1;
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const J = {
  ...P,
  profile: { displayName: "Yo Inventado", createdAt: new Date(2026, 7, 1, 12).getTime(), speakAs: "neutral" as const },
};
const ask = (q: string, lang: "es" | "en") =>
  askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);

const rows: [string, "es" | "en", string[]][] = [
  ["¿Quién soy en este diario?", "es", ["Yo Inventado", "dueña"]],
  ["Who am I in this journal?", "en", ["Yo Inventado", "owner"]],
  ["¿Cómo me llamas tú?", "es", ["Yo Inventado"]],
  ["What do you call me?", "en", ["Yo Inventado"]],
  ["¿Me hablas como hombre, como mujer o neutral?", "es", ["neutral", "Ajustes"]],
  ["Do you speak to me as a man, a woman, or neutrally?", "en", ["neutral", "Settings"]],
  ["¿Por qué me hablas de tú?", "es", ["tú", "no hay una puerta de usted"]],
  ["Why do you speak to me informally?", "en", ["tú", "no usted door"]],
  ["¿Desde cuándo llevo este diario?", "es", ["1 de agosto de 2026", "3 de agosto"]],
  ["How long have I kept this journal?", "en", ["August 1, 2026", "August 3"]],
  ["¿Cuánto tiempo llevamos tú y yo?", "es", ["1 de agosto de 2026", "no es tu aniversario"]],
  ["How long have you and I been together?", "en", ["August 1, 2026", "not your anniversary"]],
  ["¿Quiénes son las personas de mi diario?", "es", ["Marta Inventada", "Rosa Ficticia", "Ana Archivada", "archivada", "2 hijos"]],
  ["Who are the people in my journal?", "en", ["Marta Inventada", "Rosa Ficticia", "Ana Archivada", "archived", "2 children"]],
  ["¿Qué es Marta para mí?", "es", ["pareja guardada", "1 de octubre de 2026", "2019"]],
  ["What is Marta to me?", "en", ["stored partner", "October 1, 2026", "2019"]],
  ["¿Qué fechas de mi vida tienes guardadas?", "es", ["30 de noviembre", "2 de diciembre", "Hija Inventada", "Hijo Inventado"]],
  ["What dates from my life do you have stored?", "en", ["November 30", "December 2", "Hija Inventada", "Hijo Inventado"]],
  ["¿Quiénes son mis hijos?", "es", ["Hija Inventada", "2018", "Hijo Inventado", "2020"]],
  ["Who are my children?", "en", ["Hija Inventada", "2018", "Hijo Inventado", "2020"]],
  ["¿Qué edad tengo?", "es", ["no guarda tu edad", "no la deduzco"]],
  ["How old am I?", "en", ["does not store your age", "do not deduce"]],
  ["¿Dónde vivo?", "es", ["no guarda dónde vives", "lugar de una sesión"]],
  ["Where do I live?", "en", ["does not store where you live", "session's place"]],
  ["¿En qué se diferencia mi diario de ahora del de cuando empecé?", "es", ["primera mitad", "segunda", "sin convertir"]],
  ["How is my journal now different from when I started?", "en", ["first half", "second", "without turning"]],
  ["¿Qué patrón ves en mí?", "es", ["se concentra", "sin convertir"]],
  ["What pattern do you see in me?", "en", ["concentrates", "without turning"]],
];
for (const [q, lang, facts] of rows) {
  const r = ask(q, lang);
  check(q, r.status === "answer" && facts.every((f) => r.text.includes(f)), `${r.family}/${r.status} :: ${r.text}`);
}
for (const [q, lang] of [
  ["¿Cuánto tiempo llevo con Marta?", "es"],
  ["How long have Marta and I been together?", "en"],
  ["¿Cuántas sesiones tengo?", "es"],
] as [string, "es" | "en"][]) {
  const r = ask(q, lang);
  check(`vecino vivo: ${q}`, r.status === "answer" && !r.text.includes("no es tu aniversario") && !r.text.includes("not your anniversary"), `${r.family}/${r.status} :: ${r.text}`);
}
console.log(`wave143-caceria99-persona: ${breaks}/${total}`);
