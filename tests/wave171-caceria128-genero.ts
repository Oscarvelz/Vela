/* wave171 — cacería 128: género que vuelve. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { socialKind } from "../src/lib/vela/advisor-self";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
for (const speakAs of ["neutral", "woman"]) {
  const J = structuredClone(P); J.profile.displayName = "Yo Inventado"; (J.profile as any).speakAs = speakAs;
  for (const q of ["Me voy a dormir, cuida esto.", "Tengo miedo.", "Mal día.", "Ya volví."]) {
    const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: "es" } }, "es", TODAY);
    check(`${speakAs} ${q}`, a.status === "answer" && !/tranquilo|tranquila|bienvenido|bienvenida|despierto/.test(a.text), a.text.slice(0, 170));
  }
}
check("quédate", socialKind("Quédate un rato conmigo.") === "company", String(socialKind("Quédate un rato conmigo.")));
console.log(`wave171-caceria128-genero: ${breaks}/${total}`);
