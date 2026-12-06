/* wave65 — los robos y el hueco de la cacería 6 en el chat:
 * L04 contaba sesiones como pruebas («¿cuántas veces me hice
 * la prueba?» → «Fueron 62 veces» en un diario sin pruebas);
 * la puerta del Manual robaba la localización de un texto
 * («¿dónde puse la nota de cálculo?»); y «¿me vino hoy?»
 * moría en la frontera genérica en dos diarios, sin lector
 * para si el ciclo empieza hoy. Datos falsos. */
import { P, Y } from "./piso2/piso2-logico";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import type { Journal } from "../src/lib/vela/types";

let breaks = 0;
function row(name: string, j: Journal, q: string, family: string, status: string, facts: string[]) {
  const a = askVelaLogic(q, j, "es", "2026-12-04");
  const miss = facts.filter((f) => !a.text.includes(f));
  const ok = a.family === family && a.status === status && miss.length === 0;
  if (!ok) {
    breaks += 1;
    console.log(`✗ ${name}: familia ${a.family} ≠ ${family} · estado ${a.status} ≠ ${status} · falta ${miss.map((m) => `«${m}»`).join(", ")} :: ${a.text.slice(0, 100)}`);
  }
}

/* El conteo de veces de la prueba es de L11, no de L04. */
row("veces de la prueba", P, "¿Cuántas veces me hice la prueba?", "L11", "answer", ["pruebas de embarazo dichas", "2 eventos"]);
row("veces de la prueba en cero", Y, "¿Cuántas veces me hice la prueba?", "L11", "answer", ["0 pruebas"]);

/* La nota de un asunto se localiza en el texto (L16). */
row("la nota de cálculo", P, "¿Dónde puse la nota de cálculo?", "L16", "answer", ["No hay ninguna nota de «calculo»"]);

/* «¿Me vino hoy?» se lee contra los inicios. */
row("no vino hoy", P, "¿Me vino hoy?", "L08", "answer", ["hoy no empieza el ciclo de Carmen Inventada", "30 nov 2026"]);
const startsToday = structuredClone(P) as Journal;
const sel = startsToday.settings.cycles?.find((t) => t.selected) ?? startsToday.settings.cycles?.[0];
if (sel) sel.starts = [...sel.starts, "2026-12-04"];
row("sí vino hoy", startsToday, "¿Me vino hoy?", "L08", "answer", ["empieza el ciclo de Carmen Inventada"]);

/* Vecinos asentados: el conteo de pruebas del inventario y el
 * conteo de sesiones no se movieron. */
row("el inventario de pruebas sigue", P, "¿Cuántas pruebas de embarazo hay?", "L01", "answer", ["2 eventos de pruebas"]);
row("el conteo de sesiones sigue", P, "¿Cuántas sesiones hubo en diciembre?", "L03", "answer", ["1 sesión en diciembre"]);

console.log(`wave65-caceria6-chat: ${breaks}/7`);
