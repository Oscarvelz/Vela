/* wave83 — la cacería 23, la repesada: la palabra corta
 * del lugar no estaba en la lista difusa y su deformada
 * perdía el lugar de la sesión archivada («en el otel»
 * sin lugar). Las palabras del catálogo generan sus
 * variantes y se leen solo dentro de su marco. Los pares
 * de la casa quedan igualados en el vacío: su limpia no
 * archiva lugar en esta forma. Datos falsos. */
import { parseBatch } from "../src/lib/vela/batch";

let breaks = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) { breaks += 1; console.log(`✗ ${name}: ${detail}`); }
}
const now = new Date("2026-12-04T12:00:00");
const one = (t: string) => parseBatch(t, now, { partners: ["Marina Simulada"], customPlaces: [] } as never);

{
  check("otel archiva Hotel", one("hoy con Marina en el otel")[0]?.place === "Hotel", "");
  check("cohe archiva Car", one("hoy con Marina en el cohe")[0]?.place === "Car", "");
  check("cma archiva Bedroom", one("hoy con Marina en la cma")[0]?.place === "Bedroom", "");
  check("plalla archiva Outdoors", one("hoy con Marina en la plalla")[0]?.place === "Outdoors", "");
  check("en casa y en caza, igualadas en el vacío", one("hoy con Marina en casa")[0]?.place === "" && one("hoy con Marina en caza")[0]?.place === "", "");
  check("la limpia sigue en su lugar", one("hoy con Marina en el hotel")[0]?.place === "Hotel", "");
}

console.log(`wave83-caceria23-lugar: ${breaks}/6`);
