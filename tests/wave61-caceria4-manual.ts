/* wave61 — cacería 4, el eje del Manual: lo que el Manual promete
   se lee también en voz corriente. El asunto de un tema con su
   nombre de la calle invoca la lectura; las definiciones no las
   roba la tarjeta de hoy; la versión es un dato del programa.
   Los vecinos de siempre quedan en su casa. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { journalFor, TODAY } from "./piso2/piso2-logico";

type Row = { name: string; q: string; lang?: "es" | "en"; family: string; facts: string[] };
const ROWS: Row[] = [
  { name: "qué es un seguidor: la definición es del Manual", q: "¿Qué es un seguidor?", family: "L19", facts: ["Un ciclo por persona"] },
  { name: "qué es un encuentro: la definición es del Manual", q: "¿Qué es un encuentro?", family: "L19", facts: ["Rondas y encuentros"] },
  { name: "para qué son las marcas: el propósito es del Manual", q: "¿Para qué son las marcas?", family: "L19", facts: ["días quietos"] },
  { name: "puedo archivar: la capacidad se lee en el Manual", q: "¿Puedo archivar a alguien?", family: "L19", facts: ["Archivar a una persona"] },
  { name: "cómo empiezo: el capítulo de empezar se abre", q: "¿Cómo empiezo?", family: "L19", facts: ["Empezar", "4 temas"] },
  { name: "qué hay de nuevo: el tema de novedades", q: "¿Qué hay de nuevo?", family: "L19", facts: ["Novedades"] },
  { name: "quién ve mi diario: la frase es la única llave", q: "¿Quién ve mi diario?", family: "L19", facts: ["única llave"] },
  { name: "cómo borro todo: el tema de borrarlo todo", q: "¿Cómo borro todo?", family: "L19", facts: ["Borrarlo todo"] },
  { name: "hay copias: el tema de copias", q: "¿Hay copias de mi diario?", family: "L19", facts: ["Copias y exportaciones"] },
  { name: "sin internet: entrar sin conexión", q: "¿El programa funciona sin internet?", family: "L19", facts: ["Entrar sin conexión"] },
  { name: "qué versión tengo: un dato del programa", q: "¿Qué versión tengo?", family: "L18", facts: ["Estás en la versión"] },
  { name: "cómo anoto una sesión: el tema de registrar", q: "¿Cómo anoto una sesión?", family: "L19", facts: ["registrar"] },
  { name: "EN: what is a follower", q: "What is a follower?", lang: "en", family: "L19", facts: ["One cycle per person"] },
  { name: "EN: how do I start", q: "How do I start?", lang: "en", family: "L19", facts: ["Getting started"] },
  { name: "EN: who can see my journal", q: "Who can see my journal?", lang: "en", family: "L19", facts: ["only key"] },
  { name: "vecino: el manual invocado sigue leyendo las copias", q: "¿Qué dice el manual de las copias?", family: "L19", facts: ["Copias y exportaciones"] },
  { name: "vecino: el conteo de temas sigue", q: "¿Cuántos temas trae el manual?", family: "L19", facts: ["31 temas"] },
  { name: "vecino: las sesiones del hotel no son el Manual", q: "¿Cuántas sesiones tuve en el hotel?", family: "L03", facts: ["6"] },
];

let falls = 0;
for (const r of ROWS) {
  const a = askVelaLogic(r.q, journalFor("P") as never, r.lang ?? "es", TODAY);
  const problems: string[] = [];
  if (a.family !== r.family) problems.push(`familia ${a.family} ≠ ${r.family}`);
  for (const f of r.facts) if (!a.text.toLowerCase().includes(f.toLowerCase()) && !a.text.includes(f)) problems.push(`falta «${f}»`);
  if (problems.length) { falls++; console.log(`✗ ${r.name}: ${problems.join(" · ")} :: ${a.text.slice(0, 100)}`); }
}
console.log(`wave61-caceria4-manual: ${falls}/${ROWS.length}`);
