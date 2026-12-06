/* wave67 — la cacería 7: el ruido del dictado en las preguntas.
 * La palabra final cortada contestaba el total sin nombrar el
 * ensanche (mal confiado); «seciones» y «nuebo» morían donde
 * sus gemelas contestan; y el nombre de la pareja no tenía
 * lector ni en limpio. Datos falsos de los pisos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";
import { P as P2, TODAY as T2 } from "./piso2/piso2-logico";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, j: unknown, lang: "es" | "en", today: string) => askVelaLogic(q, j as never, lang, today);

/* El corte: la frontera nombra el alcance que falta. */
{
  const cut = run("¿cuántas sesiones tuve este", P1, "es", "2026-11-29");
  check("el corte no sirve el total", cut.family === "L20" && cut.status === "frontier" && cut.text.includes("cortada"), `${cut.family}/${cut.status} ${cut.text.slice(0, 60)}`);
  const cutEn = run("how many sessions did I have this", P1, "en", "2026-11-29");
  check("the cut in English", cutEn.family === "L20" && cutEn.status === "frontier" && cutEn.text.includes("cut off"), `${cutEn.family}/${cutEn.status}`);
  const twin = run("¿cuántas sesiones tuve este mes?", P1, "es", "2026-11-29");
  check("la gemela del corte contesta el mes", twin.family === "L03" && twin.text.includes("8 sesiones en noviembre"), twin.text.slice(0, 60));
}

/* La deformación vuelve a su palabra: la ruta contesta. */
{
  const sec = run("¿cuántas seciones tuve este mes?", P1, "es", "2026-11-29");
  check("seciones llega a su conteo", sec.family === "L03" && sec.text.includes("8 sesiones en noviembre"), `${sec.family} ${sec.text.slice(0, 60)}`);
  const nue = run("¿qué hay de nuebo?", P1, "es", "2026-11-29");
  check("nuebo llega a las novedades", nue.family === "L19" && nue.text.includes("Novedades"), `${nue.family} ${nue.text.slice(0, 60)}`);
  const pru = run("¿cuantas pruevas de embarazo me hice?", P1, "es", "2026-11-29");
  check("pruevas llega a su casa", pru.family === "L01" && pru.text.includes("2 eventos de pruebas"), `${pru.family} ${pru.text.slice(0, 60)}`);
}

/* El nombre de la pareja, en limpio, tiene lector. */
{
  const a = run("¿cómo se llama mi pareja?", P1, "es", "2026-11-29");
  check("el nombre en el piso 1", a.family === "L13" && a.text.includes("Marta Inventada"), `${a.family} ${a.text.slice(0, 60)}`);
  const b = run("¿quién es mi pareja?", P2, "es", T2);
  check("el nombre en el piso 2", b.family === "L13" && b.text.includes("Carmen Inventada"), `${b.family} ${b.text.slice(0, 60)}`);
  const def = run("¿quién es mi pareja por defecto?", P1, "es", "2026-11-29");
  check("la pareja por defecto es del ajuste, no de este brazo", def.family === "L18", `${def.family} ${def.text.slice(0, 60)}`);
}

console.log(`wave67-caceria7-ruido: ${breaks}/9`);
