/* wave81 — la cacería 21: la fecha dicha y deformada
 * dejaba la entrada sin ancla y la entrada entera se
 * perdía («nobiembre», «biernes», «diziembre»,
 * «Novenber»: lista vacía), y en el chat el resumen
 * secuestraba la pregunta por el campo deformado («qué
 * métido usamos»). La vocal cambiada («Novembar») queda
 * fuera: es el borde de las familias. Datos falsos. */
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
  check("nobiembre archiva en su día", one("el 3 de nobiembre con Marina")[0]?.date === "2026-11-03", "");
  check("biernes archiva su viernes", one("el biernes con Marina")[0]?.date === "2026-12-04", "");
  check("diziembre archiva en su día", one("el 3 de diziembre con Marina")[0]?.date === "2026-12-03", "");
  check("Novenber files on its day", one("on Novenber 3 with Marina")[0]?.date === "2026-11-03", "");
  check("Novembar queda fuera (borde)", one("on Novembar 3 with Marina").length === 0, "");
  const a = askVelaLogic("¿qué métido usamos la última vez?", P, "es", "2026-12-04");
  check("métido cae en la frontera que lo nombra", a.status === "frontier" && a.text.includes("metido"), `${a.family}/${a.status}`);
  const b = askVelaLogic("¿Qué método usamos la última vez?", P, "es", "2026-12-04");
  check("la limpia conserva su lectura", b.text.includes("no trae método anotado"), `${b.family}/${b.status}`);
}

console.log(`wave81-caceria21-fecha: ${breaks}/7`);
