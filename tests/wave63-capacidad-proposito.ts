/* wave63 — la capacidad y el propósito no son el estado
 * (verificación de la línea sobre la 2.2.86, reproducida en
 * canon sobre su propio diario de 62 sesiones): con el diario
 * SIN marcas, «¿para qué son las marcas?» lo contestaba el
 * brazo de ausencia de L12 con el conteo cero, y con nadie
 * archivado, «¿puedo archivar a alguien?» lo contestaba el
 * brazo de estado de L13. El propósito y la capacidad son del
 * Manual (L19); el estado sigue siendo de su casa. La tercera
 * forma de la verificación, «¿qué hay de nuevo?», NO se
 * reprodujo en canon (contesta Novedades): era el árbol de la
 * línea, y esta valla lo deja cercado también. Datos falsos. */
import { P, Y } from "./piso2/piso2-logico";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import type { Journal } from "../src/lib/vela/types";

let breaks = 0;
function row(name: string, j: Journal, q: string, lang: "es" | "en", today: string,
             family: string, status: string, facts: string[]) {
  const a = askVelaLogic(q, j, lang, today);
  const miss = facts.filter((f) => !a.text.includes(f));
  const ok = a.family === family && a.status === status && miss.length === 0;
  if (!ok) {
    breaks += 1;
    console.log(`✗ ${name}: familia ${a.family} ≠ ${family} · estado ${a.status} ≠ ${status} · falta ${miss.map((m) => `«${m}»`).join(", ")} :: ${a.text.slice(0, 100)}`);
  }
}
const T2 = "2026-12-04";

/* El propósito de las marcas, con el diario sin marcas (Y). */
row("propósito sin marcas", Y, "¿Para qué son las marcas?", "es", T2, "L19", "answer", ["días quietos"]);
row("purpose with no marks", Y, "What are the marks for?", "en", T2, "L19", "answer", ["Quiet days"]);
/* La capacidad de archivar, con nadie archivado (Y). */
row("capacidad sin archivados", Y, "¿Puedo archivar a alguien?", "es", T2, "L19", "answer", ["Archivar"]);
row("capability with none archived", Y, "Can I archive someone?", "en", T2, "L19", "answer", ["Archiving"]);
/* Las mismas formas sobre el diario con marcas y archivados (P). */
row("propósito con marcas", P, "¿Para qué son las marcas?", "es", T2, "L19", "answer", ["días quietos"]);
row("capacidad con archivados", P, "¿Puedo archivar a alguien?", "es", T2, "L19", "answer", ["Archivar"]);
/* Vecinos de estado: su casa sigue contestando. */
row("el estado del archivo sigue en su casa", P, "¿A quién tengo archivado?", "es", T2, "L01", "answer", ["Elena Archivada"]);
row("el conteo de días quietos sigue en L12", P, "¿Cuántos días quietos llevo en total?", "es", T2, "L12", "answer", []);
/* La forma que no se reprodujo queda cercada. */
row("novedades como pregunta", P, "¿Qué hay de nuevo?", "es", T2, "L19", "answer", ["Novedades"]);
row("what is new", Y, "What's new?", "en", T2, "L19", "answer", []);

console.log(`wave63-capacidad-proposito: ${breaks}/10`);
