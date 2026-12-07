/* wave90 — la cacería 31: «blokeo» con k perdía dos
 * puertas (el tema del Manual y la lectura del bloqueo
 * en los ajustes), y su frontera nombraba un tema
 * inexistente que sí existe; y «coneccion» con la grafía
 * del seseo perdía la conexión en el marco que la carga.
 * Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  const a = askVelaLogic("¿Qué dice el Manual del bloqueo?", P, "es", "2026-12-04");
  const b = askVelaLogic("¿qué dice el Manual del blokeo?", P, "es", "2026-12-04");
  check("blokeo alcanza su tema", b.status === "answer" && b.text === a.text, `${b.family}/${b.status}`);
  const c = askVelaLogic("¿Cómo funciona el bloqueo?", P, "es", "2026-12-04");
  const d = askVelaLogic("¿cómo funciona el blokeo?", P, "es", "2026-12-04");
  check("blokeo alcanza el ajuste", d.status === "answer" && d.text === c.text, `${d.family}/${d.status}`);
  check("coneccion archiva la conexión", one("hoy con Marina, sentí mucha coneccion")[0]?.connection === 4, "");
  check("conexión limpia sigue en 4", one("hoy con Marina, sentí mucha conexión")[0]?.connection === 4, "");
}

console.log(`wave90-caceria31-blokeo: ${breaks}/4`);
