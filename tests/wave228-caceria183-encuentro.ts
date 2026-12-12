import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuándo fue la escapada?","es"); c("escapada cuándo",/Escapada falsa/.test(a.text)&&/24 nov 2026/.test(a.text),a.text.slice(0,140));
a=ask("When was the getaway?","en"); c("getaway",/Escapada falsa/.test(a.text),a.text.slice(0,120));
a=ask("¿Con quién fue la escapada?","es"); c("escapada quién",/Rosa Ficticia/.test(a.text),a.text.slice(0,130));
a=ask("Who was the getaway with?","en"); c("getaway who",/Rosa Ficticia/.test(a.text),a.text.slice(0,120));
a=ask("¿Cuándo fue la cena larga?","es"); c("cena larga",/Cena larga falsa/.test(a.text)&&/28 nov 2026/.test(a.text),a.text.slice(0,140));
a=ask("When was the long dinner?","en"); c("long dinner",/Cena larga falsa/.test(a.text),a.text.slice(0,110));
a=ask("¿El viaje fue con Marta?","es"); c("viaje con Marta",/Viaje falso/.test(a.text)&&/Marta/.test(a.text),a.text.slice(0,140));
a=ask("Was the trip with Marta?","en"); c("trip Marta",/Viaje falso/.test(a.text)&&/Marta/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuántos viajes llevamos?","es"); c("cuántos viajes",/hay 1 encuentro/.test(a.text)&&/Viaje falso/.test(a.text),a.text.slice(0,140));
a=ask("How many trips have we taken?","en"); c("trips EN",/Viaje falso/.test(a.text),a.text.slice(0,110));
/* Firme */
a=ask("¿Qué encuentros hay guardados?","es"); c("censo sigue",/trae 3 encuentros/.test(a.text),a.text.slice(0,100));
console.log(`wave228-caceria183-encuentro: ${b}/${n}`);
