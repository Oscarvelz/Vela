/* wave177 — cacería 134: el cansancio. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total++;
  if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const J = structuredClone(P);
J.profile.displayName = "Yo Inventado";
const cases = [
  ["El trabajo nos está comiendo.", "es", /sin números/],
  ["Work is eating us alive.", "en", /without numbers/],
  ["Llego muerto todas las noches.", "es", /Cansancio de verdad/],
  ["I come home dead every night.", "en", /Real tiredness/],
  ["Llevamos semanas sin nada y es el trabajo.", "es", /no te lo contradigo|marca de días quietos/],
  ["Weeks with nothing and it is work.", "en", /not contradict|quiet-day mark/],
  ["¿Nuestros días quietos son por trabajo?", "es", /1 de 3 marcas.*14 de noviembre.*Las demás no/],
  ["Are our quiet days because of work?", "en", /1 of 3 marks.*November 14.*The rest are not/],
  ["Necesitamos vacaciones.", "es", /no reservo/],
  ["We need a vacation.", "en", /do not book/],
  ["Hoy solo quiero dormir.", "es", /Nada que registrar/],
  ["Today I only want to sleep.", "en", /Nothing to record/],
] as const;
for (const [q, lang, needle] of cases) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && socialKind(q) === null && needle.test(a.text) && !/causes are not|undefined|emergencia|emergency/.test(a.text), `${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0, 280)}`);
}
console.log(`wave177-caceria134-cansancio: ${breaks}/${total}`);
