/* wave82 — la cacería 22: la fecha relativa deformada
 * perdía la entrada entera («aller», «antealler»,
 * «yestrday»), y el día inglés con la i dicha y
 * («Fryday») caía con ella. La ventana limpia no ancla
 * (la entrada archiva días): el par queda igualado en el
 * vacío, como se midió. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  check("aller archiva ayer", one("aller con Marina")[0]?.date === "2026-12-03", "");
  check("antealler archiva anteayer", one("antealler con Marina")[0]?.date === "2026-12-02", "");
  check("yestrday files yesterday", one("yestrday with Marina")[0]?.date === "2026-12-03", "");
  check("Fryday files its Friday", one("on Fryday with Marina")[0]?.date === "2026-12-04", "");
  check("la ventana sigue sin ancla", one("la semana pasada con Marina").length === 0 && one("la semana pasda con Marina").length === 0, "");
  check("ayer limpio intacto", one("ayer con Marina")[0]?.date === "2026-12-03", "");
}

console.log(`wave82-caceria22-relativa: ${breaks}/6`);
