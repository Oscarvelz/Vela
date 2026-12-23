/* WAVE55 — 2.2.79: the named measure rules, not the easy one
 * (the line's hunt, class I, 2026-12-04). The hunt caught the
 * comparison answering an experience question with the count
 * («¿me va mejor en casa o en el hotel?» compared 7 sessions
 * against 6 instead of the average ratings), the total
 * duration answered with the number of sessions, the duration
 * threshold in street form («¿cuántas pasaron de 45 minutos?»)
 * unheard, and the majority question silenced in front of an
 * exact half. Pinned: the experience form measures by the
 * average overall rating; the duration total sums minutes;
 * the threshold counts what passed it, said with or without
 * the word sessions; the majority answers its proportion,
 * naming an exact half as no majority; and the plain count
 * comparison does not move. */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const p2 = await import("./piso2/piso2-logico");
const P2 = p2.journalFor("P");
const T2 = p2.TODAY;
/* Ley corregida de «en casa» (Oscar, paquete 2 de la casa, 2026-12-22):
   en casa = Bedroom, Living room, Shower y Hotel, más un lugar guardado
   llamado casa u home; fuera de casa = el resto de los lugares guardados.
   Esta prueba fijaba la ley anterior (casa = el lugar «home», el hotel
   fuera); la rama asesor/ontologia-v1 mueve la expectativa a la ley
   nueva, derivada del piso. Lo demás de la prueba no se toca. */
const HOME_LAW=new Set(["bedroom","living room","shower","hotel","casa","home"]);
const homeLaw=(ss:{place:string}[])=>ss.filter(x=>HOME_LAW.has((x.place??"").trim().toLowerCase())).length;
const awayLaw=(ss:{place:string}[])=>ss.filter(x=>(x.place??"").trim()!==""&&!HOME_LAW.has(x.place.trim().toLowerCase())).length;

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const ask = (q: string, lang: "es" | "en") => askVelaLogic(q, P2, lang, T2);
const is = (q: string, lang: "es" | "en", fam: string, frag: string) => {
  const r = ask(q, lang);
  return r.family === fam && r.status === "answer" && r.text.includes(frag);
};

check("«me va mejor» between places measures by the average rating, not the count",
  is("¿Me va mejor en casa o en el hotel?", "es", "L06", "La nota general promedio en casa es 4,4 y en hotel es 4,0"));
check("«me fue mejor» between months measures by the average rating",
  is("¿Me fue mejor en noviembre o en diciembre?", "es", "L06", "La nota general promedio en noviembre es 4,2 y en diciembre es 4,0"));
check("the total duration sums minutes, not sessions (ES)",
  is("¿Cuánto duran en total todas las sesiones?", "es", "L05", "Las sesiones suman 510 minutos"));
check("the total duration sums minutes (EN)",
  is("What is the total duration of all the sessions?", "en", "L05", "add up to 510 minutes"));
check("the threshold said in street form counts what passed it",
  is("¿Cuántas pasaron de 45 minutos?", "es", "L03", "Hay 2 sesiones de más de 45 minutos") &&
  is("How many lasted more than 45 minutes?", "en", "L03", "2 sessions of more than 45 minutes"));
check("the threshold said with the word sessions does not move",
  is("¿Cuántas sesiones duraron más de 45 minutos?", "es", "L03", "Hay 2 sesiones de más de 45 minutos"));
check("the majority of an exact half is answered as no majority (ES)",
  is("¿La mayoría fueron en casa?", "es", "L03", `la mayoría fueron en casa: ${homeLaw(P2.sessions)} de ${P2.sessions.length}`));
check("the majority of an exact half is answered as no majority (EN)",
  is("Were most of them at home?", "en", "L03", `most of them were at home: ${homeLaw(P2.sessions)} of ${P2.sessions.length}`));
check("the plain count comparison does not move",
  is("¿Hubo más sesiones en casa o en el hotel?", "es", "L06", "en casa hay 7 sesiones y en hotel hay 6"));

console.log(`wave55-caceria-i: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
