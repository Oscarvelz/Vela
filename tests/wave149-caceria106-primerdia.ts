/* wave149 — cacería 106: el primer día sin puertas falsas. */
import { socialReply } from "../src/lib/vela/advisor-self";
import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks = 0; let total = 0;
function check(name: string, ok: boolean, detail = "") { total++; if (!ok) { breaks++; console.log(`✗ ${name}${detail ? `: ${detail}` : ""}`); } }
const NOW = new Date(2026, 11, 10, 12);
for (const kind of ["greeting", "boredom", "dependent"] as const) {
  const es = socialReply(kind, "es", null, NOW, undefined, "", true);
  const en = socialReply(kind, "en", null, NOW, undefined, "", true);
  check(`${kind} vacío ES`, /todavía no hay/.test(es) && /Ajustes/.test(es) && !/lo último guardado|historia que vuelve|fecha próxima, un patrón/.test(es), es);
  check(`${kind} vacío EN`, /no sessions, dates or stories/.test(en) && /Settings/.test(en), en);
  check(`${kind} con nombre no empuja Ajustes`, !/Ajustes puedes poner/.test(socialReply(kind, "es", "Yo Inventado", NOW, undefined, "", true)));
}
check("diario con historia conserva puertas", /historia|fecha/.test(socialReply("boredom", "es", null, NOW)));
const J = structuredClone(P); J.profile.displayName = "";
const a = askVelaLogic("¿Quién soy en este diario?", J, "es", TODAY);
check("sin nombre ofrece Ajustes", /Ajustes/.test(a.text), a.text.slice(0, 160));
console.log(`wave149-caceria106-primerdia: ${breaks}/${total}`);
