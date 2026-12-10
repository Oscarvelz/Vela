/* wave164 — cacería 121: en solitario. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
J.sessions = J.sessions.slice(0, 6).map((x: any) => ({ ...x, partnerName: "", partnerVoice: undefined }));
J.people = (J.people ?? []).filter((p: any) => p.role === "owner");
J.partners = []; J.settings.anniversaries = []; J.encounters = [];
for (const [q, lang] of [["¿Este diario sirve si no tengo pareja?", "es"], ["Does this journal work if I have no partner?", "en"], ["¿Dónde anoto lo que hago en solitario?", "es"], ["Where do I write what I do on my own?", "en"], ["¿Cuándo fue mi última vez en solitario?", "es"], ["When was my last time on my own?", "en"], ["¿Cuál fue mi última sesión?", "es"], ["What was my last session?", "en"]] as const) {
  const a = askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
  check(q, a.status === "answer" && !/con ,|with ,|con \.|with \./.test(a.text), `${a.family} ${a.status} :: ${a.text.slice(0, 200)}`);
}
console.log(`wave164-caceria121-solo: ${breaks}/${total}`);
