/* wave114 — la cacería 65: el plural inglés de la
 * clase de sangrado, deformado, perdía su campo a
 * la entrada («bledings»: su tallo asentado no lo
 * cubría). Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

const now = new Date("2026-12-04T12:00:00");
let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const r = parseBatch("today with Marina, there was bledings", now, { partners: ["Marina Simulada"] });
  check("bledings archiva su sangrado como su gemela", r.length === 1 && (r[0].problems ?? []).includes("bleeding"), JSON.stringify(r[0]?.problems ?? null));
  const clean = parseBatch("today with Marina, there was bleedings", now, { partners: ["Marina Simulada"] });
  check("bleedings sigue archivando su sangrado", clean.length === 1 && (clean[0].problems ?? []).includes("bleeding"), JSON.stringify(clean[0]?.problems ?? null));
  const es = parseBatch("hoy con Marina, hubo sangraos", now, { partners: ["Marina Simulada"] });
  check("sangraos sigue archivando su sangrado por su tallo", es.length === 1 && (es[0].problems ?? []).includes("bleeding"), JSON.stringify(es[0]?.problems ?? null));
}

console.log(`wave114-caceria65-bledings: ${breaks}/3`);
