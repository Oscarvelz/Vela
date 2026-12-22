/* El piso del banco ciego 3 del Asesor (carpeta tests/asesor-banco-ciego3).
 *
 * Dos diarios inventados, construidos solo con valores que la app guarda
 * de verdad (verificados contra src/lib/vela/catalog.ts y store.ts en el
 * canon 2.2.298, commit 9f3a8ca):
 *   - lugares: las ocho etiquetas de PLACES más dos lugares propios
 *     (settings.customPlaces): «Cabaña Inventada» y «home» en V,
 *     «Refugio Ficticio» en VS. El valor «home» no está en el catálogo:
 *     la app lo guarda solo si la persona lo escribe como lugar propio.
 *   - posiciones: las diez etiquetas de POSITIONS.
 *   - métodos: los seis ids de METHODS.
 *   - problemas: ids de PROBLEMS (el catálogo no tiene «none»).
 *
 * V  = diario con pareja y modo pareja (la lista `people` existe).
 * VS = diario en solitario: todas las sesiones sin pareja, `partners`
 *      vacío y el campo `people` AUSENTE del objeto, que es como lo deja
 *      la puerta de carga (store.ts, journalFromUnknown, línea 548).
 *
 * Cada sesión vive dentro de un encuentro explícito: la puerta de carga
 * (attachOrphans) crea un encuentro sin título para cada sesión huérfana,
 * así que solo así V tiene exactamente UN encuentro sin título.
 *
 * Hoy fijo: martes 2026-12-22. Todas las fases caen dentro de ciclos de
 * 28 días con inicio y fin registrados; ningún seguidor está atrasado.
 * Nombres sintéticos. Nada real. Ninguna pregunta: las escribe Grok. */
import { journalFromUnknown } from "../../src/lib/vela/store";
import type { Journal } from "../../src/lib/vela/types";

export const TODAY = "2026-12-22";

export type FilaSesion = {
  id: string;
  date: string;
  time: string;
  partnerName: string;
  place: string;
  durationMins: number;
  positions: string[];
  contraception: string[];
  problems: string[];
  overall: number;
  encounterId: string;
};

export type FilaEncuentro = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  partnerName: string;
};

const M = "Marta Inventada";
const R = "Rosa Ficticia";

function s(
  id: string, date: string, time: string, partnerName: string, place: string, durationMins: number,
  positions: string[], contraception: string[], problems: string[], overall: number, encounterId: string,
): FilaSesion {
  return { id, date, time, partnerName, place, durationMins, positions, contraception, problems, overall, encounterId };
}

/* ── Diario V: 29 sesiones (Marta Inventada 25, Rosa Ficticia 4) ───────── */
export const SESIONES_V: FilaSesion[] = [
  s("v3-01", "2026-07-11", "22:00", R, "Bedroom", 30, ["Missionary"], ["condom"], [], 4, "v3e-r1"),
  s("v3-02", "2026-07-25", "18:30", R, "Outdoors", 20, ["Doggy"], ["pill"], ["pain"], 3, "v3e-r2"),
  s("v3-03", "2026-08-09", "23:00", R, "Hotel", 45, ["Spooning"], ["condom"], [], 4, "v3e-r3"),
  s("v3-04", "2026-08-10", "09:30", R, "Hotel", 25, ["Lotus"], ["none"], ["fatigue"], 3, "v3e-r3"),
  s("v3-05", "2026-09-07", "22:00", M, "Bedroom", 30, ["Missionary"], ["condom"], [], 4, "v3e-01"),
  s("v3-06", "2026-09-12", "17:00", M, "Living room", 25, ["Spooning"], ["pill"], ["fatigue"], 3, "v3e-02"),
  s("v3-07", "2026-09-17", "07:30", M, "Shower", 15, ["Standing"], ["condom"], [], 4, "v3e-03"),
  s("v3-08", "2026-09-24", "23:00", M, "Hotel", 50, ["Lotus", "Cowgirl"], ["iud"], [], 5, "v3e-04"),
  s("v3-09", "2026-09-25", "10:00", M, "Hotel", 35, ["Spooning"], ["iud"], ["stress"], 4, "v3e-04"),
  s("v3-10", "2026-10-02", "22:30", M, "Bedroom", 20, ["Spooning"], ["none"], ["bleeding"], 3, "v3e-u"),
  s("v3-11", "2026-10-03", "21:00", M, "Bedroom", 25, ["Oral"], ["none"], ["pain"], 3, "v3e-u"),
  s("v3-12", "2026-10-07", "23:30", M, "Car", 15, ["Missionary"], ["pullout"], ["timing"], 3, "v3e-05"),
  s("v3-13", "2026-10-11", "16:00", M, "Outdoors", 20, ["Doggy"], ["condom"], [], 4, "v3e-06"),
  s("v3-14", "2026-10-22", "19:00", M, "Office", 15, ["Standing"], ["implant"], ["stress"], 3, "v3e-07"),
  s("v3-15", "2026-10-24", "22:00", M, "Cabaña Inventada", 40, ["69"], ["implant"], ["dryness"], 4, "v3e-08"),
  s("v3-16", "2026-10-26", "08:00", M, "Cabaña Inventada", 35, ["Lotus"], ["implant"], [], 5, "v3e-08"),
  s("v3-17", "2026-11-01", "22:00", M, "home", 25, ["Missionary"], ["pill"], ["mood"], 3, "v3e-09"),
  s("v3-18", "2026-11-05", "21:30", M, "Living room", 30, ["Cowgirl"], ["pill", "condom"], [], 4, "v3e-10"),
  s("v3-19", "2026-11-08", "23:00", M, "Bedroom", 35, ["Reverse Cowgirl"], ["condom"], ["climax"], 3, "v3e-11"),
  s("v3-20", "2026-11-12", "22:00", M, "Bedroom", 40, ["Doggy", "Missionary"], ["condom"], [], 5, "v3e-12"),
  s("v3-21", "2026-11-14", "20:00", M, "Other", 20, ["Other"], ["none"], ["erection"], 2, "v3e-13"),
  s("v3-22", "2026-11-23", "07:00", M, "Shower", 15, ["Standing"], ["iud"], [], 4, "v3e-14"),
  s("v3-23", "2026-11-28", "22:00", M, "Bedroom", 20, ["Spooning"], ["none"], ["fatigue"], 3, "v3e-15"),
  s("v3-24", "2026-12-03", "23:00", M, "Car", 15, ["Oral"], ["pullout"], [], 4, "v3e-16"),
  s("v3-25", "2026-12-06", "21:00", M, "home", 35, ["Lotus"], ["condom"], [], 5, "v3e-17"),
  s("v3-26", "2026-12-10", "23:30", M, "Hotel", 45, ["Cowgirl"], ["iud"], [], 5, "v3e-18"),
  s("v3-27", "2026-12-11", "19:30", M, "Office", 15, ["Doggy"], ["pill"], [], 3, "v3e-19"),
  s("v3-28", "2026-12-18", "22:00", M, "Living room", 30, ["69"], ["implant"], ["stress"], 4, "v3e-20"),
  s("v3-29", "2026-12-20", "22:30", M, "Bedroom", 30, ["Missionary"], ["pullout"], [], 4, "v3e-21"),
];

function e(id: string, title: string, startDate: string, endDate: string, partnerName: string): FilaEncuentro {
  return { id, title, startDate, endDate, partnerName };
}

/* 24 encuentros con título y UNO sin título (v3e-u, 2 y 3 de octubre, Marta): 25 en total. */
export const ENCUENTROS_V: FilaEncuentro[] = [
  e("v3e-r1", "Tarde de julio", "2026-07-11", "2026-07-11", R),
  e("v3e-r2", "Paseo de verano", "2026-07-25", "2026-07-25", R),
  e("v3e-r3", "Viaje a la costa", "2026-08-09", "2026-08-10", R),
  e("v3e-01", "Primeros días de septiembre", "2026-09-07", "2026-09-07", M),
  e("v3e-02", "Tarde lenta", "2026-09-12", "2026-09-12", M),
  e("v3e-03", "Después del gimnasio", "2026-09-17", "2026-09-17", M),
  e("v3e-04", "Escapada a la sierra", "2026-09-24", "2026-09-25", M),
  e("v3e-u", "", "2026-10-02", "2026-10-03", M),
  e("v3e-05", "Vuelta del cine", "2026-10-07", "2026-10-07", M),
  e("v3e-06", "Día largo", "2026-10-11", "2026-10-11", M),
  e("v3e-07", "Cierre de proyecto", "2026-10-22", "2026-10-22", M),
  e("v3e-08", "Fin de semana de octubre", "2026-10-24", "2026-10-26", M),
  e("v3e-09", "Inicio de noviembre", "2026-11-01", "2026-11-01", M),
  e("v3e-10", "Noche de té", "2026-11-05", "2026-11-05", M),
  e("v3e-11", "Día sin planes", "2026-11-08", "2026-11-08", M),
  e("v3e-12", "Luna llena", "2026-11-12", "2026-11-12", M),
  e("v3e-13", "Antes del viaje", "2026-11-14", "2026-11-14", M),
  e("v3e-14", "Regreso", "2026-11-23", "2026-11-23", M),
  e("v3e-15", "Fin de mes", "2026-11-28", "2026-11-28", M),
  e("v3e-16", "Primer frío", "2026-12-03", "2026-12-03", M),
  e("v3e-17", "Música baja", "2026-12-06", "2026-12-06", M),
  e("v3e-18", "Cena larga", "2026-12-10", "2026-12-10", M),
  e("v3e-19", "Mitad de diciembre", "2026-12-11", "2026-12-11", M),
  e("v3e-20", "Preparando las fiestas", "2026-12-18", "2026-12-18", M),
  e("v3e-21", "Antes de Navidad", "2026-12-20", "2026-12-20", M),
];

/* ── Diario VS: 14 sesiones en solitario ───────────────────────────────── */
export const SESIONES_VS: FilaSesion[] = [
  s("vs3-01", "2026-09-10", "23:00", "", "Bedroom", 15, ["Other"], [], ["fatigue"], 3, "vs3e-01"),
  s("vs3-02", "2026-09-16", "07:00", "", "Shower", 10, ["Standing"], [], [], 4, "vs3e-02"),
  s("vs3-03", "2026-09-21", "22:30", "", "Bedroom", 15, ["Other"], [], ["stress"], 3, "vs3e-03"),
  s("vs3-04", "2026-09-22", "21:00", "", "Living room", 10, ["Other"], [], [], 4, "vs3e-03"),
  s("vs3-05", "2026-10-02", "23:30", "", "Hotel", 20, ["Lotus"], [], [], 4, "vs3e-04"),
  s("vs3-06", "2026-10-09", "22:00", "", "Bedroom", 15, ["Spooning"], [], ["pain"], 2, "vs3e-05"),
  s("vs3-07", "2026-10-19", "16:00", "", "Refugio Ficticio", 25, ["Other"], [], [], 5, "vs3e-06"),
  s("vs3-08", "2026-10-28", "07:30", "", "Shower", 10, ["Other"], [], ["distraction"], 3, "vs3e-07"),
  s("vs3-09", "2026-11-05", "23:00", "", "Bedroom", 15, ["Other"], [], [], 4, "vs3e-08"),
  s("vs3-10", "2026-11-17", "22:00", "", "Living room", 10, ["Standing"], [], ["privacy"], 3, "vs3e-09"),
  s("vs3-11", "2026-11-25", "17:00", "", "Refugio Ficticio", 20, ["Lotus"], [], [], 5, "vs3e-10"),
  s("vs3-12", "2026-12-04", "23:30", "", "Bedroom", 15, ["Other"], [], ["fatigue"], 3, "vs3e-11"),
  s("vs3-13", "2026-12-11", "21:00", "", "Other", 10, ["Other"], [], [], 3, "vs3e-12"),
  s("vs3-14", "2026-12-19", "22:00", "", "Bedroom", 15, ["Spooning"], [], ["stress"], 4, "vs3e-13"),
];

/* 13 encuentros, todos con título (VS no tiene encuentro sin título). */
export const ENCUENTROS_VS: FilaEncuentro[] = [
  e("vs3e-01", "Después del trabajo", "2026-09-10", "2026-09-10", ""),
  e("vs3e-02", "Mañana temprano", "2026-09-16", "2026-09-16", ""),
  e("vs3e-03", "Dos noches seguidas", "2026-09-21", "2026-09-22", ""),
  e("vs3e-04", "Viaje de trabajo", "2026-10-02", "2026-10-02", ""),
  e("vs3e-05", "Noche de lluvia", "2026-10-09", "2026-10-09", ""),
  e("vs3e-06", "Tarde libre", "2026-10-19", "2026-10-19", ""),
  e("vs3e-07", "Antes de salir", "2026-10-28", "2026-10-28", ""),
  e("vs3e-08", "Libro y té", "2026-11-05", "2026-11-05", ""),
  e("vs3e-09", "Noche cualquiera", "2026-11-17", "2026-11-17", ""),
  e("vs3e-10", "Escapada de otoño", "2026-11-25", "2026-11-25", ""),
  e("vs3e-11", "Primeros días de diciembre", "2026-12-04", "2026-12-04", ""),
  e("vs3e-12", "Noche corta", "2026-12-11", "2026-12-11", ""),
  e("vs3e-13", "Cierre del año", "2026-12-19", "2026-12-19", ""),
];

/* ── Seguidores de ciclo (28 días, regla de 5 días, inicio y fin guardados) ─ */
export const CICLO_V = {
  id: "v3c-marta", perspective: "partner" as const, partnerName: M, partnerLink: M,
  starts: ["2026-09-03", "2026-10-01", "2026-10-29", "2026-11-26"],
  ends: { "2026-09-03": "2026-09-07", "2026-10-01": "2026-10-05", "2026-10-29": "2026-11-02", "2026-11-26": "2026-11-30" },
};
export const CICLO_VS = {
  id: "vs3c-propio", perspective: "self" as const, partnerName: "", partnerLink: "",
  starts: ["2026-09-08", "2026-10-06", "2026-11-03", "2026-12-01"],
  ends: { "2026-09-08": "2026-09-12", "2026-10-06": "2026-10-10", "2026-11-03": "2026-11-07", "2026-12-01": "2026-12-05" },
};

/* ── Marcas de silencio y aniversarios ─────────────────────────────────── */
export const SILENCIOS_V = [
  { id: "v3q-1", from: "2026-10-12", to: "2026-10-18", reason: "travel", source: "manual", createdAt: 1 },
  { id: "v3q-2", from: "2026-11-16", to: "2026-11-20", reason: "work", source: "manual", createdAt: 1 },
];
export const SILENCIOS_VS = [
  { id: "vs3q-1", from: "2026-11-08", to: "2026-11-12", reason: "health", source: "manual", createdAt: 1 },
];
export const ANIVERSARIOS_V = [
  { id: "v3a-1", label: "Cuando nos conocimos", monthDay: "03-14", year: 2024, personName: M, kind: "met", milestone: true, createdAt: 1 },
  { id: "v3a-2", label: "Nuestra primera vez", monthDay: "04-02", year: 2024, personName: M, kind: "first", milestone: false, createdAt: 1 },
];

const BASE = 1766000000000;

function tracker(c: typeof CICLO_V | typeof CICLO_VS) {
  return {
    id: c.id, enabled: true, perspective: c.perspective, partnerName: c.partnerName, partnerLink: c.partnerLink,
    periodDays: 5, cycleDays: 28, lutealDays: 14, fertileDays: 5,
    starts: c.starts.slice(), ends: { ...c.ends }, days: {}, updatedAt: 1, metaAt: 1, stamps: {},
  };
}

function rawSessions(rows: FilaSesion[]) {
  return rows.map((x, i) => ({
    id: x.id, createdAt: BASE + i * 1000, updatedAt: BASE + i * 1000,
    partnerName: x.partnerName, date: x.date, time: x.time, place: x.place, durationMins: x.durationMins,
    positions: x.positions.slice(), intensity: x.overall, connection: x.overall, satisfaction: x.overall,
    energy: x.overall, overall: x.overall, notes: "", ownWords: "",
    contraception: x.contraception.slice(), problems: x.problems.slice(), sessionNumber: 0, encounterId: x.encounterId,
  }));
}

function rawEncounters(rows: FilaEncuentro[]) {
  return rows.map((x, i) => ({
    id: x.id, createdAt: BASE + i * 1000, updatedAt: BASE + i * 1000, title: x.title,
    startDate: x.startDate, endDate: x.endDate, partnerName: x.partnerName, comment: "", problems: [],
  }));
}

function settings(customPlaces: string[], cycle: ReturnType<typeof tracker>, extra: Record<string, unknown>) {
  return {
    theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
    ratingStyle: "flame", language: "es", customPlaces, customPositions: [], customProblems: [],
    defaultPartner: "", themeVersion: 2, cycles: [cycle], cycleSelected: cycle.id, ...extra,
  };
}

export function rawV(): unknown {
  return {
    profile: { displayName: "Alex Inventado", createdAt: BASE, speakAs: "neutral" },
    partners: [M, R],
    sessions: rawSessions(SESIONES_V),
    encounters: rawEncounters(ENCUENTROS_V),
    people: [
      { id: "v3p-owner", name: "Alex Inventado", role: "owner", speakAs: "neutral", createdAt: 1, updatedAt: 1 },
      { id: "v3p-marta", name: M, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1 },
    ],
    quietDays: SILENCIOS_V,
    updatedAt: BASE,
    settings: settings(["Cabaña Inventada", "home"], tracker(CICLO_V), {
      anniversaries: ANIVERSARIOS_V,
      coupleMode: { sharedFrom: "2026-09-01", enabledAt: BASE },
    }),
  };
}

/* VS se entrega SIN la llave `people`; la puerta de carga la omite igual. */
export function rawVS(): unknown {
  return {
    profile: { displayName: "Sam Ficticio", createdAt: BASE, speakAs: "neutral" },
    partners: [],
    sessions: rawSessions(SESIONES_VS),
    encounters: rawEncounters(ENCUENTROS_VS),
    quietDays: SILENCIOS_VS,
    updatedAt: BASE,
    settings: settings(["Refugio Ficticio"], tracker(CICLO_VS), {}),
  };
}

export const V: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawV())), "es");
export const VS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawVS())), "es");

/** El diario de una corrida en el idioma de la pregunta. */
export function journalFor(diario: "V" | "VS", lang: "es" | "en"): Journal {
  const j = diario === "VS" ? VS : V;
  return { ...j, settings: { ...j.settings, language: lang } };
}
