/* WAVE268 — LA ONTOLOGÍA DEL ASESOR (rama asesor/ontologia-v1).
 *
 * La valla de la rama. Pinta lo que la rama sostiene:
 * - El centro no se cae: un diario en solitario (la puerta de carga
 *   no le da lista de personas) contesta; antes, desde la 2.2.262, toda
 *   pregunta lanzaba «j.people.map».
 * - El encuentro sin título que la puerta de carga crea para cada
 *   sesión suelta no secuestra la pregunta, y se nombra por su fecha.
 * - El catálogo real (Bedroom, Car, Lotus, Doggy…) se oye por sus
 *   sinónimos de la calle y se imprime en español.
 * - El banco de la ontología y sus dos bancos ciegos no bajan de lo
 *   medido al cerrar la rama: 896/904, 192/192 y 168/168, con cero
 *   «mal» y cero «cae».
 * Datos falsos. Nada real. */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { V, VS, TODAY, journalFor } = await import("./ontologia-asesor/piso-ontologia");
const { correr } = await import("./ontologia-asesor/corredor-ontologia");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

/* ---- el centro ---- */
check("el diario en solitario llega sin lista de personas", VS.people === undefined);
let crashed = "";
try { askVelaLogic("¿Cuántas veces con Noa?", VS, "es", TODAY); } catch (e) { crashed = String(e); }
check("el diario en solitario no se cae", crashed === "", crashed);
const solo = askVelaLogic("¿Cuántas veces con Noa?", journalFor("VS", "es"), "es", TODAY);
check("y contesta con su cifra", solo.status === "answer" && /\b3\b/.test(solo.text), solo.text.slice(0, 120));

/* ---- el encuentro sin título ---- */
check("la puerta de carga crea encuentros sin título", V.encounters.some((e) => !e.title));
const enc = askVelaLogic("¿Cuántas sesiones hubo en octubre?", journalFor("V", "es"), "es", TODAY);
check("el encuentro sin título no secuestra la cuenta", enc.status === "answer" && /\b3\b/.test(enc.text) && !/del encuentro \./.test(enc.text), enc.text.slice(0, 120));
const nov = askVelaLogic("¿Cuántos encuentros hubo en noviembre?", journalFor("V", "es"), "es", TODAY);
check("el encuentro sin título se nombra por su fecha", /sin nombre del/.test(nov.text) && !/«»|: ,/.test(nov.text), nov.text.slice(0, 160));

/* ---- el catálogo real ---- */
const cama = askVelaLogic("cuántas veces lo hicimos en la cama", journalFor("V", "es"), "es", TODAY);
check("«la cama» es el dormitorio guardado", cama.status === "answer" && /\b6\b/.test(cama.text), cama.text.slice(0, 120));
const donde = askVelaLogic("dónde fue la última sesión", journalFor("V", "es"), "es", TODAY);
check("el lugar guardado se imprime en español", /coche/.test(donde.text) && !/\bCar\b/.test(donde.text), donde.text.slice(0, 120));

/* ---- los bancos ---- */
type R = { veredicto: string };
const cuenta = (rs: R[]) => ({ bien: rs.filter((r) => r.veredicto === "bien").length, mal: rs.filter((r) => r.veredicto === "mal").length, cae: rs.filter((r) => r.veredicto === "cae").length, total: rs.length });
const b0 = cuenta(correr());
check(`banco de la ontología: ${b0.bien}/${b0.total}, mal ${b0.mal}, cae ${b0.cae}`, b0.bien >= 896 && b0.mal === 0 && b0.cae === 0);
const b1 = cuenta(correr(1));
check(`primer banco ciego: ${b1.bien}/${b1.total}`, b1.bien === b1.total);
const b2 = cuenta(correr(2));
check(`segundo banco ciego: ${b2.bien}/${b2.total}`, b2.bien === b2.total);

console.log(`WAVE268-ONTOLOGIA-ASESOR: ${breaks} break(s), ${holds} hold(s)`);
if (breaks) process.exitCode = 1;
