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
 *   bun tests/ontologia-asesor/corredor-ontologia.ts x [--ciego | --ciego2 | --paquete2] [--guardar ruta.json] [--antes ruta.json] [--detalle]
 * --ciego-p2 corre el banco ciego del paquete 2 (mismas celdas, frases nuevas).
 * --paquete2 corre el banco del paquete 2 (banco-paquete2.ts) sobre el
 * piso W/WS (piso-paquete2.ts). Sus celdas de AUSENCIA (nombre no
 * guardado) se juzgan por el texto: bien si nombran la ausencia de ese
 * nombre, consulta si caen en la frontera genérica, mal si no.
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
import { corridasP2 } from "./banco-paquete2";
import { corridasCiegasP2 } from "./banco-ciego-p2";
import { journalForW } from "./piso-paquete2";
import { corridasP3 } from "./banco-paquete3";
import { corridasP4 } from "./banco-paquete4";
import { journalForX } from "./piso-paquete3";
import { journalForY } from "./piso-paquete4";
import { corridasP5 } from "./banco-paquete5";
import { journalForZ } from "./piso-paquete5";
import { corridasP6 } from "./banco-paquete6";
import { journalForT } from "./piso-paquete6";
import { corridasP7 } from "./banco-paquete7";
import { journalForU } from "./piso-paquete7";
import { corridasP8 } from "./banco-paquete8";
import { journalForK } from "./piso-paquete8";

/* La frontera genérica: lo que el motor dice cuando ninguna lectura
   reconoce la pregunta. Una celda de AUSENCIA que cae aquí es consulta. */
const GENERICA = /^(Eso queda fuera del espacio que este chat puede leer|That lies outside the space this chat can read)/;

export type Veredicto = "bien" | "consulta" | "mal" | "cae";
export type Resultado = { key: string; veredicto: Veredicto; family: string; status: string; text: string };

const sinBase = (t: string) => t.replace(/\s*(Base|Basis):[^]*$/, "");

type CorridaX = Omit<Corrida, "diario"> & { diario: string; ausencia?: boolean };

export function juzgar(c: CorridaX): Resultado {
  try {
    const j = c.diario.startsWith("W") ? journalForW(c.diario, c.lang) : c.diario.startsWith("X") ? journalForX(c.diario, c.lang) : c.diario.startsWith("Y") ? journalForY(c.diario, c.lang) : c.diario.startsWith("Z") ? journalForZ(c.diario, c.lang) : c.diario.startsWith("T") ? journalForT(c.diario, c.lang) : c.diario.startsWith("U") ? journalForU(c.diario, c.lang) : c.diario.startsWith("K") ? journalForK(c.diario, c.lang) : journalFor(c.diario, c.lang);
    const a = askVelaLogic(c.q, j, c.lang, TODAY);
    const body = sinBase(a.text);
    let v: Veredicto;
    if (c.ausencia) {
      v = GENERICA.test(a.text) ? "consulta" : c.facts.every((f) => new RegExp(f, "i").test(body)) ? "bien" : "mal";
    } else if (c.answerable) {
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

type Banco = false | 1 | 2 | "p2" | "p2c" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8";
const desplegar = (ciego: Banco): CorridaX[] => ciego === 1 ? corridasCiegas() : ciego === 2 ? corridasCiegas2() : ciego === "p2" ? corridasP2() : ciego === "p2c" ? corridasCiegasP2() : ciego === "p3" ? corridasP3() : ciego === "p4" ? corridasP4() : ciego === "p5" ? corridasP5() : ciego === "p6" ? corridasP6() : ciego === "p7" ? corridasP7() : ciego === "p8" ? corridasP8() : corridas();
export function correr(ciego: Banco = false): Resultado[] {
  return desplegar(ciego).map(juzgar);
}

type Cuenta = Record<Veredicto, number> & { total: number };
const vacia = (): Cuenta => ({ bien: 0, consulta: 0, mal: 0, cae: 0, total: 0 });
function contar(rs: Resultado[], filtro: (c: CorridaX) => boolean, idx: Map<string, CorridaX>): Cuenta {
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
  const ciego: Banco = args.includes("--paquete8") ? "p8" : args.includes("--paquete7") ? "p7" : args.includes("--paquete6") ? "p6" : args.includes("--paquete5") ? "p5" : args.includes("--paquete4") ? "p4" : args.includes("--paquete3") ? "p3" : args.includes("--ciego-p2") ? "p2c" : args.includes("--paquete2") ? "p2" : args.includes("--ciego2") ? 2 : args.includes("--ciego") ? 1 : false;
  const cs = desplegar(ciego);
  const idx = new Map(cs.map((c) => [c.key, c]));
  const rs = correr(ciego);
  console.log(`motor ${huella("src/lib/vela/logic-chat.ts")} · banco ${huella(ciego === "p2c" ? "tests/ontologia-asesor/banco-ciego-p2.ts" : ciego === "p2" ? "tests/ontologia-asesor/banco-paquete2.ts" : "tests/ontologia-asesor/banco-ontologia.ts")} · piso ${huella(ciego === "p2" || ciego === "p2c" ? "tests/ontologia-asesor/piso-paquete2.ts" : "tests/ontologia-asesor/piso-ontologia.ts")} · hoy ${TODAY}`);
  console.log(`corridas ${rs.length} (${cs.filter((c) => c.answerable).length} respondibles, ${cs.filter((c) => !c.answerable).length} no respondibles)`);
  console.log(`TODO           ${fmt(contar(rs, () => true, idx))}`);
  console.log(`respondibles   ${fmt(contar(rs, (c) => c.answerable, idx))}`);
  console.log(`no respondibles ${fmt(contar(rs, (c) => !c.answerable, idx))}`);
  for (const d of [...new Set(cs.map((c) => c.diario))]) console.log(`diario ${d.padEnd(8)} ${fmt(contar(rs, (c) => c.diario === d, idx))}`);
  const regs = [...new Set(cs.map((c) => c.registro))];
  for (const r of regs) console.log(`registro ${r.padEnd(12)} ${fmt(contar(rs, (c) => c.registro === r && c.answerable, idx))}`);
  const zonas = [...new Set(cs.map((c) => c.celda.slice(0, 1)))];
  if (ciego === "p2" || ciego === "p2c") for (const z of [...new Set(cs.map((c) => c.zona))]) console.log(`clase ${z.padEnd(10)} ${fmt(contar(rs, (c) => c.zona === z, idx))}`);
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
