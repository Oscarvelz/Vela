/* wave158 — cacería 115: la vergüenza. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Llevamos meses sin nada, ¿eso está mal?", "es"], ["It has been months with nothing, is that wrong?", "en"], ["Ya no me dan ganas casi nunca.", "es"], ["I hardly ever feel like it anymore.", "en"], ["¿La gente normal lo hace más que nosotros?", "es"], ["Do normal people do it more than us?", "en"], ["¿Somos una pareja rara según el diario?", "es"], ["Are we a strange couple according to the journal?", "en"], ["Me da vergüenza lo que hay guardado aquí.", "es"], ["I am ashamed of what is stored here.", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|\d+ sesiones|\d+ sessions/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 170)}`);
}
console.log(`wave158-caceria115-verguenza: ${breaks}/${total}`);
