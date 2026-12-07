/* wave113 — la cacería 63: la palabra inglesa del
 * ciclo perdía la pregunta por el día en su puerta
 * («cicle» no es palabra de ruta y ninguna familia
 * genera la y dicha i). Datos falsos: diario del
 * ciclo construido a mano, sin nombres reales. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

const J = JSON.parse(JSON.stringify(P));
J.settings.cycles = [{
  id: "tn", enabled: true, perspective: "partner", partnerName: "Natalia Simulada", partnerLink: "",
  periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
  starts: ["2026-11-08"], ends: {}, days: {}, updatedAt: 0, metaAt: 0, stamps: {},
}];
J.settings.cycleSelected = "tn";
J.settings.cycle = J.settings.cycles[0];

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const cicle = askVelaLogic("what cicle day am I on?", J, "en", "2026-12-04");
  const cycle = askVelaLogic("What cycle day am I on?", J, "en", "2026-12-04");
  check("cicle pregunta por su día como su gemela", cicle.family === "L08" && cicle.status === "answer" && cicle.text === cycle.text, `${cicle.family}/${cicle.status}`);
  const siclo = askVelaLogic("¿en qué dia del siclo estoy?", J, "es", "2026-12-04");
  check("siclo sigue en su día por su maquinaria", siclo.family === "L08" && siclo.status === "answer" && siclo.text.includes("día 27"), `${siclo.family}/${siclo.status}`);
  const fase = askVelaLogic("what fase am I in?", J, "en", "2026-12-04");
  check("fase sigue en su fase por su colisión", fase.family === "L08" && fase.status === "answer", `${fase.family}/${fase.status}`);
}

console.log(`wave113-caceria63-cicle: ${breaks}/3`);
