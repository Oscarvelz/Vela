/* ════════════════════════════════════════════════════════════════════
   WAVE 51 · EL FILTRO QUE NO ACIERTA NO PUEDE CALLAR
   ────────────────────────────────────────────────────────────────────
   El piso 2 de la línea del Asesor destapó en canon lo que su
   propia corrida ya había curado en su árbol: un conteo cuyo
   filtro nombra algo que el diario no trae (un lugar fuera de
   los guardados, un método fuera del catálogo) caía al total
   llano del diario y lo contestaba como si fuera la respuesta,
   una fabricada en los dos idiomas, también en la forma
   compuesta con una persona conocida. Y el umbral de la nota
   dicho con «al menos / at least» no se leía: caía fuera del
   conjunto. Las curas: el conjunto declara su frontera con las
   listas cerradas de L02 cuando el lugar o el método nombrado
   no está en el diario, y el umbral acepta la frase entera.
   Esta valla clava los especímenes sobre el piso de canon.
   ════════════════════════════════════════════════════════════════════ */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { journalFor, TODAY } = await import("./regla50-2/piso");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const P = journalFor("P");
const ask = (qtext: string, lang: "es" | "en") => askVelaLogic(qtext, P, lang, TODAY);

const beach = ask("¿Cuántas sesiones hubo en la playa?", "es");
check("el lugar fuera del diario es frontera del conjunto", beach.family === "L03" && beach.status === "frontier", `${beach.family}/${beach.status}`);
const beachEn = ask("How many sessions were there at the beach?", "en");
check("the place outside the journal frontiers in English too", beachEn.family === "L03" && beachEn.status === "frontier", `${beachEn.family}/${beachEn.status}`);
const compound = ask("¿Cuántas sesiones hay con Marta Inventada en la playa?", "es");
check("el compuesto con persona conocida también declara su frontera", compound.family === "L03" && compound.status === "frontier", `${compound.family}/${compound.status}`);
const method = ask("¿Cuántas sesiones fueron con diafragma?", "es");
check("el método fuera del catálogo es frontera del conjunto", method.family === "L03" && method.status === "frontier", `${method.family}/${method.status}`);
const least = ask("¿Cuántas sesiones tienen una nota general de al menos 5?", "es");
check("el umbral con «al menos» se lee en el conjunto", least.family === "L03" && least.status === "answer" && least.text.includes("7"), `${least.family}/${least.status} :: ${least.text.slice(0, 70)}`);
const leastEn = ask("How many sessions have an overall rating of at least 5?", "en");
check("the «at least» threshold reads in English too", leastEn.family === "L03" && leastEn.status === "answer" && leastEn.text.includes("7"), `${leastEn.family}/${leastEn.status}`);
const total = ask("¿Cuántas sesiones hay en total?", "es");
check("el total llano sigue siendo del inventario", total.family === "L01" && total.status === "answer" && total.text.includes("16"), `${total.family}/${total.status}`);
const absence = ask("¿Cuántas sesiones hay sin método anotado?", "es");
check("la ausencia del método sigue siendo del inventario", absence.family === "L01" && absence.status === "answer" && absence.text.includes("10"), `${absence.family}/${absence.status}`);

console.log(`wave51-filtro-que-no-acierta: ${breaks} breaks / ${holds} holds`);
if (breaks) process.exit(1);
