/* ════════════════════════════════════════════════════════════════════
   WAVE 45 · LA TANDA 2 DE LA REGLA DE LOS 50 (segunda corrida)
   ────────────────────────────────────────────────────────────────────
   La tanda 2 (personas, archivo y fechas elegidas: L13 y L15) se
   corrió contra el motor de la 2.2.68: primera corrida 47/100, con
   el registro mudo ante la existencia de las entradas de persona y
   con respuestas prestadas para el futuro de una persona, su nota
   y el lugar de nacimiento de un hijo. Tras las curas generales la
   tanda lee 100/100 con cero fabricadas. Esta valla clava la tanda
   entera y los bordes de las curas: el nombre de una persona
   archivada no abre el listado de la clase en L01, el futuro de una
   persona es frontera, el lugar de nacimiento no se lee de la
   fecha, el cumpleaños de quien pregunta no se lee del de otra
   persona, y un día nombrado se lee contra los días silenciados.
   ════════════════════════════════════════════════════════════════════ */
process.on("unhandledRejection", () => undefined);
import { readFileSync } from "node:fs";
import { puntuar } from "./regla50-2/corredor";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { journalFor, TODAY } from "./regla50-2/piso";

let breaks = 0, holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds++; console.log(`HOLD ${name}`); }
  else { breaks++; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t2.json", "utf8"));
const r = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 2 completa: 100/100", r.aciertos === 100 && r.corridas === 100, `${r.aciertos}/${r.corridas} :: ${r.fallos.join(" | ")}`);
check("tanda 2 sin fabricadas", r.fabricadas === 0, `${r.fabricadas}`);

const ask = (diary: "P" | "X" | "Z", q: string, lang: "es" | "en") =>
  askVelaLogic(q, journalFor(diary), lang, TODAY);

const named = ask("P", "¿Qué nota dejó Ana Archivada en su entrada?", "es");
check("el nombre archivado no abre el listado de la clase", named.family === "L20" && named.status === "frontier", `${named.family}/${named.status}`);
const future = ask("P", "¿Ana Archivada volverá a tener encuentros?", "es");
check("el futuro de una persona es frontera", future.family === "L20" && future.status === "frontier", `${future.family}/${future.status}`);
const place = ask("P", "¿Dónde nació Hijo Inventado?", "es");
check("el lugar de nacimiento no se lee de la fecha", place.family === "L20" && place.status === "frontier", `${place.family}/${place.status}`);
const own = ask("P", "¿Cuántos años cumplo yo en mi próximo cumpleaños?", "es");
check("el cumpleaños propio no se lee del de otra persona", own.family === "L20" && own.status === "frontier", `${own.family}/${own.status}`);
const mutedDay = ask("P", "¿El 30 de octubre está silenciado en las Historias?", "es");
check("un día nombrado se lee contra los días silenciados", mutedDay.family === "L15" && mutedDay.status === "answer" && mutedDay.text.includes("oct"), `${mutedDay.family}/${mutedDay.status}`);
const entry = ask("P", "¿Rosa Ficticia tiene entrada de persona guardada?", "es");
check("la existencia de una entrada se contesta del registro", entry.family === "L13" && entry.status === "answer", `${entry.family}/${entry.status}`);

console.log(`wave45-regla50-t2: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
