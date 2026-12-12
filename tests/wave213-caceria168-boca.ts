import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("How many times did we bang?","en"); c("bang",/16/.test(a.text)&&a.family!=="L20",a.text.slice(0,120));
a=ask("How many times did we do it raw?","en"); c("raw",/11 of 16/.test(a.text),a.text.slice(0,120));
a=ask("¿Cuántas veces tiramos sin gorrito?","es"); c("sin gorrito",/Sin condón fueron 11 de 16/.test(a.text),a.text.slice(0,120));
a=ask("When was the last fuck?","en"); c("last fuck",/Nov 27, 2026/.test(a.text)&&/Marta Inventada/.test(a.text),a.text.slice(0,130));
a=ask("Who did I screw last?","en"); c("screw last",/Marta Inventada/.test(a.text),a.text.slice(0,120));
a=ask("¿Y con gorrito?","es"); c("con gorrito",/Con condón fueron 5 de 16/.test(a.text),a.text.slice(0,120));
a=ask("And with a rubber?","en"); c("rubber",/With a condom there were 5 of 16/.test(a.text),a.text.slice(0,120));
a=ask("¿Ella qué nota me puso en el último polvo?","es"); c("nota último polvo",/un 5 en la nota general/.test(a.text),a.text.slice(0,140));
a=ask("What did she rate the last fuck?","en"); c("rate last",/rated you 5/.test(a.text),a.text.slice(0,140));
/* El tono: ninguna respuesta devuelve la palabra vulgar */
for (const [q,l] of [["How many times did we bang?","en"],["When was the last fuck?","en"],["¿Cuántas veces tiramos sin gorrito?","es"]] as const) { const r=ask(q,l); c("tono limpio "+q,!/bang|fuck|gorrito/.test(r.text),r.text.slice(0,80)); }
/* Firmes */
a=ask("¿Cuándo fue el último polvo?","es"); c("polvo sigue",/27 nov 2026/.test(a.text),a.text.slice(0,110));
a=ask("¿Cuántas veces soñamos?","es"); c("ausencia sigue",/ningún dial cuenta eso/.test(a.text),a.text.slice(0,110));
console.log(`wave213-caceria168-boca: ${b}/${n}`);
