/* wave132 — cacería 87: el ensanchamiento en el
 * lugar con sus palabras de todos los días
 * («cuarto», «cama» y el hotel inglés servían el
 * total), la historia del ciclo sin forma («ya me
 * bajó este mes», «qué día me llegó la última
 * regla») y su ventana fértil sin el sí o el no.
 * El eje 1 se juzga contra el ciclo del piso P:
 * empezó el 25 nov, hoy es su día 5, en periodo,
 * y su ventana abre el 4 dic. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Cuántas veces fue en el cuarto?");
check("el cuarto cuenta la casa, 8", r.family === "L04" && r.status === "answer" && r.text.includes("8 veces"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántas veces fue en la cama?");
check("la cama cuenta la casa, 8", r.family === "L04" && r.status === "answer" && r.text.includes("8 veces"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("How many times was it at a hotel?", "en");
check("the hotel count in English is its own 8", r.family === "L04" && r.status === "answer" && r.text.includes("8 times"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Ya me bajó este mes?");
check("si ya bajó se contesta con el inicio del mes, el 25", r.family === "L08" && r.status === "answer" && r.text.includes("Sí") && r.text.includes("25 nov"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
r = ask("¿Qué día me llegó la última regla?");
check("el día de la última regla es el 25 de noviembre", r.family === "L08" && r.status === "answer" && r.text.includes("25 nov"), `${r.family}/${r.status} ${r.text.slice(0, 130)}`);
check("y su día del ciclo se nombra con su número, día 5", r.text.includes("día 5") && !r.text.includes("undefined"), r.text.slice(0, 130));
r = ask("¿Estoy en mi ventana fértil?");
check("la ventana contesta su no: hoy no cae en ella", r.family === "L08" && r.status === "answer" && r.text.includes("No") && r.text.includes("4 dic"), `${r.family}/${r.status} ${r.text.slice(0, 140)}`);
check("y su fase trae el día con su número, sin huecos", r.text.includes("día 5") && !r.text.includes("undefined"), r.text.slice(0, 140));
r = ask("¿Cuántas veces fue en un hotel?");
check("el hotel limpio sigue contando 8", r.family === "L04" && r.text.includes("8 veces"), r.text.slice(0, 90));
r = ask("¿Cuándo me viene la regla?");
check("el estado del ciclo sigue leyéndose", r.family === "L08" && r.text.includes("25 nov"), r.text.slice(0, 90));
r = ask("Did my period come this month?", "en");
check("the English came form still reads the state", r.family === "L08" && r.status === "answer", r.text.slice(0, 90));
r = ask("¿Dónde fue la última vez?");
check("el lugar de la última sigue siendo el hotel", r.family === "L02" && r.text.includes("hotel"), r.text.slice(0, 90));

console.log(`wave132-caceria87-lugar-ciclo: ${breaks}/12`);
