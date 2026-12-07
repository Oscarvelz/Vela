/* wave84 — la cacería 24: el marco «hace» deformado
 * («hase») y el «ago» partido perdían la entrada entera,
 * y la pregunta del propósito con el nombre de la app
 * caía a la frontera genérica, que la declara fuera del
 * espacio que el chat lee, cuando su gemela de segunda
 * persona se sirve en el brazo de las capacidades.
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
  check("hase dos días archiva su día", one("hase dos días con Marina")[0]?.date === "2026-12-02", "");
  check("hase una semana archiva su día", one("hase una semana con Marina")[0]?.date === "2026-11-27", "");
  check("two days a go files its day", one("two days a go with Marina")[0]?.date === "2026-12-02", "");
  const a = askVelaLogic("¿Para qué sirve Vela?", P, "es", "2026-12-04");
  check("la forma nombrada se sirve", a.status === "answer" && a.text.includes("Puedo responder"), `${a.family}/${a.status}`);
  const b = askVelaLogic("¿para qué sirbe Vela?", P, "es", "2026-12-04");
  check("sirbe se sirve igual", b.status === "answer" && b.text === a.text, `${b.family}/${b.status}`);
  const c = askVelaLogic("¿cuál es el propósito de Bela?", P, "es", "2026-12-04");
  check("Bela se sirve igual", c.status === "answer" && c.text === a.text, `${c.family}/${c.status}`);
}

console.log(`wave84-caceria24-hace: ${breaks}/6`);
