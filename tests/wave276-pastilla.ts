/* wave276 — La pastilla, sin tapar nada (2.2.305).
   Orden de Oscar, 2026-12-23, con su captura: la pastilla de la
   cabecera, con el nombre entero, se le sentaba encima de la marca.
   Función ideada por el canon y aprobada por él en maqueta (dos
   rondas; la segunda, la lista limpia): la pastilla en reposo lleva
   solo el día; al tocarla se abre una franja EN LA PÁGINA bajo la
   cabecera, nunca sobrepuesta, con el nombre entero como título,
   su día y su fase, la elección de de quién es el ciclo que la
   pastilla reporta (una fila por ciclo, una sola marca en la
   elegida, y la fila de seguir al ciclo en pantalla), y la puerta
   de ver ese ciclo, que era lo que el toque abría antes.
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
const app = readFileSync("src/components/vela/journal-app.tsx", "utf8");
const news = readFileSync("src/lib/vela/news.ts", "utf8");
const pkg = readFileSync("package.json", "utf8");
const pill = card.slice(card.indexOf("export function CyclePill("), card.indexOf("export function CyclePillStrip"));
const strip = card.slice(card.indexOf("export function CyclePillStrip"), card.indexOf("/* ── Calendar legend"));

c("version-305", Number(pkg.match(/"version": "2\.2\.(\d+)"/)?.[1]) >= 305);
c("news-305", /version: "2\.2\.305"[\s\S]{0,400}La pastilla, sin tapar nada/.test(news));
c("pastilla-sin-nombre", !pill.includes('data-testid="cycle-pill-whose"') && pill.includes('data-testid="cycle-pill"'));
c("pastilla-solo-dia", pill.includes('t("cyDayShort")') && pill.includes("onPress"));
c("franja-existe", strip.includes('data-testid="cycle-pill-strip"') && strip.includes('data-testid="cycle-pill-strip-name"'));
c("franja-eleccion", strip.includes("cycle-pill-opt-") && strip.includes('data-testid="cycle-pill-opt-follow"') && strip.includes('setCyclePill("")') && strip.includes('t("cyPillFollow")'));
c("franja-ver-ciclo", strip.includes('data-testid="cycle-pill-see"') && strip.includes('t("cyPillSee")') && strip.includes("setCycleSheet(true)"));
c("franja-en-la-cabecera", app.includes("<CyclePillStrip") && app.includes("setPillStrip"));

console.log(`wave276-pastilla: ${n} checks, ${b} breaks`);
if (b > 0) process.exit(1);
