/* wave269 — El resguardo del diario (2.2.299).
   La puerta de carga deja fuera los campos vacíos (store.ts):
   people, proposals, quietDays y pregnancyTests llegan AUSENTES
   en un diario que no los tiene, y cycles puede faltar en un
   diario armado fuera de la app. Antes de esta ola, un diario en
   solitario cargado por la propia app dejaba al Asesor sin
   respuesta en TODA pregunta (j.people.map sin resguardo, líneas
   456 y 1453; j.settings.cycles.length en el censo). La cura vive
   en la puerta del motor: la ausencia se lee como lista vacía.
   Esta cerca fija la forma exacta que la app entrega y el censo
   intacto sobre el diario completo. */
import { P, TODAY } from "./regla50-2/piso";
import type { Journal } from "../src/lib/vela/types";

let n = 0;
let b = 0;
const c = (name: string, ok: boolean, extra = "") => {
  n += 1;
  if (!ok) {
    b += 1;
    console.log(`BREAK ${name} ${extra}`);
  }
};

const { askVelaLogic } = await import("../src/lib/vela/logic-chat");

type R = { ok: boolean; status: string; text: string };
const ask = (q: string, j: Journal, lang: "es" | "en" = "es"): R => {
  try {
    const a = askVelaLogic(q, j, lang, TODAY);
    return { ok: true, status: a.status, text: a.text };
  } catch (e) {
    return { ok: false, status: "error", text: e instanceof Error ? e.message : String(e) };
  }
};

/* La forma exacta de la app: diario en solitario, sin personas,
   sin propuestas, sin silencios y sin pruebas guardadas: los
   cuatro campos ausentes, no vacíos. */
const soloApp = {
  ...P,
  partners: [],
  people: undefined,
  proposals: undefined,
  quietDays: undefined,
  pregnancyTests: undefined,
  sessions: P.sessions.map((x) => ({ ...x, partnerName: "" })),
} as unknown as Journal;

const preguntas: Array<[string, "es" | "en"]> = [
  ["¿Cuántas sesiones hay?", "es"],
  ["¿Cuándo fue lo último?", "es"],
  ["¿Y la primera vez?", "es"],
  ["¿Cuántos días de silencio hay?", "es"],
  ["¿Cuántas pruebas de embarazo hay?", "es"],
  ["¿Cuándo es mi cumpleaños?", "es"],
  ["¿Cuántas sesiones hubo en noviembre?", "es"],
  ["How many sessions are there?", "en"],
  ["When was the last one?", "en"],
];
for (const [q, lang] of preguntas) {
  const r = ask(q, soloApp, lang);
  c(`solitario de la app no cae: ${q}`, r.ok, r.text.slice(0, 60));
}
c("el censo del solitario responde", ask("¿Cuántas sesiones hay?", soloApp).status === "answer");
c(
  "el censo del solitario cuenta sus sesiones",
  ask("¿Cuántas sesiones hay?", soloApp).text.includes("16"),
);

/* El diario sin el campo cycles: el censo y el ciclo no caen. */
const sinCycles = {
  ...P,
  settings: { ...P.settings, cycles: undefined },
} as unknown as Journal;
c("sin cycles no cae el censo", ask("¿Cuántas sesiones hay?", sinCycles).ok);
c("sin cycles no cae el ciclo", ask("¿En qué día del ciclo está Marta?", sinCycles).ok);
c(
  "sin cycles el censo sigue contando",
  ask("¿Cuántas sesiones hay?", sinCycles).text.includes("16"),
);

/* El diario completo no cambia: el censo dice lo mismo de siempre. */
const censo = ask("¿Cuántas sesiones hay?", P);
c("el censo completo responde", censo.status === "answer");
c(
  "el censo completo intacto",
  censo.text.includes("16") && censo.text.includes("3 encuentros") && censo.text.includes("3 seguidores"),
  censo.text.slice(0, 80),
);

console.log(`wave269-resguardo-diario: ${b}/${n}`);
if (b > 0) process.exit(1);
