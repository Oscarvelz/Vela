/* ════════════════════════════════════════════════════════════════════
   WAVE 47 · LA TANDA 4 DE LA REGLA DE LOS 50 (segunda corrida)
   ────────────────────────────────────────────────────────────────────
   La tanda 4 (las dos voces: L14) se corrió contra el motor de la
   2.2.70: primera corrida 40/100, con el resumen de las dos voces
   contestando cualquier pregunta que pasaba su puerta ancha (lo
   que ella sintió, si vio mis notas antes, las notas de los días
   sin sesión) y con las lecturas finas sin brazo (los conteos por
   valor, quién quedó por encima, el primer y el último momento,
   las medias por mes, donde menos difieren). Tras las curas
   generales la tanda lee 100/100 con cero fabricadas. Esta valla
   clava la tanda entera y los bordes: el resumen ya no presta su
   texto a lo que el diario no guarda, y elegir un dial entre los
   cinco es lectura de las dos voces, no distribución de sesiones.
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

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t4.json", "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 4 completa: 100/100", t.aciertos === 100 && t.corridas === 100, `${t.aciertos}/${t.corridas} :: ${t.fallos.join(" | ")}`);
check("tanda 4 sin fabricadas", t.fabricadas === 0, `${t.fabricadas}`);

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const saw = ask("¿Ella vio mis notas antes de poner las suyas?", "es");
check("el orden en que se vieron las notas es frontera de L14", saw.family === "L14" && saw.status === "frontier", `${saw.family}/${saw.status}`);
const half = ask("Did she leave any rating half-given, unfinished?", "en");
check("una nota a medias es frontera de L14", half.family === "L14" && half.status === "frontier", `${half.family}/${half.status}`);
const total = ask("Sumando los cinco diales, ¿cuántas coincidencias hay en total entre las dos voces?", "es");
check("el total de coincidencias se lee en L14", total.family === "L14" && total.status === "answer" && total.text.includes("9"), `${total.family}/${total.status}`);
const dialPick = ask("On which dial do I carry my highest average?", "en");
check("elegir un dial por su media es lectura de L14", dialPick.family === "L14" && dialPick.status === "answer", `${dialPick.family}/${dialPick.status}`);
const noVoice = ask("¿Cuántas sesiones con Marta no traen su segunda voz?", "es");
check("el complemento dentro de un alcance se cuenta en L03", noVoice.family === "L03" && noVoice.status === "answer" && noVoice.text.includes("7"), `${noVoice.family}/${noVoice.status}`);
const edited = ask("¿Cuántas veces cambió ella una nota después de guardarla?", "es");
check("la historia de edición cae en la frontera genérica", edited.family === "L20" && edited.status === "frontier", `${edited.family}/${edited.status}`);

console.log(`wave47-regla50-t4: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
