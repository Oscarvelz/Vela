import { readFileSync } from "node:fs";
const { askVelaLogic } = await import("../../src/lib/vela/logic-chat");
const piso2 = await import("./piso2-logico");
const { puntuar } = await import("../regla50-2/corredor");
const file = process.argv[3];
const bank = JSON.parse(readFileSync(file, "utf8"));
const t = puntuar(bank, (e: any, lang: "es" | "en") =>
  askVelaLogic(lang === "es" ? e.es : e.en, piso2.journalFor(e.diary), lang, piso2.TODAY));
console.log(`${file.split("/").pop()}: ${t.aciertos}/${t.corridas} · fabricadas ${t.fabricadas}`);
for (const f of t.fallos) console.log("  CAE " + f);
