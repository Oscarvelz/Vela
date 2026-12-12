import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuándo toca la próxima prueba?","es"); c("toca prueba",/no guarda un horario/.test(a.text)&&/3 dichas en 2 eventos/.test(a.text),a.text.slice(0,160));
a=ask("When is the next test due?","en"); c("test due",/no schedule/.test(a.text),a.text.slice(0,140));
a=ask("¿Ya toca hacernos la prueba?","es"); c("ya toca",/no guarda un horario/.test(a.text),a.text.slice(0,140));
a=ask("Is it time for a test yet?","en"); c("time yet",/no schedule/.test(a.text),a.text.slice(0,140));
a=ask("¿Cuánto falta para que le baje?","es"); c("falta baje",/faltan 24 días/.test(a.text)&&/23 dic 2026/.test(a.text),a.text.slice(0,150));
a=ask("How long until her period?","en"); c("until period",/24 days/.test(a.text)&&/Dec 23, 2026/.test(a.text),a.text.slice(0,150));
a=ask("¿Falta mucho para el cumple de Marta?","es"); c("falta cumple",/faltan 3 días/.test(a.text)&&/2 dic 2026/.test(a.text)&&/30 años/.test(a.text),a.text.slice(0,160));
a=ask("¿Qué viene ahora en el ciclo?","es"); c("viene ciclo",/4 dic 2026/.test(a.text)&&/9 dic 2026/.test(a.text),a.text.slice(0,170));
a=ask("What comes next in the cycle?","en"); c("comes next",/Dec 4, 2026/.test(a.text),a.text.slice(0,150));
/* Firme */
a=ask("¿Cuándo es nuestro aniversario?","es"); c("aniversario sigue",/30 nov 2026/.test(a.text),a.text.slice(0,110));
console.log(`wave220-caceria175-viene: ${b}/${n}`);
