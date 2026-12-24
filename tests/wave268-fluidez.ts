// Ola 268 (22 dic 2026): el cristal que se mandó quitar se quita de verdad, y las fichas esperan sin hacer nada.
//   Uso: el mismo de las demás olas (se lee el código, no hace falta navegador).
import { readFileSync } from "node:fs";

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) holds += 1;
  else { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const css = readFileSync("src/styles.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const stage = readFileSync("src/components/vela/tab-stage.tsx", "utf8");
const form = readFileSync("src/components/vela/session-form.tsx", "utf8");
const spot = readFileSync("src/components/vela/spot-focus.tsx", "utf8");

// Con -webkit- al final, la construcción se queda solo con esa línea y Chrome no la lee: noventa cristales seguían vivos.
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*backdrop-filter[^{}]*)\}/g)];
const lost = rules.filter(([, , body]) => {
  const plain = body.lastIndexOf("\n  backdrop-filter:");
  const prefixed = body.lastIndexOf("-webkit-backdrop-filter:");
  return prefixed >= 0 && plain < prefixed && !/transition-property/.test(body);
});
check("backdrop-filter va siempre después de su versión -webkit-", rules.length > 4 && lost.length === 0, lost.map(([, sel]) => sel.trim().slice(0, 80)).join(" | "));
check("la página no lleva cristal en sus paneles; la tarjeta que se arrastra sí", css.includes(".ag-screen .ag-panel:not(.ag-row)"));
check("al deslizar, los adornos descansan", css.includes("[data-scrolling] .vela-flies > i") && css.includes("[data-scrolling] .vela-mark-layer"));
check("la ficha que espera no se dibuja", /\[data-stage="warm"\] \{ display: none; \}/.test(css) && stage.includes('mode={role === "warm" ? "hidden" : "visible"}'));
check("la que espera solo se usa si el diario no cambió", stage.includes("stillTrue(item)") && stage.includes("now[key] !== warm.seen[key]"));
check("el formulario estrena la hora en que se ve", form.includes("bornAt.current === now"));
check("los focos del Manual no señalan una ficha que no se ve", !spot.includes("document.querySelector("));

// 24 dic 2026: un filtro que envuelve piezas en movimiento rehace la página en cada cuadro, aunque nadie toque nada.
const around = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, sel, body]) =>
  sel.split(",").some((one) => /(^|\s)\.(vela-constellation|vela-mark-alive)(\.[\w-]+)?\s*$/.test(one)) && /(^|[;\s])filter:(?!\s*none)/.test(body));
check("ningún resplandor envuelve la llama viva ni la constelación", around.length === 0, around.map(([, sel]) => sel.trim()).join(" | "));
check("la llama viva apaga el filtro de su envoltorio", /\.vela-mark-alive \{[^}]*filter: none/.test(css) && !/\.vela-splash \.vela-mark \{[^}]*filter:/.test(css));
check("los adornos de la ficha que espera están quietos", /\[data-stage="warm"\] :is\(\.vela-const-star, \.cy-today-halo\) \{ animation-play-state: paused !important; \}/.test(css));

console.log(`WAVE268-FLUIDEZ: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
