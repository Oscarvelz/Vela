/* wave97 — la cacería 41: el verbo inglés de la
 * búsqueda perdía su tema («serch») y el sustantivo de
 * las historias perdía su puerta en los dos idiomas
 * («istorias», «storis»). Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const serch = askVelaLogic("how do I serch my journal?", P, "en", "2026-12-04");
  check("serch contesta desde su tema", serch.family === "L19" && serch.status === "answer", `${serch.family}/${serch.status}`);
  const istorias = askVelaLogic("¿dónde están las istorias?", P, "es", "2026-12-04");
  check("istorias contesta por su puerta", istorias.family === "L15" && istorias.status === "answer", `${istorias.family}/${istorias.status}`);
  const storis = askVelaLogic("how do I see the storis?", P, "en", "2026-12-04");
  check("storis contesta por su puerta", storis.family === "L15" && storis.status === "answer", `${storis.family}/${storis.status}`);
}

console.log(`wave97-caceria41-historias: ${breaks}/3`);
