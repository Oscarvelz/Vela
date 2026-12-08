/* wave128 — cacería 83: la ventana sobre lo propio
 * y la atribución por la palabra de asunto. La
 * ventana del dueño no se leía (las dos escrituras
 * se servían enteras, la semana vacía llena) y el
 * par inglés caía a la guarda de no interpretación;
 * la atribución no tenía puerta en «de quién es»
 * ni con el dueño en tercera persona, y su texto
 * se servía por un asunto que no toca. El control
 * que aguantó: la atribución por la descripción
 * exacta. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué escribí yo en septiembre?");
check("septiembre trae solo su nota de septiembre", r.status === "answer" && r.text.includes("La nota menciona el faro") && !r.text.includes("La palabra clave es faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué puse yo en agosto?");
check("agosto trae solo su escritura de agosto", r.status === "answer" && r.text.includes("La palabra clave es faro") && !r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué escribí yo la semana pasada?");
check("la semana vacía se sirve vacía", r.status === "answer" && !r.text.includes("La palabra clave es faro") && !r.text.includes("La nota menciona el faro") && r.text.includes("semana pasada"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Cuándo escribí yo en septiembre?");
check("el cuándo de septiembre trae su fecha", r.status === "answer" && r.text.includes("4 sept"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("What did I write in September?", "en");
check("the English month reads only September's piece", r.status === "answer" && r.text.includes("La nota menciona el faro") && !r.text.includes("La palabra clave es faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("What did I write last week?", "en");
check("the empty English week reads empty", r.status === "answer" && !r.text.includes("La palabra clave es faro") && !r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿De quién es lo del faro?");
check("«de quién es» decide la mano del dueño", r.status === "answer" && r.text.includes("Yo Inventado") && r.text.includes("faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué escribió el dueño sobre el faro?");
check("el dueño en tercera persona lee sus dos piezas del faro", r.status === "answer" && r.text.includes("La palabra clave es faro") && r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 160)}`);
r = ask("¿Escribió Marta algo sobre el faro?");
check("su ausencia en el asunto se dice, sin servir su texto", r.status === "answer" && !r.text.includes("puerto") && r.text.includes("Marta"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("Who wrote the thing about the lighthouse?", "en");
check("the unattributed topic word gets its honest no-hit", r.status === "answer" && !r.text.includes("wrote it") && !r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("Did Marta write anything about the lighthouse?", "en");
check("her absence on the topic is the answer in English too", r.status === "answer" && !r.text.includes("puerto") && r.text.includes("Marta"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Quién escribió la nota que menciona el faro dos veces?");
check("la atribución por la descripción exacta sigue decidiendo", r.status === "answer" && r.text.includes("Yo Inventado") && r.text.includes("La nota menciona el faro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("su conteo sigue contando su voz", r.family === "L16" && r.text.includes("4") && r.text.includes("1"), r.text.slice(0, 80));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);

console.log(`wave128-caceria83-ventana-propia-atribucion: ${breaks}/14`);
