/* wave91 — la cacería 32: los dos campos de valoración
 * que quedaban pierden su palabra deformada: «satisfcha»
 * sin la e y «enerjia» con la g dicha j archivaban su
 * campo en 0 contra el 4 de sus gemelas. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  check("satisfcha archiva su 4", one("hoy con Marina, quedé muy satisfcha")[0]?.satisfaction === 4, "");
  check("enerjia archiva su 4", one("hoy con Marina, tenía mucha enerjia")[0]?.energy === 4, "");
  check("satisfecha limpia sigue en 4", one("hoy con Marina, quedé muy satisfecha")[0]?.satisfaction === 4, "");
  check("energía limpia sigue en 4", one("hoy con Marina, tenía mucha energía")[0]?.energy === 4, "");
}

console.log(`wave91-caceria32-valoraciones: ${breaks}/4`);
