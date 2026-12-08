/* wave137 — cacería 92: el ensanchamiento con
 * «mi pareja» (su conteo servía las 16 cuando
 * las suyas son 11, y su texto no tenía puerta
 * en esa forma) y los datos como datos sin
 * lector en ninguna forma. Tabla que manda:
 * la pareja es Marta Inventada con 11 sesiones;
 * su texto guardado es el del 30 oct; del dueño
 * se guardan 16 sesiones, 2 con escrito suyo
 * (3 ago y 4 sep), 3 encuentros y 3 seguidores,
 * con su nombre guardado «Yo Inventado». */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas sesiones tengo con mi pareja?");
check("el conteo con mi pareja sirve las suyas: 11", r.family === "L03" && r.status === "answer" && r.text.includes("11 sesiones con Marta"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("How many sessions do I have with my partner?", "en");
check("the count with my partner serves hers: 11", r.family === "L03" && r.status === "answer" && r.text.includes("11 sessions with Marta"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué escribió mi pareja?");
check("lo que escribió mi pareja se sirve desde su voz", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué hay guardado de mí en el diario?");
check("lo guardado de mí se contesta desde lo guardado", r.status === "answer" && r.text.includes("16 sesiones") && r.text.includes("Yo Inventado"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Qué sabe el diario de mí?");
check("lo que el diario sabe de mí es la misma lectura", r.status === "answer" && r.text.includes("16 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué datos míos se guardan?");
check("los datos míos nombran también sus escritos: 2", r.status === "answer" && r.text.includes("2") && r.text.includes("escrito"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("What is stored about me in the journal?", "en");
check("what is stored about me answers from the stored", r.status === "answer" && r.text.includes("16 sessions"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Quién puede ver lo que escribo?");
check("quién lo ve sigue contestando desde el Manual", r.family === "L19" && r.status === "answer", `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Cuántas sesiones tengo con Marta Inventada?");
check("el conteo con su nombre sigue en su sitio", r.family === "L03" && r.text.includes("11 sesiones con Marta"), r.text.slice(0, 90));
r = ask("¿Cuántas sesiones hay en total?");
check("el total pelado sigue siendo 16", r.status === "answer" && r.text.includes("16"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);

console.log(`wave137-caceria92-datos-pareja: ${breaks}/10`);
