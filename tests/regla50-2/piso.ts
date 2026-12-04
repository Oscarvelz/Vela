/* El piso falso del Espacio Lógico de los 50: diarios inventados, fijos,
   construidos con las formas reales del programa de Vela 2.2.52.
   Hoy fijo: 2026-11-29. Nada real. */
import type { Encounter, Journal, Session } from "../../src/lib/vela/types";
import type { CycleTracker } from "../../src/lib/vela/cycle-trackers";

export const TODAY = "2026-11-29";

let seq = 0;
function ses(date: string, over: Partial<Session> = {}): Session {
  seq += 1;
  return {
    id: "pl-" + seq, createdAt: 1700000000000 + seq * 1000,
    partnerName: "Marta Inventada", date, time: "22:30", place: "hotel",
    durationMins: 30, positions: [], intensity: 4, connection: 4, satisfaction: 4,
    energy: 4, overall: 4, notes: "", ownWords: "", contraception: [], problems: [],
    sessionNumber: 1, encounterId: "", ...over,
  } as Session;
}

function enc(id: string, title: string, startDate: string, endDate: string, partnerName: string, over: Partial<Encounter> = {}): Encounter {
  return { id, createdAt: 1700000000000, title, startDate, endDate, partnerName, comment: "", problems: [], ...over } as Encounter;
}

function tracker(over: Record<string, unknown>): CycleTracker {
  return {
    id: "t", enabled: true, perspective: "partner", partnerName: "", partnerLink: "",
    periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
    starts: [], ends: {}, days: {}, updatedAt: 0, metaAt: 0, stamps: {}, ...over,
  } as unknown as CycleTracker;
}

function baseSettings(over: Record<string, unknown>): Journal["settings"] {
  return {
    theme: "firmament", mode: "night", weekStart: "monday", discreet: false,
    autoLockMins: 5, ratingStyle: "flame", language: "es",
    customPlaces: [], customPositions: [], customProblems: [], defaultPartner: "",
    cycle: undefined, cycles: [], cycleSelected: "", themeVersion: 2, ...over,
  } as unknown as Journal["settings"];
}

function journal(over: Partial<Journal>): Journal {
  return {
    profile: null,
    settings: baseSettings({}),
    partners: [], sessions: [], encounters: [], updatedAt: 1700000000000,
    ...over,
  } as Journal;
}

/* ── P · Principal ───────────────────────────────────────────────────────
   16 sesiones: Marta 11, Rosa 4, Ana 1. Hotel 8, casa 8.
   General: suma 67. Duración: suma 560 minutos. */
export const sesionesP: Session[] = [
  ses("2026-08-03", { overall: 5, intensity: 5, connection: 4, satisfaction: 5, energy: 4, durationMins: 45, positions: ["loto"], contraception: ["condom"], ownWords: "La palabra clave es faro." }),
  ses("2026-08-17", { overall: 4, durationMins: 30, positions: ["loto"], contraception: ["condom"], problems: ["fatigue"] }),
  ses("2026-09-04", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 3, durationMins: 60, positions: ["misionero"], problems: ["pain"], notes: "La nota menciona el faro dos veces: faro." }),
  ses("2026-09-18", { time: "10:00", place: "home", overall: 4, durationMins: 30, positions: ["cuchara"], contraception: ["pill"] }),
  ses("2026-10-02", { overall: 5, durationMins: 40, positions: ["loto", "cuchara"], contraception: ["condom"], encounterId: "pe1" }),
  ses("2026-10-03", { time: "10:00", place: "hotel", overall: 5, durationMins: 35, positions: ["loto"], encounterId: "pe1" }),
  ses("2026-10-16", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 2, durationMins: 25, positions: ["misionero"], problems: ["fatigue", "pain"] }),
  ses("2026-10-30", { overall: 5, durationMins: 50, positions: ["vaquera"], contraception: ["condom"], partnerVoice: { intensity: 4, connection: 3, satisfaction: 4, energy: 4, overall: 4, ownWords: "Su palabra clave es puerto.", notes: "", by: "p-marta", updatedAt: 1 } }),
  ses("2026-11-06", { partnerName: "Ana Archivada", time: "20:00", place: "home", overall: 4, durationMins: 30, positions: ["cuchara"] }),
  ses("2026-11-13", { overall: 5, durationMins: 45, positions: ["loto"], contraception: ["condom"], partnerVoice: { intensity: 5, connection: 5, satisfaction: 5, energy: 5, overall: 5, ownWords: "", notes: "", by: "p-marta", updatedAt: 1 } }),
  ses("2026-11-20", { time: "10:00", place: "home", overall: 4, durationMins: 30, positions: ["cuchara"], problems: ["fatigue"] }),
  ses("2026-11-21", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 4, durationMins: 30, positions: ["misionero"] }),
  ses("2026-11-22", { overall: 5, durationMins: 30, positions: ["loto"], partnerVoice: { intensity: 4, connection: 4, satisfaction: 4, energy: 4, overall: 4, ownWords: "", notes: "", by: "p-marta", updatedAt: 1 } }),
  ses("2026-11-24", { time: "10:00", place: "home", overall: 4, durationMins: 20, positions: ["posicion-nueva-falsa"], encounterId: "pe2" }),
  ses("2026-11-25", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 3, durationMins: 30, positions: ["misionero"], problems: ["stress"], encounterId: "pe2" }),
  ses("2026-11-27", { overall: 5, durationMins: 30, positions: ["loto"], partnerVoice: { intensity: 5, connection: 5, satisfaction: 5, energy: 5, overall: 5, ownWords: "", notes: "", by: "p-marta", updatedAt: 1 } }),
];

export const encuentrosP: Encounter[] = [
  enc("pe1", "Viaje falso", "2026-10-02", "2026-10-03", "Marta Inventada", { comment: "Comentario guardado del viaje falso." }),
  enc("pe2", "Escapada falsa", "2026-11-24", "2026-11-25", "Rosa Ficticia", { problems: ["fatigue"] }),
  enc("pe3", "Cena larga falsa", "2026-11-28", "2026-11-28", "Marta Inventada", { comment: "Encuentro sin sesiones dentro." }),
];

export const trackerP1 = tracker({
  id: "pt1", partnerName: "Marta Inventada", partnerLink: "Marta Inventada",
  starts: ["2026-08-05", "2026-09-02", "2026-09-30", "2026-10-28", "2026-11-25"],
  ends: { "2026-08-05": "2026-08-09", "2026-09-02": "2026-09-06", "2026-09-30": "2026-10-04", "2026-10-28": "2026-11-01" },
  days: {
    "2026-11-25": { flow: "medium", symptoms: ["cramps"], mood: "calm", note: "Nota del día falso." },
    "2026-11-27": { symptoms: ["fatigue"], mood: "low" },
  },
  reasons: { "2026-09-30": { id: "travel", note: "Viaje anotado.", at: 1 } },
});
export const trackerP2 = tracker({
  id: "pt2", partnerName: "Rosa Ficticia", partnerLink: "Rosa Ficticia",
  starts: ["2026-08-11", "2026-09-08", "2026-10-06", "2026-11-03"],
});
export const trackerP3 = tracker({
  id: "pt3", partnerName: "Lucía Inventada", partnerLink: "",
  starts: ["2026-04-06", "2026-05-04"],
  reasons: { "2026-05-04": { id: "pregnant", note: "Embarazo anotado.", at: 1 } },
});

export const P: Journal = journal({
  profile: { displayName: "Nombre Falso", createdAt: 1700000000000, speakAs: "neutral" },
  partners: ["Marta Inventada", "Rosa Ficticia", "Ana Archivada"],
  sessions: sesionesP,
  encounters: encuentrosP,
  people: [
    { id: "p-owner", name: "Yo Inventado", role: "owner", speakAs: "neutral", createdAt: 1, updatedAt: 1 },
    { id: "p-marta", name: "Marta Inventada", role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1 },
  ],
  quietDays: [
    { id: "pq1", from: "2026-11-14", to: "2026-11-19", reason: "work", source: "manual", createdAt: 1 },
    { id: "pq2", from: "2026-09-05", to: "2026-09-10", reason: "travel", source: "read", themeText: "Texto sintético del viaje.", createdAt: 1 },
    { id: "pq3", from: "2026-10-20", to: "2026-10-21", reason: "custom", custom: "casa llena", source: "manual", createdAt: 1 },
  ],
  pregnancyTests: [
    { id: "ptest1", date: "2026-11-10", result: "negative", count: 1, evidence: "Una prueba negativa dicha.", createdAt: 1 },
    { id: "ptest2", date: "2026-11-26", result: "negative", count: 2, evidence: "Dos pruebas negativas dichas.", createdAt: 1 },
  ],
  proposals: [
    { id: "prop1", kind: "delete-session", targetId: sesionesP[15].id, targetLabel: "La sesión del 27 de noviembre", proposedBy: "p-marta", proposedAt: 1, state: "pending", expiresAt: 1796524800000 },
    { id: "prop2", kind: "delete-encounter", targetId: "pe3", targetLabel: "Cena larga falsa", proposedBy: "p-owner", proposedAt: 1, state: "approved", decidedBy: "p-marta", decidedAt: 2, expiresAt: 1796524800000 },
  ],
  deleted: { "persona-borrada": 1700000000001, "sesion-borrada": 1700000000002 },
  settings: baseSettings({
    theme: "firmament", mode: "day", weekStart: "sunday", discreet: true, autoLockMins: 10,
    ratingStyle: "star", language: "es",
    customPlaces: ["cabaña falsa"], customPositions: ["posición inventada"], customProblems: ["problema inventado"],
    defaultPartner: "Marta Inventada",
    cycles: [trackerP1, trackerP2, trackerP3], cycleSelected: "pt1", cycle: trackerP1,
    storiesMuted: { people: ["Rosa Ficticia"], days: ["2026-10-30"] },
    anniversaries: [
      { id: "pa1", label: "Aniversario inventado", monthDay: "11-30", year: 2019, personName: "Marta Inventada", kind: "married", milestone: true, createdAt: 1 },
      { id: "pa2", label: "Cumpleaños de Marta Inventada", monthDay: "12-02", year: 1996, personName: "Marta Inventada", kind: "custom", milestone: false, createdAt: 1 },
    ],
    children: [
      { id: "pc1", name: "Hija Inventada", birthdate: "2018-12-01", refAs: "daughter", createdAt: 1 },
      { id: "pc2", name: "Hijo Inventado", birthdate: "2020-06-15", refAs: "son", createdAt: 1 },
    ],
    archivedPeople: [
      { name: "Ana Archivada", archivedAt: 1700000000000, showInHistory: true, countInStats: false, resurface: false },
    ],
    coupleMode: { sharedFrom: "2026-10-01", enabledAt: 1700000000000 },
    batchDraft: { text: "El 20 de noviembre estuve con Marta en casa durante 30 minutos.", picked: "Marta Inventada", typed: "", edits: {}, open: null, at: 1 },
  }),
});

/* ── Y · Joven: 2 sesiones, una sin valorar; sin encuentros ni ciclos. ── */
export const Y: Journal = journal({
  partners: ["Rosa Ficticia"],
  sessions: [
    ses("2026-11-18", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 4 }),
    ses("2026-11-25", { partnerName: "Rosa Ficticia", time: "21:00", place: "home", overall: 0, intensity: 0, connection: 0, satisfaction: 0, energy: 0, durationMins: 0 }),
  ],
  settings: baseSettings({ cycles: [tracker({ id: "yt1", enabled: false })], cycleSelected: "yt1" }),
});

/* ── C · Ciclos: cuatro seguidores y ninguna sesión. ── */
export const trackerC1 = tracker({ id: "ct1", partnerName: "Rosa Ficticia", starts: ["2026-11-02"] });
export const trackerC2 = tracker({
  id: "ct2", partnerName: "Rosa Ficticia",
  starts: ["2026-08-03", "2026-08-31", "2026-09-28", "2026-10-26", "2026-11-23"],
  ends: { "2026-08-03": "2026-08-07", "2026-08-31": "2026-09-04", "2026-09-28": "2026-10-02", "2026-10-26": "2026-10-30" },
});
export const trackerC3 = tracker({
  id: "ct3", partnerName: "Marta Inventada",
  starts: ["2026-07-06", "2026-07-30", "2026-09-07", "2026-10-05", "2026-11-19"],
  reasons: { "2026-09-07": { id: "stress", note: "Nota de estrés sintética.", at: 1 } },
});
export const trackerC4 = tracker({
  id: "ct4", partnerName: "Lucía Inventada",
  starts: ["2026-04-06", "2026-05-04"],
  reasons: { "2026-05-04": { id: "pregnant", at: 1 } },
});
export const C: Journal = journal({
  partners: ["Rosa Ficticia", "Marta Inventada", "Lucía Inventada"],
  settings: baseSettings({ cycles: [trackerC1, trackerC2, trackerC3, trackerC4], cycleSelected: "ct2" }),
});

/* ── X · Archivo: Ana cuenta en estadísticas, no aparece en el historial
   y sí puede resurgir. Tres sesiones suyas y tres de Rosa. ── */
export const X: Journal = journal({
  partners: ["Ana Archivada", "Rosa Ficticia"],
  sessions: [
    ses("2026-10-01", { partnerName: "Ana Archivada", overall: 5 }),
    ses("2026-10-08", { partnerName: "Ana Archivada", overall: 5 }),
    ses("2026-10-15", { partnerName: "Ana Archivada", overall: 5 }),
    ses("2026-10-02", { partnerName: "Rosa Ficticia", place: "home", overall: 3 }),
    ses("2026-10-09", { partnerName: "Rosa Ficticia", place: "home", overall: 3 }),
    ses("2026-10-16", { partnerName: "Rosa Ficticia", place: "home", overall: 3 }),
  ],
  encounters: [
    enc("xe1", "Encuentro de Ana", "2026-10-01", "2026-10-02", "Ana Archivada"),
    enc("xe2", "Encuentro de Rosa", "2026-10-09", "2026-10-10", "Rosa Ficticia"),
  ],
  settings: baseSettings({
    archivedPeople: [
      { name: "Ana Archivada", archivedAt: 1700000000000, showInHistory: false, countInStats: true, resurface: true },
    ],
  }),
});

/* ── Z · Vacío. ── */
export const Z: Journal = journal({
  settings: baseSettings({ cycles: [tracker({ id: "zt1", enabled: false })], cycleSelected: "zt1" }),
});

/* ── S · Estado: ajustes distintos de P y una sola sesión. ── */
export const S: Journal = journal({
  profile: { displayName: "Nombre Visible Falso", createdAt: 1700000000000, speakAs: "woman" },
  partners: ["Rosa Ficticia"],
  sessions: [ses("2026-11-27", { partnerName: "Rosa Ficticia", place: "home", overall: 4 })],
  settings: baseSettings({
    theme: "velvet", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 0,
    ratingStyle: "heart", language: "en",
    cycles: [tracker({ id: "st1", enabled: false })], cycleSelected: "st1",
  }),
});

export function journalFor(diary: string): Journal {
  switch (diary) {
    case "P": return P;
    case "Y": return Y;
    case "C": return C;
    case "X": return X;
    case "Z": return Z;
    case "S": return S;
    default: return P;
  }
}
