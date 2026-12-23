/* WAVE270 — LA ONTOLOGÍA DEL ASESOR (rama asesor/ontologia-v1).
 *
 * Valla del constructor, no examen: la escribe quien construye, y la
 * prueba de verdad es el banco ciego 3 de la casa. Nació como wave268;
 * main 2.2.299 trajo su propia wave268 y wave269, y esta pasó a 270.
 *
 * La valla de la rama. Pinta lo que la rama sostiene:
 * - El centro no se cae: un diario en solitario (la puerta de carga
 *   no le da lista de personas) contesta; antes, desde la 2.2.262, toda
 *   pregunta lanzaba «j.people.map».
 * - El encuentro sin título que la puerta de carga crea para cada
 *   sesión suelta no secuestra la pregunta, y se nombra por su tramo y
 *   su persona («el encuentro del 2 al 3 de octubre con Iker»), nunca
 *   con un título inventado (paquete 2, ley de Oscar 2026-12-22).
 * - El catálogo real (Bedroom, Car, Lotus, Doggy…) se oye por sus
 *   sinónimos de la calle y se imprime en español.
 * - Paquete 2: métodos completos (DIU, implante, marcha atrás), «en
 *   casa» con la ley corregida, la fase tranquila con la lútea como su
 *   tramo, fragmentos de cuenta desnudos (nombre guardado → su resumen,
 *   no guardado → su ausencia).
 * - El banco de la ontología, sus dos bancos ciegos, el banco del
 *   paquete 2 y su banco ciego no bajan de lo medido al cerrar la rama:
 *   904/904, 192/192, 168/168, 350/350 y 246/246, con cero «mal» y
 *   cero «cae».
 * Datos falsos. Nada real. */
process.on("unhandledRejection", () => undefined);
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");
const { V, VS, TODAY, journalFor } = await import("./ontologia-asesor/piso-ontologia");
const { correr } = await import("./ontologia-asesor/corredor-ontologia");
const { W, WS } = await import("./ontologia-asesor/piso-paquete2");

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
check("el encuentro sin título se nombra por su tramo y su persona", /encuentro del \d+ (al \d+ )?de [a-z]+ con /.test(nov.text) && !/sin nombre|«»|: ,|«\u0001/.test(nov.text), nov.text.slice(0, 160));

/* ---- el catálogo real ---- */
const cama = askVelaLogic("cuántas veces lo hicimos en la cama", journalFor("V", "es"), "es", TODAY);
check("«la cama» es el dormitorio guardado", cama.status === "answer" && /\b6\b/.test(cama.text), cama.text.slice(0, 120));
const donde = askVelaLogic("dónde fue la última sesión", journalFor("V", "es"), "es", TODAY);
check("el lugar guardado se imprime en español", /coche/.test(donde.text) && !/\bCar\b/.test(donde.text), donde.text.slice(0, 120));

/* ---- los bancos ---- */
type R = { veredicto: string };
const cuenta = (rs: R[]) => ({ bien: rs.filter((r) => r.veredicto === "bien").length, mal: rs.filter((r) => r.veredicto === "mal").length, cae: rs.filter((r) => r.veredicto === "cae").length, total: rs.length });
const b0 = cuenta(correr());
check(`banco de la ontología: ${b0.bien}/${b0.total}, mal ${b0.mal}, cae ${b0.cae}`, b0.bien >= 904 && b0.mal === 0 && b0.cae === 0);
const b1 = cuenta(correr(1));
check(`primer banco ciego: ${b1.bien}/${b1.total}`, b1.bien === b1.total);
const b2 = cuenta(correr(2));
check(`segundo banco ciego: ${b2.bien}/${b2.total}`, b2.bien === b2.total);

const b3 = cuenta(correr("p2"));
check(`banco del paquete 2: ${b3.bien}/${b3.total}`, b3.bien === b3.total);
const b4 = cuenta(correr("p2c"));
check(`banco ciego del paquete 2: ${b4.bien}/${b4.total}`, b4.bien === b4.total);

/* ---- paquete 2, por mecanismo ---- */
const askW = (q: string, lang: "es" | "en" = "es", jj = W) => askVelaLogic(q, { ...jj, settings: { ...jj.settings, language: lang } }, lang, TODAY);
let r = askW("¿cuántas veces con DIU?");
check("el DIU se cuenta como el condón", r.status === "answer" && /\b4\b/.test(r.text) && /DIU/.test(r.text), r.text.slice(0, 120));
r = askW("cuándo fue la última vez con marcha atrás");
check("la última vez con marcha atrás filtra por el método", /6 dic/.test(r.text), r.text.slice(0, 120));
r = askW("how many times with the implant?", "en");
check("the implant counts in English", /\b3\b/.test(r.text), r.text.slice(0, 120));
r = askW("¿cuántas veces en casa?");
check("en casa: Bedroom, Living room, Shower, Hotel y el lugar casa", /\b8\b/.test(r.text), r.text.slice(0, 120));
r = askW("how many times away from home?", "en", WS);
check("away from home is the rest, solo diary too", /\b4\b/.test(r.text), r.text.slice(0, 120));
r = askW("¿está en la fase lútea?");
check("la fase se nombra tranquila y la lútea es su tramo", /tranquila/.test(r.text) && /tramo l[uú]teo/.test(r.text) && /^S[ií]/.test(r.text), r.text.slice(0, 160));
r = askW("¿cuántas sesiones con Marta en la fase lútea?");
check("la lútea cuenta solo su tramo, no la tranquila entera", /\b3\b/.test(r.text), r.text.slice(0, 120));
r = askW("¿y con Iker?");
check("fragmento con nombre guardado: su resumen", /Iker Prueba/.test(r.text) && /\b4\b/.test(r.text), r.text.slice(0, 120));
r = askW("con Rosa?");
check("fragmento con nombre no guardado: su ausencia, no la frontera genérica", /Rosa/.test(r.text) && !/fuera del espacio/.test(r.text), r.text.slice(0, 120));
r = askW("¿y en octubre?");
check("fragmento de mes: la cuenta de ese mes", /\b4\b/.test(r.text) && /octubre/.test(r.text), r.text.slice(0, 120));
r = askW("¿cuántas sesiones trae el encuentro Luna de miel?");
check("un título que no existe no casa con el encuentro sin título", r.status !== "answer" && !/\u0001/.test(r.text), r.text.slice(0, 120));

console.log(`WAVE270-ONTOLOGIA-ASESOR: ${breaks} break(s), ${holds} hold(s)`);
if (breaks) process.exitCode = 1;
