/* El piso del paquete 2 (rama asesor/ontologia-v1).
 *
 * Un segundo par de diarios para las leyes del paquete 2 de la casa
 * (2026-12-22): los tres métodos que el catálogo guarda y el motor no
 * leía (iud, implant, pullout), el encuentro sin título (uno guardado
 * de dos días y los cascarones que la puerta de carga crea para cada
 * sesión suelta), y «en casa» con la ley corregida de Oscar
 * (Bedroom, Living room, Shower y Hotel, más un lugar guardado
 * llamado casa u home; fuera de casa es el resto).
 *
 * W: diario de pareja (personas). WS: el mismo en solitario, como lo
 * deja la puerta de carga (sin lista de personas).
 * Hoy fijo: miércoles 2026-12-16. Nombres sintéticos. Nada real.
 *
 * Cuentas a mano (las repite el banco del paquete):
 *   12 sesiones: Marta 8, Iker 4.
 *   iud 4 (09-04, 09-12, 11-21, 12-13; todas con Marta; noviembre 1).
 *   pullout 4 (09-26, 10-02, 10-30, 12-06; Iker 3, Marta 1; octubre 2).
 *   implant 3 (10-17, 11-08, 11-30; todas con Marta; noviembre 2).
 *   condom 1 (10-03).
 *   En casa 8 (Bedroom 3, Hotel 2, Shower 1, Living room 1, casa 1);
 *   fuera de casa 4 (Car 2, Outdoors 1, Office 1).
 *   Marta: en casa 5, fuera 3. Iker: en casa 3, fuera 1.
 *   Por mes: sept 3, oct 4, nov 3, dic 2. Marta en dic 1; Iker en oct 2.
 *   Fases (seguidor de Marta, 28 días, lútea 14): periodo 4 (09-04,
 *   10-02, 10-03, 10-30), fértil 3 (09-12, 11-08, 12-06), ovulación 0,
 *   tranquila 5 (09-26, 10-17, 11-21, 11-30, 12-13), de ella su tramo
 *   lúteo 4 (todas menos 11-30, que va antes de la ventana fértil).
 *   Con Marta: periodo 2, fértil 2, tranquila 4, lútea 3. Noviembre:
 *   tranquila 2, lútea 1. Hoy: tranquila, tramo lúteo, día 23; la
 *   lútea empezó el 12-09, la tranquila termina el 12-21, la próxima
 *   regla el 12-22 y la próxima ovulación el 2027-01-05.
 *   Encuentros 11: el guardado sin título del 2 al 3 de octubre con
 *   Iker (2 sesiones), «Viaje de prueba» del 7 al 8 de noviembre con
 *   Marta (1 sesión) y 9 cascarones sin título de un día. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

export const TODAY = "2026-12-16";

type S = { date: string; who: "Marta Prueba" | "Iker Prueba"; place: string; method: string[]; positions: string[]; mins: number; overall: number; enc?: string };

export const SESIONES_W: S[] = [
  { date: "2026-09-04", who: "Marta Prueba", place: "Bedroom", method: ["iud"], positions: ["Missionary"], mins: 30, overall: 4 },
  { date: "2026-09-12", who: "Marta Prueba", place: "Shower", method: ["iud"], positions: ["Standing"], mins: 15, overall: 3 },
  { date: "2026-09-26", who: "Iker Prueba", place: "Car", method: ["pullout"], positions: ["Doggy"], mins: 20, overall: 3 },
  { date: "2026-10-02", who: "Iker Prueba", place: "Hotel", method: ["pullout"], positions: ["Cowgirl"], mins: 45, overall: 4, enc: "we2" },
  { date: "2026-10-03", who: "Iker Prueba", place: "Hotel", method: ["condom"], positions: ["Spooning"], mins: 35, overall: 5, enc: "we2" },
  { date: "2026-10-17", who: "Marta Prueba", place: "Living room", method: ["implant"], positions: ["Lotus"], mins: 40, overall: 4 },
  { date: "2026-10-30", who: "Marta Prueba", place: "Outdoors", method: ["pullout"], positions: ["Standing"], mins: 10, overall: 3 },
  { date: "2026-11-08", who: "Marta Prueba", place: "Bedroom", method: ["implant"], positions: ["Missionary"], mins: 50, overall: 5, enc: "we3" },
  { date: "2026-11-21", who: "Marta Prueba", place: "casa", method: ["iud"], positions: ["Spooning"], mins: 30, overall: 4 },
  { date: "2026-11-30", who: "Marta Prueba", place: "Office", method: ["implant"], positions: ["Reverse Cowgirl"], mins: 20, overall: 3 },
  { date: "2026-12-06", who: "Iker Prueba", place: "Bedroom", method: ["pullout"], positions: ["Doggy"], mins: 25, overall: 4 },
  { date: "2026-12-13", who: "Marta Prueba", place: "Car", method: ["iud"], positions: ["Cowgirl"], mins: 20, overall: 4 },
];

function rawW(couple: boolean): unknown {
  const sessions = SESIONES_W.map((x, i) => ({
    id: `wo-${i + 1}`, createdAt: 1765100000000 + i * 1000, updatedAt: 1765100000000 + i * 1000,
    partnerName: x.who, date: x.date, time: "22:00", place: x.place, durationMins: x.mins,
    positions: x.positions, intensity: x.overall, connection: x.overall, satisfaction: x.overall,
    energy: x.overall, overall: x.overall, notes: "", ownWords: "",
    contraception: x.method, problems: [], sessionNumber: 1, encounterId: x.enc ?? "",
  }));
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765100000000, speakAs: "neutral" },
    partners: ["Marta Prueba", "Iker Prueba"],
    sessions,
    encounters: [
      { id: "we2", createdAt: 1765100000000, title: "", startDate: "2026-10-02", endDate: "2026-10-03", partnerName: "Iker Prueba", comment: "", problems: [] },
      { id: "we3", createdAt: 1765100000000, title: "Viaje de prueba", startDate: "2026-11-07", endDate: "2026-11-08", partnerName: "Marta Prueba", comment: "", problems: [] },
    ],
    ...(couple ? {
      people: [
        { id: "wp-owner", name: "Dueño Prueba", role: "owner", speakAs: "neutral", createdAt: 1, updatedAt: 1 },
        { id: "wp-marta", name: "Marta Prueba", role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1 },
      ],
    } : {}),
    updatedAt: 1765100000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: ["casa"], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2,
      cycles: [{
        id: "wt1", enabled: true, perspective: "partner", partnerName: "Marta Prueba", partnerLink: "Marta Prueba",
        periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
        starts: ["2026-09-01", "2026-09-29", "2026-10-27", "2026-11-24"],
        ends: { "2026-09-01": "2026-09-05", "2026-09-29": "2026-10-03", "2026-10-27": "2026-10-31", "2026-11-24": "2026-11-28" },
        days: {}, updatedAt: 1, metaAt: 1, stamps: {},
      }],
      cycleSelected: "wt1",
      anniversaries: [],
      ...(couple ? { coupleMode: { sharedFrom: "2026-09-01", enabledAt: 1765100000000 } } : {}),
    },
  };
}

export const W: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawW(true))), "es");
export const WS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawW(false))), "es");

export function journalForW(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "WS" ? WS : W;
  return { ...j, settings: { ...j.settings, language: lang } };
}
