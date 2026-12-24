/* What's new — the note of each version, written for the user
 * (Oscar, 2026-11-29; the system was born in Faro, live in its
 * 1.3.346, and traveled to Weekly in its 1.9.77 with the same
 * form): every version carries its note in plain language, in the
 * user's language — never the technical log entry. The notes live
 * here, as data, and are fed in the SAME delivery that brings the
 * change (the fence in tests/wave38-news.ts requires the running
 * version to carry its note: no future release forgets).
 *
 * Two levels: a "major" note is announced once when the app opens
 * after the update — ALL unseen major notes, as a series the user
 * pages through — and a "minor" note gathers in Settings, in the
 * What's new fold; since 2.2.76 a stretch of unseen minor notes
 * also presents itself on open, so no news waits unseen behind a
 * fold the user may never open — and since 2.2.302 every unseen
 * note presents itself on open in its own card, with its own
 * points (Oscar's rectification of 2026-12-23: the one summary
 * card that sent the reader to the fold is retired). After the announcement, silence: the
 * note stays in Settings to re-read. The fold shows the ten most
 * recent notes PLUS any note not yet seen: an unseen note never
 * disappears unseen. While something is unseen, the fold's title
 * carries its dot; opening the fold is the seeing, and the dot
 * goes out.
 *
 * The seen watermark is device state (localStorage), not journal
 * data: it belongs to this phone, not to the diary. A fresh
 * install is marked seen in silence — nothing is "new" to someone
 * who just arrived.
 *
 * A note that names a place carries its door: the Manual topic
 * whose place it names, and the fold's «Go there» rides that
 * topic's own go. Without a topic, the note is only text — never
 * an invented door. The announcement card carries no door; doors
 * live in the fold.
 *
 * The About area lives at the end of Settings: what Vela is, in
 * one paragraph, Vela's own line under it, and the version as the
 * last line of Settings, read from the one version source. */

export type NewsLevel = "major" | "minor";
export type LangPair = { en: string; es: string };
export type LangPoints = { en: string[]; es: string[] };

export interface NewsEntry {
  version: string;
  date: string; // ISO yyyy-mm-dd
  level: NewsLevel;
  title: LangPair;
  points: LangPoints;
  /** The note's door: the Manual topic whose place the note names. */
  topic?: string;
}

/** Newest first — this list's order IS the order they read in Settings. */
export const NEWS: NewsEntry[] = [
  {
    version: "2.2.306",
    date: "2026-12-24",
    level: "minor",
    title: {
      en: "Quieter nights",
      es: "Noches más tranquilas",
    },
    points: {
      en: ["At night, Vela asks much less of your phone while you are not touching it. The flame and the constellation still glow and move as before.", "The ornaments of a page you are not looking at now rest, and go on when you come back. Your journal is exactly as it was."],
      es: ["De noche, Vela le pide mucho menos a tu teléfono mientras no lo tocas. La llama y la constelación siguen brillando y moviéndose como antes.", "Los adornos de una ficha que no estás viendo ahora descansan, y siguen cuando vuelves. Tu diario queda exactamente como estaba."],
    },
  },
  {
    version: "2.2.305",
    date: "2026-12-23",
    level: "minor",
    title: {
      en: "The pill, covering nothing",
      es: "La pastilla, sin tapar nada",
    },
    points: {
      en: ["The pill at the top now shows only the day, so a long name no longer covers the wordmark.", "Tap the pill and a strip opens under the header with the whole name, the day and the phase, the choice of whose cycle the pill reports, and the door to that cycle."],
      es: ["La pastilla de arriba muestra ahora solo el día, para que un nombre largo ya no tape la marca.", "Toca la pastilla y se abre una franja bajo la cabecera con el nombre entero, el día y la fase, la elección de de quién es el ciclo que reporta la pastilla, y la puerta a ese ciclo."],
    },
  },
  {
    version: "2.2.304",
    date: "2026-12-23",
    level: "minor",
    title: {
      en: "A polished header",
      es: "Una cabecera pulida",
    },
    points: {
      en: ["The cycle card's head is now a band of the card itself: it runs the full width, with its own ground and a closing line, and it sits lower than before.", "The three doors at the top (add a person, adjust, fold) now ride on the title's row, and the help button moved down beside the regularity badge."],
      es: ["La cabecera de la tarjeta del ciclo es ahora una franja de la propia tarjeta: va a todo el ancho, con su fondo y su línea de cierre, y queda más baja que antes.", "Las tres puertas de arriba (añadir una persona, ajustes, plegar) van ahora en la fila del título, y el botón de ayuda bajó junto a la pastilla de regularidad."],
    },
  },
  {
    version: "2.2.303",
    date: "2026-12-23",
    level: "minor",
    title: {
      en: "The adjust lands in front of you",
      es: "Los ajustes quedan frente a ti",
    },
    points: {
      en: ["Tap the cycle's adjust icon and the view now takes you to the whole adjust block and leaves it at the top, ready to use. Before, it moved only a little and you had to scroll the rest yourself.", "In Settings, each cycle's name in the list now shows in full: its Delete door moved to its own line, so it no longer covers the name's last letters."],
      es: ["Toca el icono de ajustes del ciclo y la vista ya te lleva al bloque entero de ajustes y lo deja arriba, listo para usar. Antes se movía solo un poco y el resto lo bajabas tú a mano.", "En Ajustes, el nombre de cada ciclo en la lista ya se ve entero: su puerta de Borrar pasó a su propia línea, para que no tape las últimas letras del nombre."],
    },
  },
  {
    version: "2.2.302",
    date: "2026-12-23",
    level: "major",
    title: {
      en: "What's new, read right here",
      es: "Novedades, para leerlas aquí",
    },
    points: {
      en: ["When Vela opens after an update, What's new now shows you each new note right there, in its own card and point by point. Nothing sends you to Settings to read it anymore.", "Settings keeps every note saved, so you can read any of them again whenever you want."],
      es: ["Al abrir Vela tras una actualización, Novedades ya te muestra cada nota nueva ahí mismo, en su propia tarjeta y punto por punto. Nada te manda a Ajustes a leerla.", "Ajustes guarda cada nota, para que puedas releer la que quieras cuando quieras."],
    },
  },
  {
    version: "2.2.301",
    date: "2026-12-23",
    level: "minor",
    title: {
      en: "Names, whole",
      es: "Los nombres, enteros",
    },
    points: {
      en: ["A long name on a cycle now shows in full everywhere it appears: the pill at the top, the cycle switcher, and the list in Settings. Before, a long name was cut short with dots."],
      es: ["Un nombre largo en un ciclo ya se ve entero en todos los lugares donde aparece: la pastilla de arriba, el selector de ciclos y la lista en Ajustes. Antes, un nombre largo se cortaba con puntos."],
    },
  },
  {
    version: "2.2.300",
    date: "2026-12-23",
    level: "minor",
    title: {
      en: "The view takes you to what opens",
      es: "La vista te lleva a lo que se abre",
    },
    points: {
      en: ["On Home, tap Details, Batch or Repeat and the view now scrolls down on its own to the card that opens, so what you asked for is right in front of you."],
      es: ["En Inicio, toca Detalles, Lote o Repetir y la vista baja sola hasta la tarjeta que se abre, para que lo que pediste quede frente a ti."],
    },
  },
  {
    version: "2.2.299",
    date: "2026-12-22",
    level: "minor",
    title: {
      en: "The Advisor answers in every journal",
      es: "El Asesor responde en todo diario",
    },
    points: {
      en: ["If your journal is yours alone, with no partner stored, the Advisor now answers your questions just as it does in any other journal. Before, a journal like that left it with no answer at all."],
      es: ["Si tu diario es solo tuyo, sin pareja guardada, el Asesor ya responde a tus preguntas como en cualquier otro diario. Antes, un diario así lo dejaba sin respuesta."],
    },
  },
  {
    version: "2.2.298",
    date: "2026-12-22",
    level: "minor",
    title: {
      en: "Lighter under your finger",
      es: "Más ligera bajo el dedo",
    },
    points: {
      en: ["Swiping from one tab to the next no longer leaves the screen empty: the next page is prepared while you are not touching the phone, and both pages now travel together.", "Scrolling up and down asks much less of your phone, above all in Firmament at night. The small ornaments rest while the page moves and go on when it stops. Your journal is exactly as it was."],
      es: ["Deslizar de una ficha a otra ya no deja la pantalla vacía: la siguiente se prepara mientras no estás tocando el teléfono, y ahora las dos páginas viajan juntas.", "Deslizar arriba y abajo le pide mucho menos a tu teléfono, sobre todo en Firmamento de noche. Los adornos pequeños descansan mientras la página se mueve y siguen cuando se detiene. Tu diario queda exactamente como estaba."],
    },
  },
  {
    version: "2.2.297",
    date: "2026-12-14",
    level: "minor",
    topic: "varios-ciclos",
    title: {
      en: "Each cycle in its wrap",
      es: "Cada ciclo en su envoltorio",
    },
    points: {
      en: ["In Insights, each cycle now sits in its own tray: her name whole on one line, an On screen marker with its word on the cycle you are viewing, and her facts in bubbles, days, next period and regularity, instead of one loose line. The arousal estimate also gained its own tray, with its dots in one aligned column.", "And the cycle's adjust now takes you to what it opened: opening it scrolls the card down to her name field, and keeping her name pressed in the switcher at the top of the card takes you to the same field.", "A cycle with no name yet no longer reads Partner beside a named one: in the switcher it reads Another cycle until you name it, and Partner stays for when it is the only cycle you follow. If you would rather follow just one, the adjust now also carries Remove this cycle, with its question, so staying with a single cycle is your choice, there on the card.", "The Anniversaries card was polished too: its empty text no longer repeats the line under its title, and its two add buttons, Add a date and Add a child, are now proper pills with their plus on the same line as their words. And Sign out in Settings, inside Data & Backup, is now a full-width button at the end of your account panel, where it can be found.", "The quick cycle view's little handle now works: pull it down and the view closes. And when you follow several cycles, Settings → Cycle lets you choose whose cycle the pill at the top of the screen reports; until you pin one, it follows the cycle on screen, and tapping the pill opens that person's cycle.", "The cycle card's bottom was tidied: the lone help icon that floated in its corner now sits on the estimates line it belongs to, and beside it a small calendar icon takes you straight to the Calendar.", "Two cycles without a name are no longer twins: on the card itself, the unnamed one beside a named one is titled Another cycle, so the one you are looking at cannot be mistaken for the other. And dragging the ring to another day now says, on the card's own help line, that you are viewing that day; the count itself changes only when a start or an end is marked there and confirmed.", "Tapping the cycle's adjust icon now scrolls you down to the adjustments it opens. The name on the cycle card always reads whole: a long name sets in smaller type instead of being cut off with dots. And the regularity panel carries its numbers in bubbles: the cycle it predicts with, and how many cycles are measured of the six it needs.", "Managing cycles is now quick: on the card, Remove this cycle sits right under the name in the adjustments, and in Settings → Cycle every cycle has its own row with its day and its own Remove button, without opening its editor. The word is Remove everywhere in the cycle: a start, a last day, a whole cycle. And the cycle's adjustment form, in Settings and on the card alike, now wears its own finished tray, with each period start in its own row."],
      es: ["En Análisis, cada ciclo va ahora en su propia bandeja: su nombre entero en una línea, una marca «En pantalla» con su palabra en el ciclo que estás viendo, y sus datos en burbujas, días, próximo periodo y regularidad, en vez de una línea suelta. La estimación de excitación también ganó su bandeja propia, con sus puntos en una sola columna alineada.", "Y los ajustes del ciclo ya te llevan a lo que abrieron: al abrirlos, la tarjeta se desliza hasta el campo de su nombre, y si mantienes pulsado su nombre en el selector de arriba de la tarjeta, te lleva al mismo campo.", "Un ciclo que aún no tiene nombre ya no se lee Pareja junto a uno con nombre: en el selector se lee Otro ciclo hasta que lo nombres, y Pareja queda para cuando es el único ciclo que sigues. Y si prefieres seguir uno solo, los ajustes traen ahora también Borrar este ciclo, con su pregunta, para que quedarte con un solo seguimiento sea tu decisión, ahí en la tarjeta.", "La tarjeta de Aniversarios también quedó pulida: su texto vacío ya no repite la frase bajo su título, y sus dos botones de añadir, Añadir una fecha y Añadir un hijo, son ahora pastillas de verdad, con su signo de más en la misma línea que sus palabras. Y Cerrar sesión, en Ajustes, dentro de Datos y copias, es ahora un botón a todo el ancho al final del panel de tu cuenta, donde se encuentra.", "El asa pequeña de la vista rápida del ciclo ahora funciona: tira de ella hacia abajo y la vista se cierra. Y cuando sigues varios ciclos, Ajustes → Ciclo te deja escoger de quién es el ciclo que reporta la pastilla de arriba de la pantalla; hasta que fijes uno, sigue al ciclo en pantalla, y al tocar la pastilla se abre el ciclo de esa persona.", "El pie de la tarjeta del ciclo quedó ordenado: el icono de ayuda que flotaba solo en su esquina va ahora en la línea de los estimados, que es la suya, y a su lado un icono pequeño de calendario te lleva directo al Calendario.", "Dos ciclos sin nombre ya no son gemelos: en la propia tarjeta, el que no tiene nombre junto a uno que sí lo tiene se titula Otro ciclo, para que el que estás mirando no se confunda con el otro. Y arrastrar el anillo hasta otro día dice ahora, en la línea de ayuda de la tarjeta, que estás viendo ese día; el conteo solo cambia cuando ahí se marca un inicio o un fin y se confirma.", "Tocar el icono de ajuste del ciclo ahora te desliza hasta los ajustes que abre. El nombre de la tarjeta del ciclo se lee siempre completo: un nombre largo se pone en letra más pequeña en vez de cortarse con puntos. Y el panel de regularidad lleva sus cifras en burbujas: el ciclo con el que predice, y cuántos ciclos van medidos de los seis que necesita.", "Gestionar los ciclos ahora es rápido: en la tarjeta, Borrar este ciclo va justo bajo el nombre en los ajustes, y en Ajustes → Ciclo cada ciclo tiene su propia fila con su día y su propio botón Borrar, sin abrir su editor. La palabra es Borrar en todo el ciclo: un inicio, un último día, un ciclo entero. Y el formulario de ajuste del ciclo, en Ajustes y en la tarjeta por igual, lleva ahora su propia bandeja terminada, con cada inicio de periodo en su propia fila."],
    },
  },
  {
    version: "2.2.296",
    date: "2026-12-14",
    level: "minor",
    topic: "varios-ciclos",
    title: {
      en: "A name for each cycle, on its own card",
      es: "Un nombre para cada ciclo, en su tarjeta",
    },
    points: {
      en: ["A partner's cycle that still has no name can now be named from the cycle card itself, in its adjust: only the name changes, and her dates and history stay exactly as they are. The switcher at the top of the card shows each cycle under its person's name, so the cycle on screen is always the one you picked.", "Under her numbers, a partner's cycle now carries an arousal estimate by phase: where her desire tends to sit in each stage of her cycle, read from her dates and marked as an estimate, never as a reading of her. The dial and its centre stay untouched.", "And the Advisor received three small repairs: your partner's first voice is dated at its first day, a single session reads as one session, and a month's name is capitalized in English."],
      es: ["El ciclo de una pareja que aún no tiene nombre ya se puede nombrar desde la propia tarjeta del ciclo, en sus ajustes: solo cambia el nombre, y sus fechas y su historial quedan tal como están. El selector de arriba de la tarjeta muestra cada ciclo con el nombre de su persona, para que el ciclo en pantalla sea siempre el que elegiste.", "Bajo sus números, el ciclo de una pareja trae ahora una estimación de excitación por fase: dónde tiende a estar su deseo en cada etapa de su ciclo, leída de sus fechas y marcada como estimación, nunca como una lectura de ella. El círculo y su centro quedan intactos.", "Y el Asesor recibió tres reparos pequeños: la primera voz de tu pareja se fecha en su primer día, una sola sesión se lee como una sesión, y el nombre del mes va con mayúscula en inglés."],
    },
  },
  {
    version: "2.2.295",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The subtraction, by every scope",
      es: "La resta, por cada alcance",
    },
    points: {
      en: ["Leaving things out now subtracts by every scope: by place, by person, by month and by encounter, and “apart from her, who else” lists the others instead of only subtracting."],
      es: ["Quitar ya resta por cada alcance: por lugar, por persona, por mes y por encuentro, y «aparte de ella, ¿con quién más?» lista a las demás en vez de solo restar."],
    },
  },
  {
    version: "2.2.294",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Duration with its own average, in both languages",
      es: "La duración con promedio propio, en las dos lenguas",
    },
    points: {
      en: ["Duration now keeps its own average in English too, never the rating average; the most common duration, the last one's real length and a month's duration sum answer in both languages."],
      es: ["La duración ya guarda su promedio propio también en inglés, nunca el de la nota; la duración más común, lo que duró la última de verdad y la suma de un mes contestan en las dos lenguas."],
    },
  },
  {
    version: "2.2.293",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The feeling dials, session by session",
      es: "Los diales del sentimiento, sesión a sesión",
    },
    points: {
      en: ["The feeling dials now also answer by session: the dial of the last one, whether it was ever low, and all the dials of the first session, alongside their peaks, floors and averages."],
      es: ["Los diales del sentimiento ya contestan también por sesión: el dial de la última, si alguna vez fue bajo y todos los diales de la primera sesión, junto a sus cimas, sus suelos y sus promedios."],
    },
  },
  {
    version: "2.2.292",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Your ratings, counted and in time",
      es: "Tus notas, contadas y en el tiempo",
    },
    points: {
      en: ["Your ratings now read whole: your average with each person served together as data with no table, how many of each value you gave, your best rating with its date, and whether your rating has been going up between halves. The refusal to rank people stands in both languages."],
      es: ["Tus notas ya se leen enteras: tu promedio con cada persona servido junto como dato y sin tabla, cuántas de cada valor pusiste, tu mejor nota con su fecha y si tu nota ha ido subiendo entre mitades. La negativa a hacer tabla entre personas se mantiene en las dos lenguas."],
    },
  },
  {
    version: "2.2.291",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The agreement, opened from inside",
      es: "El acuerdo, abierto por dentro",
    },
    points: {
      en: ["The agreement between the two voices now opens from inside: which sessions you disagreed on, the time you agreed most, who is harder with the rating by the paired averages, whether you agreed on the last one, and how many times she gave more than you."],
      es: ["El acuerdo entre las dos voces ya se abre por dentro: en cuáles sesiones no coincidieron, la vez de mayor acuerdo, quién es más duro con la nota por las medias pareadas, si coincidieron en la última y cuántas veces puso ella más que tú."],
    },
  },
  {
    version: "2.2.290",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Your partner, by her role too",
      es: "Tu pareja, también por su papel",
    },
    points: {
      en: ["Your partner now also answers by her role: “with my partner”, “my wife”, “my husband” resolve to the person stored as your partner, and her count, her voice, her writing and whether she is the one who shows up most read from her sessions."],
      es: ["Tu pareja ya contesta también por su papel: «con mi pareja», «mi mujer», «mi esposo» resuelven a la persona guardada como tu pareja, y su cuenta, su voz, lo que escribió y si es la que más sale se leen de sus sesiones."],
    },
  },
  {
    version: "2.2.289",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The archived one, as a person with her session",
      es: "La archivada, como persona con su sesión",
    },
    points: {
      en: ["The archived person now reads as a person: when her only session was, that she left no voice in it, whether there was a problem, the rating you gave her, and where it was, answered from her stored session."],
      es: ["La persona archivada ya se lee como persona: cuándo fue su única sesión, que no dejó su voz en ella, si hubo problema, la nota que le diste y dónde fue, contestado desde su sesión guardada."],
    },
  },
  {
    version: "2.2.288",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "How it started with her, and where most",
      es: "Cómo empezó lo suyo, y dónde más",
    },
    points: {
      en: ["For a named person you can now also ask how it all started with her, where you go most with her, whether she left her voice in all her sessions, what the latest stored thing about her is, and whether she is in any encounter."],
      es: ["De una persona nombrada ya se puede preguntar también cómo empezó todo con ella, dónde van más con ella, si dejó su voz en todas sus sesiones, qué es lo último guardado de ella y si sale en algún encuentro."],
    },
  },
  {
    version: "2.2.287",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A person, in detail by her name",
      es: "Una persona, en detalle por su nombre",
    },
    points: {
      en: ["A named person now answers in detail: when you started with her, whether she left anything written of hers, how her ratings sit against the whole as data, whether she shows up in the encounters, and whether there was always a problem with her."],
      es: ["Una persona nombrada ya contesta en detalle: cuándo empezaron con ella, si dejó algo escrito suyo, cómo quedan sus notas frente al conjunto como dato, si sale en los encuentros y si con ella siempre hubo problema."],
    },
  },
  {
    version: "2.2.286",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The archive, read as a living door",
      es: "El archivo, leído como puerta viva",
    },
    points: {
      en: ["The archive now answers as a living door: archiving erases nothing and the archived still reads, who is out of the counts is named, whether she can count again is answered from her stored mark, and the people total counts the archived one too."],
      es: ["El archivo ya contesta como puerta viva: archivar no borra nada y lo archivado se sigue leyendo, quién está fuera de las cuentas se nombra, si puede volver a contar se contesta desde su marca guardada, y el total de personas cuenta también a la archivada."],
    },
  },
  {
    version: "2.2.285",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The method, from inside",
      es: "El método, por dentro",
    },
    points: {
      en: ["The method now reads from inside the sessions: the most used one (and that most sessions carry none noted), whether it ever changed, when the pill one was, which ones were with a condom, and the last one's method."],
      es: ["El método ya se lee por dentro de las sesiones: el más usado (y que la mayoría no trae ninguno anotado), si alguna vez cambió, cuándo fue la de la píldora, cuáles fueron con condón y el método de la última."],
    },
  },
  {
    version: "2.2.284",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Her voice, from inside",
      es: "Su voz, por dentro",
    },
    points: {
      en: ["Her voice now opens from inside: in which sessions she spoke, how many times, when her voice first appeared and the rating she gave that first time, whether it carries words or only ratings, and whether she wrote in a named month, answered from her own stored moments."],
      es: ["Su voz ya se abre por dentro: en cuáles sesiones habló, cuántas veces, cuándo apareció su voz por primera vez y la nota que puso esa vez, si trae palabras o solo notas, y si escribió en un mes nombrado, contestado desde sus propios momentos guardados."],
    },
  },
  {
    version: "2.2.283",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Problems by their date, person and month",
      es: "Los problemas por su fecha, su persona y su mes",
    },
    points: {
      en: ["The last time with a problem is now the last session that carries one, each problem answers when it happened, problems are listed by the person they happened with and by their heaviest month, and whether everything ever went fine is answered from the sessions with nothing noted."],
      es: ["La última vez con problema ya es la última sesión que lo trae, cada problema contesta cuándo fue, los problemas se listan por la persona con quien pasaron y por su mes más cargado, y si alguna vez todo salió bien se contesta desde las sesiones sin nada anotado."],
    },
  },
  {
    version: "2.2.282",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The cycle's history, from its starts",
      es: "La historia del ciclo, desde sus inicios",
    },
    points: {
      en: ["How many times her period has come since you started storing, and when the first one was in the journal, are now read from the tracker's stored starts, not from today's state or the first session."],
      es: ["Cuántas veces le ha bajado desde que guardan, y cuándo fue la primera en el diario, ya se leen de los inicios guardados del seguidor, no del estado de hoy ni de la primera sesión."],
    },
  },
  {
    version: "2.2.281",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The quiet days, counted whole",
      es: "Los días quietos, contados enteros",
    },
    points: {
      en: ["The quiet days now add up from their marks in both languages (14 days in 3 marks), their stored reasons are listed with their dates, and whether they came in a row or scattered is answered from the marks themselves."],
      es: ["Los días quietos ya se suman desde sus marcas en las dos lenguas (14 días en 3 marcas), sus razones guardadas se listan con sus fechas, y si fueron seguidos o salteados se contesta desde las marcas mismas."],
    },
  },
  {
    version: "2.2.280",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Each person's age, from its date",
      es: "La edad de cada quien, desde su fecha",
    },
    points: {
      en: ["Age is now derived from the stored birth date: how old a person is, when their birthday falls, who is older when both dates are stored, and who has a birthday in a month; where no date is stored, the answer says so instead of guessing from sessions."],
      es: ["La edad ya se deriva de la fecha de nacimiento guardada: cuántos años tiene cada quien, cuándo cumple, quién es mayor cuando las dos fechas están guardadas y quién cumple en un mes; donde no hay fecha guardada, la respuesta lo dice en vez de adivinar desde las sesiones."],
    },
  },
  {
    version: "2.2.279",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The encounter, from inside",
      es: "El encuentro, por dentro",
    },
    points: {
      en: ["An encounter now opens: how many days it lasted, who each one was with, which sessions it held inside, when it ended, and which ones lasted a single day; the month in the month-text answer is capitalized in English."],
      es: ["El encuentro ya se abre: cuántos días duró, con quién fue cada uno, qué sesiones trajo dentro, cuándo terminó y cuáles fueron de un solo día; el mes en la respuesta del texto del mes lleva mayúscula en inglés."],
    },
  },
  {
    version: "2.2.278",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The subtraction, by every scope",
      es: "La resta, por todo alcance",
    },
    points: {
      en: ["Not counting now subtracts by place, by month and with apart-from too, and what remains after removing a class is named; the month in the story answer is capitalized in English."],
      es: ["El sin contar ya resta también por lugar, por mes y con aparte de, y lo que queda tras quitar una clase se nombra; el mes en la respuesta de las Historias lleva mayúscula en inglés."],
    },
  },
  {
    version: "2.2.277",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Ratings, by value",
      es: "Las notas, por valor",
    },
    points: {
      en: ["Ratings now read by value and by dial: how many fives you have given, whether you ever gave a one, what rating the connection carries, and whether you always rate high, from the stored distribution."],
      es: ["Las notas ya se leen por valor y por dial: cuántos cincos has puesto, si alguna vez pusiste un uno, qué nota lleva la conexión y si pones notas altas siempre, desde la distribución guardada."],
    },
  },
  {
    version: "2.2.276",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A named day, answered whole",
      es: "Un día nombrado, contestado entero",
    },
    points: {
      en: ["A named day now answers everything stored on it in both languages: its session, its encounter and its marked dates, and tomorrow or Monday answer with what falls on them, the anniversary included."],
      es: ["Un día nombrado ya contesta todo lo guardado en él en las dos lenguas: su sesión, su encuentro y sus fechas marcadas, y mañana o el lunes contestan con lo que cae en ellos, el aniversario incluido."],
    },
  },
  {
    version: "2.2.275",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Between, read straight",
      es: "El entre, leído derecho",
    },
    points: {
      en: ["Between the first and the second now answers that gap, the next one after a named encounter and the one before the last answer by date, the stretch from the first to today is counted, and month comparisons speak one language at a time."],
      es: ["Entre la primera y la segunda ya contesta ese tramo, la siguiente tras un encuentro nombrado y la anterior a la última contestan por fecha, el tramo desde la primera hasta hoy se cuenta, y la comparación entre meses habla una sola lengua por vez."],
    },
  },
  {
    version: "2.2.274",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The whole week",
      es: "La semana entera",
    },
    points: {
      en: ["The week now reads whole: last week with its sessions and encounters, last weekend, the busiest week, and how many weeks hold something stored."],
      es: ["La semana ya se lee entera: la pasada con sus sesiones y encuentros, el fin de semana pasado, la semana más movida y cuántas semanas llevan algo guardado."],
    },
  },
  {
    version: "2.2.273",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Duration, by scope",
      es: "La duración, por alcance",
    },
    points: {
      en: ["Duration now has its own reader: the average, the last one's stored length, whether any ran under half an hour, what most last, and comparisons by place or by person, in minutes, never a session count dressed as duration."],
      es: ["La duración ya tiene lector propio: el promedio, lo que duró la última, si alguna bajó de media hora, lo que dura la mayoría y las comparaciones por lugar o por persona, en minutos, nunca una cuenta de sesiones vestida de duración."],
    },
  },
  {
    version: "2.2.272",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Satisfaction, yours and hers",
      es: "La satisfacción, la tuya y la de ella",
    },
    points: {
      en: ["Satisfaction now reads like the other dials, and in both hands: who averages more satisfied over the moments with two voices, whether she is always satisfied in her own voice, and whether your overall rating rose or fell."],
      es: ["La satisfacción ya se lee como los demás diales, y en las dos manos: quién promedia más satisfecho en los momentos con dos voces, si ella queda satisfecha siempre en su propia voz, y si tu nota general subió o bajó."],
    },
  },
  {
    version: "2.2.271",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The feeling dials are read too",
      es: "Los diales del sentir también se leen",
    },
    points: {
      en: ["Connection, intensity and energy now answer as the dials they are: their highest and lowest stored readings, whether they rose, fell or held, and how they stand, with a tie named when the dial never moved."],
      es: ["Conexión, intensidad y energía ya contestan como los diales que son: su lectura guardada más alta y más baja, si subieron, bajaron o se mantuvieron, y cómo van, con su empate nombrado cuando el dial no se movió."],
    },
  },
  {
    version: "2.2.270",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "How many in each session, answered plainly",
      es: "Cuántos en cada sesión, con respuesta llana",
    },
    points: {
      en: ["How many people each session held now answers from what is stored: the journal notes one other person per session, solo sessions count as their own figure, and the different people who appear are counted by name."],
      es: ["Cuánta gente hubo en cada sesión ya contesta desde lo guardado: el diario anota una sola otra persona por sesión, las sesiones a solas cuentan con su cifra, y las personas distintas que aparecen se cuentan por nombre."],
    },
  },
  {
    version: "2.2.269",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The year, read whole",
      es: "El año, leído entero",
    },
    points: {
      en: ["The year now answers whole: its count in both languages, last year with its honest zero, its first month, its people, what is marked for next year, and the year that holds the most."],
      es: ["El año ya contesta entero: su cuenta en las dos lenguas, el año pasado con su cero honesto, su primer mes, su gente, lo marcado para el año que viene y el año con más guardado."],
    },
  },
  {
    version: "2.2.268",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Places, read as places",
      es: "Los lugares, leídos como lugares",
    },
    points: {
      en: ["Places now answer as places: which ones are stored and how often, whether it is always the same ones, where the last one and the longest one were, and how many were away from home."],
      es: ["Los lugares ya contestan como lugares: cuáles hay guardados y cuántas veces, si son siempre los mismos, dónde fue la última y la más larga, y cuántas fueron fuera de casa."],
    },
  },
  {
    version: "2.2.267",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The first time, whole in both languages",
      es: "La primera vez, entera en las dos lenguas",
    },
    points: {
      en: ["The first time with a person or at a place now serves the whole session in English too, not just its time; and when the journal began and what your first note was now answer from what is stored."],
      es: ["La primera vez con una persona o en un lugar ya sirve la sesión entera también en inglés, no solo su hora; y cuándo empezó el diario y cuál fue tu primera nota ya contestan desde lo guardado."],
    },
  },
  {
    version: "2.2.266",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The trackers, from the inside",
      es: "Los seguidores, por dentro",
    },
    points: {
      en: ["Questions about the trackers themselves now answer from the trackers: how many the journal holds and whose they are, which one is chosen, and which one is paused by a noted pregnancy, instead of serving the chosen cycle's day."],
      es: ["Las preguntas sobre los seguidores ya contestan desde los seguidores: cuántos trae el diario y de quiénes son, cuál es el elegido y cuál está en pausa por un embarazo anotado, en vez de servir el día del ciclo elegido."],
    },
  },
  {
    version: "2.2.265",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Your profile, read as data",
      es: "Tu perfil, leído como dato",
    },
    points: {
      en: ["Your profile now answers as data: the name you have on it, when it was created, and how it addresses you; and it says plainly that your date of birth is not stored."],
      es: ["Tu perfil ya contesta como dato: el nombre que tienes puesto, desde cuándo es y cómo te trata; y dice claro que tu fecha de nacimiento no se guarda."],
    },
  },
  {
    version: "2.2.264",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The rhythm read in the right direction",
      es: "El ritmo leído en su dirección",
    },
    points: {
      en: ["The longest dry spell now answers the longest gap with no session (18 days), the busiest stretch and whether the pace has slowed answer from the stored gaps, and the everyday word for often is no longer misheard as the cycle tracker."],
      es: ["La sequía más larga ya contesta el hueco mayor sin sesión (18 días), el tramo más movido y si el ritmo bajó contestan desde los huecos guardados, y la palabra común de seguido ya no se oye como el seguidor del ciclo."],
    },
  },
  {
    version: "2.2.263",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Her name scopes in English too",
      es: "Su nombre también acota en inglés",
    },
    points: {
      en: ["A named person now scopes her own facts in both languages: her last session, whether it was at a hotel, the rating you gave it, and whether any of her sessions had a problem."],
      es: ["Una persona nombrada ya acota sus propios datos en las dos lenguas: su última sesión, si fue en hotel, la nota que le pusiste y si alguna de sus sesiones tuvo problema."],
    },
  },
  {
    version: "2.2.262",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The archived person's sessions still read",
      es: "Las sesiones de la persona archivada también se leen",
    },
    points: {
      en: ["Asking how many sessions were with her, or when hers was, now answers for every stored person, archived or not: archiving hides her from statistics, not from her own stored history."],
      es: ["Preguntar cuántas sesiones fueron con ella, o cuándo fue lo suyo, ya contesta para toda persona guardada, archivada o no: archivar la saca de las estadísticas, no de su propia historia guardada."],
    },
  },
  {
    version: "2.2.261",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The agreement between the two voices",
      es: "El acuerdo entre las dos voces",
    },
    points: {
      en: ["The agreement between the two voices now answers in both languages: how many times you agreed, when you disagreed, the session where you agreed most, who reaches higher, and how the paired averages compare."],
      es: ["El acuerdo entre las dos voces ya contesta en las dos lenguas: cuántas veces coincidieron, cuándo no, la sesión de mayor acuerdo, quién llega más alto y cómo se comparan las medias de los momentos pareados."],
    },
  },
  {
    version: "2.2.260",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Her ratings, in detail",
      es: "Las notas de ella, al detalle",
    },
    points: {
      en: ["Her ratings now answer in detail from her own voice: her five dials last time, whether she ever gave less than five, her average, her highest and in which session, and that she rates only when her voice is there."],
      es: ["Sus notas ya contestan al detalle desde su propia voz: sus cinco diales la última vez, si alguna vez puso menos de cinco, su media, su nota más alta y en qué sesión, y que solo califica cuando su voz está."],
    },
  },
  {
    version: "2.2.259",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Asking about a pregnancy is not announcing one",
      es: "Preguntar por un embarazo no es anunciarlo",
    },
    points: {
      en: ["Asking whether she is pregnant, in Spanish, now answers from the journal like its English twin, instead of being heard as a news announcement; announcing it keeps its own warm answer."],
      es: ["Preguntar si ella está embarazada ya contesta desde el diario como su gemelo inglés, en vez de oírse como un anuncio; anunciarlo conserva su respuesta cálida propia."],
    },
  },
  {
    version: "2.2.258",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The encounter by its name",
      es: "El encuentro por su nombre",
    },
    points: {
      en: ["An encounter can now be asked by its short name, in both languages: when the getaway was, who it was with, whether the trip was with her, and how many trips are stored."],
      es: ["Un encuentro ya se puede preguntar por su nombre corto, en las dos lenguas: cuándo fue la escapada, con quién fue, si el viaje fue con ella y cuántos viajes hay guardados."],
    },
  },
  {
    version: "2.2.257",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "How many tests so far, in Spanish too",
      es: "Cuántas pruebas van, también en español",
    },
    points: {
      en: ["Asking how many tests so far in Spanish no longer answers with the session total: the count belongs to the tests, and who took the last test is answered honestly, since the test does not store a person."],
      es: ["Preguntar cuántas pruebas van ya no contesta con el total de sesiones: la cuenta es de las pruebas, y quién se hizo la última se contesta con honestidad, porque la prueba no guarda persona."],
    },
  },
  {
    version: "2.2.256",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The stored children, in English too",
      es: "Los hijos guardados, también en inglés",
    },
    points: {
      en: ["A daughter or a son named by their role answers in English as in Spanish: birth, name and age; the eldest is named by her stored date, and the children show up in the journal as children in your life dates."],
      es: ["Una hija o un hijo nombrado por su papel contesta en inglés como en español: nacimiento, nombre y edad; la mayor se nombra por su fecha guardada, y los niños salen en el diario como hijos en tus fechas de la vida."],
    },
  },
  {
    version: "2.2.255",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Notes in street words",
      es: "Las notas en la calle",
    },
    points: {
      en: ["A month's note is quoted in both languages, the first thing jotted down serves the first text rather than the first session, what she wrote is served in English too, and the day and the week answer by their parts: daytime, night, small hours, weekends and weekdays."],
      es: ["La nota de un mes se cita en las dos lenguas, lo primero apuntado sirve el primer texto y no la primera sesión, lo que ella escribió se sirve también en inglés, y el día y la semana contestan por partes: de día, de noche, de madrugada, en fin de semana y entre semana."],
    },
  },
  {
    version: "2.2.254",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What comes back, by month",
      es: "Lo que vuelve, por mes",
    },
    points: {
      en: ["Stories now answer by month, by the month a session came from and by the coming days, and the exclusion answer no longer repeats the names it excludes."],
      es: ["Las Historias ya contestan por mes, por el mes de origen de una sesión y por los días que vienen, y la respuesta de exclusión ya no repite los nombres que excluye."],
    },
  },
  {
    version: "2.2.253",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The extremes in street words",
      es: "Los extremos en palabras de la calle",
    },
    points: {
      en: ["The shortest, the total time, the over-an-hour threshold, the first-to-last span and the marathon now answer in both languages, and a month can be asked for as a summary: its stored facts, with no grade."],
      es: ["La más corta, el tiempo total, el umbral de la hora, el arco de la primera a la última y la maratón ya contestan en las dos lenguas, y el mes se puede pedir en resumen: sus hechos guardados, sin nota."],
    },
  },
  {
    version: "2.2.252",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Twisted dictation and the body's street words",
      es: "El dictado torcido y la calle del cuerpo",
    },
    points: {
      en: ["Misspelled street words now reach their data, smash and raw dog count like their clean names, wiped out counts the tiredness, her bleeding answers honestly, and the pill and care answer in street Spanish too."],
      es: ["Las palabras de la calle mal dictadas ya llegan a su dato, el cansancio con nombre inglés cuenta, el sangrado de ella contesta con honestidad, y la pastilla y el cuidado contestan también en español de la calle."],
    },
  },
  {
    version: "2.2.251",
    date: "2026-12-12",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The euphemism counts too",
      es: "El eufemismo también cuenta",
    },
    points: {
      en: ["Doing it counts the sessions, her liking is read from her own voice and never from your rating, last night names what is stored, and a short good? answers with the stored rating."],
      es: ["Hacerlo cuenta las sesiones, el gusto de ella se lee de su propia voz y nunca de tu nota, lo de anoche nombra lo guardado, y un «¿estuvo bueno?» corto contesta con la nota guardada."],
    },
  },
  {
    version: "2.2.250",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Fragments with one reading are served",
      es: "El fragmento con una sola lectura se sirve",
    },
    points: {
      en: ["How many in total, at a hotel, with nothing, and the first one now answer as fragments; a fragment with no possible reading keeps its honest boundary."],
      es: ["Cuántas en total, en hotel, sin nada y la primera ya contestan como fragmentos; el fragmento sin lectura posible conserva su frontera honesta."],
    },
  },
  {
    version: "2.2.249",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What no dial records stays unrecorded",
      es: "Lo que ningún dial registra queda sin registrar",
    },
    points: {
      en: ["Whether she came is not stored and is never answered yes from a rating; bareback and its street names give both protection counts, last night answers from what is stored, and a place fragment answers honestly."],
      es: ["Si ella se vino no se guarda y nunca se contesta que sí desde una nota; el sexo sin protección y sus nombres de la calle dan las dos cuentas, anoche contesta desde lo guardado, y un fragmento de lugar contesta con honestidad."],
    },
  },
  {
    version: "2.2.248",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Street words, clean answers",
      es: "Palabras de la calle, respuestas limpias",
    },
    points: {
      en: ["The everyday words for the act and for a condom now reach the same stored data, fragments count too, and her rating for the last time is that time's rating; every answer stays clean and warm."],
      es: ["Las palabras de todos los días para el acto y para el condón ya llegan al mismo dato guardado, los fragmentos también cuentan, y la nota de ella en la última vez es la de esa vez; toda respuesta sale limpia y cálida."],
    },
  },
  {
    version: "2.2.247",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The stored reason answers",
      es: "La razón guardada contesta",
    },
    points: {
      en: ["Why a quiet stretch was empty now answers with the mark's stored reason, a custom mark names its days in both languages, the trip gives its dates in English, and December is capitalized."],
      es: ["Por qué un tramo quieto estuvo vacío ya contesta con la razón guardada de su marca, una marca a medida nombra sus días en las dos lenguas, el viaje da sus fechas en inglés, y diciembre va con mayúscula."],
    },
  },
  {
    version: "2.2.246",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The plain problem questions",
      es: "Las preguntas llanas del problema",
    },
    points: {
      en: ["Whether there was ever bleeding, what problems are stored and how many really hurt now answer from the record, and a problem names who it was with."],
      es: ["Si alguna vez hubo sangrado, qué problemas hay guardados y cuántas dolieron ya contestan desde el registro, y un problema nombra con quién fue."],
    },
  },
  {
    version: "2.2.245",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Alone is a stored fact too",
      es: "A solas también es un dato guardado",
    },
    points: {
      en: ["Solo sessions are counted and dated as what they are, the session that was with neither of two named people names the third, and the weekday is capitalized in English."],
      es: ["Las sesiones a solas se cuentan y se fechan como lo que son, la sesión que no fue con ninguna de dos personas nombradas nombra a la tercera, y el día de semana va con mayúscula en inglés."],
    },
  },
  {
    version: "2.2.244",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The plain cycle questions",
      es: "Las preguntas llanas del ciclo",
    },
    points: {
      en: ["Days into the cycle are the cycle's days, the last stored period answers in Spanish too, a delay answers in English too, when the next one is expected names its projected date, and the chosen tracker's starts are counted."],
      es: ["Los días que van del ciclo son los días del ciclo, la última regla guardada contesta también en español, el atraso contesta también en inglés, cuándo se espera la próxima nombra su fecha proyectada, y los inicios del seguidor elegido se cuentan."],
    },
  },
  {
    version: "2.2.243",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Where a word lives",
      es: "Dónde vive una palabra",
    },
    points: {
      en: ["The text a word appears in is now found across both hands, the word that repeats in your own writing is counted, and your word is checked against hers as your word, not as the verb of the question."],
      es: ["El texto en que aparece una palabra ya se busca en las dos manos, la palabra que se repite en lo tuyo se cuenta, y tu palabra se busca en lo de ella como tu palabra, no como el verbo de la pregunta."],
    },
  },
  {
    version: "2.2.242",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The word finds its hand",
      es: "La palabra encuentra su mano",
    },
    points: {
      en: ["Asking who wrote a word now searches every stored voice, the hands compare in English too, the first time names the first text, and words are counted as words, not texts."],
      es: ["Preguntar quién escribió una palabra ya busca en todas las voces guardadas, las manos se comparan también en inglés, la primera vez nombra el primer texto, y las palabras se cuentan como palabras, no como textos."],
    },
  },
  {
    version: "2.2.241",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The negated scope counts too",
      es: "El alcance negado también cuenta",
    },
    points: {
      en: ["Sessions not with someone or not at a place are now counted as the complement they ask for, and the empty month and the place that never appears are read from the record."],
      es: ["Las sesiones que no fueron con alguien o en un lugar ya se cuentan como el complemento que se pide, y el mes vacío y el lugar que nunca aparece se leen del registro."],
    },
  },
  {
    version: "2.2.240",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Away from home is not home",
      es: "Fuera de casa no es en casa",
    },
    points: {
      en: ["Sleeping away from home no longer returns the at-home count, the weekday that falls most and the Fridays are counted, and the encounters are grouped by their month."],
      es: ["Dormir fuera de casa ya no devuelve la cuenta de en casa, el día de semana que más cae y los viernes se cuentan, y los encuentros se agrupan por su mes."],
    },
  },
  {
    version: "2.2.239",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Place and length of what is not stored",
      es: "Lugar y duración de lo que no se guarda",
    },
    points: {
      en: ["Where you first argued is no longer answered with the first session's hotel, and how long an argument lasted or who you dreamed about now say honestly that the journal does not store them."],
      es: ["Dónde discutieron por primera vez ya no se contesta con el hotel de la primera sesión, y cuánto duró una discusión o con quién soñaste dicen con honestidad que el diario no los guarda."],
    },
  },
  {
    version: "2.2.238",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The first time, with its scope",
      es: "La primera vez, con su alcance",
    },
    points: {
      en: ["The first argument is no longer answered with the first session, the first stored session is named as what it is and not as when you met, and when a feeling began is not the journal's birthday."],
      es: ["La primera discusión ya no se contesta con la primera sesión, la primera sesión guardada se nombra como lo que es y no como cuándo se conocieron, y el comienzo de un sentimiento no es el nacimiento del diario."],
    },
  },
  {
    version: "2.2.237",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The same absence at every door",
      es: "La misma ausencia en todas las puertas",
    },
    points: {
      en: ["The last time you cried or dreamed is no longer answered with the last session, and the happiest day or the best night now say honestly that no dial stores them."],
      es: ["La última vez que lloraste o soñaste ya no se contesta con la última sesión, y el día más feliz o la mejor noche dicen con honestidad que ningún dial los guarda."],
    },
  },
  {
    version: "2.2.236",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A count needs a stored object",
      es: "Una cuenta necesita un objeto guardado",
    },
    points: {
      en: ["Asking how many times you dreamed, cried or laughed no longer gets the session total: if no dial stores it, the answer says so honestly."],
      es: ["Preguntar cuántas veces soñaste, lloraste o reíste ya no recibe el total de sesiones: si ningún dial lo guarda, la respuesta lo dice con honestidad."],
    },
  },
  {
    version: "2.2.235",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What is not stored is not counted",
      es: "Lo que no se guarda no se cuenta",
    },
    points: {
      en: ["Pretending is not something the journal stores, so it is no longer answered with the session total; a concrete hurt and not recognizing yourself are heard as a person in both languages."],
      es: ["Fingir no es algo que el diario guarde, así que ya no se contesta con el total de sesiones; un agravio concreto y no reconocerse se oyen como persona en las dos lenguas."],
    },
  },
  {
    version: "2.2.234",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "November, with its capital",
      es: "Noviembre, con su mayúscula",
    },
    points: {
      en: ["The windowed writing reader names English months with their capital, like every other reader."],
      es: ["El lector de escritura por ventana nombra los meses en inglés con su mayúscula, como todos los demás."],
    },
  },
  {
    version: "2.2.233",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The couple's voice, in both languages",
      es: "La voz de pareja, en las dos lenguas",
    },
    points: {
      en: ["Fear, fixing and change between two people are heard as a person in English too, and looking fine from outside is a statement, not a request for a verdict."],
      es: ["El miedo, el arreglo y el cambio entre dos personas se oyen como persona también en inglés, y estar bien por fuera es una afirmación, no un pedido de veredicto."],
    },
  },
  {
    version: "2.2.232",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Empty is about you, not the classes",
      es: "Vacío habla de ti, no de las clases",
    },
    points: {
      en: ["Saying you arrive empty is heard as a person, not answered with a census of classes, and asking if this will not come back no longer falls outside."],
      es: ["Decir que llegas vacío se oye como persona y no se contesta con un censo de clases, y preguntar si esto ya no vuelve ya no cae fuera."],
    },
  },
  {
    version: "2.2.231",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Quiet months count too",
      es: "Los meses quietos también cuentan",
    },
    points: {
      en: ["Quietest month with zeros included, repeating date, weeks since the last session and notes by hand."],
      es: ["Mes más flojo con los ceros dentro, día que se repite, semanas desde la última y notas por mano."],
    },
  },
  {
    version: "2.2.230",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The last one, named",
      es: "El último, nombrado",
    },
    points: {
      en: ["Asking when you last wrote names that one writing, and English months wear their capital."],
      es: ["Preguntar cuándo escribiste por última vez nombra esa escritura, y los meses en inglés llevan su mayúscula."],
    },
  },
  {
    version: "2.2.229",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The answer can be heard",
      es: "La respuesta se puede oír",
    },
    points: {
      en: ["Screen readers announce the Advisor's answer, and no field can hide keyboard focus."],
      es: ["El lector de pantalla anuncia la respuesta del Asesor y ninguna caja esconde el foco del teclado."],
    },
  },
  {
    version: "2.2.228",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Short data, whole answer",
      es: "Dato corto, respuesta entera",
    },
    points: {
      en: ["Busiest month, usual stretch, days in Vela, which place wins and your last writing, with ties named as ties."],
      es: ["Mes con más, franja habitual, días en Vela, qué lugar gana y tu última escritura, con los empates dichos como empates."],
    },
  },
  {
    version: "2.2.227",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The worry is yours",
      es: "La preocupación es tuya",
    },
    points: {
      en: ["Worried about a flight is heard as a person; when the flight leaves stays outside."],
      es: ["Preocupada por un vuelo se oye como persona; cuándo sale el vuelo sigue fuera."],
    },
  },
  {
    version: "2.2.226",
    date: "2026-12-11",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Identity in your own words",
      es: "La identidad en tus palabras",
    },
    points: {
      en: ["I go by, set my name, dictated forms and masculine or feminine are heard; a tired state never becomes a form, and whatever is not a name."],
      es: ["Prefiero que me digas, ponme, el dictado y el trato se oyen; un estado cansado nunca se vuelve formulario, y como quieras no es un nombre."],
    },
  },
  {
    version: "2.2.225",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Company needs a person",
      es: "La compañía necesita una persona",
    },
    points: {
      en: ["A short question with no human anchor is not faked as company, even when its subject is unknown; a long state with a week inside is still heard."],
      es: ["Una pregunta corta sin ancla humana no se finge compañía, aunque su tema sea desconocido; un estado largo con una semana dentro sigue oído."],
    },
  },
  {
    version: "2.2.224",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The journal can feel heavy",
      es: "El diario puede pesar",
    },
    points: {
      en: ["Speaking about your journal without asking for data is heard as a person, not a frontier."],
      es: ["Hablar de tu diario sin pedir dato se oye como persona, no como frontera."],
    },
  },
  {
    version: "2.2.223",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Tell it who you are",
      es: "Dile quién eres",
    },
    points: {
      en: ["Your name and how the Advisor speaks to you can be set from the chat, always with before and after and your yes. No PIN for a reversible name; another person's name is never taken."],
      es: ["Tu nombre y el trato del Asesor se ponen desde el chat, siempre con antes y después y tu sí. Sin PIN para un nombre reversible; el nombre de otra persona nunca se toma."],
    },
  },
  {
    version: "2.2.222",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A long feeling also fits",
      es: "Una sensación larga también cabe",
    },
    points: {
      en: ["A first-person state can be longer than a sigh and still be heard; the outside world is fenced by territory, not by one phrase."],
      es: ["Un estado en primera persona puede ser más largo que un suspiro y seguir oído; el mundo de fuera se cerca por territorio, no por una frase."],
    },
  },
  {
    version: "2.2.221",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A hollow in the chest is not a gap",
      es: "Un hueco en el pecho no es un hueco",
    },
    points: {
      en: ["Body metaphors are heard before session readers, and a short delete order is an action, not a frontier."],
      es: ["Las metáforas del cuerpo se oyen antes que los lectores de sesiones, y una orden corta de borrar es acción, no frontera."],
    },
  },
  {
    version: "2.2.220",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Passing by is also arriving",
      es: "Pasar a saludar también es llegar",
    },
    points: {
      en: ["The shape net learned its blind test: now what do I do, and just passing by the journal, while weather stays outside and data stays data."],
      es: ["La red por forma aprendió su prueba a ciegas: ahora qué hago yo y solo pasaba a saludar, mientras el clima sigue fuera y el dato sigue dato."],
    },
  },
  {
    version: "2.2.219",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Heard by shape, not by phrase",
      es: "Oído por forma, no por frase",
    },
    points: {
      en: ["A short human state that asks for no data is received as a person, with company and real doors, instead of a cold frontier. Data, crisis, secrets and actions still rule first."],
      es: ["Un estado humano corto que no pide dato se recibe como persona, con compañía y puertas reales, en vez de frontera fría. Dato, crisis, secreto y acción siguen mandando antes."],
    },
  },
  {
    version: "2.2.218",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The journal keeps you",
      es: "El diario sí te guarda",
    },
    points: {
      en: ["One of those days, remembering without fake chat memory, no couple verdict, the journal's first place and feeling off without a diagnosis."],
      es: ["De esos días, acordarse sin memoria fingida del chat, ningún veredicto de pareja, el primer lugar del diario y sentirse rara sin diagnóstico."],
    },
  },
  {
    version: "2.2.217",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Today can be just today",
      es: "Hoy puede ser solo hoy",
    },
    points: {
      en: ["A head somewhere else, a day with nothing, weekdays counted from the record, the latest with its scope, sleepiness without alarm and past pain without an invented cause."],
      es: ["La cabeza en otra parte, un día sin nada, días de semana contados del registro, lo último con su alcance, sueño sin alarma y dolor pasado sin causa inventada."],
    },
  },
  {
    version: "2.2.216",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A sigh is also heard",
      es: "Un suspiro también se oye",
    },
    points: {
      en: ["Puff, still there, dictated tiredness, not knowing what you feel, a real derived fact, past bleeding as data, and thanks that never covers the question."],
      es: ["Puff, sigues ahí, cansancio dictado, no saber qué sientes, un dato derivado real, sangrado pasado como dato y gracias que no tapa la pregunta."],
    },
  },
  {
    version: "2.2.215",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The shared book's rules, said plainly",
      es: "Las reglas del libro compartido, dichas claras",
    },
    points: {
      en: ["Who can delete what, proposals and their seven days, the whole book's cooling-off, the PIN that signs writing, and a correction recognized without a fake comparison."],
      es: ["Quién borra qué, las propuestas y sus siete días, el enfriamiento del libro entero, el PIN que firma escritura y una corrección reconocida sin comparación fingida."],
    },
  },
  {
    version: "2.2.214",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Holidays without a required face",
      es: "Las fiestas sin cara obligada",
    },
    points: {
      en: ["Christmas without assumed faith, a hard year believed, the year as stored data with no grade, and birthdays never faked."],
      es: ["Navidad sin fe supuesta, un año duro creído, el año como dato guardado sin nota y cumpleaños nunca fingidos."],
    },
  },
  {
    version: "2.2.213",
    date: "2026-12-10",
    level: "major",
    topic: "el-manual",
    title: {
      en: "Settings in their order",
      es: "Ajustes en su orden",
    },
    points: {
      en: ["Help and the app stands above Privacy and data, and About lives inside Privacy and data in its own fold."],
      es: ["Ayuda y la app va arriba de Privacidad y datos, y Acerca de vive dentro de Privacidad y datos en su propio despliegue."],
    },
  },
  {
    version: "2.2.212",
    date: "2026-12-10",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "When it is bigger than a journal",
      es: "Cuando es más grande que un diario",
    },
    points: {
      en: ["In a crisis the Advisor says its limit warmly and points to real help now, with no inventory and no promises it cannot keep."],
      es: ["En una crisis el Asesor dice su límite con calidez y pone a la persona con ayuda real ahora, sin inventario ni promesas que no puede cumplir."],
    },
  },
  {
    version: "2.2.211",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Tiredness, heard as tiredness",
      es: "El cansancio, oído como cansancio",
    },
    points: {
      en: ["Work eating you alive, coming home dead, quiet days with every stored reason, vacation and sleep without homework."],
      es: ["El trabajo que come, llegar muerto, días quietos con todos sus motivos guardados, vacaciones y dormir sin tarea."],
    },
  },
  {
    version: "2.2.210",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "From far away, without faking real time",
      es: "Desde lejos, sin fingir tiempo real",
    },
    points: {
      en: ["Writing from two devices, when the other hand sees it, conflict without overwriting, and encounters counted beside sessions."],
      es: ["Escribir desde dos aparatos, cuándo lo ve la otra mano, conflicto sin sobrescribir y encuentros contados junto a las sesiones."],
    },
  },
  {
    version: "2.2.209",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The stage you bring",
      es: "La etapa que traigas",
    },
    points: {
      en: ["A changing cycle is not one late period, a baby is not a comparison, and there is no age door.", "Four older doors bent by later cures were also put back: real words are not repaired into other words."],
      es: ["Un ciclo que cambia no es un atraso, un bebé no es una comparación y no hay puerta de edad.", "También volvieron cuatro puertas viejas dobladas por curas posteriores: una palabra real no se repara en otra."],
    },
  },
  {
    version: "2.2.208",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "No league table of people",
      es: "Sin tabla de posiciones de personas",
    },
    points: {
      en: ["Jealousy received without judgment, and no ranking rebuilt from behind."],
      es: ["Celos recibidos sin juicio, y ningún ranking reconstruido por detrás."],
    },
  },
  {
    version: "2.2.207",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Test me",
      es: "Pruébame",
    },
    points: {
      en: ["Trust with its basis visible, traps without vanity, and yesterday neither faked nor denied."],
      es: ["Confianza con base visible, trampa sin vanidad, y el ayer ni fingido ni negado."],
    },
  },
  {
    version: "2.2.206",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The party asks too",
      es: "La fiesta también pregunta",
    },
    points: {
      en: ["A good day, laughter, an anniversary, pride: joy without numbers as a prize."],
      es: ["Buen día, risa, aniversario, orgullo: alegría sin cifras como premio."],
    },
  },
  {
    version: "2.2.205",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Stay a while",
      es: "Quédate un rato",
    },
    points: {
      en: ["Company asked short is company given, without inventory underneath."],
      es: ["La compañía pedida corta es compañía dada, sin inventario debajo."],
    },
  },
  {
    version: "2.2.204",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "No gender directed at you",
      es: "Sin género dirigido a ti",
    },
    points: {
      en: ["A new answer had brought back what the social space had already cured. It is out again, whole."],
      es: ["Una respuesta nueva había traído de vuelta lo que el espacio social ya curó. Fuera otra vez, entero."],
    },
  },
  {
    version: "2.2.203",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The doubled letter",
      es: "La letra doblada",
    },
    points: {
      en: ["Scaredd, privatte, sleeep: dictation bends and the door still opens, without repairing real words."],
      es: ["Miedoo, privaddo, duermess: el dictado dobla y la puerta abre igual, sin reparar palabras reales."],
    },
  },
  {
    version: "2.2.202",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Substance before courtesy",
      es: "La sustancia antes que la cortesía",
    },
    points: {
      en: ["Three in the morning is no longer a common greeting, and take care of this answers the care."],
      es: ["Las tres de la mañana ya no son un saludo común, y cuida esto contesta el cuidado."],
    },
  },
  {
    version: "2.2.201",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Three in the morning",
      es: "Las tres de la mañana",
    },
    points: {
      en: ["Company without numbers, something real from before, and care said honestly: closed and encrypted, no watching promised."],
      es: ["Compañía sin cifras, algo real de antes, y el cuidado dicho honesto: cerrado y cifrado, sin vigilancia prometida."],
    },
  },
  {
    version: "2.2.200",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Two words are enough",
      es: "Dos palabras bastan",
    },
    points: {
      en: ["Hey. Bad day. I'm scared. Is this private? The short mouth is heard, with limits where limits live."],
      es: ["Ey. Mal día. Tengo miedo. ¿Esto es privado? La boca corta se escucha, con límites donde los hay."],
    },
  },
  {
    version: "2.2.199",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Ten years, and if I am gone",
      es: "Diez años, y si yo falto",
    },
    points: {
      en: ["No promise no app can keep: what outlives Vela is the copy you keep outside, and no one inherits by design."],
      es: ["Sin promesa que ninguna app pueda cumplir: lo que sobrevive a Vela es la copia que guardas fuera, y nadie hereda por diseño."],
    },
  },
  {
    version: "2.2.198",
    date: "2026-12-10",
    level: "minor",
    topic: "copias",
    title: {
      en: "Stolen, broken, sent",
      es: "Robado, roto, enviado",
    },
    points: {
      en: ["A stolen phone, a broken screen, WhatsApp, a copy for your partner, glasses and one free hand."],
      es: ["Teléfono robado, pantalla rota, WhatsApp, copia para la pareja, gafas y una mano libre."],
    },
  },
  {
    version: "2.2.197",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The same life, another mouth",
      es: "La misma vida, otra boca",
    },
    points: {
      en: ["We are done, I lost her, I am late, what if it is positive: the warmth holds when the words change."],
      es: ["Se acabó, la perdí, tengo un atraso, y si sale positiva: el trato aguanta cuando cambian las palabras."],
    },
  },
  {
    version: "2.2.196",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "On your own, named",
      es: "En solitario, nombrado",
    },
    points: {
      en: ["A journal with no partner assumed, and the empty name no longer prints in any answer."],
      es: ["Un diario sin pareja supuesta, y el nombre vacío ya no se imprime en ninguna respuesta."],
    },
  },
  {
    version: "2.2.195",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Reaching the app",
      es: "Llegar a la app",
    },
    points: {
      en: ["Text size, screen reader, dictation, motion and noise, with the real doors and no seal not earned."],
      es: ["Letra, lector de pantalla, dictado, movimiento y ruido, con las puertas reales y sin sello no ganado."],
    },
  },
  {
    version: "2.2.194",
    date: "2026-12-10",
    level: "minor",
    topic: "copias",
    title: {
      en: "The last door",
      es: "La última puerta",
    },
    points: {
      en: ["A new phone, selling the old one and a forgotten passphrase, with the open old phone named before it is erased."],
      es: ["Teléfono nuevo, vender el viejo y la frase olvidada, con el viejo abierto nombrado antes de borrarlo."],
    },
  },
  {
    version: "2.2.193",
    date: "2026-12-10",
    level: "minor",
    topic: "copias",
    title: {
      en: "Two copies, said whole",
      es: "Dos copias, dichas enteras",
    },
    points: {
      en: ["The sealed backup and the clear spreadsheet, field by field, and the Manual no longer promises a readable JSON that never existed."],
      es: ["El respaldo sellado y la hoja en claro, campo por campo, y el Manual ya no promete un JSON legible que nunca existió."],
    },
  },
  {
    version: "2.2.192",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Discreet is not a lock",
      es: "Discreto no es candado",
    },
    points: {
      en: ["Secrets, hiding in a shared book and watching the other hand, answered whole: one view, no eyes, no read notices."],
      es: ["Secretos, esconder en un libro compartido y vigilar a la otra mano, contestado entero: una vista, sin ojos y sin avisos de lectura."],
    },
  },
  {
    version: "2.2.191",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The test is what knows",
      es: "La prueba es la que sabe",
    },
    points: {
      en: ["Pain today, a delay that worries and fear before a test: no diagnosis, no probability, and no one else's body as the answer."],
      es: ["Dolor de hoy, un retraso que preocupa y miedo antes de una prueba: sin diagnóstico, sin probabilidad y sin el cuerpo de otra persona como respuesta."],
    },
  },
  {
    version: "2.2.190",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "No yardstick",
      es: "Sin vara",
    },
    points: {
      en: ["Quiet months, desire that drops, normal people and shame: Vela holds no population and no norm, and says so as a fact."],
      es: ["Meses quietos, deseo que baja, la gente normal y la vergüenza: Vela no tiene población ni norma, y lo dice como hecho."],
    },
  },
  {
    version: "2.2.189",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What begins",
      es: "Lo que empieza",
    },
    points: {
      en: ["A pregnancy told now, a baby who arrived and someone new, with the exact door and no one else's data as the answer."],
      es: ["Un embarazo dicho ahora, un bebé que llegó y alguien nuevo, con la puerta exacta y sin datos de otra persona como respuesta."],
    },
  },
  {
    version: "2.2.188",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What ended",
      es: "Lo que terminó",
    },
    points: {
      en: ["An ending, a death told now, stories that should not return alone, a day it hurts to look, and silence, all without numbers."],
      es: ["Un final, una muerte dicha ahora, historias que no vuelvan solas, un día en que duele mirar y silencio, todo sin cifras."],
    },
  },
  {
    version: "2.2.187",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Warmth without inventory",
      es: "Trato sin inventario",
    },
    points: {
      en: ["Answers of company, anger or affection no longer carry the session count underneath."],
      es: ["Las respuestas de compañía, enojo o cariño ya no traen la cuenta de sesiones debajo."],
    },
  },
  {
    version: "2.2.186",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Anger is not an introduction",
      es: "El enojo no es una presentación",
    },
    points: {
      en: ["Being angry with someone no longer reads as claiming to be them, and affection and a special day answer with warmth and a basis."],
      es: ["Estar enojado con alguien ya no se lee como decir que eres esa persona, y el cariño y un día especial contestan con calor y base."],
    },
  },
  {
    version: "2.2.185",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The other hand",
      es: "La otra mano",
    },
    points: {
      en: ["Saying a name names a stored person without identifying anyone, and no hand is ever served the other's identity or words."],
      es: ["Decir un nombre nombra una persona guardada sin identificar a nadie, y a ninguna mano se le sirve la identidad ni las palabras de la otra."],
    },
  },
  {
    version: "2.2.184",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The old journal",
      es: "El diario viejo",
    },
    points: {
      en: ["Years are named instead of flattened, archived people are neither deleted nor gone, and something good from years ago keeps its reach."],
      es: ["Los años se nombran en vez de aplastarse, las archivadas no están borradas ni muertas y algo bonito de hace años guarda su alcance."],
    },
  },
  {
    version: "2.2.183",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Each source with its name",
      es: "Cada fuente con su nombre",
    },
    points: {
      en: ["A tracker person is no longer dressed as your stored partner, and children, an unlocked phone and renaming again answer plainly."],
      es: ["La persona del seguidor ya no se disfraza de pareja guardada, y los hijos, el teléfono desbloqueado y renombrar otra vez contestan claro."],
    },
  },
  {
    version: "2.2.182",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "One beginning, read once",
      es: "Un comienzo, leído una vez",
    },
    points: {
      en: ["How long we have been at this now reads the journal's real creation date through the same door as its origin."],
      es: ["Desde cuándo estamos en esto ahora lee la fecha real de creación por la misma puerta que el origen del diario."],
    },
  },
  {
    version: "2.2.181",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Fear, night and something good",
      es: "Miedo, noche y algo bonito",
    },
    points: {
      en: ["Who else could read this, a lost phone in both branches, what is missing about you, a sleepless night and something good with a basis."],
      es: ["Quién más podría leer esto, el teléfono perdido en sus dos ramas, qué falta de ti, una noche sin dormir y algo bonito con base."],
    },
  },
  {
    version: "2.2.180",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "One circle, counted once",
      es: "Un círculo, contado una vez",
    },
    points: {
      en: ["Your introduction from what is stored now counts the same people your circle names, archived included."],
      es: ["Tu presentación con lo guardado ahora cuenta a las mismas personas que nombra tu círculo, archivadas incluidas."],
    },
  },
  {
    version: "2.2.179",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The same person, other words",
      es: "La misma gente, otra boca",
    },
    points: {
      en: ["Whether what you type leaves your phone, who you share this journal with, an introduction from what is stored, and company without numbers now reach their doors."],
      es: ["Si lo que escribes sale de tu teléfono, con quién compartes este diario, presentarte con lo guardado y compañía sin números ya llegan a su puerta."],
    },
  },
  {
    version: "2.2.178",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The first day, without false doors",
      es: "El primer día, sin puertas falsas",
    },
    points: {
      en: ["An empty journal no longer offers stories, dates or patterns it does not hold yet. It offers the doors that exist today."],
      es: ["Un diario vacío ya no ofrece historias, fechas ni patrones que todavía no guarda. Ofrece las puertas que existen hoy."],
    },
  },
  {
    version: "2.2.177",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "\"Who am I here?\" is heard too",
      es: "«¿Quién soy aquí?» también se oye",
    },
    points: {
      en: ["The short form no longer needs the whole journal named to reach your stored name."],
      es: ["La forma corta ya no necesita nombrar el diario entero para llegar a tu nombre guardado."],
    },
  },
  {
    version: "2.2.176",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A greeting no longer swallows your question",
      es: "Un saludo ya no se come tu pregunta",
    },
    points: {
      en: ["\"Hi, who am I in this journal?\" now answers the question, in either language or both at once."],
      es: ["«Hola, ¿quién soy en este diario?» ya contesta la pregunta, en una lengua o en las dos a la vez."],
    },
  },
  {
    version: "2.2.175",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Typed in a hurry, still heard",
      es: "Escrito con prisa, igual se oye",
    },
    points: {
      en: ["A dropped or swapped letter no longer loses the Advisor, and a bare \"and you?\" gets an honest door instead of an inventory."],
      es: ["Una letra comida o cruzada ya no pierde al Asesor, y un «¿y tú?» a secas recibe una puerta honesta en vez de un inventario."],
    },
  },
  {
    version: "2.2.174",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Anger, affection and boredom, received",
      es: "Enojo, cariño y aburrimiento, recibidos",
    },
    points: {
      en: ["The Advisor takes no offense, keeps its role clear, and offers real doors of the journal when you do not know what to ask."],
      es: ["El Asesor no se ofende, mantiene claro su papel y ofrece puertas reales del diario cuando no sabes qué preguntar."],
    },
  },
  {
    version: "2.2.173",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor's small talk assumes no gender",
      es: "El trato del Asesor no supone género",
    },
    points: {
      en: ["Its greetings and farewells no longer put a gender on you or on itself."],
      es: ["Sus saludos y despedidas ya no te ponen género a ti ni a sí mismo."],
    },
  },
  {
    version: "2.2.172",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A morning goodbye no longer sends you to sleep",
      es: "Una despedida de mañana ya no te manda a dormir",
    },
    points: {
      en: ["Good night now belongs to the night, or to a farewell that names it."],
      es: ["Buenas noches queda para la noche, o para una despedida que la nombra."],
    },
  },
  {
    version: "2.2.171",
    date: "2026-12-10",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "The Advisor keeps company",
      es: "El Asesor acompaña",
    },
    points: {
      en: [
        "Say hello, thank it, say good night, ask badly, ask for a joke or tell it the day was hard. It answers warmly and truthfully, without invented feelings or therapy.",
      ],
      es: [
        "Salúdalo, dale las gracias, dile buenas noches, pregúntale mal, pídele un chiste o cuéntale que el día pesó. Contesta con calidez y verdad, sin sentimientos inventados ni terapia.",
      ],
    },
  },
  {
    version: "2.2.170",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "One view of the open book, your appearance, and an honest return",
      es: "Una sola vista del libro abierto, tu apariencia y un regreso honesto",
    },
    points: {
      en: [
        "The Advisor does not know who holds the phone and PINs create no private reading view. It reads how your Vela is set up without turning a theme into a trait, and serves what waits without inventing your absence.",
      ],
      es: [
        "El Asesor no sabe quién tiene el teléfono y los PIN no crean una vista privada de lectura. Lee cómo tienes puesta tu Vela sin convertir un tema en rasgo, y sirve lo que espera sin inventar tu ausencia.",
      ],
    },
  },
  {
    version: "2.2.169",
    date: "2026-12-10",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "The Advisor knows you in your journal",
      es: "El Asesor te conoce en tu diario",
    },
    points: {
      en: [
        "Your stored name, how Vela speaks about you, when the journal began, the people and life dates around you, what it does not know about your age or home, and how your record moves over time. Your anniversary is never again its history with you.",
      ],
      es: [
        "Tu nombre guardado, cómo habla Vela de ti, desde cuándo nace el diario, las personas y fechas de tu vida, lo que no sabe de tu edad o tu casa, y cómo se mueve tu registro en el tiempo. Tu aniversario nunca vuelve a ser su historia contigo.",
      ],
    },
  },
  {
    version: "2.2.168",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor closes its mirror: key, deletion, updates and sleep",
      es: "El Asesor cierra su espejo: clave, borrado, actualizaciones y sueño",
    },
    points: {
      en: [
        "It does not know your passphrase, but names the derived key parked on this device and the lock around it. It also says what each deletion removes, how versions arrive and that it neither sleeps nor dreams.",
      ],
      es: [
        "No conoce tu frase, pero nombra la clave derivada aparcada en este dispositivo y el candado que la rodea. También dice qué quita cada borrado, cómo llegan las versiones y que no duerme ni sueña.",
      ],
    },
  },
  {
    version: "2.2.167",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor says what it can sense, what the map sends and what time it keeps",
      es: "El Asesor dice qué puede sentir, qué manda el mapa y qué tiempo guarda",
    },
    points: {
      en: [
        "No camera, photos, screen, other apps or live location in the chat. If you open Map address, it names the permission and the coordinates sent to make an address. Its time is your device's clock.",
      ],
      es: [
        "Sin cámara, fotos, pantalla, otras apps ni ubicación viva en el chat. Si abres Dirección en mapa, nombra el permiso y las coordenadas que se mandan para hacer una dirección. Su hora es el reloj de tu dispositivo.",
      ],
    },
  },
  {
    version: "2.2.166",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor names its role, its limits and the trust you can check",
      es: "El Asesor nombra su papel, sus límites y la confianza que puedes comprobar",
    },
    points: {
      en: [
        "It is not a therapist or a human friend, it does not judge or decide your life from a pattern, and it can explain lying, trust, voice, cost, accounts and answering without internet.",
      ],
      es: [
        "No es terapeuta ni amigo humano, no juzga ni decide tu vida desde un patrón, y puede explicar la mentira, la confianza, la voz, el costo, la cuenta y cómo contesta sin internet.",
      ],
    },
  },
  {
    version: "2.2.165",
    date: "2026-12-10",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor also says what it is not, and tells its own history",
      es: "El Asesor también dice lo que no es, y cuenta su historia",
    },
    points: {
      en: [
        "Ask about its face, age, gender, tastes, creator, affection, languages or history. It has no body, favorites or attachment, invents no signature, lives in Spanish and English, and reads the live version's note when you ask what changed in it.",
      ],
      es: [
        "Pregunta por su cara, edad, género, gustos, creador, apego, idiomas o historia. No tiene cuerpo, favoritos ni apego, no inventa una firma, vive en español e inglés y lee la nota de la versión viva cuando preguntas qué cambió en él.",
      ],
    },
  },
  {
    version: "2.2.164",
    date: "2026-12-10",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "The Advisor can now answer about itself",
      es: "El Asesor ya puede responder sobre sí mismo",
    },
    points: {
      en: [
        "Ask who you are talking to, where it runs, whether your question leaves your phone, what sync stores, whether it remembers this chat, learns from you or listens in the background. It answers plainly from how Vela really works.",
        "It can also say where a number comes from, how it can be wrong, how a record is corrected and what it does not know about you. It does not pretend to feel, keep a chat history or save a session just because you told it here.",
      ],
      es: [
        "Pregunta con quién estás hablando, dónde se ejecuta, si tu pregunta sale del teléfono, qué guarda la sincronización, si recuerda este chat, aprende de ti o escucha en segundo plano. Responde con claridad desde cómo Vela funciona de verdad.",
        "También puede decir de dónde sale un número, cómo puede equivocarse, cómo se corrige un registro y qué no sabe de ti. No finge sentir, guardar el historial del chat ni guardar una sesión solo porque se la contaste aquí.",
      ],
    },
  },
  {
    version: "2.2.163",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Your partner counts as your partner, and the journal says what it stores about you",
      es: "Tu pareja cuenta como tu pareja, y el diario dice lo que guarda de ti",
    },
    points: {
      en: [
        "Ask how many sessions you have with your partner, or what your partner wrote, and the answer is hers, not the whole diary's. And ask what is stored about you, what the journal knows about you or what data of yours is kept, and the journal answers from what it stores: your name, your sessions, your writings, your encounters and your trackers.",
      ],
      es: [
        "Pregunta cuántas sesiones tienes con tu pareja, o qué escribió tu pareja, y la respuesta es la suya, no la de todo el diario. Y pregunta qué hay guardado de ti, qué sabe el diario de ti o qué datos tuyos se guardan, y el diario responde desde lo que guarda: tu nombre, tus sesiones, tus escritos, tus encuentros y tus seguidores.",
      ],
    },
  },
  {
    version: "2.2.162",
    date: "2026-12-08",
    level: "minor",
    topic: "archivar",
    title: {
      en: "The book answers to its other names, and the archive to hidden and set aside",
      es: "El libro responde por sus otros nombres, y el archivo por escondidas y apartadas",
    },
    points: {
      en: [
        "Ask how many sessions are in your register or your notes, or what the latest thing in your notes is, and the book answers with its count and its last session. And the people you have hidden or set aside count and name as the archived they are.",
      ],
      es: [
        "Pregunta cuántas sesiones hay en tu registro o en tus notas, o qué es lo último que hay en tus apuntes, y el libro responde con su conteo y con su última sesión. Y las personas que tienes escondidas o apartadas cuentan y se nombran como las archivadas que son.",
      ],
    },
  },
  {
    version: "2.2.161",
    date: "2026-12-08",
    level: "minor",
    topic: "historias",
    title: {
      en: "Stories answer to memories, and being late has its answer",
      es: "Las historias responden por recuerdos, y el atraso tiene su respuesta",
    },
    points: {
      en: [
        "Ask what memories came back today, what resurfaces this week, or which story came back last, in the words you would use, and the Stories answer from their own reader. And whether you are late is now answered against the stored cycle: no delay, or its days.",
      ],
      es: [
        "Pregunta qué recuerdos resurgieron hoy, qué resurge esta semana o cuál fue la última historia que resurgió, con las palabras que usarías, y las Historias responden desde su propio lector. Y si tienes algún atraso se contesta ya contra el ciclo guardado: que no hay, o sus días.",
      ],
    },
  },
  {
    version: "2.2.160",
    date: "2026-12-08",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Encounters answer to dates and outings, and the longest time has its question",
      es: "Los encuentros responden por citas y salidas, y la vez más larga tiene su pregunta",
    },
    points: {
      en: [
        "Ask how many dates or outings you have saved, or when your last one was, in the words you would use, and the encounters answer with their count and their most recent one. And which time took the longest now names the longest session.",
      ],
      es: [
        "Pregunta cuántas citas o salidas tienes guardadas, o cuándo fue la última, con las palabras que usarías, y los encuentros responden con su conteo y con el más reciente. Y cuál fue la vez que más tardó nombra ya la sesión más larga.",
      ],
    },
  },
  {
    version: "2.2.159",
    date: "2026-12-08",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Problems count what there was, and quiet days answer to their everyday names",
      es: "Los problemas cuentan lo que hubo, y los días quietos responden a sus nombres de todos los días",
    },
    points: {
      en: [
        "Ask how many times there was pain, fatigue or spotting, in the words you would use, and each count is its own problem's, never the whole diary; the times with no problem count too. Quiet days now answer to blank days and days with nothing as well, and your last quiet day names its mark.",
      ],
      es: [
        "Pregunta cuántas veces hubo dolor, fatiga o manchado, con las palabras que usarías, y cada conteo es el de su problema, nunca el del diario entero; las veces sin ningún problema también cuentan. Los días quietos responden ya por días en blanco y días sin nada también, y tu último día tranquilo nombra su marca.",
      ],
    },
  },
  {
    version: "2.2.158",
    date: "2026-12-08",
    level: "minor",
    topic: "el-ciclo",
    title: {
      en: "The cycle's new answers name their day with its number",
      es: "Las respuestas nuevas del ciclo nombran su día con su número",
    },
    points: {
      en: [
        "Two of the cycle's newest answers printed a gap where the day number belongs. They now name the day of the cycle with its number, like the rest of the reading.",
      ],
      es: [
        "Dos de las respuestas más nuevas del ciclo traían un hueco donde va el número del día. Ya nombran el día del ciclo con su número, como el resto de la lectura.",
      ],
    },
  },
  {
    version: "2.2.157",
    date: "2026-12-08",
    level: "minor",
    topic: "el-ciclo",
    title: {
      en: "Home answers to its room and its bed, and the cycle answers its yes or no",
      es: "La casa responde por su cuarto y su cama, y el ciclo contesta su sí o su no",
    },
    points: {
      en: [
        "Ask how many times it was in the room or in bed and the count is the home's own, and the hotel counts the same in English. The cycle now answers whether your period already came this month and which day your last one started, and whether you are in your fertile window today is answered with its yes or no first.",
      ],
      es: [
        "Pregunta cuántas veces fue en el cuarto o en la cama y el conteo es el de la casa, y el hotel cuenta igual en inglés. El ciclo contesta ya si tu regla ya bajó este mes y qué día empezó la última, y si hoy estás en tu ventana fértil se contesta primero con su sí o su no.",
      ],
    },
  },
  {
    version: "2.2.156",
    date: "2026-12-08",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Protection counts its own sessions, and stars are the stored rating",
      es: "La protección cuenta sus sesiones, y las estrellas son la nota guardada",
    },
    points: {
      en: [
        "Ask how many times you went unprotected or used a condom, in the words you would use, and the count is that field's own, not the whole diary. The last time now names its stored method, or says honestly that none was noted, and how many stars you gave a session answers with its stored rating.",
      ],
      es: [
        "Pregunta cuántas veces lo hicieron a pelo o usaron condón, con las palabras que usarías, y el conteo es el de ese campo, no el del diario entero. La última vez nombra ya su método guardado, o dice con honestidad que no quedó anotado, y cuántas estrellas le diste a una sesión responde con su nota guardada.",
      ],
    },
  },
  {
    version: "2.2.155",
    date: "2026-12-08",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The session answers to its street names too",
      es: "La sesión responde también a sus nombres de la calle",
    },
    points: {
      en: [
        "Count them or ask for the last one with the words people actually use: the count of «polvos» reads as the count of sessions, and the last time answers in English with its everyday forms too.",
      ],
      es: [
        "Cuéntalas o pide la última con las palabras que la gente usa: el conteo de «polvos» se lee como el conteo de sesiones, y la última vez responde también en inglés con sus formas de todos los días.",
      ],
    },
  },
  {
    version: "2.2.154",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Her voice and your words answer to all their names",
      es: "Su voz y tus palabras responden a todos sus nombres",
    },
    points: {
      en: [
        "Name the writings the way people name them: what she put, her comment, where her voice lives, your words, your oldest or most recent comment. Each name now reaches the same reading, in both languages.",
      ],
      es: [
        "Nombra las escrituras como la gente las nombra: lo que puso ella, su comentario, dónde vive su voz, mis palabras, mi comentario más viejo o el más reciente. Cada nombre llega ya a la misma lectura, en los dos idiomas.",
      ],
    },
  },
  {
    version: "2.2.153",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Your own window is read, and a topic decides its hand",
      es: "Tu propia ventana se lee, y un asunto decide su mano",
    },
    points: {
      en: [
        "Ask what you wrote in a month or last week and only that stretch answers: an empty week reads empty. Ask whose a word is, or what either of you wrote about a topic, and the answer names its author or says honestly that no stored text touches that word.",
      ],
      es: [
        "Pregunta qué escribiste en un mes o la semana pasada y solo ese tramo responde: una semana vacía se lee vacía. Pregunta de quién es una palabra, o qué escribió cada uno sobre un asunto, y la respuesta nombra a su autor o dice con honestidad que ningún texto guardado toca esa palabra.",
      ],
    },
  },
  {
    version: "2.2.152",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Her name and her verb survive dictation's deeper bends",
      es: "Su nombre y su verbo aguantan las vueltas hondas del dictado",
    },
    points: {
      en: [
        "Dictate her name with a letter dropped, swapped or slipped in, and the authorship readings still find her: what she wrote, how many times, her notes. The count word and the verb in their dictated shapes reach the same door.",
      ],
      es: [
        "Dicta su nombre con una letra caída, cambiada o metida, y las lecturas de la autoría la siguen encontrando: lo que escribió, cuántas veces, sus notas. La palabra del conteo y el verbo en su forma dictada llegan a la misma puerta.",
      ],
    },
  },
  {
    version: "2.2.151",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Her voice count survives the dictated form too",
      es: "El conteo de su voz aguanta también la forma dictada",
    },
    points: {
      en: [
        "Dictate the count of her writings the way it sounds, with the dropped letter, and the answer still counts her voice: her sessions with words are not confused with every session you had with her.",
      ],
      es: [
        "Dicta el conteo de sus escrituras tal como suena, con la letra caída, y la respuesta sigue contando su voz: sus sesiones con palabras no se confunden con todas las sesiones que tuviste con ella.",
      ],
    },
  },
  {
    version: "2.2.150",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "The two hands can be compared, and encounters keep their author",
      es: "Las dos manos ya se comparan, y los encuentros guardan su autor",
    },
    points: {
      en: [
        "Ask who has written more, you or her, and the answer sets the two measures side by side: texts against texts, and her voice counted on its own. What is written in an encounter is read as its author's: her voice does not live there, and the encounter's comment is yours.",
      ],
      es: [
        "Pregunta quién ha escrito más, tú o ella, y la respuesta pone las dos medidas una junto a otra: textos contra textos, y su voz contada aparte. Lo escrito en un encuentro se lee como de su autor: su voz no vive ahí, y el comentario del encuentro es tuyo.",
      ],
    },
  },
  {
    version: "2.2.149",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "A shared session now reads with both its voices",
      es: "Una sesión compartida ya se lee con sus dos voces",
    },
    points: {
      en: [
        "Ask what the two of you wrote in one session and the answer reads both voices, hers and yours, each with what it holds. What she wrote about you is read in her words, never assumed, and her first session is told apart from her first words.",
      ],
      es: [
        "Pregunta qué escribieron los dos en una sesión y la respuesta lee las dos voces, la de ella y la tuya, cada una con lo suyo. Lo que ella escribió sobre ti se lee en sus palabras, nunca se supone, y su primera sesión se distingue de sus primeras palabras.",
      ],
    },
  },
  {
    version: "2.2.148",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "The authorship reading learned its window and her ratings",
      es: "La lectura de autoría aprendió su ventana y las notas de ella",
    },
    points: {
      en: [
        "Ask what she wrote last week or this month, and the answer stays inside the window you named: her voices there are counted as voices, with no words where she left none. Her ratings have a door now, session by session, and your own writings are read whole — your words and your session notes together, with your last one dated right.",
      ],
      es: [
        "Pregunta qué escribió la semana pasada o este mes, y la respuesta se queda dentro de la ventana que nombraste: sus voces de ahí se cuentan como voces, sin palabras donde no dejó ninguna. Sus notas ya tienen puerta, sesión por sesión, y tus escrituras se leen enteras: tus palabras y tus notas de sesión juntas, con tu última fechada bien.",
      ],
    },
  },
  {
    version: "2.2.147",
    date: "2026-12-08",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "The Advisor now reads the shared book by its authorship",
      es: "El Asesor ya lee el libro compartido por su autoría",
    },
    points: {
      en: [
        "Ask who wrote what, and the answer keeps the two hands apart: her voice lives in her sessions, and her words are only the ones that voice carries — her sessions are no longer counted as her writings, her only text is no longer served as her last one, and your own texts are read as yours.",
      ],
      es: [
        "Pregunta quién escribió qué, y la respuesta mantiene las dos manos separadas: su voz vive en sus sesiones, y sus palabras son solo las que esa voz trae; sus sesiones ya no se cuentan como sus escritos, su único texto ya no se sirve como el de su última vez, y tus textos se leen como tuyos.",
      ],
    },
  },
  {
    version: "2.2.146",
    date: "2026-12-07",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "The small compass in the top bar takes you straight to your Advisor",
      es: "La brújula pequeña de la barra de arriba te lleva derecho a tu Asesor",
    },
    points: {
      en: [
        "The Advisor lived inside Statistics, and finding it took the whole road. It has the direct access Faro has: a small compass in the top bar, on every screen. Tap it and the Advisor's card opens with the asking bar ready, so the question you came with is the only step left.",
      ],
      es: [
        "El Asesor vivía dentro de Estadísticas, y encontrarlo pedía el camino entero. Ya tiene el acceso directo que Faro tiene: una brújula pequeña en la barra de arriba, en toda pantalla. Tócala y la tarjeta del Asesor se abre con la barra de preguntas lista, para que la pregunta que traías sea el único paso que quede.",
      ],
    },
  },
  {
    version: "2.2.145",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "The hour question said without its h is answered as the hour again",
      es: "La pregunta por la hora dicha sin su h vuelve a contestarse como la hora",
    },
    points: {
      en: [
        "Asked with the word for hour missing its h, the question for a session's time was answered with the whole summary, or with its date when a person scoped it: the time arm and its cession guard read only the whole word. They read its spoken form now, and the hour answers in every scope.",
      ],
      es: [
        "Preguntada con la palabra de la hora sin su h, la pregunta por la hora de una sesión se contestaba con el resumen entero, o con su fecha cuando una persona la acotaba: el brazo de la hora y su guardia de cesión solo leían la palabra entera. Ya leen su forma hablada, y la hora contesta en todo alcance.",
      ],
    },
  },
  {
    version: "2.2.144",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "The word for ten said with its z as s keeps its stated hour again",
      es: "La palabra de las diez dicha con su z en s vuelve a guardar su hora dicha",
    },
    points: {
      en: [
        "Dictated with the z of its ten said as s, an entry lost its stated hour in the morning frame: the deformed-number map carried no family for the z. The map carries the date map's z families now, and the hour files stated, at its true value, beside its deformed band.",
      ],
      es: [
        "Dictada con la z de su diez dicha s, una entrada perdía su hora dicha en el marco de la mañana: el mapa de números deformados no traía familia para la z. El mapa ya trae las familias de la z del mapa de fechas, y la hora se archiva dicha, en su valor verdadero, junto a su banda deformada.",
      ],
    },
  },
  {
    version: "2.2.143",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "A morning said with its band deformed files its morning hour again",
      es: "Una mañana dicha con su banda deformada vuelve a archivar su hora de la mañana",
    },
    points: {
      en: [
        "Dictated with the word for its part of day deformed, an entry filed the afternoon hour marked as stated, in both languages: the band had no deformed reader, and the bare-hour convention filled the gap with a false hour carrying the stated mark. The band's words travel with their one-letter-dropped variants now, inside their frames, and the morning files its morning.",
      ],
      es: [
        "Dictada con la palabra de su banda deformada, una entrada archivaba la hora de la tarde marcada como dicha, en los dos idiomas: la banda no tenía lector deformado, y la convención de la hora sin banda llenaba el hueco con una hora falsa con la marca de dicha. Las palabras de la banda ya viajan con sus variantes de una letra caída, dentro de sus marcos, y la mañana archiva su mañana.",
      ],
    },
  },
  {
    version: "2.2.142",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "The minutes said with their unit deformed file again, the spoken article of the half counts, and the English plural compound reads its half",
      es: "Los minutos dichos con su unidad deformada vuelven a archivar, el artículo hablado de la mitad cuenta, y el compuesto plural inglés ya lee su mitad",
    },
    points: {
      en: [
        "Dictated with its unit's o dropped, a duration in minutes filed nothing; the minutes pass reads the deformed unit now. The half said with its spoken article filed only the hour; the compound frame takes that article now. And the English compound of two hours never read its half, not even clean; its frame covers the plural sizes now, and durations file whole.",
      ],
      es: [
        "Dictada con la o de su unidad caída, una duración en minutos no archivaba nada; el pase de minutos ya lee la unidad deformada. La mitad dicha con su artículo hablado archivaba solo la hora; el marco compuesto ya toma ese artículo. Y el compuesto inglés de dos horas no leía su mitad en ninguna forma, ni limpio; su marco ya cubre los tamaños en plural, y las duraciones se archivan enteras.",
      ],
    },
  },
  {
    version: "2.2.141",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "The English hour said without its h files its duration again, and the Spanish plural compound reads its half",
      es: "La hora inglesa dicha sin su h vuelve a archivar su duración, y el compuesto plural español ya lee su mitad",
    },
    points: {
      en: [
        "Dictated in English with its unit's h dropped, an entry lost its whole duration in every form: its frames read only the clean unit. The frames read the deformed unit now. And the Spanish compound of two or three hours never read its half, not even clean; its frame covers the plural sizes now, and the duration files whole in both languages.",
      ],
      es: [
        "Dictada en inglés con la h de su unidad caída, una entrada perdía su duración entera en todas sus formas: sus marcos se leían solo con la unidad limpia. Los marcos ya leen la unidad deformada. Y el compuesto español de dos o tres horas no leía su mitad en ninguna forma, ni limpio; su marco ya cubre los tamaños en plural, y la duración se archiva entera en los dos idiomas.",
      ],
    },
  },
  {
    version: "2.2.140",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "The Spanish compound duration said with both halves deformed keeps its half hour again",
      es: "La duración compuesta española dicha con sus dos mitades deformadas vuelve a guardar su media hora",
    },
    points: {
      en: [
        "Dictated with its unit and its half both deformed, an entry filed an hour where an hour and a half was said: the compound frame read only with the clean unit. The frame reads the deformed unit now, in the compound and in the half-first form, and the duration files whole.",
      ],
      es: [
        "Dictada con su unidad y su mitad deformadas, una entrada archivaba una hora donde se dijo una hora y media: el marco compuesto se leía solo con la unidad limpia. El marco ya lee la unidad deformada, en el compuesto y en la forma de la mitad primero, y la duración se archiva entera.",
      ],
    },
  },
  {
    version: "2.2.139",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "The English plural of the bleeding class said deformed files its field again",
      es: "El plural inglés de la clase de sangrado dicho deformado vuelve a archivar su campo",
    },
    points: {
      en: [
        "Dictated in English with its plural deformed, an entry lost its bleeding field: its settled stem did not cover the split form. The batch reader's bleeding rule reads the deformed stem now, and the entry files its problem like its clean twin.",
      ],
      es: [
        "Dictada en inglés con su plural deformado, una entrada perdía su campo de sangrado: su tallo asentado no cubría la forma partida. La regla de sangrado del lector de lotes ya lee el tallo deformado, y la entrada archiva su problema como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.138",
    date: "2026-12-07",
    level: "minor",
    topic: "el-ciclo",
    title: {
      en: "The cycle day asked in English with its word deformed reaches its door again",
      es: "El día del ciclo preguntado en inglés con su palabra deformada vuelve a alcanzar su puerta",
    },
    points: {
      en: [
        "Asked in English with the y of its central word said as i, the cycle-day question lost its door: that word is not a route word and no repair family makes that change. The cycle door knows the deformed word now, and the question answers like its clean twin.",
      ],
      es: [
        "Preguntada en inglés con la y de su palabra central dicha i, la pregunta por el día del ciclo perdía su puerta: esa palabra no es de ruta y ninguna familia de la reparación hace ese cambio. La puerta del ciclo ya conoce la palabra deformada, y la pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.137",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The test count by result said deformed keeps its filter again",
      es: "El conteo de pruebas por resultado dicho deformado vuelve a guardar su filtro",
    },
    points: {
      en: [
        "Asked with the result word deformed, the count of tests by result lost its filter and the count of test events answered in its place, in both results and both languages. The pregnancy reader reads the deformed stems of its result words now, and the filtered count answers like its clean twin.",
      ],
      es: [
        "Preguntado con la palabra del resultado deformada, el conteo de pruebas por resultado perdía su filtro y el conteo de eventos de pruebas contestaba en su lugar, en los dos resultados y en los dos idiomas. El lector de embarazo ya lee los tallos deformados de sus palabras del resultado, y el conteo con filtro contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.136",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The session count in English with its word split reaches its door again",
      es: "El conteo de sesiones en inglés con su palabra partida vuelve a alcanzar su puerta",
    },
    points: {
      en: [
        "The count of sessions asked in English with the double s split lost its door: the split form is also a variant of the Spanish plural, so the dictation repair excludes it as ambiguous. The count's own class reads the split form now.",
      ],
      es: [
        "El conteo de sesiones preguntado en inglés con la doble s partida perdía su puerta: la forma partida es también variante del plural español, así que la reparación del dictado la excluye por ambigua. La clase misma del conteo ya lee la forma partida.",
      ],
    },
  },
  {
    version: "2.2.135",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The journal's own name said deformed is no longer read as an unknown scope",
      es: "El nombre del diario dicho deformado ya no se lee como un alcance desconocido",
    },
    points: {
      en: [
        "Asked with the journal's name deformed, the session count was captured by the scope guard and answered with its unknown-scope frontier in both languages, as if the journal itself were a place or a month. The guard knows the deformed names now, and the count answers like its clean twin.",
      ],
      es: [
        "Preguntado con el nombre del diario deformado, el conteo de sesiones lo capturaba la guardia del alcance y lo contestaba con su frontera del alcance desconocido en los dos idiomas, como si el diario mismo fuera un lugar o un mes. La guardia ya conoce los nombres deformados, y el conteo contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.134",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The last session asked in English with its word split reaches its door again",
      es: "La última sesión preguntada en inglés con su palabra partida vuelve a alcanzar su puerta",
    },
    points: {
      en: [
        "Asked in English with the double s of its central word split, the last session and its duration lost their door: the split form is the clean Spanish word, so the dictation repair cannot claim it as a variant. The last-session door reads the split phrase now.",
      ],
      es: [
        "Preguntada en inglés con la doble s de su palabra central partida, la última sesión y su duración perdían su puerta: la forma partida es la palabra española limpia, así que la reparación del dictado no puede reclamarla como variante. La puerta de la última ya lee la frase partida.",
      ],
    },
  },
  {
    version: "2.2.133",
    date: "2026-12-07",
    level: "minor",
    topic: "el-ciclo",
    title: {
      en: "The period's arrival said deformed reaches its answer again",
      es: "La llegada de la regla dicha deformada vuelve a alcanzar su respuesta",
    },
    points: {
      en: [
        "The arrival question lost its answer when its verb came deformed, and in English a deformed day word left the question at the neighboring phase answer instead of the arrival one. The arrival door reads both forms now, in both languages.",
      ],
      es: [
        "La pregunta por la llegada perdía su respuesta cuando su verbo venía deformado, y en inglés la palabra del día deformada dejaba la pregunta en la respuesta vecina de la fase en vez de la de la llegada. La puerta de la llegada ya lee las dos formas, en los dos idiomas.",
      ],
    },
  },
  {
    version: "2.2.132",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "The times count and the note's guard said deformed reach their doors again",
      es: "El conteo de veces y la guarda de la nota dichos deformados vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "The count of times lost its door when its word came deformed in both languages, and the note question, with its verb deformed, slipped past the guard that keeps note text uninterpreted and was answered with a rating instead. Both doors read the deformed forms now: the count answers like its clean twin, and the note question leaves by the same frontier as its clean twin.",
      ],
      es: [
        "El conteo de veces perdía su puerta cuando su palabra venía deformada en los dos idiomas, y la pregunta por la nota, con su verbo deformado, se colaba por la guarda que guarda el texto de las notas sin interpretar y se contestaba con una valoración en su lugar. Las dos puertas ya leen las formas deformadas: el conteo contesta como su gemela limpia, y la pregunta por la nota sale por la misma frontera que su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.131",
    date: "2026-12-07",
    level: "minor",
    topic: "su-voz",
    title: {
      en: "Her voice and several cycles said deformed reach their doors again",
      es: "Su voz y varios ciclos dichos deformados vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "Her voice is read by its short noun, and said deformed the noun lost its door in both languages; and several cycles lost its topic in the what-are-they form when its adjective came deformed. Both doors read the deformed forms now, and each question answers like its clean twin.",
      ],
      es: [
        "Su voz se lee por su sustantivo corto, y dicho deformado el sustantivo perdía su puerta en los dos idiomas; y varios ciclos perdía su tema en la forma del qué son cuando su adjetivo venía deformado. Las dos puertas ya leen las formas deformadas, y cada pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.130",
    date: "2026-12-07",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The advisor's name and turning on couple mode said deformed reach their doors again",
      es: "El nombre del asesor y el activar el modo pareja dichos deformados vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "The advisor's name carries its Manual topic in the what-is-it question, and said deformed it lost it; and the verb for turning on couple mode, with its v said b, lost the door that answers the mode's state. Both doors read the deformed forms now, and each question answers like its clean twin.",
      ],
      es: [
        "El nombre del asesor carga su tema del Manual en la pregunta del qué es, y dicho deformado lo perdía; y el verbo de activar el modo pareja, con su v dicha b, perdía la puerta que contesta el estado del modo. Las dos puertas ya leen las formas deformadas, y cada pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.129",
    date: "2026-12-07",
    level: "minor",
    topic: "tu-frase",
    title: {
      en: "The two voices and being safe said deformed reach their doors again",
      es: "Las dos voces y el a salvo dichos deformados vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "The two voices are read by their noun, and said deformed the noun lost its door in both languages; and being safe, with its v said b, lost its topic in Spanish. Both doors read the deformed forms now: «boses» and «voises» answer like their clean twins, and «salbo» answers from its topic.",
      ],
      es: [
        "Las dos voces se leen por su sustantivo, y dicho deformado el sustantivo perdía su puerta en los dos idiomas; y el a salvo, con su v dicha b, perdía su tema en español. Las dos puertas ya leen las formas deformadas: «boses» y «voises» contestan como sus gemelas limpias, y «salbo» contesta desde su tema.",
      ],
    },
  },
  {
    version: "2.2.128",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "How it reads said deformed answers from its topic again",
      es: "Cómo lee dicho deformado vuelve a contestar desde su tema",
    },
    points: {
      en: [
        "The how-it-reads topic is invoked by its verb phrase, and said deformed the verb lost its final letter and its topic with it: «le» fell to the generic frontier, which placed a real topic outside the readable space. The topic reads the deformed phrase now, and the question answers like its clean twin.",
      ],
      es: [
        "El tema de cómo lee se invoca por su frase con el verbo, y dicho deformado el verbo perdía su letra final y su tema con él: «le» caía a la frontera genérica, que ponía un tema real fuera del espacio legible. El tema ya lee la frase deformada, y la pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.127",
    date: "2026-12-07",
    level: "minor",
    topic: "fuera-del-patron",
    title: {
      en: "Off pattern said deformed answers from its topic again",
      es: "Fuera del patrón dicho deformado vuelve a contestar desde su tema",
    },
    points: {
      en: [
        "The off-pattern noun carries its Manual topic in the what-is-it question, and said deformed it lost it: «patrn» fell to the generic frontier, which placed a real topic outside the readable space. The topic reads the deformed phrase now, and the question answers like its clean twin.",
      ],
      es: [
        "El sustantivo de fuera del patrón carga su tema del Manual en la pregunta del qué es, y dicho deformado lo perdía: «patrn» caía a la frontera genérica, que ponía un tema real fuera del espacio legible. El tema ya lee la frase deformada, y la pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.126",
    date: "2026-12-07",
    level: "minor",
    topic: "el-manual",
    title: {
      en: "The connection word and the Manual's own name said deformed reach their doors again",
      es: "La palabra de la conexión y el nombre del Manual dichos deformados vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "Signing in without a connection lost its topic when its word came deformed in English, and the Manual's own name, with its a dropped, lost even the frontier that names its absence, in both languages. Both doors read the deformed forms now: «conection» answers from its topic, and «manul» reaches the same frontier as «manual».",
      ],
      es: [
        "Entrar sin conexión perdía su tema cuando su palabra venía deformada en inglés, y el nombre del Manual, con su a caída, perdía hasta la frontera que nombra su ausencia, en los dos idiomas. Las dos puertas ya leen las formas deformadas: «conection» contesta desde su tema, y «manul» alcanza la misma frontera que «manual».",
      ],
    },
  },
  {
    version: "2.2.125",
    date: "2026-12-07",
    level: "minor",
    topic: "lector-lotes",
    title: {
      en: "Getting started and the batch reader said deformed open their pages again",
      es: "El empezar y el lector de lotes dichos deformados vuelven a abrir sus páginas",
    },
    points: {
      en: [
        "The start verb lost its chapter said deformed in both languages, and the batch reader's first word lost its topic in English: «empieso», «sart» and «bach reader» fell to the generic frontier. Both doors read the deformed forms now, at the gate and at the arm, and each question opens the same page as its clean twin.",
      ],
      es: [
        "El verbo de empezar perdía su capítulo dicho deformado en los dos idiomas, y la primera palabra del lector de lotes perdía su tema en inglés: «empieso», «sart» y «bach reader» caían a la frontera genérica. Las dos puertas ya leen las formas deformadas, en la puerta y en el brazo, y cada pregunta abre la misma página que su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.124",
    date: "2026-12-07",
    level: "minor",
    topic: "decisiones",
    title: {
      en: "The decisions said deformed answer from their topic again",
      es: "Las decisiones dichas deformadas vuelven a contestar desde su tema",
    },
    points: {
      en: [
        "The decisions noun carries its Manual topic, and said deformed it lost it in both languages: «desiciones» and «decitions» fell to the generic frontier, which placed a real topic outside the readable space. The topic reads the deformed forms now, and each question answers like its clean twin.",
      ],
      es: [
        "El sustantivo de las decisiones carga su tema del Manual, y dicho deformado lo perdía en los dos idiomas: «desiciones» y «decitions» caían a la frontera genérica, que ponía un tema real fuera del espacio legible. El tema ya lee las formas deformadas, y cada pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.123",
    date: "2026-12-07",
    level: "minor",
    topic: "rondas",
    title: {
      en: "The rounds said deformed answer from their topic again",
      es: "Las rondas dichas deformadas vuelven a contestar desde su tema",
    },
    points: {
      en: [
        "The rounds noun carries its Manual topic, and said deformed it lost it in both languages: «rondaz» and «runds» fell to the generic frontier, which placed a real topic outside the readable space. The topic reads the deformed forms now, and each question answers like its clean twin.",
      ],
      es: [
        "El sustantivo de las rondas carga su tema del Manual, y dicho deformado lo perdía en los dos idiomas: «rondaz» y «runds» caían a la frontera genérica, que ponía un tema real fuera del espacio legible. El tema ya lee las formas deformadas, y cada pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.122",
    date: "2026-12-07",
    level: "minor",
    topic: "historias",
    title: {
      en: "The stories and the search said deformed reach their doors again",
      es: "Las historias y la búsqueda dichas deformadas vuelven a alcanzar sus puertas",
    },
    points: {
      en: [
        "The search verb in English and the stories noun in both languages carried their doors, and said deformed they lost them: «serch» fell to the generic frontier, and «istorias» and «storis» lost the stories reading. Both doors read the deformed forms now, and each question answers like its clean twin.",
      ],
      es: [
        "El verbo de la búsqueda en inglés y el sustantivo de las historias en los dos idiomas cargaban sus puertas, y dichos deformados las perdían: «serch» caía a la frontera genérica, e «istorias» y «storis» perdían la lectura de las historias. Las dos puertas ya leen las formas deformadas, y cada pregunta contesta como su gemela limpia.",
      ],
    },
  },
  {
    version: "2.2.121",
    date: "2026-12-07",
    level: "minor",
    topic: "copias",
    title: {
      en: "The export said deformed answers from its topic again",
      es: "La exportación dicha deformada vuelve a contestar desde su tema",
    },
    points: {
      en: [
        "The export verb carries its Manual topic, and said deformed it lost it: «esporo» and «esportar» fell to the generic frontier, and «expor» lost even the action answer its clean twin gives. The topic and the action guard read the deformed stems now, and each form reaches its twin's fate.",
      ],
      es: [
        "El verbo de la exportación carga su tema del Manual, y dicho deformado lo perdía: «esporo» y «esportar» caían a la frontera genérica, y «expor» perdía hasta la respuesta de acción que su gemela limpia da. El tema y la guardia de acciones ya leen los tallos deformados, y cada forma alcanza el destino de su gemela.",
      ],
    },
  },
  {
    version: "2.2.120",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "A method said deformed after «with a» no longer inherits the total either",
      es: "Un método dicho deformado tras «with a» ya no hereda el total tampoco",
    },
    points: {
      en: [
        "The field guard read after «without» and «sin», but not after «with a»: asked «how many sessions with a condm?», the count served the diary's total in silence. The guard reads the affirmative frame now, in both languages, and an unrecognized word there names its field frontier instead of inheriting the total.",
      ],
      es: [
        "La guardia de campo leía tras «without» y tras «sin», pero no tras «with a»: preguntado «how many sessions with a condm?», el conteo servía el total del diario en silencio. La guardia ya lee el marco afirmativo, en los dos idiomas, y una palabra no reconocida ahí nombra su frontera de campo en vez de heredar el total.",
      ],
    },
  },
  {
    version: "2.2.119",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "An English place said deformed no longer inherits the diary's total",
      es: "Un lugar en inglés dicho deformado ya no hereda el total del diario",
    },
    points: {
      en: [
        "Asked «how many sessions at a hotl?», the count served the diary's whole total and named nothing: the scope guards read the Spanish frames and the English «in», but not the English place frame «at». Both guards read it now, and a deformed place names its frontier instead of inheriting the total, in either language.",
      ],
      es: [
        "Preguntado «how many sessions at a hotl?», el conteo servía el total entero del diario y no nombraba nada: las guardias del alcance leían los marcos del español y el «in» inglés, pero no el marco inglés del lugar, «at». Las dos guardias ya lo leen, y un lugar deformado nombra su frontera en vez de heredar el total, en los dos idiomas.",
      ],
    },
  },
  {
    version: "2.2.118",
    date: "2026-12-07",
    level: "minor",
    topic: "archivar",
    title: {
      en: "The worst session and the archive keep their doors with their words deformed",
      es: "La peor sesión y el archivo guardan sus puertas con sus palabras deformadas",
    },
    points: {
      en: [
        "Asked with «archibadas», the count answered only the diary's total and silently left out the archived count it was asked for. The archive's word is a route word now, and the count answers what was asked. «Pehor» reaches its door's frontier like its clean twin, and «wrst» and «archved» reach theirs.",
      ],
      es: [
        "Preguntado con «archibadas», el conteo contestaba solo el total del diario y omitía en silencio el conteo archivado que se le pedía. La palabra del archivo ya es de ruta, y el conteo contesta lo pedido. «Pehor» llega a la frontera de su puerta como su gemela limpia, y «wrst» y «archved» llegan a las suyas.",
      ],
    },
  },
  {
    version: "2.2.117",
    date: "2026-12-07",
    level: "minor",
    topic: "como-lee",
    title: {
      en: "The average and the best session keep their answers with their words deformed",
      es: "El promedio y la mejor sesión guardan sus respuestas con sus palabras deformadas",
    },
    points: {
      en: [
        "The statistics door lost its two most ordinary words when dictation deformed them: «promdio» and «avrage» fell at the generic frontier where their twins answer their number, and «mehor» and «bst» lost their door's own frontier, the one that asks for the dial. Both words are route words now, and their deformations reach the same answers.",
      ],
      es: [
        "La puerta de las estadísticas perdía sus dos palabras más corrientes cuando el dictado las deformaba: «promdio» y «avrage» caían en la frontera genérica donde sus gemelas contestan su número, y «mehor» y «bst» perdían la frontera de su puerta, la que pide el medidor. Las dos palabras ya son de ruta, y sus deformaciones llegan a las mismas respuestas.",
      ],
    },
  },
  {
    version: "2.2.116",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Satisfaction and energy said with their dictation spellings file their levels",
      es: "La satisfacción y la energía dichas con sus grafías del dictado archivan sus niveles",
    },
    points: {
      en: [
        "The last two rating fields lost their dictated forms: «quedé muy satisfcha» and «tenía mucha enerjia» filed their fields at 0 against their twins' 4. Their stems now read both spellings, and the rating family is measured whole.",
      ],
      es: [
        "Los dos últimos campos de valoración perdían sus formas dictadas: «quedé muy satisfcha» y «tenía mucha enerjia» archivaban sus campos en 0 contra el 4 de sus gemelas. Sus tallos ya leen las dos grafías, y la familia de las valoraciones queda medida entera.",
      ],
    },
  },
  {
    version: "2.2.115",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "«Blokeo» reaches its topic and its setting, and «coneccion» files its connection",
      es: "«Blokeo» llega a su tema y a su ajuste, y «coneccion» archiva su conexión",
    },
    points: {
      en: [
        "The lock topic's street spelling lost two doors at once — the Manual topic and the auto-lock reading in Settings — and the frontier wrongly said the topic does not exist. «Blokeo» now reaches both, like its clean twin. And at the entry, «coneccion» in its seseo spelling files the session's connection in the frame that carries it.",
      ],
      es: [
        "La grafía de la calle del tema del bloqueo perdía dos puertas a la vez — el tema del Manual y la lectura del bloqueo automático en los ajustes — y la frontera decía que el tema no existe, y no es verdad. «Blokeo» ya llega a las dos, como su gemela limpia. Y en la entrada, «coneccion» con su grafía del seseo archiva la conexión de la sesión en el marco que la carga.",
      ],
    },
  },
  {
    version: "2.2.114",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Intensity said with a letter missing still files its level",
      es: "La intensidad dicha con una letra de menos archiva su nivel",
    },
    points: {
      en: [
        "The intensity word carries its field alone, and its dictated forms lost it whole: «inteso» without the n and «intence» with the s said c filed the session's intensity at 0 against their twins' 4. The stem now reads the n as optional and the s in both its spellings.",
      ],
      es: [
        "La palabra de la intensidad carga su campo sola, y sus formas dictadas lo perdían entero: «inteso» sin la n e «intence» con la s dicha c archivaban la intensidad de la sesión en 0 contra el 4 de sus gemelas. El tallo ya lee la n como opcional y la s en sus dos grafías.",
      ],
    },
  },
  {
    version: "2.2.113",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The cycle answers to its name said with a letter missing",
      es: "El ciclo contesta a su nombre dicho con una letra de menos",
    },
    points: {
      en: [
        "The cycle door is read by its name, and the name was not a repair word: «¿cuándo me viene la rega?» and «when is my perid due?» lost the whole cycle answer. «Regla» and «period», with their plurals, are repair route words now, and the deformed name gets the same answer as the clean one.",
      ],
      es: [
        "La puerta del ciclo se lee por su nombre, y el nombre no era palabra de la reparación: «¿cuándo me viene la rega?» y «when is my perid due?» perdían la respuesta entera del ciclo. «Regla» y «period», con sus plurales, ya son palabras de ruta de la reparación, y el nombre deformado recibe la misma respuesta que el limpio.",
      ],
    },
  },
  {
    version: "2.2.112",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The street spellings of the quiet days, and the English encounter, now reach their doors",
      es: "Las grafías de la calle de los días quietos, y el encuentro en inglés, ya llegan a sus puertas",
    },
    points: {
      en: [
        "Two count questions died at the frontier in their dictated spelling: «¿cuántos días kietos llevo?» and «how many encouters have I had?». The quiet-days door now knows its phrase's street spellings, and the English encounter words are repair route words like their Spanish twins, so both forms get their count.",
      ],
      es: [
        "Dos preguntas de conteo morían en la frontera con su grafía dictada: «¿cuántos días kietos llevo?» y «how many encouters have I had?». La puerta de los días quietos ya conoce las grafías de la calle de su frase, y las palabras inglesas del encuentro ya son de ruta de la reparación como sus gemelas españolas, así que las dos formas reciben su conteo.",
      ],
    },
  },
  {
    version: "2.2.111",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "«Quiet dys» reaches the quiet days like its clean twin",
      es: "«Quiet dys» llega a los días quietos como su gemela limpia",
    },
    points: {
      en: [
        "The chat's dictation repair knew the week and not the day: «how many quiet dys do I have?» fell at the frontier while its clean twin answered. «Day» and «days» are repair route words now, and the deformed form gets the same answer in every door that reads by days.",
      ],
      es: [
        "La reparación del dictado del chat sabía la semana y no el día: «how many quiet dys do I have?» caía en la frontera mientras su gemela limpia contestaba. «Day» y «days» ya son palabras de ruta de la reparación, y la forma deformada recibe la misma respuesta en toda puerta que lee por días.",
      ],
    },
  },
  {
    version: "2.2.110",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Pain said with a letter missing still files as pain",
      es: "El dolor dicho con una letra de menos se archiva como dolor",
    },
    points: {
      en: [
        "The short named health classes had no deformed map at the entry — the long ones are read fuzzily, this one was not: «dolr» now files the session's pain like its clean twin, and «dlor» with it. The falls that are already words («dolo», «olor») stay outside.",
      ],
      es: [
        "Las clases cortas de salud no tenían mapa deformado en la entrada — las largas se leen por la vía difusa y esta no: «dolr» ya archiva el dolor de la sesión como su gemela limpia, y «dlor» con ella. Las caídas que ya son palabra («dolo», «olor») quedan fuera.",
      ],
    },
  },
  {
    version: "2.2.109",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "«Hace» said with noise files its day, and the purpose answers to its name",
      es: "«Hace» dicho con ruido archiva su día, y el propósito contesta a su nombre",
    },
    points: {
      en: [
        "The spoken frame files its computed day through its noise: «hase dos días» and «two days a go» no longer lose the whole entry. And in the chat, the purpose question in its named form — «¿para qué sirve Vela?», «¿cuál es el propósito de Bela?» — now gets the same answer its second-person form always had, instead of a frontier that wrongly placed it outside what the chat can read.",
      ],
      es: [
        "El marco dicho archiva su día calculado con su ruido: «hase dos días» y «two days a go» ya no pierden la entrada entera. Y en el chat, la pregunta del propósito en su forma nombrada — «¿para qué sirve Vela?», «¿cuál es el propósito de Bela?» — ya recibe la misma respuesta que su forma de segunda persona siempre tuvo, en vez de una frontera que la ponía fuera de lo que el chat puede leer.",
      ],
    },
  },
  {
    version: "2.2.108",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The place, said with noise, is filed too",
      es: "El lugar, dicho con ruido, también se archiva",
    },
    points: {
      en: [
        "The short place words now travel through the repair inside their frame: «en el otel», «en el cohe», «en la cma» and «en la plalla» file the place they name, instead of a session with no place at all. The catalog stays closed — no place is invented, only its spoken forms are heard.",
      ],
      es: [
        "Las palabras cortas del lugar ya viajan por la reparación dentro de su marco: «en el otel», «en el cohe», «en la cma» y «en la plalla» archivan el lugar que nombran, en vez de una sesión sin ningún lugar. El catálogo sigue cerrado: no se inventa ningún lugar, solo se oyen sus formas dichas.",
      ],
    },
  },
  {
    version: "2.2.107",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "«Yesterday», said with noise, keeps its day too",
      es: "«Ayer», dicho con ruido, también guarda su día",
    },
    points: {
      en: [
        "The relative date words now travel through the same repair as the named dates: «aller», «antealler», «yestrday» and «on Fryday» file their session on the day they name, instead of losing the whole entry.",
      ],
      es: [
        "Las palabras de la fecha relativa ya viajan por la misma reparación que las fechas nombradas: «aller», «antealler», «yestrday» y «on Fryday» archivan su sesión en el día que nombran, en vez de perder la entrada entera.",
      ],
    },
  },
  {
    version: "2.2.106",
    date: "2026-12-07",
    level: "minor",
    topic: "registrar",
    title: {
      en: "A spoken date is no longer lost to its noise",
      es: "La fecha dicha ya no se pierde por su ruido",
    },
    points: {
      en: [
        "A date spoken with dictation noise — «el 3 de nobiembre», «el biernes», «on Novenber 3» — used to lose the whole entry: without its anchor read, nothing was saved at all. The date words now travel through the repair like the rest of the entry, and the session lands on its day. And in the chat, a field word the Advisor cannot read no longer gets the whole summary as its answer.",
      ],
      es: [
        "Una fecha dicha con ruido de dictado — «el 3 de nobiembre», «el biernes», «on Novenber 3» — perdía la entrada entera: sin su ancla leída, no se guardaba nada. Las palabras de la fecha ya viajan por la reparación como el resto de la entrada, y la sesión cae en su día. Y en el chat, la palabra de un campo que el Asesor no sabe leer ya no recibe el resumen entero por respuesta.",
      ],
    },
  },
  {
    version: "2.2.105",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The method and the count are heard through their noise",
      es: "El método y el conteo se oyen con su ruido",
    },
    points: {
      en: [
        "The long word for the method and the spoken absence used to get lost in dictation noise: «preserbatibo» filed no method, and the deformed absence filed nothing where its clean twin files «none». Both now file as spoken, and a deformed count word («dos veses») files its two rounds again.",
      ],
      es: [
        "La palabra larga del método y la ausencia dicha se perdían con el ruido del dictado: «preserbatibo» no archivaba método, y la ausencia deformada no archivaba nada donde su gemela limpia archiva «ninguno». Las dos ya se archivan como se dijeron, y el conteo deformado («dos veses») vuelve a archivar sus dos veces.",
      ],
    },
  },
  {
    version: "2.2.104",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The spoken hour is filed as spoken",
      es: "La hora dicha se archiva como se dijo",
    },
    points: {
      en: [
        "A time spoken in words was not being read: «at nine» filed nothing, and «ten at night» filed nine o'clock marked as the time you said. Spoken hours now file as spoken, in both languages and through dictation noise, and a dropped letter in the half no longer costs you half an hour: «an hour and a haf» is ninety minutes again.",
      ],
      es: [
        "La hora dicha en palabras no se estaba leyendo: «a las nueve» no archivaba hora, y «diez de la noche» archivaba las nueve marcadas como la hora que dijiste. La hora dicha ya se archiva como se dijo, en los dos idiomas y con el ruido del dictado, y la letra caída de la mitad ya no te cuesta media hora: «una hora y meda» vuelve a ser noventa minutos.",
      ],
    },
  },
  {
    version: "2.2.103",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "Spoken numbers are heard through their noise",
      es: "Los números dichos se oyen con su ruido",
    },
    points: {
      en: [
        "A duration spoken with dictation noise — «duró treita minutos», «una ora», «fourty minutes» — used to file as zero, with the phrase left sitting in the note. The number words now travel through the same repair families as the rest of the entry, in both languages, and the duration files as spoken. Your own words in the note are never rewritten.",
      ],
      es: [
        "Una duración dicha con ruido de dictado — «duró treita minutos», «una ora», «fourty minutes» — se archivaba en cero, con la frase viva en la nota. Las palabras de los números ya viajan por las mismas familias de reparación que el resto de la entrada, en los dos idiomas, y la duración se archiva como se dijo. Tus palabras en la nota no se reescriben nunca.",
      ],
    },
  },
  {
    version: "2.2.102",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "«Pregnancy» is heard through its noise too",
      es: "«Pregnancy» también se oye con su ruido",
    },
    points: {
      en: [
        "«I took a pregnacy test» filed nothing: the repair heard the Spanish event word and the results in both languages, but not the English event word itself. «Pregnancy» now travels through the same repair, and the dictated test files whole in English too.",
      ],
      es: [
        "«I took a pregnacy test» no archivaba nada: la reparación oía la palabra del evento en español y los resultados en los dos idiomas, pero no la palabra del evento en inglés. «Pregnancy» ya viaja por la misma reparación, y la prueba dictada se archiva entera también en inglés.",
      ],
    },
  },
  {
    version: "2.2.101",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The word «prueba» is heard through its noise too",
      es: "La palabra «prueba» también se oye con su ruido",
    },
    points: {
      en: [
        "«Me hice una prueva y salió positiva» filed nothing: the repair heard the result but not the word for the test itself. The event words now travel through the same repair, so a dictated test files whole — and a doubted one still files nothing.",
      ],
      es: [
        "«Me hice una prueva y salió positiva» no archivaba nada: la reparación oía el resultado, pero no la palabra de la prueba. Las palabras del evento ya viajan por la misma reparación, y la prueba dictada se archiva entera; la que trae duda sigue sin archivar nada.",
      ],
    },
  },
  {
    version: "2.2.100",
    date: "2026-12-06",
    level: "minor",
    topic: "registrar",
    title: {
      en: "A dictated test result is heard through its noise",
      es: "El resultado de una prueba dictada se oye con su ruido",
    },
    points: {
      en: [
        "A test result spoken with dictation noise — «positiba» for positiva, «negtiva», «positve» — used to lose the whole test in silence. The result words now travel through the same repair families as the rest of the journal, in both languages, and file their true result; a doubted result still files nothing, exactly as before.",
      ],
      es: [
        "Un resultado de prueba dicho con ruido de dictado — «positiba» por positiva, «negtiva», «positve» — perdía la prueba entera en silencio. Las palabras del resultado ya viajan por las mismas familias de reparación que el resto del diario, en los dos idiomas, y archivan su resultado verdadero; un resultado con duda sigue sin archivar nada, igual que antes.",
      ],
    },
  },
  {
    version: "2.2.99",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A split «ago» is heard whole",
      es: "El «ago» partido se oye entero",
    },
    points: {
      en: [
        "Dictation sometimes splits a word in two: «a month a go» widened silently into the total, because the split frame opened no window. The repair now joins «a go» back into «ago» after a time unit — day, week, month, year — and the window answers as asked.",
      ],
      es: [
        "El dictado a veces parte una palabra en dos: «a month a go» se ensanchaba en silencio hasta el total, porque el marco partido no abría ninguna ventana. La reparación ya junta el «a go» en «ago» tras la unidad de tiempo — día, semana, mes, año — y la ventana contesta como se pidió.",
      ],
    },
  },
  {
    version: "2.2.98",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The «hace» frame is heard through dictation noise too",
      es: "El marco «hace» también se oye con ruido de dictado",
    },
    points: {
      en: [
        "«¿Cuántas sesiones tuve hase dos semanas?» widened silently into the total: the repair carried the time words but not the frame that opens them. «Hace» and the plural windows («semanas», «weeks») now travel through the repair too, so the bent frame answers its own window, in both languages.",
      ],
      es: [
        "«¿Cuántas sesiones tuve hase dos semanas?» se ensanchaba en silencio hasta el total: la reparación llevaba las palabras de tiempo, pero no el marco que las abre. «Hace» y las ventanas en plural — «semanas», «weeks» — ya viajan también por la reparación, y el marco doblado contesta su propia ventana, en los dos idiomas.",
      ],
    },
  },
  {
    version: "2.2.97",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Time windows are heard through dictation noise, and protection has its count",
      es: "Las ventanas de tiempo se oyen con ruido de dictado, y la protección tiene su conteo",
    },
    points: {
      en: [
        "A count whose window arrived bent — «aller» for yesterday, «last wek» — silently widened into the total of everything; the time carriers now travel through the dictation repair too, in both languages, so the bent window answers its own window. And «how many sessions without protection» has its own reader now, in the user's own word for the method.",
      ],
      es: [
        "Un conteo cuya ventana llegaba doblada — «aller» por ayer, «last wek» — se ensanchaba en silencio hasta el total de todo; las portadoras de tiempo ya viajan también por la reparación del dictado, en los dos idiomas, y la ventana doblada contesta su propia ventana. Y «¿cuántas sesiones sin protección?» ya tiene su lector, en la palabra del usuario para el método.",
      ],
    },
  },
  {
    version: "2.2.96",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Ordinals are heard through dictation noise, and a bent field names its frontier",
      es: "Los ordinales se oyen con ruido de dictado, y un campo doblado nombra su frontera",
    },
    points: {
      en: [
        "«¿Cuándo fue mi prmera sesión?» went unanswered where the clean question names the session: the ordinals now travel through the same dictation repair as the route words, in both languages. And the scope guard covers its third frame: a count whose field arrives bent («sin métido») names the unrecognized filter instead of silently widening into the total.",
      ],
      es: [
        "«¿Cuándo fue mi prmera sesión?» quedaba sin respuesta donde la pregunta limpia nombra la sesión: los ordinales ya viajan por la misma reparación del dictado que las palabras ruta, en los dos idiomas. Y la guardia del alcance cubre su tercer marco: un conteo cuyo campo llega doblado — «sin métido» — nombra el filtro no reconocido en vez de ensancharse en silencio hasta el total.",
      ],
    },
  },
  {
    version: "2.2.95",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The scope guard covers the framed place, and the name door hears plain English dictation",
      es: "La guardia del alcance cubre el lugar con marco, y la puerta del nombre oye el dictado inglés llano",
    },
    points: {
      en: [
        "A count naming its place inside a frame — «en un otel», «en su caza» — still widened silently into the total; the scope guard now reads the framed token too and names its frontier. And the partner's name door in English now answers the way dictation actually arrives, without apostrophes («whats my partners name?») and in its «called» form.",
      ],
      es: [
        "Un conteo que nombraba su lugar dentro de un marco — «en un otel», «en su caza» — todavía se ensanchaba en silencio hasta el total; la guardia del alcance ya lee también la palabra enmarcada y nombra su frontera. Y la puerta del nombre de tu pareja en inglés ya contesta como llega el dictado, sin apóstrofos — «whats my partners name?» — y en su forma «called».",
      ],
    },
  },
  {
    version: "2.2.94",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "An unread scope no longer widens into the total",
      es: "Un alcance no leído ya no se ensancha hasta el total",
    },
    points: {
      en: [
        "If a count named a scope the chat could not read — a name dictated in lowercase, a bent month like «nobiembre» — it silently answered the total of everything, as if that were the scope asked. Now the unread scope names its frontier instead, in both languages, and «setiembre» is read as the month it is.",
      ],
      es: [
        "Si un conteo nombraba un alcance que el chat no sabía leer — un nombre dictado en minúscula, un mes doblado como «nobiembre» — contestaba en silencio el total de todo, como si ese fuera el alcance pedido. Ahora el alcance no leído nombra su frontera, en los dos idiomas, y «setiembre» se lee como el mes que es.",
      ],
    },
  },
  {
    version: "2.2.93",
    date: "2026-12-06",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Your partner's name is also heard through dictation noise",
      es: "El nombre de tu pareja también se oye con ruido de dictado",
    },
    points: {
      en: [
        "The newest door was the only one that listened only in clean spelling: «¿cómo se yama mi pareja?» or «¿quién es mi pareha?» went unanswered where the clean question names your stored partner. The dictation repair now knows those two bends too (ll heard as y, j heard as h), and the name door answers through the noise like the older readings do.",
      ],
      es: [
        "La puerta más nueva era la única que oía solo en limpio: «¿cómo se yama mi pareja?» o «¿quién es mi pareha?» quedaban sin respuesta donde la pregunta limpia nombra a tu pareja guardada. La reparación del dictado ya conoce también esos dos dobleces — la ll oída como y, la j oída como h — y la puerta del nombre contesta con ruido como contestan las lecturas viejas.",
      ],
    },
  },
  {
    version: "2.2.92",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The chat hears dictation better, and knows your partner's name",
      es: "El chat oye mejor el dictado, y sabe el nombre de tu pareja",
    },
    points: {
      en: [
        "A dictated question with a bent word («seciones» for sesiones, «nuebo» for nuevo) now reaches the same reading as the clean question. A question the dictation cut in half no longer gets the total as if it had been asked whole: the chat says it seems cut and asks for it whole. And «what is my partner's name?» is answered from the journal.",
      ],
      es: [
        "Una pregunta dictada con una palabra doblada — «seciones» por sesiones, «nuebo» por nuevo — ya llega a la misma lectura que la pregunta limpia. Una pregunta que el dictado cortó a la mitad ya no recibe el total como si se hubiera pedido entera: el chat dice que parece cortada y la pide entera. Y «¿cómo se llama mi pareja?» se contesta desde el diario.",
      ],
    },
  },
  {
    version: "2.2.91",
    date: "2026-12-05",
    level: "major",
    topic: "el-ciclo",
    title: {
      en: "The dial's forecast now reads in full",
      es: "El pronóstico del círculo ya se lee entero",
    },
    points: {
      en: [
        "The two lines in the middle of the cycle dial were being cut off with an ellipsis («her next period ~19…»). The text is now smaller, so both lines read in full: the fertility line and the next period's date, with nothing hidden behind dots.",
      ],
      es: [
        "Las dos líneas del centro del círculo del ciclo se cortaban con puntos suspensivos («su próximo periodo ~19…»). El texto es ahora más pequeño, así que las dos líneas se leen enteras: la de la fertilidad y la fecha del próximo periodo, sin nada escondido tras los puntos.",
      ],
    },
  },
  {
    version: "2.2.90",
    date: "2026-12-05",
    level: "minor",
    topic: "registrar",
    title: {
      en: "The entry sheet hears a denial, a doubt and a misheard name",
      es: "La hoja de entrada oye la negación, la duda y el nombre mal oído",
    },
    points: {
      en: [
        "Dictating «yesterday I wasn't with Marina, I was with Valeria» filed a session with the denied person as well; now only the affirmed one is filed. A doubt after a result («the test came out positive, well, I think so») no longer files the positive as certain. A misheard name («Mariba» for Marina) falls to the known person instead of creating a new one. A solo moment dictated with no date is no longer invented on today, and English spoken mid-dictation («overall a 5») is heard as the rating it states.",
      ],
      es: [
        "Dictar «ayer no estuve con Marina, estuve con Valeria» guardaba también una sesión con la persona negada; ya se guarda solo la afirmada. Una duda tras el resultado — «me salió positiva la prueba, bueno, eso creo» — ya no guarda la positiva como cierta. Un nombre mal oído — «mariba» por Marina — cae en la persona conocida en vez de crear una nueva. Un momento en solitario dictado sin fecha ya no se inventa en hoy, y lo inglés dicho en medio del dictado — «overall a 5» — se oye como la nota que dice.",
      ],
    },
  },
  {
    version: "2.2.89",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Test counts, a misplaced note and «did it come today?»",
      es: "El conteo de pruebas, una nota buscada y «¿me vino hoy?»",
    },
    points: {
      en: [
        "«How many times did I take the test?» was being answered with the session count (62 times on a journal with no tests at all); it now answers with the stated tests and their events. «Where did I put the calculation note?» was being taken by the Manual for the word «calculation»; locating a stored text is the text search's work, and it now answers there, with the absence measured too. And «did it come today?» had no reader on two journals; it now reads against the stored starts: whether the cycle begins today, when the current one began and when the next is estimated.",
      ],
      es: [
        "«¿Cuántas veces me hice la prueba?» se contestaba con el conteo de sesiones (62 veces en un diario sin ninguna prueba); ya contesta con las pruebas dichas y sus eventos. «¿Dónde puse la nota de cálculo?» la tomaba el Manual por la palabra «cálculo»; localizar un texto guardado es trabajo de la búsqueda de texto, y ya contesta ahí, con su ausencia medida también. Y «¿me vino hoy?» no tenía lector en dos diarios; ya se lee contra los inicios guardados: si el ciclo empieza hoy, cuándo empezó el que corre y cuándo se estima el próximo.",
      ],
    },
  },
  {
    version: "2.2.88",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Orders, reminders and «answering» questions reach their own answers",
      es: "Las órdenes, los avisos y las preguntas de contestar llegan a su respuesta",
    },
    points: {
      en: [
        "An order spoken to the chat («note down yesterday's», «put the quiet mark on today», «correct the date») was being read as data, or not read at all; it now reaches the answer that names it as an action. Reminders («let me know when my test is due») reach the honest «this chat neither acts nor notifies». The word «test» hiding inside «contestar» (to answer) no longer drags answering questions to the pregnancy tests. News questions answer as a family, not only in their first form, and a PIN's purpose is explained by the Manual while its existence is stated as a state — its value and its hash remain secret.",
      ],
      es: [
        "Una orden dicha al chat — «anota la de ayer», «ponle la marca de día quieto a hoy», «corrige la fecha» — se leía como un dato, o no se leía; ya llega a la respuesta que la nombra como acción. Los avisos — «avísame cuando me toque la prueba» — llegan a la ninguna honesta: este chat no actúa ni avisa. La palabra «test» escondida dentro de «contestar» ya no arrastra las preguntas de contestar a las pruebas de embarazo. Las novedades contestan como familia, no solo en su primera forma, y el propósito de un PIN lo explica el Manual y su existencia se dice como estado; su valor y su huella siguen secretos.",
      ],
    },
  },
  {
    version: "2.2.87",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Purpose and capability questions no longer get the state as their answer",
      es: "Las preguntas de propósito y de capacidad ya no reciben el estado por respuesta",
    },
    points: {
      en: [
        "«What are the marks for?» is a question about purpose and «can I archive someone?» is one about capability: on a journal with no marks and nobody archived, both were being answered with the state (the zero count, the empty archive). They now answer from the Manual, where purpose and capability live, and the state questions keep their own readings.",
      ],
      es: [
        "«¿Para qué son las marcas?» pregunta el propósito y «¿puedo archivar a alguien?» pregunta la capacidad: en un diario sin marcas y sin nadie archivado, las dos se contestaban con el estado, el conteo en cero y el archivo vacío. Ya contestan desde el Manual, donde viven el propósito y la capacidad, y las preguntas de estado guardan sus lecturas.",
      ],
    },
  },
  {
    version: "2.2.86",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Follow-up questions and counts with an exclusion now read whole",
      es: "Las preguntas que siguen la conversación y los conteos con exclusión ya se leen enteros",
    },
    points: {
      en: [
        "A question that leans on the previous one but carries its own fact — «and this month?», «and in total?», «how many so far?» — is now read as the whole question it is, and a count with a stated exclusion («not counting the trip», «without the ones at home») is derived from what the journal holds instead of being refused. The hypothetical form («how many would there be if I did not count hers?») keeps its frontier, and a follow-up with no fact of its own still gets the honest frontier.",
      ],
      es: [
        "La pregunta que se apoya en la anterior pero trae su dato — «¿y este mes?», «¿y en total?», «¿cuántas van?» — ya se lee como la pregunta entera que es, y un conteo con exclusión dicha — «sin contar el viaje», «sin las de casa» — se deriva de lo que el diario guarda en vez de negarse. La forma hipotética — «¿cuántas habría si no contara las de ella?» — guarda su frontera, y la pregunta que sigue sin dato propio sigue en su frontera honesta.",
      ],
    },
  },
  {
    version: "2.2.85",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "What the Manual promises can now be asked in everyday words",
      es: "Lo que el Manual promete ya se puede preguntar con palabras de cada día",
    },
    points: {
      en: [
        "The Manual's topics only opened when they were named like an index. Now asking in plain words reaches them: what a follower is, what an encounter is, what the marks are for, whether you can archive someone, how to start, what is new, who can see your journal, how to erase everything, whether there are copies, whether the program works without internet, and which version you are on. Naming a subject inside a data question still reads the data, not the Manual.",
      ],
      es: [
        "Los temas del Manual solo se abrían cuando se nombraban como un índice. Ahora preguntar en lenguaje llano los alcanza: qué es un seguidor, qué es un encuentro, para qué son las marcas, si puedes archivar a alguien, cómo empezar, qué hay de nuevo, quién ve tu diario, cómo borrarlo todo, si hay copias, si el programa funciona sin internet y qué versión tienes. Nombrar un asunto dentro de una pregunta de datos sigue leyendo el dato, no el Manual.",
      ],
    },
  },
  {
    version: "2.2.84",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Asking the Advisor its name no longer answers with the rating style",
      es: "Preguntarle el nombre al Asesor ya no contesta con el estilo de valoración",
    },
    points: {
      en: [
        "The word for flames is also the verb in «what is your name» in Spanish, and the settings reading took it for the rating style: the question fell to the wrong answer underneath the Advisor's own door. Now the verb is not the style: the name question never draws the rating scale as its answer, while asking which style you rate with still answers it.",
      ],
      es: [
        "La palabra de las llamas es también el verbo de «¿cómo te llamas?», y la lectura de ajustes la tomaba por el estilo de valoración: la pregunta caía en la respuesta equivocada debajo de la puerta del propio Asesor. Ahora el verbo no es el estilo: la pregunta por el nombre nunca trae la escala de valoración como respuesta, y preguntar con qué estilo valoras sigue contestándolo.",
      ],
    },
  },
  {
    version: "2.2.83",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor now hears the everyday names of its readings: the voices, the texts, the settings and the Manual",
      es: "El Asesor oye ya los nombres de cada día de sus lecturas: las voces, los textos, los ajustes y el Manual",
    },
    points: {
      en: [
        "Many readings existed only under their technical names and fell silent under their everyday ones. Now asking whether she enjoys it more reads the two voices' satisfaction, the dial where the voices are furthest apart answers, your usual rating and your average at a place answer, an archived person missing from the history is explained by her own switch, the worst session's frontier names the worst session, a word in the stored text is counted and located in the text itself, a person who wrote nothing is answered with that measured absence, a day's note is quoted instead of withheld, the first word of a note can be read, the week start answers yes or no, losing or changing your phone opens the Manual's backups topic, your custom places and problems answer to their everyday names, a positive test from any time is remembered, and of two children, the one whose birthday comes first is named with both dates.",
      ],
      es: [
        "Muchas lecturas existían solo con su nombre técnico y callaban con su nombre de cada día. Ahora preguntar si ella disfruta más lee la satisfacción de las dos voces, el dial en que las voces están más lejos contesta, tu nota usual y tu promedio en un lugar contestan, la persona archivada que no sale en el historial se explica por su propio interruptor, la frontera de la peor sesión nombra a la peor sesión, una palabra del texto guardado se cuenta y se localiza en el texto mismo, la persona que no escribió nada se contesta con esa ausencia medida, la nota de un día se cita en vez de retenerse, la primera palabra de una nota se puede leer, el inicio de semana contesta sí o no, perder o cambiar el teléfono abre el tema de las copias del Manual, tus lugares y problemas propios contestan por su nombre de cada día, una prueba positiva de cualquier época se recuerda, y de dos hijos se nombra al que cumple primero, con las dos fechas.",
      ],
    },
  },
  {
    version: "2.2.82",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Comparisons now keep the scope they name, and the two voices answer for their own highest rating",
      es: "Las comparaciones guardan ya el alcance que nombran, y las dos voces contestan por su nota más alta",
    },
    points: {
      en: [
        "Asking who has more sessions at a hotel, naming two people, used to compare their whole journal totals, so the scope named in the question vanished and even the winner could come out wrong. And asking which of the two voices gives the highest rating was answered with the highest rating of the sessions, which is a different measure. Now a comparison between two sides keeps any single scope the question also names as the filter of both sides, and the highest rating of the two voices is read in the paired moments, voice by voice.",
      ],
      es: [
        "Preguntar quién tiene más sesiones en un hotel, nombrando a dos personas, comparaba los totales enteros de su diario, así que el alcance nombrado en la pregunta se perdía y hasta el ganador podía salir al revés. Y preguntar cuál de las dos voces pone la nota más alta se contestaba con la nota más alta de las sesiones, que es otra medida. Ahora una comparación entre dos lados guarda cualquier alcance suelto que la pregunta también nombre como filtro de los dos lados, y la nota más alta de las dos voces se lee en los momentos pareados, voz por voz.",
      ],
    },
  },
  {
    version: "2.2.81",
    date: "2026-12-05",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor now reads the cycle's usual length, the longest quiet streak and what each mark holds",
      es: "El Asesor lee ya la duración usual del ciclo, la racha quieta más larga y lo que guarda cada marca",
    },
    points: {
      en: [
        "Asking how long her cycle usually lasts, or whether her tracker is still learning, used to bring today's cycle card, which holds neither. The start noted on another tracker was denied from the selected one, the Manual's calculation note was denied when the phase was named in the singular, the longest stretch without seeing each other was answered with the stretch still open, a mark covering a stretch named by its date went unheard, the days under a reason said in plain words were not counted, and the encounters with nothing inside were listed whole. Now each question is answered from the house that holds it: her usual length and her learning state from her own tracker, a start's note from whichever tracker stores it, the calculation note by its matter, the longest streak between sessions, the mark that covers the named stretch, the days counted under their reason, and only the empty encounters.",
      ],
      es: [
        "Preguntar cuánto dura normalmente su ciclo, o si su seguidor está aprendiendo, traía la tarjeta del ciclo de hoy, que no guarda ni lo uno ni lo otro. La nota de un inicio guardado en otro seguidor se negaba desde el elegido, la nota de cálculo del Manual se negaba cuando la fase se nombraba en singular, la racha más larga sin verse se contestaba con el tramo aún abierto, la marca que cubre un tramo nombrado por su fecha no se oía, los días bajo una razón dicha en voz llana no se contaban, y los encuentros sin nada dentro se listaban enteros. Ahora cada pregunta se contesta desde la casa que lo guarda: su duración usual y su estado de aprendizaje desde su propio seguidor, la nota de un inicio desde el seguidor que lo guarde, la nota de cálculo por su asunto, la racha más larga entre sesiones, la marca que cubre el tramo nombrado, los días contados bajo su razón, y solo los encuentros vacíos.",
      ],
    },
  },
  {
    version: "2.2.80",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "In the batch entry, a correction now rules across sentences, and «nota 5» is heard",
      es: "En la entrada por lote, la corrección manda ya entre frases, y «nota 5» se oye",
    },
    points: {
      en: [
        "Dictating a batch used to lose what the text corrected: «No, it was with Lucía» left the session with the first name, «it was not at the hotel, it was at home» never reached the session it corrected, a report about your partner with someone else filed a session of nobody's, «the other day» dropped a real session, and a plainly stated «rating 5» was heard by no rule, so a nearby verdict word scored the night instead. Now the correction replaces what it corrects, the third-party report files nothing, the other day files on its stated step, and the stated number is the session's number.",
      ],
      es: [
        "Dictar un lote perdía lo que el texto corregía: «No, fue con Lucía» dejaba la sesión con el primer nombre, «no fue en el hotel, fue en casa» nunca llegaba a la sesión que corregía, el reporte sobre tu pareja con otra persona guardaba una sesión de nadie, «el otro día» tumbaba una sesión real, y un «nota 5» dicho sin rodeos no lo oía ninguna regla, así que una palabra de veredicto cercana puntuaba la noche en su lugar. Ahora la corrección reemplaza lo que corrige, el reporte de terceros no guarda nada, el otro día se asienta en su escalón, y el número dicho es el número de la sesión.",
      ],
    },
  },
  {
    version: "2.2.79",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "Comparisons measure what the question names: how it goes, the total minutes, the majority",
      es: "Las comparaciones miden lo que la pregunta nombra: cómo va, los minutos totales, la mayoría",
    },
    points: {
      en: [
        "«Does it go better for me at home or at the hotel?» used to be answered with the session count, and «how long do they last in total?» with the number of sessions: the easy measure standing in for the named one. Now the experience form compares average ratings, the total sums the minutes (510 in a full journal, not 14 sessions), «how many lasted more than 45 minutes» counts what passed the threshold, and «were most of them at home?» answers its proportion, saying plainly when it is exactly half.",
      ],
      es: [
        "«¿Me va mejor en casa o en el hotel?» se contestaba con el número de sesiones, y «¿cuánto duran en total?» con el número de sesiones: la medida fácil en el lugar de la nombrada. Ahora la forma de experiencia compara las notas promedio, el total suma los minutos (510 en un diario lleno, no 14 sesiones), «¿cuántas pasaron de 45 minutos?» cuenta las que pasaron el umbral, y «¿la mayoría fueron en casa?» contesta su proporción, diciendo sin rodeos cuando es exactamente la mitad.",
      ],
    },
  },
  {
    version: "2.2.78",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The session named by its day opens, and «no rating» filters by the missing rating",
      es: "La sesión nombrada por su día se abre, y «sin nota» filtra por la nota que falta",
    },
    points: {
      en: [
        "Asking for «the one on the 22nd», «what happened on October 18» or «how did we do» on a named date used to meet the frontier, though the session card was stored; and «the last time we did not rate it» answered with the last session that did carry a rating, the opposite set. Now the day alone points at its session and opens its card, her words of that day answer with her words, and a missing field is the filter: the last session with no rating is the one that has none.",
      ],
      es: [
        "Pedir «la del 22», «qué pasó el 18 de octubre» o «cómo nos fue» en una fecha nombrada topaba con la frontera, aunque la tarjeta de la sesión estaba guardada; y «la última vez que no pusimos nota» contestaba con la última sesión que sí traía nota, el conjunto contrario. Ahora el día solo señala su sesión y abre su tarjeta, lo que ella dejó dicho ese día se contesta con sus palabras, y el campo que falta es el filtro: la última sesión sin nota es la que no trae ninguna.",
      ],
    },
  },
  {
    version: "2.2.77",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A named stretch of time is counted as named, not widened",
      es: "Un tramo de tiempo nombrado se cuenta como se nombra, sin ensancharlo",
    },
    points: {
      en: [
        "Asking how many sessions there were from the 10th to the 15th of a month used to answer with the whole month; «since November» stopped at the end of the month; and «two Sundays ago» counted every Sunday there ever was. Now each named window counts what it names: the range is the range, «since» runs to today, a weekday of some weeks ago is that single day, and a stretch between two months counts united.",
      ],
      es: [
        "Preguntar cuántas sesiones hubo del 10 al 15 de un mes contestaba con el mes entero; «desde noviembre» se cortaba al fin del mes; y «hace dos domingos» contaba todos los domingos que ha habido. Ahora cada ventana nombrada cuenta lo que nombra: el rango es el rango, «desde» corre hasta hoy, un día de semana de hace unas semanas es ese día solo, y un tramo entre dos meses se cuenta unido.",
      ],
    },
  },
  {
    version: "2.2.76",
    date: "2026-12-04",
    level: "major",
    topic: "novedades",
    title: {
      en: "What's new now presents itself in cards",
      es: "Las novedades ahora se presentan en tarjetas",
    },
    points: {
      en: [
        "When you open the app after an update, the news you have not seen is waiting for you as cards: one card for each big note, to read at your own pace.",
        "A stretch of small improvements no longer waits hidden in Settings: it arrives in a single card, from one version to another, and each note keeps its full text in the What's new fold.",
      ],
      es: [
        "Al abrir la app tras una actualización, las novedades que no has visto te esperan en tarjetas: una tarjeta por cada nota grande, para leerlas a tu ritmo.",
        "Un tramo de mejoras pequeñas ya no espera escondido en Ajustes: llega en una sola tarjeta, de una versión a otra, y cada nota guarda su texto entero en el pliegue de Novedades.",
      ],
    },
  },
  {
    version: "2.2.75",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A filter that matches nothing no longer answers with the total",
      es: "Un filtro que no acierta ya no contesta con el total",
    },
    points: {
      en: [
        "Asking how many sessions there were somewhere the journal does not hold, or with a method outside its catalog, used to answer with the journal's plain total, as if that were the count. Now the Advisor says plainly that the place or the method is not in the journal, and a threshold said as «at least 5» reads like any other threshold.",
      ],
      es: [
        "Preguntar cuántas sesiones hubo en un lugar que el diario no trae, o con un método fuera de su catálogo, contestaba con el total llano del diario, como si ese fuera el conteo. Ahora el Asesor dice sin rodeos que ese lugar o ese método no está en el diario, y un umbral dicho como «al menos 5» se lee como cualquier otro umbral.",
      ],
    },
  },
  {
    version: "2.2.74",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "A session without a place no longer bends the counts",
      es: "Una sesión sin lugar ya no tuerce los conteos",
    },
    points: {
      en: [
        "A session saved without a place used to bend every filtered count: asking how many sessions there are with someone, in a month or with a method could answer with that one session and a broken text. An empty place is not a place now: the counts read the named places only, and the inventory can count the absence itself, how many sessions carry no place noted.",
      ],
      es: [
        "Una sesión guardada sin lugar torcía todos los conteos con filtro: preguntar cuántas sesiones hay con alguien, en un mes o con un método podía contestar con esa única sesión y un texto roto. Un lugar vacío no es un lugar: los conteos leen solo los lugares nombrados, y el inventario puede contar la ausencia misma, cuántas sesiones no traen lugar anotado.",
      ],
    },
  },
  {
    version: "2.2.73",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor reads the session and its text closely",
      es: "El Asesor lee la sesión y su texto de cerca",
    },
    points: {
      en: [
        "The session sets answer more: sessions with more than one position, with no noted method, with a problem present or none at all, of an exact duration or at an exact time, and the positions asked by their English names.",
        "The stored text answers more too: the text that carries a word, quoted; how many texts she wrote; and the longest stored text. And a session's card no longer lends its fields to what is not a field: not what you talked about, not what she thought, not whether it was the best. What is not stored, the Advisor says so.",
      ],
      es: [
        "Los conjuntos de sesiones responden más: las sesiones con más de una posición, sin método anotado, con un problema presente o con ninguno, de una duración exacta o a una hora exacta, y las posiciones pedidas por su nombre en inglés.",
        "El texto guardado también responde más: el texto que trae una palabra, citado; cuántos textos escribió ella; y el texto guardado más largo. Y la tarjeta de una sesión ya no presta sus campos a lo que no es un campo: ni de qué hablaron, ni qué pensó ella, ni si fue la mejor. Lo que no está guardado, el Asesor lo dice.",
      ],
    },
  },
  {
    version: "2.2.72",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor reads its encounters closely",
      es: "El Asesor lee sus encuentros de cerca",
    },
    points: {
      en: [
        "The encounters answer more: how many days they cover in total, the longest and the shortest, the ones in the last week, the sessions inside and outside counted together, and which encounter came before or after another.",
        "And an encounter's card no longer lends its fields to what the journal does not store: not what happened inside, not where it was, not who proposed it, not whether to repeat it. What is not stored, the Advisor says so.",
      ],
      es: [
        "Los encuentros responden más: cuántos días cubren en total, el más largo y el más corto, los de la última semana, las sesiones de dentro y de fuera contadas a la vez, y qué encuentro vino antes o después de otro.",
        "Y la tarjeta de un encuentro ya no presta sus campos a lo que el diario no guarda: ni qué pasó dentro, ni dónde fue, ni quién lo propuso, ni si repetirlo. Lo que no está guardado, el Asesor lo dice.",
      ],
    },
  },
  {
    version: "2.2.71",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor reads the two voices closely",
      es: "El Asesor lee las dos voces de cerca",
    },
    points: {
      en: [
        "The two voices answer more: how many agreements there are in total, who ended up higher moment by moment, the counts by rating value, the first and last paired moments, the averages inside a named month, and the dial where they differ least.",
        "And the summary no longer lends its text to what the journal does not store: not what she felt, not whether she saw my ratings first, not ratings on days with no session, not a rating left half-given. What is not stored, the Advisor says so.",
      ],
      es: [
        "Las dos voces responden más: cuántas coincidencias hay en total, quién quedó por encima momento a momento, los conteos por valor de nota, el primer y el último momento pareado, las medias dentro de un mes nombrado, y el dial donde menos difieren.",
        "Y el resumen ya no presta su texto a lo que el diario no guarda: ni lo que ella sintió, ni si vio mis notas antes, ni notas de días sin sesión, ni una nota dejada a medias. Lo que no está guardado, el Asesor lo dice.",
      ],
    },
  },
  {
    version: "2.2.70",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor reads its quiet days closely",
      es: "El Asesor lee sus días quietos de cerca",
    },
    points: {
      en: [
        "Quiet-day marks answer more: which came in by reading and which by hand, which came after a named one, whether any two overlap, the days they cover before a named month, the shortest and the oldest, and whether yesterday fell inside one.",
        "And a mark's card is no longer lent to other questions: not the weather during it, not who placed it, not what happened while it ran, not the phone it was placed on. What the mark does not store, the Advisor says so.",
      ],
      es: [
        "Las marcas de días quietos responden más: cuáles entraron por lectura y cuáles a mano, cuál vino después de una nombrada, si dos se cruzan, los días que cubren antes de un mes nombrado, la más corta y la más antigua, y si ayer cayó dentro de una.",
        "Y la tarjeta de una marca ya no se presta a otras preguntas: ni el tiempo que hizo durante ella, ni quién la puso, ni qué pasó mientras corría, ni el teléfono donde se puso. Lo que la marca no guarda, el Asesor lo dice.",
      ],
    },
  },
  {
    version: "2.2.69",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor knows its people and its dates",
      es: "El Asesor conoce a su gente y a sus fechas",
    },
    points: {
      en: [
        "Ask about the people register directly — who has a person entry, whether a named person has one, what name your own entry carries — and it answers from the register, where before it stayed silent.",
        "Chosen dates answer with their scope: how many are left this year, how many are linked to a person, the next birthday among the children, the dates of a named month, and whether a given day is muted in Stories.",
        "And it no longer borrows answers: not a person's future, not a note she never left, not where a child was born, and not your own birthday read from someone else's date.",
      ],
      es: [
        "Pregunta por el registro de personas en directo — quiénes tienen entrada de persona, si una persona nombrada tiene la suya, qué nombre trae tu propia entrada — y responde desde el registro, donde antes callaba.",
        "Las fechas elegidas responden con su alcance: cuántas quedan este año, cuántas están ligadas a una persona, el próximo cumpleaños entre los hijos, las fechas de un mes nombrado, y si un día dado está silenciado en las Historias.",
        "Y ya no pide respuestas prestadas: ni el futuro de una persona, ni una nota que nunca dejó, ni dónde nació un hijo, ni tu propio cumpleaños leído de la fecha de otra persona.",
      ],
    },
  },
  {
    version: "2.2.68",
    date: "2026-12-04",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor answers more, and invents nothing",
      es: "El Asesor responde más, y no inventa nada",
    },
    points: {
      en: [
        "Ask it plainly — “is there any session?”, “what are the encounters called?”, “from when to when do the sessions run?”, “what does a session carry?” — and it answers, where before it stayed silent.",
        "And it no longer invents counts: not for another phone, not for the cloud, not for calories, not for what you thought about logging and didn't. What is not stored, it says so.",
      ],
      es: [
        "Pregúntale en llano — «¿hay alguna sesión?», «¿cómo se llaman los encuentros?», «¿desde cuándo hasta cuándo van las sesiones?», «¿qué campos trae una sesión?» — y responde, donde antes callaba.",
        "Y ya no inventa conteos: ni para otro teléfono, ni para la nube, ni para las calorías, ni para lo que pensaste anotar y no anotaste. Lo que no está guardado, lo dice.",
      ],
    },
  },
  {
    version: "2.2.67",
    date: "2026-11-29",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "Your Advisor can have your name for it",
      es: "Tu Asesor puede llevar el nombre que le des",
    },
    points: {
      en: [
        "The Advisor is born called Advisor, and you can rename it: say “I want to call you…” in its bar, or write the name in Settings, beside your own — it always asks you first, in its own voice, before the name is saved.",
        "Call it by its name alone and it always answers. Ask who it is or what model it is, and it answers honestly: it is Vela's own advisor, and it needs no servers to answer you.",
      ],
      es: [
        "El Asesor nace llamado Asesor, y puedes renombrarlo: dile «quiero llamarte…» en su barra, o escribe el nombre en Ajustes, junto al tuyo — siempre te lo pregunta primero, con su propia voz, antes de guardar el nombre.",
        "Llámalo por su nombre solo y siempre responde. Pregúntale quién es o qué modelo es, y responde con honestidad: es el asesor propio de Vela, y no necesita servidores para responderte.",
      ],
    },
  },
  {
    version: "2.2.66",
    date: "2026-11-29",
    level: "minor",
    topic: "novedades",
    title: {
      en: "Settings, dressed properly",
      es: "Ajustes, vestido como debe",
    },
    points: {
      en: [
        "The Settings header no longer repeats the flame: a small constellation keeps it company instead, twinkling at its own pace.",
        "About has its own card in Settings now, like in every other app of the house — no longer loose text at the end of the screen.",
      ],
      es: [
        "La cabecera de Ajustes ya no repite la llama: una pequeña constelación la acompaña en su lugar, con su propio titileo.",
        "Acerca de tiene ahora su propia tarjeta en Ajustes, como en todas las demás apps de la casa — ya no es texto suelto al final de la pantalla.",
      ],
    },
  },
  {
    version: "2.2.65",
    date: "2026-11-29",
    level: "minor",
    topic: "el-asesor",
    title: {
      en: "The Advisor's answers mind the gaps",
      es: "Las respuestas del Asesor cuidan los huecos",
    },
    points: {
      en: [
        "Asked about a session, the Advisor now names only what the journal stored: no empty place hanging in the sentence.",
        "Ask for the last time by a part of the day — in the morning, at night — and it answers honestly that the journal does not split the day that way.",
      ],
      es: [
        "Al preguntar por una sesión, el Asesor ahora nombra solo lo que el diario guardó: ningún lugar vacío colgando en la frase.",
        "Pide la última vez por una parte del día — por la mañana, por la noche — y responde con honestidad que el diario no parte el día así.",
      ],
    },
  },
  {
    version: "2.2.64",
    date: "2026-11-29",
    level: "major",
    topic: "el-asesor",
    title: {
      en: "The Advisor is here: ask your journal",
      es: "El Asesor está aquí: pregunta a tu diario",
    },
    points: {
      en: [
        "The Advisor's card now carries its door: ask in your own words, and it answers only from what your journal holds, with its basis in plain sight.",
        "It greets you by the time of day when you arrive, and by your name if you gave it one — on arrival, never as a habit.",
        "When the journal cannot answer, it says so and names what is missing; nothing is invented.",
      ],
      es: [
        "La tarjeta del Asesor ahora trae su puerta: pregunta con tus palabras, y responde solo desde lo que tu diario guarda, con su base a la vista.",
        "Te saluda según la hora al llegar, y por tu nombre si le diste uno — al llegar, nunca como costumbre.",
        "Cuando el diario no puede responder, lo dice y nombra lo que falta; nada se inventa.",
      ],
    },
  },
  {
    version: "2.2.63",
    date: "2026-11-29",
    level: "minor",
    topic: "el-asesor",
    title: { en: "The Advisor's engine learns your questions", es: "El motor del Asesor aprende tus preguntas" },
    points: {
      en: [
        "Behind the scenes, the Advisor's own engine learned to hear the ways you ask — when was the last time, how often do we see each other, how long since we last met, who have I been with the most — in both languages.",
        "Nothing on screen changes yet: the Advisor keeps its standing lines while its engine grows an ear.",
      ],
      es: [
        "Entre bastidores, el motor propio del Asesor aprendió a oír tus maneras de preguntar — cuándo fue la última vez, cada cuánto nos vemos, cuánto llevamos sin vernos, con quién he estado más — en ambos idiomas.",
        "En pantalla no cambia nada todavía: el Asesor conserva sus líneas fijas mientras su motor gana oído.",
      ],
    },
  },
  {
    version: "2.2.62",
    date: "2026-11-29",
    level: "major",
    topic: "novedades",
    title: { en: "What's new and About", es: "Novedades y Acerca de" },
    points: {
      en: [
        "Every major change in Vela now arrives with its note: it is announced once when you open the app after an update, and then it lives here, in Settings, to re-read whenever you like.",
        "A note you have not seen yet never disappears unseen — it stays in this fold beside the recent ones until you have seen it.",
        "And About, at the end of Settings, tells what Vela is and what it seeks, with the version at its foot.",
      ],
      es: [
        "Cada cambio grande de Vela llega ahora con su nota: se anuncia una sola vez al abrir la app tras una actualización, y luego vive aquí, en Ajustes, para releerla cuando quieras.",
        "Una nota que aún no has visto nunca desaparece sin verse: se queda en este pliegue junto a las recientes hasta que la veas.",
        "Y Acerca de, al final de Ajustes, cuenta qué es Vela y qué busca, con la versión al pie.",
      ],
    },
  },
  {
    version: "2.2.61",
    date: "2026-11-29",
    level: "minor",
    title: { en: "One engine for the Advisor", es: "Un solo motor para el Asesor" },
    points: {
      en: [
        "The question box that briefly sat in the Advisor's card is gone. The Advisor keeps its standing lines, exactly as before.",
        "Your questions are being taught to the Advisor's own engine first; if a question door returns, it returns with that one engine behind it, and only when it has earned it.",
      ],
      es: [
        "La caja de preguntas que estuvo un día en la tarjeta del Asesor ya no está. El Asesor conserva sus líneas fijas, exactamente como antes.",
        "Tus preguntas se le están enseñando primero al motor propio del Asesor; si una puerta de preguntas vuelve, vuelve con ese único motor detrás, y solo cuando se lo haya ganado.",
      ],
    },
  },
  {
    version: "2.2.60",
    date: "2026-11-29",
    level: "major",
    topic: "el-asesor",
    title: { en: "The Advisor answers questions", es: "El Asesor responde preguntas" },
    points: {
      en: [
        "At the foot of the Advisor's card you can ask in your own words: when was the last time, how often, with whom, what works best.",
        "It answers from the same reading Statistics makes, and every answer carries its basis inside the sentence.",
        "When the record cannot support an answer yet, it says exactly what is missing instead of inventing a number.",
      ],
      es: [
        "Al pie de la tarjeta del Asesor puedes preguntar con tus palabras: cuándo fue la última vez, cada cuánto, con quién, qué funciona mejor.",
        "Responde desde la misma lectura que hace Estadísticas, y cada respuesta lleva su base dentro de la frase.",
        "Cuando el registro aún no sostiene una respuesta, dice exactamente qué falta en vez de inventar un número.",
      ],
    },
  },
  {
    version: "2.2.54",
    date: "2026-11-29",
    level: "major",
    topic: "archivar",
    title: { en: "Deleted forever means her words too", es: "Borrar para siempre también borra sus palabras" },
    points: {
      en: [
        "Deleting a person forever now reaches the stored words that name her: a quiet-day word written with her name, and the saved evidence of a pregnancy test.",
        "Nothing happens without notice: the confirmation counts those words first and names them, before anything is erased.",
        "Your own hand-written sentences are yours, and they are never rewritten.",
      ],
      es: [
        "Eliminar a una persona para siempre alcanza ahora las palabras guardadas que la nombran: una palabra de días quietos escrita con su nombre, y la evidencia guardada de una prueba de embarazo.",
        "Nada sucede sin aviso: la confirmación cuenta esas palabras primero y las nombra, antes de que nada se borre.",
        "Tus propias frases escritas a mano son tuyas, y nunca se reescriben.",
      ],
    },
  },
  {
    version: "2.2.45",
    date: "2026-11-18",
    level: "minor",
    topic: "pruebas",
    title: { en: "One vocabulary for both readers", es: "Un solo vocabulario para los dos lectores" },
    points: {
      en: [
        "The batch reader and the pregnancy reader now share one family vocabulary: a sister, a boss, a doctor or a friend is never read as you.",
        "What someone else lived stays theirs — it is no longer filed in your diary.",
      ],
      es: [
        "El lector de lotes y el lector de embarazo comparten ahora un solo vocabulario de familia: una hermana, una jefa, una doctora o una amiga nunca se lee como tú.",
        "Lo que otra persona vivió sigue siendo suyo: ya no se archiva en tu diario.",
      ],
    },
  },
  {
    version: "2.2.33",
    date: "2026-11-16",
    level: "minor",
    topic: "el-manual",
    title: { en: "The Manual names the real doors", es: "El Manual nombra las puertas reales" },
    points: {
      en: [
        "Every direction in the Manual was checked against the app itself: the paths now name the trays, sections and doors as they truly are, in both languages.",
      ],
      es: [
        "Cada dirección del Manual se comprobó contra la propia app: las rutas nombran ahora las bandejas, las secciones y las puertas tal como son, en ambos idiomas.",
      ],
    },
  },
  {
    version: "2.2.27",
    date: "2026-11-15",
    level: "major",
    topic: "propuestas-lector",
    title: { en: "The readers ask first", es: "Los lectores preguntan primero" },
    points: {
      en: [
        "What the batch reader finds about a pregnancy is no longer saved in silence: clean findings save, and anything doubtful is shown to you first.",
        "The spreadsheet export now carries her dials and her own words in their own columns, beside yours.",
        "An archived person's cycle tracker now follows the Statistics switch you set for her.",
      ],
      es: [
        "Lo que el lector de lotes encuentra sobre un embarazo ya no se guarda en silencio: lo limpio se guarda, y lo dudoso se te muestra primero.",
        "La exportación a hoja de cálculo lleva ahora sus marcas y sus propias palabras en columnas propias, junto a las tuyas.",
        "El seguidor de ciclo de una persona archivada sigue ahora el interruptor de Estadísticas que fijaste para ella.",
      ],
    },
  },
  {
    version: "2.2.19",
    date: "2026-11-15",
    level: "major",
    title: { en: "Settings, in trays", es: "Ajustes, en bandejas" },
    points: {
      en: [
        "Settings now stands in five open trays — Personal, People & places, Cycle & couple diary, Privacy & data, Help & the app — so related things are found together.",
        "Every section kept its contents; only the roof over them is new.",
      ],
      es: [
        "Ajustes se presenta ahora en cinco bandejas abiertas — Personal, Personas y lugares, Ciclo y diario de pareja, Privacidad y datos, Ayuda y la app — para que lo relacionado se encuentre junto.",
        "Cada sección conservó su contenido; solo el techo sobre ellas es nuevo.",
      ],
    },
  },
  {
    version: "2.2.8",
    date: "2026-11-14",
    level: "major",
    topic: "el-manual",
    title: { en: "The Manual arrives", es: "Llega el Manual" },
    points: {
      en: [
        "Vela now carries its own user manual: thirty topics in seven chapters, in your language, explaining what the screens do not show.",
        "The small (?) beside a control gives the short answer, and the door to its full topic.",
      ],
      es: [
        "Vela lleva ahora su propio manual de uso: treinta temas en siete capítulos, en tu idioma, que explican lo que las pantallas no muestran.",
        "El pequeño (?) junto a un control da la respuesta corta, y la puerta a su tema completo.",
      ],
    },
  },
];

/** Compares two "2.2.54" versions part by part: -1, 0 or 1. */
export function cmpVersion(a: string, b: string): number {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

/** The notes the user has not seen yet: seen < version ≤ current. */
export function newsBetween(seen: string, current: string): NewsEntry[] {
  return NEWS.filter((n) => cmpVersion(n.version, seen) > 0 && cmpVersion(n.version, current) <= 0);
}

/** The announcement series for the first open after an update: EVERY
 * unseen note, newest first — each one gets its own card, with its
 * own title and its own points, however many versions were skipped.
 * Until 2.2.301 the minor stretch collapsed into ONE synthetic
 * summary card («from X to Y») whose single point sent the reader to
 * the Settings fold to read the notes; Oscar rectified that form on
 * 2026-12-23: the window exists so the user reads the new notes
 * there, in short form, point by point — a summary that sends you
 * elsewhere to read is not a presentation. The fold in Settings
 * keeps every note for re-reading, but nothing about the open
 * announcement defers the reading to it. A fresh install is marked
 * seen in silence (his Faro amendment): a new user never faces the
 * whole history. Empty when there is nothing to announce. */
export function announcementsFor(seen: string, current: string): NewsEntry[] {
  return newsBetween(seen, current);
}

/** How many recent notes the fold keeps. */
export const NEWS_KEEP = 10;

/** The notes the fold SHOWS: the NEWS_KEEP most recent, in their order —
 * PLUS any note the user has not seen yet (its version is above the
 * watermark on this device): an unseen note never disappears unseen.
 * With no watermark (fresh install, or no storage), the fold shows
 * the ten recent. */
export function visibleNews(seen: string | null): NewsEntry[] {
  return NEWS.filter((n, i) => i < NEWS_KEEP || (seen != null && cmpVersion(n.version, seen) > 0));
}

/** Whether anything in the fold is still unseen — the fold title's dot. */
export function hasUnseenNews(seen: string | null, current: string): boolean {
  if (seen == null) return false;
  return NEWS.some((n) => cmpVersion(n.version, seen) > 0 && cmpVersion(n.version, current) <= 0);
}

/* The seen watermark — device state, never journal data. */
export const NEWS_SEEN_KEY = "vela-news-seen";

export function readNewsSeen(): string | null {
  try {
    return localStorage.getItem(NEWS_SEEN_KEY);
  } catch {
    return null;
  }
}

export function writeNewsSeen(version: string): void {
  try {
    localStorage.setItem(NEWS_SEEN_KEY, version);
  } catch {
    /* no storage: the notes live in Settings all the same */
  }
}
