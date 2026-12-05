/* Ola 58 — residuos de la clase I (aviso de la línea Asesor,
   verificados en canon): la comparación de personas con un
   alcance nombrado («¿quién tiene más sesiones en hotel,
   Carmen o Lucía?») contesta con ese alcance como filtro de
   los dos lados, no con los totales del diario (L06); y la
   nota más alta de las dos voces se lee en las dos voces
   (L14), no en la nota máxima de las sesiones (L05 cede). */
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const p2 = await import("./piso2/piso2-logico");

type Row = {
  name: string;
  q: string;
  lang?: "es" | "en";
  family?: string;
  facts?: string[];
};
const rows: Row[] = [
  { name: "la comparación de personas con alcance de hotel", q: "¿Quién tiene más sesiones en hotel, Carmen o Lucía?", family: "L06", facts: ["con Carmen Inventada en hotel hay 2", "con Lucía Ficticia en hotel hay 3", "Lucía Ficticia tiene 1 más"] },
  { name: "la comparación de personas con alcance de casa", q: "¿Quién tiene más sesiones en casa, Carmen o Lucía?", family: "L06", facts: ["con Carmen Inventada en casa hay 5", "con Lucía Ficticia en casa hay 2", "Carmen Inventada tiene 3 más"] },
  { name: "la comparación de personas sin alcance sigue con los totales", q: "¿Quién tiene más sesiones, Carmen o Lucía?", family: "L06", facts: ["con Carmen Inventada hay 8", "con Lucía Ficticia hay 5"] },
  { name: "la comparación de lugares sin persona sigue", q: "¿Hay más sesiones en casa o en el hotel?", family: "L06", facts: ["en casa hay 7", "en hotel hay 6"] },
  { name: "la nota más alta de las dos voces es de las voces", q: "¿Quién pone la nota más alta de los dos?", family: "L14", facts: ["igual de alto", "la más alta que puse es 5", "también es 5"] },
  { name: "la nota más alta de las dos voces en inglés", q: "Who gives the highest rating of the two?", lang: "en", family: "L14", facts: ["just as high", "highest I gave is 5", "also 5"] },
  { name: "la nota más alta de las sesiones sigue en su casa", q: "¿Cuál es la nota más alta?", family: "L05", facts: ["La nota más alta es 5"] },
];

let bad = 0;
for (const r of rows) {
  const got = askVelaLogic(r.q, p2.journalFor("P"), r.lang ?? "es", p2.TODAY) as { family: string; status: string; text: string };
  const misses: string[] = [];
  if (r.family && got.family !== r.family) misses.push(`familia ${got.family} ≠ ${r.family}`);
  if (got.status !== "answer") misses.push(`estado ${got.status} ≠ answer`);
  for (const f of r.facts ?? []) if (!got.text.includes(f)) misses.push(`falta «${f}»`);
  if (misses.length) { bad += 1; console.log(`✗ ${r.name} — ${misses.join(" · ")} :: ${got.text.slice(0, 110)}`); }
}
if (bad) { console.log(`wave58-caceria-i2: ${bad}/${rows.length}`); process.exit(1); }
console.log(`wave58-caceria-i2: 0/${rows.length}`);
