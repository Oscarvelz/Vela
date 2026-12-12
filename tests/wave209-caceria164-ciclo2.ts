import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuántos días van del ciclo?","es"); c("días van ES",/Van 5 días|día 5/.test(a.text)&&a.family==="L08",a.text.slice(0,130));
a=ask("How many days into the cycle are we?","en"); c("days into EN",/day 5/.test(a.text),a.text.slice(0,130));
a=ask("¿Qué día empezó la última regla guardada?","es"); c("última regla ES",/25 nov 2026/.test(a.text),a.text.slice(0,130));
a=ask("What day did the last stored period start?","en"); c("last period EN",/Nov 25, 2026/.test(a.text),a.text.slice(0,130));
a=ask("¿Hay atraso?","es"); c("atraso ES",/No hay atraso/.test(a.text),a.text.slice(0,110));
a=ask("Is there a delay?","en"); c("delay EN",/not late/.test(a.text),a.text.slice(0,130));
a=ask("¿Cuándo se espera la próxima?","es"); c("próxima ES",/23 dic 2026/.test(a.text)&&/proyección/.test(a.text),a.text.slice(0,140));
a=ask("When is the next one expected?","en"); c("next EN",/Dec 23, 2026/.test(a.text)&&/projection/.test(a.text),a.text.slice(0,140));
a=ask("¿Cuántos inicios guarda el seguidor elegido?","es"); c("inicios ES",/guarda 5 inicios/.test(a.text),a.text.slice(0,130));
a=ask("How many starts does the chosen tracker hold?","en"); c("starts EN",/holds 5 starts/.test(a.text),a.text.slice(0,130));
/* Firmes */
a=ask("¿Cuándo abre la ventana fértil?","es"); c("fértil sigue",/ventana fértil/.test(a.text)&&a.family==="L08",a.text.slice(0,110));
a=ask("¿Cuántos seguidores hay?","es"); c("inventario cede",a.family!=="L08",a.family+" "+a.text.slice(0,80));
console.log(`wave209-caceria164-ciclo2: ${b}/${n}`);
