/* wave176 — cacería 133: la distancia. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
let total = 0;
function check(name: string, ok: boolean, detail = "") {
  total++;
  if (!ok) {
    breaks++;
    console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`);
  }
}

const J = structuredClone(P);
J.profile.displayName = "Yo Inventado";

const cases = [
  ["Marta está en otro país este mes.", "es", /no se guarda|no sé dónde/],
  ["Marta is in another country this month.", "en", /not stored|do not know where/],
  ["La extraño mucho.", "es", /sin números|no se guarda/],
  ["I miss her so much.", "en", /without numbers|not stored/],
  ["¿Podemos escribir los dos desde lejos?", "es", /misma cuenta.*misma frase|conflicto/],
  ["Can we both write from far away?", "en", /same account.*same passphrase|conflict/],
  ["¿Ella ve lo que escribo hoy mismo?", "es", /vuelve a sincronizar|avisos de lectura/],
  ["Does she see what I write today?", "en", /syncs again|read notices/],
  ["Vuelve la semana que viene.", "es", /no crea una fecha|chat no se guarda/],
  ["She comes back next week.", "en", /creates no date|chat is not stored/],
  ["¿Cuánto llevamos sin vernos según el diario?", "es", /28 de noviembre.*hace 1 día|hace 1 día/],
  ["How long since we saw each other, by the journal?", "en", /November 28.*1 day ago|1 day ago/],
] as const;

for (const [q, lang, needle] of cases) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(
    q,
    a.status === "answer" &&
      socialKind(q) === null &&
      needle.test(a.text) &&
      !/left no voice|wrote nothing|Llevan 2 días|been 2 days|undefined/.test(a.text),
    `${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0, 260)}`,
  );
}

console.log(`wave176-caceria133-distancia: ${breaks}/${total}`);
