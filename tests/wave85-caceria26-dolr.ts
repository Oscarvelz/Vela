/* wave85 — la cacería 26: la clase corta del dolor no
 * tenía mapa deformado («dolr» archivaba el campo vacío
 * contra el dolor de su gemela); las clases largas viven
 * en la lista difusa y esta no. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  check("dolr archiva el dolor", JSON.stringify(one("hoy con Marina, hubo dolr")[0]?.problems) === "[\"pain\"]", "");
  check("dlor archiva el dolor", JSON.stringify(one("hoy con Marina, hubo dlor")[0]?.problems) === "[\"pain\"]", "");
  check("sangrao sigue en sangrado", JSON.stringify(one("hoy con Marina, hubo sangrao")[0]?.problems) === "[\"bleeding\"]", "");
  check("bleding sigue en sangrado", JSON.stringify(one("today with Marina, there was bleding")[0]?.problems) === "[\"bleeding\"]", "");
}

console.log(`wave85-caceria26-dolr: ${breaks}/4`);
