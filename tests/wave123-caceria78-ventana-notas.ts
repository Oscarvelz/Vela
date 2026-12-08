/* wave123 — cacería 78: la autoría lee su ventana y
 * sus notas, y lo propio entero. La ventana no se
 * leía (su texto de octubre se servía como de la
 * semana pasada y de este mes, en los dos idiomas),
 * sus valoraciones no tenían puerta, y lo propio se
 * leía a medias: una pieza de dos (su nota del 4 sep
 * quedaba fuera), con su conteo servido como un cero
 * de otra categoría. El hoy del piso es el 29 nov
 * 2026 y su semana empieza en domingo. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué escribió Marta la semana pasada?");
check("la semana pasada lee sus voces de la ventana, sin palabras", r.status === "answer" && r.text.includes("sin palabras") && !r.text.includes("puerto"), r.text.slice(0, 120));
r = ask("¿Qué escribió Marta este mes?");
check("este mes lee sus voces de noviembre, sin palabras", r.status === "answer" && r.text.includes("sin palabras") && !r.text.includes("puerto"), r.text.slice(0, 120));
r = ask("What did Marta write last week?", "en");
check("last week in English reads the window too", r.status === "answer" && r.text.includes("no words") && !r.text.includes("puerto"), r.text.slice(0, 120));
r = ask("¿Qué notas puso Marta en el diario?");
check("sus notas tienen puerta: sus voces con sus valoraciones", r.family === "L16" && r.status === "answer" && r.text.includes("27 nov"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cómo valoró Marta la última sesión?");
check("su valoración de la última sesión trae sus cinco notas", r.family === "L16" && r.status === "answer" && r.text.includes("27 nov"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("What ratings did Marta leave in the diary?", "en");
check("her ratings have a door in English", r.family === "L16" && r.status === "answer" && r.text.includes("Nov 27"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántas veces he escrito yo en el diario?");
check("el conteo propio cuenta sus dos escrituras", r.family === "L16" && r.status === "answer" && r.text.includes("2") && !r.text.includes("0 veces"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("How many times have I written in the diary?", "en");
check("the owner's count in English", r.family === "L16" && r.status === "answer" && r.text.includes("2"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué escribí yo la última vez?");
check("su última escritura es la nota del 4 sep", r.status === "answer" && r.text.includes("4 sep") && r.text.includes("faro"), r.text.slice(0, 140));
r = ask("¿Cuándo escribí yo por última vez en el diario?");
check("la fecha de su última escritura es el 4 sep", r.status === "answer" && r.text.includes("4 sep"), r.text.slice(0, 140));
r = ask("¿Qué puse yo en la sesión del 3 de agosto?");
check("la sesión nombrada cita sus palabras de ese día", r.family === "L16" && r.status === "answer" && r.text.includes("palabra clave es faro"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("What did I write in the session of August 3?", "en");
check("the named session in English keeps citing his words", r.status === "answer" && r.text.includes("faro"), r.text.slice(0, 120));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);
r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("el conteo de ella sigue distinguiendo voces y palabras", r.family === "L16" && r.text.includes("4") && r.text.includes("1"), r.text.slice(0, 90));

console.log(`wave123-caceria78-ventana-notas: ${breaks}/14`);
