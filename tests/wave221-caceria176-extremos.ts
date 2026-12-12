import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Y la más cortita?","es"); c("cortita",/20 minutos/.test(a.text),a.text.slice(0,120));
a=ask("And the shortest one?","en"); c("shortest",/20 minutes/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuánto suman todas en tiempo?","es"); c("suman",/560 minutos/.test(a.text),a.text.slice(0,110));
a=ask("¿Alguna vez pasamos la hora?","es"); c("umbral ES",/ninguna pasó de la hora/.test(a.text)&&/60 minutos/.test(a.text),a.text.slice(0,130));
a=ask("Did we ever go over an hour?","en"); c("umbral EN",/none went over an hour/.test(a.text),a.text.slice(0,120));
a=ask("¿De la primera a la última cuánto pasó?","es"); c("arco ES",/116 días/.test(a.text),a.text.slice(0,140));
a=ask("How long from the first to the last?","en"); c("arco EN",/116 days/.test(a.text),a.text.slice(0,130));
a=ask("¿Cuál fue la maratón?","es"); c("maratón",/60 minutos/.test(a.text)&&/4 sept 2026/.test(a.text),a.text.slice(0,130));
a=ask("Which one was the marathon?","en"); c("marathon",/60 minutes/.test(a.text),a.text.slice(0,120));
/* Vecino firme */
a=ask("¿Cuál fue la más larga de todas?","es"); c("larga sigue",/60 minutos/.test(a.text),a.text.slice(0,110));
console.log(`wave221-caceria176-extremos: ${b}/${n}`);
