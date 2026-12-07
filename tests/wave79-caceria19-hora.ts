/* wave79 — la cacería 19: la palabra de la mitad perdía
 * media hora («meda», «haf»: 60 contra 90) y la hora dicha
 * en palabras no tenía lector: la desnuda no archivaba
 * hora y la de franja archivaba la hora fija de la franja
 * marcada como dicha («diez de la noche» daba 21:00). La
 * trasposición («nien») queda fuera, como en toda la casa.
 * Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never)[0];

{
  check("meda archiva sus 90", one("hoy con Marina, duró una hora y meda")?.durationMins === 90, "");
  check("haf files its 90", one("today with Marina, an hour and a haf")?.durationMins === 90, "");
  const a = one("hoy con Marina a las nueve");
  check("la hora dicha se archiva como dicha", a?.time === "21:00" && a?.timeStated === true, `${a?.time}/${a?.timeStated}`);
  const b = one("hoy con Marina a las nuebe");
  check("nuebe archiva su hora", b?.time === "21:00" && b?.timeStated === true, `${b?.time}/${b?.timeStated}`);
  const c = one("hoy con Marina a las diez de la noche");
  check("diez de la noche archiva las 22:00", c?.time === "22:00" && c?.timeStated === true, `${c?.time}/${c?.timeStated}`);
  const d = one("today with Marina at nine pm");
  check("at nine pm files stated", d?.time === "21:00" && d?.timeStated === true, `${d?.time}/${d?.timeStated}`);
  const e = one("today with Marina at nien");
  check("nien queda fuera (trasposición)", e?.timeStated === false, `${e?.time}/${e?.timeStated}`);
}

console.log(`wave79-caceria19-hora: ${breaks}/7`);
