/* El piso de la ontología del Asesor (rama asesor/ontologia-v1).
 *
 * Diarios inventados con las FORMAS REALES que el programa guarda:
 * lugares y posiciones con las etiquetas del catálogo (Bedroom, Hotel,
 * Car, Living room; Missionary, Lotus, Spooning, Cowgirl, Doggy),
 * métodos y problemas con sus ids (condom, pill; fatigue, pain, stress).
 * El piso de la Regla de los 50 usa formas que el programa nunca
 * escribe («home», «hotel», «loto», «cuchara»); este piso no.
 *
 * Cada diario pasa por la puerta de carga del programa
 * (journalFromUnknown), así que llega como llega en la app: el diario
 * en solitario sin lista de personas, el de pareja con ella.
 *
 * Hoy fijo: miércoles 2026-12-16, semana que empieza en lunes.
 * Nombres sintéticos. Nada real. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

export const TODAY = "2026-12-16";

type S = {
  date: string; time: string; partnerName: string; place: string; durationMins: number;
  positions: string[]; contraception: string[]; problems: string[];
  overall: number; satisfaction: number; ownWords?: string; encounterId?: string;
  voice?: { overall: number; satisfaction: number };
};

/* 14 sesiones: Lía 11, Noa 3. */
export const SESIONES: S[] = [
  { date: "2026-09-05", time: "22:00", partnerName: "Lía Prueba", place: "Bedroom", durationMins: 30, positions: ["Missionary"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 4 },
  { date: "2026-09-19", time: "23:00", partnerName: "Lía Prueba", place: "Hotel", durationMins: 50, positions: ["Lotus", "Spooning"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 5 },
  { date: "2026-10-03", time: "21:00", partnerName: "Noa Prueba", place: "Living room", durationMins: 20, positions: ["Spooning"], contraception: [], problems: ["fatigue"], overall: 3, satisfaction: 3 },
  { date: "2026-10-10", time: "22:30", partnerName: "Lía Prueba", place: "Car", durationMins: 15, positions: ["Missionary"], contraception: ["pill"], problems: ["stress"], overall: 3, satisfaction: 3 },
  { date: "2026-10-24", time: "22:00", partnerName: "Lía Prueba", place: "Bedroom", durationMins: 40, positions: ["Lotus"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 4 },
  { date: "2026-11-06", time: "21:30", partnerName: "Lía Prueba", place: "Hotel", durationMins: 60, positions: ["Cowgirl", "Lotus"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 5, ownWords: "Fin de semana sintético en la cabaña.", encounterId: "ve1" },
  { date: "2026-11-07", time: "10:00", partnerName: "Lía Prueba", place: "Hotel", durationMins: 35, positions: ["Lotus"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 4, encounterId: "ve1" },
  { date: "2026-11-14", time: "22:00", partnerName: "Noa Prueba", place: "Bedroom", durationMins: 25, positions: ["Missionary"], contraception: [], problems: ["pain"], overall: 2, satisfaction: 2 },
  { date: "2026-11-20", time: "23:00", partnerName: "Lía Prueba", place: "Bedroom", durationMins: 30, positions: ["Spooning"], contraception: ["pill"], problems: [], overall: 4, satisfaction: 4 },
  { date: "2026-11-28", time: "22:00", partnerName: "Lía Prueba", place: "Bedroom", durationMins: 45, positions: ["Lotus"], contraception: ["condom"], problems: [], overall: 5, satisfaction: 5, ownWords: "La palabra sintética es brújula.", voice: { overall: 5, satisfaction: 5 } },
  { date: "2026-12-05", time: "22:00", partnerName: "Lía Prueba", place: "Hotel", durationMins: 40, positions: ["Cowgirl"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 4, voice: { overall: 3, satisfaction: 3 } },
  { date: "2026-12-12", time: "21:00", partnerName: "Noa Prueba", place: "Living room", durationMins: 30, positions: ["Missionary"], contraception: [], problems: [], overall: 3, satisfaction: 3 },
  { date: "2026-12-14", time: "22:00", partnerName: "Lía Prueba", place: "Bedroom", durationMins: 20, positions: ["Spooning"], contraception: ["pill"], problems: [], overall: 4, satisfaction: 5 },
  { date: "2026-12-15", time: "23:30", partnerName: "Lía Prueba", place: "Car", durationMins: 25, positions: ["Doggy"], contraception: ["condom"], problems: [], overall: 4, satisfaction: 4 },
];

function rawJournal(couple: boolean): unknown {
  const sessions = SESIONES.map((x, i) => ({
    id: `vo-${i + 1}`, createdAt: 1765000000000 + i * 1000, updatedAt: 1765000000000 + i * 1000,
    partnerName: x.partnerName, date: x.date, time: x.time, place: x.place, durationMins: x.durationMins,
    positions: x.positions, intensity: x.overall, connection: x.overall, satisfaction: x.satisfaction,
    energy: x.overall, overall: x.overall, notes: "", ownWords: x.ownWords ?? "",
    contraception: x.contraception, problems: x.problems, sessionNumber: 1, encounterId: x.encounterId ?? "",
    ...(couple && x.voice ? { partnerVoice: { intensity: x.voice.overall, connection: x.voice.overall, satisfaction: x.voice.satisfaction, energy: x.voice.overall, overall: x.voice.overall, ownWords: "", notes: "", by: "vp-lia", updatedAt: 1 } } : {}),
  }));
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765000000000, speakAs: "neutral" },
    partners: ["Lía Prueba", "Noa Prueba"],
    sessions,
    encounters: [
      { id: "ve1", createdAt: 1765000000000, title: "Escapada de prueba", startDate: "2026-11-06", endDate: "2026-11-07", partnerName: "Lía Prueba", comment: "", problems: [] },
    ],
    ...(couple ? {
      people: [
        { id: "vp-owner", name: "Dueño Prueba", role: "owner", speakAs: "neutral", createdAt: 1, updatedAt: 1 },
        { id: "vp-lia", name: "Lía Prueba", role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1 },
      ],
    } : {}),
    quietDays: [
      { id: "vq1", from: "2026-10-15", to: "2026-10-20", reason: "travel", source: "manual", createdAt: 1 },
    ],
    updatedAt: 1765000000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2,
      cycles: [{
        id: "vt1", enabled: true, perspective: "partner", partnerName: "Lía Prueba", partnerLink: "Lía Prueba",
        periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
        starts: ["2026-09-01", "2026-09-29", "2026-10-27", "2026-11-24"],
        ends: { "2026-09-01": "2026-09-05", "2026-09-29": "2026-10-03", "2026-10-27": "2026-10-31", "2026-11-24": "2026-11-28" },
        days: {}, updatedAt: 1, metaAt: 1, stamps: {},
      }],
      cycleSelected: "vt1",
      anniversaries: [
        { id: "va1", label: "Aniversario de prueba", monthDay: "01-10", year: 2022, personName: "Lía Prueba", kind: "met", milestone: true, createdAt: 1 },
      ],
      ...(couple ? { coupleMode: { sharedFrom: "2026-09-01", enabledAt: 1765000000000 } } : {}),
    },
  };
}

/** V: el diario de pareja (personas, dos voces). VS: el mismo diario en
 *  solitario, como lo deja la puerta de carga: sin lista de personas. */
export const V: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawJournal(true))), "es");
export const VS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawJournal(false))), "es");

export function journalFor(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "VS" ? VS : V;
  return { ...j, settings: { ...j.settings, language: lang } };
}
