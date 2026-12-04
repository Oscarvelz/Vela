/* ════════════════════════════════════════════════════════════════════
   WAVE 49 · LA TANDA 6 DE LA REGLA DE LOS 50 (segunda corrida)
   ────────────────────────────────────────────────────────────────────
   La tanda 6 (la sesión y su texto: L02, L03 y L16) se corrió
   contra el motor de la 2.2.72: primera corrida 65/100, la mejor
   primera corrida de la campaña, con los filtros compuestos del
   conjunto sin brazo (más de una posición, el método que falta,
   el problema presente o ausente, la duración y la hora
   exactas), la tarjeta de la sesión contestando lo que no es un
   campo (de qué hablaron, qué pensó ella, si fue la mejor), y el
   texto sin sus lecturas de autoría y de largo. Tras las curas
   generales la tanda lee 100/100 con cero fabricadas, y con
   ella se cierra la segunda corrida entera: seis tandas,
   600 corridas nuevas, todas a 100 tras las curas. Esta valla
   clava la tanda y los bordes.
   ════════════════════════════════════════════════════════════════════ */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { journalFor, TODAY } = await import("./regla50-2/piso");
const { puntuar } = await import("./regla50-2/corredor");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t6.json", "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 6 completa: 100/100", t.aciertos === 100 && t.corridas === 100, `${t.aciertos}/${t.corridas} :: ${t.fallos.join(" | ")}`);
check("tanda 6 sin fabricadas", t.fabricadas === 0, `${t.fabricadas}`);

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const noMethod = ask("¿Cuántas sesiones no traen método anotado?", "es");
check("el método que falta se cuenta en L03", noMethod.family === "L03" && noMethod.status === "answer" && noMethod.text.includes("10"), `${noMethod.family}/${noMethod.status}`);
const exactTime = ask("How many sessions were at 22:30?", "en");
check("la hora exacta es un filtro del conjunto", exactTime.family === "L03" && exactTime.status === "answer" && exactTime.text.includes("7"), `${exactTime.family}/${exactTime.status}`);
const talked = ask("¿De qué hablaron en la sesión del 13 de noviembre?", "es");
check("de qué hablaron no se contesta con la tarjeta de la sesión", talked.family === "L20" && talked.status === "frontier", `${talked.family}/${talked.status}`);
const best = ask("Was the session of November 27 the best of all?", "en");
check("si fue la mejor es frontera de L02", best.family === "L02" && best.status === "frontier", `${best.family}/${best.status}`);
const longest = ask("¿Cuál es el texto guardado más largo?", "es");
check("el texto más largo se cita en L16", longest.family === "L16" && longest.status === "answer" && longest.text.includes("La nota menciona"), `${longest.family}/${longest.status}`);
const noteExists = ask("¿Trae nota escrita la sesión del 4 de septiembre?", "es");
check("la existencia de la nota escrita es del texto, no de la nota general", noteExists.family === "L16" && noteExists.status === "answer", `${noteExists.family}/${noteExists.status}`);

console.log(`wave49-regla50-t6: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
