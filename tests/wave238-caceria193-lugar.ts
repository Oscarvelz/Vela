import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...P,settings:{...P.settings,language:l}},l,TODAY);
/* Ley corregida de «en casa» (Oscar, paquete 2 de la casa, 2026-12-22):
   en casa = Bedroom, Living room, Shower y Hotel, más un lugar guardado
   llamado casa u home; fuera de casa = el resto de los lugares guardados.
   Esta prueba fijaba la ley anterior (casa = el lugar «home», el hotel
   fuera); la rama asesor/ontologia-v1 mueve la expectativa a la ley
   nueva, derivada del piso. Lo demás de la prueba no se toca. */
const HOME_LAW=new Set(["bedroom","living room","shower","hotel","casa","home"]);
const homeLaw=(ss:{place:string}[])=>ss.filter(x=>HOME_LAW.has((x.place??"").trim().toLowerCase())).length;
const awayLaw=(ss:{place:string}[])=>ss.filter(x=>(x.place??"").trim()!==""&&!HOME_LAW.has(x.place.trim().toLowerCase())).length;
let a=ask("¿Qué lugares hay guardados?","es"); c("lugares",/hotel, 8/.test(a.text)&&/home, 8/.test(a.text),a.text.slice(0,180));
a=ask("What places are stored?","en"); c("places",/hotel, 8/.test(a.text),a.text.slice(0,150));
a=ask("¿Siempre en los mismos sitios?","es"); c("mismos",/solo aparecen 2 lugares/.test(a.text),a.text.slice(0,180));
a=ask("Always in the same places?","en"); c("same",/only 2 places appear/.test(a.text),a.text.slice(0,180));
a=ask("¿Alguna vez en un sitio raro?","es"); c("raro",/no si fue raro/.test(a.text),a.text.slice(0,200));
a=ask("Ever in an unusual place?","en"); c("unusual",/not whether it was unusual/.test(a.text),a.text.slice(0,200));
a=ask("¿Y la última dónde fue?","es"); c("última dónde",/La última fue en hotel/.test(a.text),a.text.slice(0,150));
a=ask("And the last one, where was it?","en"); c("last where",/was at hotel/.test(a.text),a.text.slice(0,150));
a=ask("¿Dónde fue la más larga?","es"); c("larga dónde",/La más larga fue en home/.test(a.text),a.text.slice(0,180));
a=ask("Where was the longest one?","en"); c("longest where",/was at home/.test(a.text),a.text.slice(0,180));
a=ask("¿Cuántas fueron fuera?","es"); c("fuera",new RegExp(`Fuera de casa fueron ${awayLaw(P.sessions)} de 16`).test(a.text),a.text.slice(0,150));
a=ask("How many were out?","en"); c("out",new RegExp(`${awayLaw(P.sessions)} of 16 were away from home`).test(a.text),a.text.slice(0,150));
console.log(`wave238-caceria193-lugar: ${b}/${n}`);
