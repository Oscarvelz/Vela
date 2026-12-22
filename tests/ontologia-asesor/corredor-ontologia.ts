/* El corredor de la ontología del Asesor (rama asesor/ontologia-v1).
 *
 * Corre cada corrida del banco contra el motor (askVelaLogic) y le da
 * un veredicto visible:
 *   bien      respondible: estado «answer» y todos sus hechos en el
 *             texto (sin la línea de «Base:»);
 *             no respondible: estado «frontier» u «out».
 *   consulta  respondible que el motor no contestó (frontera o salida).
 *   mal       respondible contestada sin sus hechos, o no respondible
 *             contestada con una cifra (fabricada).
 *   cae       el motor lanzó un error: el usuario no ve nada.
 *
 * La familia (L01…L20) se registra pero no decide el veredicto: el
 * reparto entre territorios es ley de la casa, y este banco mide si la
 * respuesta llega y es concreta.
 *
 * Uso (bun corre TypeScript sin compilar):
 *   bun tests/ontologia-asesor/corredor-ontologia.ts x [--ciego | --ciego2] [--guardar ruta.json] [--antes ruta.json] [--detalle]
 * Con --antes cuenta las transiciones contra una corrida guardada, en
 * los grupos de la casa: bien→consulta = pérdida, mal→consulta = aparte,
 * mal→bien y consulta→bien = alcance; bien→mal = pérdida grave. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { askVelaLogic } from "../../src/lib/vela/logic-chat";
import { corridas, type Corrida } from "./banco-ontologia";
import { corridasCiegas } from "./banco-ciego";
import { corridasCiegas2 } from "./banco-ciego2";
import { journalFor, TODAY } from "./piso-ontologia";

export type Veredicto = "bien" | "consulta" | "mal" | "cae";
export type Resultado = { key: string; veredicto: Veredicto; family: string; status: string; text: string };

const sinBase = (t: string) => t.replace(/\s*(Base|Basis):[^]*$/, "");

export function juzgar(c: Corrida): Resultado {
  try {
    const a = askVelaLogic(c.q, journalFor(c.diario, c.lang), c.lang, TODAY);
    const body = sinBase(a.text);
    let v: Veredicto;
    if (c.answerable) {
      if (a.status !== "answer") v = "consulta";
      else v = c.facts.every((f) => new RegExp(f, "i").test(body)) ? "bien" : "mal";
    } else {
      v = a.status === "answer" ? "mal" : "bien";
    }
    return { key: c.key, veredicto: v, family: a.family, status: a.status, text: a.text };
  } catch (e) {
    return { key: c.key, veredicto: "cae", family: "-", status: "error", text: String(e).slice(0, 120) };
  }
}

export function correr(ciego: false | 1 | 2 = false): Resultado[] {
  return (ciego === 1 ? corridasCiegas() : ciego === 2 ? corridasCiegas2() : corridas()).map(juzgar);
}

type Cuenta = Record<Veredicto, number> & { total: number };
const vacia = (): Cuenta => ({ bien: 0, consulta: 0, mal: 0, cae: 0, total: 0 });
function contar(rs: Resultado[], filtro: (c: Corrida) => boolean, idx: Map<string, Corrida>): Cuenta {
  const k = vacia();
  for (const r of rs) {
    const c = idx.get(r.key)!;
    if (!filtro(c)) continue;
    k[r.veredicto] += 1; k.total += 1;
  }
  return k;
}
const fmt = (k: Cuenta) => `bien ${k.bien}/${k.total} · consulta ${k.consulta} · mal ${k.mal} · cae ${k.cae}`;

function huella(path: string): string {
  try { return createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 16); } catch { return "sin-archivo"; }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
  const ciego = args.includes("--ciego2") ? 2 : args.includes("--ciego") ? 1 : false;
  const cs = ciego === 1 ? corridasCiegas() : ciego === 2 ? corridasCiegas2() : corridas();
  const idx = new Map(cs.map((c) => [c.key, c]));
  const rs = correr(ciego);
  console.log(`motor ${huella("src/lib/vela/logic-chat.ts")} · banco ${huella("tests/ontologia-asesor/banco-ontologia.ts")} · piso ${huella("tests/ontologia-asesor/piso-ontologia.ts")} · hoy ${TODAY}`);
  console.log(`corridas ${rs.length} (${cs.filter((c) => c.answerable).length} respondibles, ${cs.filter((c) => !c.answerable).length} no respondibles)`);
  console.log(`TODO           ${fmt(contar(rs, () => true, idx))}`);
  console.log(`respondibles   ${fmt(contar(rs, (c) => c.answerable, idx))}`);
  console.log(`no respondibles ${fmt(contar(rs, (c) => !c.answerable, idx))}`);
  for (const d of ["V", "VS"] as const) console.log(`diario ${d.padEnd(8)} ${fmt(contar(rs, (c) => c.diario === d, idx))}`);
  const regs = [...new Set(cs.map((c) => c.registro))];
  for (const r of regs) console.log(`registro ${r.padEnd(12)} ${fmt(contar(rs, (c) => c.registro === r && c.answerable, idx))}`);
  const zonas = [...new Set(cs.map((c) => c.celda.slice(0, 1)))];
  for (const z of zonas) console.log(`zona ${z}  ${fmt(contar(rs, (c) => c.celda.startsWith(z), idx))}`);
  const antes = opt("--antes");
  if (antes) {
    const prev = new Map((JSON.parse(readFileSync(antes, "utf8")) as Resultado[]).map((r) => [r.key, r.veredicto]));
    const t: Record<string, number> = {};
    for (const r of rs) {
      const p = prev.get(r.key) ?? "nueva";
      if (p === r.veredicto) continue;
      const k = `${p}→${r.veredicto}`; t[k] = (t[k] ?? 0) + 1;
    }
    console.log("transiciones:", JSON.stringify(t));
    const perdidas = rs.filter((r) => prev.get(r.key) === "bien" && r.veredicto !== "bien");
    for (const r of perdidas) console.log(`  PIERDE ${r.key} → ${r.veredicto} [${r.family} ${r.status}] ${r.text.slice(0, 120)}`);
  }
  if (args.includes("--detalle")) {
    for (const r of rs) if (r.veredicto !== "bien") {
      const c = idx.get(r.key)!;
      console.log(`  ${r.veredicto.toUpperCase().padEnd(8)} ${r.key} «${c.q}» [${r.family} ${r.status}] ${sinBase(r.text).slice(0, 150)}`);
    }
  }
  const g = opt("--guardar");
  if (g) writeFileSync(g, JSON.stringify(rs, null, 1));
}
