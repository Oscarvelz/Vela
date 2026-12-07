/* wave119 — la cacería 71: la palabra «diez» con
 * su z dicha s perdía la hora dicha en el marco de
 * la mañana: el mapa de números deformados no
 * traía la familia de la z. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"] })[0];

{
  const a = one("hoy con Marina a las dies de la mañna");
  check("dies archiva su hora de la mañana dicha", a?.time === "10:00" && a?.timeStated === true, `${a?.time}/${a?.timeStated}`);
  const b = one("hoy con Marina a las nuebe de la mañna");
  check("nuebe sigue en su mañana por sus dos mapas", b?.time === "09:00" && b?.timeStated === true, `${b?.time}/${b?.timeStated}`);
  const c = one("today with Marina at nine a m");
  check("la banda corta partida sigue en su mañana", c?.time === "09:00" && c?.timeStated === true, `${c?.time}/${c?.timeStated}`);
}

console.log(`wave119-caceria71-dies: ${breaks}/3`);
