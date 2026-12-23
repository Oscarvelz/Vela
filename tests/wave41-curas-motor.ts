/* WAVE41 — THE ENGINE'S TWO CURES (2.2.65).
 *
 * Canon reported two defects with specimens when the Advisor's
 * door was verified rendered (2.2.64); the Asesor-Vela line cured
 * both in logic-chat.ts and delivered the file, with canon's two
 * type cures already applied — TSC read 0 on the integrated tree
 * before anything else. The diff against 2.2.63's file is 28
 * lines, all inside the claimed families. Canon's full gate then
 * caught a THIRD defect inside the cure itself: the new time arm
 * opened on the bare needle "time" and routed the census's EN
 * center form "When was the last time?" to the time reading (a
 * time-only answer, or a "no time stored" frontier on sessions
 * without one). The line cured the routing the same day — the
 * arm now opens only before a time question — and the file that
 * stands in canon is sha256 66bf59287828e2b8…. This fence pins
 * all three specimens and their controls:
 * - The L02 long form composes only what is stored: no place, no
 *   «en ,»; with a place, the place still prints. The same empty
 *   slot family: a place asked of a session without one is an
 *   honest frontier; the place ranking never counts the empty.
 * - The day-part frontier's needle list is complete in both
 *   languages: «por la mañana» and its kin fall in L02/frontier,
 *   as the absorption acta's doctrine settles.
 * Canon-side verification at integration: banks l01–l05 70/70
 * each with zero falls; the V1 crossing identical to 2.2.63's
 * canon run (68/70 + 26/28 = 94/98). Fake data only. */
process.on("unhandledRejection", () => undefined);
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const { askVelaLogic } = await import("../src/lib/vela/logic-chat");

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}

const src = readFileSync("src/lib/vela/logic-chat.ts");
check("the delivered engine stands in canon, byte for byte",
  createHash("sha256").update(src).digest("hex").startsWith("4bde0a6daea2506f"));
/* Sucesión asentada: el pin de arriba nació con la entrega de la
 * 2.2.65 (66bf59287828e2b8…). La 2.2.68 (Regla de los 50, segunda
 * corrida, tanda 1) lo movió a 13daeabcc847351b, la 2.2.69
 * (tanda 2) a d190980619c00bb9, la 2.2.70 (tanda 3) a
 * 9411cdc475d8a2e8, la 2.2.71 (tanda 4) a 503401e2785cd04b, la
 * 2.2.72 (tanda 5) a 3d1932924cfd052d, la 2.2.73 (tanda 6) a
 * 37ebb289288bcef1, la 2.2.74 (el lugar vacío) a
 * 7089d6069cbfdf44, la 2.2.75 (el filtro que no acierta) a
 * cc8cbedb311d6ae5, la 2.2.77 (la ventana parcial de la
 * cacería, clase A) a 308b696d67aecb71, y la 2.2.78 (la
 * sesión por su día y la negación, clase J) a
 * 1f31a89b3bc0abfbe, y la 2.2.79 (la medida nombrada de la
 * cacería, clase I) a 823c72a0da87506ff, y la 2.2.81 (la
 * tarjeta imán, lo negado desde la casa equivocada y el
 * tramo quieto,  clases C, D y H) a 179d2dfb7f270ade, y la
 * 2.2.82 (el alcance cruzado de las comparaciones y la nota
 * más alta de las dos voces, residuos de la clase I) a
 * 9ea482eb4a70e7c3, y la 2.2.83 (los nombres de la calle de
 * las voces, el texto, los ajustes y el Manual, clases E, F
 * y G, con la positiva de alguna vez y el cumpleaños que
 * llega primero) a 353762f658c8147a, y la 2.2.84 (la clase
 * mayor de la cacería 4: «llamas» como verbo no es el estilo
 * de llamas, y la pregunta por el nombre no se contesta con
 * la escala) a 9a3e3a26b23a5f11, y la 2.2.85 (la puerta del
 * Manual en voz corriente de la cacería 4: el asunto de un
 * tema invoca su lectura cuando la pregunta es de tema, y
 * las definiciones no las roba la tarjeta de hoy) a
 * c7f7ecc229b4205b, y la 2.2.86 (la conversación con memoria
 * de la cacería 4: la conjunción no mata la forma dependiente
 * con dato, «van» cuenta, y la exclusión directa se deriva
 * de lo guardado mientras la contrafactual guarda su
 * frontera) a d64c2dd43036f929, y la 2.2.87 (la capacidad y
 * el propósito no son el estado: verificado por la línea
 * sobre su diario sin marcas y sin archivados, donde la
 * ausencia contestaba por el Manual) a 4172baa70e3fedb2, y
 * la 2.2.88 (los robos de la cacería 5: la orden dicha al
 * chat llega a la doctrina de acción con los verbos de
 * escribir y corregir, el aviso llega a su ninguna, «test»
 * entra por palabra y no roba «contestar», la comparación
 * cede el gobierno compartido y el cambio del programa, las
 * novedades invocan como familia, y el PIN se separa en
 * propósito, existencia y valor) a b8576b4a21dcbbe0, y la
 * 2.2.89 (la cacería 6 en el chat: el conteo de veces cede
 * las pruebas a L11 y su conteo dicho, la puerta del Manual
 * cede la localización de un texto a L16 y su brazo nuevo de
 * la nota por asunto, y «¿me vino hoy?» gana su lector contra
 * los inicios) a 1cc50430b3b67608, y la 2.2.92 (la cacería 7:
 * la pregunta plegada repara las deformaciones del dictado
 * sobre las palabras ruta, la pregunta cortada en el
 * determinante desnudo cae en su frontera, y el nombre de la
 * pareja guardada gana su lector en L13) a e0df963074c08b5f,
 * y la 2.2.93 (la cacería 8: la reparación aprende la ll en
 * y y la j en h, y el verbo «llama» entra en su lista, para
 * que la puerta del nombre oiga también con ruido) a
 * 1f7e7febc56efe56, y la 2.2.94 (la cacería 9: el alcance
 * nombrado que no se lee ya no se ensancha en silencio: el
 * nombre en minúscula recibe la frontera del nombre y la
 * palabra de alcance no leída nombra la suya, y «setiembre»
 * entra en el lector del calendario) a 9a855930aee812a2, y
 * la 2.2.95 (la cacería 10: la guardia del alcance cubre el
 * marco con artículo o posesivo, y la puerta del nombre en
 * inglés oye sin apóstrofos y en su forma «called») a
 * ca50e4da57c9bda8, y la 2.2.96 (la cacería 11: los
 * ordinales entran en la lista de la reparación, y la
 * guardia del alcance cubre la cara de campo tras «sin») a
 * 8cedb6b52208b32f, y la 2.2.97 (la cacería 12: las
 * portadoras de tiempo entran en la reparación con la y
 * dicha ll, y el conteo sin protección gana su lector) a
 * 887dafb3ffb08d31, y la 2.2.98 (la cacería 13: el marco
 * «hace»/«ago» entra en la reparación con los plurales de
 * la ventana) a 18f0f79d6a4b0a86, y la 2.2.99 (la cacería
 * 14: la reparación junta el «ago» que el dictado parte en
 * dos tras la unidad de tiempo) a a419c1a0393e2348, y la
 * 2.2.106 (la cacería 21: la guardia del campo no leído en
 * L02 — el resumen ya no secuestra la pregunta por el
 * campo deformado) a 7ce885fcf9b6ef3e, y la 2.2.109 (la
 * cacería 24: el brazo de las capacidades aprende la forma
 * nombrada de su pregunta del propósito, con su verbo y su
 * nombre deformados) a 3bb1074e96785078, y la 2.2.111 (la
 * cacería 27: «day» y «days» entran en las palabras de
 * ruta de la reparación, que traía la semana y no el día)
 * a 2b238234f065c74d, y la 2.2.112 (la cacería 28: las
 * grafías de la calle de los días quietos como agujas de
 * su puerta, y «encounter/encounters» como palabras de
 * ruta) a 39f44f6615c98c51, y la 2.2.113 (la cacería 29:
 * «regla/reglas» y «period/periods» como palabras de ruta,
 * que la puerta del ciclo se lee por el nombre) a
 * 2a6474784dd29d2c, y la 2.2.115 (la cacería 31: «blokeo»
 * en las palabras del tema del bloqueo y en las agujas
 * del ajuste) a e5a431054e768d1d, y la 2.2.117 (la
 * cacería 33: «promedio», «average», «mejor» y «best»
 * entre las palabras de ruta) a 4ff9885e4eff5a33, y la
 * 2.2.118 (la cacería 34: «worst» y la familia de
 * «archivado» entre las palabras de ruta, «pehor» como
 * aguja de su puerta, y «archivada» y «archive» en la
 * lista de palabras comunes que la reparación no toca)
 * a 1d469b1887d6fccc, y la 2.2.119 (la cacería 35: las
 * guardias del alcance leen también el marco «at») a
 * e44bc27ef3ff8b2c, y la 2.2.120 (la cacería 36: la
 * guardia de campo lee también tras «con un» y
 * «with a», con la nota escrita entre sus palabras
 * conocidas) a 3227811082ebc507, y la 2.2.121 (la
 * cacería 40: el tema de las copias gana los tallos
 * «espor» y «expor», y la guardia de acciones el
 * segundo) a a15a06c3f338e6cf, y la 2.2.122 (la
 * cacería 41: «serch» en el tema de buscar e
 * «istoria» y «stori» en la puerta de las historias;
 * el tema del Manual no los lleva, porque «istoria»
 * vive dentro de «historial» y le robaba su pregunta
 * al tema de buscar) a b500a704e83bef24, y la 2.2.123
 * (la cacería 42: el tema de las rondas gana «rondaz»
 * y «runds») a 4f8c9416318a1b0b, y la 2.2.124 (la
 * cacería 43: el tema de las decisiones gana
 * «desiciones» y «decitions») a f2e9f833635b8502, y
 * la 2.2.125 (la cacería 44: la forma de empezar gana
 * sus agujas deformadas en la puerta y en el brazo, y
 * el tema del lector gana «bach reader») a
 * 93f70a9a3f013000, y la 2.2.126 (la cacería 45: el
 * tema de la puerta sin conexión gana «conection» y
 * la invocación del Manual lee también «manul») a
 * 91cb097971a8dbcc, y la 2.2.127 (la cacería 46: el
 * tema de fuera del patrón gana «fuera del patrn» y
 * «patrn») a 14f9da45cb24e1d2, y la 2.2.128 (la
 * cacería 47: el tema de cómo lee gana la frase
 * «como le») a 6fc1e22d680464cb, y la 2.2.129 (la
 * cacería 48: la puerta de las dos voces lee «dos
 * boses» y «two voises», y el tema de tu frase lee
 * «a salbo») a d7107bf050a84c25, y la 2.2.130 (la
 * cacería 49: el tema del asesor gana «acesor» y la
 * puerta del modo pareja lee el tallo «actib») a
 * acd423d658f0cf0d, y la 2.2.131 (la cacería 50: el
 * tema de un ciclo por persona gana «barios» y la
 * puerta de las voces lee «su bos» y «her voise») a
 * ee41ffeb38c8fee3, y la 2.2.132 (la cacería 53: el
 * conteo de veces lee «cuantas beses» y «how many
 * tims» en su brazo y en la puerta de su lector, y la
 * guarda de no interpretación lee «dise la nota») a
 * 5b991cf9b99ff798, y la 2.2.133 (la cacería 55: la
 * puerta de la llegada lee «me bino» y «le bino», y su
 * día lee «tday») a 1255d1124835c28d, y la 2.2.134 (la
 * cacería 56: la puerta de la última lee la frase
 * «last sesion») a 85e691de077ba719, y la 2.2.135 (la
 * cacería 57: la guardia del alcance enmarcado conoce
 * «diaro» y «jurnal» como el diario mismo) a
 * 7677e10fd1cf2d25, y la 2.2.136 (la cacería 59: la
 * clase de las sesiones del conteo lee «sesions») a
 * 3370114437e2f14b, y la 2.2.137 (la cacería 61: el
 * brazo de embarazo lee los tallos «positib»,
 * «negatib», «positv» y «negatv») a
 * eae61e893252ad56, y la 2.2.138 (la cacería 63: la
 * puerta del ciclo conoce «cicle» entre sus palabras)
 * a 9b76d1f6ed665e73, y la 2.2.145 (la cacería 73: el
 * brazo de la hora lee «ora» y su guardia de cesión
 * también) a 115612948b008236, y la 2.2.147 (la
 * cacería 77: la autoría del libro compartido se lee
 * como autoría, con sus cesiones en L04 y L06) a
 * 0e4cd451930a8948, y la 2.2.148 (la cacería 78: la
 * autoría lee su ventana y las notas de ella, y lo
 * propio entero, cediendo el dial de una sesión
 * nombrada a su puerta) a 59fdd23b0135cfc9, y la
 * 2.2.149 (la cacería 79: la sesión compartida se
 * lee con sus dos voces, el sobre-mí se lee en sus
 * textos y su primera sesión se distingue de su
 * primera voz) a 1acd89a42054bb21, y la 2.2.150 (la
 * cacería 80: la comparación de las dos manos y la
 * autoría de los encuentros) a 658faa7507dc31e9, y
 * la 2.2.151 (la cacería 81: el conteo de su voz con
 * la h de «ha» caída llega a su puerta) a
 * 7ed1f3bac04de2ec, y la 2.2.152 (la cacería 82: el
 * verbo y el conteo deformados y el nombre a un
 * paso, con su guarda de reclamación única) a
 * e1c5c573b1bd6bd0, y la 2.2.153 (la cacería 83: la
 * ventana sobre lo propio con su mes nombrado, la
 * atribución en su forma «de quién es», el dueño en
 * tercera persona y la ausencia por asunto, con
 * su guarda de lo propio ceñida a su forma sin la
 * o de tercera persona) a 47c0b54c4a235df3, y la
 * 2.2.154 (la cacería 84: las demás palabras de
 * cada familia llegan a la puerta, con la cesión
 * de las dos voces y las lecturas de su comentario,
 * su sitio, lo más viejo y lo más reciente) a
 * 2af048912509ab8e, y la 2.2.155 (la cacería 85:
 * el sustantivo «polvo» cuenta y señala la sesión,
 * y la última sesión en inglés se lee con las
 * formas de su familia) a d0b286a0a5e825de, y la
 * 2.2.156 (la cacería 86: el conteo de la
 * protección con sus palabras de la calle cuenta
 * su campo y no el diario, la última nombra su
 * método o su ausencia, y las estrellas de una
 * sesión son su nota guardada y no el estilo) a
 * fc4f6bd31e18a8a3, y la 2.2.157 (la cacería 87:
 * la casa cuenta por su cuarto y su cama y el
 * hotel cuenta igual en inglés, el ciclo
 * contesta si ya bajó este mes y qué día empezó
 * la última regla, y la ventana fértil contesta
 * su sí o su no) a 3285ee592e168d19, y la
 * 2.2.158 (el día del ciclo en esas dos
 * respuestas nuevas se nombra con su campo
 * verdadero, sin el hueco que la verificación
 * de la línea cazó en la 2.2.157) a
 * 9fa32d5e18cd310d, y la 2.2.159 (la cacería
 * 88: los problemas cuentan lo que hubo con
 * sus palabras de todos los días y el catálogo
 * del chat trae el sangrado que la entrada sí
 * guarda, y los días quietos responden a sus
 * nombres corrientes y nombran su última
 * marca; su primera forma robó dos lecturas
 * ajenas y se estrechó dentro de la misma ola)
 * a ec6fb62a838b1fd2, y la 2.2.160 (la cacería
 * 89: el encuentro se lee con «citas»,
 * «salidas» y su par inglés en su conteo y en
 * su último, y la duración contesta su extremo
 * con «la vez que más tardó»; su puerta de
 * familia se estrechó dentro de la misma ola
 * para no robar el imperativo «cita la nota»)
 * a 3887fd1572e10041, y la 2.2.161 (la cacería
 * 90: las historias se leen con «recuerdos» y
 * su par inglés, su semana la lee su propio
 * lector y su última nombra la que resurgió;
 * el atraso se contesta contra el ciclo
 * guardado) a 173255a5fcbb2c20, la 2.2.162
 * (la cacería 91: el libro por sus otros
 * nombres y el archivo por los suyos) a
 * 6c89c1e9c5306b1c, y la 2.2.163 (la cacería
 * 92: «mi pareja» resuelve a la persona con
 * ese rol en el conteo del conjunto y en la
 * autoría, y lo guardado del dueño se
 * contesta como datos desde lo guardado) a
 * e61bcb816fb2ee47, y la 2.2.169 (la cacería
 * 99: la persona en su diario, nombre, trato,
 * origen, círculo, fechas, lo no sabido y el
 * registro en dos mitades) a f3df76c9abe0aedc,
 * y la 2.2.170 (la cacería 100: vista única,
 * apariencia y regreso honesto) a 72edf894d8065b2a,
 * y la 2.2.175 (la cacería 104: personas, people,
 * nombre y name en la ruta, transposiciones de un
 * paso y el nombre propio en primera persona) a
 * c141b19e83d11063, y la 2.2.232 (la cacería
 * 152: el censo de clases vacías exige marco de
 * dato y la red de trato oye la voz de pareja y
 * el miedo a que algo no vuelva) a
 * cd6baeffe6a28bc3, y la 2.2.233 (las cacerías
 * 153 y 154: la voz de pareja en las dos lenguas,
 * y en inglés el alcance de lugar, de mano y de
 * problema, con el tramo entre la primera y la
 * última sesión y el día de la nota propia) a
 * 49727eb9a9002a73 (vivo hasta la 2.2.297), la
 * 2.2.299 (la puerta de carga lee la ausencia de
 * personas, propuestas, días quietos, pruebas y
 * ciclos como lista vacía) a 1075f0f013d0d217, y la
 * rama asesor/ontologia-v1 rebasada sobre ella (el
 * encuentro sin título que no secuestra la pregunta
 * y se nombra por su tramo y su persona, la
 * reparación del registro, el catálogo real, los
 * promedios acotados por el tiempo, y el paquete 2:
 * métodos completos, «en casa» con la ley corregida,
 * la fase tranquila con su tramo lúteo y los
 * fragmentos de cuenta desnudos) a la huella de
 * arriba, y el paquete 3 de la misma rama (Relevo de
 * Duet: el encuentro sin título como referente, la
 * cuenta de encuentros con título, la sesión que se
 * lee por su encuentro y la existencia de encuentros
 * por persona o por lugar) a d5286eba614e215f, y el
 * paquete 4 de la misma rama (la posición cruzada con
 * persona, lugar o solitario, sus alias «otra
 * posición» y el 69 dicho en palabras, y la última vez
 * con una posición nombrada con su fecha larga) a
 * 96c3ce44191e0e85, y el paquete 5 de la misma rama
 * (el método cruzado, el «sin método» leído en sus dos
 * escrituras guardadas y la ausencia donde el diario
 * no guarda métodos) a 9db783f188bb6a06, y el
 * paquete 6 de la misma rama (el encuentro nombrado
 * por su título, el total de la persona y el fragmento
 * desnudo de lugar) a 5e94887910c1911d, y el paquete 7
 * de la misma rama (la casa: el lugar propio por su
 * nombre, las fechas de un lugar y el dictado fundido)
 * a 9ba347e1b313a18e, y el paquete 8 de la misma rama
 * (el resto del encuentro sin título: la existencia y el
 * fragmento con un solo referente, y las dos fechas) a
 * 8916d809ab2d5687, y el paquete 9 de la misma rama (la
 * fase: el tramo nombrado, la cuenta de la persona del
 * seguidor, la ausencia de quien no tiene seguidor, los
 * cruces y las fechas de una fase, la próxima regla y el
 * inicio del ciclo) a 5173cb996012a18c, y el paquete 10
 * de la misma rama (la fase, segunda vuelta: las ausencias
 * en su forma pedida, el reparto entero, la próxima regla
 * por «qué día», las fechas dentro de un mes, la fase
 * propia del dueño sin seguidor) a 0795f504ffb6de85, y el
 * paquete 11 de la misma rama (la fase, tercera vuelta: el
 * seguidor propio sin marca, las ausencias de fecha y de
 * sesión en la frontera, la corta con posesivo, el cruce con
 * la casa) a c2b75fddc1ea1059, y el paquete 12 de la
 * misma rama (la fase, cuarta vuelta: la primera persona por
 * «momento» y «point», el inicio por «dio inicio» y «get
 * started», el nombre tras «did» y tras «of», la mayor por
 * «highest», el cero del cruce de métodos con su cifra) a
 * a17c64efcd3d5257, y el paquete 13 de la misma rama (la
 * fase, vuelta solo contra la abstención: el comienzo por su
 * nombre, «pace» y «being» reparados, la puerta que oye
 * «baje») a 4bde0a6daea2506f; los especímenes de
 * abajo — el
 * comportamiento de las curas de la 2.2.65 — siguen siendo la
 * ley que esta valla guarda. */

const T0 = Date.UTC(2026, 0, 5, 12);
const mk = (id: string, date: string, partnerName: string, at: number, place = "", overall = 4) => ({
  id, date, time: "21:00", partnerName, count: 1, durationMins: 30, place, positions: [], contraception: [], problems: [],
  intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall, notes: "", createdAt: at, updatedAt: at,
});
const base: any = {
  profile: { displayName: "Tester" }, settings: { cycles: [{ id: "c1", starts: [] }], cycle: { starts: [] } },
  partners: ["Ana", "Lucía"], encounters: [], people: [], proposals: [], quietDays: [], pregnancyTests: [], updatedAt: T0,
};
const noPlace = { ...base, sessions: [mk("s1", "2026-10-05", "Ana", T0), mk("s5", "2026-11-23", "Ana", T0 + 4)] };
const withPlace = { ...base, sessions: [mk("s1", "2026-10-05", "Ana", T0, "Cabin"), mk("s5", "2026-11-23", "Ana", T0 + 4, "Hotel", 5)] };

const a1 = askVelaLogic("¿Cómo fue la sesión del 23 de noviembre?", noPlace, "es", "2026-11-27");
check("specimen 1: no empty place slot in the long form",
  a1.status === "answer" && a1.text.includes("fue con Ana, duró 30 minutos y su nota general fue 4.") && !a1.text.includes("en ,"),
  a1.text.slice(0, 120));
const a1c = askVelaLogic("¿Cómo fue la sesión del 23 de noviembre?", withPlace, "es", "2026-11-27");
check("control: a stored place still prints", a1c.status === "answer" && a1c.text.includes("en Hotel"), a1c.text.slice(0, 120));
const a1q = askVelaLogic("¿Dónde fue la sesión del 23 de noviembre?", noPlace, "es", "2026-11-27");
check("the place asked of a session without one is an honest frontier",
  a1q.family === "L02" && a1q.status === "frontier" && a1q.text.includes("no trae lugar guardado"), a1q.text.slice(0, 120));

const a2 = askVelaLogic("¿Cuál fue la última vez por la mañana?", noPlace, "es", "2026-11-27");
check("specimen 2: «por la mañana» falls in the day-part frontier", a2.family === "L02" && a2.status === "frontier", `${a2.family}/${a2.status}`);
const a2en = askVelaLogic("When was the last time in the morning?", noPlace, "en", "2026-11-27");
check("specimen 2 (EN): «in the morning» falls in the day-part frontier", a2en.family === "L02" && a2en.status === "frontier", `${a2en.family}/${a2en.status}`);
const a2b = askVelaLogic("¿Cuál fue la última vez por la noche?", noPlace, "es", "2026-11-27");
check("the completed list: «por la noche» also frontiers", a2b.family === "L02" && a2b.status === "frontier", `${a2b.family}/${a2b.status}`);
const a2c = askVelaLogic("¿Cuándo fue la última vez?", noPlace, "es", "2026-11-27");
check("control: the bare last time still answers", a2c.family === "L02" && a2c.status === "answer", `${a2c.family}/${a2c.status}`);

/* Specimen 3: the cure's own regression, caught by wave40 in the
 * full gate. The EN center form must reach the session reading —
 * never the time arm — with or without a stored time; the time
 * frontier stands only before a time question. */
const a3 = askVelaLogic("When was the last time?", noPlace, "en", "2026-11-27");
check("specimen 3: «When was the last time?» answers the session, no stored time needed",
  a3.family === "L02" && a3.status === "answer" && a3.text.includes("was with Ana"), `${a3.family}/${a3.status} ${a3.text.slice(0, 90)}`);
const timed = { ...base, sessions: [
  { ...mk("s1", "2026-10-05", "Ana", T0, "Cabin"), time: "21:00" },
  { ...mk("s5", "2026-11-23", "Ana", T0 + 4, "Hotel", 5), time: "21:00" },
] };
const a3b = askVelaLogic("When was the last time?", timed, "en", "2026-11-27");
check("specimen 3 (timed): the center form is not answered with the clock alone",
  a3b.family === "L02" && a3b.status === "answer" && a3b.text.includes("was with Ana"), `${a3b.family}/${a3b.status} ${a3b.text.slice(0, 90)}`);
const a3c = askVelaLogic("What time was the session on November 23?", timed, "en", "2026-11-27");
check("control: the direct time question still answers the time",
  a3c.family === "L02" && a3c.status === "answer" && a3c.text.includes("21:00"), a3c.text.slice(0, 90));
const noTime = { ...base, sessions: noPlace.sessions.map((x: any) => ({ ...x, time: undefined })) };
const a3d = askVelaLogic("What time was the session on November 23?", noTime, "en", "2026-11-27");
check("control: the direct time question without a stored time is the honest frontier",
  a3d.family === "L02" && a3d.status === "frontier" && a3d.text.includes("no time stored"), `${a3d.family}/${a3d.status} ${a3d.text.slice(0, 90)}`);

console.log(`WAVE41-CURAS-MOTOR: ${breaks} break(s), ${holds} hold(s)`);
if (breaks > 0) process.exitCode = 1;
