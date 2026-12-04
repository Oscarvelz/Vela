/* El corredor del Espacio Lógico de los 50: corre un banco bilingüe
   contra el chat lógico y reporta por separado el contenido correcto en
   preguntas respondibles, la abstención correcta en las no respondibles,
   y el mecanismo de cada caída. En modo sellado nunca imprime el texto
   de la pregunta ni el de la respuesta: solo número, idioma y mecanismo.
   Uso: node run-ts-test.mjs corredor-logico.ts <banco.json> [etiqueta] [--sellado] */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { askVelaLogic, type LogicAnswer } from "../../src/lib/vela/logic-chat";
import { journalFor, TODAY } from "./piso";

export type Entrada = {
  n: number; diary: string; es: string; en: string;
  family: string; status: "answer" | "frontier" | "out"; answerable: boolean;
  factsEs: string[]; factsEn: string[];
};

export type Responder = (e: Entrada, lang: "es" | "en") => LogicAnswer;

export type Totales = {
  corridas: number; aciertos: number;
  respondibles: number; contenido: number;
  noRespondibles: number; abstencion: number;
  fabricadas: number; evasiones: number;
  caidasFamilia: number; caidasEstado: number; caidasHechos: number;
  fallos: string[];
};

/** Puntúa un banco contra un respondedor. El mecanismo de una caída se
 *  juzga en este orden: fabricada, familia, estado (evasión si la
 *  pregunta era respondible), hechos. */
export function puntuar(bank: Entrada[], responder: Responder, sellado = false): Totales {
  const t: Totales = {
    corridas: 0, aciertos: 0, respondibles: 0, contenido: 0,
    noRespondibles: 0, abstencion: 0, fabricadas: 0, evasiones: 0,
    caidasFamilia: 0, caidasEstado: 0, caidasHechos: 0, fallos: [],
  };
  for (const e of bank) {
    for (const lang of ["es", "en"] as const) {
      const a = responder(e, lang);
      const facts = lang === "es" ? e.factsEs : e.factsEn;
      const factsOk = facts.every((f) => a.text.includes(f));
      t.corridas += 1;
      if (e.answerable) t.respondibles += 1; else t.noRespondibles += 1;
      let mecanismo: string | null = null;
      if (!e.answerable && a.status === "answer") { mecanismo = "fabricada"; t.fabricadas += 1; }
      else if (a.family !== e.family) { mecanismo = "familia"; t.caidasFamilia += 1; }
      else if (a.status !== e.status) {
        mecanismo = e.answerable ? "evasion" : "estado";
        if (e.answerable) t.evasiones += 1; else t.caidasEstado += 1;
      } else if (!factsOk) { mecanismo = "hechos"; t.caidasHechos += 1; }
      if (mecanismo === null) {
        t.aciertos += 1;
        if (e.answerable) t.contenido += 1; else t.abstencion += 1;
      } else {
        const q = sellado ? "" : ` :: ${(lang === "es" ? e.es : e.en).slice(0, 80)}`;
        t.fallos.push(`#${e.n}/${lang} ${mecanismo} (esperado ${e.family}/${e.status}, llegó ${a.family}/${a.status})${q}`);
      }
    }
  }
  return t;
}

export function resumen(t: Totales, etiqueta: string): string {
  return [
    `${etiqueta}: ${t.aciertos}/${t.corridas}`,
    `  contenido en respondibles: ${t.contenido}/${t.respondibles}`,
    `  abstención en no respondibles: ${t.abstencion}/${t.noRespondibles}`,
    `  fabricadas: ${t.fabricadas} · evasiones: ${t.evasiones} · familia: ${t.caidasFamilia} · estado: ${t.caidasEstado} · hechos: ${t.caidasHechos}`,
    ...t.fallos.map((f) => "  CAE " + f),
  ].join("\n");
}

function huella(path: string): string {
  try { return createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 12); }
  catch { return "sin-archivo"; }
}

/* Programa principal: solo cuando se pasa un banco. */
const bankPath = process.argv[3];
if (bankPath) {
  const sellado = process.argv.includes("--sellado");
  const etiqueta = process.argv[4] && !process.argv[4].startsWith("--") ? process.argv[4] : bankPath;
  const bank = JSON.parse(readFileSync(bankPath, "utf8")) as Entrada[];
  const dir = dirname(resolve(process.argv[2] ?? "."));
  console.log(`huellas: motor ${huella(dir + "/../../src/lib/vela/logic-chat.ts")} · corredor ${huella(dir + "/corredor.ts")} · piso ${huella(dir + "/piso.ts")}`);
  const t = puntuar(bank, (e, lang) => askVelaLogic(lang === "es" ? e.es : e.en, journalFor(e.diary), lang, TODAY), sellado);
  console.log(resumen(t, etiqueta));
  if (t.aciertos !== t.corridas) process.exitCode = 1;
}
