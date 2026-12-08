/* wave130 — cacería 85: el sustantivo «polvo» no
 * nombraba la sesión en ninguna puerta, y la última
 * sesión en inglés no se leía con las formas de su
 * familia aunque su conteo sí. El resto de la
 * familia aguantó y queda como control. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántos polvos llevamos?");
check("los polvos se cuentan como las sesiones", r.family === "L04" && r.status === "answer" && r.text.includes("16"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuándo fue nuestro último polvo?");
check("el último polvo es la sesión del 27 de noviembre", r.family === "L02" && r.status === "answer" && r.text.includes("27 nov"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("When did we last hook up?", "en");
check("the last hook up is the November 27 session", r.family === "L02" && r.status === "answer" && r.text.includes("Nov 27"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("Who was I last with?", "en");
check("who I was last with is Marta", r.family === "L02" && r.status === "answer" && r.text.includes("Marta"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas veces cogimos?");
check("el conteo con la palabra de la calle sigue en 16", r.family === "L04" && r.text.includes("16"), r.text.slice(0, 80));
r = ask("How many times did we hook up?", "en");
check("the English count still reads 16", r.family === "L04" && r.text.includes("16"), r.text.slice(0, 80));
r = ask("¿Cuándo fue la última vez que cogimos?");
check("la última vez con la palabra de la calle sigue en su fecha", r.family === "L02" && r.text.includes("27 nov"), r.text.slice(0, 80));
r = ask("¿Cuántas sesiones hubo en total?");
check("el conteo limpio sigue entero", r.status === "answer" && r.text.includes("16"), r.text.slice(0, 80));

console.log(`wave130-caceria85-polvo-ingles: ${breaks}/8`);
