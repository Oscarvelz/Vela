/* Comprobación del piso del banco ciego 3, y su tabla de verdad.
 *
 *   bun tests/asesor-banco-ciego3/comprobar-piso.ts x          → comprueba
 *   bun tests/asesor-banco-ciego3/comprobar-piso.ts x --tabla  → además imprime las tablas
 *
 * Comprueba la FORMA del piso después de la puerta de carga
 * (journalFromUnknown) y cruza dos lecturas de la fase de cada sesión:
 * la regla escrita a mano (día del ciclo) y las funciones de la app
 * (phaseOn y dayInfo de src/lib/vela/cycle.ts). No pregunta nada al
 * Asesor: eso lo mide la casa. */
import { METHODS, PLACES, POSITIONS, PROBLEMS } from "../../src/lib/vela/catalog";
import { dayInfo, phaseOn } from "../../src/lib/vela/cycle";
import type { Journal, Session } from "../../src/lib/vela/types";
import { CICLO_V, CICLO_VS, ENCUENTROS_V, ENCUENTROS_VS, SESIONES_V, SESIONES_VS, TODAY, V, VS, type FilaSesion } from "./piso-ciego3";

let fallas = 0;
let pruebas = 0;
function ok(cond: boolean, what: string) {
  pruebas += 1;
  if (!cond) {
    fallas += 1;
    console.log(`FALLA: ${what}`);
  }
}

const DAY = 86400000;
const toMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const add = (d: string, n: number) => new Date(toMs(d) + n * DAY).toISOString().slice(0, 10);
const diff = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY);

/* ── Forma después de la puerta ─────────────────────────────────────────── */
ok(V.sessions.length === SESIONES_V.length && V.sessions.length === 29, "V tiene 29 sesiones");
ok(VS.sessions.length === SESIONES_VS.length && VS.sessions.length === 14, "VS tiene 14 sesiones");
ok(Array.isArray(V.people) && V.people.length === 2, "V lleva people con 2 personas");
ok(!("people" in VS), "VS no lleva la llave people (ausente, no vacía)");
ok(VS.partners.length === 0, "VS sin parejas en el roster");
ok(VS.sessions.every((x) => x.partnerName === ""), "VS: todas las sesiones en solitario");
ok(V.partners.length === 2 && V.partners.includes("Marta Inventada") && V.partners.includes("Rosa Ficticia"), "V: roster Marta Inventada y Rosa Ficticia");
ok(Boolean(V.settings.coupleMode), "V conserva el modo pareja");
ok(!VS.settings.coupleMode, "VS sin modo pareja");
ok(V.encounters.length === ENCUENTROS_V.length && V.encounters.length === 25, "V: 25 encuentros (la puerta no creó ninguno)");
ok(VS.encounters.length === ENCUENTROS_VS.length && VS.encounters.length === 13, "VS: 13 encuentros (la puerta no creó ninguno)");
ok(V.encounters.filter((x) => x.title.trim() === "").length === 1, "V: exactamente un encuentro sin título");
ok(V.encounters.find((x) => x.title === "")?.id === "v3e-u", "V: el sin título es v3e-u");
ok(VS.encounters.every((x) => x.title.trim() !== ""), "VS: ningún encuentro sin título");
for (const [j, rows] of [[V, SESIONES_V], [VS, SESIONES_VS]] as const) {
  for (const r of rows) {
    const x = j.sessions.find((y) => y.id === r.id);
    ok(Boolean(x), `${r.id} pasó la puerta`);
    if (!x) continue;
    ok(x.encounterId === r.encounterId, `${r.id} sigue en su encuentro ${r.encounterId}`);
    ok(x.place === r.place && x.date === r.date && x.partnerName === r.partnerName, `${r.id}: fecha, lugar y persona intactos`);
    const enc = j.encounters.find((y) => y.id === x.encounterId);
    ok(Boolean(enc) && enc!.startDate <= x.date && x.date <= enc!.endDate, `${r.id} cae dentro de su encuentro`);
  }
}

/* ── Solo valores que la app guarda ────────────────────────────────────── */
const placeOk = (j: Journal, p: string) => (PLACES as readonly string[]).includes(p) || j.settings.customPlaces.includes(p);
const posOk = (p: string) => (POSITIONS as readonly string[]).includes(p);
const methodOk = (m: string) => METHODS.some((x) => x[0] === m);
const problemOk = (p: string) => PROBLEMS.some((x) => x[0] === p);
for (const j of [V, VS]) {
  for (const x of j.sessions) {
    ok(placeOk(j, x.place), `${x.id}: lugar «${x.place}» guardable`);
    ok(x.positions.every(posOk), `${x.id}: posiciones del catálogo`);
    ok(x.contraception.every(methodOk), `${x.id}: métodos del catálogo`);
    ok(x.problems.every(problemOk), `${x.id}: problemas del catálogo`);
  }
}
ok(V.settings.customPlaces.join("|") === "Cabaña Inventada|home", "V: lugares propios Cabaña Inventada y home");
ok(VS.settings.customPlaces.join("|") === "Refugio Ficticio", "VS: lugar propio Refugio Ficticio");
/* Cobertura del catálogo en V. */
for (const p of PLACES) ok(V.sessions.some((x) => x.place === p), `V usa el lugar ${p}`);
for (const p of POSITIONS) ok(V.sessions.some((x) => x.positions.includes(p)), `V usa la posición ${p}`);
for (const [m] of METHODS) ok(V.sessions.some((x) => x.contraception.includes(m)), `V usa el método ${m}`);
ok(VS.sessions.every((x) => x.contraception.length === 0), "VS: ningún método guardado");

/* ── Silencios: ninguna sesión dentro de una marca ─────────────────────── */
for (const j of [V, VS]) {
  for (const q of j.quietDays ?? []) ok(!j.sessions.some((x) => q.from <= x.date && x.date <= q.to), `${q.id}: ninguna sesión dentro`);
}
ok((V.quietDays ?? []).length === 2 && (VS.quietDays ?? []).length === 1, "silencios: V 2, VS 1");
ok((V.settings.anniversaries ?? []).length === 2 && !VS.settings.anniversaries, "aniversarios: V 2, VS 0");

/* ── Fase: regla a mano contra la app ──────────────────────────────────── */
type Fase = "periodo" | "fertil" | "ovulacion" | "tranquila" | "fuera";
type Tramo = "" | "antes-de-ovular" | "lutea";
function faseMano(c: typeof CICLO_V | typeof CICLO_VS, d: string): { fase: Fase; tramo: Tramo; dia: number | null } {
  const starts = c.starts;
  let S = "";
  for (const st of starts) if (st <= d) S = st;
  if (!S) return { fase: "fuera", tramo: "", dia: null };
  const i = starts.indexOf(S);
  const N = starts[i + 1] ?? add(S, 28);
  const dia = diff(S, d) + 1;
  const end = (c.ends as Record<string, string>)[S];
  const ov = add(N, -14);
  if (d <= end) return { fase: "periodo", tramo: "", dia };
  if (d === ov) return { fase: "ovulacion", tramo: "", dia };
  if ((d >= add(ov, -5) && d <= add(ov, -1)) || d === add(ov, 1)) return { fase: "fertil", tramo: "", dia };
  return { fase: "tranquila", tramo: d < ov ? "antes-de-ovular" : "lutea", dia };
}
const APP_FASE: Record<string, Fase> = { period: "periodo", fertile: "fertil", ovulation: "ovulacion", quiet: "tranquila" };
type Lectura = { id: string; fase: Fase; tramo: Tramo; dia: number | null; app: string; etapa: string };
function lecturas(j: Journal, c: typeof CICLO_V | typeof CICLO_VS): Lectura[] {
  const t = j.settings.cycles[0];
  return j.sessions.map((x) => {
    const mano = faseMano(c, x.date);
    const app = phaseOn(t, x.date, TODAY);
    const info = dayInfo(t, x.date, TODAY);
    return { id: x.id, ...mano, app, etapa: info ? info.stage : "(sin dato: antes del primer inicio)" };
  });
}
const LV = lecturas(V, CICLO_V);
const LVS = lecturas(VS, CICLO_VS);
for (const l of [...LV, ...LVS]) {
  if (l.fase === "fuera") {
    ok(l.etapa.startsWith("(sin dato"), `${l.id}: fuera del seguidor también para dayInfo`);
    continue;
  }
  ok(APP_FASE[l.app] === l.fase, `${l.id}: fase a mano ${l.fase} = phaseOn ${l.app}`);
  if (l.tramo === "lutea") ok(l.etapa === "luteal", `${l.id}: lútea a mano = etapa ${l.etapa}`);
  if (l.tramo === "antes-de-ovular") ok(l.etapa === "follicular", `${l.id}: antes de ovular a mano = etapa ${l.etapa}`);
}
ok(V.settings.cycles.length === 1 && VS.settings.cycles.length === 1, "un seguidor por diario");
ok(V.settings.cycles[0].perspective === "partner" && VS.settings.cycles[0].perspective === "self", "V sigue a Marta; VS su propio ciclo");

console.log(`piso-ciego3: ${pruebas - fallas}/${pruebas} comprobaciones de forma pasan, ${fallas} fallan (hoy fijo ${TODAY}).`);

/* ── Tablas ────────────────────────────────────────────────────────────── */
if (process.argv.includes("--tabla")) {
  const out: string[] = [];
  const FASE_ES: Record<Fase, string> = { periodo: "periodo", fertil: "fértil", ovulacion: "ovulación", tranquila: "tranquila", fuera: "fuera del seguidor" };
  const TRAMO_ES: Record<Tramo, string> = { "": "", "antes-de-ovular": "antes de ovular", lutea: "lútea" };
  const encTitle = (j: Journal, id: string) => {
    const t = j.encounters.find((x) => x.id === id)?.title ?? "";
    return t ? `«${t}»` : "(sin título)";
  };
  function filas(j: Journal, L: Lectura[], name: string) {
    out.push(`\n#### Sesión por sesión, diario ${name}\n`);
    out.push("| # | id | fecha | hora | persona | lugar | posiciones | métodos | problemas | encuentro | día del ciclo | fase | tramo |");
    out.push("|---|---|---|---|---|---|---|---|---|---|---|---|---|");
    j.sessions.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).forEach((x, i) => {
      const l = L.find((y) => y.id === x.id)!;
      out.push(`| ${i + 1} | ${x.id} | ${x.date} | ${x.time} | ${x.partnerName || "(solo)"} | ${x.place} | ${x.positions.join(", ")} | ${x.contraception.join(", ") || "(nada guardado)"} | ${x.problems.join(", ") || "—"} | ${x.encounterId} ${encTitle(j, x.encounterId)} | ${l.dia ?? "—"} | ${FASE_ES[l.fase]} | ${TRAMO_ES[l.tramo]} |`);
    });
  }
  function cuenta(title: string, keys: string[], fnV: (x: Session) => boolean | ((k: string) => boolean), getV: (k: string, j: Journal) => number) {
    void fnV;
    out.push(`\n#### ${title}\n`);
    out.push("| valor guardado | V | VS |");
    out.push("|---|---|---|");
    for (const k of keys) out.push(`| ${k} | ${getV(k, V)} | ${getV(k, VS)} |`);
  }
  filas(V, LV, "V");
  filas(VS, LVS, "VS");

  const places = [...PLACES, "Cabaña Inventada", "home", "Refugio Ficticio", "Mi Tierra", "Trailer"];
  cuenta("Sesiones por lugar", places, () => true, (k, j) => j.sessions.filter((x) => x.place === k).length);
  cuenta("Sesiones por posición (una sesión cuenta en cada posición que guarda)", [...POSITIONS], () => true, (k, j) => j.sessions.filter((x) => x.positions.includes(k)).length);
  cuenta("Sesiones por método (una sesión cuenta en cada método que guarda)", [...METHODS.map((m) => m[0]), "(nada guardado)"], () => true, (k, j) =>
    k === "(nada guardado)" ? j.sessions.filter((x) => x.contraception.length === 0).length : j.sessions.filter((x) => x.contraception.includes(k)).length);
  cuenta("Sesiones por problema (los ids del catálogo que el piso usa; los demás valen 0)", PROBLEMS.map((p) => p[0]).filter((k) => [V, VS].some((j) => j.sessions.some((x) => x.problems.includes(k)))).concat(["(ninguno)"]), () => true, (k, j) =>
    k === "(ninguno)" ? j.sessions.filter((x) => x.problems.length === 0).length : j.sessions.filter((x) => x.problems.includes(k)).length);

  out.push("\n#### Sesiones por persona\n");
  out.push("| persona | diario | sesiones | primera | última | encuentros | lugares |");
  out.push("|---|---|---|---|---|---|---|");
  for (const [j, name] of [[V, "V"], [VS, "VS"]] as const) {
    const people = [...new Set(j.sessions.map((x) => x.partnerName))];
    for (const p of people) {
      const ss = j.sessions.filter((x) => x.partnerName === p).sort((a, b) => a.date.localeCompare(b.date));
      const enc = new Set(ss.map((x) => x.encounterId)).size;
      const pl = [...new Set(ss.map((x) => x.place))].map((k) => `${k} ${ss.filter((x) => x.place === k).length}`).join(", ");
      out.push(`| ${p || "(solo)"} | ${name} | ${ss.length} | ${ss[0].date} | ${ss[ss.length - 1].date} | ${enc} | ${pl} |`);
    }
  }

  out.push("\n#### Métodos por persona y por mes, diario V (sesiones que guardan el método)\n");
  const months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
  out.push(`| método | Marta Inventada | Rosa Ficticia | ${months.join(" | ")} |`);
  out.push(`|---|---|---|${months.map(() => "---").join("|")}|`);
  for (const [m] of METHODS) {
    const ss = V.sessions.filter((x) => x.contraception.includes(m));
    out.push(`| ${m} | ${ss.filter((x) => x.partnerName === "Marta Inventada").length} | ${ss.filter((x) => x.partnerName === "Rosa Ficticia").length} | ${months.map((mo) => ss.filter((x) => x.date.startsWith(mo)).length).join(" | ")} |`);
  }

  out.push("\n#### Sesiones por mes\n");
  out.push(`| diario | ${months.join(" | ")} | total |`);
  out.push(`|---|${months.map(() => "---").join("|")}|---|`);
  for (const [j, name] of [[V, "V"], [VS, "VS"]] as const) out.push(`| ${name} | ${months.map((mo) => j.sessions.filter((x) => x.date.startsWith(mo)).length).join(" | ")} | ${j.sessions.length} |`);

  out.push("\n#### Sesiones por fase y tramo\n");
  out.push("| diario | periodo | fértil | ovulación | tranquila (total) | tranquila antes de ovular | tranquila lútea | fuera del seguidor |");
  out.push("|---|---|---|---|---|---|---|---|");
  for (const [L, name] of [[LV, "V"], [LVS, "VS"]] as const) {
    const c = (f: Fase, t?: Tramo) => L.filter((l) => l.fase === f && (t === undefined || l.tramo === t)).length;
    out.push(`| ${name} | ${c("periodo")} | ${c("fertil")} | ${c("ovulacion")} | ${c("tranquila")} | ${c("tranquila", "antes-de-ovular")} | ${c("tranquila", "lutea")} | ${c("fuera")} |`);
  }

  out.push("\n#### Encuentros\n");
  out.push("| diario | id | título | desde | hasta | persona | sesiones |");
  out.push("|---|---|---|---|---|---|---|");
  for (const [j, name] of [[V, "V"], [VS, "VS"]] as const) {
    for (const x of j.encounters.slice().sort((a, b) => a.startDate.localeCompare(b.startDate))) {
      out.push(`| ${name} | ${x.id} | ${x.title ? `«${x.title}»` : "(sin título)"} | ${x.startDate} | ${x.endDate} | ${x.partnerName || "(solo)"} | ${j.sessions.filter((s) => s.encounterId === x.id).length} |`);
    }
  }
  console.log(out.join("\n"));
}

if (fallas) process.exit(1);
