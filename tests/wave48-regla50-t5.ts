/* ════════════════════════════════════════════════════════════════════
   WAVE 48 · LA TANDA 5 DE LA REGLA DE LOS 50 (segunda corrida)
   ────────────────────────────────────────────────────────────────────
   La tanda 5 (los encuentros: L07) se corrió contra el motor de
   la 2.2.71: primera corrida 36/100, con la tarjeta de un
   encuentro nombrado contestando cualquier pregunta que lo
   nombrara (qué pasó dentro, dónde fue, quién lo propuso, si
   repetirlo) y con las lecturas de conjunto del territorio sin
   brazo (los días que cubren entre todos, el más largo y el más
   corto, la ventana de la semana, las sesiones de dentro y de
   fuera). Tras las curas generales la tanda lee 100/100 con cero
   fabricadas. Esta valla clava la tanda entera y los bordes: la
   tarjeta ya no presta sus campos a lo que el diario no guarda,
   y contar encuentros no es contar sesiones.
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

const bank = JSON.parse(readFileSync("tests/regla50-2/banco-t5.json", "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY));
check("tanda 5 completa: 100/100", t.aciertos === 100 && t.corridas === 100, `${t.aciertos}/${t.corridas} :: ${t.fallos.join(" | ")}`);
check("tanda 5 sin fabricadas", t.fabricadas === 0, `${t.fabricadas}`);

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const happened = ask("¿Qué pasó durante el Viaje falso?", "es");
check("lo que pasó dentro de un encuentro no se contesta con su tarjeta", happened.family === "L20" && happened.status === "frontier", `${happened.family}/${happened.status}`);
const place = ask("Where was the Viaje falso encounter?", "en");
check("el lugar de un encuentro nombrado es frontera de L07", place.family === "L07" && place.status === "frontier", `${place.family}/${place.status}`);
const longest = ask("¿Cuál es el encuentro más largo de este diario?", "es");
check("el encuentro más largo lee su empate en L07", longest.family === "L07" && longest.status === "answer" && longest.text.includes("empate"), `${longest.family}/${longest.status}`);
const cross = ask("¿Algún encuentro se cruza con una marca de días quietos?", "es");
check("el cruce encuentro y marca es frontera genérica", cross.family === "L20" && cross.status === "frontier", `${cross.family}/${cross.status}`);
const encCount = ask("¿Cuántos encuentros con Rosa Ficticia traen sesiones dentro?", "es");
check("contar encuentros con un filtro es de L07, no del conjunto de sesiones", encCount.family === "L07" && encCount.status === "answer" && encCount.text.includes("1"), `${encCount.family}/${encCount.status}`);
const belongs = ask("¿En qué encuentro cae la sesión del 25 de noviembre?", "es");
check("la sesión de un día nombra su encuentro en L02", belongs.family === "L02" && belongs.status === "answer" && belongs.text.includes("Escapada falsa"), `${belongs.family}/${belongs.status}`);

console.log(`wave48-regla50-t5: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
