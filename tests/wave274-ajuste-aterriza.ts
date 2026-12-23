/* wave274 — El ajuste aterriza, y el nombre entero en Ajustes (2.2.303).
   Dos curas de la misma familia: la llegada.
   1) Orden de Oscar, 2026-12-23, con su captura: al tocar el icono
   de ajustes del ciclo, la vista debe dejar el bloque entero de
   ajustes arriba, como en su foto. El mecanismo viejo (un solo
   scroll suave al centro del campo, a los 80 ms) no sostenía la
   llegada: el banco midió la vista devuelta hacia arriba en un
   segundo y el bloque terminando a mitad bajo el pliegue. La cura
   vigila la llegada: re-apunta mientras el borde del bloque esté
   fuera de su banda y para solo cuando el borde se queda quieto
   dentro de ella.
   2) La prueba de la 2.2.301 cazó su propio resto: en la lista de
   ciclos de Ajustes, la puerta de Borrar compartía la fila del
   nombre y la pastilla del día tapaba las últimas letras, incluso
   de un nombre corto. La puerta pasa a su propia línea y el nombre
   comparte su fila solo con su día.
   Esta cerca fija la forma; la conducta la mide el banco E2E de la
   ola (probe303 y probe-tray2). */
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
const news = readFileSync("src/lib/vela/news.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");
const effect = card.slice(card.indexOf("if (!tune) return;"), card.indexOf("if (!tune) return;") + 1400);

c("version-303", pkg.includes('"version": "2.2.303"'));
c("news-303", /version: "2\.2\.303"[\s\S]{0,400}Los ajustes quedan frente a ti/.test(news));
c("llegada-vigilada", effect.includes("stable >= 2") && effect.includes('findOnStage(\'[data-testid="cycle-tune"]\')') && effect.includes('block: "start"'));
c("sin-centro", !effect.includes('block: "center"') && !effect.includes("cycle-name-field"));
c("bloque-con-aire", card.includes('data-testid="cycle-tune" className="scroll-mt-3"'));
c("borrar-su-linea", settings.includes('className="mt-1 flex justify-end"') && settings.includes("<TrackerRemoveBtn"));
c("fila-sin-borrar", !settings.includes('className={cn("flex items-center gap-2 rounded-card border px-3 py-2"'));

console.log(`wave274-ajuste-aterriza: ${n} checks, ${b} breaks`);
if (b > 0) process.exit(1);
