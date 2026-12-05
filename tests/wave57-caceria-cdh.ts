/* Ola 57 — la cacería, clases C, D y H: la tarjeta de hoy del
   ciclo cede la duración usual y el aprendizaje a la historia
   (L09); la nota de un inicio se busca en todos los seguidores,
   no solo en el elegido (L09), y la nota de cálculo del Manual
   se encuentra aunque la pregunta nombre la fase en singular
   (L19); el territorio quieto gana la racha más larga entre
   sesiones, la marca que cubre un tramo nombrado por su fecha,
   los días por la razón dicha en voz de la calle y el singular
   de «1 día» (L12); el texto de una marca se cita nombrándola
   por su razón, sin la palabra «marca» (L16); y los encuentros
   sin sesiones y el que más duró se leen (L07). */
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const p2 = await import("./piso2/piso2-logico");

type Row = {
  name: string;
  diary: string;
  q: string;
  lang?: "es" | "en";
  family?: string;
  status?: "answer" | "frontier" | "out";
  facts?: string[];
};
const rows: Row[] = [
  { name: "la duración usual de Lucía es de su seguidor", diary: "P", q: "¿Cuánto dura normalmente el ciclo de Lucía?", family: "L09", facts: ["dura normalmente 28 días", "3 ciclos medidos"] },
  { name: "el aprendizaje de Lucía se contesta con su estado", diary: "P", q: "¿El ciclo de Lucía está aprendiendo?", family: "L09", facts: ["ya no está aprendiendo", "regular"] },
  { name: "la duración usual en inglés", diary: "P", q: "How long is Lucía's cycle usually?", lang: "en", family: "L09", facts: ["usually lasts 28 days"] },
  { name: "la nota del inicio se busca en todos los seguidores", diary: "C", q: "¿Qué nota trae el inicio del 12 de septiembre?", family: "L09", facts: ["Carmen Inventada", "estrés"] },
  { name: "la nota del inicio en inglés", diary: "C", q: "What note does the start of September 12 carry?", lang: "en", family: "L09", facts: ["Carmen Inventada", "stress"] },
  { name: "la nota del inicio del seguidor elegido sigue", diary: "P", q: "¿Qué nota trae el inicio del 5 de octubre?", family: "L09", facts: ["viaje"] },
  { name: "la nota de cálculo del Manual se encuentra en singular", diary: "P", q: "¿El manual explica cómo se calcula la fase?", family: "L19", status: "answer", facts: ["El ciclo y sus fases", "El día esperado es el promedio"] },
  { name: "la racha más larga es el hueco mayor entre sesiones", diary: "P", q: "¿Cuál fue mi racha más larga sin vernos?", family: "L12", facts: ["14 días"] },
  { name: "la racha más larga en inglés", diary: "P", q: "What was our longest streak without seeing each other?", lang: "en", family: "L12", facts: ["14 days"] },
  { name: "la marca que cubre el tramo nombrado por su fecha", diary: "P", q: "¿Por qué no nos vimos a mediados de octubre?", family: "L12", status: "answer", facts: ["trabajo", "12 oct 2026"] },
  { name: "el texto de la marca nombrada por su razón se cita", diary: "P", q: "¿Qué anoté en la visita familiar?", family: "L16", facts: ["Texto sintético de la visita."] },
  { name: "los días de enfermedad según las marcas", diary: "P", q: "¿Cuántos días estuve enfermo según las marcas?", family: "L12", facts: ["salud", "4 días en total"] },
  { name: "los encuentros sin sesiones dentro", diary: "P", q: "¿Qué encuentros no tienen sesiones dentro?", family: "L07", facts: ["Cena larga simulada"] },
  { name: "el encuentro que más duró, con su empate", diary: "P", q: "¿Cuál encuentro duró más?", family: "L07", facts: ["empate", "Viaje simulado", "Fin de semana simulado", "3 días"] },
  { name: "el tramo abierto dice un día en singular", diary: "P", q: "¿Cuántos días llevo sin verla?", family: "L12", facts: ["1 día sin"] },
];

let bad = 0;
for (const r of rows) {
  const got = askVelaLogic(r.q, p2.journalFor(r.diary), r.lang ?? "es", p2.TODAY) as { family: string; status: string; text: string };
  const misses: string[] = [];
  if (r.family && got.family !== r.family) misses.push(`familia ${got.family} ≠ ${r.family}`);
  if (r.status && got.status !== r.status) misses.push(`estado ${got.status} ≠ ${r.status}`);
  if (!r.status && got.status !== "answer") misses.push(`estado ${got.status} ≠ answer`);
  for (const f of r.facts ?? []) if (!got.text.includes(f)) misses.push(`falta «${f}»`);
  if (misses.length) { bad += 1; console.log(`✗ ${r.name} — ${misses.join(" · ")} :: ${got.text.slice(0, 110)}`); }
}
if (bad) { console.log(`wave57-caceria-cdh: ${bad}/${rows.length}`); process.exit(1); }
console.log(`wave57-caceria-cdh: 0/${rows.length}`);
