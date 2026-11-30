/* WAVE43 — HOW AN ADVISOR WITH A DOOR IS BORN: ITS NAME (2.2.67).
 *
 * Oscar's design, saved with the name and the greeting: the
 * Advisor is born with a name («Asesor») and the person can give
 * it another. The ruling set this fence runs as the feature's
 * logical space, in both languages:
 * - The rename is heard at the door in all its variants and is
 *   saved ONLY by confirmation, asked in the first person
 *   («¿Quieres llamarme “Lumi” desde ahora?»). A hearing whose
 *   candidate is not name-shaped falls through to the engine.
 * - The name's home is the profile, beside the person's name;
 *   the Settings slot and the chat write the same field, and the
 *   field survives the load gate (the persisted-fields law).
 * - The self questions (who it is, its name, its model, whether
 *   it listens) are answered from its own voice, honestly.
 * - The name called alone is never silence: a varied answer,
 *   the full greeting only when the greeting is due.
 * Fake data only. */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
import { journalFromUnknown } from "../src/lib/vela/store";
import { cleanCandidate, renameIntent, selfKind, isNameCall, callReply } from "../src/lib/vela/advisor-self";
import { STR } from "../src/lib/vela/copy";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

/* ---- the home, and its survival across the load gate ---- */
const raw = {
  profile: { displayName: "Tester", advisorName: "Lumi", createdAt: 1000 },
  settings: { language: "es" }, partners: [], sessions: [], encounters: [], people: [],
};
const loaded = journalFromUnknown(JSON.parse(JSON.stringify(raw)), "es");
check("the Advisor's name survives the load gate, beside the person's", loaded.profile?.advisorName === "Lumi" && loaded.profile?.displayName === "Tester");
const loadedBare = journalFromUnknown({ profile: { displayName: "Tester", createdAt: 1 }, settings: {}, partners: [], sessions: [] }, "es");
check("a journal without the name loads with it absent — the birth name rules", loadedBare.profile?.advisorName === undefined);

/* ---- the rename census: named forms ---- */
const named: [string, string][] = [
  ["Quiero llamarte Lumi", "Lumi"],
  ["quiero llamarte «Lumi»", "Lumi"],
  ["¿Puedo llamarte Lumi?", "Lumi"],
  ["Quiero ponerte de nombre Lumi", "Lumi"],
  ["Quiero que te llames Lumi", "Lumi"],
  ["Quiero cambiar tu nombre a Lumi", "Lumi"],
  ["Me aburrí de tu nombre, ¿puedo llamarte Lumi?", "Lumi"],
  ["I want to call you Lumi", "Lumi"],
  ["Can I call you Lumi?", "Lumi"],
  ["I want to change your name to Lumi", "Lumi"],
  ["I want your name to be Lumi", "Lumi"],
  ['Can I call you "Noor" from now on?', "Noor"],
];
for (const [q, want] of named) {
  const got = renameIntent(q);
  check(`named: «${q}»`, got?.kind === "named" && got.name === want, JSON.stringify(got));
}
/* ---- the rename census: open forms ---- */
for (const q of ["Quiero cambiar tu nombre", "Quiero ponerte un nombre", "Me aburrí de tu nombre", "I want to change your name", "Can I call you…?", "I want to give you a name"]) {
  const got = renameIntent(q);
  check(`open: «${q}»`, got?.kind === "open", JSON.stringify(got));
}
/* ---- what the ear must NOT catch ---- */
for (const q of ["¿Cuándo fue la última vez?", "Quiero llamarte mañana", "Quiero cambiar la fecha del ciclo", "When was the last time?", "¿Cómo se llama la fase?", "¿Quién es Ana?"]) {
  check(`falls through: «${q}»`, renameIntent(q) === null && selfKind(q) === null, JSON.stringify(renameIntent(q)));
}
check("the candidate cleaning refuses time words and sentences",
  cleanCandidate("mañana") === null && cleanCandidate("un nombre muy largo de verdad") === null && cleanCandidate("  «lumi»  ") === "Lumi");

/* ---- the confirmation speaks in the first person ---- */
check("the confirmation is the Advisor's own first person, both languages",
  STR.es.renameConfirmQ.includes("llamarme") && STR.en.renameConfirmQ.includes("call me") &&
  STR.es.renameDone.includes("me llamo") && STR.en.renameDone.includes("my name is"));

/* ---- the self census ---- */
const selfs: [string, string][] = [
  ["¿Quién eres?", "identity"], ["¿Eres una persona?", "identity"], ["Who are you?", "identity"], ["Are you a robot?", "identity"],
  ["¿Cómo te llamas?", "name"], ["What is your name?", "name"],
  ["¿Eres ChatGPT?", "model"], ["¿Qué modelo de lenguaje eres?", "model"], ["Are you Gemini?", "model"], ["What model are you?", "model"],
  ["¿Me escuchas?", "privacy"], ["¿Necesitas internet?", "privacy"], ["Do you store what I tell you?", "privacy"],
];
for (const [q, want] of selfs) check(`self: «${q}» → ${want}`, selfKind(q) === want, String(selfKind(q)));
check("the identity voice is honest: Vela's own, no servers, both languages",
  STR.es.selfIdentity.includes("asesor de Vela") && STR.es.selfIdentity.includes("no necesito servidores") &&
  STR.en.selfIdentity.includes("Vela's own advisor") && STR.en.selfIdentity.includes("no servers"));

/* ---- the name called alone ---- */
const names = ["Lumí", "Asesor", "Vela"];
for (const q of ["Lumí", "lumi", "¡Lumi!", "¿Asesor?", "Vela", "vela."]) check(`called: «${q}»`, isNameCall(q, names));
for (const q of ["Lumi es mi pareja", "¿Cuándo viene Lumi?", "", "Asesores"]) check(`not a call: «${q}»`, !isNameCall(q, names));
const due = callReply("es", "morning", true, "María", "Lumí", new Date(2026, 10, 29));
check("the due call greets by the stretch and offers help, with the person's name",
  due.startsWith("Buenos días, María.") && (due.includes("¿Cómo puedo ayudarte?") || due.includes("¿Qué quieres saber?")), due);
const short = callReply("es", "night", false, "Mauricio", "Lumí", new Date(2026, 10, 29));
check("the un-due call answers short, with the person's name",
  ["¿Sí, Mauricio?", "Dime, Mauricio.", "Te escucho, Mauricio.", "Aquí estoy, Mauricio."].includes(short), short);
const shortEn = callReply("en", "afternoon", false, null, "Asesor", new Date(2026, 10, 29));
check("the English short call stands without a name to spend",
  ["Yes?", "Tell me.", "I am listening.", "Here I am."].includes(shortEn), shortEn);

/* ---- the surfaces read one home ---- */
const store = readFileSync("src/lib/vela/store.ts", "utf8");
const view = readFileSync("src/components/vela/settings-view.tsx", "utf8");
const card = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
check("one home, two doors: the store action, the Settings slot, the card's title",
  store.includes("saveAdvisorName") && view.includes("advNameLabel") && view.includes("saveAdvisorName") &&
  card.includes("profile?.advisorName") && card.includes("isNameCall") && card.includes("renameIntent"));

console.log(`WAVE43-NOMBRE-ASESOR: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
