/* wave125 — cacería 80: la comparación de las dos
 * manos y la autoría de los encuentros. La
 * comparación no tenía puerta en ningún idioma (en
 * español caía a la frontera de comparar sesiones
 * con el dueño, que no es una persona de sesiones),
 * y los encuentros no se leían por su autoría: su
 * comentario, que es del dueño, caía a la frontera
 * genérica y su texto de sesión se servía como si
 * fuera del viaje. La ausencia de quien nunca
 * escribió es el control que aguantó entero. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Quién ha escrito más en el diario, yo o Marta?");
check("la comparación decide con su distinción dicha", r.family === "L16" && r.status === "answer" && r.text.includes("2") && r.text.includes("4"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("Who has written more in the diary, me or Marta?", "en");
check("the comparison in English decides with its distinction stated", r.family === "L16" && r.status === "answer" && r.text.includes("2") && r.text.includes("4"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué escribió Marta en el viaje?");
check("su voz no vive en el viaje: el texto servido es el comentario del dueño", r.family === "L16" && r.status === "answer" && r.text.includes("Comentario guardado del viaje falso") && !r.text.includes("Su palabra clave es puerto"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué quedó escrito en el encuentro de la cena larga?");
check("lo escrito en la cena larga es el comentario guardado del dueño", r.family === "L16" && r.status === "answer" && r.text.includes("Encuentro sin sesiones dentro"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Quién escribió el comentario del viaje?");
check("el comentario del viaje es del dueño, con su cita", r.family === "L16" && r.status === "answer" && r.text.includes("Yo Inventado") && r.text.includes("Comentario guardado del viaje falso"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("Who wrote the comment of the trip?", "en");
check("the trip comment is the owner's, quoted", r.family === "L16" && r.status === "answer" && r.text.includes("Comentario guardado del viaje falso"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
r = ask("¿Qué escribió Rosa en el diario?");
check("la ausencia de Rosa sigue nombrada", r.status === "answer" && r.text.includes("Rosa Ficticia") && r.text.includes("no ha dejado su voz"), r.text.slice(0, 110));
r = ask("¿Cuántas veces ha escrito Rosa en el diario?");
check("el conteo de Rosa sigue en cero voces", r.status === "answer" && r.text.includes("Rosa Ficticia"), r.text.slice(0, 110));
r = ask("¿Cuántas veces estuve con Marta?");
check("el conteo de sesiones sigue siendo de L04", r.family === "L04" && r.text.includes("11"), `${r.family} ${r.text.slice(0, 60)}`);
r = ask("¿Qué escribimos en la sesión del 30 de octubre?");
check("la sesión compartida de la 79 sigue leyéndose entera", r.status === "answer" && r.text.includes("puerto"), r.text.slice(0, 90));

console.log(`wave125-caceria80-comparacion-encuentros: ${breaks}/10`);
