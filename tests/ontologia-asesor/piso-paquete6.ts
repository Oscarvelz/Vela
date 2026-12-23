/* El piso del paquete 6 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * La clase del paquete es el fragmento y el encuentro nombrado: hace
 * falta un diario con encuentros con título de tramo conocido, un
 * lugar al aire libre con su cuenta, y totales de persona contados.
 * Hoy fijo del corredor: 2026-12-16. Nombres sintéticos. Nada real.
 *
 * T (pareja):
 *   «Viaje a la costa»: del 24 al 26 de octubre, 2 sesiones, con Marta.
 *   «Luna llena»: 12 de noviembre, 1 sesión, con Marta.
 *   Un encuentro sin título: del 2 al 3 de octubre, 1 sesión, con Iker.
 *   Marta Prueba: 6 sesiones en total. Iker Prueba: 2.
 *   Al aire libre (Outdoors): 2 sesiones.
 * TS (solitario):
 *   «Dos noches seguidas»: 9 y 10 de octubre, 2 sesiones.
 *   «Noche de lluvia»: 19 de septiembre, 1 sesión.
 *   Al aire libre: 1 sesión. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

function sesion(id: string, date: string, partnerName: string, place: string, encounterId: string) {
  return {
    id, createdAt: 1765200000000, updatedAt: 1765200000000, partnerName, date, time: "22:00",
    place, durationMins: 30, positions: [], intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "", contraception: [], problems: [],
    sessionNumber: 1, encounterId,
  };
}

function encuentro(id: string, title: string, partnerName: string, startDate: string, endDate: string) {
  return { id, title, partnerName, startDate, endDate, notes: "", createdAt: 1765200000000, updatedAt: 1765200000000 };
}

function rawT(): unknown {
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners: ["Marta Prueba", "Iker Prueba"],
    people: ["Marta Prueba", "Iker Prueba"].map((n, i) => ({
      id: `tp${i}`, name: n, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1,
    })),
    sessions: [
      sesion("to-1", "2026-10-24", "Marta Prueba", "Hotel", "te-1"),
      sesion("to-2", "2026-10-26", "Marta Prueba", "Hotel", "te-1"),
      sesion("to-3", "2026-11-12", "Marta Prueba", "Bedroom", "te-2"),
      sesion("to-4", "2026-10-02", "Iker Prueba", "Hotel", "te-3"),
      sesion("to-5", "2026-09-15", "Marta Prueba", "Outdoors", ""),
      sesion("to-6", "2026-10-20", "Marta Prueba", "Outdoors", ""),
      sesion("to-7", "2026-11-03", "Iker Prueba", "Bedroom", ""),
      sesion("to-8", "2026-12-01", "Marta Prueba", "Car", ""),
    ],
    encounters: [
      encuentro("te-1", "Viaje a la costa", "Marta Prueba", "2026-10-24", "2026-10-26"),
      encuentro("te-2", "Luna llena", "Marta Prueba", "2026-11-12", "2026-11-12"),
      encuentro("te-3", "", "Iker Prueba", "2026-10-02", "2026-10-03"),
    ],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2, cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

function rawTS(): unknown {
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners: [],
    sessions: [
      sesion("ts-1", "2026-10-09", "", "Bedroom", "tse-1"),
      sesion("ts-2", "2026-10-10", "", "Bedroom", "tse-1"),
      sesion("ts-3", "2026-09-19", "", "Outdoors", "tse-2"),
      sesion("ts-4", "2026-11-02", "", "Hotel", ""),
    ],
    encounters: [
      encuentro("tse-1", "Dos noches seguidas", "", "2026-10-09", "2026-10-10"),
      encuentro("tse-2", "Noche de lluvia", "", "2026-09-19", "2026-09-19"),
    ],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2, cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

export const T: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawT())), "es");
export const TS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawTS())), "es");

export function journalForT(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "TS" ? TS : T;
  return { ...j, settings: { ...j.settings, language: lang } };
}
