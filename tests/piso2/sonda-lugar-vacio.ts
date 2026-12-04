/* La sonda del defecto del lugar vacío, traída de la línea del
   Asesor (su sonda-rebase.ts): cinco conteos sobre el piso 2,
   que trae una sesión sin lugar guardado. Contra un motor sano
   leen 8, 6, 7, 4 y el conteo de la fase; contra el motor con el
   defecto colapsaban a 1 con el texto roto. Regresión rápida del
   defecto en cualquier motor futuro. */
const { askVelaLogic } = await import("../../src/lib/vela/logic-chat");
const { journalFor, TODAY } = await import("./piso2-logico");
const P = journalFor("P");
for (const q of ["¿Cuántas sesiones hay con Carmen Inventada?", "¿Cuántas sesiones hubo en noviembre?", "¿Cuántas sesiones fueron con condón?", "¿Cuántas sesiones no traen segunda voz?", "¿Cuántas sesiones cayeron en la fase tranquila?"]) {
  const a = askVelaLogic(q, P, "es", TODAY);
  console.log(q, "→", a.family + "/" + a.status, "·", a.text.slice(0, 110), "\n");
}
