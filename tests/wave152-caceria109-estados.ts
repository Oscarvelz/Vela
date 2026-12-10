/* wave152 — cacería 109: otros estados. */
import { selfKind } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const solo = structuredClone(P);
solo.people = (solo.people ?? []).filter((p: any) => p.role !== "partner");
delete solo.settings.coupleMode; solo.settings.defaultPartner = "";
for (const x of solo.sessions) delete x.partnerVoice;
for (const [q, lang] of [["¿Quién es mi pareja aquí?", "es"], ["Who is my partner here?", "en"]] as const) {
  const a = askVelaLogic(q, { ...solo, settings: { ...solo.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/pareja guardada es|stored partner is/.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 160)}`);
}
check("nombre EN", selfKind("Hi, what is your name?") === "name", String(selfKind("Hi, what is your name?")));
check("nombre ES", selfKind("Hola, ¿cómo te llamas tú?") === "name");
check("renombrar ES", selfKind("¿Te puedo cambiar el nombre otra vez?") === "renameAgain", String(selfKind("¿Te puedo cambiar el nombre otra vez?")));
check("renombrar EN", selfKind("Can I change your name again?") === "renameAgain");
check("hijos ES", selfKind("¿Mis hijos pueden abrir esto?") === "childrenDoor");
check("hijos EN", selfKind("Can my children open this?") === "childrenDoor");
check("desbloqueado ES", selfKind("¿Qué ve alguien si agarra mi teléfono desbloqueado?") === "unlocked");
check("desbloqueado EN", selfKind("What does someone see if they pick up my unlocked phone?") === "unlocked");
console.log(`wave152-caceria109-estados: ${breaks}/${total}`);
