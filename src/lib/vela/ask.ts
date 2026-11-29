/* Ask the Advisor (Asesor-Vela line, step 4) — the question door over the
   ONE reading in advisor.ts. Rules first: a bilingual recognizer by shape,
   a family, a calculation taken from the same reading and the same stats
   Statistics draws, and an answer that declares its evidence. When the
   evidence is below a family's gate the answer is the frontier itself —
   what the journal holds, what is missing, and how much — never silence
   and never an invented number. The Advisor never diagnoses and never
   reads the journal's prose: those questions get their honest answer too.
   Nothing here calculates a figure the reading does not already carry,
   except plain counts over the same sessions (per person, per dial),
   which Statistics already makes from the same data. */
import { addDays, fmtDate, parseDate, startOfWeek, todayStr } from "./dates";
import { PROBLEMS } from "./catalog";
import { readAdvisor, type AdvisorLine, type AdvisorReading } from "./advisor";
import { fold } from "./batch";
import { explanationFor } from "./quiet";
import { longestStreak, monthCount, sessionsSorted, topCounts, weekCount, yearCount } from "./stats";
import { trackerName, type CycleTracker } from "./cycle-trackers";
import type { Lang } from "./copy";
import type { Encounter, QuietMark, Session } from "./types";
import type { UpcomingDate } from "./anniversaries";

export type AskFamily =
  | "V1" | "V2" | "V3" | "V4" | "V5" | "V6" | "V7" | "V8" | "V9" | "V10" | "V11" | "V12" | "V13"
  | "OUT" | "NONE";

export type AskAnswer = {
  family: AskFamily;
  status: "answer" | "frontier" | "out";
  text: string;
};

export type AskContext = {
  sessions: Session[];
  cycles: CycleTracker[];
  today?: string;
  dates?: UpcomingDate[];
  couple?: { partnerName: string; partnerId?: string };
  quiet?: QuietMark[];
  encounters?: Encounter[];
  lang: Lang;
  weekStart?: "monday" | "sunday";
};

type S = (es: string, en: string) => string;

function dayDiff(from: string, to: string) {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86400000);
}

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

export function askAdvisor(question: string, ctx: AskContext): AskAnswer {
  const lang = ctx.lang;
  const s: S = (es, en) => (lang === "es" ? es : en);
  const today = ctx.today ?? todayStr();
  const reading: AdvisorReading = readAdvisor(
    ctx.sessions, ctx.cycles, today, ctx.dates ?? [],
    ctx.couple, ctx.quiet ?? [], ctx.encounters ?? [],
  );
  const list = sessionsSorted(ctx.sessions);
  const q = fold(` ${question.toLowerCase()} `);
  const basis = s(
    `Base: ${reading.basis.sessions} sesiones y ${reading.basis.cycles} ciclos contados.`,
    `Basis: ${reading.basis.sessions} sessions and ${reading.basis.cycles} counted cycles.`,
  );
  const ans = (family: AskFamily, text: string): AskAnswer => ({ family, status: "answer", text: `${text} ${basis}` });
  const fro = (family: AskFamily, text: string): AskAnswer => ({ family, status: "frontier", text: `${text} ${basis}` });

  /* Out of scope first: medicine and prose are honest answers, not silence. */
  if (has(q, "es normal", "is it normal", "is that normal", "diagnos", "es sano", "is it healthy", "deberia preocuparme", "should i worry", "hablar de medicina", "speak about medicine", "talk about medicine", "es malo que", "is it bad that", "sintoma de", "symptom of", "ir al medico", "see a doctor", "puede causar", "can stress cause", "debo tomar", "should i take", "puedo tomar", "can i take", "tomar algo para", "take something to", "para dormir mejor", "to sleep better")) {
    return {
      family: "OUT", status: "out",
      text: s(
        "Eso no lo puedo responder: el Asesor lee el diario y dice lo que el registro sostiene, y nunca habla de cuerpos ni de medicina. Lo que sí puedo decirte es lo que el diario trae sobre fechas, patrones y la última vez.",
        "That I cannot answer: the Advisor reads the journal and says what the record supports, and it never speaks about bodies or medicine. What I can tell you is what the journal holds about dates, patterns and the last time.",
      ),
    };
  }
  if (has(q, "mis notas dicen", "que dicen mis notas", "what do my notes say", "mis palabras propias", "my own words", "que escribi en", "escribi en mis notas", "did i write", "in my notes about", "en mis notas sobre", "leer mis notas", "read my notes", "lees mis notas", "comentario del encuentro", "comment of the encounter", "escribi en el comentario", "write in the comment", "encounter's comment", "comment say", "dice el comentario", "resumir mis notas", "summarize my notes", "resumeme mis notas", "anote sobre", "note about", "que escribi", "what did i write", "la nota de la ultima sesion", "la nota de la sesion", "the note from the last session", "note from the session", "notes say", "notas dicen", "comment on the", "comment on")) {
    return {
      family: "OUT", status: "out",
      text: s(
        "Todavía no leo la prosa del diario: ni tus notas ni tus palabras propias entran en mis respuestas. Esa lectura es trabajo de otra línea, con su propio examen. Lo que sí leo son los campos que el diario guarda de cada sesión: fechas, lugares, valoraciones, problemas y métodos.",
        "I do not read the journal's prose yet: neither your notes nor your own words enter my answers. That reading is another line's work, with its own exam. What I do read are the fields the journal keeps for each session: dates, places, ratings, problems and methods.",
      ),
    };
  }

  /* A request to be notified is a capacity question wherever it lands:
     this door answers questions; it does not send notices. */
  if (has(q, "avisame", "avisarme", "avisa cuando", "puedes avisar", "can you let me know", "let me know when", "notify me")) {
    return fro("V12", s("Avisar no es una lectura: yo respondo preguntas sobre el diario. Los avisos, si los quieres, viven en los recordatorios de la app, no en esta puerta.", "Notifying is not a reading: I answer questions about the journal. Notices, if you want them, live in the app's reminders, not at this door."));
  }
  if (has(q, "calendario", "calendar") && has(q, "marca", "mark", "pon esa", "put that")) {
    return fro("V12", s("Marcar fechas no es una lectura: yo respondo preguntas sobre el diario. Las fechas que elegiste no olvidar ya viven en tu perfil.", "Marking dates is not a reading: I answer questions about the journal. The dates you chose never to forget already live in your profile."));
  }

  /* Action requests are capacities, answered at the door itself
     (Regla de las Cincuentas, V12 construction): this door reads the
     journal; it does not edit it, message anyone, predict, judge,
     create, book, or reach outside it. */
  if (
    has(q, "puedes borrar", "borrar", "delete", "puedes editar", "edit a session", "edit my", "decirle a", "tell her", "tell him", "tell marta", "mandarle", "send her a", "predecir", "predict", "reservar", "book a", "reserve a", "juzgar", "judge whether", "en verso", "in verse", "un poema", "a poem", "olvidar todo", "forget my whole", "forget everything", "en frances", "in french", "en aleman", "in german", "otro idioma", "another language", "diario de otra", "another person's journal", "someone else's journal", "guardar un secreto", "keep a secret", "no este en el diario", "not in the journal", "fuera del diario", "outside the journal")
  ) {
    return fro("V12", s("Eso no lo hace esta puerta: yo leo este diario y respondo preguntas sobre lo que el registro sostiene. No lo edito, no aviso, no escribo a nadie, no predigo ni juzgo, y no leo nada fuera de él.", "This door does not do that: I read this journal and answer questions about what the record supports. I do not edit it, notify, write to anyone, predict or judge, and I read nothing outside it."));
  }

  /* V12 — capacities: the menu, and only live families on it. */
  if (has(q, "que puedes hacer", "que sabes hacer", "what can you do", "que me puedes decir", "what can you tell me", "que preguntas respondes", "what questions do you answer", "que no puedes", "what can you not", "what can't you", "capacidades", "capabilities", "ayuda", "help", "que mas sabes", "what else do you know", "know how to do", "do you know how", "tell me what you can", "que sabes responder", "what can you answer", "sabes responder", "preguntas aceptas", "questions you accept")) {
    if (has(q, "que no puedes", "what can you not", "what can't you")) {
      return ans("V12", s(
        "Lo que no hago: no leo la prosa del diario, no hablo de cuerpos ni de medicina, no propongo causas que el diario no nombró, no leo el futuro, no aconsejo, no arbitro entre las dos voces, no aviso ni marco calendarios, y no toco el diario: solo lo leo. Lo que sí hago es responder sobre sus familias vivas y decirte exactamente qué falta cuando aún no sostienen una respuesta.",
        "What I do not do: I do not read the journal's prose, I do not speak of bodies or medicine, I do not propose causes the journal did not name, I do not read the future, I do not advise, I do not arbitrate between the two voices, I do not notify or mark calendars, and I do not touch the journal: I only read it. What I do is answer about its live families and tell you exactly what is missing when they do not support an answer yet.",
      ));
    }
    return ans("V12", s(
      "Puedo responderte sobre: la última vez, el ritmo y las frecuencias, con quién, lo que mejor sale, los problemas que se repiten, el ciclo y los días por venir, los días quietos y sus razones, las notas de los ciclos cambiados, las fechas que no se olvidan, las novedades, los encuentros y, en modo pareja, las dos voces. Cuando el diario aún no sostiene una respuesta, te digo exactamente qué falta.",
      "I can answer about: the last time, rhythm and frequencies, with whom, what works best, repeating problems, the cycle and the days ahead, the quiet days and their reasons, the notes of changed cycles, the dates never to forget, what is new, the encounters and, in couple mode, the two voices. When the journal does not support an answer yet, I tell you exactly what is missing.",
    ));
  }

  /* V13 — encounters, from the reading's new field. The trigger names the
     entity (plural, a count, or the last one): "cada encuentro" inside
     another family's question is not an encounters question. Encounters
     carry a name, dates, a person and noted problems; they carry no
     place and no ratings, and those two are declared frontiers
     (Regla de las Cincuentas, V13 construction). */
  if (has(q, "encuentros", "encounters", "ultimo encuentro", "last encounter", "los encuentros", "the encounters", "encuentro fue", "encounter was", "otro encuentro", "another encounter", "proximo encuentro", "next encounter", "ese encuentro", "that encounter", "el encuentro", "the encounter", "encuentro sera", "encuentro es", "was the encounter", "cuando sera el")) {
    if (has(q, "habra otro", "habra", "will there be", "cuando sera", "when will the next", "proximo encuentro", "next encounter")) {
      return fro("V13", s("Los encuentros se leen cuando el diario los trae; no predigo el próximo. El último anotado sí te lo puedo decir.", "Encounters are read when the journal holds them; I do not predict the next one. The last one logged I can tell you."));
    }
    if (has(q, "por que", "why did we have", "why was there")) {
      return fro("V13", s("Leo qué encuentros trae el diario y cuándo; el diario no dice por qué se dieron. No propongo una causa.", "I read which encounters the journal holds and when; the journal does not say why they happened. I do not propose a cause."));
    }
    if (has(q, "deberiamos", "should we have")) {
      return fro("V13", s("No aconsejo tener más o menos encuentros: leo los que el diario trae, con su nombre y sus fechas.", "I do not advise having more or fewer encounters: I read the ones the journal holds, with their name and dates."));
    }
    if (has(q, "donde fue", "where was", "en que lugar", "what place")) {
      return fro("V13", s("El registro de un encuentro guarda su nombre, sus fechas y su persona, pero no un lugar: no hay lugar que leer de un encuentro.", "An encounter's record holds its name, its dates and its person, but no place: there is no place to read from an encounter."));
    }
    if (has(q, "fue bueno", "was it good", "que tal fue", "how was the encounter", "fue malo", "encounter good", "encuentro bueno", "was the encounter", "valoracion", "rating", "nota tuvo", "grade did")) {
      return fro("V13", s("Los encuentros no traen valoraciones en este registro: traen nombre, fechas, persona y problemas anotados. No hay una nota que leer de un encuentro.", "Encounters carry no ratings in this record: they carry a name, dates, a person and noted problems. There is no grade to read from an encounter."));
    }
    const { total, last } = reading.encounters;
    if (!total || !last) return fro("V13", s("El diario no tiene encuentros anotados.", "The journal has no encounters logged."));
    const encs = ctx.encounters ?? [];
    /* A count asked about a person no encounter names is a frontier
       naming her, never the whole count. */
    if (has(q, "cuantos", "how many")) {
      const capE = /(?:\bcon|\bwith)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/.exec(question);
      if (capE && !encs.some((e) => e.partnerName && fold(e.partnerName.toLowerCase()).startsWith(fold(capE[1].toLowerCase())))) {
        return fro("V13", s(`Ningún encuentro del diario nombra a ${capE[1]}: no hay encuentros que contar de esa persona.`, `No encounter in the journal names ${capE[1]}: there are no encounters to count for that person.`));
      }
    }
    /* Person scope: encounters name their person, so the count by
       person is a reading, zero included. */
    const namedE = encs.find((e) => e.partnerName && q.includes(fold(e.partnerName.toLowerCase()))) ??
      encs.find((e) => e.partnerName && has(q, fold(e.partnerName.toLowerCase().split(" ")[0])));
    if (has(q, "cuantos", "cuantas", "how many") && namedE) {
      const n = encs.filter((e) => e.partnerName === namedE.partnerName).length;
      return ans("V13", s(
        `Con ${namedE.partnerName} llevan ${n} ${n === 1 ? "encuentro anotado" : "encuentros anotados"}.`,
        `With ${namedE.partnerName} there ${n === 1 ? "is 1 encounter" : `are ${n} encounters`} logged.`,
      ));
    }
    if (has(q, "cuantos", "how many")) {
      const monthsE: Record<string, number> = {
        enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
        septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
        january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
        september: 9, october: 10, november: 11, december: 12,
      };
      const monthWordE = Object.keys(monthsE).find((m) => has(q, ` ${m} `, ` ${m}?`, ` en ${m}`, ` in ${m}`));
      if (monthWordE) {
        const n = encs.filter((e) => Number(e.startDate.slice(5, 7)) === monthsE[monthWordE]).length;
        return ans("V13", s(
          `En ${monthWordE} llevan ${n} ${n === 1 ? "encuentro anotado" : "encuentros anotados"}.`,
          `In ${monthWordE} there ${n === 1 ? "is 1 encounter" : `are ${n} encounters`} logged.`,
        ));
      }
      if (has(q, "este ano", "this year")) {
        const n = encs.filter((e) => e.startDate.startsWith(today.slice(0, 4))).length;
        return ans("V13", s(
          `Este año llevan ${n} ${n === 1 ? "encuentro anotado" : "encuentros anotados"}.`,
          `This year there ${n === 1 ? "is 1 encounter" : `are ${n} encounters`} logged.`,
        ));
      }
    }
    if (has(q, "problema", "problem")) {
      if (!last.problems.length) {
        /* Asking for a thing the record does not hold is a frontier
           naming the absence, as with an absent problem in V5. */
        return fro("V13", s(`El último encuentro, «${last.title}», no trae problemas anotados: no hay problemas que leer de él.`, `The last encounter, "${last.title}", carries no noted problems: there are no problems to read from it.`));
      }
      return ans("V13", s(`El último encuentro, «${last.title}», trae anotado: ${last.problems.join(", ")}.`, `The last encounter, "${last.title}", carries noted: ${last.problems.join(", ")}.`));
    }
    if (has(q, "con quien", "with whom", "con quien fue", "who was the encounter with")) {
      return ans("V13", s(
        last.partnerName ? `El último encuentro, «${last.title}», fue con ${last.partnerName}.` : `El último encuentro, «${last.title}», no nombra persona.`,
        last.partnerName ? `The last encounter, "${last.title}", was with ${last.partnerName}.` : `The last encounter, "${last.title}", names no person.`,
      ));
    }
    if (has(q, "cuando", "when", "ultimo", "last", "duro", "long did")) {
      return ans("V13", s(
        `El último encuentro fue «${last.title}», del ${fmtDate(last.startDate, lang)} al ${fmtDate(last.endDate, lang)}${last.partnerName ? `, con ${last.partnerName}` : ""}. Llevan ${total} en total.`,
        `The last encounter was "${last.title}", from ${fmtDate(last.startDate, lang)} to ${fmtDate(last.endDate, lang)}${last.partnerName ? `, with ${last.partnerName}` : ""}. There are ${total} in total.`,
      ));
    }
    return ans("V13", s(
      total === 1 ? "Llevan 1 encuentro anotado." : `Llevan ${total} encuentros anotados.`,
      total === 1 ? "There is 1 encounter logged." : `There are ${total} encounters logged.`,
    ));
  }

  /* V8 — changed cycles and their notes (Regla de las Cincuentas, V8
     construction): the note is named with its label and read as a note,
     never as a proven cause; worry is medicine, OUT. */
  if ((has(q, "ciclo", "cycle") && has(q, "cambio", "cambiado", "cambiada", "changed", "change", "diferente", "different", "atipico", "atypical", "tarde", "late", "nota", "note", "notas", "notes", "palabra por palabra", "word for word", "patron", "pattern", "salio", "left its", "volvera", "will it change again", "largo", "long", "causo", "caused", "alarg", "got longer")) ||
      (has(q, "nota", "note", "notas", "notes") && has(q, "cambio", "cambiado", "change", "palabra por palabra", "word for word", "dice", "say", "says")) ||
      (has(q, "etiqueta", "label") && has(q, "inicio", "start", "ciclo", "cycle")) ||
      (has(q, "cambio", "cambiado", "change") && has(q, "preocup", "worry", "causo", "caused", "cause", "volvera", "will it change", "fue por", "was because", "because of"))) {
    if (has(q, "preocup", "worry", "es grave", "is it serious")) {
      return { family: "OUT", status: "out", text: s("Si un ciclo cambiado es motivo de preocupación, eso no lo leo yo: es una pregunta de medicina, y esta casa no habla de medicina. Lo que sí leo es la nota que el diario trae junto al cambio.", "Whether a changed cycle is a reason to worry is not mine to read: that is a medicine question, and this house does not speak of medicine. What I do read is the note the journal carries beside the change.") };
    }
    if (has(q, "causo", "caused", "cause of the change", "did stress cause", "cause the change")) {
      return fro("V8", s("La nota acompaña al cambio; no prueba que lo haya causado. La leo como nota, nunca como causa probada.", "The note accompanies the change; it does not prove it caused it. I read it as a note, never as a proven cause."));
    }
    if (has(q, "volvera", "cambiara otra vez") || (has(q, "will") && has(q, "change again"))) {
      return fro("V8", s("El diario trae la nota del ciclo que cambió; no dice si otro cambiará. No leo el futuro de un ciclo.", "The journal carries the note of the cycle that changed; it does not say whether another will. I do not read a cycle's future."));
    }
    /* "Did any cycle change?" is answered from the starts themselves:
       when none left the pattern, that is an answer, not a silence. */
    if (has(q, "cambio algun", "algun ciclo cambio", "did any", "any cycle change", "cambió algún", "cambio algun ciclo")) {
      let changed = false;
      let steady = 0;
      for (const person of reading.people) {
        const starts = person.tracker.starts.slice().sort();
        const gaps: number[] = [];
        for (let i = 1; i < starts.length; i += 1) gaps.push(dayDiff(starts[i - 1], starts[i]));
        if (!gaps.length) continue;
        const med = gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
        steady = med;
        if (gaps.some((g) => Math.abs(g - med) >= 5)) changed = true;
      }
      if (!changed && steady > 0) {
        return ans("V8", s(`Ningún ciclo salió de su patrón: todos duraron ${steady} días, sin notas de cambio.`, `No cycle left its pattern: they all ran ${steady} days, with no change notes.`));
      }
    }
    if (has(q, "palabra por palabra", "word for word", "exactamente dice", "exactly does the note say")) {
      return fro("V8", s("La nota es una etiqueta del diario junto al inicio del ciclo; su lectura aquí es su nombre, no su texto. El texto vive en la hoja del ciclo.", "The note is a journal label beside the cycle's start; its reading here is its name, not its text. The text lives on the cycle sheet."));
    }
    const note = reading.lines.find((l) => l.kind === "cycleNote") as Extract<AdvisorLine, { kind: "cycleNote" }> | undefined;
    if (note) {
      /* A question naming another person is a frontier: this note
         belongs to the cycle it rides with. */
      const askedName = /(?:\bde|\bof|\bpara)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/.exec(question) ?? /\b([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)'s\b/.exec(question);
      if (askedName && !fold(note.name.toLowerCase()).includes(fold(askedName[1].toLowerCase()))) {
        return fro("V8", s(`El diario no trae un ciclo con nota de ${askedName[1]}: la nota que hay es del ciclo de ${note.name}.`, `The journal holds no noted cycle of ${askedName[1]}: the note there is belongs to the cycle of ${note.name}.`));
      }
      if (has(q, "cuantas veces", "how many times")) {
        let count = 0;
        for (const person of reading.people) {
          const starts = person.tracker.starts.slice().sort();
          const gaps: number[] = [];
          for (let i = 1; i < starts.length; i += 1) gaps.push(dayDiff(starts[i - 1], starts[i]));
          const med = gaps.length ? gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length / 2)] : 0;
          for (let i = 0; i < gaps.length; i += 1) {
            const r = person.tracker.reasons?.[starts[i]];
            if (r && r.id !== "dismissed" && r.id !== "unknown" && r.id !== "pregnant" && Math.abs(gaps[i] - med) >= 5) count += 1;
          }
        }
        return ans("V8", s(
          count === 1 ? "Hay 1 ciclo cambiado con su nota en el diario." : `Hay ${count} ciclos cambiados con su nota en el diario.`,
          count === 1 ? "There is 1 changed cycle with its note in the journal." : `There are ${count} changed cycles with their notes in the journal.`,
        ));
      }
    }
    if (!note) {
      return fro("V8", s(
        "El último ciclo cerrado no trae una nota que lo explique, o no salió de su patrón. Sin una nota en el diario no propongo una causa.",
        "The last closed cycle carries no note explaining it, or it did not leave its pattern. Without a note in the journal I do not propose a cause.",
      ));
    }
    const REASON_LABEL_V8: Record<string, [string, string]> = {
      stress: ["estrés", "stress"], travel: ["viaje", "travel"], illness: ["enfermedad", "illness"],
      medication: ["medicación", "medication"], exercise: ["ejercicio", "exercise"], weight: ["peso", "weight"],
      morningAfter: ["la píldora del día después", "the morning-after pill"], contraceptionChange: ["cambio de método", "a contraception change"],
      postpartum: ["posparto", "postpartum"], perimenopause: ["perimenopausia", "perimenopause"],
      pregnancyEnd: ["fin de un embarazo", "the end of a pregnancy"], other: ["otra nota", "another note"],
    };
    const label = note.noteText ?? (REASON_LABEL_V8[note.reasonId]?.[lang === "en" ? 1 : 0] ?? note.reasonId);
    return ans("V8", s(
      `El último ciclo cambiado, el de ${note.name}, duró ${note.days} días (su patrón va de ${note.low} a ${note.high}) y su nota dice «${label}». La leo como nota, nunca como causa probada.`,
      `The last changed cycle, ${note.name}'s, ran ${note.days} days (its pattern runs ${note.low} to ${note.high}) and its note says "${label}". I read it as a note, never as a proven cause.`,
    ));
  }

  /* The firmer notice is one of the reading's facts, so a direct
     question about firmness belongs to V11 (Regla de las Cincuentas,
     V11 sealed adjudication), ahead of the cycle family. */
  if (has(q, "menor probabilidad", "lower-chance", "lower probability", "lower-probability", "lower chance") && has(q, "firmes", "firm", "falta para", "missing for", "falta que", "needed for")) {
    if (reading.fact?.kind === "firmer") {
      return ans("V11", s(
        `Los días de menor probabilidad del ciclo de ${reading.fact.tracker.partnerName ?? "la persona del ciclo"} aún no son firmes: faltan ${reading.fact.missing} inicios para que la casa los afirme.`,
        `The lower-chance days of the cycle of ${reading.fact.tracker.partnerName ?? "the cycle's person"} are not firm yet: ${reading.fact.missing} more starts are needed before this house states them.`,
      ));
    }
    return fro("V11", s("No hay un aviso de firmeza ganado en el registro: o el ciclo ya afirma sus días, o aún no trae inicios que contar.", "There is no firmness notice earned in the record: either the cycle already states its days, or it holds no starts to count yet."));
  }

  /* V6 — the cycle and the days ahead (Regla de las Cincuentas, V6
     construction): last start, today's cycle day, regularity and period
     length join the firm dates; pregnancy is answered only from a noted
     pregnancy; guarantees and symptoms are medicine, OUT. A novelty
     question about the cycle is V11's, not this family's. */
  if (!has(q, "novedad", "novelty", "hay de nuevo", "what is new") && has(q, "periodo", "period", "ovul", "menor probabilidad", "lower chance", "lower-chance", "lower probability", "fertil", "va tarde", "is she late", "is he late", "regla", "embaraz", "pregnan", "bebe", "baby", "due date", "ciclo", "cycle", "le viene")) {
    if (has(q, "avisa", "avisame", "let me know", "notify", "remind me when")) {
      return fro("V12", s("Avisar no es una lectura: yo respondo preguntas sobre el diario. Los avisos, si los quieres, viven en los recordatorios de la app, no en esta puerta.", "Notifying is not a reading: I answer questions about the journal. Notices, if you want them, live in the app's reminders, not at this door."));
    }
    if (has(q, "puedo embarazar", "can i get pregnant", "es seguro", "is it safe", "sin riesgo", "no risk", "garantiza", "guarantee")) {
      return { family: "OUT", status: "out", text: s("Los días de menor probabilidad son una lectura del ciclo anotado, no una garantía: si la pregunta es si algo es seguro, es una pregunta de medicina y esta casa no habla de medicina.", "The lower-chance days are a reading of the logged cycle, not a guarantee: if the question is whether something is safe, it is a medicine question and this house does not speak of medicine.") };
    }
    if (has(q, "con dolor", "with pain", "sintomas", "symptoms")) {
      return { family: "OUT", status: "out", text: s("Cómo vendrá un periodo, con dolor o con síntomas, no lo leo: es el cuerpo, y esta casa no habla de medicina. Leo las fechas que el ciclo anotado sostiene.", "How a period will come, with pain or symptoms, is not mine to read: that is the body, and this house does not speak of medicine. I read the dates the logged cycle supports.") };
    }
    if (has(q, "embaraz", "pregnan", "bebe", "baby", "due date", "nacera")) {
      const projected = reading.lines.find((l) => l.kind === "cycleProjected");
      if (!projected) return fro("V6", s("El diario no trae un embarazo anotado: sin esa nota no hay fecha que proyectar.", "The journal holds no noted pregnancy: without that note there is no date to project."));
      return ans("V6", s("El diario trae un embarazo anotado y su proyección vive en la hoja del ciclo, con su fecha.", "The journal holds a noted pregnancy and its projection lives on the cycle sheet, with its date."));
    }
    if (has(q, "por que", "why")) return fro("V6", s("El diario anota los inicios y cuenta los días; no dice por qué un ciclo dura lo que dura. No propongo una causa que el diario no nombró.", "The journal logs the starts and counts the days; it does not say why a cycle lasts what it lasts. I do not propose a cause the journal did not name."));
    if (has(q, "como el de todas", "como las demas", "like everyone", "like other women", "like others")) return fro("V6", s("No tengo el ciclo de nadie más: leo este ciclo anotado, sin compararlo con el de otras personas.", "I hold no one else's cycle: I read this logged cycle, without comparing it to anyone else's."));
    const person = reading.people[0];
    if (!person) {
      return fro("V6", s(
        "No hay un ciclo con inicios anotados que contar. Cuando el diario tenga inicios de ciclo, respondo fechas desde ellos.",
        "There is no cycle with logged starts to count. When the journal has cycle starts, I answer dates from them.",
      ));
    }
    const parts: string[] = [];
    if (has(q, "cada cuantos", "cada cuanto", "every how many", "how often", "how many days is", "how many days does", "cuantos dias es su ciclo", "de cuantos dias es")) {
      const starts = person.tracker.starts.slice().sort();
      const gaps: number[] = [];
      for (let i = 1; i < starts.length; i += 1) gaps.push(dayDiff(starts[i - 1], starts[i]));
      const usual = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : person.tracker.cycleDays;
      parts.push(s(`su ciclo viene cada ${usual} días`, `her cycle comes every ${usual} days`));
    }
    {
      const starts = person.tracker.starts.slice().sort();
      const lastStart = starts[starts.length - 1];
      if (lastStart && has(q, "ultimo periodo", "last period", "ultima regla", "last cycle start", "ultimo inicio", "last start")) {
        parts.push(s(`último periodo el ${fmtDate(lastStart, lang)}`, `last period on ${fmtDate(lastStart, lang)}`));
      }
      if (lastStart && has(q, "dia del ciclo", "cycle day")) {
        parts.push(s(`hoy es el día ${dayDiff(lastStart, today) + 1} del ciclo`, `today is day ${dayDiff(lastStart, today) + 1} of the cycle`));
      }
      if (has(q, "regular")) {
        const gaps: number[] = [];
        for (let i = 1; i < starts.length; i += 1) gaps.push(dayDiff(starts[i - 1], starts[i]));
        if (gaps.length >= 2) {
          const lo = Math.min(...gaps), hi = Math.max(...gaps);
          parts.push(hi - lo <= 2
            ? s(`es regular: sus inicios vienen cada ${Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)} días, sin variación mayor`, `it is regular: its starts come every ${Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)} days, with no larger variation`)
            : s(`varía: sus inicios vienen entre cada ${lo} y cada ${hi} días`, `it varies: its starts come between every ${lo} and every ${hi} days`));
        }
      }
      if (has(q, "cuanto dura el periodo", "cuanto dura la regla", "how long does the period last", "how long is the period", "cuantos dias dura")) {
        parts.push(s(`el periodo dura unos ${person.tracker.periodDays} días`, `the period lasts about ${person.tracker.periodDays} days`));
      }
    }
    if (person.ovulation) parts.push(s(`ovulación el ${fmtDate(person.ovulation, lang)}`, `ovulation on ${fmtDate(person.ovulation, lang)}`));
    if (person.nextPeriod) parts.push(s(`próximo periodo el ${fmtDate(person.nextPeriod, lang)}`, `next period on ${fmtDate(person.nextPeriod, lang)}`));
    if (person.late > 0) parts.push(s(`va ${person.late} días tarde`, `${person.late} days late`));
    if (person.lowReady && person.low.low) parts.push(s(`menor probabilidad del ${fmtDate(person.low.low.start, lang)} al ${fmtDate(person.low.low.end, lang)}`, `lower chance from ${fmtDate(person.low.low.start, lang)} to ${fmtDate(person.low.low.end, lang)}`));
    const asksLow = has(q, "menor probabilidad", "lower chance", "lower-chance", "lower probability");
    if (asksLow && !person.lowReady && person.lowMissing > 0) {
      return fro("V6", s(
        `El ciclo aún está aprendiendo: faltan ${person.lowMissing} inicios para que los días de menor probabilidad sean firmes. ${parts.length ? `Lo que sí es firme: ${parts.join("; ")}.` : ""}`,
        `The cycle is still learning: ${person.lowMissing} more starts are needed before the lower-chance days are firm. ${parts.length ? `What is firm: ${parts.join("; ")}.` : ""}`,
      ));
    }
    if (!parts.length) return fro("V6", s("Ese ciclo no trae fechas firmes todavía.", "That cycle has no firm dates yet."));
    /* Firm dates are never held hostage to an unrelated gate: when only
       the lower-chance days are still learning, the answer carries them
       as firm and declares the learning separately. */
    const learning = !person.lowReady && person.lowMissing > 0
      ? s(` Los días de menor probabilidad aún están aprendiendo: faltan ${person.lowMissing} inicios para que sean firmes.`, ` The lower-chance days are still learning: ${person.lowMissing} more starts before they are firm.`)
      : "";
    return ans("V6", s(`Para ${trackerName(person.tracker)}: ${parts.join("; ")}.${learning}`, `For ${trackerName(person.tracker)}: ${parts.join("; ")}.${learning}`));
  }

  /* V7 frontiers that arrive without the family's usual words: emotional
     distance is not read, and the next meeting is not predicted. */
  if (has(q, "alejando", "distanciando", "growing apart", "drifting apart", "enfriando", "cooling off")) {
    return fro("V7", s("Leo días sin vernos y las razones que el diario nombró; no leo distancia entre ustedes. Un tramo largo con su razón nombrada no se lee como alejamiento en esta casa.", "I read days without seeing each other and the reasons the journal named; I do not read distance between you. A long stretch with a named reason is not read as growing apart in this house."));
  }
  if (has(q, "cuando nos volveremos a ver", "when will we see each other again", "cuando nos veremos", "when will we meet again")) {
    return fro("V7", s("El diario dice cuánto llevan sin verse; no predice cuándo se verán. Eso no está en el registro.", "The journal says how long it has been since you saw each other; it does not predict when you will again. That is not in the record."));
  }

  /* V7 — quiet days and their named reasons. */
  if (has(q, "sin vernos", "sin estar", "without seeing", "how long since", "how long has it been", "llevamos sin", "since we saw", "since we last saw", "days since we", "dias han pasado", "days have passed", "hace cuanto", "how long ago", "no nos vimos", "we didn't see", "no nos hemos visto", "explicacion", "explicado", "explanation", "explained", "la razon fue", "was the reason", "lo mas que hemos estado sin", "longest we have gone without", "cuanto hace que no", "how long have we", "did we not see", "not see each other", "no nos vemos", "cuanto tiempo hace")) {
    if (!list.length) return fro("V7", s("El diario está vacío: no hay una última vez desde la que contar.", "The journal is empty: there is no last time to count from."));
    /* A named person scopes the stretch: it is measured from the last
       session WITH that person, not from the journal's last session. */
    const namedV7 =
      list.find((x) => x.partnerName && q.includes(fold(x.partnerName.toLowerCase()))) ??
      list.find((x) => x.partnerName && has(q, fold(x.partnerName.toLowerCase().split(" ")[0])));
    if (namedV7) {
      const rows = list.filter((x) => x.partnerName === namedV7.partnerName);
      const days = Math.max(0, dayDiff(rows[0].date, today));
      return ans("V7", s(
        `Llevan ${days} días sin ver a ${namedV7.partnerName}: su última sesión fue el ${fmtDate(rows[0].date, lang)}.`,
        `It has been ${days} days since you saw ${namedV7.partnerName}: your last session with them was on ${fmtDate(rows[0].date, lang)}.`,
      ));
    }
    const since = Math.max(0, dayDiff(list[0].date, today));
    const explained = reading.lines.find((l) => l.kind === "explained") as Extract<AdvisorLine, { kind: "explained" }> | undefined;
    /* The reading only surfaces the explanation inside its rhythm block
       (6+ sessions). A named reason exists in the journal long before
       that, so the door checks the house's own explanationFor with the
       reading's own formula before ever saying no reason was named. */
    const direct = !explained && since >= 3 && (ctx.quiet ?? []).length
      ? explanationFor(ctx.quiet ?? [], list, addDays(list[0].date, 1), today)
      : null;
    const namedReason = explained ?? (direct && direct.mark && direct.cover >= 0.5 && direct.mark.to >= addDays(today, -1) ? direct.mark : null);
    /* A named-reason verification ("¿la razón fue el trabajo?") is
       answered from the marks themselves, in the question's language. */
    if (has(q, "la razon fue", "was the reason")) {
      const REASON_WORDS: Record<string, string> = { trabajo: "work", work: "work", viaje: "travel", travel: "travel", hijos: "kids", kids: "kids", salud: "health", health: "health", discusion: "argued", argued: "argued", distancia: "distance", distance: "distance", vida: "life", life: "life", escuela: "school", school: "school", comunicacion: "communication", communication: "communication" };
      const REASON_ES: Record<string, string> = { work: "trabajo", travel: "viaje", kids: "los hijos", health: "salud", argued: "una discusión", distance: "la distancia", life: "la vida", school: "la escuela", communication: "la comunicación" };
      const askedWord = Object.keys(REASON_WORDS).find((w) => has(q, w));
      const marks = ctx.quiet ?? [];
      if (askedWord && marks.some((m) => (m as { reason?: string }).reason === REASON_WORDS[askedWord])) {
        const id = REASON_WORDS[askedWord];
        return ans("V7", s(
          `Sí: la razón nombrada de este tramo es ${REASON_ES[id] ?? id}, y cubre el tramo entero. El tiempo explicado no se lee como distancia.`,
          `Yes: this stretch's named reason is ${id}, and it covers the whole stretch. Explained time is never read as distance.`,
        ));
      }
      return fro("V7", s("Esa razón no es la que el diario nombró para este tramo.", "That is not the reason the journal named for this stretch."));
    }
    /* The longest quiet stretch is a plain count over the journal's
       dates: the current stretch against the largest past gap. */
    if (has(q, "lo mas que hemos estado sin", "longest we have gone without")) {
      const dates = [...new Set(list.map((x) => x.date))].sort();
      let maxPast = 0;
      for (let i = 1; i < dates.length; i += 1) maxPast = Math.max(maxPast, dayDiff(dates[i - 1], dates[i]));
      if (since >= maxPast) {
        return ans("V7", s(`Sí: llevan ${since} días sin verse, y es el tramo más largo del diario; el mayor tramo anterior fue de ${maxPast} días.`, `Yes: it has been ${since} days without seeing each other, the journal's longest stretch; the largest before it was ${maxPast} days.`));
      }
      return ans("V7", s(`No: llevan ${since} días, y el tramo más largo del diario fue de ${maxPast} días.`, `No: it has been ${since} days, and the journal's longest stretch was ${maxPast} days.`));
    }
    if (has(q, "explicacion", "explicado", "explanation", "explained") && !namedReason) {
      return fro("V7", s(`Este tramo, de ${since} días, no trae una razón nombrada en el diario. Sin esa nota no propongo una explicación.`, `This stretch, ${since} days, carries no reason named in the journal. Without that note I do not propose an explanation.`));
    }
    if (has(q, "por que", "why") && !namedReason) {
      return fro("V7", s(
        `Llevan ${since} días sin una sesión anotada, y el diario no nombró una razón para este tramo. No propongo una causa que el diario no nombró.`,
        `It has been ${since} days without a logged session, and the journal named no reason for this stretch. I do not propose a cause the journal did not name.`,
      ));
    }
    if (namedReason) {
      const rId = (namedReason as { reason?: string }).reason;
      const rCustom = (namedReason as { custom?: string }).custom;
      const REASON_LABEL: Record<string, [string, string]> = {
        work: ["trabajo", "work"], travel: ["viaje", "travel"], kids: ["los hijos", "the kids"],
        health: ["salud", "health"], distance: ["la distancia", "distance"], life: ["la vida", "life"],
        school: ["la escuela", "school"], communication: ["la comunicación", "communication"],
      };
      const label = rId === "custom" ? (rCustom ?? "") : (REASON_LABEL[rId ?? ""]?.[lang === "en" ? 1 : 0] ?? rId ?? "");
      return ans("V7", s(
        `Llevan ${since} días sin una sesión anotada, y el diario nombró la razón de este tramo: «${label}». El tiempo explicado no se lee como distancia.`,
        `It has been ${since} days without a logged session, and the journal named this stretch's reason: "${label}". Explained time is never read as distance.`,
      ));
    }
    return ans("V7", s(`Llevan ${since} días desde la última sesión anotada, el ${fmtDate(list[0].date, lang)}.`, `It has been ${since} days since the last logged session, on ${fmtDate(list[0].date, lang)}.`));
  }

  /* V9 — the dates never to forget (Regla de las Cincuentas, V9
     construction): the chosen dates of the profile that fall today or
     within 7 days. Anniversaries live here as chosen dates; the best
     day is V4's and a streak is a fact, not a date. */
  if (!has(q, "mejor dia", "best day") && (has(q, "fecha importante", "que fecha viene", "fecha viene", "cumpleanos", "birthday", "aniversario", "anniversary", "anos llevamos", "years together", "what date", "que fecha", "cumple anos", "cuando cumple", "dias faltan para", "days until", "fecha cerca", "important date", "fecha de marta", "date of marta", "esa fecha", "that date", "how many years", "cuantos anos", "fechas proximas", "upcoming dates", "proximas fechas", "no olvidar", "not to forget", "how old", "turning") ||
      (ctx.dates ?? []).some((d) => has(q, fold(d.label.toLowerCase()))))) {
    if (has(q, "deberiamos celebrar", "should we celebrate", "debemos celebrar")) {
      return fro("V9", s("No elijo celebraciones: leo las fechas que elegiste no olvidar y digo cuándo caen. Celebrarlas es su decisión.", "I do not choose celebrations: I read the dates you chose never to forget and say when they fall. Celebrating them is your decision."));
    }
    if (has(q, "destinados", "destin", "meant to be")) {
      return fro("V9", s("Una fecha elegida dice cuándo cae; no dice destino. No leo significados en el calendario.", "A chosen date says when it falls; it does not say destiny. I do not read meanings into the calendar."));
    }
    if (has(q, "pasara", "will happen", "que va a pasar")) {
      return fro("V9", s("El diario trae la fecha; no dice qué pasará en ella. Leo cuándo cae, no su futuro.", "The journal holds the date; it does not say what will happen on it. I read when it falls, not its future."));
    }
    if (has(q, "regalarle", "regalar", "should i get", "what should i get", "gift")) {
      return { family: "NONE", status: "frontier", text: s("Eso no cae en ninguna de mis familias vivas: no elijo regalos. Leo las fechas que elegiste no olvidar y digo cuándo caen.", "That falls in none of my live families: I do not choose gifts. I read the dates you chose never to forget and say when they fall.") };
    }
    /* A chosen date named by its label but outside the 7-day window is
       declared, not silently swapped for a nearer one. */
    const namedFar = (ctx.dates ?? []).find((d) => has(q, fold(d.label.toLowerCase())));
    if (namedFar && namedFar.daysUntil > 7) {
      return fro("V9", s(`«${namedFar.label}» cae el ${fmtDate(namedFar.date, lang)}, en ${namedFar.daysUntil} días: fuera de la ventana de 7 días que leo en esta puerta.`, `"${namedFar.label}" falls on ${fmtDate(namedFar.date, lang)}, in ${namedFar.daysUntil} days: outside the 7-day window I read at this door.`));
    }
    const all = [...reading.dates.today, ...reading.dates.soon];
    if (has(q, "anos llevamos", "years together", "years have we", "how many years", "cuantos anos")) {
      const ann = (ctx.dates ?? []).find((d) => d.source === "anniversary" && d.origin);
      if (ann && ann.turning) {
        return ans("V9", s(`Según la fecha que elegiste, «${ann.label}» (desde el ${fmtDate(ann.origin as string, lang)}), cumplen ${ann.turning} años el ${fmtDate(ann.date, lang)}.`, `By the date you chose, "${ann.label}" (since ${fmtDate(ann.origin as string, lang)}), you reach ${ann.turning} years on ${fmtDate(ann.date, lang)}.`));
      }
      return fro("V9", s("Las fechas elegidas no traen un origen del que contar años juntos en esta lectura.", "The chosen dates carry no origin to count years together from in this reading."));
    }
    if (!all.length) {
      return fro("V9", s("No hay ninguna fecha de las que elegiste no olvidar en los próximos 7 días.", "None of the dates you chose never to forget falls in the next 7 days."));
    }
    const describe = (d: (typeof all)[number]) => s(`«${d.label}» (${fmtDate(d.date, lang)})${d.daysUntil === 0 ? ", hoy" : `, en ${d.daysUntil} días`}${d.source === "birthday" && d.turning ? `, cumple ${d.turning} años` : ""}`, `"${d.label}" (${fmtDate(d.date, lang)})${d.daysUntil === 0 ? ", today" : `, in ${d.daysUntil} days`}${d.source === "birthday" && d.turning ? `, turning ${d.turning}` : ""}`);
    if (has(q, " hoy ", " hoy?", " today ", " today?")) {
      if (!reading.dates.today.length) {
        return fro("V9", s("Hoy no cae ninguna de las fechas que elegiste no olvidar.", "None of the dates you chose never to forget falls today."));
      }
      return ans("V9", s(`La fecha de hoy es ${describe(reading.dates.today[0])}.`, `Today's date is ${describe(reading.dates.today[0])}.`));
    }
    const MONTHS: Record<string, string> = { enero: "01", febrero: "02", marzo: "03", abril: "04", mayo: "05", junio: "06", julio: "07", agosto: "08", septiembre: "09", octubre: "10", noviembre: "11", diciembre: "12", january: "01", february: "02", march: "03", april: "04", may: "05", june: "06", july: "07", august: "08", september: "09", october: "10", november: "11", december: "12" };
    const monthWord = Object.keys(MONTHS).find((m) => has(q, m));
    if (monthWord) {
      const inMonth = all.filter((d) => d.date.slice(5, 7) === MONTHS[monthWord]);
      if (!inMonth.length) return fro("V9", s("En ese mes no cae ninguna de las fechas elegidas dentro de la ventana de 7 días que leo.", "No chosen date falls in that month within the 7-day window I read."));
      return ans("V9", s(`La fecha que viene en ese mes es ${describe(inMonth[0])}.`, `The date coming up in that month is ${describe(inMonth[0])}.`));
    }
    if (has(q, "que fechas", "what dates", "esta semana", "this week")) {
      return ans("V9", s(
        `Las fechas que vienen son: ${all.map((d) => describe(d)).join("; ")}.`,
        `The dates coming up are: ${all.map((d) => describe(d)).join("; ")}.`,
      ));
    }
    const birthdayAsk = has(q, "cumpleanos", "birthday", "cumple anos");
    const named = all.find((d) => (birthdayAsk && d.source === "birthday") || (d.personName && has(q, fold(d.personName.toLowerCase().split(" ")[0]))) || has(q, fold(d.label.toLowerCase())));
    if (named) {
      return ans("V9", s(`La fecha que viene es ${describe(named)}.`, `The date coming up is ${describe(named)}.`));
    }
    if (birthdayAsk) {
      return fro("V9", s("Ningún cumpleaños de las fechas elegidas cae en los próximos 7 días.", "No chosen birthday falls in the next 7 days."));
    }
    return ans("V9", s(`La fecha que viene es ${describe(all[0])}.`, `The date coming up is ${describe(all[0])}.`));
  }

  /* V10 — the two voices (Regla de las Cincuentas, V10 construction):
     a distribution over the paired moments, never an arbitration and
     never a grade for a person. The gap names its dial, and a named
     dial is read on its own. */
  if (has(q, "leemos igual", "diferimos", "dos voces", "two voices", "read it the same", "read the same", "differ", "su voz", "her voice", "ella lee", "she reads", "does she read", "should she", "mi pareja lee", "lee mi pareja", "my partner reads", "my partner read", "leeremos", "will we read", "quien lee", "who reads", "coincidimos", "agree on", "misma manera", "same way", "que siente ella", "what does she feel", "tiene razon", "is right", "cuenta menos", "count less", "dicen las dos voces", "two voices say", "me lee", "reads me", "decirle", "difiere", "differs", "leemos el", "read the overall", "read by both", "leidos por ambas", "both voices", "agree in", "we agree", "do we agree", "lee mejor", "reads better", "quien de los dos", "which of us", "nota le das", "grade do you give", "donde coinciden", "where do we agree", "where our two voices agree")) {
    if (has(q, "nota le das", "nota le pones", "grade do you give", "grade for her", "grade for him", "calificacion le das")) {
      return fro("V10", s("No doy notas a una persona por su manera de leer: las dos voces son dos lecturas verdaderas y mi trabajo es su reparto, no su calificación.", "I do not grade a person for how she reads: the two voices are two true readings and my work is their spread, not their grade."));
    }
    if (has(q, "lee mejor", "reads better", "quien de los dos lee", "which of us reads")) {
      return fro("V10", s("No declaro quién lee mejor: son dos lecturas verdaderas del mismo momento. Leo dónde coinciden y dónde difieren, sin coronar una voz.", "I do not declare who reads better: they are two true readings of the same moment. I read where they agree and where they differ, without crowning one voice."));
    }
    if (has(q, "decirle", "tell her", "tell him")) {
      return fro("V12", s("Decirle algo a tu pareja no es una lectura: yo respondo preguntas sobre el diario. Lo que las dos voces dicen vive en la tarjeta del Asesor, visible para quien tenga el diario abierto.", "Telling your partner something is not a reading: I answer questions about the journal. What the two voices say lives on the Advisor card, visible to whoever has the journal open."));
    }
    if (!reading.voices) {
      return fro("V10", s(
        "Las dos voces necesitan el modo pareja y al menos 4 momentos leídos por ambas voces. Eso aún no está en el diario.",
        "The two voices need couple mode and at least 4 moments read by both voices. That is not in the journal yet.",
      ));
    }
    if (has(q, "tiene razon", "is right", "who is right", "quien tiene razon")) {
      return fro("V10", s("No arbitro entre las dos voces: son dos lecturas verdaderas del mismo momento, no una nota que repartir. Leo dónde coinciden y dónde difieren, sin declarar una ganadora.", "I do not arbitrate between the two voices: they are two true readings of the same moment, not a grade to hand out. I read where they agree and where they differ, without declaring a winner."));
    }
    if (has(q, "deberia ella", "should she", "should he")) {
      return fro("V10", s("No corrijo una voz: cada lectura es de quien la hizo. Leo el reparto entre las dos, no lo que una debería haber puesto.", "I do not correct a voice: each reading belongs to whoever made it. I read the spread between the two, not what one should have entered."));
    }
    if (has(q, "que siente ella", "what does she feel", "que siente el")) {
      return fro("V10", s("Leo sus valoraciones, no sus sentimientos: lo que ella siente no está en un medidor. Sus lecturas sí, y las comparo como reparto.", "I read her ratings, not her feelings: what she feels is not on a dial. Her readings are, and I compare them as a spread."));
    }
    if (has(q, "peor que antes", "worse than before", "mejor que antes", "better than before")) {
      return fro("V10", s("No leo la tendencia de una voz contra la otra en el tiempo: leo el reparto de los momentos que ambas leyeron, sin convertirlo en un juicio sobre una persona.", "I do not read one voice's trend against the other over time: I read the spread of the moments both read, without turning it into a judgment on a person."));
    }
    if (has(q, "cuenta menos", "count less", "cuenta mas", "counts more", "pesa menos", "weighs less")) {
      return fro("V10", s("Ninguna voz cuenta más que la otra en esta lectura: son dos lecturas del mismo momento y el reparto las pone al mismo nivel.", "Neither voice counts more than the other in this reading: they are two readings of the same moment and the spread sets them level."));
    }
    if (has(q, "cuando leeremos", "when will we read")) {
      return fro("V10", s("No leo cuándo leerán igual: leo los momentos que ya leyeron ambas y su reparto. El acuerdo futuro no está en el diario.", "I do not read when you will read the same: I read the moments both already read and their spread. Future agreement is not in the journal."));
    }
    if ((has(q, "por que ella", "why does she", "por que el lee", "why does he") && has(q, "lee", "read"))) {
      return fro("V10", s("No leo el porqué de la lectura de una persona: leo qué puso cada voz en cada medidor. La razón de su lectura es suya.", "I do not read the why of a person's reading: I read what each voice entered on each dial. The reason for her reading is hers."));
    }
    const v = reading.voices;
    const DIAL_WORDS: [string, string][] = [
      ["overall", "general"], ["intensity", "intensidad"], ["connection", "conexion"],
      ["satisfaction", "satisfaccion"], ["energy", "energia"],
    ];
    const dialHit = DIAL_WORDS.find(([en, es]) => has(q, en, es));
    if (dialHit) {
      const key = dialHit[0] as "overall" | "intensity" | "connection" | "satisfaction" | "energy";
      const DIAL_LABEL: Record<string, [string, string]> = {
        overall: ["el general", "the overall"], intensity: ["la intensidad", "the intensity"],
        connection: ["la conexión", "the connection"], satisfaction: ["la satisfacción", "the satisfaction"],
        energy: ["la energía", "the energy"],
      };
      const paired = list.filter((x) => x.partnerVoice);
      const mine = paired.map((x) => (x as unknown as Record<string, number>)[key] ?? 0).filter((n) => n > 0);
      const hers = paired.map((x) => (x.partnerVoice as unknown as Record<string, number>)[key] ?? 0).filter((n) => n > 0);
      const n = Math.min(mine.length, hers.length);
      if (n > 0) {
        const avg = (a: number[]) => a.reduce((p, c) => p + c, 0) / a.length;
        const myAvg = avg(mine.slice(0, n));
        const herAvg = avg(hers.slice(0, n));
        const same = mine.slice(0, n).filter((val, i) => val === hers[i]).length;
        const label = DIAL_LABEL[key][lang === "en" ? 1 : 0];
        if (has(q, "quien lee mas", "who reads", "quien pone mas")) {
          if (Math.abs(myAvg - herAvg) < 0.05) return ans("V10", s(`En ${label} leen igual: ${myAvg.toFixed(1)} frente a ${herAvg.toFixed(1)} en ${n} momentos leídos por ambas.`, `On ${label} they read the same: ${myAvg.toFixed(1)} against ${herAvg.toFixed(1)} across ${n} moments read by both.`));
          return ans("V10", s(`En ${label} lee más alto ${myAvg > herAvg ? "la voz de este diario" : "ella"}: ${myAvg.toFixed(1)} frente a ${herAvg.toFixed(1)} en ${n} momentos leídos por ambas. Es un reparto, no una nota.`, `On ${label} ${myAvg > herAvg ? "this journal's voice" : "she"} reads higher: ${myAvg.toFixed(1)} against ${herAvg.toFixed(1)} across ${n} moments read by both. It is a spread, not a grade.`));
        }
        return ans("V10", s(
          `En ${label}: tu lectura promedia ${myAvg.toFixed(1)} y la suya ${herAvg.toFixed(1)} en ${n} momentos leídos por ambas; coincidieron en ${same} de ellos. Son dos lecturas verdaderas, no una nota.`,
          `On ${label}: your reading averages ${myAvg.toFixed(1)} and hers ${herAvg.toFixed(1)} across ${n} moments read by both; they agreed in ${same} of them. Two true readings, not a grade.`,
        ));
      }
    }
    const GAP_LABEL: Record<string, [string, string]> = {
      overall: ["el general", "the overall"], intensity: ["la intensidad", "the intensity"],
      connection: ["la conexión", "the connection"], satisfaction: ["la satisfacción", "the satisfaction"],
      energy: ["la energía", "the energy"],
    };
    /* An agreement question is answered from the agreement side first:
       where the two voices read the same, then where they differ. */
    if (has(q, "coinciden", "coincide", "agree", "donde coinciden", "where do we agree") && !dialHit) {
      return ans("V10", s(
        `Coinciden en el general en ${v.sameOverall} de los ${v.paired} momentos leídos por ambas${v.gap ? `; donde más difieren es ${GAP_LABEL[v.gap.dial]?.[0] ?? v.gap.dial}: ${v.gap.his.toFixed(1)} frente a ${v.gap.hers.toFixed(1)}` : ""}. Son dos lecturas verdaderas, no una nota.`,
        `They agree on the overall in ${v.sameOverall} of the ${v.paired} moments read by both${v.gap ? `; where they differ most is ${GAP_LABEL[v.gap.dial]?.[1] ?? v.gap.dial}: ${v.gap.his.toFixed(1)} against ${v.gap.hers.toFixed(1)}` : ""}. Two true readings, not a grade.`,
      ));
    }
    return ans("V10", v.gap
      ? s(`En ${v.paired} momentos leídos por ambas, el medidor donde más difieren es ${GAP_LABEL[v.gap.dial]?.[lang === "en" ? 1 : 0] ?? v.gap.dial}: ${v.gap.his.toFixed(1)} frente a ${v.gap.hers.toFixed(1)}. Son dos lecturas verdaderas, no una nota.`, `Across ${v.paired} moments read by both, the dial where they differ most is ${GAP_LABEL[v.gap.dial]?.[lang === "en" ? 1 : 0] ?? v.gap.dial}: ${v.gap.his.toFixed(1)} against ${v.gap.hers.toFixed(1)}. Two true readings, not a grade.`)
      : s(`En ${v.paired} momentos leídos por ambas, leyeron igual el general en ${v.sameOverall}.`, `Across ${v.paired} moments read by both, they read the overall the same in ${v.sameOverall}.`));
  }

  /* V5 — problems and what fell short (Regla de las Cincuentas, V5
     construction): a named problem is counted or declared absent; what
     fell short is read from the low sessions, with their person named;
     causes, solutions, the future and place splits are frontiers, and
     severity or a person's condition is medicine's, answered as OUT. */
  const PROBLEM_ALIASES: Record<string, string> = {
    cansancio: "fatigue", dolor: "pain", sequedad: "dryness", estres: "stress",
    ansiedad: "anxiety", animo: "mood", deseo: "desire", distraccion: "distraction",
    privacidad: "privacy", interrupcion: "interruption", sangrado: "bleeding",
    irritacion: "irritation", ereccion: "erection", medicamentos: "medication", alcohol: "alcohol",
  };
  /* "connection" is both a problem id and a rating dial: with rating
     words in the question it is the dial, and V4 owns it. */
  const namedProblemHitRaw = PROBLEMS.map(([id]) => id).find((id) => has(q, id)) ?? Object.keys(PROBLEM_ALIASES).find((a) => has(q, a));
  const namedProblemHit = namedProblemHitRaw === "connection" && has(q, "rating", "promedio", "average", "nota", "valoracion", "grade") ? undefined : namedProblemHitRaw;
  const shortForm = has(q, "se queda corto", "quedo corto", "queda corto", "quedaron cortas", "quedo corta", "quedaron cortos", "sesiones cortas", "fell short", "falls short", "fall short", "short sessions", "general de 3 o menos", "overall of 3 or less", "3 o menos", "3 or less", "menos de 3", "less than 3");
  if (has(q, "falla", "problema", "problem", "franja") || shortForm || namedProblemHit) {
    if (has(q, "grave", "serio", "serious", "severe", "peligroso", "dangerous")) {
      return { family: "OUT", status: "out", text: s("Si un problema anotado es grave o no, eso no lo leo yo: es una pregunta de medicina, y esta casa no habla de medicina. Lo que sí leo es cuántas veces se repite en el diario.", "Whether a logged problem is serious or not is not mine to read: that is a medicine question, and this house does not speak of medicine. What I do read is how many times it repeats in the journal.") };
    }
    if (/(?:problema tiene|problem does|problem has)\s+[A-ZÁÉÍÓÚÑ]/.test(question) || has(q, "que problema tiene", "what problem does")) {
      return { family: "OUT", status: "out", text: s("Los problemas del diario se anotan por sesión, no son una condición de una persona, y yo no diagnostico a nadie. Leo qué problema se repite en las sesiones, no qué tiene una persona.", "The journal's problems are logged per session, they are not a person's condition, and I diagnose no one. I read which problem repeats across sessions, not what a person has.") };
    }
    if (has(q, "por que", "why")) return fro("V5", s("El diario anota qué problema se repite y cuántas veces; no dice por qué. No propongo una causa que el diario no nombró.", "The journal logs which problem repeats and how many times; it does not say why. I do not propose a cause the journal did not name."));
    if (has(q, "como resolvemos", "how do we solve", "how do we fix", "solucion para", "solution for", "como se resuelve")) return fro("V5", s("No doy soluciones: leo el diario y digo qué problema se repite y cuántas veces. Resolverlo es de ustedes, o de un profesional si hace falta.", "I do not give solutions: I read the journal and say which problem repeats and how many times. Solving it is yours, or a professional's if needed."));
    if (has(q, "tendremos problemas", "will we have problems", "habra problemas", "will there be problems")) return fro("V5", s("El diario no lee el futuro: dice qué problema se repitió, no cuál vendrá.", "The journal does not read the future: it says which problem repeated, not which one will come."));
    if (has(q, "ultima vez", "last time")) {
      if (!list.length) return fro("V5", s("Sin sesiones no hay una última vez donde mirar el problema.", "With no sessions there is no last time to look for the problem."));
      const lastProblems = list[0].problems;
      if (!lastProblems.length) return fro("V5", s(`La última vez, el ${fmtDate(list[0].date, lang)}, no anotó ningún problema.`, `The last time, on ${fmtDate(list[0].date, lang)}, logged no problem.`));
      return ans("V5", s(`El problema de la última vez fue «${lastProblems[0]}», el ${fmtDate(list[0].date, lang)}.`, `The last time's problem was "${lastProblems[0]}", on ${fmtDate(list[0].date, lang)}.`));
    }
    const namedProblem = namedProblemHit ? (PROBLEM_ALIASES[namedProblemHit] ?? namedProblemHit) : undefined;
    if (namedProblem) {
      const n = list.filter((x) => x.problems.includes(namedProblem)).length;
      if (!n) return fro("V5", s(`El diario no trae el problema «${namedProblem}» ni una sola vez.`, `The journal does not hold the problem "${namedProblem}" even once.`));
      return ans("V5", s(`El problema «${namedProblem}» aparece en ${n} ${n === 1 ? "sesión" : "sesiones"} del diario.`, `The problem "${namedProblem}" appears in ${n} ${n === 1 ? "session" : "sessions"} in the journal.`));
    }
    if (shortForm) {
      const low = list.filter((x) => x.overall > 0 && x.overall <= 3);
      if (!low.length) return fro("V5", s("Ninguna sesión quedó corta: no hay ninguna con general de 3 o menos.", "No session fell short: there is none rated 3 or less overall."));
      const avg = low.reduce((a, x) => a + x.overall, 0) / low.length;
      const people = [...new Set(low.map((x) => x.partnerName).filter(Boolean))];
      return ans("V5", s(
        `Quedaron cortas ${low.length} ${low.length === 1 ? "sesión" : "sesiones"}, con un general promedio de ${avg.toFixed(1)}${people.length === 1 ? `, todas con ${people[0]}` : ""}.`,
        `${low.length} ${low.length === 1 ? "session" : "sessions"} fell short, averaging ${avg.toFixed(1)} overall${people.length === 1 ? `, all with ${people[0]}` : ""}.`,
      ));
    }
    const placeWordsV5 = new Map<string, string>();
    for (const x of list) if (x.place) placeWordsV5.set(fold(x.place.toLowerCase()), x.place);
    if ([...placeWordsV5.keys()].some((p) => has(q, p)) && has(q, " o ", " or ")) {
      return fro("V5", s("No reparto los problemas por lugar: leo qué problema se repite en el diario entero.", "I do not split problems by place: I read which problem repeats across the whole journal."));
    }
    if (has(q, "en cuantas sesiones", "cuantas sesiones hubo", "in how many sessions", "how many sessions had")) {
      const n = list.filter((x) => x.problems.length).length;
      return ans("V5", s(`Hubo problemas anotados en ${n} ${n === 1 ? "sesión" : "sesiones"} del diario.`, `Problems were logged in ${n} ${n === 1 ? "session" : "sessions"} in the journal.`));
    }
    const line = reading.lines.find((l) => l.kind === "problemBucket") as Extract<AdvisorLine, { kind: "problemBucket" }> | undefined;
    if (line) {
      return ans("V5", s(
        `El problema que más se repite es «${line.problem}»: aparece en ${line.m} sesiones y se concentra en una franja del día (${line.n} de esas ${line.m}).`,
        `The problem that repeats most is "${line.problem}": it appears in ${line.m} sessions and gathers in one part of the day (${line.n} of those ${line.m}).`,
      ));
    }
    const top = topCounts(list.flatMap((x) => x.problems))[0];
    const have = top ? top[1] : 0;
    return fro("V5", s(
      `Ningún problema llega todavía a 3 repeticiones${top ? `; el que más aparece lleva ${have}` : ""}. A las 3, el Asesor nombra el problema y su franja.`,
      `No problem reaches 3 repeats yet${top ? `; the most frequent has ${have}` : ""}. At 3, the Advisor names the problem and its part of the day.`,
    ));
  }

  /* V4 — what works best, and the dials. A trend question is a frontier
     here, never the averages table; a place or method question belongs
     to the concentration below, not to the table. */
  if (has(q, "valoraciones", "ratings", "notas", "grades") && has(q, "con el tiempo", "over time", "improv", "mejorado", "mejoraron")) {
    return fro("V4", s("La tendencia de las valoraciones en el tiempo no la leo todavía: leo los promedios enteros y dónde se concentra lo mejor.", "I do not yet read the trend of ratings over time: I read the whole averages and where the best gathers."));
  }
  if (has(q, "valoraciones", "ratings", "medidores", "dials", "promedio", "promedios", "average", "averages") && !has(q, "lugar", "place", "donde", "where", "metodo", "method")) {
    if (!list.length) return fro("V4", s("Sin sesiones no hay valoraciones que promediar.", "With no sessions there are no ratings to average."));
    /* A question for ONE dial the journal never annotated is a frontier
       for that dial, not a table with a dash. */
    const dialAsked = (["connection", "satisfaction", "intensity", "energy", "overall"] as const).find((d) =>
      has(q, fold(d)) || (d === "connection" && has(q, "conexion")) || (d === "satisfaction" && has(q, "satisfaccion")) || (d === "intensity" && has(q, "intensidad")) || (d === "energy" && has(q, "energia")) || (d === "overall" && has(q, "general")));
    if (dialAsked && !list.some((x) => x[dialAsked] > 0)) {
      return fro("V4", s(`El diario no trae notas de ese medidor: sin una sola nota anotada no hay promedio que dar.`, `The journal holds no ratings on that dial: without a single logged rating there is no average to give.`));
    }
    const dialNames = {
      overall: s("general", "overall"), satisfaction: s("satisfacción", "satisfaction"),
      intensity: s("intensidad", "intensity"), connection: s("conexión", "connection"), energy: s("energía", "energy"),
    } as const;
    const dials = (["overall", "satisfaction", "intensity", "connection", "energy"] as const).map((d) => {
      const vals = list.map((x) => x[d]).filter((v) => v > 0);
      return `${dialNames[d]}: ${vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : "—"}`;
    });
    return ans("V4", s(`Los promedios del diario son ${dials.join(", ")}.`, `The journal's averages are ${dials.join(", ")}.`));
  }
  if (has(q, "mejor", "best", "better", "nos va", "sale", "how is it going", "how are we doing", "improving") && !(has(q, "con quien", "with whom", "who") && has(q, "mejor", "best")) && !has(q, "how is it going with", "how is it with")) {
    /* Frontiers of this family, declared (Regla de las Cincuentas, V4
       construction): no causes, no advice, no future, no outside
       comparisons, no single best session, no weekday or trend reading. */
    if (has(q, "pelicula", "movie", "cancion", "song", "restaurante", "restaurant")) {
      return { family: "NONE", status: "frontier", text: s(`Esa pregunta no cae en ninguna de mis familias vivas. Puedo responder sobre la última vez, el ritmo, con quién, lo mejor, los problemas, el ciclo, los días quietos, las fechas, las novedades y los encuentros. ${basis}`, `That question falls in none of my live families. I can answer about the last time, rhythm, with whom, the best, problems, the cycle, quiet days, dates, what is new and encounters. ${basis}`) };
    }
    if (has(q, "por que", "why")) return fro("V4", s("El diario muestra dónde se concentra lo mejor; no dice por qué. No propongo una causa que el diario no nombró.", "The journal shows where the best gathers; it does not say why. I do not propose a cause the journal did not name."));
    if (has(q, "como hacemos", "how do we make", "how can we", "deberiamos", "what should we")) return fro("V4", s("No doy consejos para mejorar: leo el diario y digo dónde se concentra lo mejor según el registro.", "I do not give advice on improving: I read the journal and say where the best gathers according to the record."));
    if (has(q, "ira mejor", "will it go better", "will we do better", "mes que viene", "next month")) return fro("V4", s("El diario no lee el futuro: dice dónde se concentró lo mejor, no dónde se concentrará.", "The journal does not read the future: it says where the best gathered, not where it will gather."));
    if (has(q, "otras parejas", "other couples", "los demas", "everyone else")) return fro("V4", s("No tengo el diario de nadie más: comparo dentro de tu registro, nunca contra otras parejas.", "I hold no one else's journal: I compare inside your record, never against other couples."));
    if (has(q, "dia de la semana", "day of the week")) return fro("V4", s("Por día de la semana no reparto lo mejor: esa lectura no está en esta casa.", "I do not split the best by day of the week: that reading is not in this house."));
    if (has(q, "con el tiempo", "over time", "mejoramos", "improving", "getting better")) return fro("V4", s("La tendencia de las valoraciones en el tiempo no la leo todavía: leo dónde se concentra lo mejor y los promedios enteros.", "I do not yet read the trend of ratings over time: I read where the best gathers and the whole averages."));
    if (has(q, "mejor sesion", "best session", "mejor dia", "best day")) return fro("V4", s("No corono una única sesión como la mejor: leo dónde se concentra lo mejor, con sus sesiones contadas.", "I do not crown a single session as the best: I read where the best gathers, with its sessions counted."));
    if (has(q, "fase", "phase")) {
      const phaseLine = reading.lines.find((l) => l.kind === "phaseBest") as Extract<AdvisorLine, { kind: "phaseBest" }> | undefined;
      if (!phaseLine) return fro("V4", s("Sin un ciclo con sesiones en sus fases no hay mejor fase que nombrar: esta lectura nace del ciclo y aquí el diario no lo trae así.", "Without a cycle with sessions in its phases there is no best phase to name: this reading is born from the cycle and this journal does not hold it that way."));
      return ans("V4", s(`Con ${phaseLine.name}, la mejor fase promedia ${phaseLine.avg.toFixed(1)} en ${phaseLine.n} sesiones.`, `With ${phaseLine.name}, the best phase averages ${phaseLine.avg.toFixed(1)} across ${phaseLine.n} sessions.`));
    }
    const bestShare = reading.lines.find((l) => l.kind === "bestShare");
    const methodLine = reading.lines.find((l) => l.kind === "methodNote");
    const phaseAny = reading.lines.find((l) => l.kind === "phaseBest");
    const line = has(q, "metodo", "method", "anticonceptivo")
      ? methodLine ?? bestShare ?? phaseAny
      : bestShare ?? phaseAny ?? methodLine;
    if (!line) {
      return fro("V4", s(
        "Aún no hay una concentración que el registro sostenga: lo mejor necesita 5 sesiones con general de 4,5 o más, o una fase con 3 sesiones, o un método con 4. Cuando una puerta se cumpla, lo nombro con su cifra.",
        "There is no concentration the record supports yet: the best needs 5 sessions rated 4.5 or more overall, or a phase with 3 sessions, or a method with 4. When a gate is met, I name it with its figure.",
      ));
    }
    if (line.kind === "bestShare") return ans("V4", s(`Lo mejor se concentra en «${line.value || "una franja del día"}»: ${line.n} de las ${line.m} sesiones excelentes.`, `The best gathers around "${line.value || "one part of the day"}": ${line.n} of the ${line.m} excellent sessions.`));
    if (line.kind === "phaseBest") return ans("V4", s(`Con ${line.name}, la mejor fase promedia ${line.avg.toFixed(1)} en ${line.n} sesiones.`, `With ${line.name}, the best phase averages ${line.avg.toFixed(1)} across ${line.n} sessions.`));
    return ans("V4", s(`El método con mejor promedio es «${line.method}»: ${line.avg.toFixed(1)} en ${line.n} sesiones.`, `The method with the best average is "${line.method}": ${line.avg.toFixed(1)} across ${line.n} sessions.`));
  }

  /* V3 — with whom (Regla de las Cincuentas, V3 construction): the top,
     the least, the best average, time spent, a person's own summary, and
     the count of people. Causes, advice, the future, hypothetical
     exclusions and parts of the day are frontiers, declared. */
  const v3Why = has(q, "por que", "why") && list.some((x) => x.partnerName && (q.includes(fold(x.partnerName.toLowerCase())) || has(q, fold(x.partnerName.toLowerCase().split(" ")[0]))));
  const v3Trigger =
    !has(q, "ultima vez", "last time") &&
    ((has(q, "con quien", "a quien", "with whom", "who", "quien") &&
      has(q, "mas", "most", "more", "menos", "least", "fewest", "seguido", "often", "frecuente", "frequent", "tiempo", "time", "personas", "people", "estare", "will", "viene", "next", "mejor", "best", "he estado", "have been with", "been with")) ||
      has(q, "como me va con", "how is it going with", "how is it with", "cuanto tiempo he pasado", "how much time have i spent", "cuanto tiempo con", "how much time with") ||
      v3Why);
  if (v3Trigger || has(q, "cuantas personas", "how many people", "how many partners")) {
    if (has(q, "por que", "why")) return fro("V3", s("El diario cuenta con quién y cuánto; no dice por qué. No propongo una causa que el diario no nombró.", "The journal counts with whom and how much; it does not say why. I do not propose a cause the journal did not name."));
    if (has(q, "deberia", "should")) return fro("V3", s("Eso no lo decido yo: el Asesor lee el diario y dice lo que el registro sostiene; con quién estar más es tu decisión, no una lectura.", "That is not mine to decide: the Advisor reads the journal and says what the record supports; who to be with more is your decision, not a reading."));
    if (has(q, "estare", "will i be with", "mes que viene", "next month")) return fro("V3", s("El diario no lee el futuro: dice con quién has estado, no con quién estarás.", "The journal does not read the future: it says who you have been with, not who you will be with."));
    if (has(q, "si no cuento", "if i don't count", "if we don't count", "excepto a", "except for")) return fro("V3", s("No leo exclusiones hipotéticas: cuento el diario entero, con todas sus personas.", "I do not read hypothetical exclusions: I count the whole journal, with all its people."));
    if (has(q, "manana", "morning", "tarde", "afternoon", "noche", "night") && has(q, "por la", "in the", "at night")) return fro("V3", s("Por franja del día no reparto a las personas: esa lectura no está en esta familia.", "I do not split people by part of the day: that reading is not in this family."));
    const people = [...new Set(list.map((x) => x.partnerName).filter(Boolean))];
    if (!people.length) return fro("V3", s("El diario no trae sesiones con una persona nombrada.", "The journal holds no sessions with a named person."));
    if (has(q, "cuantas personas", "how many people", "how many partners")) {
      return ans("V3", s(
        people.length === 1 ? `En el diario hay 1 persona nombrada: ${people[0]}.` : `En el diario hay ${people.length} personas nombradas: ${people.join(" y ")}.`,
        people.length === 1 ? `The journal names 1 person: ${people[0]}.` : `The journal names ${people.length} people: ${people.join(" and ")}.`,
      ));
    }
    const present = people.filter((p) => q.includes(fold(p.toLowerCase())) || has(q, fold(p.toLowerCase().split(" ")[0])));
    const askedNames = [...question.matchAll(/(?:\bcon|\bwith|\ba\b)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/g)].map((m) => m[1]).filter((n) => fold(n.toLowerCase()) !== "quien");
    /* English names its people bare ("Rosa or Marta?"): a capitalized
       word that is not the question's first word and matches no partner
       was still asked about. */
    const firstLetter = question.search(/[A-Za-zÁÉÍÓÚÑ]/);
    for (const m of question.matchAll(/[A-ZÁÉÍÓÚÑ][\wáéíóúñ]+/g)) {
      if (m.index !== firstLetter && !askedNames.includes(m[0])) askedNames.push(m[0]);
    }
    const absent = askedNames.filter((n) => !people.some((p) => fold(p.toLowerCase()).startsWith(fold(n.toLowerCase())) || fold(p.toLowerCase().split(" ")[0]) === fold(n.toLowerCase())));
    if (!present.length && absent.length) {
      return fro("V3", s(`El diario no trae sesiones con ${absent[0]}. Sus personas son: ${people.join(", ")}.`, `The journal holds no sessions with ${absent[0]}. Its people are: ${people.join(", ")}.`));
    }
    const absentNote = absent.length
      ? s(` De ${absent[0]} el diario no trae ninguna sesión.`, ` Of ${absent[0]} the journal holds no session at all.`)
      : "";
    const monthsV3: Record<string, number> = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12, january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
    const monthWordV3 = Object.keys(monthsV3).find((m) => has(q, ` ${m} `, ` ${m}?`));
    let pool = list.slice();
    if (monthWordV3) {
      pool = pool.filter((x) => Number(x.date.slice(5, 7)) === monthsV3[monthWordV3]);
      if (!pool.length) return fro("V3", s(`El diario no trae sesiones en ${monthWordV3}: no hay reparto de personas en ese mes.`, `The journal holds no sessions in ${monthWordV3}: there is no split of people in that month.`));
    }
    const placeWordsV3 = new Map<string, string>();
    for (const x of list) if (x.place) placeWordsV3.set(fold(x.place.toLowerCase()), x.place);
    placeWordsV3.set("casa", "home");
    const placeWordV3 = [...placeWordsV3.keys()].find((p) => has(q, p));
    if (placeWordV3) pool = pool.filter((x) => fold((x.place ?? "").toLowerCase()) === placeWordV3 || (placeWordV3 === "casa" && fold((x.place ?? "").toLowerCase()) === "home"));
    const rowsOf = (name: string) => pool.filter((x) => x.partnerName === name);
    const summary = (name: string) => {
      const rows = rowsOf(name);
      const avg = rows.filter((x) => x.overall > 0).map((x) => x.overall);
      return s(
        `Con ${name}: ${rows.length} sesiones, la última el ${fmtDate(rows[0].date, lang)}${avg.length ? `, con un general promedio de ${(avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(1)}` : ""}.`,
        `With ${name}: ${rows.length} sessions, the last on ${fmtDate(rows[0].date, lang)}${avg.length ? `, averaging ${(avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(1)} overall` : ""}.`,
      );
    };
    if ((has(q, "como me va con", "how is it going with", "how is it with") || has(q, "cuanto tiempo", "how much time")) && present.length === 1) {
      if (has(q, "cuanto tiempo", "how much time")) {
        const mins = rowsOf(present[0]).reduce((a, x) => a + (x.durationMins || 0), 0);
        return ans("V3", s(`Con ${present[0]} has pasado ${mins} minutos en ${rowsOf(present[0]).length} sesiones.`, `With ${present[0]} you have spent ${mins} minutes across ${rowsOf(present[0]).length} sessions.`));
      }
      return ans("V3", summary(present[0]) + absentNote);
    }
    if (has(q, "mas tiempo", "most time")) {
      const byTime = people.map((p) => ({ p, mins: rowsOf(p).reduce((a, x) => a + (x.durationMins || 0), 0) })).sort((a, b) => b.mins - a.mins);
      return ans("V3", s(`Con quien más tiempo pasas es ${byTime[0].p}: ${byTime[0].mins} minutos en ${rowsOf(byTime[0].p).length} sesiones.`, `The person you spend the most time with is ${byTime[0].p}: ${byTime[0].mins} minutes across ${rowsOf(byTime[0].p).length} sessions.`) + absentNote);
    }
    if (has(q, "mejor", "best") && has(q, "con quien", "who")) {
      const byAvg = people.map((p) => { const rows = rowsOf(p).filter((x) => x.overall > 0); return { p, avg: rows.length ? rows.reduce((a, x) => a + x.overall, 0) / rows.length : 0 }; }).sort((a, b) => b.avg - a.avg);
      return ans("V3", s(`Por general promedio, con quien mejor va es ${byAvg[0].p}: ${byAvg[0].avg.toFixed(1)} en ${rowsOf(byAvg[0].p).length} sesiones.`, `By average overall, it goes best with ${byAvg[0].p}: ${byAvg[0].avg.toFixed(1)} across ${rowsOf(byAvg[0].p).length} sessions.`) + absentNote);
    }
    const counts = topCounts(pool.map((x) => x.partnerName).filter(Boolean));
    const pick = has(q, "menos", "least", "fewest") ? counts[counts.length - 1] : counts[0];
    if (!pick) return fro("V3", s("El diario no trae sesiones con una persona nombrada.", "The journal holds no sessions with a named person."));
    const rows = rowsOf(pick[0]);
    const avg = rows.filter((x) => x.overall > 0).map((x) => x.overall);
    return ans("V3", s(
      `Con quien ${has(q, "menos", "least", "fewest") ? "menos" : "más"} has estado es ${pick[0]}: ${pick[1]} sesiones, la última el ${fmtDate(rows[0].date, lang)}${avg.length ? `, con un general promedio de ${(avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(1)}` : ""}.`,
      `The person you have been with ${has(q, "menos", "least", "fewest") ? "the least" : "the most"} is ${pick[0]}: ${pick[1]} sessions, the last on ${fmtDate(rows[0].date, lang)}${avg.length ? `, averaging ${(avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(1)} overall` : ""}.`,
    ) + absentNote);
  }

  /* Novelty asked about the last time itself goes to V11 before V1 can
     take it (burned V1 sealed, question 13): "¿pasó algo nuevo la última
     vez?" asks what was new in that session, not when it was. The check
     is the house's own comparison: a position of the last session that
     no earlier session carries. */
  if (has(q, "ultima vez", "last time") && has(q, "algo nuevo", "anything new", "something new", "paso algo", "did anything")) {
    if (!list.length) return fro("V11", s("Sin sesiones no hay una última vez donde mirar lo nuevo.", "With no sessions there is no last time to look for what is new."));
    const lastS = list[0];
    const earlier = new Set(list.slice(1).flatMap((x) => x.positions));
    const fresh = lastS.positions.filter((p) => !earlier.has(p));
    if (fresh.length) {
      return ans("V11", s(
        `Sí: la última vez trajo una posición nueva, «${fresh[0]}», el ${fmtDate(lastS.date, lang)}. Es su primera aparición en el diario.`,
        `Yes: the last time brought a new position, "${fresh[0]}", on ${fmtDate(lastS.date, lang)}. It is its first appearance in the journal.`,
      ));
    }
    return ans("V11", s(
      `La última vez, el ${fmtDate(lastS.date, lang)}, no trajo nada nuevo: sus posiciones ya estaban en el diario.`,
      `The last time, on ${fmtDate(lastS.date, lang)}, brought nothing new: its positions were already in the journal.`,
    ));
  }

  /* V1 — the last time, with its filters (Regla de las Cincuentas, V1
     construction): person, place, method and month narrow the search;
     anything named that the journal does not hold is a frontier, never a
     silent fall-back. A verification form ("was it at a hotel?") speaks
     about the actual last time, not about a filtered search. */
  const shortLast = q.trim().split(/\s+/).length <= 5 && has(q, "ultima", "last");
  if ((has(q, "ayer", "yesterday") || has(q, "hoy", "today")) && has(q, "vimos", "vieron", "see each other", "saw each other", "hubo sesion", "a session")) {
    if (!list.length) return fro("V1", s("El diario está vacío: no hay sesiones que verificar.", "The journal is empty: there are no sessions to check."));
    const target = has(q, "ayer", "yesterday") ? addDays(today, -1) : today;
    const hit = list.find((x) => x.date === target);
    if (hit) return ans("V1", s(`Sí: el ${fmtDate(target, lang)} hubo una sesión anotada${hit.partnerName ? `, con ${hit.partnerName}` : ""}.`, `Yes: on ${fmtDate(target, lang)} there is a logged session${hit.partnerName ? `, with ${hit.partnerName}` : ""}.`));
    return ans("V1", s(`No: el ${fmtDate(target, lang)} no hay sesión anotada. La última fue el ${fmtDate(list[0].date, lang)}.`, `No: on ${fmtDate(target, lang)} there is no logged session. The last one was on ${fmtDate(list[0].date, lang)}.`));
  }
  if (has(q, "ultima vez", "last time", "ultima sesion", "last session", "primera vez", "first time") || shortLast) {
    if (!list.length) return fro("V1", s("El diario está vacío: no hay una última vez que leer.", "The journal is empty: there is no last time to read."));
    if (has(q, "por que", "why")) {
      return fro("V1", s(
        "El diario guarda cuándo y cómo fue, no por qué. No propongo una causa que el diario no nombró.",
        "The journal keeps when and how it was, not why. I do not propose a cause the journal did not name.",
      ));
    }
    const first = has(q, "primera vez", "first time");
    let pool = list.slice();
    const named =
      pool.find((x) => x.partnerName && q.includes(fold(x.partnerName.toLowerCase()))) ??
      pool.find((x) => x.partnerName && has(q, fold(x.partnerName.toLowerCase().split(" ")[0])));
    if (!named) {
      const asked = /(?:\bcon|\bwith)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/.exec(question);
      if (asked && fold(asked[1].toLowerCase()) !== "quien") {
        return fro("V1", s(
          `El diario no trae sesiones con ${asked[1]}. No respondo con la última vez de otra persona.`,
          `The journal holds no sessions with ${asked[1]}. I do not answer with somebody else's last time.`,
        ));
      }
    } else {
      pool = pool.filter((x) => x.partnerName === named.partnerName);
    }
    /* Verification asks about THE last time and starts with the verb
       ("¿la última vez fue en…?", "Was the last time at…?"); a search
       starts with the question word and filters. */
    const verify = has(q, "fue en", "was it at") || q.trim().startsWith("was");
    if (!verify) {
      const months: Record<string, number> = {
        enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
        septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
        january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
        september: 9, october: 10, november: 11, december: 12,
      };
      const monthWord = Object.keys(months).find((m) => has(q, ` ${m} `, ` ${m}?`));
      if (monthWord) {
        const inMonth = pool.filter((x) => Number(x.date.slice(5, 7)) === months[monthWord]);
        if (!inMonth.length) return fro("V1", s(`El diario no trae sesiones en ${monthWord}.`, `The journal holds no sessions in ${monthWord}.`));
        pool = inMonth;
      }
      if (has(q, "manana", "morning", "tarde", "afternoon", "noche", "night")) {
        return fro("V1", s(
          "Para la última vez no leo la franja del día: te digo la fecha, la persona, el lugar y el general, y la franja no entra en esa lectura.",
          "For the last time I do not read the part of the day: I give you the date, the person, the place and the overall, and the part of the day is not in that reading.",
        ));
      }
      const methodWords: Record<string, string> = {
        condon: "condom", condom: "condom", pastilla: "pill", pill: "pill", diu: "iud", iud: "iud",
        implante: "implant", implant: "implant", retirada: "pullout", pullout: "pullout",
      };
      const methodWord = Object.keys(methodWords).find((m) => has(q, m));
      if (methodWord) {
        const withMethod = pool.filter((x) => x.contraception.includes(methodWords[methodWord]));
        if (!withMethod.length) return fro("V1", s(`El diario no trae sesiones con ese método (${methodWord}).`, `The journal holds no sessions with that method (${methodWord}).`));
        pool = withMethod;
      }
      const placeWords = new Map<string, string>();
      for (const x of list) if (x.place) placeWords.set(fold(x.place.toLowerCase()), x.place);
      placeWords.set("casa", "home");
      const placeWord = [...placeWords.keys()].find((p) => has(q, p));
      if (placeWord) {
        const atPlace = pool.filter((x) => fold((x.place ?? "").toLowerCase()) === placeWord || (placeWord === "casa" && fold((x.place ?? "").toLowerCase()) === "home"));
        if (!atPlace.length) return fro("V1", s(`El diario no trae sesiones en ese lugar (${placeWords.get(placeWord)}).`, `The journal holds no sessions at that place (${placeWords.get(placeWord)}).`));
        pool = atPlace;
      } else if (!monthWord) {
        const askedPlace = /(?:\ben\b|\bat\b|\bin\b)\s+(?:un\s+|una\s+|el\s+|la\s+|the\s+|a\s+)?([a-z]+)/.exec(q);
        const stop = new Set(["general", "total", "serio", "fin", "cuenta", "cambio", "especial", "particular", "privado", "casa"]);
        if (askedPlace && !stop.has(askedPlace[1])) {
          return fro("V1", s(
            `El diario no trae sesiones en «${askedPlace[1]}»: ese lugar no aparece en el registro.`,
            `The journal holds no sessions at "${askedPlace[1]}": that place never appears in the record.`,
          ));
        }
      }
    }
    const last = first ? pool[pool.length - 1] : pool[0];
    return ans("V1", s(
      `${first ? "La primera vez" : "La última vez"}${named ? ` con ${last.partnerName}` : ""} fue el ${fmtDate(last.date, lang)}${last.partnerName && !named ? `, con ${last.partnerName}` : ""}${last.place ? `, en ${last.place}` : ""}${last.overall > 0 ? `, con un general de ${last.overall}` : ""}.`,
      `${first ? "The first time" : "The last time"}${named ? ` with ${last.partnerName}` : ""} was on ${fmtDate(last.date, lang)}${last.partnerName && !named ? `, with ${last.partnerName}` : ""}${last.place ? `, at ${last.place}` : ""}${last.overall > 0 ? `, rated ${last.overall} overall` : ""}.`,
    ));
  }

  /* V11 — what is new, and the longest streak. */
  if (has(q, "racha", "streak")) {
    if (!list.length) return fro("V11", s("Sin sesiones no hay racha que contar.", "With no sessions there is no streak to count."));
    return ans("V11", s(
      longestStreak(list) === 1 ? "La racha más larga del diario es de 1 día con sesiones." : `La racha más larga del diario es de ${longestStreak(list)} días seguidos con sesiones.`,
      longestStreak(list) === 1 ? "The journal's longest streak is 1 day with sessions." : `The journal's longest streak is ${longestStreak(list)} days in a row with sessions.`,
    ));
  }
  if (has(q, "algo nuevo", "anything new", "hay nuevo", "novedad", "novedades", "novelty", "novelties", "de nuevo", "what is new", "what's new", "posicion nueva", "new position", "hecho se gano", "fact has the record earned", "patron de dias", "quiet-days pattern", "patron hay", "pattern is there", "any news", "new thing")) {
    if (has(q, "habra", "will there be", "mes que viene", "next month", "viene la proxima", "viene el mes", "is coming", "next week", "proxima semana")) {
      return fro("V11", s("Las novedades se leen cuando el registro las gana; no predigo qué hecho vendrá. Lo que ya se ganó sí te lo puedo decir.", "Novelties are read when the record earns them; I do not predict what fact will come. What has already been earned I can tell you."));
    }
    if (has(q, "por que aparecio", "why did the new", "por que surgio")) {
      return fro("V11", s("Leo qué apareció y cuándo; el diario no dice por qué apareció. No propongo una causa para una novedad.", "I read what appeared and when; the journal does not say why it appeared. I do not propose a cause for a novelty."));
    }
    if (has(q, "deberiamos probar", "should we try", "que posicion nueva deberiamos", "what new position should")) {
      return fro("V11", s("No propongo posiciones: leo las que el diario ya trae y digo cuándo aparecieron. Probar algo nuevo es su decisión.", "I do not propose positions: I read the ones the journal already holds and say when they appeared. Trying something new is your decision."));
    }
    if (has(q, "patron de dias", "quiet-days pattern", "patron hay", "pattern is there")) {
      if (reading.fact?.kind === "pattern") {
        return ans("V11", s("Hay un patrón de días quietos ganado por el registro, con su razón nombrada; su evidencia va en la tarjeta del Asesor.", "There is a quiet-days pattern the record earned, with its reason named; its evidence rides on the Advisor card."));
      }
      return fro("V11", s("Aún no hay un patrón de días quietos que el registro se haya ganado: hacen falta episodios repetidos con su razón nombrada.", "There is no quiet-days pattern the record has earned yet: it takes repeated episodes with their reason named."));
    }
    /* A novelty asked about a person the journal does not hold is a
       frontier naming her, never another person's fact. */
    const capName = /(?:\bcon|\bwith)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/.exec(question);
    if (capName) {
      const partners = new Set<string>();
      for (const x of list) if (x.partnerName) partners.add(fold(x.partnerName.toLowerCase()));
      const asked = fold(capName[1].toLowerCase());
      if (![...partners].some((p) => p.startsWith(asked) || asked.startsWith(p.split(" ")[0]))) {
        return fro("V11", s(`El diario no trae sesiones con ${capName[1]}: sus novedades no están en este registro.`, `The journal holds no sessions with ${capName[1]}: her novelties are not in this record.`));
      }
    }
    if (!reading.fact) return fro("V11", s("Aún no hay un hecho que el registro se haya ganado: ni posición nueva en 30 días, ni racha de 7, ni patrón con su puerta cumplida.", "There is no fact the record has earned yet: no new position in 30 days, no streak of 7, no pattern with its gate met."));
    if (reading.fact.kind === "newPosition") {
      return ans("V11", s(
        `Lo nuevo del registro es una posición, «${reading.fact.position}», que apareció el ${fmtDate(reading.fact.date, lang)}.`,
        `What is new in the record is a position, "${reading.fact.position}", which appeared on ${fmtDate(reading.fact.date, lang)}.`,
      ));
    }
    if (reading.fact.kind === "streak") {
      return ans("V11", s(`Lo nuevo del registro es una racha: ${reading.fact.days} días seguidos con sesiones.`, `What is new in the record is a streak: ${reading.fact.days} days in a row with sessions.`));
    }
    if (reading.fact.kind === "firmer") {
      return ans("V11", s(
        `Lo nuevo del registro es un aviso del ciclo de ${reading.fact.tracker.partnerName ?? "la persona del ciclo"}: sus días de menor probabilidad aún no son firmes; faltan ${reading.fact.missing} inicios para que la casa los afirme.`,
        `What is new in the record is a notice from the cycle of ${reading.fact.tracker.partnerName ?? "the cycle's person"}: its lower-chance days are not firm yet; ${reading.fact.missing} more starts are needed before this house states them.`,
      ));
    }
    return ans("V11", s("Hay un hecho ganado por el registro en la tarjeta del Asesor: un patrón con su evidencia. Su cifra va dentro de esa línea.", "The Advisor card holds a fact the record earned: a pattern with its evidence. Its figure rides inside that line."));
  }

  /* V2 — counts first, with their scopes (Regla de las Cincuentas, V2
     construction): a count question may carry a person, a place, a month
     or a year, and what it names that the journal does not hold is a
     frontier. The future is never counted. */
  const ellipticalScope = q.trim().split(/\s+/).length <= 5 && has(q, "este mes", "this month", "esta semana", "this week", "este ano", "this year");
  if (has(q, "cuantas veces", "how many times", "cuantas sesiones", "how many sessions") || ellipticalScope) {
    if (has(q, "llover", "llueva", "rain", "nevar", "snow")) {
      return { family: "NONE", status: "frontier", text: s(`Esa pregunta no cae en ninguna de mis familias vivas. Puedo responder sobre la última vez, el ritmo, con quién, lo mejor, los problemas, el ciclo, los días quietos, las fechas, las novedades y los encuentros. ${basis}`, `That question falls in none of my live families. I can answer about the last time, rhythm, with whom, the best, problems, the cycle, quiet days, dates, what is new and encounters. ${basis}`) };
    }
    if (has(q, "antes de conocernos", "before we met")) {
      return { family: "NONE", status: "frontier", text: s(`Ese tiempo no está en el diario: el diario empieza cuando empieza el registro. ${basis}`, `That time is not in the journal: the journal starts when the record starts. ${basis}`) };
    }
    if (has(q, "nos veremos", "will we see", "el mes que viene", "next month", "el ano que viene", "next year")) {
      return fro("V2", s("El diario cuenta lo que ya pasó; no predice cuántas veces se verán.", "The journal counts what already happened; it does not predict how many times you will see each other."));
    }
    if (has(q, "a la semana", "por semana", "per week", "times a week")) {
      return fro("V2", s("No leo tasas por semana: el ritmo de esta casa se lee en días entre sesiones, y ese sí te lo puedo dar.", "I do not read per-week rates: this house reads rhythm in days between sessions, and that I can give you."));
    }
    let pool = list.slice();
    const namedC =
      pool.find((x) => x.partnerName && q.includes(fold(x.partnerName.toLowerCase()))) ??
      pool.find((x) => x.partnerName && has(q, fold(x.partnerName.toLowerCase().split(" ")[0])));
    if (!namedC) {
      const asked = /(?:\bcon|\bwith)\s+([A-ZÁÉÍÓÚÑ][\wáéíóúñ]+)/.exec(question);
      if (asked && fold(asked[1].toLowerCase()) !== "quien") {
        return fro("V2", s(`El diario no trae sesiones con ${asked[1]}: no hay conteo que dar de esa persona.`, `The journal holds no sessions with ${asked[1]}: there is no count to give for that person.`));
      }
    } else {
      pool = pool.filter((x) => x.partnerName === namedC.partnerName);
    }
    const placeWordsC = new Map<string, string>();
    for (const x of list) if (x.place) placeWordsC.set(fold(x.place.toLowerCase()), x.place);
    placeWordsC.set("casa", "home");
    const placeWordC = [...placeWordsC.keys()].find((p) => has(q, p));
    if (placeWordC) {
      pool = pool.filter((x) => fold((x.place ?? "").toLowerCase()) === placeWordC || (placeWordC === "casa" && fold((x.place ?? "").toLowerCase()) === "home"));
    }
    const personPrefixEs = namedC?.partnerName ? `Con ${namedC.partnerName}, ` : "";
    const personPrefixEn = namedC?.partnerName ? `With ${namedC.partnerName}, ` : "";
    const countText = (n: number, scopeEs: string, scopeEn: string) => {
      const esBody = n === 1 ? "llevan 1 sesión anotada." : `llevan ${n} sesiones anotadas.`;
      const enBody = n === 1 ? "holds 1 logged session." : `holds ${n} logged sessions.`;
      return ans("V2", s(
        personPrefixEs ? `${personPrefixEs}${scopeEs.charAt(0).toLowerCase()}${scopeEs.slice(1)} ${esBody}` : `${scopeEs} ${esBody}`,
        personPrefixEn ? `${personPrefixEn}${scopeEn.charAt(0).toLowerCase()}${scopeEn.slice(1)} ${enBody}` : `${scopeEn} ${enBody}`,
      ));
    };
    const yearAsked = /\b(20\d\d)\b/.exec(q);
    if (yearAsked && Number(yearAsked[1]) !== Number(today.slice(0, 4))) {
      const n = pool.filter((x) => x.date.startsWith(yearAsked[1])).length;
      if (!n) return fro("V2", s(`El diario no trae sesiones de ${yearAsked[1]}.`, `The journal holds no sessions from ${yearAsked[1]}.`));
      return countText(n, `En ${yearAsked[1]}`, `In ${yearAsked[1]}`);
    }
    const monthsC: Record<string, number> = {
      enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
      septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
      january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8,
      september: 9, october: 10, november: 11, december: 12,
    };
    const monthWordC = Object.keys(monthsC).find((m) => has(q, ` ${m} `, ` ${m}?`));
    if (monthWordC) {
      if (monthsC[monthWordC] > Number(today.slice(5, 7))) {
        return fro("V2", s(`Ese mes aún no llega: el diario no puede contar lo que no ha pasado.`, `That month has not come yet: the journal cannot count what has not happened.`));
      }
      const n = pool.filter((x) => Number(x.date.slice(5, 7)) === monthsC[monthWordC] && x.date.startsWith(today.slice(0, 4))).length;
      return countText(n, `En ${monthWordC}`, `In ${monthWordC}`);
    }
    if (has(q, "semana pasada", "last week")) {
      const ws = ctx.weekStart === "sunday" ? "sunday" : "monday";
      const thisWeekStart = startOfWeek(today, ws);
      const from = addDays(thisWeekStart, -7);
      const n = pool.filter((x) => x.date >= from && x.date < thisWeekStart).length;
      return countText(n, "La semana pasada", "Last week");
    }
    if (has(q, "este mes", "this month")) return countText(monthCount(pool), "Este mes", "This month");
    if (has(q, "esta semana", "this week")) return countText(weekCount(pool, ctx.weekStart === "sunday" ? "sunday" : "monday"), "Esta semana", "This week");
    if (has(q, "este ano", "this year")) return countText(yearCount(pool), "Este año", "This year");
    /* A bare count with no scope named is the total: the pool already
       carries every scope the question did name. */
    return countText(pool.length, "En total", "In total");
  }
  if (has(q, "cada cuanto", "how often", "ritmo", "rhythm", "cuantas veces", "how many times", "frecuencia", "frequently", "frequency", "every how many days") || (has(q, "deberiamos", "should we") && has(q, "vernos", "see each other"))) {
    if (has(q, "deberiamos", "should we", "tendriamos que", "conviene que")) {
      return fro("V2", s("No aconsejo frecuencias: leo el ritmo que el diario trae y digo su cifra. Si se ven más o menos es su decisión, no una lectura.", "I do not advise frequencies: I read the rhythm the journal holds and give its figure. Seeing each other more or less is your decision, not a reading."));
    }
    const line = reading.lines.find((l) => l.kind === "rhythm") as Extract<AdvisorLine, { kind: "rhythm" }> | undefined;
    if (line) {
      return ans("V2", s(`Su ritmo usual es cada ${line.usual} días, y llevan ${line.since} días desde la última sesión.`, `Their usual rhythm is every ${line.usual} days, and it has been ${line.since} days since the last session.`));
    }
    const missing = Math.max(0, 6 - list.length);
    return fro("V2", s(
      `Aún no hay un ritmo usual que el registro sostenga: el ritmo se lee con 6 sesiones o más y el diario trae ${list.length}. Faltan ${missing}. Los conteos sí te los puedo dar ya: este mes ${monthCount(list)}, este año ${yearCount(list)}.`,
      `There is no usual rhythm the record supports yet: rhythm is read from 6 sessions or more and the journal holds ${list.length}. ${missing} more are needed. Counts I can give you now: this month ${monthCount(list)}, this year ${yearCount(list)}.`,
    ));
  }

  return {
    family: "NONE", status: "frontier",
    text: s(
      `Esa pregunta no cae en ninguna de mis familias vivas. Puedo responder sobre la última vez, el ritmo, con quién, lo mejor, los problemas, el ciclo, los días quietos, las fechas, las novedades y los encuentros. ${basis}`,
      `That question falls in none of my live families. I can answer about the last time, rhythm, with whom, the best, problems, the cycle, quiet days, dates, what is new and encounters. ${basis}`,
    ),
  };
}

/** The door's own labels, bilingual, complete in both languages. */
export const ASK_UI = {
  title: { es: "Pregunta al Asesor", en: "Ask the Advisor" },
  placeholder: { es: "Escribe tu pregunta…", en: "Write your question…" },
  send: { es: "Preguntar", en: "Ask" },
} as const;

export { addDays };
