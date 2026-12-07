/* wave115 — la cacería 66: la duración compuesta
 * española perdía su media hora cuando sus dos
 * mitades venían deformadas a la vez, porque el
 * marco compuesto se leía con la unidad limpia.
 * Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const dur = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"] })[0]?.durationMins ?? -1;

{
  check("ora y meda archiva su hora y media entera", dur("hoy con Marina, duró una ora y meda") === 90, String(dur("hoy con Marina, duró una ora y meda")));
  check("ora y media archiva su hora y media entera", dur("hoy con Marina, duró una ora y media") === 90, String(dur("hoy con Marina, duró una ora y media")));
  check("hora y meda sigue archivando su hora y media", dur("hoy con Marina, duró una hora y meda") === 90, String(dur("hoy con Marina, duró una hora y meda")));
  check("dos oras sigue archivando sus dos horas", dur("hoy con Marina, duró dos oras") === 120, String(dur("hoy con Marina, duró dos oras")));
}

console.log(`wave115-caceria66-compuesta: ${breaks}/4`);
