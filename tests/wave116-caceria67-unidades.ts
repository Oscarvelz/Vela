/* wave116 — la cacería 67: la unidad inglesa sin su
 * h perdía la duración entera a la entrada en sus
 * tres formas, y el compuesto plural español no
 * leía su mitad en ninguna forma, ni limpio. Datos
 * falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const dur = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"] })[0]?.durationMins ?? -1;

{
  check("an our and a haf archiva su hora y media", dur("today with Marina, it lasted an our and a haf") === 90, String(dur("today with Marina, it lasted an our and a haf")));
  check("two ours archiva sus dos horas", dur("today with Marina, it lasted two ours") === 120, String(dur("today with Marina, it lasted two ours")));
  check("an our archiva su hora", dur("today with Marina, it lasted an our") === 60, String(dur("today with Marina, it lasted an our")));
  check("dos horas y media archiva sus dos horas y media", dur("hoy con Marina, duró dos horas y media") === 150, String(dur("hoy con Marina, duró dos horas y media")));
  check("dos oras y meda archiva sus dos horas y media", dur("hoy con Marina, duró dos oras y meda") === 150, String(dur("hoy con Marina, duró dos oras y meda")));
  check("tres oras y meda archiva sus tres horas y media", dur("hoy con Marina, duró tres oras y meda") === 210, String(dur("hoy con Marina, duró tres oras y meda")));
}

console.log(`wave116-caceria67-unidades: ${breaks}/6`);
