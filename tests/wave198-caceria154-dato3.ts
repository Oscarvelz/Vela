/* wave198 — cacería 154 (dato, tercera boca, sobre la 232):
   2 exactos, 3 mal confiado, todos por alcance perdido. En
   inglés la cuenta servía el total o el mes sin el alcance:
   el lugar desnudo («stay home») no era alcance, el verbo de
   autoría «write» no cedía a L16 como «wrote», y «escribí» en
   primera persona tampoco; el mes con más de un problema
   contestaba el mes con más sesiones; el tramo entre la
   primera y la última sesión no tenía lector; y el día de la
   nota propia moría en español y se servía sin nombrar en
   inglés. Vecinos: la cuenta sin alcance sigue total y la
   autoría de la otra mano sigue suya. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0, total = 0;
function check(n: string, ok: boolean, d = "") { total++; if (!ok) { breaks++; console.log(`✗ ${n}${d ? `: ${d}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
const ask = (q: string, lang: "es" | "en") => askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);
/* Ley corregida de «en casa» (Oscar, paquete 2 de la casa, 2026-12-22):
   en casa = Bedroom, Living room, Shower y Hotel, más un lugar guardado
   llamado casa u home; fuera de casa = el resto de los lugares guardados.
   Esta prueba fijaba la ley anterior (casa = el lugar «home», el hotel
   fuera); la rama asesor/ontologia-v1 mueve la expectativa a la ley
   nueva, derivada del piso. Lo demás de la prueba no se toca. */
const HOME_LAW=new Set(["bedroom","living room","shower","hotel","casa","home"]);
const homeLaw=(ss:{place:string}[])=>ss.filter(x=>HOME_LAW.has((x.place??"").trim().toLowerCase())).length;
const awayLaw=(ss:{place:string}[])=>ss.filter(x=>(x.place??"").trim()!==""&&!HOME_LAW.has(x.place.trim().toLowerCase())).length;

let a = ask("How many times did we stay home?", "en");
check("lugar desnudo EN", a.family === "L04" && new RegExp(`${homeLaw(J.sessions)} times at home`).test(a.text), a.text.slice(0, 120));
a = ask("¿Cuántas veces nos quedamos en casa?", "es");
check("lugar ES", a.family === "L04" && new RegExp(`${homeLaw(J.sessions)} veces en casa`).test(a.text), a.text.slice(0, 120));
a = ask("How many times did Marta write in October?", "en");
check("autoría de ella EN", a.family === "L16" && /wrote words in 1/.test(a.text), a.text.slice(0, 140));
a = ask("How many times did I write in November?", "en");
check("autoría propia EN", a.family === "L16" && /no stored text/.test(a.text), a.text.slice(0, 140));
a = ask("¿Cuántas veces escribí yo en noviembre?", "es");
check("autoría propia ES por su puerta", a.family === "L16" && /ningún texto/.test(a.text), a.text.slice(0, 140));
a = ask("¿Qué mes tuvo más dolor?", "es");
check("mes por problema ES", a.family === "L05" && /con dolor/.test(a.text) && !/noviembre 2026, con 8/.test(a.text), a.text.slice(0, 140));
a = ask("Which month had the most pain?", "en");
check("mes por problema EN", a.family === "L05" && /with pain/.test(a.text), a.text.slice(0, 140));
a = ask("¿Cuánto pasó entre la primera y la última?", "es");
check("tramo ES", a.family === "L01" && /116 días/.test(a.text), a.text.slice(0, 140));
a = ask("How long between the first and the last?", "en");
check("tramo EN", a.family === "L01" && /116 days/.test(a.text), a.text.slice(0, 140));
a = ask("¿Qué día escribí mi nota?", "es");
check("día de la nota ES", a.family === "L16" && /4 sept 2026/.test(a.text), a.text.slice(0, 140));
a = ask("What day did I write my note?", "en");
check("día de la nota EN", a.family === "L16" && /Sep 4, 2026/.test(a.text), a.text.slice(0, 140));
/* Vecinos */
a = ask("¿Cuántas veces escribió Marta en octubre?", "es");
check("autoría de ella ES", a.family === "L16" && /escribió palabras en 1/.test(a.text), a.text.slice(0, 140));
a = ask("¿Cuántas sesiones hay?", "es");
check("conteo total vecino", a.family === "L01" && /16/.test(a.text), a.text.slice(0, 120));
console.log(`wave198-caceria154-dato3: ${breaks}/${total}`);
