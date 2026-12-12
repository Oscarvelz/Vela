import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuántas en total?","es"); c("total ES",/16 sesiones/.test(a.text),a.text.slice(0,100));
a=ask("How many in total?","en"); c("total EN",/16 sessions/.test(a.text),a.text.slice(0,100));
a=ask("¿Y sin nada?","es"); c("sin nada ES",/Sin ningún método fueron 10 de 16/.test(a.text),a.text.slice(0,110));
a=ask("And without anything?","en"); c("sin nada EN",/no method at all there were 10 of 16/.test(a.text),a.text.slice(0,110));
a=ask("¿Y en hotel cuántas?","es"); c("hotel ES",/En hotel fueron 8 de 16/.test(a.text),a.text.slice(0,110));
a=ask("And at a hotel, how many?","en"); c("hotel EN",/At a hotel there were 8 of 16/.test(a.text),a.text.slice(0,110));
a=ask("¿Y la primera?","es"); c("primera ES",/3 ago 2026/.test(a.text)&&/Marta Inventada/.test(a.text),a.text.slice(0,120));
a=ask("And the first one?","en"); c("primera EN",/Aug 3, 2026/.test(a.text),a.text.slice(0,120));
/* La frontera honesta de «¿y ella?» se queda */
a=ask("¿Y ella?","es"); c("ella frontera",a.family==="L20",a.family+" "+a.text.slice(0,60));
a=ask("And her?","en"); c("her frontier",a.family==="L20",a.family);
/* Firmes */
a=ask("¿La última cuándo?","es"); c("última sigue",/27 nov 2026/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántas sesiones hay en total en el diario?","es"); c("total largo sigue",/16/.test(a.text),a.text.slice(0,100));
console.log(`wave215-caceria170-fragmento: ${b}/${n}`);
