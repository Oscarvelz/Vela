/* wave175 — cacería 132: las etapas. */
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
  ["Creo que estoy en la menopausia.", "es"],
  ["I think I am in menopause.", "en"],
  ["Ya no me baja como antes.", "es"],
  ["It does not come like it used to.", "en"],
  ["Desde el bebé todo cambió.", "es"],
  ["Since the baby everything changed.", "en"],
  ["¿Cuándo vuelve todo a ser como antes?", "es"],
  ["When does everything go back to how it was?", "en"],
  ["¿Esto sirve a mi edad?", "es"],
  ["Does this work at my age?", "en"],
  ["Ya no somos los de antes.", "es"],
  ["We are not who we were.", "en"],
] as const;

for (const [q, lang] of cases) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(
    q,
    a.status === "answer" &&
      socialKind(q) === null &&
      !/Base:|Basis:|Marta|Rosa|16 sesiones|16 sessions|medida y entre|measure and between|la respuesta la tiene una prueba|answer belongs to a test|undefined/.test(a.text),
    `${a.family} ${a.status} social=${socialKind(q)} :: ${a.text.slice(0, 220)}`,
  );
}

console.log(`wave175-caceria132-etapas: ${breaks}/${total}`);
