/* wave60 — cacería 4, la clase mayor: la pregunta por el nombre no
   se contesta con la escala de valoración. En la app, la puerta
   (advisor-self) contesta «¿cómo te llamas?» antes que el motor;
   esta valla cerca el motor: si la forma le llega, «llamas» como
   verbo no es el estilo de llamas. Los vecinos del estilo quedan. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { journalFor, TODAY } from "./piso2/piso2-logico";
import { P as P1 } from "./regla50-2/piso";

type Row = {
  name: string; diary: "p2" | "p1"; q: string; lang?: "es" | "en";
  family?: string; notText?: string[]; facts?: string[];
};
const ROWS: Row[] = [
  { name: "cómo te llamas no es la escala (piso 2)", diary: "p2", q: "¿Cómo te llamas?", notText: ["Valoras con"] },
  { name: "cómo te llamas no es la escala (piso 1)", diary: "p1", q: "¿Cómo te llamas?", notText: ["Valoras con"] },
  { name: "por qué te llamas así no es la escala", diary: "p2", q: "¿Por qué te llamas así?", notText: ["Valoras con"] },
  { name: "cómo se llama no es la escala", diary: "p2", q: "¿Cómo se llama esto de valorar?", notText: ["Valoras con corazones"] },
  { name: "vecino: el estilo preguntado en serio contesta", diary: "p1", q: "¿Valoras con estrellas o con llamas?", family: "L18", facts: ["Valoras con estrellas"] },
  { name: "vecino: con qué estilo valoro", diary: "p2", q: "¿Con qué estilo valoro?", family: "L18", facts: ["Valoras con corazones"] },
  { name: "vecino EN: rate with stars or flames", diary: "p1", q: "Do I rate with stars or flames?", lang: "en", family: "L18", facts: ["You rate with stars"] },
];

let falls = 0;
for (const r of ROWS) {
  const j = r.diary === "p2" ? journalFor("P") : P1;
  const today = r.diary === "p2" ? TODAY : "2026-11-29";
  const a = askVelaLogic(r.q, j as never, r.lang ?? "es", today);
  const problems: string[] = [];
  if (r.family && a.family !== r.family) problems.push(`familia ${a.family} ≠ ${r.family}`);
  for (const n of r.notText ?? []) if (a.text.includes(n)) problems.push(`no debía decir «${n}»`);
  for (const f of r.facts ?? []) if (!a.text.includes(f)) problems.push(`falta «${f}»`);
  if (problems.length) { falls++; console.log(`✗ ${r.name}: ${problems.join(" · ")} :: ${a.text.slice(0, 90)}`); }
}
console.log(`wave60-caceria4-nombre: ${falls}/${ROWS.length}`);
