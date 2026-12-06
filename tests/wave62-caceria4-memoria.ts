/* wave62 — cacería 4, el eje de la conversación con memoria: la
   forma dependiente que trae su dato se lee entera (la conjunción
   no mata la pregunta, el alcance desnudo contesta, «van» cuenta),
   y el conteo con exclusión se deriva de lo guardado; la frontera
   de la exclusión queda solo para el alcance que no existe. Las
   dependientes sin objeto siguen en su frontera honesta. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { journalFor, TODAY } from "./piso2/piso2-logico";
import { P as P1 } from "./regla50-2/piso";

type Row = {
  name: string; diary: "p2" | "p1"; q: string; lang?: "es" | "en";
  family: string; status?: string; facts?: string[];
};
const ROWS: Row[] = [
  { name: "y este mes: el alcance desnudo contesta", diary: "p2", q: "¿Y este mes?", family: "L03", facts: ["1 sesión en diciembre"] },
  { name: "y en total: el total llano", diary: "p2", q: "¿Y en total?", family: "L03", facts: ["14 sesiones en total"] },
  { name: "cuántas van: el verbo de la calle cuenta", diary: "p2", q: "¿Cuántas van?", family: "L03", facts: ["14 sesiones en total"] },
  { name: "sin contar el viaje: la exclusión se deriva", diary: "p2", q: "¿Cuántas sin contar el viaje?", family: "L03", facts: ["Viaje simulado", "quedan 13 de 14"] },
  { name: "sin contar las de casa: el lugar se excluye", diary: "p2", q: "Sin contar las de casa, ¿cuántas son?", family: "L03", facts: ["quedan 7 de 14"] },
  { name: "el total sin el viaje: la misma derivación", diary: "p2", q: "¿El total sin el viaje cuánto es?", family: "L03", facts: ["quedan 13 de 14"] },
  { name: "sin contar a la persona: su conjunto se excluye", diary: "p2", q: "¿Y sin contar a Carmen Inventada?", family: "L03", facts: ["quedan 6 de 14"] },
  { name: "si no cuento este mes: el mes en curso se excluye", diary: "p2", q: "¿Y si no cuento este mes?", family: "L03", facts: ["quedan 13 de 14"] },
  { name: "piso 1: sin contar el viaje", diary: "p1", q: "¿Cuántas sin contar el viaje?", family: "L03", facts: ["quedan 14 de 16"] },
  { name: "EN: not counting the trip", diary: "p2", q: "How many sessions, not counting the trip?", lang: "en", family: "L03", facts: ["13 of 14"] },
  { name: "la exclusión sin alcance guardado es frontera del conjunto", diary: "p2", q: "¿Cuántas sesiones sin contar las de la playa?", family: "L03", status: "frontier", facts: ["no guarda un alcance"] },
  { name: "la exclusión abstracta guarda su frontera razonada", diary: "p2", q: "Si no contara las sesiones que no disfruté, ¿cuántas quedan?", family: "L20", status: "frontier", facts: ["exclusión que el diario no guarda"] },
  { name: "vecina: la dependiente sin objeto sigue en frontera", diary: "p2", q: "¿Y con ella?", family: "L20", status: "frontier" },
  { name: "vecina: el conteo de diciembre sigue en el conjunto", diary: "p2", q: "¿Cuántas sesiones hubo en diciembre?", family: "L03", facts: ["1 sesión en diciembre"] },
];

let falls = 0;
for (const r of ROWS) {
  const j = r.diary === "p2" ? journalFor("P") : P1;
  const today = r.diary === "p2" ? TODAY : "2026-11-29";
  const a = askVelaLogic(r.q, j as never, r.lang ?? "es", today);
  const problems: string[] = [];
  if (a.family !== r.family) problems.push(`familia ${a.family} ≠ ${r.family}`);
  if (r.status && a.status !== r.status) problems.push(`estado ${a.status} ≠ ${r.status}`);
  if (!r.status && a.status !== "answer") problems.push(`estado ${a.status} ≠ answer`);
  for (const f of r.facts ?? []) if (!a.text.includes(f)) problems.push(`falta «${f}»`);
  if (problems.length) { falls++; console.log(`✗ ${r.name}: ${problems.join(" · ")} :: ${a.text.slice(0, 100)}`); }
}
console.log(`wave62-caceria4-memoria: ${falls}/${ROWS.length}`);
