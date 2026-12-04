/* ════════════════════════════════════════════════════════════════════
   WAVE 46 · LA TANDA 3 DE LA REGLA DE LOS 50 (segunda corrida)
   ────────────────────────────────────────────────────────────────────
   La tanda 3 (días quietos: L12) se corrió contra el motor de la
   2.2.69: primera corrida 51/100, con el brazo de la razón prestando
   la tarjeta de una marca a cualquier pregunta que la nombrara (el
   tiempo que hizo durante ella, quién la puso, qué pasó durante
   ella, en qué teléfono se puso) y con las relaciones entre marcas
   sin lector (su orden, su cruce, su fuente, los días de antes de
   un mes). Tras las curas generales la tanda lee 100/100 con cero
   fabricadas. Esta valla clava la tanda entera y los bordes: el
   contexto de una marca no se lee de su tarjeta, quién la puso es
   frontera del territorio en cualquier forma, y el cruce entre una
   marca y un cumpleaños no lo compone ningún territorio.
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

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t3.json", "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 3 completa: 100/100", t.aciertos === 100 && t.corridas === 100, `${t.aciertos}/${t.corridas} :: ${t.fallos.join(" | ")}`);
check("tanda 3 sin fabricadas", t.fabricadas === 0, `${t.fabricadas}`);

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const temp = ask("¿Qué temperatura hizo durante la marca del viaje?", "es");
check("el tiempo durante una marca sale como mundo", temp.family === "L20" && temp.status === "out", `${temp.family}/${temp.status}`);
const placed = ask("¿La marca de casa llena la puso Marta?", "es");
check("quién puso una marca es frontera del territorio en cualquier forma", placed.family === "L12" && placed.status === "frontier", `${placed.family}/${placed.status}`);
const during = ask("¿Qué hicimos durante la marca de casa llena?", "es");
check("lo que pasó durante una marca no se lee de su tarjeta", during.family === "L20" && during.status === "frontier", `${during.family}/${during.status}`);
const cross = ask("¿La marca del viaje cubre el cumpleaños de alguien?", "es");
check("el cruce marca-cumpleaños no lo compone ningún territorio", cross.family === "L20" && cross.status === "frontier", `${cross.family}/${cross.status}`);
const overlap = ask("¿Alguna marca de días quietos se cruza con otra?", "es");
check("el cruce entre marcas se lee en L12", overlap.family === "L12" && overlap.status === "answer", `${overlap.family}/${overlap.status}`);
const source = ask("¿Cuántas marcas entraron a mano?", "es");
check("la fuente de las marcas se lee en L12", source.family === "L12" && source.status === "answer" && source.text.includes("2"), `${source.family}/${source.status}`);

console.log(`wave46-regla50-t3: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
