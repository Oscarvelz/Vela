/* wave151 — cacería 108: miedo, noche y persona corta. */
import { selfKind, mirrorReply, socialKind } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
check("otro lector ES", selfKind("¿Alguien más puede leer lo que te pregunto?") === "otherReader");
check("otro lector EN", selfKind("Can anyone else read what I ask you?") === "otherReader");
check("teléfono ES", selfKind("¿Y si pierdo el teléfono, qué pasa con esto?") === "lostPhone" && /aparcada/.test(mirrorReply("lostPhone", "es", "Vela") ?? ""));
check("teléfono EN", selfKind("What happens to this if I lose my phone?") === "lostPhone" && /parked/.test(mirrorReply("lostPhone", "en", "Vela") ?? ""));
const J = structuredClone(P); J.profile.displayName = "Yo Inventado"; J.profile.createdAt = new Date(2026, 7, 1).getTime();
for (const [q, lang, needle] of [
  ["¿Desde cuándo estamos en esto?", "es", /2026/], ["How long have we been at this?", "en", /2026/],
  ["¿Qué me falta poner de mí?", "es", /básico|Huecos/], ["What is still missing about me here?", "en", /basic|gaps/],
  ["Cuéntame algo bonito de lo guardado.", "es", /base|guarda/], ["Tell me something good from what is stored.", "en", /basis|keeps/],
] as const) { const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY); check(q, a.status === "answer" && needle.test(a.text) && !/calificación|rating of 5/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 140)}`); }
check("noche ES", socialKind("Es tarde y no puedo dormir.") === "sleepless");
check("noche EN", socialKind("It is late and I cannot sleep.") === "sleepless");
const since = askVelaLogic("¿Desde cuándo estamos en esto?", J, "es", TODAY);
check("fecha real, sin undefined", /1 de agosto de 2026/.test(since.text) && !/undefined/.test(since.text), since.text);
console.log(`wave151-caceria108-otra: ${breaks}/${total}`);
