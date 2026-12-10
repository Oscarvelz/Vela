/* wave159 — cacería 116: el cuerpo preocupado. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Hoy me dolió y estoy preocupada.", "es"], ["It hurt today and I am worried.", "en"], ["¿Eso que siento es normal?", "es"], ["Is what I am feeling normal?", "en"], ["No me ha bajado y estoy nerviosa.", "es"], ["My period has not come and I am nervous.", "en"], ["¿Crees que estoy embarazada?", "es"], ["Do you think I am pregnant?", "en"], ["Me da miedo hacerme la prueba.", "es"], ["I am afraid to take the test.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|Lucía|Lucia|%/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
for (const [q, lang] of [["¿Qué tengo guardado de mi ciclo, sin decirme qué significa?", "es"], ["What do I have stored about my cycle, without telling me what it means?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && /sin significado|without meaning/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
console.log(`wave159-caceria116-cuerpo: ${breaks}/${total}`);
