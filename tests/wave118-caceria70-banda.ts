/* wave118 — la cacería 70: la banda de la mañana
 * deformada archivaba la hora de la tarde marcada
 * como dicha, en los dos idiomas (mal confiado).
 * Las variantes de una letra caída de las palabras
 * de la banda viajan por su mapa. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"] })[0];

{
  const a = one("hoy con Marina a las nueve de la mañna");
  check("mañna archiva su hora de la mañana dicha", a?.time === "09:00" && a?.timeStated === true, `${a?.time}/${a?.timeStated}`);
  const b = one("hoy con Marina a las diez de la mañna");
  check("mañna archiva su otra hora de la mañana", b?.time === "10:00" && b?.timeStated === true, `${b?.time}/${b?.timeStated}`);
  const c = one("today with Marina at nine in the mornin");
  check("mornin archiva su hora de la mañana dicha", c?.time === "09:00" && c?.timeStated === true, `${c?.time}/${c?.timeStated}`);
  const d = one("today with Marina at ten in the mornin");
  check("mornin archiva su otra hora de la mañana", d?.time === "10:00" && d?.timeStated === true, `${d?.time}/${d?.timeStated}`);
  const e = one("hoy con Marina a las nueve de la noch");
  check("noch sigue en su noche por su mapa", e?.time === "21:00" && e?.timeStated === true, `${e?.time}/${e?.timeStated}`);
  const f = one("today with Marina at ten at niht");
  check("niht sigue en su noche por su mapa", f?.time === "22:00" && f?.timeStated === true, `${f?.time}/${f?.timeStated}`);
}

console.log(`wave118-caceria70-banda: ${breaks}/6`);
