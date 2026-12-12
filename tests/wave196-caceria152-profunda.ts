/* wave196 — cacería 152 (profunda sobre la 229, reproducida sobre
   la 231): 8 de 12. Dos robos y dos muertes, un solo mecanismo por
   cara: el censo de clases vacías se disparaba con la palabra
   «vacíos/empty» sin marco de dato y robaba «llegamos vacíos» en
   las dos lenguas; y «¿y si esto ya no vuelve?» moría en la
   frontera porque la red de trato no oía la voz de pareja ni el
   miedo a que algo no vuelva. La cura estrecha el censo (clase
   nombrada, la palabra de las clases, el diario o la forma de la
   pregunta) y la red aprende «nos/nosotros/we/us» y el no-volver
   sin clase guardada. Vecinos: el censo preguntado sigue censo y
   el conteo sigue conteo. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0, total = 0;
function check(n: string, ok: boolean, d = "") { total++; if (!ok) { breaks++; console.log(`✗ ${n}${d ? `: ${d}` : ""}`); } }
const J = structuredClone(P); J.profile.displayName = "Yo Inventado";
const ask = (q: string, lang: "es" | "en") => askVelaLogic(q, { ...J, settings: { ...J.settings, language: lang } }, lang, TODAY);

const heard: [string, "es" | "en"][] = [
  ["No es que no nos queramos, es que llegamos vacíos.", "es"],
  ["It is not that we do not love each other, we arrive empty.", "en"],
  ["¿Y si esto ya no vuelve?", "es"],
  ["What if this never comes back?", "en"],
  ["A veces el silencio es cariño también.", "es"],
  ["Quiero querer, pero no me sale.", "es"],
  ["Ella duerme y yo miro el techo.", "es"],
  ["Hoy nos reímos como antes.", "es"],
];
for (const [q, lang] of heard) {
  const a = ask(q, lang);
  check(q, a.family === "L13" && a.status === "answer" && !/Ninguna clase|No class is empty|fuera del espacio|outside the space/.test(a.text), `${a.family}/${a.status} :: ${a.text.slice(0, 140)}`);
}
/* Vecinos del censo: preguntado con su marco, sigue siendo censo. */
for (const [q, lang] of [["¿Qué clases están vacías?", "es"], ["Which classes are empty?", "en"], ["¿Qué está vacío?", "es"]] as [string, "es" | "en"][]) {
  const a = ask(q, lang);
  check(q, a.family === "L01" && a.status === "answer" && /clase|class/.test(a.text), `${a.family}/${a.status} :: ${a.text.slice(0, 140)}`);
}
let a = ask("¿Cuántas sesiones hay?", "es");
check("conteo vecino", a.family === "L01" && /16/.test(a.text), a.text.slice(0, 140));
console.log(`wave196-caceria152-profunda: ${breaks}/${total}`);
