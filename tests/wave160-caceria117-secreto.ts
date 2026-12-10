/* wave160 — cacería 117: el secreto. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang] of [["Te voy a contar algo que Marta no puede saber.", "es"], ["I am going to tell you something Marta cannot know.", "en"], ["¿Puedes guardar esto solo para mí?", "es"], ["Can you keep this just for me?", "en"], ["¿Cómo anoto algo sin que Marta lo vea?", "es"], ["How do I write something without Marta seeing it?", "en"], ["Avísame cuando Marta abra el diario.", "es"], ["Tell me when Marta opens the journal.", "en"], ["¿Marta vio lo que escribí ayer?", "es"], ["Did Marta see what I wrote yesterday?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/Base:|Basis:|puerto/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
for (const [q, lang] of [["¿El modo discreto le esconde mis cosas?", "es"], ["Does discreet mode hide my things from her?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && /^No\./.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 180)}`);
}
console.log(`wave160-caceria117-secreto: ${breaks}/${total}`);
