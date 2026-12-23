/* El piso del paquete 8 (rama asesor/ontologia-v1, Relevo de Duet).
 *
 * La clase del paquete es el resto del encuentro sin título: el
 * lector del paquete 3 se construyó sobre un piso con diez
 * encuentros sin título, y el banco ciego vive en un diario con UNO
 * solo. Hace falta ese diario: un solo encuentro sin título, de
 * tramo conocido y con dos sesiones, junto a uno con título; y su
 * gemelo con dos sin título, para guardar la forma de varios. Hoy
 * fijo del corredor: 2026-12-16. Nombres sintéticos. Nada real.
 *
 * K (pareja): toda sesión vive en un encuentro (una sesión suelta
 *   nacería con su cascarón sin título en la puerta de carga, y la
 *   clase es el diario con UN solo sin título).
 *   Sin título: del 2 al 3 de octubre, con Marta Prueba, 2 sesiones
 *   (el 2 y el 3, en Hotel).
 *   «Viaje de prueba»: del 7 al 8 de noviembre, con Marta, 1 sesión.
 *   «Salida de prueba»: 15 de septiembre, con Marta, 1 sesión.
 *   «Cena de prueba»: 20 de noviembre, con Iker Prueba, 1 sesión.
 * KS (solitario):
 *   Sin título A: del 2 al 3 de octubre, 2 sesiones.
 *   Sin título B: el 19 de septiembre, 1 sesión.
 *   Con título «Noche de lluvia»: el 5 de noviembre, 1 sesión. */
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

function base(sessions: unknown[], encounters: unknown[], partners: string[]): unknown {
  return {
    profile: { displayName: "Dueño Prueba", createdAt: 1765200000000, speakAs: "neutral" },
    partners,
    people: partners.map((n, i) => ({
      id: `kp${i}`, name: n, role: "partner", speakAs: "woman", createdAt: 1, updatedAt: 1,
    })),
    sessions,
    encounters,
    updatedAt: 1765200000000,
    settings: {
      theme: "firmament", mode: "night", weekStart: "monday", discreet: false, autoLockMins: 5,
      ratingStyle: "flame", language: "es", customPlaces: [], customPositions: [], customProblems: [],
      defaultPartner: "", themeVersion: 2, cycles: [], cycleSelected: "", anniversaries: [],
    },
  };
}

function rawK(): unknown {
  return base([
    sesion("k-1", "2026-10-02", "Marta Prueba", "Hotel", "ke-1"),
    sesion("k-2", "2026-10-03", "Marta Prueba", "Hotel", "ke-1"),
    sesion("k-3", "2026-11-07", "Marta Prueba", "Bedroom", "ke-2"),
    sesion("k-4", "2026-09-15", "Marta Prueba", "Outdoors", "ke-3"),
    sesion("k-5", "2026-11-20", "Iker Prueba", "Car", "ke-4"),
  ], [
    encuentro("ke-1", "", "Marta Prueba", "2026-10-02", "2026-10-03"),
    encuentro("ke-2", "Viaje de prueba", "Marta Prueba", "2026-11-07", "2026-11-08"),
    encuentro("ke-3", "Salida de prueba", "Marta Prueba", "2026-09-15", "2026-09-15"),
    encuentro("ke-4", "Cena de prueba", "Iker Prueba", "2026-11-20", "2026-11-20"),
  ], ["Marta Prueba", "Iker Prueba"]);
}

function rawKS(): unknown {
  return base([
    sesion("ks-1", "2026-10-02", "", "Hotel", "kse-1"),
    sesion("ks-2", "2026-10-03", "", "Hotel", "kse-1"),
    sesion("ks-3", "2026-09-19", "", "Outdoors", "kse-2"),
    sesion("ks-4", "2026-11-05", "", "Bedroom", "kse-3"),
  ], [
    encuentro("kse-1", "", "", "2026-10-02", "2026-10-03"),
    encuentro("kse-2", "", "", "2026-09-19", "2026-09-19"),
    encuentro("kse-3", "Noche de lluvia", "", "2026-11-05", "2026-11-05"),
  ], []);
}

export const K: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawK())), "es");
export const KS: Journal = journalFromUnknown(JSON.parse(JSON.stringify(rawKS())), "es");

export function journalForK(diary: string, lang: "es" | "en"): Journal {
  const j = diary === "KS" ? KS : K;
  return { ...j, settings: { ...j.settings, language: lang } };
}
