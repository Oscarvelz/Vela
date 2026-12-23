/* wave272 — El nombre entero (2.2.301).
   La segunda revisión de la 2.2.297 (la pasada de desconfianza,
   ítem por ítem) cazó una sola clase de defecto en cinco lugares:
   el nombre de un ciclo se cortaba con puntos para caber, la clase
   del corte con puntos de la ley de envoltorio. La cura: ningún
   nombre se trunca en esos lugares; cada hueco baja su tipo según
   el largo del nombre (nameFitClass, en cycle-words) y el nombre
   se ve entero. Esta cerca fija las cinco curas y el ayudante;
   la prueba sobre la superficie real corre en el banco E2E de la
   ola (scen301). */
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
const settings = readFileSync("src/components/vela/settings-view.tsx", "utf8");
const words = readFileSync("src/lib/vela/cycle-words.ts", "utf8");
const news = readFileSync("src/lib/vela/news.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");

c("version-301", pkg.includes('"version": "2.2.301"'));
c("news-301", /version: "2\.2\.301"[\s\S]{0,400}Los nombres, enteros/.test(news));
c("ayudante", words.includes("export function nameFitClass(name: string): string") && words.includes('name.length > 26') && words.includes('name.length > 18'));
c("pastilla-sin-corte", card.includes('cn("whitespace-nowrap", nameFitClass(whose))') && !card.includes('max-w-[3.2rem] truncate'));
c("selector-sin-corte", card.includes("nameFitClass(label)") && !card.includes("basis-0 truncate"));
c("fase-sesion-sin-corte", card.includes('data-testid="session-phase-whose"') && !card.includes('max-w-[8rem] truncate'));
c("leyenda-sin-corte", card.includes('cn("w-full text-center font-semibold whitespace-nowrap", nameFitClass(whose))'));
c("bandeja-sin-corte", settings.includes("nameFitClass(label)") && !settings.includes('min-w-0 flex-1 truncate text-sm font-semibold">{label}'));

console.log(`wave272-nombre-entero: ${n} checks, ${b} breaks`);
if (b > 0) process.exit(1);
