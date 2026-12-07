/* wave73 — la cacería 13: la cara de tiempo en su marco
 * «hace»/«ago» servía el total (la 2.2.97 reparó las
 * portadoras, no el marco), y la entrada resuelve el nombre
 * deformado en minúscula contra su cartera. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P as P1 } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const run = (q: string, lang: "es" | "en" = "es") => askVelaLogic(q, P1 as never, lang, "2026-11-29");

{
  const a = run("¿cuántas sesiones tuve hase dos semanas?");
  check("hase contesta su ventana", a.family === "L04" && a.text.includes("hubo 2 sesiones"), `${a.family} ${a.text.slice(0, 50)}`);
  const b = run("how many sessions did I have two weks ago?", "en");
  check("weks answers its window", b.family === "L04" && b.text.includes("there were 2 sessions"), `${b.family} ${b.text.slice(0, 50)}`);
  const ROSTER = ["Alejandra Simulada", "Camila Simulada", "Daniela Ficticia", "Fernanda Inventada", "Gabriela Ficticia", "Marina Simulada", "Natalia Simulada", "Paola Inventada", "Renata Ficticia", "Sofía Inventada", "Valentina Ficticia", "Valeria Inventada"];
  const now = new Date("2026-12-04T12:00:00");
  const out = parseBatch("hoy con mariba en un otel", now, { partners: ROSTER, customPlaces: [] } as never);
  check("la entrada resuelve mariba contra su cartera", out.length === 1 && out[0].partnerName === "Marina Simulada", JSON.stringify(out.map((e) => e.partnerName)));
}

console.log(`wave73-caceria13-marco-hace: ${breaks}/3`);
