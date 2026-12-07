/* wave89 — la cacería 30: la palabra de la intensidad
 * sola carga el campo y su deformación lo perdía entero:
 * «inteso» sin la n e «intence» con la s dicha c
 * archivaban la intensidad en 0 contra el 4 de sus
 * gemelas. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  check("inteso con grado archiva 4", one("hoy con Marina, fue muy inteso")[0]?.intensity === 4, "");
  check("inteso solo archiva 4", one("hoy con Marina, fue inteso")[0]?.intensity === 4, "");
  check("intence archiva 4", one("today with Marina, it was intence")[0]?.intensity === 4, "");
  check("intenso limpio sigue en 4", one("hoy con Marina, fue intenso")[0]?.intensity === 4, "");
}

console.log(`wave89-caceria30-inteso: ${breaks}/4`);
