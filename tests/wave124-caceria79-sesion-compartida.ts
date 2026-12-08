/* wave124 — cacería 79: la sesión compartida se lee
 * entera y el sobre-mí no se inventa. Las dos voces
 * de una misma sesión no se leían juntas (en inglés
 * se negaba el texto que la sesión sí trae), lo que
 * ella escribió se servía como escrito sobre el
 * dueño cuando sus palabras no hablan de él, su nota
 * de la última sesión se contestaba con el dial del
 * dueño, y las notas propias en plural no tenían
 * puerta. Su primera vez y la pieza nombrada por su
 * fecha son los controles que aguantaron. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué escribió Marta la primera vez?");
check("su primera vez sigue citando su texto", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));
r = ask("¿Qué escribimos en la sesión del 30 de octubre?");
check("la sesión compartida se lee con las dos voces", r.family === "L16" && r.status === "answer" && r.text.includes("puerto") && r.text.includes("30 oct"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué quedó escrito en la sesión del 27 de noviembre?");
check("la sesión sin palabras lo dice entero, sin el resumen", r.family === "L16" && r.status === "answer" && r.text.includes("sin palabras"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué escribió Marta en su primera sesión conmigo?");
check("su primera sesión distingue la sesión de su voz", r.family === "L16" && r.status === "answer" && r.text.includes("3 ago") && r.text.includes("30 oct"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("What did Marta write the first time?", "en");
check("her first time in English still cites her text", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));
r = ask("What did we write in the session of October 30?", "en");
check("the shared session in English no longer denies her text", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué escribió Marta sobre mí?");
check("el sobre-mí no se inventa: sus palabras no hablan de él", r.status === "answer" && r.text.includes("no escribió sobre") && r.text.includes("puerto"), r.text.slice(0, 140));
r = ask("¿Qué puso Marta en su nota de la última sesión?");
check("su nota de la última sesión es su voz, no el dial del dueño", r.family === "L16" && r.status === "answer" && r.text.includes("valoraciones"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué dice mi nota del 4 de septiembre?");
check("la pieza nombrada por su fecha sigue citándose", r.status === "answer" && r.text.includes("La nota menciona el faro"), r.text.slice(0, 90));
r = ask("¿Qué notas dejé yo en el diario?");
check("las notas propias en plural leen sus dos escrituras", r.family === "L16" && r.status === "answer" && r.text.includes("3 ago") && r.text.includes("4 sep"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("What did Marta write about me?", "en");
check("the about-me in English is not invented either", r.status === "answer" && r.text.includes("did not write about"), r.text.slice(0, 140));
r = ask("What does my note of September 4 say?", "en");
check("his note named by its date in English still reads", r.status === "answer" && r.text.includes("La nota menciona el faro"), r.text.slice(0, 90));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);
r = ask("¿Qué escribió Marta la semana pasada?");
check("la ventana de la 78 sigue leyendo su distinción", r.status === "answer" && r.text.includes("sin palabras") && !r.text.includes("puerto"), r.text.slice(0, 90));

console.log(`wave124-caceria79-sesion-compartida: ${breaks}/14`);
