/* wave267 — La ley de envoltorio en las dos ventanas que Oscar cazó el
   2026-12-14 sobre la 2.2.296: la tarjeta «Cada ciclo» (nombre cortado con
   puntos, un punto dorado sin palabra, los datos en una línea suelta) y el
   bloque «Excitación estimada» (texto suelto dentro de la tarjeta, puntos
   desalineados por el ancho de cada palabra). La cerca fija la cura en el
   código y en la copia; el juicio de forma lo cierra la captura fresca. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

let n = 0;
let b = 0;
const c = (name: string, ok: boolean, extra = "") => {
  n += 1;
  if (!ok) {
    b += 1;
    console.log(`BREAK ${name} ${extra}`);
  }
};

const root = process.cwd();
const card = readFileSync(resolve(root, "src/components/vela/cycle-card.tsx"), "utf8");
const { STR } = await import("../src/lib/vela/copy");

/* Cada ciclo: la fila es una bandeja, el nombre va entero, la marca lleva palabra. */
const each = card.slice(card.indexOf("export function EachCycleCard"), card.indexOf("function LibidoRows"));
c("cada ciclo en bandeja", each.includes("rounded-card border") && each.includes("bg-surface-2/30"));
c("la bandeja elegida se distingue", each.includes("border-[var(--ag-accent)]") && each.includes("bg-surface-2/60"));
c("el nombre sin corte con puntos", !each.includes("truncate") && each.includes("whitespace-nowrap"));
c("el punto solo ya no existe", !each.includes("size-2 shrink-0 rounded-full bg-[var(--ag-accent)]"));
c("la marca lleva su palabra", each.includes('t("cyOnScreen")'));
c("los datos van en burbujas", (each.match(/rounded-full border border-border bg-surface px-2\.5 py-1/g) ?? []).length === 3);

/* Excitación estimada: bandeja propia y una sola columna de puntos. */
const est = card.slice(card.indexOf("function ArousalEstimate"), card.indexOf("export function EachCycleCard"));
c("la estimación en su bandeja", est.includes("rounded-card border border-border bg-surface-2/60"));
c("los puntos en columna fija", est.includes("grid-cols-[minmax(0,1fr)_40px_88px]"));
c("la palabra de la fila es una sola", est.includes('t("cyArousalPeakShort")'));

/* La copia nueva vive en los dos idiomas. */
c("en pantalla en los dos idiomas", STR.en.cyOnScreen === "On screen" && STR.es.cyOnScreen === "En pantalla");
c("máxima en los dos idiomas", STR.en.cyArousalPeakShort === "Peak" && STR.es.cyArousalPeakShort === "Máxima");
c("la frase larga sigue para la oración", STR.es.cyArousalPeak === "En su punto más alto" && STR.en.cyArousalPeak === "At its peak");

/* El ajuste lleva hasta lo que abrió, y el nombre se alcanza manteniendo
   pulsada su pastilla (Oscar, 2026-12-16). */
c("al abrir el ajuste se desliza al campo", card.includes('data-testid="cycle-name-field"') && card.includes("scrollIntoView"));
c("el campo del nombre lleva su marca", card.includes('data-testid="cycle-tune"'));
c("mantener pulsada la pastilla abre el nombre", card.includes("onNamePress") && card.includes("550") && card.includes("onPointerDown"));
c("el toque largo no selecciona a la vez", card.includes("longPressed.current"));

/* El sin nombre entre varios no se llama «Pareja», y quedarse con un solo
   seguimiento tiene puerta en el propio ajuste (Oscar, 2026-12-16). */
{
  const { trackerSwitchLabel } = await import("../src/lib/vela/cycle-words");
  const stub = (k: string) => (k === "cyPartnerUnnamed" ? "Pareja" : k === "cyOtherCycle" ? "Otro ciclo" : k === "cyMe" ? "Yo" : k);
  const named = { id: "a", perspective: "partner", partnerName: "Fulana", partnerLink: "" };
  const unnamed = { id: "b", perspective: "partner", partnerName: "", partnerLink: "" };
  const unnamed2 = { id: "c", perspective: "partner", partnerName: "", partnerLink: "" };
  const self = { id: "d", perspective: "self", partnerName: "", partnerLink: "" };
  c("sola, la sin nombre sigue siendo Pareja", trackerSwitchLabel(unnamed, [unnamed], stub as never) === "Pareja");
  c("junto a una con nombre, es Otro ciclo", trackerSwitchLabel(unnamed, [named, unnamed], stub as never) === "Otro ciclo");
  c("la segunda sin nombre se numera", trackerSwitchLabel(unnamed2, [named, unnamed, unnamed2], stub as never) === "Otro ciclo 2");
  c("la con nombre no cambia", trackerSwitchLabel(named, [named, unnamed], stub as never) === "Fulana");
  c("el propio se sigue llamando Yo", trackerSwitchLabel(self, [self, unnamed], stub as never) === "Yo");
  c("la palabra vive en los dos idiomas", STR.en.cyOtherCycle === "Another cycle" && STR.es.cyOtherCycle === "Otro ciclo");
  c("la puerta de quedarse con uno vive en el ajuste", card.includes("CycleRemoveDoor") && card.includes('t("cyRemoveTracker")') && card.includes("removeTracker(cycle.id)"));
}

/* La tarjeta de aniversarios y la puerta de cerrar sesión (Oscar,
   2026-12-16): nada repetido, botones con envoltorio real y la salida
   a ancho completo al final de su panel. */
{
  const ann = readFileSync(resolve(root, "src/components/vela/anniversaries-card.tsx"), "utf8");
  const panel = readFileSync(resolve(root, "src/components/vela/account-panel.tsx"), "utf8");
  c("el vacío de aniversarios ya no repite el dicho del subtítulo", !STR.es.annEmpty.includes("no deben borrarse") && !STR.en.annEmpty.includes("must not blur"));
  c("el dicho vive una sola vez, en el subtítulo", STR.es.annSectionHint.includes("no deben borrarse") && STR.en.annSectionHint.includes("must not blur"));
  c("ningún botón viste la clase fantasma ag-chip", !ann.includes('className="ag-chip'));
  c("los dos añadir son pastillas con el más en su línea", (ann.match(/ag-pill inline-flex/g) || []).length >= 2 && ann.includes("whitespace-nowrap"));
  const outAt = panel.indexOf('data-testid="sign-out"');
  c("cerrar sesión va a ancho completo al final de su panel", outAt > 0 && panel.slice(Math.max(0, outAt - 200), outAt).includes('className="w-full"'));
}

/* La pastilla de arriba escoge dueño y el asa de la hoja funciona
   (Oscar, 2026-12-16): la elección sobrevive a la recarga por la puerta
   de carga, y el asa arrastra y cierra. */
{
  const sheets = readFileSync(resolve(root, "src/components/vela/cycle-sheets.tsx"), "utf8");
  const settingsView = readFileSync(resolve(root, "src/components/vela/settings-view.tsx"), "utf8");
  c("el asa arrastra la hoja y cierra al pasar el umbral", sheets.includes('data-testid="sheet-handle"') && sheets.includes("setPointerCapture") && sheets.includes("dy > 90") && sheets.includes("translateY"));
  c("la pastilla lee la elección fijada", card.includes("settings.cyclePill") && card.includes("selectCycle(shown.id)"));
  c("el ajuste de Ciclo ofrece la elección", settingsView.includes("PillChoice") && settingsView.includes('t("cyPillChoice")'));
  c("la palabra de la elección vive en los dos idiomas", STR.en.cyPillChoice.length > 3 && STR.es.cyPillChoice.length > 3 && STR.en.cyPillFollow.length > 3 && STR.es.cyPillFollow.length > 3);
  const { journalFromUnknown } = await import("../src/lib/vela/store");
  const { P } = await import("./regla50-2/piso");
  const base = JSON.parse(JSON.stringify(P));
  const pinned = structuredClone(base);
  pinned.settings.cyclePill = "pt2";
  const loaded = journalFromUnknown(pinned, "es") as { settings: { cyclePill: string } };
  c("la elección fijada sobrevive a la recarga", loaded.settings.cyclePill === "pt2");
  const dead = structuredClone(base);
  dead.settings.cyclePill = "ya-no-existe";
  const loadedDead = journalFromUnknown(dead, "es") as { settings: { cyclePill: string } };
  c("una elección muerta vuelve a seguir la pantalla", loadedDead.settings.cyclePill === "");
}

/* El título de la tarjeta no se corta con puntos (Oscar, 2026-12-16):
   renglón propio, entero, y los controles en el renglón de abajo. */
{
  const titleAt = card.indexOf('data-testid="cycle-title"');
  c("el título va entero en su renglón", titleAt > 0 && !card.slice(Math.max(0, titleAt - 260), titleAt).includes("truncate") && card.slice(Math.max(0, titleAt - 260), titleAt).includes("whitespace-nowrap"));
  c("los controles tienen su renglón", card.includes('data-testid="cycle-controls"'));
}

/* El pie de la tarjeta (Oscar, 2026-12-16): la ayuda ya no flota sola
   en la esquina y el Calendario tiene puerta directa desde aquí. */
{
  c("la ayuda solitaria de la esquina ya no existe", !card.includes('<div className="mt-3 flex justify-end">'));
  c("el pie es una fila con su ayuda y su puerta al calendario", card.includes('data-testid="cycle-open-calendar"') && card.includes('setTab("calendar")') && card.includes('t("cyGoCalendar")'));
  c("la palabra de la puerta vive en los dos idiomas", STR.en.cyGoCalendar === "Open the calendar" && STR.es.cyGoCalendar === "Abrir el calendario");
}

/* Dos ciclos sin nombre no comparten título, y el día que se está
   viendo se nombra como vista, no como estado (Oscar, 2026-12-16). */
{
  c("el título distingue al sin nombre entre varios", card.includes("unnamedPartner") && card.includes("trackerSwitchLabel(cycle, visibleTrackers(cyclesAll), t)"));
  c("la vista de otro día se nombra en la línea de ayuda", card.includes('t("cyViewing")') && STR.en.cyViewing === "Viewing {d}" && STR.es.cyViewing === "Estás viendo el {d}");
}

/* El panel de regularidad: ambos textos llevan su dato en burbuja, y
   el título largo encoge su letra en vez de cortarse (Oscar, 2026-12-21). */
{
  c("el conteo medido viaja en burbuja junto a sus segmentos", card.includes('data-testid="cycle-reg-measured"') && card.includes('t("cyRegMeasuredShort")') && STR.en.cyRegMeasuredShort === "{n} of 6" && STR.es.cyRegMeasuredShort === "{n} de 6");
  c("el ciclo supuesto viaja en burbuja en estado de aprendizaje", card.includes('t("cyRegPredictsWith")') && card.includes('t("cyRegCycleDays")') && !STR.en.cyRegInfoProgress.includes("Cycles measured") && !STR.es.cyRegInfoProgress.includes("Ciclos medidos"));
  c("el título largo encoge el tracking, nunca se corta", card.includes('cardTitle.length > 18 ? "tracking-[0.08em]" : "tracking-[0.16em]"'));
}

/* El verbo del ciclo es Borrar (dos sílabas, corto; Oscar,
   2026-12-21), la gestión vive en la tarjeta y en la sección, y el
   formulario de ajuste lleva su bandeja. */
{
  const verbKeys = ["cycleUnmarkDay", "cyUnmarkEnd", "cyRemoveTracker", "cyRemoveTrackerQ", "cyRemoveTrackerSelfQ", "cyUnstartQ", "cyUnendQ", "cyRemoveYes", "cyStartRemoved"] as const;
  c("el verbo del ciclo es borrar, nunca quitar ni remover", verbKeys.every((k) => !/uita|emover/i.test((STR.es as Record<string, string>)[k] ?? "")) && STR.es.cyRemoveTracker === "Borrar este ciclo" && STR.es.cyRemoveYes === "Sí, borrar");
  const tuneBlock = card.slice(card.indexOf('<div data-testid="cycle-tune">'), card.indexOf('<div data-testid="cycle-tune">') + 800);
  c("la puerta de borrar va bajo el nombre, antes de los ajustes", tuneBlock.indexOf("CycleRemoveDoor") > tuneBlock.indexOf("CycleNameField") && tuneBlock.indexOf("CycleRemoveDoor") < tuneBlock.indexOf("<CycleTune"));
  c("el formulario de ajuste lleva su bandeja", card.includes('data-testid="cycle-tune-panel"') && card.includes("rounded-card border border-border bg-surface-2/60 px-3.5 py-3"));
  const settings = readFileSync(resolve(process.cwd(), "src/components/vela/settings-view.tsx"), "utf8");
  c("la sección gestiona: filas con día y su borrar", settings.includes('data-testid="cycle-strip-remove"') && settings.includes('data-testid="cycle-trackers"') && settings.includes("cycleSnapshot(tracker, todayStr())"));
  c("cada inicio en su fila bandeja y la perspectiva en la suya", settings.includes('data-testid="start-row"') && /data-testid="start-row"[^>]*rounded-card|rounded-card border border-border bg-surface-2\/30 px-3 py-1" data-testid="start-row"/.test(settings));
}

console.log(`wave267-envoltorio-ciclo: ${b}/${n}`);
if (b > 0) process.exit(1);
