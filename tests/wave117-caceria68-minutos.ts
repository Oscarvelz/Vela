/* wave117 — la cacería 68: la unidad de minutos
 * sin su o perdía la duración entera, el artículo
 * cambiado de la mitad perdía la media hora, y el
 * compuesto plural inglés no leía su mitad en
 * ninguna forma, ni limpio. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const dur = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"] })[0]?.durationMins ?? -1;

{
  check("cuarenta minuts archiva sus cuarenta minutos", dur("hoy con Marina, duró cuarenta minuts") === 40, String(dur("hoy con Marina, duró cuarenta minuts")));
  check("an hour an a half archiva su hora y media", dur("today with Marina, it lasted an hour an a half") === 90, String(dur("today with Marina, it lasted an hour an a half")));
  check("two hours and a half archiva sus dos horas y media", dur("today with Marina, it lasted two hours and a half") === 150, String(dur("today with Marina, it lasted two hours and a half")));
  check("two hours an a half archiva sus dos horas y media", dur("today with Marina, it lasted two hours an a half") === 150, String(dur("today with Marina, it lasted two hours an a half")));
  check("treita minutos sigue por su mapa de números", dur("hoy con Marina, duró treita minutos") === 30, String(dur("hoy con Marina, duró treita minutos")));
  check("fourty minutes sigue por su alias", dur("today with Marina, it lasted fourty minutes") === 40, String(dur("today with Marina, it lasted fourty minutes")));
}

console.log(`wave117-caceria68-minutos: ${breaks}/6`);
