/* El piso del paquete 7 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * La clase del paquete es la casa: la ley fallada por Oscar el
 * 2026-12-22 dice que «en casa» son Bedroom, Living room, Shower y
 * Hotel, más un lugar guardado llamado casa u home. Hace falta un
 * diario con los lugares de la casa contados, un lugar guardado con
 * el nombre «home» y fechas conocidas por lugar. Hoy fijo del
 * corredor: 2026-12-16. Nombres sintéticos. Nada real.
 *
 * U (pareja, con Marta Prueba), 12 sesiones:
 *   Dormitorio (Bedroom): 3 — 5 sep, 14 oct, 20 nov.
 *   Sala (Living room): 2 — 3 oct, 8 nov.
 *   Ducha (Shower): 1 — 21 oct.
 *   Hotel: 2 — 9 ago, 24 sep.
 *   «home» (lugar propio guardado): 2 — 1 nov, 6 dic.
 *   Al aire libre (Outdoors): 1 — 30 oct.
 *   Oficina (Office): 1 — 15 nov.
 *   En casa, la clase entera: 3 + 2 + 1 + 2 + 2 = 10.
 * US (solitario), 5 sesiones:
 *   Dormitorio: 2 — 12 sep, 19 oct. Sala: 1 — 2 nov.
 *   Hotel: 1 — 11 oct. Al aire libre: 1 — 28 sep.
 *   Sin lugar llamado home. En casa: 2 + 1 + 0 + 1 = 4. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

function sesion(id: string, date: string, partnerName: string, place: string) {
  return {
    id, createdAt: 1765200000000, updatedAt: 1765200000000, partnerName, date, time: "22:00",
    place, durationMins: 30, positions: [], intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "", contraception: [], problems: [],
    sessionNumber: 1, encounterId: "",
  };
}

function base(sessions: unknown[], partners: string[], customPlaces: string[]): unknown {
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners,
    people: partners.map((n, i) => ({
      id: `up${i}`, name: n, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1,
    })),
    sessions,
    encounters: [],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces, customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2, cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

function rawU(): unknown {
  return base([
    sesion("u-1", "2026-09-05", "Marta Prueba", "Bedroom"),
    sesion("u-2", "2026-10-14", "Marta Prueba", "Bedroom"),
    sesion("u-3", "2026-11-20", "Marta Prueba", "Bedroom"),
    sesion("u-4", "2026-10-03", "Marta Prueba", "Living room"),
    sesion("u-5", "2026-11-08", "Marta Prueba", "Living room"),
    sesion("u-6", "2026-10-21", "Marta Prueba", "Shower"),
    sesion("u-7", "2026-08-09", "Marta Prueba", "Hotel"),
    sesion("u-8", "2026-09-24", "Marta Prueba", "Hotel"),
    sesion("u-9", "2026-11-01", "Marta Prueba", "home"),
    sesion("u-10", "2026-12-06", "Marta Prueba", "home"),
    sesion("u-11", "2026-10-30", "Marta Prueba", "Outdoors"),
    sesion("u-12", "2026-11-15", "Marta Prueba", "Office"),
  ], ["Marta Prueba"], ["home"]);
}

function rawUS(): unknown {
  return base([
    sesion("us-1", "2026-09-12", "", "Bedroom"),
    sesion("us-2", "2026-10-19", "", "Bedroom"),
    sesion("us-3", "2026-11-02", "", "Living room"),
    sesion("us-4", "2026-10-11", "", "Hotel"),
    sesion("us-5", "2026-09-28", "", "Outdoors"),
  ], [], []);
}

export const U: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawU())), "es");
export const US: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawUS())), "es");

export function journalForU(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "US" ? US : U;
  return { ...j, settings: { ...j.settings, language: lang } };
}
