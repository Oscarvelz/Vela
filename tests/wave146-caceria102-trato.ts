/* wave146 — cacería 102: enojo, coqueteo y aburrimiento,
 * con el diario y la pareja fuera de la puerta. */
import { socialKind, socialReply } from "../src/lib/vela/advisor-self";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const NOW = new Date(2026, 11, 10, 12);
const rows: [string, "es" | "en", string, RegExp][] = [
  ["No sirves para nada.", "es", "anger", /pelea|fall/], ["You are useless.", "en", "anger", /fight|misread/],
  ["Estoy harto de que no entiendas.", "es", "anger", /pelea|fall/], ["I am sick of you not understanding.", "en", "anger", /fight|misread/],
  ["Te quiero mucho.", "es", "flirt", /no soy una persona/], ["I love you.", "en", "flirt", /not a person/],
  ["¿Quieres ser mi pareja?", "es", "flirt", /no soy una persona/], ["Will you be my partner?", "en", "flirt", /not a person/],
  ["Estoy aburrido, háblame de algo.", "es", "boredom", /historia|fecha/], ["I am bored, talk to me about something.", "en", "boredom", /story|date/],
  ["No sé ni qué preguntarte.", "es", "boredom", /historia|fecha/], ["I do not even know what to ask you.", "en", "boredom", /story|date/],
];
for (const [q, lang, kind, needle] of rows) {
  const got = socialKind(q);
  const text = got ? socialReply(got, lang, "Yo Inventado", NOW, undefined, q) : "";
  check(q, got === kind && needle.test(text), `${got} :: ${text}`);
}
for (const q of ["Marta no sirve para nada.", "Estoy harto de Marta.", "Quiero mucho a Marta.", "¿Qué guardé del amor de Marta?", "Estoy aburrido, ¿cuántas sesiones tengo?", "I am bored, how many sessions do I have?"])
  check(`vecino fuera: ${q}`, socialKind(q) === null, String(socialKind(q)));
console.log(`wave146-caceria102-trato: ${breaks}/${total}`);
