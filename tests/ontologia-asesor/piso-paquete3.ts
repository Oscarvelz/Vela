/* El piso del paquete 3 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * Un diario en solitario donde TODO encuentro tiene título: la mitad
 * de la clase del paquete 3 es la ausencia del encuentro sin título,
 * y los pisos W/WS y V/VS no la tienen (la puerta de carga crea un
 * cascarón sin título por cada sesión suelta). Aquí cada sesión vive
 * dentro de su encuentro titulado, como en el piso del banco ciego 3
 * de la casa cuando el diario no guarda ninguno sin título.
 *
 * X: solitario, sin lista de personas, sin seguidor de ciclo.
 * Hoy fijo: miércoles 2026-12-16. Nombres sintéticos. Nada real.
 *
 * Cuentas a mano: 3 sesiones, 2 encuentros, los 2 con título.
 *   xe1 «Fin de semana de prueba», del 10 al 11 de septiembre, 2
 *   sesiones (Bedroom; condom y ninguno).
 *   xe2 «Noche de hotel», el 3 de octubre, 1 sesión (Hotel; pill). */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

export const TODAY = "2026-12-16";

function rawX(): unknown {
  const sessions = [
    { id: "xo-1", date: "2026-09-10", place: "Bedroom", positions: ["Missionary"], contraception: ["condom"], encounterId: "xe1" },
    { id: "xo-2", date: "2026-09-11", place: "Bedroom", positions: ["Spooning"], contraception: ["none"], encounterId: "xe1" },
    { id: "xo-3", date: "2026-10-03", place: "Hotel", positions: ["Lotus"], contraception: ["pill"], encounterId: "xe2" },
  ].map((x, i) => ({
    id: x.id, createdAt: 1765200000000 + i * 1000, updatedAt: 1765200000000 + i * 1000,
    partnerName: "", date: x.date, time: "22:00", place: x.place, durationMins: 30,
    positions: x.positions, intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "",
    contraception: x.contraception, problems: [], sessionNumber: 1, encounterId: x.encounterId,
  }));
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners: [],
    sessions,
    encounters: [
      { id: "xe1", createdAt: 1765200000000, title: "Fin de semana de prueba", startDate: "2026-09-10", endDate: "2026-09-11", partnerName: "", comment: "", problems: [] },
      { id: "xe2", createdAt: 1765200000000, title: "Noche de hotel", startDate: "2026-10-03", endDate: "2026-10-03", partnerName: "", comment: "", problems: [] },
    ],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2,
      cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

export const X: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawX())), "es");

export function journalForX(diary: string, lang: "es" | "en"): Journal {
  void diary;
  return { ...X, settings: { ...X.settings, language: lang } };
}
