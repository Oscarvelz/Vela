/* wave122 — cacería 77: la autoría del libro compartido
 * se lee como autoría. La voz de Marta vive en 4 sesiones
 * (30 oct, 13 nov, 22 nov, 27 nov) y solo una trae sus
 * palabras (la del puerto, 30 oct); las del dueño viven
 * en su sesión del 3 ago (la del faro). Contar sus 11
 * sesiones como sus escritos, servir su único texto como
 * su último, negar los textos del dueño y no tener puerta
 * de atribución en español era la clase. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, "2026-12-04");

let r = ask("¿Cuántas veces ha escrito Marta en el diario?");
check("su conteo distingue voces y palabras, no sus sesiones", r.family === "L16" && r.status === "answer" && r.text.includes("4") && r.text.includes("1") && !r.text.includes("11 veces"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("How many times has Marta written in the diary?", "en");
check("the count in English reads the same table", r.family === "L16" && r.status === "answer" && r.text.includes("4") && r.text.includes("1") && !r.text.includes("11 times"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Qué escribió Marta en el diario?");
check("lo que escribió Marta trae su texto", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));
r = ask("What did Marta write in the diary?", "en");
check("what Marta wrote has a door in English too", r.status === "answer" && r.text.includes("puerto"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Qué escribió Marta la última vez?");
check("su última vez es su última voz, sin palabras, con su último texto nombrado aparte", r.status === "answer" && r.text.includes("27 nov") && r.text.includes("30 oct"), r.text.slice(0, 120));
r = ask("¿Qué escribió ella la última vez?");
check("la forma con deíctico lee la misma última voz", r.status === "answer" && r.text.includes("27 nov"), r.text.slice(0, 120));
r = ask("What did she write last time?", "en");
check("the deictic last time in English", r.status === "answer" && r.text.includes("Nov 27"), r.text.slice(0, 120));
r = ask("¿Qué escribió Marta sobre la sesión del 30 de octubre?");
check("la sesión nombrada trae su texto de ese día", r.status === "answer" && r.text.includes("puerto") && r.text.includes("30 oct"), r.text.slice(0, 120));
r = ask("¿Qué escribí yo en el diario?");
check("lo propio no se niega: el faro es del dueño", r.status === "answer" && r.text.includes("faro") && !r.text.includes("no escribió ningún texto"), r.text.slice(0, 120));
r = ask("¿Quién escribió la palabra clave del puerto, yo o Marta?");
check("la atribución del puerto es de Marta", r.status === "answer" && r.text.includes("Marta"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Quién escribió la palabra clave del faro, yo o Marta?");
check("la atribución del faro es del dueño", r.status === "answer" && r.text.includes("Yo Inventado"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("Who wrote the keyword about the port, me or Marta?", "en");
check("the attribution in English names Marta", r.status === "answer" && r.text.includes("Marta"), r.text.slice(0, 120));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);
r = ask("¿Qué escribió Rosa en el diario?");
check("una persona sin voz no recibe textos inventados", r.family === "L16" && r.text.includes("Rosa"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);

console.log(`wave122-caceria77-autoria: ${breaks}/14`);
