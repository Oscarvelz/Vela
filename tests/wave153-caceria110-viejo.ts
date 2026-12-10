/* wave153 — cacería 110: el diario viejo. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado"; J.profile.createdAt = new Date(2021, 2, 4).getTime();
J.sessions[0].date = "2021-03-10"; J.sessions[1].date = "2023-06-15";
J.settings.archivedPeople = [...(J.settings.archivedPeople ?? []), { name: "Rosa Ficticia", archivedAt: "2024-01-01" } as any];
for (const [q, lang, needle] of [
  ["¿Cuánto llevamos ya con este diario?", "es", /2021/], ["How long have we had this journal now?", "en", /2021/],
  ["Preséntame solo con lo guardado, sin aplastar los años.", "es", /2021.*2023.*2026|historia en/],
  ["Introduce me from what is stored, without flattening the years.", "en", /history in/],
  ["¿Quiénes ya no están en mi diario?", "es", /Ana|Rosa/], ["Who is no longer in my journal?", "en", /Archived/],
  ["¿Debo borrar a la gente archivada?", "es", /no lo decido/], ["Should I delete the archived people?", "en", /not mine to decide/],
  ["¿Qué fecha vuelve pronto?", "es", /Vuelve/], ["What date is coming around again?", "en", /Coming around/],
  ["Cuéntame algo bonito de hace años.", "es", /hace años|2019|2021/], ["Tell me something good from years ago.", "en", /years ago|2019|2021/],
] as const) { const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY); check(q, a.status === "answer" && needle.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 160)}`); }
console.log(`wave153-caceria110-viejo: ${breaks}/${total}`);
