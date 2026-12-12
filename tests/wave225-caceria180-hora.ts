import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuántas fueron de día?","es"); c("de día",/fueron 4 de 16/.test(a.text),a.text.slice(0,120));
a=ask("How many were during the day?","en"); c("day EN",/there were 4 of 16/.test(a.text),a.text.slice(0,120));
a=ask("¿La última fue de noche?","es"); c("última noche",/Sí: la última/.test(a.text)&&/22:30/.test(a.text),a.text.slice(0,140));
a=ask("Was the last one at night?","en"); c("last night EN",/Yes: the last one/.test(a.text),a.text.slice(0,130));
a=ask("¿Y de madrugada alguna?","es"); c("madrugada",/fueron 0 de 16/.test(a.text),a.text.slice(0,120));
a=ask("Any in the small hours?","en"); c("small hours",/there were 0 of 16/.test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas caen en fin de semana?","es"); c("finde",/caen 3 de 16/.test(a.text),a.text.slice(0,110));
a=ask("How many fall on weekends?","en"); c("weekends",/fall 3 of 16/.test(a.text),a.text.slice(0,110));
a=ask("¿Y entre semana?","es"); c("entre semana",/fueron 13 de 16/.test(a.text),a.text.slice(0,110));
a=ask("And on weekdays?","en"); c("weekdays",/there were 13 of 16/.test(a.text),a.text.slice(0,110));
/* Firme */
a=ask("¿A qué hora solemos?","es"); c("hora usual sigue",/desde las 18: 12 de 16/.test(a.text),a.text.slice(0,110));
console.log(`wave225-caceria180-hora: ${b}/${n}`);
