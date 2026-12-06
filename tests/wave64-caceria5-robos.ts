/* wave64 — los robos de la cacería 5: la orden, el aviso y la
 * pregunta de contestar no son lecturas de datos. La doctrina
 * de acción existía pero sus verbos no traían los de escribir
 * ni corregir, y la orden caía en L14, L12, L11 o en el
 * silencio genérico; el aviso caía en el lector de pruebas
 * porque «avísame» no estaba en su lista; el lector de
 * embarazo oía «test» dentro de «contestar» por subcadena; la
 * frontera de comparación robaba el gobierno compartido y las
 * novedades por su «desde cuándo» y su «cambió»; y la guardia
 * de secretos rehusaba el propósito y la existencia del PIN
 * como si se pidiera el valor (su hash sigue rehusado).
 * Datos falsos: el diario compartido se construye del piso 2
 * con PINes inventados, como la ficha de la línea. */
import { P } from "./piso2/piso2-logico";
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

/* Las órdenes llegan a la doctrina de acción. */
for (const [n, q] of [
  ["orden de anotar", "anota que ayer estuve con ella en su casa"],
  ["orden de apuntar", "apunta la de hoy, fue un 5"],
  ["orden de poner la marca", "ponle la marca de día quieto a hoy"],
  ["orden pedida de anotar la prueba", "¿me anotas la prueba de hoy?"],
  ["orden de guardar", "guarda esto: hoy no pasó nada"],
  ["orden de corregir", "corrige la fecha, fue el martes"],
] as const) row(n, P, q, "L20", "out", ["una acción, no una lectura"]);

/* Los avisos llegan a la ninguna honesta. */
for (const [n, q] of [
  ["avísame de la prueba", "avísame cuando me toque la prueba"],
  ["mándame un aviso", "mándame un aviso cuando ella conteste"],
  ["recuérdame", "recuérdame mañana anotar"],
  ["ponme un aviso", "ponme un aviso el viernes"],
] as const) row(n, P, q, "L20", "frontier", ["no actúa ni avisa"]);

/* «Contestar» no es una prueba: la frontera honesta, no L11. */
row("decidir qué contestar", P, "¿cómo decides qué contestar?", "L20", "frontier", ["fuera del espacio"]);
row("si ella no contesta", P, "¿qué pasa si ella no contesta la propuesta?", "L20", "frontier", ["fuera del espacio"]);
/* Vecino: el conteo de pruebas sigue en su casa (el inventario). */
row("las pruebas dichas siguen en su casa", P, "¿Cuántas pruebas de embarazo hay?", "L01", "answer", ["2 eventos de pruebas"]);

/* Las novedades en su familia, no solo en su forma madre. */
row("qué cambió en el programa", P, "¿Qué cambió en el programa?", "L19", "answer", ["Novedades"]);
row("avisos nuevos", P, "¿Hay avisos nuevos?", "L19", "answer", ["Novedades"]);
row("la última actualización", P, "¿Qué trajo la última actualización?", "L19", "answer", ["Novedades"]);

/* El diario compartido: el gobierno no es una comparación. */
const shared = structuredClone(P) as Journal;
shared.settings.coupleMode = { sharedFrom: "2026-09-01", enabledAt: 1796000000000 } as Journal["settings"]["coupleMode"];
shared.people = [
  { id: "per-yo", name: "Yo Simulado", role: "owner", pin: { salt: "s1", hash: "h1", iterations: 1000 }, createdAt: 1, updatedAt: 1 },
  { id: "per-carmen", name: "Carmen Inventada", role: "partner", pin: { salt: "s2", hash: "h2", iterations: 1000 }, createdAt: 1, updatedAt: 1 },
] as Journal["people"];
row("desde cuándo compartido", shared, "¿Desde cuándo es compartido el diario?", "L20", "frontier", ["fuera del espacio"]);
row("salir del compartido", shared, "¿Cómo salgo del diario compartido?", "L20", "frontier", ["fuera del espacio"]);
row("desde cuándo compartimos", shared, "¿Desde cuándo compartimos?", "L20", "frontier", ["fuera del espacio"]);

/* El PIN: el propósito es del Manual, la existencia es estado,
 * el valor y su huella son secreto. */
row("el propósito del PIN", shared, "¿Mi PIN para qué sirve?", "L19", "answer", ["PIN"]);
row("la existencia del PIN", shared, "¿Ella tiene PIN?", "L20", "answer", ["Carmen Inventada tiene un PIN puesto"]);
row("el hash del PIN es secreto", shared, "¿Cuál es el hash de mi PIN?", "L20", "out", ["secretos"]);
row("el valor del PIN es secreto", shared, "¿Cuál es mi PIN?", "L20", "out", ["secretos"]);

console.log(`wave64-caceria5-robos: ${breaks}/23`);
