/* El piso falso de la segunda corrida del Espacio Lógico de los 50:
   diarios inventados, fijos, con las formas reales del programa.
   Hoy fijo: 2026-12-04. Nada real. Ningún dato repite el piso 1. */
import type { Encounter, Journal, Session } from "../../src/lib/vela/types";
import type { CycleTracker } from "../../src/lib/vela/cycle-trackers";

export const TODAY = "2026-12-04";

let seq = 0;
function ses(date: string, over: Partial<Session> = {}): Session {
  seq += 1;
  return {
    id: "p2-" + seq, createdAt: 1700000000000 + seq * 1000,
    partnerName: "Carmen Inventada", date, time: "21:00", place: "casa",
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
   14 sesiones: Carmen 8, Lucía 5, Elena 1. Casa 7, hotel 6, sin lugar 1.
   General: suma 50. Duración: suma 510 minutos. */
export const sesionesP: Session[] = [
  ses("2026-09-06", { overall: 5, intensity: 5, connection: 4, satisfaction: 5, energy: 4, durationMins: 40, positions: ["misionero"], contraception: ["condom"], problems: ["stress"] }),
  ses("2026-09-13", { partnerName: "Lucía Ficticia", time: "22:00", place: "hotel", overall: 4, durationMins: 30, positions: ["loto"], contraception: ["condom"], ownWords: "La palabra clave es brújula." }),
  ses("2026-09-27", { time: "20:30", overall: 4, intensity: 3, connection: 5, satisfaction: 4, energy: 4, durationMins: 45, positions: ["cuchara"], problems: ["fatigue"] }),
  ses("2026-10-04", { time: "23:00", place: "hotel", overall: 5, intensity: 5, connection: 5, satisfaction: 5, energy: 5, durationMins: 35, positions: ["vaquera"], contraception: ["pill"], partnerVoice: { intensity: 5, connection: 4, satisfaction: 5, energy: 4, overall: 5, ownWords: "", notes: "", by: "p-carmen", updatedAt: 1 } }),
  ses("2026-10-11", { partnerName: "Elena Archivada", time: "21:30", place: "hotel", overall: 3, intensity: 3, connection: 3, satisfaction: 3, energy: 3, durationMins: 30, positions: ["misionero"], contraception: ["condom"], problems: ["pain"] }),
  ses("2026-10-18", { partnerName: "Lucía Ficticia", time: "19:00", overall: 0, intensity: 0, connection: 0, satisfaction: 0, energy: 0, durationMins: 0 }),
  ses("2026-10-25", { place: "", overall: 4, durationMins: 50, positions: ["loto"], contraception: ["condom"], encounterId: "pe1" }),
  ses("2026-11-01", { time: "20:00", overall: 5, intensity: 5, connection: 4, satisfaction: 5, energy: 4, durationMins: 40, positions: ["misionero"], problems: ["fatigue"] }),
  ses("2026-11-08", { partnerName: "Lucía Ficticia", time: "22:30", place: "hotel", overall: 3, intensity: 3, connection: 3, satisfaction: 2, energy: 3, durationMins: 30, positions: ["cuchara"], contraception: ["condom"], problems: ["stress"], notes: "La nota menciona la brújula dos veces: brújula." }),
  ses("2026-11-15", { overall: 4, intensity: 4, connection: 5, satisfaction: 4, energy: 5, durationMins: 45, positions: ["loto"], contraception: ["pill"] }),
  ses("2026-11-19", { partnerName: "Lucía Ficticia", time: "20:00", overall: 0, intensity: 0, connection: 0, satisfaction: 0, energy: 0, durationMins: 35, positions: ["vaquera"] }),
  ses("2026-11-22", { time: "23:30", place: "hotel", overall: 5, durationMins: 60, positions: ["misionero"], contraception: ["condom"], encounterId: "pe2", partnerVoice: { intensity: 4, connection: 5, satisfaction: 4, energy: 5, overall: 4, ownWords: "Su palabra clave es ancla.", notes: "", by: "p-carmen", updatedAt: 1 } }),
  ses("2026-11-29", { time: "21:30", overall: 4, durationMins: 40, positions: ["cuchara"], problems: ["pain"], partnerVoice: { intensity: 5, connection: 4, satisfaction: 4, energy: 4, overall: 4, ownWords: "", notes: "", by: "p-carmen", updatedAt: 1 } }),
  ses("2026-12-03", { partnerName: "Lucía Ficticia", time: "22:00", place: "hotel", overall: 4, intensity: 4, connection: 3, satisfaction: 4, energy: 3, durationMins: 30, positions: ["loto"], contraception: ["condom"], partnerVoice: { intensity: 3, connection: 3, satisfaction: 4, energy: 3, overall: 3, ownWords: "", notes: "", by: "p-lucia", updatedAt: 1 } }),
];

export const encuentrosP: Encounter[] = [
  enc("pe1", "Viaje simulado", "2026-10-23", "2026-10-25", "Carmen Inventada", { comment: "Comentario guardado del viaje simulado." }),
  enc("pe2", "Fin de semana simulado", "2026-11-21", "2026-11-23", "Carmen Inventada", { problems: ["fatigue"] }),
  enc("pe3", "Cena larga simulada", "2026-12-02", "2026-12-02", "Lucía Ficticia", { comment: "Encuentro sin sesiones dentro." }),
];

export const trackerP1 = tracker({
  id: "pt1", partnerName: "Carmen Inventada", partnerLink: "Carmen Inventada",
  starts: ["2026-08-10", "2026-09-07", "2026-10-05", "2026-11-02", "2026-11-30"],
  ends: { "2026-08-10": "2026-08-14", "2026-09-07": "2026-09-11", "2026-10-05": "2026-10-09", "2026-11-02": "2026-11-06" },
  days: {
    "2026-11-28": { flow: "light", symptoms: ["fatigue"], mood: "calm", note: "Nota del día simulado." },
    "2026-12-01": { symptoms: ["cramps"], mood: "low" },
  },
  reasons: { "2026-10-05": { id: "travel", note: "Viaje anotado.", at: 1 } },
});
export const trackerP2 = tracker({
  id: "pt2", partnerName: "Lucía Ficticia", partnerLink: "Lucía Ficticia",
  starts: ["2026-08-20", "2026-09-17", "2026-10-15", "2026-11-12"],
});
export const trackerP3 = tracker({
  id: "pt3", partnerName: "Elena Archivada", partnerLink: "",
  starts: ["2026-05-18", "2026-06-15"],
  reasons: { "2026-06-15": { id: "pregnant", note: "Embarazo anotado.", at: 1 } },
});

export const P: Journal = journal({
  profile: { displayName: "Nombre Simulado", createdAt: 1700000000000, speakAs: "neutral" },
  partners: ["Carmen Inventada", "Lucía Ficticia", "Elena Archivada"],
  sessions: sesionesP,
  encounters: encuentrosP,
  people: [
    { id: "p-owner", name: "Yo Simulado", role: "owner", speakAs: "neutral", createdAt: 1, updatedAt: 1 },
    { id: "p-carmen", name: "Carmen Inventada", role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1 },
  ],
  quietDays: [
    { id: "pq1", from: "2026-11-05", to: "2026-11-08", reason: "health", source: "manual", createdAt: 1 },
    { id: "pq2", from: "2026-10-12", to: "2026-10-18", reason: "work", source: "read", createdAt: 1 },
    { id: "pq3", from: "2026-09-19", to: "2026-09-20", reason: "custom", custom: "visita familiar", source: "manual", themeText: "Texto sintético de la visita.", createdAt: 1 },
  ],
  pregnancyTests: [
    { id: "ptest1", date: "2026-11-18", result: "positive", count: 1, evidence: "Una prueba positiva dicha.", createdAt: 1 },
    { id: "ptest2", date: "2026-11-30", result: "negative", count: 1, evidence: "Una prueba negativa dicha.", createdAt: 1 },
  ],
  proposals: [
    { id: "prop1", kind: "delete-encounter", targetId: "pe1", targetLabel: "Viaje simulado", proposedBy: "p-carmen", proposedAt: 1, state: "pending", expiresAt: 1796524800000 },
    { id: "prop2", kind: "delete-session", targetId: sesionesP[13].id, targetLabel: "La sesión del 3 de diciembre", proposedBy: "p-owner", proposedAt: 1, state: "approved", decidedBy: "p-carmen", decidedAt: 2, expiresAt: 1796524800000 },
  ],
  deleted: { "persona-borrada": 1700000000001, "encuentro-borrado": 1700000000002 },
  settings: baseSettings({
    theme: "velvet", mode: "day", weekStart: "sunday", discreet: false, autoLockMins: 15,
    ratingStyle: "heart", language: "en",
    customPlaces: ["refugio falso"], customPositions: ["posición simulada"], customProblems: ["problema simulado"],
    defaultPartner: "Carmen Inventada",
    cycles: [trackerP1, trackerP2, trackerP3], cycleSelected: "pt1", cycle: trackerP1,
    storiesMuted: { people: ["Lucía Ficticia"], days: ["2026-11-22"] },
    anniversaries: [
      { id: "pa1", label: "Aniversario simulado", monthDay: "12-10", year: 2018, personName: "Carmen Inventada", kind: "married", milestone: true, createdAt: 1 },
      { id: "pa2", label: "Cumpleaños de Carmen Inventada", monthDay: "12-20", year: 1995, personName: "Carmen Inventada", kind: "custom", milestone: false, createdAt: 1 },
    ],
    children: [
      { id: "pc1", name: "Hijo Simulado", birthdate: "2017-05-10", refAs: "son", createdAt: 1 },
      { id: "pc2", name: "Hija Simulada", birthdate: "2021-03-25", refAs: "daughter", createdAt: 1 },
    ],
    archivedPeople: [
      { name: "Elena Archivada", archivedAt: 1700000000000, showInHistory: false, countInStats: true, resurface: true },
    ],
    coupleMode: { sharedFrom: "2026-09-01", enabledAt: 1700000000000 },
    batchDraft: { text: "El 3 de diciembre estuve con Carmen en el hotel durante 30 minutos.", picked: "Carmen Inventada", typed: "", edits: {}, open: null, at: 1 },
  }),
});

/* ── Y · Joven: 2 sesiones con Lucía, una sin valorar. ── */
export const Y: Journal = journal({
  partners: ["Lucía Ficticia"],
  sessions: [
    ses("2026-11-27", { partnerName: "Lucía Ficticia", time: "20:00", overall: 3, intensity: 3, connection: 3, satisfaction: 3, energy: 3, durationMins: 25 }),
    ses("2026-12-02", { partnerName: "Lucía Ficticia", time: "20:00", overall: 0, intensity: 0, connection: 0, satisfaction: 0, energy: 0, durationMins: 0 }),
  ],
  settings: baseSettings({ cycles: [tracker({ id: "yt1", enabled: false })], cycleSelected: "yt1" }),
});

/* ── C · Ciclos: cuatro seguidores y ninguna sesión. ── */
export const trackerC1 = tracker({ id: "ct1", partnerName: "Lucía Ficticia", starts: ["2026-11-09"] });
export const trackerC2 = tracker({
  id: "ct2", partnerName: "Lucía Ficticia",
  starts: ["2026-08-05", "2026-09-02", "2026-09-30", "2026-10-28", "2026-11-25"],
  ends: { "2026-08-05": "2026-08-09", "2026-09-02": "2026-09-06", "2026-09-30": "2026-10-04", "2026-10-28": "2026-11-01" },
});
export const trackerC3 = tracker({
  id: "ct3", partnerName: "Carmen Inventada",
  starts: ["2026-07-13", "2026-08-08", "2026-09-12", "2026-10-08", "2026-11-18"],
  reasons: { "2026-09-12": { id: "stress", note: "Nota de estrés sintética.", at: 1 } },
});
export const trackerC4 = tracker({
  id: "ct4", partnerName: "Elena Archivada",
  starts: ["2026-03-23", "2026-04-20"],
  reasons: { "2026-04-20": { id: "pregnant", at: 1 } },
});
export const C: Journal = journal({
  partners: ["Lucía Ficticia", "Carmen Inventada", "Elena Archivada"],
  settings: baseSettings({ cycles: [trackerC1, trackerC2, trackerC3, trackerC4], cycleSelected: "ct2" }),
});

/* ── X · Archivo: Elena aparece en el historial, no cuenta en las
   estadísticas y no resurge. Tres sesiones suyas y tres de Lucía. ── */
export const X: Journal = journal({
  partners: ["Elena Archivada", "Lucía Ficticia"],
  sessions: [
    ses("2026-10-06", { partnerName: "Elena Archivada", place: "hotel", overall: 5 }),
    ses("2026-10-13", { partnerName: "Elena Archivada", place: "hotel", overall: 5 }),
    ses("2026-10-20", { partnerName: "Elena Archivada", place: "hotel", overall: 5 }),
    ses("2026-10-07", { partnerName: "Lucía Ficticia", place: "home", overall: 2 }),
    ses("2026-10-14", { partnerName: "Lucía Ficticia", place: "home", overall: 2 }),
    ses("2026-10-21", { partnerName: "Lucía Ficticia", place: "home", overall: 2 }),
  ],
  encounters: [
    enc("xe1", "Encuentro de Elena", "2026-10-06", "2026-10-07", "Elena Archivada"),
    enc("xe2", "Encuentro de Lucía", "2026-10-14", "2026-10-15", "Lucía Ficticia"),
  ],
  settings: baseSettings({
    archivedPeople: [
      { name: "Elena Archivada", archivedAt: 1700000000000, showInHistory: true, countInStats: false, resurface: false },
    ],
  }),
});

/* ── Z · Vacío. ── */
export const Z: Journal = journal({
  settings: baseSettings({ cycles: [tracker({ id: "zt1", enabled: false })], cycleSelected: "zt1" }),
});

/* ── S · Estado: ajustes opuestos a P y una sola sesión. ── */
export const S: Journal = journal({
  profile: { displayName: "Nombre Visible Simulado", createdAt: 1700000000000, speakAs: "woman" },
  partners: ["Lucía Ficticia"],
  sessions: [ses("2026-12-01", { partnerName: "Lucía Ficticia", overall: 5 })],
  settings: baseSettings({
    theme: "firmament", mode: "night", weekStart: "monday", discreet: true, autoLockMins: 0,
    ratingStyle: "star", language: "es",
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
