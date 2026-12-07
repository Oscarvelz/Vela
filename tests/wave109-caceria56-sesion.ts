/* wave109 — la cacería 56: «session» deformada
 * perdía sus puertas en inglés («sesion» es la
 * palabra española limpia, así que la reparación no
 * puede reclamarla como variante), en la última y en
 * la duración. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const last = askVelaLogic("when was my last sesion?", P, "en", "2026-12-04");
  const clean = askVelaLogic("When was my last session?", P, "en", "2026-12-04");
  check("last sesion contesta la última como su gemela", last.family === "L02" && last.status === "answer" && last.text === clean.text, `${last.family}/${last.status}`);
  const dur = askVelaLogic("how long was my last sesion?", P, "en", "2026-12-04");
  check("la duración con sesion contesta sus minutos", dur.family === "L02" && dur.status === "answer" && dur.text.includes("30 minutes"), `${dur.family}/${dur.status}: ${dur.text.slice(0, 50)}`);
  const es = askVelaLogic("¿cuándo fue mi última seción?", P, "es", "2026-12-04");
  check("seción sigue contestando por su maquinaria", es.family === "L02" && es.status === "answer", `${es.family}/${es.status}`);
}

console.log(`wave109-caceria56-sesion: ${breaks}/3`);
