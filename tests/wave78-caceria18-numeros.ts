/* wave78 — la cacería 18: el número dicho y deformado en
 * la entrada archivaba duración cero con la frase viva en
 * la nota. La reparación vive en la lectura del número; las
 * palabras de la diarista no se tocan. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never)[0];

{
  check("treita archiva sus 30", one("hoy con Marina, duró treita minutos")?.durationMins === 30, "");
  check("ora archiva sus 60", one("hoy con Marina, duró una ora")?.durationMins === 60, "");
  check("fourty files its 40", one("today with Marina, fourty minutes")?.durationMins === 40, "");
  const d = one("hoy con Marina, duró treita minutos");
  check("la nota guarda sus palabras", (d?.notes ?? "").includes("treita"), d?.notes ?? "");
  check("la limpia sigue en 30", one("hoy con Marina, duró treinta minutos")?.durationMins === 30, "");
}

console.log(`wave78-caceria18-numeros: ${breaks}/5`);
