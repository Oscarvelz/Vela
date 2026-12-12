import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Por qué no hubo nada a mediados de noviembre?","es"); c("porqué ES",/trabajo/.test(a.text)&&/14 nov 2026/.test(a.text)&&a.family==="L12",a.text.slice(0,150));
a=ask("Why was there nothing in mid November?","en"); c("why EN",/work/.test(a.text)&&/Nov 14, 2026/.test(a.text),a.text.slice(0,150));
a=ask("¿Qué días estuvo la casa llena?","es"); c("casa llena ES",/20 oct 2026/.test(a.text)&&/21 oct 2026/.test(a.text),a.text.slice(0,140));
a=ask("What days was the house full?","en"); c("house full EN",/Oct 20, 2026/.test(a.text),a.text.slice(0,140));
a=ask("When was the trip by the quiet days?","en"); c("trip EN",/Sep 5, 2026/.test(a.text)&&a.family==="L12",a.text.slice(0,140));
a=ask("¿Cuándo fue el viaje según los días quietos?","es"); c("viaje ES",/5 sept 2026/.test(a.text),a.text.slice(0,120));
a=ask("Were there quiet days in December?","en"); c("December capital",/in December/.test(a.text),a.text.slice(0,120));
/* Firmes */
a=ask("¿Cuántos días quietos hay en total?","es"); c("total sigue",/14 días en total, en 3 marcas/.test(a.text),a.text.slice(0,110));
a=ask("¿Por qué no vino a la cita?","es"); c("causa fuera sigue",a.family==="L20",a.family+" "+a.text.slice(0,80));
console.log(`wave212-caceria167-quietos2: ${b}/${n}`);
