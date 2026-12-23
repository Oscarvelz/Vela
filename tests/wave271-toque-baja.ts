/* wave271 — El toque que baja solo (2.2.300).
   Orden de Oscar, 2026-12-23: tocar cualquiera de las fichas
   principales de Inicio (Detalles, Lote, Repetir) baja la vista
   sola hasta el lugar que se abre, la misma lógica de los
   widgets centrales de Faro. La cura vive en HomeView: cada toque
   que abre su tarjeta (o reabre el formulario como repetición)
   llama a goToSpot y la vista baja hasta ella; el toque que
   cierra nunca baja. Esta cerca fija la forma
   del mecanismo; la prueba sobre la superficie real corre en el
   banco E2E de la ola (scen300). */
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

const home = readFileSync("src/components/vela/home-view.tsx", "utf8");
const news = readFileSync("src/lib/vela/news.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");

c("version-300", pkg.includes('"version": "2.2.300"'));
c("news-300", /version: "2\.2\.300"[\s\S]{0,400}La vista te lleva a lo que se abre/.test(news));
c("ayudante-bajada", home.includes('const goToSpot = (spot: "log-form" | "batch-card")'));
c("baja-suave-al-frente", home.includes('scrollIntoView({ behavior: "smooth", block: "start" })'));
c("busca-en-escena", home.includes("findOnStage(`[data-spot=\"${spot}\"]`)"));
c("tres-toques-bajan", (home.match(/goToSpot\("(log-form|batch-card)"\)/g) ?? []).length === 4);
c("margen-formulario", home.includes('cn("scroll-mt-3", showForm ? "" : "hidden")'));
c("margen-lote", home.includes("scroll-mt-3 overflow-hidden"));

console.log(`wave271: ${n - b}/${n}`);
if (b > 0) process.exit(1);
