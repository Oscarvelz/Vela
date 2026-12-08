/* wave136 — cacería 91: el diario pierde su
 * nombre «registro» en la guardia del alcance y
 * su última entrada con «apuntes»; el archivo
 * se lee solo con la palabra de la app
 * («escondidas», «apartadas» y «hidden» caían).
 * Tabla que manda: 16 sesiones; 1 persona
 * archivada, Ana Archivada; la última sesión
 * la del 27 nov. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas sesiones hay en mi registro?");
check("el registro cuenta las 16 como el libro que es", r.status === "answer" && r.text.includes("16 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("How many sessions are in my notes?", "en");
check("the notes count the same 16", r.status === "answer" && r.text.includes("16 sessions"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué es lo último que hay en mis apuntes?");
check("lo último en los apuntes es la sesión del 27 nov", r.family === "L02" && r.status === "answer" && r.text.includes("27 nov"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas personas tengo escondidas?");
check("las escondidas cuentan la 1 archivada", r.status === "answer" && r.text.includes("1 personas archivadas"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas personas tengo apartadas?");
check("las apartadas cuentan la misma 1", r.status === "answer" && r.text.includes("1 personas archivadas"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("How many people do I have hidden?", "en");
check("the hidden count serves the archive, not the two lists", r.status === "answer" && r.text.includes("1 archived people"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Quién es la persona que tengo escondida?");
check("la escondida se nombra: Ana Archivada", r.status === "answer" && r.text.includes("Ana Archivada"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuántas sesiones hay en mi diario?");
check("la palabra de la app sigue contando 16", r.family === "L01" && r.text.includes("16 sesiones"), r.text.slice(0, 90));
r = ask("¿Cuántas sesiones hay en el hotel?");
check("un alcance de verdad sigue contando su conjunto", r.status === "answer" && r.text.includes("8"), `${r.family}/${r.status} ${r.text.slice(0, 100)}`);
r = ask("¿Cuántas personas hay?");
check("la ambigüedad de personas sin clase sigue preguntando", r.family === "L01" && r.status === "frontier" && r.text.includes("dos listas"), `${r.family}/${r.status} ${r.text.slice(0, 100)}`);

console.log(`wave136-caceria91-diario-archivo: ${breaks}/10`);
