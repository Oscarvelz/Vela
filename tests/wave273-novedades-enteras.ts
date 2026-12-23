/* wave273 — Novedades enteras (2.2.302).
   Orden rectificada de Oscar, 2026-12-23: la ventana de Novedades
   que se presenta al abrir Vela muestra cada nota nueva ahí mismo,
   en forma corta y por puntos; la tarjeta única de resumen que
   mandaba a Ajustes a leer («De la X a la Y») queda retirada.
   Quien empieza a usar Vela no ve la historia entera: la
   instalación nueva se marca vista en silencio, como su enmienda
   de Faro. Esta cerca fija la forma del mecanismo en el código;
   la conducta la fija wave52 y la prueba sobre la superficie real
   corre en el banco E2E de la ola (scen302). */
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

const newsSrc = readFileSync("src/lib/vela/news.ts", "utf8");
const manual = readFileSync("src/lib/vela/manual.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");
const announcementsBody = newsSrc.slice(newsSrc.indexOf("export function announcementsFor"), newsSrc.indexOf("export function announcementsFor") + 220);

c("version-302", pkg.includes('"version": "2.2.302"'));
c("nota-302-mayor", /version: "2\.2\.302"[\s\S]{0,300}level: "major"[\s\S]{0,300}Novedades, para leerlas aquí/.test(newsSrc));
c("serie-directa", announcementsBody.includes("return newsBetween(seen, current);"));
c("sin-tarjeta-resumen", !newsSrc.includes("Mejoras pequeñas") && !newsSrc.includes("trajo una mejora pequeña") && !newsSrc.includes("guarda su propia nota en Ajustes"));
c("manual-sin-resumen", !manual.includes("resumido en una sola tarjeta") && !manual.includes("summarized in a single card") && manual.includes("punto por punto; nada te manda a otro lugar a leerla"));

console.log(`wave273-novedades-enteras: ${n} checks, ${b} breaks`);
if (b > 0) process.exit(1);
