/* wave131 — cacería 86: el ensanchamiento en la
 * protección nombrada como la gente la nombra (el
 * total del diario servido como el conteo del
 * campo), la última vez sin nombrar su método
 * ausente, y las estrellas robadas por el modo de
 * valorar. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas veces lo hicimos a pelo?");
check("a pelo cuenta las sin protección, 10", r.family === "L03" && r.status === "answer" && r.text.includes("10"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Cuántas veces no nos cuidamos?");
check("sin cuidarnos cuenta las mismas 10", r.family === "L03" && r.status === "answer" && r.text.includes("10"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Cuántas veces usamos condón?");
check("el condón cuenta las suyas, 5", r.family === "L03" && r.status === "answer" && r.text.includes("5") && r.text.includes("condón"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("How many times did we go unprotected?", "en");
check("the unprotected count is 10, not the diary", r.family === "L03" && r.status === "answer" && r.text.includes("10"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿La última vez fue a pelo?");
check("la última nombra su método ausente", r.family === "L02" && r.status === "answer" && r.text.includes("no trae método guardado"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("Did we use a condom the last time?", "en");
check("the last time names its missing method", r.family === "L02" && r.status === "answer" && r.text.includes("no stored method"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Cuántas estrellas le doy a la última sesión?");
check("las estrellas de la última sesión son su nota guardada", r.family === "L02" && r.status === "answer" && r.text.includes("5"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("How many stars did I give the last session?", "en");
check("the stars of the last session are its stored rating", r.family === "L02" && r.status === "answer" && r.text.includes("5"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Cuántas sesiones sin protección hubo?");
check("la forma limpia de la protección sigue contando 10", r.family === "L03" && r.text.includes("10"), r.text.slice(0, 100));
r = ask("¿Qué tal estuvo la última vez?");
check("qué tal estuvo sigue sirviendo la nota de la última", r.family === "L02" && r.text.includes("5"), r.text.slice(0, 100));
r = ask("¿Con qué estilo valoro?");
check("el estilo sigue siendo del ajuste", r.family === "L18" && r.text.includes("estrellas"), r.text.slice(0, 100));

console.log(`wave131-caceria86-proteccion-estrellas: ${breaks}/11`);
