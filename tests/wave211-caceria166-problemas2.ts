import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Alguna vez hubo sangrado?","es"); c("sangrado ES",/^No:/.test(a.text),a.text.slice(0,120));
a=ask("Was there ever bleeding?","en"); c("bleeding EN",/^No:/.test(a.text),a.text.slice(0,120));
a=ask("¿Qué problemas hay guardados?","es"); c("problemas ES",/cansancio 3/.test(a.text)&&/dolor 2/.test(a.text)&&/estrés 1/.test(a.text)&&/11 sesiones sin/.test(a.text),a.text.slice(0,160));
a=ask("What problems are stored?","en"); c("problems EN",/fatigue 3/.test(a.text)&&/pain 2/.test(a.text)&&/11 sessions with no problem/.test(a.text),a.text.slice(0,160));
a=ask("¿Cuántas dolieron de verdad?","es"); c("dolieron ES",/2 sesiones/.test(a.text),a.text.slice(0,120));
a=ask("How many really hurt?","en"); c("hurt EN",/2 sessions/.test(a.text),a.text.slice(0,120));
a=ask("¿El cansancio con quién fue?","es"); c("cansancio quién ES",/Marta Inventada/.test(a.text)&&/Rosa Ficticia/.test(a.text),a.text.slice(0,160));
a=ask("Who was the tiredness with?","en"); c("tiredness who EN",/Marta Inventada/.test(a.text)&&/Rosa Ficticia/.test(a.text),a.text.slice(0,160));
/* Firmes */
a=ask("¿Cuántas no tuvieron ningún problema?","es"); c("sin problema sigue",/11 sesiones sin ningún problema/.test(a.text),a.text.slice(0,110));
a=ask("¿Qué problema se repite más?","es"); c("repite sigue",/cansancio, con 3/.test(a.text),a.text.slice(0,110));
a=ask("¿Qué mes tuvo más dolor?","es"); c("mes dolor sigue",/con dolor/.test(a.text),a.text.slice(0,110));
console.log(`wave211-caceria166-problemas2: ${b}/${n}`);
