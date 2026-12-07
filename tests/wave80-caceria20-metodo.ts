/* wave80 — la cacería 20: la palabra larga del método y
 * la ausencia deformada se perdían en la entrada
 * («preserbatibo» sin método, «sin proteción» sin el
 * «ninguno» de su gemela), y el par corto del conteo
 * («dos veses») archivaba 1 contra 2. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never)[0];

{
  check("preserbatibo archiva condom", JSON.stringify(one("hoy con Marina, con preserbatibo")?.contraception) === "[\"condom\"]", "");
  check("sin proteción archiva su ausencia", JSON.stringify(one("hoy con Marina, sin proteción")?.contraception) === "[\"none\"]", "");
  check("dos veses archiva 2", one("hoy con Marina, dos veses")?.count === 2, "");
  check("la limpia sigue en su método", JSON.stringify(one("hoy con Marina, con preservativo")?.contraception) === "[\"condom\"]", "");
  check("sin protección sigue en ninguno", JSON.stringify(one("hoy con Marina, sin protección")?.contraception) === "[\"none\"]", "");
}

console.log(`wave80-caceria20-metodo: ${breaks}/5`);
