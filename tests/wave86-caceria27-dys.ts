/* wave86 — la cacería 27: la reparación traía «week» y
 * «weeks» y no el día; «quiet dys» caía en la frontera
 * contra la respuesta de su gemela. Datos falsos. */
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P } from "./regla50-2/piso";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}

{
  const a = askVelaLogic("How many quiet days do I have?", P, "en", "2026-12-04");
  const b = askVelaLogic("how many quiet dys do I have?", P, "en", "2026-12-04");
  check("dys contesta como su gemela", b.status === "answer" && b.text === a.text, `${b.family}/${b.status}`);
  const c = askVelaLogic("¿Cuántos días quietos llevo?", P, "es", "2026-12-04");
  check("quietos sigue contestando", c.status === "answer", `${c.family}/${c.status}`);
  const d = askVelaLogic("What day was my last session?", P, "en", "2026-12-04");
  check("day limpio no se reescribe", d.status === "answer", `${d.family}/${d.status}`);
}

console.log(`wave86-caceria27-dys: ${breaks}/3`);
