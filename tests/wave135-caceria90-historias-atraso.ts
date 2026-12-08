/* wave135 — cacería 90: las historias leídas
 * solo con la palabra de la app («recuerdos» y
 * su par inglés caían; la semana la contestaba
 * la puerta de las sesiones y la última servía
 * la ausencia de hoy), y el atraso sin puerta
 * en ninguna forma. Tabla que manda: en este
 * diario ninguna sesión resurge hoy; la última
 * resurgió el 17 nov (la sesión del 17 ago, a
 * los tres meses: el lector trae también las
 * distancias de meses); el ciclo en
 * curso empezó el 25 nov, va en su día 5 y la
 * próxima regla se espera el 23 dic: no hay
 * atraso. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) { breaks += 1; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P, lang, TODAY);

let r = ask("¿Qué recuerdos resurgieron hoy?");
check("los recuerdos de hoy nombran la ausencia de resurgimiento", r.family === "L15" && r.status === "answer" && r.text.includes("ninguna"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("What memories came back today?", "en");
check("the memories of today name the same absence", r.family === "L15" && r.status === "answer" && r.text.includes("no session resurfaces"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Qué resurge esta semana?");
check("lo que resurge esta semana lo lee el lector de aniversarios", r.family === "L15" && r.status === "answer" && r.text.includes("semana") && !r.text.includes("0 sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 110)}`);
r = ask("¿Cuál fue la última historia que resurgió?");
check("la última historia es la del 17 nov: la sesión del 17 ago a los tres meses", r.family === "L15" && r.status === "answer" && r.text.includes("17 nov") && r.text.includes("17 ago"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Qué historias tengo hoy?");
check("la palabra de la app sigue en su sitio", r.family === "L15" && r.text.includes("ninguna sesión resurge hoy"), r.text.slice(0, 90));
r = ask("¿Cuántas sesiones hay esta semana?");
check("la semana de las sesiones sigue en su puerta", r.family === "L04" && r.text.includes("sesiones"), `${r.family}/${r.status} ${r.text.slice(0, 90)}`);
r = ask("¿Tengo algún atraso?");
check("el atraso se contesta contra el ciclo: no hay", r.family === "L08" && r.status === "answer" && r.text.includes("No hay atraso"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuántos días de retraso llevo?");
check("los días de retraso son ninguno, con su base", r.family === "L08" && r.status === "answer" && r.text.includes("retraso") && r.text.includes("23 dic"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("Am I late?", "en");
check("the late question answers against the cycle", r.family === "L08" && r.status === "answer" && r.text.includes("not late"), `${r.family}/${r.status} ${r.text.slice(0, 120)}`);
r = ask("¿Cuándo viene la próxima regla?");
check("la proyección de la regla sigue en su sitio", r.family === "L08" && r.text.includes("23 dic"), r.text.slice(0, 100));

console.log(`wave135-caceria90-historias-atraso: ${breaks}/10`);
