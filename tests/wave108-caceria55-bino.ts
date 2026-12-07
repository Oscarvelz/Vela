/* wave108 — la cacería 55: el verbo de la llegada
 * perdía su respuesta deformado («bino») y el día
 * deformado en inglés dejaba la pregunta en la
 * respuesta vecina de la fase («tday»). Datos falsos:
 * diario del ciclo construido a mano, sin nombres
 * reales. */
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
  const bino = askVelaLogic("¿me bino la regla hoy?", J, "es", "2026-12-04");
  const vino = askVelaLogic("¿Me vino la regla hoy?", J, "es", "2026-12-04");
  check("bino contesta la llegada como su gemela", bino.family === "L08" && bino.status === "answer" && bino.text === vino.text, `${bino.family}/${bino.status}`);
  const tday = askVelaLogic("did my period come tday?", J, "en", "2026-12-04");
  const today = askVelaLogic("Did my period come today?", J, "en", "2026-12-04");
  check("tday contesta la llegada, no la fase", tday.family === "L08" && tday.status === "answer" && tday.text === today.text, `${tday.family}/${tday.status}: ${tday.text.slice(0, 50)}`);
  const archved = askVelaLogic("how many people do I have archved?", P, "en", "2026-12-04");
  check("archved sigue contando por su maquinaria", archved.family === "L01" && archved.status === "answer", `${archved.family}/${archved.status}`);
}

console.log(`wave108-caceria55-bino: ${breaks}/3`);
