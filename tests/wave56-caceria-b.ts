/* WAVE56 — 2.2.80: in the entry, the correction and the stated
 * day cross the sentence (the line's hunt, classes B and the
 * dictation half of J, 2026-12-04). The hunt caught four ways
 * the entry lost what the text said across a clause break: a
 * report about the partner with her own third person filed a
 * session of nobody's; «No, fue con Lucía» left the session
 * with Carmen; «el otro día» killed a real session for want of
 * a resolvable date; and the plain «nota 5» was heard by no
 * rule, so a verdict word scored the night instead while the
 * stated 3 next door filed as 0. A place correction in a later
 * clause («no fue en el hotel, fue en casa») likewise never
 * reached the session it corrected. Pinned: the third-party
 * report files nothing; the corrected partner and the
 * corrected place replace, in the same draft or from a later
 * clause that names its date; the other day files on its
 * stated step; and a stated «nota N» is the session's number. */
process.on("unhandledRejection", () => undefined);
const { parseBatch } = await import("../src/lib/vela/batch");

const NOW = new Date("2026-12-04T12:00:00");
const CTX = { partners: ["Carmen Inventada", "Lucía Ficticia", "Elena Archivada"] };

let breaks = 0;
let holds = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) { holds += 1; console.log(`HOLD ${name}`); }
  else { breaks += 1; console.log(`BREAK ${name}${detail ? ` — ${detail}` : ""}`); }
}
const parse = (t: string) => parseBatch(t, NOW, CTX) as any[];

check("a report about the partner with her own third person files nothing",
  parse("Carmen estuvo con su ex ayer en un hotel").length === 0);
check("the partner corrected in the next sentence replaces the first name",
  (() => { const o = parse("Estuve con Carmen ayer. No, fue con Lucía."); return o.length === 1 && o[0].partnerName === "Lucía Ficticia"; })());
check("the partner corrected with her full name stays one entry, hers",
  (() => { const o = parse("Estuve con Carmen ayer. No, fue con Lucía Ficticia."); return o.length === 1 && o[0].partnerName === "Lucía Ficticia"; })());
check("the partner corrected inside the same sentence replaces too",
  (() => { const o = parse("Ayer estuve con Carmen, no, fue con Lucía, en casa"); return o.length === 1 && o[0].partnerName === "Lucía Ficticia"; })());
check("«el otro día» files its session on the stated step, two days back",
  (() => { const o = parse("El otro día estuve con Carmen en casa"); return o.length === 1 && o[0].date === "2026-12-02" && o[0].partnerName === "Carmen Inventada" && o[0].dateStated === true; })());
check("a stated «nota N» is the session's overall, in each entry of a run-on dictation",
  (() => {
    const o = parse("ayer estuve con carmen en el hotel como una hora nota 5 todo bien y el martes con lucía en casa media hora nota 3");
    return o.length === 2 && o[0].overall === 5 && o[1].overall === 3 && o[0].durationMins === 60 && o[1].durationMins === 30;
  })());
check("the place corrected from a later clause clears the denied scene on its own session",
  (() => {
    const o = parse("ayer estuve con carmen en el hotel como una hora nota 5 todo bien y el martes con lucía en casa media hora nota 3 ah y la de ayer no fue en el hotel fue en casa");
    return o.length === 2 && o[0].place !== "Hotel" && o[0].overall === 5 && o[1].overall === 3;
  })());
check("the place corrected in its own entry clears the denied scene",
  (() => { const o = parse("Ayer estuve con Carmen en el hotel. La de ayer no fue en el hotel, fue en casa"); return o.length === 1 && o[0].place !== "Hotel"; })());
check("the held vetoes do not move: hearsay, wish and negation still file nothing",
  parse("Mi hermana me contó que estuvo con su novio ayer en un hotel").length === 0 &&
  parse("Ojalá mañana esté con Carmen en el hotel").length === 0 &&
  parse("Ayer no pasó nada con Carmen").length === 0);

console.log(`wave56-caceria-b: ${holds} holds, ${breaks} breaks`);
if (breaks > 0) process.exit(1);
