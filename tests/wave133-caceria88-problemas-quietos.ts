/* wave133 — cacería 88: el ensanchamiento entero
 * en los problemas contados como la gente los
 * cuenta («hubo dolor», «hubo fatiga», «hubo
 * manchado» servían el total, y el manchado
 * inventaba una clase que la entrada sí guarda
 * y el chat no traía en su catálogo), el conteo
 * sin problema en la frontera, y los días quietos
 * leídos solo con la palabra de la app. Tabla del
 * piso, contada por canon: sin problema 11,
 * dolor 2, cansancio 3, sangrado 0 guardado en el
 * piso pero clase viva de la app; días quietos
 * 3 marcas, la reciente del 14 al 19 nov. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas veces hubo dolor?");
check("el dolor cuenta los suyos, 2", r.family === "L03" && r.status === "answer" && r.text.includes("2 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántas veces hubo fatiga?");
check("la fatiga cuenta el cansancio, 3", r.family === "L03" && r.status === "answer" && r.text.includes("3 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántas veces hubo manchado?");
check("el manchado cuenta su clase, 0 en este diario", r.family === "L03" && r.status === "answer" && r.text.includes("0 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántas veces no hubo ningún problema?");
check("las sin problema cuentan 11", r.family === "L03" && r.status === "answer" && r.text.includes("11"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("How many times was there pain?", "en");
check("the pain count in English is its own 2", r.family === "L03" && r.status === "answer" && r.text.includes("2 sessions"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("How many times was there spotting?", "en");
check("the spotting count is its class's 0 here", r.family === "L03" && r.status === "answer" && r.text.includes("0 sessions"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántos días en blanco tengo?");
check("los días en blanco cuentan las 3 marcas", r.family === "L12" && r.status === "answer" && r.text.includes("3 marcas"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántos días sin nada llevo?");
check("los días sin nada cuentan las mismas 3", r.family === "L12" && r.status === "answer" && r.text.includes("3 marcas"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuándo fue mi último día tranquilo?");
check("el último día tranquilo nombra su marca, 14 nov", r.family === "L12" && r.status === "answer" && r.text.includes("14 nov"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("How many blank days do I have?", "en");
check("the blank days count the same 3 marks", r.family === "L12" && r.status === "answer" && r.text.includes("3 marks"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántos días quietos tengo?");
check("la palabra de la app sigue contando 3", r.family === "L01" && r.text.includes("3 marcas"), r.text.slice(0, 90));
r = ask("¿Cuántas sesiones con el problema dolor hubo?");
check("la forma limpia del problema sigue contando 2", r.family === "L03" && r.text.includes("2 sesiones"), r.text.slice(0, 90));

console.log(`wave133-caceria88-problemas-quietos: ${breaks}/12`);
