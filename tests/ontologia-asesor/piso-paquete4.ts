/* El piso del paquete 4 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * La clase del paquete es la posición cruzada, y los pisos de la casa
 * no guardan ni la posición «otra» ni el 69: este piso los trae, con
 * los cruces contados a mano. Hoy fijo del corredor: 2026-12-16.
 * Nombres sintéticos. Nada real.
 *
 * Y (pareja): 12 sesiones sueltas, sin encuentros.
 *   perrito 4 (dormitorio 1, hotel 0, carro 1, ducha 1, oficina 1)
 *   cucharita 4 (con Marta 3, en solitario 1, con Iker 0; la última,
 *     el 28 de noviembre de 2026)
 *   69: 2 · otra posición 1 · misionero 2 · sexo oral 0
 * YS: las mismas 12 sesiones sin personas: cucharita en solitario 4,
 *   con Marta 0, otra posición 1. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

const FILAS: [string, string, string, string[]][] = [
  // fecha, persona, lugar, posiciones
  ["2026-09-05", "Marta Prueba", "Bedroom", ["Doggy"]],
  ["2026-09-19", "Marta Prueba", "Hotel", ["Spooning"]],
  ["2026-10-03", "Marta Prueba", "Bedroom", ["Missionary"]],
  ["2026-10-17", "Iker Prueba", "Car", ["Doggy"]],
  ["2026-10-31", "Marta Prueba", "Living room", ["69"]],
  ["2026-11-07", "", "Bedroom", ["Spooning"]],
  ["2026-11-14", "Marta Prueba", "Shower", ["Doggy"]],
  ["2026-11-21", "Marta Prueba", "Bedroom", ["Spooning"]],
  ["2026-11-28", "Marta Prueba", "Bedroom", ["Spooning"]],
  ["2026-12-05", "Iker Prueba", "Hotel", ["Other"]],
  ["2026-12-10", "Marta Prueba", "Office", ["Doggy"]],
  ["2026-12-12", "Marta Prueba", "Bedroom", ["69", "Missionary"]],
];

function rawY(solo: boolean): unknown {
  const sessions = FILAS.map(([date, person, place, positions], i) => ({
    id: `yo-${i + 1}`, createdAt: 1765200000000 + i * 1000, updatedAt: 1765200000000 + i * 1000,
    partnerName: solo ? "" : person, date, time: "22:00", place, durationMins: 30,
    positions, intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "",
    contraception: [], problems: [], sessionNumber: 1, encounterId: "",
  }));
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners: solo ? [] : ["Marta Prueba", "Iker Prueba"],
    ...(solo ? {} : {
      people: ["Marta Prueba", "Iker Prueba"].map((n, i) => ({
        id: `yp${i}`, name: n, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1,
      })),
    }),
    sessions,
    encounters: [],
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2,
      cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

export const Y: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawY(false))), "es");
export const YS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawY(true))), "es");

export function journalForY(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "YS" ? YS : Y;
  return { ...j, settings: { ...j.settings, language: lang } };
}
