/* WAVE266 — Nombrar el ciclo en su tarjeta (2.2.296, pedido de
 * Oscar 2026-12-14): un ciclo de pareja sin nombre se nombra en
 * el ajuste de su propia tarjeta, sobre el mismo seguidor: solo
 * cambian el nombre y su enlace; las fechas, los días anotados,
 * las razones y sus sellos quedan intactos, y el nombre sobrevive
 * a una recarga completa. Con él, los tres reparos firmados en la
 * pausa: la primera voz de la pareja fechada en su primera fecha
 * (215/254), la concordancia «her 1 session» (214) y el mes en
 * inglés con mayúscula en la suma de duración (219).
 * Datos inventados. Run: node ../run-ts-test.mjs tests/wave266-nombre-ciclo.ts */
const g = globalThis as Record<string, unknown>;
if (typeof g.window === "undefined") g.window = g;
const { journalFromUnknown, useJournal } = await import("../src/lib/vela/store");
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { trackerLabel } = await import("../src/lib/vela/cycle-words");
const { P, TODAY } = await import("./regla50-2/piso");
import type { Journal } from "../src/lib/vela/types";

let b = 0, n = 0;
const c = (name: string, ok: boolean, d = "") => { n++; if (!ok) { b++; console.log("✗", name, d); } };
const S = () => useJournal.getState();
const J = () => S().journal;

/* ── A. Renombrar no toca el avance ─────────────────────────────────── */
{
  const raw = {
    profile: { displayName: "Yo Inventado", createdAt: 1700000000000 },
    updatedAt: 1000,
    settings: {
      language: "es",
      cycles: [{
        id: "c1", enabled: true, perspective: "partner", partnerName: "", partnerLink: "",
        periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
        starts: ["2026-10-27", "2026-11-24"], ends: { "2026-10-27": "2026-10-31" },
        days: { "2026-11-25": { flow: "light" } }, reasons: { "2026-11-24": { id: "stress" } },
        stamps: { "s:2026-10-27": 500, "s:2026-11-24": 600, "e:2026-10-27": 550, "d:2026-11-25": 650 },
        updatedAt: 600, metaAt: 400,
      }],
      cycleSelected: "c1",
    },
    partners: ["Lucía Inventada"], sessions: [], encounters: [], people: [], proposals: [], quietDays: [], pregnancyTests: [],
  };
  const j = journalFromUnknown(JSON.parse(JSON.stringify(raw)), "es");
  useJournal.setState({ journal: j as Journal, unlocked: true });
  const before = J().settings.cycles[0];
  c("A el ciclo entra sin nombre", (before.partnerLink || before.partnerName) === "", before.partnerName);
  const tStub = ((k: string) => (k === "cyPartnerUnnamed" ? "Pareja" : k)) as never;
  c("A sin nombre la etiqueta es Pareja", trackerLabel(before, tStub) === "Pareja", trackerLabel(before, tStub));

  S().setCycle({ partnerName: "Lucía Inventada", partnerLink: "Lucía Inventada" }, "c1");
  const after = J().settings.cycles[0];
  c("A el nombre queda puesto", after.partnerName === "Lucía Inventada" && after.partnerLink === "Lucía Inventada", `${after.partnerName}/${after.partnerLink}`);
  c("A la etiqueta ya es su nombre", trackerLabel(after, tStub) === "Lucía Inventada", trackerLabel(after, tStub));
  c("A los inicios no se mueven", JSON.stringify(after.starts) === JSON.stringify(before.starts), JSON.stringify(after.starts));
  c("A los finales no se mueven", JSON.stringify(after.ends) === JSON.stringify(before.ends));
  c("A los días anotados no se mueven", JSON.stringify(after.days) === JSON.stringify(before.days));
  c("A las razones no se mueven", JSON.stringify(after.reasons ?? {}) === JSON.stringify(before.reasons ?? {}));
  const hist = (t: typeof after) => Object.fromEntries(Object.entries(t.stamps).filter(([k]) => /^[sedr]:/.test(k)));
  c("A los sellos de historia no se mueven", JSON.stringify(hist(after)) === JSON.stringify(hist(before)), JSON.stringify(after.stamps));
  c("A es el mismo seguidor", after.id === "c1" && J().settings.cycles.length === 1);
  const round = journalFromUnknown(JSON.parse(JSON.stringify(J())), "es");
  c("A el nombre sobrevive a la recarga", round.settings.cycles[0].partnerName === "Lucía Inventada", round.settings.cycles[0].partnerName);
}

/* ── B. Los tres reparos de la pausa ────────────────────────────────── */
const ask = (q: string, l: "es" | "en") => askVelaLogic(q, { ...P, settings: { ...P.settings, language: l } }, l, TODAY);
let a = ask("¿Mi pareja dejó su voz alguna vez?", "es");
c("B primera voz ES fecha primera", /la primera fue el .*30 oct 2026/.test(a.text) && /en 4 de sus 11 sesiones/.test(a.text), a.text.slice(0, 200));
a = ask("Did my partner ever leave her voice?", "en");
c("B first voice EN dated first", /the first was on .*Oct 30, 2026/.test(a.text) && /in 4 of her 11 sessions/.test(a.text), a.text.slice(0, 200));
a = ask("Did Ana leave her voice in hers?", "en");
c("B Ana EN 1 session singular", /none of her 1 session carries/.test(a.text) && !/1 sessions/.test(a.text), a.text.slice(0, 200));
a = ask("¿Ana dejó su voz en lo suyo?", "es");
c("B Ana ES 1 sesión singular", /ninguna de sus 1 sesión trae/.test(a.text) && !/1 sesiones/.test(a.text), a.text.slice(0, 200));
a = ask("With Ana was there a problem?", "en");
c("B Ana problema EN singular", /noted in her 1 session/.test(a.text) && !/1 sessions/.test(a.text), a.text.slice(0, 200));
a = ask("How much do the November ones add up to?", "en");
c("B November con mayúscula", /The November ones add up to 245 minutes/.test(a.text), a.text.slice(0, 200));
a = ask("¿Cuánto suman las de noviembre?", "es");
c("B noviembre ES intacto", /Las de noviembre suman 245 minutos/.test(a.text), a.text.slice(0, 200));

/* ── C. La estimación de excitación por fase ────────────────────────── */
{
  const { AROUSAL_BY_STAGE, cycleSnapshot } = await import("../src/lib/vela/cycle");
  c("C periodo bajo", AROUSAL_BY_STAGE.period === 1);
  c("C folicular en ascenso", AROUSAL_BY_STAGE.follicular === 2);
  c("C fértil alta", AROUSAL_BY_STAGE.fertile === 3);
  c("C ovulación en el punto más alto", AROUSAL_BY_STAGE.ovulation === 4);
  c("C lútea se asienta", AROUSAL_BY_STAGE.luteal === 2);
  c("C tardía baja", AROUSAL_BY_STAGE.late === 1);
  const marta = P.settings.cycles.find((x) => x.id === "pt1")!;
  const snap = cycleSnapshot(marta, TODAY);
  c("C la etapa de hoy sale de sus fechas", snap.stage === "period" && AROUSAL_BY_STAGE[snap.stage] === 1, `${snap.stage}`);
}

console.log(`wave266-nombre-ciclo: ${b}/${n}`);
