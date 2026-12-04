/* ════════════════════════════════════════════════════════════════════
   WAVE 50 · EL LUGAR VACÍO NO ES UN LUGAR
   ────────────────────────────────────────────────────────────────────
   El defecto lo encontró la línea del Asesor en su segunda
   corrida y lo reportó a canon con el espécimen: un diario con
   una sola sesión sin lugar guardado rompía todo conteo
   filtrado del Asesor. La cadena vacía cabe en cualquier
   pregunta, así que el «lugar» vacío actuaba como filtro en
   los lectores que buscan lugares en la pregunta (el conjunto,
   una sesión, el tiempo, la comparación y el detector de
   comparaciones): el conteo con Carmen contestaba 1 con el
   texto roto «en .» cuando eran 8. La cura es una sola regla
   en todos los lectores: un lugar vacío no es un lugar. Y el
   inventario aprendió a contar la ausencia misma, como ya
   contaba el método que falta: «sin lugar anotado» se cuenta,
   no se filtra. Esta valla clava el espécimen: el piso de
   canon con una sesión sin lugar.
   ════════════════════════════════════════════════════════════════════ */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { journalFor, TODAY } = await import("./regla50-2/piso");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const base = journalFor("P");
const j = {
  ...base,
  sessions: base.sessions.map((x) => (x.date === "2026-10-30" ? { ...x, place: "" } : x)),
};
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, j, lang, TODAY);

const byPerson = ask("¿Cuántas sesiones hay con Marta Inventada?", "es");
check("el conteo con persona no colapsa a la sesión sin lugar", byPerson.family === "L03" && byPerson.status === "answer" && byPerson.text.includes("11 sesiones"), `${byPerson.family}/${byPerson.status} :: ${byPerson.text.slice(0, 80)}`);
const byMonth = ask("¿Cuántas sesiones hay en noviembre?", "es");
check("el conteo por mes no colapsa", byMonth.family === "L03" && byMonth.status === "answer" && byMonth.text.includes("8 sesiones"), `${byMonth.family}/${byMonth.status}`);
const byPlace = ask("How many sessions were at a hotel?", "en");
check("el conteo por un lugar nombrado no inventa el lugar vacío", byPlace.family === "L03" && byPlace.status === "answer" && byPlace.text.includes("7"), `${byPlace.family}/${byPlace.status} :: ${byPlace.text.slice(0, 80)}`);
const cmp = ask("¿Hay más sesiones en hotel o en casa?", "es");
check("la comparación no crea el alcance vacío", cmp.family === "L06" && cmp.status === "answer" && !cmp.text.includes("en  hay") && !cmp.text.includes("en hay"), `${cmp.family}/${cmp.status} :: ${cmp.text.slice(0, 90)}`);
const missing = ask("¿Cuántas sesiones hay sin lugar anotado?", "es");
check("la ausencia del lugar se cuenta en el inventario", missing.family === "L01" && missing.status === "answer" && missing.text.includes("1 sesión sin lugar"), `${missing.family}/${missing.status} :: ${missing.text.slice(0, 80)}`);
const missingEn = ask("How many sessions have no place logged?", "en");
check("the missing place counts in English too", missingEn.family === "L01" && missingEn.status === "answer" && missingEn.text.includes("1 session"), `${missingEn.family}/${missingEn.status}`);
const clean = ask("¿Cuántas sesiones hay con Marta Inventada?", "es");
check("ningún texto trae el lugar vacío impreso", !clean.text.includes("en .") && !byMonth.text.includes("en  "), `${clean.text.slice(0, 60)}`);

console.log(`wave50-lugar-vacio: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
