/* wave129 — cacería 84: el territorio nombrado con
 * las demás palabras de su familia. «Puso ella»,
 * «su comentario», «mis palabras» y «mi comentario»
 * no llegaban a la puerta en ningún idioma; tres
 * preguntas de ella las robaba la puerta de las dos
 * voces, y su nota más reciente se servía con las
 * dos escrituras enteras. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué puso ella en el diario?");
check("«puso ella» lee su texto, no la coincidencia", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué dice su comentario?");
check("su comentario se cita", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Dónde vive su voz en el diario?");
check("su voz vive en sus 4 sesiones, con palabras en 1", r.family === "L16" && r.status === "answer" && r.text.includes("4") && r.text.includes("1"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué puso ella la última vez?");
check("su última voz se lee sin palabras", r.family === "L16" && r.status === "answer" && r.text.includes("27 nov") && !r.text.includes("coincid"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("What did she put in the diary?", "en");
check("the English put form reads her text", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("What does her comment say?", "en");
check("her comment is quoted in English too", r.family === "L16" && r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuáles son mis palabras guardadas?");
check("mis palabras son sus dos escrituras", r.family === "L16" && r.status === "answer" && r.text.includes("La palabra clave es faro") && r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 150)}`);
r = ask("¿Qué dice mi comentario más viejo?");
check("mi comentario más viejo es el del 3 de agosto", r.family === "L16" && r.status === "answer" && r.text.includes("La palabra clave es faro") && !r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué puse yo en mi nota más reciente?");
check("mi nota más reciente es solo la del 4 de septiembre", r.family === "L16" && r.status === "answer" && r.text.includes("La nota menciona el faro") && !r.text.includes("La palabra clave es faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Dónde están mis palabras en el diario?");
check("mis palabras viven en sus dos sesiones, con sus fechas", r.family === "L16" && r.status === "answer" && r.text.includes("3 ago") && r.text.includes("4 sep"), `${r.family}/${r.status} ${r.text.slice(0, 150)}`);
r = ask("What are my saved words?", "en");
check("my saved words are his two writings", r.family === "L16" && r.status === "answer" && r.text.includes("La palabra clave es faro") && r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 150)}`);
r = ask("What does my oldest comment say?", "en");
check("my oldest comment is the August piece", r.family === "L16" && r.status === "answer" && r.text.includes("La palabra clave es faro") && !r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué escribió Marta en el diario?");
check("la forma limpia de ella sigue leyendo su texto", r.family === "L16" && r.text.includes("puerto"), r.text.slice(0, 80));
r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("su conteo sigue contando su voz", r.family === "L16" && r.text.includes("4") && r.text.includes("1"), r.text.slice(0, 80));

console.log(`wave129-caceria84-familias: ${breaks}/14`);
