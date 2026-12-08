/* wave126 — cacería 81: el conteo de su voz con la
 * h de «ha» caída. «¿cuantas veces a escrito marta?»
 * no llegaba a la puerta de la autoría y el conteo
 * de sesiones con ella, 11, se servía como si fuera
 * las veces que escribió. La lectura y la
 * atribución aguantaron el dictado entero: son los
 * controles. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿cuantas veces a escrito marta en el diario?");
check("el conteo con la h caída lee su voz, no sus sesiones", r.family === "L16" && r.status === "answer" && r.text.includes("4") && r.text.includes("1") && !r.text.includes("11"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("su limpia sigue leyendo la voz", r.family === "L16" && r.text.includes("4") && r.text.includes("1"), r.text.slice(0, 90));
r = ask("¿que escribio marta en el diario?");
check("la lectura dictada sigue citando su texto", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));
r = ask("¿quien escribio la palabra clave del puerto, yo o marta?");
check("la atribución dictada sigue decidiendo", r.status === "answer" && r.text.includes("Marta"), r.text.slice(0, 110));
r = ask("¿que escribi yo en el diario?");
check("lo propio dictado sigue leyendo sus dos escrituras", r.status === "answer" && r.text.includes("faro"), r.text.slice(0, 110));
r = ask("what did marta write in the diary?", "en");
check("the lowercase English twin still reads", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);
r = ask("¿Cuántas veces ha escrito Rosa en el diario?");
check("la ausencia de Rosa sigue en cero voces", r.status === "answer" && r.text.includes("Rosa Ficticia"), r.text.slice(0, 90));

console.log(`wave126-caceria81-h-caida: ${breaks}/8`);
