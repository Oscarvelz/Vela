/* wave127 — cacería 82: el territorio bajo su
 * deformación más honda. El verbo con la b dicha v
 * («escrivió») perdía la lectura, la palabra del
 * conteo deformada («veses») perdía el conteo, y su
 * nombre deformado («Mata», «Mariba», «Martha»)
 * caía a la frontera: pérdida honesta, sin
 * ensanchar, que la cura lee con las familias de
 * la casa y la resolución difusa de un paso,
 * reclamada solo cuando es única. «Pusso» aguantó
 * entero y es control. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué escrivió Marta en el diario?");
check("el verbo con la b dicha v lee su texto", r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 100)}`);
r = ask("¿Cuántas veses ha escrito Marta en el diario?");
check("la palabra del conteo deformada cuenta su voz", r.family === "L16" && r.status === "answer" && r.text.includes("4") && r.text.includes("1"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Qué notas pusso Marta en el diario?");
check("la s doblada sigue leyendo sus notas", r.family === "L16" && r.status === "answer" && r.text.includes("27 nov"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Qué escribió Mata en el diario?");
check("su nombre sin la r la resuelve a ella, y solo a ella", r.status === "answer" && r.text.includes("puerto") && r.text.includes("Marta"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas veces ha escrito Mariba en el diario?");
check("«Mariba» queda en su filo asentado: a dos pasos no reclama (como «Mario»)", !(r.family === "L16" && r.text.includes("vive en 4")), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("What did Martha write in the diary?", "en");
check("the English spelling with the h reads her text", r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué escribió Mario en el diario?");
check("un nombre a dos pasos no reclama su texto", !r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Qué escribió Rosa en el diario?");
check("el nombre exacto sigue leyendo a su dueña", r.status === "answer" && r.text.includes("Rosa Ficticia"), r.text.slice(0, 90));
r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("el conteo limpio sigue contando su voz", r.family === "L16" && r.text.includes("4") && r.text.includes("1"), r.text.slice(0, 90));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);

console.log(`wave127-caceria82-deformacion: ${breaks}/10`);
