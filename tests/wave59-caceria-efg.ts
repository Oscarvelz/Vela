/* Ola 59 — clases E, F y G de la cacería (la puerta exacta o
   nada): el nombre de la calle de una lectura que el motor sí
   tiene. E: las dos voces, mi nota usual, mi media por lugar,
   la archivada fuera del historial, el rótulo de la frontera de
   la peor sesión y la frontera propia del ganador entre voces.
   F: el texto guardado (el más largo, la palabra contada y
   localizada, la autora sin textos, el tema sin textos, la nota
   del día citada y la primera palabra de una nota). G: los
   ajustes y el Manual en voz de la calle (el inicio de semana,
   el teléfono perdido y el cambiado, el lugar propio y el
   problema personalizado). Y dos de la cacería 11: la prueba
   positiva de alguna vez y el cumpleaños que llega primero. */
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const p2 = await import("./piso2/piso2-logico");

type Row = {
  name: string;
  q: string;
  lang?: "es" | "en";
  family?: string;
  status?: string;
  facts?: string[];
};
const rows: Row[] = [
  { name: "ella disfruta más: la satisfacción de las dos voces", q: "¿Ella disfruta más que yo?", family: "L14", facts: ["satisfacción", "iguales", "4,25"] },
  { name: "la nota en que estamos más lejos", q: "¿En qué nota estamos más lejos el uno del otro?", family: "L14", facts: ["empate", "0,5", "nota general", "conexión"] },
  { name: "mi nota usual", q: "¿Qué nota le pongo yo normalmente?", family: "L05", facts: ["nota general promedio", "4,2", "12 sesiones"] },
  { name: "cómo me va en los hoteles", q: "¿Cómo me va en los hoteles?", family: "L05", facts: ["en hotel", "4,0", "6 sesiones"] },
  { name: "por qué Elena no sale en el historial", q: "¿Por qué Elena no sale en el historial?", family: "L13", facts: ["archivada", "historial"] },
  { name: "la frontera de la peor sesión dice peor", q: "¿Cuál fue mi peor sesión?", family: "L05", status: "frontier", facts: ["«La peor sesión» pide un medidor"] },
  { name: "el ganador entre las dos voces cae en la frontera de L14", q: "¿Quién de los dos la pasa mejor?", family: "L14", status: "frontier", facts: ["ganadora"] },
  { name: "el texto guardado más largo", q: "¿Qué texto guardado es el más largo?", family: "L16", facts: ["El texto guardado más largo dice", "brújula"] },
  { name: "la palabra brújula contada en lo guardado", q: "¿Cuántas veces aparece la palabra brújula en lo guardado?", family: "L16", facts: ["3 menciones"] },
  { name: "dónde dice ancla", q: "¿Dónde dice ancla?", family: "L16", facts: ["ancla", "22 nov 2026"] },
  { name: "la autora sin textos: Elena", q: "¿Qué escribió Elena?", family: "L16", facts: ["Elena", "no escribió ningún texto"] },
  { name: "el texto que hable de dinero: ninguno", q: "¿Hay algún texto que hable de dinero?", family: "L16", facts: ["Ningún texto guardado habla de", "dinero"] },
  { name: "la nota del día 28 citada", q: "¿Qué puso en la nota del día 28 de noviembre?", family: "L16", facts: ["Nota del día simulado"] },
  { name: "la primera palabra de la nota del 8 de noviembre", q: "¿Cuál es la primera palabra de la nota del 8 de noviembre?", family: "L16", facts: ["primera palabra", "«La»"] },
  { name: "la semana que empieza en domingo", q: "¿La semana me empieza en domingo?", family: "L18", facts: ["Sí", "domingo"] },
  { name: "si pierdo el teléfono: el tema de las copias", q: "¿Qué pasa si pierdo el teléfono?", family: "L19", facts: ["Copias y exportaciones"] },
  { name: "recuperar el diario al cambiar de teléfono", q: "¿Cómo recupero mi diario si cambio de teléfono?", family: "L19", facts: ["Copias y exportaciones"] },
  { name: "poner un lugar mío fuera de la lista", q: "¿Puedo poner un lugar mío que no esté en la lista?", family: "L18", facts: ["Sí", "refugio falso"] },
  { name: "el problema personalizado guardado", q: "¿Tengo algún problema personalizado guardado?", family: "L18", facts: ["problema simulado"] },
  { name: "salí positiva alguna vez", q: "¿Salí positiva alguna vez?", family: "L11", facts: ["Sí", "positiva", "18 nov 2026"] },
  { name: "quién cumple años primero, mi hijo o mi hija", q: "¿Quién cumple años primero, mi hijo o mi hija?", family: "L15", facts: ["Hija Simulada", "25 mar 2027", "Hijo Simulado", "10 may 2027"] },
  { name: "vecina: el porqué del tramo quieto sigue en L12", q: "¿Por qué no nos vimos a mediados de octubre?", family: "L12", facts: ["trabajo"] },
  { name: "vecina: las veces de sesiones siguen contadas en L04", q: "¿Cuántas veces fuimos al hotel?", family: "L04", facts: ["Fueron 14 veces"] },
  { name: "vecina: la nota del 8 citada sigue en L16", q: "¿Qué dice la nota del 8 de noviembre?", family: "L16", facts: ["La nota menciona la brújula"] },
];

let bad = 0;
for (const r of rows) {
  const got = askVelaLogic(r.q, p2.journalFor("P"), r.lang ?? "es", p2.TODAY) as { family: string; status: string; text: string };
  const misses: string[] = [];
  if (r.family && got.family !== r.family) misses.push(`familia ${got.family} ≠ ${r.family}`);
  if (got.status !== (r.status ?? "answer")) misses.push(`estado ${got.status} ≠ ${r.status ?? "answer"}`);
  for (const f of r.facts ?? []) if (!got.text.includes(f)) misses.push(`falta «${f}»`);
  if (misses.length) { bad += 1; console.log(`✗ ${r.name} — ${misses.join(" · ")} :: ${got.text.slice(0, 110)}`); }
}
if (bad) { console.log(`wave59-caceria-efg: ${bad}/${rows.length}`); process.exit(1); }
console.log(`wave59-caceria-efg: 0/${rows.length}`);
