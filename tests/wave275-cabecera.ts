/* wave275 — La cabecera pulida (2.2.304).
   Orden de Oscar, 2026-12-23, con sus capturas, y maqueta aprobada
   por él en foto el mismo día («I like it!»): la cabecera de la
   tarjeta del ciclo deja de estar sentada sobre el fondo y pasa a
   ser una franja de la propia tarjeta, a todo el ancho (sin caja
   dependiente dentro), con su fondo y su línea de cierre, y con
   menos altura. Los tres ajustes (añadir persona, ajustes, plegar)
   suben a la fila del título; el botón de ayuda baja junto a la
   pastilla de regularidad.
   Esta cerca fija la forma; la foto del banco E2E juzga la pieza. */
import { readFileSync } from "node:fs";

let n = 0;
let b = 0;
const c = (name: string, ok: boolean, extra = "") => {
  n += 1;
  if (!ok) {
    b += 1;
    console.log(`BREAK ${name} ${extra}`);
  }
};

const card = readFileSync("src/components/vela/cycle-card.tsx", "utf8");
const news = readFileSync("src/lib/vela/news.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");
const head = card.slice(card.indexOf('data-testid="cycle-head"') - 200, card.indexOf('data-testid="cycle-head"') + 3400);
const titleRow = head.slice(0, head.indexOf('data-testid="cycle-controls"'));
const controlsRow = head.slice(head.indexOf('data-testid="cycle-controls"'));

c("version-304", pkg.includes('"version": "2.2.304"'));
c("news-304", /version: "2\.2\.304"[\s\S]{0,400}Una cabecera pulida/.test(news));
c("franja-ancho-entero", head.includes('"-mx-4 -mt-4 rounded-t-card px-4 pt-3 pb-2.5"') && head.includes("border-b border-border bg-surface-2/40"));
c("puertas-arriba", titleRow.includes('data-testid="cycle-add-person"') && titleRow.includes("cyAdjustCycle") && titleRow.includes('data-testid="cycle-fold"'));
c("ayuda-junto-a-la-pastilla", controlsRow.includes("RegularityBadge") && controlsRow.includes('<Hint topic="el-ciclo" compact />'));
c("controles-sin-puertas", !controlsRow.includes("cyAdjustCycle") && !controlsRow.includes('data-testid="cycle-fold"'));

console.log(`wave275-cabecera: ${n} checks, ${b} breaks`);
if (b > 0) process.exit(1);
