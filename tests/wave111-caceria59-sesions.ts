/* wave111 — la cacería 59: el conteo en inglés
 * perdía «sesions» (la variante choca con la de
 * «sesiones» y la reparación la excluye por
 * ambigua). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const sesions = askVelaLogic("how many sesions do I have?", P, "en", "2026-12-04");
  const sessions = askVelaLogic("How many sessions do I have?", P, "en", "2026-12-04");
  check("sesions cuenta como su gemela", sesions.family === "L01" && sesions.status === "answer" && sesions.text === sessions.text, `${sesions.family}/${sesions.status}`);
  const seciones = askVelaLogic("¿cuántas seciones tengo?", P, "es", "2026-12-04");
  check("seciones sigue contando por su maquinaria", seciones.family === "L01" && seciones.status === "answer", `${seciones.family}/${seciones.status}`);
  const segidores = askVelaLogic("¿cuántos segidores tengo?", P, "es", "2026-12-04");
  check("el control de seguidores sigue en pie", segidores.family === "L01" && segidores.status === "answer", `${segidores.family}/${segidores.status}`);
}

console.log(`wave111-caceria59-sesions: ${breaks}/3`);
