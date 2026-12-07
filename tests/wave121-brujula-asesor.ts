/* wave121 — la brújula del Asesor (orden de Oscar,
 * 2026-12-07): el acceso directo tal como Faro lo
 * tiene desde su 1.3.372. La brújula vive en la
 * barra de arriba, lleva a la tarjeta y deja la
 * barra de preguntas con el foco. */
import { readFileSync } from "node:fs";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const app = readFileSync("src/components/vela/journal-app.tsx", "utf8");
const card = readFileSync("src/components/vela/advisor-card.tsx", "utf8");
const copy = readFileSync("src/lib/vela/copy.ts", "utf8");
const manual = readFileSync("src/lib/vela/manual.ts", "utf8");

check("la barra trae la brújula con su ancla", app.includes('data-anchor="top-ask"') && app.includes("Compass"), "journal-app");
check("la brújula lleva a la tarjeta y enfoca la barra", app.includes("function goAsk()") && app.includes('goTab("insights"') && app.includes('[data-anchor="advisor-ask"]') && app.includes('[data-anchor="ask-input"]') && app.includes("focus({ preventScroll: true })"), "goAsk");
check("la tarjeta y su barra llevan sus anclas", card.includes('data-anchor="advisor-ask"') && card.includes('data-anchor="ask-input"'), "advisor-card");
check("el nombre del acceso vive en los dos idiomas", copy.includes('"askAdvisor":"Ask your Advisor"') && copy.includes('"askAdvisor":"Pregúntale a tu Asesor"'), "copy");
check("el Manual cuenta la brújula en los dos idiomas", manual.includes("small compass in the top bar") && manual.includes("brújula pequeña de la barra de arriba"), "manual el-asesor");

console.log(`wave121-brujula-asesor: ${breaks}/5`);
