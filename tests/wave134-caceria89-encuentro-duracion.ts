/* wave134 — cacería 89: el encuentro leído solo
 * con la palabra de la app («citas», «salidas» y
 * su par inglés caían a la frontera) y la
 * duración sin su pregunta del extremo («la vez
 * que más tardó»). Tabla que manda, contada por
 * canon: 3 encuentros, el más reciente la cena
 * larga del 28 nov; la sesión más larga la del
 * 4 sep, 60 minutos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas citas tengo guardadas?");
check("las citas cuentan los 3 encuentros", r.status === "answer" && r.text.includes("3 encuentros"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas salidas tengo guardadas?");
check("las salidas cuentan los mismos 3", r.status === "answer" && r.text.includes("3 encuentros"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuándo fue mi última cita?");
check("la última cita es la cena larga del 28 nov", r.family === "L07" && r.status === "answer" && r.text.includes("28 nov") && r.text.includes("Cena larga"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("How many dates do I have saved?", "en");
check("the dates count the 3 encounters", r.status === "answer" && r.text.includes("3 encounters"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("When was my last outing?", "en");
check("the last outing is the long dinner of Nov 28", r.family === "L07" && r.status === "answer" && r.text.includes("Nov 28"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuál fue la vez que más tardó?");
check("la vez que más tardó es la del 4 sep, 60 minutos", r.family === "L05" && r.status === "answer" && r.text.includes("60") && r.text.includes("4 sept"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántos encuentros tengo guardados?");
check("la palabra de la app sigue contando 3", r.family === "L01" && r.text.includes("3 encuentros"), r.text.slice(0, 90));
r = ask("¿Cuál fue la sesión más larga?");
check("la forma limpia del extremo sigue en su sitio", r.family === "L05" && r.text.includes("60"), r.text.slice(0, 90));
r = ask("¿Cuánto tardó la última vez?");
check("el tardó de la última sigue sirviendo sus 30", r.family === "L02" && r.text.includes("30 minutos"), r.text.slice(0, 90));

console.log(`wave134-caceria89-encuentro-duracion: ${breaks}/9`);
