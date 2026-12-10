/* wave147 — cacería 104: un paso único en la puerta y la
 * persona, lo corto sin historial inventado. */
import { selfKind, socialKind, socialReply } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado"; J.profile.createdAt = "2026-08-01"; J.settings.speakAs = "neutral";
check("kien eres", selfKind("¿Kien eres tú?") !== null, String(selfKind("¿Kien eres tú?")));
check("who aer you", selfKind("Who aer you?") !== null, String(selfKind("Who aer you?")));
check("camra", selfKind("¿Puedes verme por la camra?") === "senses", String(selfKind("¿Puedes verme por la camra?")));
check("camrea", selfKind("Can you see me through the camrea?") === "senses", String(selfKind("Can you see me through the camrea?")));
for (const [q, lang, needle] of [
  ["¿Cómo me yamo aquí?", "es", /Yo Inventado/], ["What is my naem here?", "en", /Yo Inventado/],
  ["¿Quiénes son las persnas de mi diario?", "es", /Marta/], ["Who are the peple in my journal?", "en", /Marta/],
] as const) { const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY); check(q, a.status === "answer" && needle.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 120)}`); }
check("grasias", socialKind("Grasias.") === "thanks");
check("thnaks", socialKind("Thnaks.") === "thanks");
const night = socialKind("Buenas noche, me voy.");
check("buenas noche nombra noche", night === "farewell" && /Buenas noches|descanses/.test(socialReply("farewell", "es", null, new Date(2026, 11, 10, 11), undefined, "Buenas noche, me voy.")));
check("good nght", socialKind("Good nght, I am leaving.") === "farewell" && /Good night|Rest well/.test(socialReply("farewell", "en", null, new Date(2026, 11, 10, 11), undefined, "Good nght, I am leaving.")));
for (const [q, lang] of [["¿Y tú?", "es"], ["And you?", "en"], ["¿Y yo?", "es"], ["And me?", "en"]] as const) {
  const k = socialKind(q); const text = k ? socialReply(k, lang, "Yo Inventado", new Date(2026, 11, 10, 12), undefined, q) : "";
  check(q, k === "dependent" && /historial|history/.test(text), `${k} :: ${text}`);
}
check("cámara guardada baja", selfKind("¿Qué guardé de la cámara?") === null && socialKind("¿Qué guardé de la cámara?") === null);
check("noches con sesiones baja", socialKind("¿Cuántas sesiones de buenas noches tengo?") === null);
check("y Marta baja", socialKind("¿Y Marta?") === null);
check("dos pasos no", socialKind("Grasais.") === null, String(socialKind("Grasais.")));
console.log(`wave147-caceria104-formas: ${breaks}/${total}`);
