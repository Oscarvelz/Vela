/* wave150 — cacería 107: la misma gente, otra boca. */
import { selfKind, socialKind, socialReply } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
check("residencia ES", selfKind("¿Esto que te escribo sale de mi teléfono?") === "residence", String(selfKind("¿Esto que te escribo sale de mi teléfono?")));
check("residencia EN", selfKind("Does what I type here leave my phone?") === "residence", String(selfKind("Does what I type here leave my phone?")));
check("memoria mañana ES", selfKind("¿Mañana vas a saber que hoy te saludé?") === "chatMemory", String(selfKind("¿Mañana vas a saber que hoy te saludé?")));
check("memoria mañana EN", selfKind("Will you know tomorrow that I greeted you today?") === "chatMemory", String(selfKind("Will you know tomorrow that I greeted you today?")));
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
for (const [q, lang, needle, banned] of [
  ["Si tuvieras que presentarme solo con lo guardado, ¿qué dirías?", "es", /Yo Inventado/, /embarazo/],
  ["If you had to introduce me using only what is stored, what would you say?", "en", /Yo Inventado/, /pregnan/],
  ["¿Con quién comparto este diario?", "es", /Marta/, /embarazo/],
  ["Who do I share this journal with?", "en", /Marta/, /pregnan/],
] as const) { const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY); check(q, a.status === "answer" && needle.test(a.text) && !banned.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 140)}`); }
check("saludo nuevo ES", socialKind("Qué bueno verte por aquí.") === "greeting");
check("saludo nuevo EN", socialKind("Good to see you here.") === "greeting");
for (const [q, lang] of [["Hoy no quiero números, solo compañía un rato.", "es"], ["No numbers today, just keep me company for a while.", "en"]] as const) {
  const k = socialKind(q); const text = k ? socialReply(k, lang, null, new Date(2026, 11, 10, 13), undefined, q) : "";
  check(q, k === "company" && !/\d/.test(text), `${k} :: ${text}`);
}
const intro = askVelaLogic("Si tuvieras que presentarme solo con lo guardado, ¿qué dirías?", J, "es", TODAY);
check("presentación no contradice al círculo", /3 personas en el círculo/.test(intro.text), intro.text.slice(0, 200));
console.log(`wave150-caceria107-bocas: ${breaks}/${total}`);
