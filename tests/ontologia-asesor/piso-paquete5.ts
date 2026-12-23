/* El piso del paquete 5 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * La clase del paquete es el método cruzado y el «sin método»
 * guardado, y hace falta un diario que guarde el método «none»
 * asentado, una sesión con dos métodos y un seguidor para los cruces
 * con la fase; y un gemelo que no guarde método alguno, donde la
 * verdad de toda pregunta de método es la ausencia. Hoy fijo del
 * corredor: 2026-12-16. Nombres sintéticos. Nada real.
 *
 * Z (pareja, con seguidor de Marta Prueba: inicios 3 sep, 1 oct,
 * 29 oct, 26 nov; ciclo de 28 días):
 *   sin método (none guardado): 4 — 20 sep, 15 oct, 30 oct, 14 nov;
 *     con Marta 4, en noviembre 1, en el periodo 1 (30 oct, día 2).
 *   marcha atrás: 3 (2 oct, 28 oct con Iker, 10 dic); con Marta 2,
 *     en diciembre 1.
 *   condón: 3. Dos métodos en una sesión: la del 5 de noviembre
 *     (píldora y condón), y ninguna más.
 * ZS (solitario): las mismas 11 sesiones y ningún método guardado
 * en ninguna. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

const FILAS: [string, string, string, string[]][] = [
  // fecha, persona, lugar, métodos
  ["2026-09-08", "Marta Prueba", "Bedroom", ["condom"]],
  ["2026-09-20", "Marta Prueba", "Hotel", ["none"]],
  ["2026-10-02", "Marta Prueba", "Bedroom", ["pullout"]],
  ["2026-10-15", "Marta Prueba", "Car", ["none"]],
  ["2026-10-28", "Iker Prueba", "Bedroom", ["pullout"]],
  ["2026-10-30", "Marta Prueba", "Bedroom", ["none"]],
  ["2026-11-05", "Marta Prueba", "Bedroom", ["pill", "condom"]],
  ["2026-11-14", "Marta Prueba", "Shower", ["none"]],
  ["2026-11-22", "Iker Prueba", "Hotel", ["condom"]],
  ["2026-12-01", "Marta Prueba", "Bedroom", ["iud"]],
  ["2026-12-10", "Marta Prueba", "Bedroom", ["pullout"]],
];

function sesiones(solo: boolean, sinMetodos: boolean) {
  return FILAS.map(([date, person, place, meth], i) => ({
    id: `zo-${i + 1}`, createdAt: 1765200000000 + i * 1000, updatedAt: 1765200000000 + i * 1000,
    partnerName: solo ? "" : person, date, time: "22:00", place, durationMins: 30,
    positions: [], intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "",
    contraception: sinMetodos ? [] : meth, problems: [], sessionNumber: 1, encounterId: "",
  }));
}

function rawZ(solo: boolean, sinMetodos: boolean): unknown {
  const tracker = {
    id: "zc1", enabled: true, perspective: "partner", partnerName: "Marta Prueba", partnerLink: "Marta Prueba",
    periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
    starts: ["2026-09-03", "2026-10-01", "2026-10-29", "2026-11-26"], ends: {}, days: {}, updatedAt: 1, metaAt: 1, stamps: {},
  };
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners: solo ? [] : ["Marta Prueba", "Iker Prueba"],
    ...(solo ? {} : {
      people: ["Marta Prueba", "Iker Prueba"].map((n, i) => ({
        id: `zp${i}`, name: n, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1,
      })),
    }),
    sessions: sesiones(solo, sinMetodos),
    encounters: [],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2,
      cycles: solo ? [] : [tracker], cycleSelected: solo ? "" : "zc1", anniversaries: [],
    },
  };
}

export const Z: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawZ(false, false))), "es");
export const ZS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawZ(true, true))), "es");

export function journalForZ(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "ZS" ? ZS : Z;
  return { ...j, settings: { ...j.settings, language: lang } };
}
