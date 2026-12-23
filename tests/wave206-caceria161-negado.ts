import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
/* Ley corregida de «en casa» (Oscar, paquete 2 de la casa, 2026-12-22):
   en casa = Bedroom, Living room, Shower y Hotel, más un lugar guardado
   llamado casa u home; fuera de casa = el resto de los lugares guardados.
   Esta prueba fijaba la ley anterior (casa = el lugar «home», el hotel
   fuera); la rama asesor/ontologia-v1 mueve la expectativa a la ley
   nueva, derivada del piso. Lo demás de la prueba no se toca. */
const HOME_LAW=new Set(["bedroom","living room","shower","hotel","casa","home"]);
const homeLaw=(ss:{place:string}[])=>ss.filter(x=>HOME_LAW.has((x.place??"").trim().toLowerCase())).length;
const awayLaw=(ss:{place:string}[])=>ss.filter(x=>(x.place??"").trim()!==""&&!HOME_LAW.has(x.place.trim().toLowerCase())).length;
let a=ask("¿Cuántas sesiones no fueron con Rosa?","es"); c("no con Rosa ES",/12 sesiones/.test(a.text)&&/fueron 4/.test(a.text),a.text.slice(0,130));
a=ask("How many sessions were not with Rosa?","en"); c("not with Rosa EN",/12 sessions/.test(a.text),a.text.slice(0,130));
a=ask("¿Cuántas no fueron en casa?","es"); c("no en casa",new RegExp(`${awayLaw(P.sessions)} sesiones`).test(a.text),a.text.slice(0,130));
a=ask("How many were not at home?","en"); c("not at home",new RegExp(`${awayLaw(P.sessions)} sessions`).test(a.text),a.text.slice(0,130));
a=ask("¿Cuántas fueron sin Marta?","es"); c("sin Marta",/5 sesiones/.test(a.text),a.text.slice(0,130));
a=ask("How many were without Marta?","en"); c("without Marta",/5 sessions/.test(a.text),a.text.slice(0,130));
a=ask("¿Cuántas fueron fuera de un hotel?","es"); c("fuera de hotel",/8 sesiones/.test(a.text),a.text.slice(0,130));
a=ask("How many were outside a hotel?","en"); c("outside hotel",/8 sessions/.test(a.text),a.text.slice(0,130));
a=ask("¿Qué mes no tuvo ninguna?","es"); c("mes vacío",/ningún mes vacío|Sin ninguna/.test(a.text),a.text.slice(0,130));
a=ask("What month had none?","en"); c("month none",/no empty month|With none/.test(a.text),a.text.slice(0,130));
a=ask("¿Qué lugar no aparece nunca?","es"); c("lugar nunca",/no aparece nunca/.test(a.text)&&/Bedroom/.test(a.text),a.text.slice(0,160));
a=ask("What place never appears?","en"); c("place never",/never appear/.test(a.text)&&/Bedroom/.test(a.text),a.text.slice(0,160));
/* Vecinos: lo afirmado sigue */
a=ask("¿Cuántas sesiones fueron con Rosa?","es"); c("con Rosa sigue",/4/.test(a.text)&&a.family==="L03",a.text.slice(0,110));
a=ask("¿Cuántas veces dormimos fuera de casa?","es"); c("fuera de casa 160 sigue",new RegExp(`Fueron ${awayLaw(P.sessions)} veces fuera de casa`).test(a.text),a.text.slice(0,110));
console.log(`wave206-caceria161-negado: ${b}/${n}`);
