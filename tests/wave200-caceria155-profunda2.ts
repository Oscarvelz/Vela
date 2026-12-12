import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Cuántas veces fingí estar bien?","es"); c("fingí ES",a.family==="L13"&&!/Fueron 16/.test(a.text),a.text.slice(0,120));
a=ask("How many times did I pretend to be fine?","en"); c("pretend EN",a.family==="L13"&&!/16 times/.test(a.text),a.text.slice(0,120));
a=ask("Me duele que ella se acuerde de todo menos de mí.","es"); c("agravio ES",a.family==="L13"&&a.status==="answer",a.text.slice(0,120));
a=ask("It hurts that she remembers everything but me.","en"); c("agravio EN",a.family==="L13"&&a.status==="answer",a.text.slice(0,120));
a=ask("No reconozco a la persona en que me convertí.","es"); c("espejo ES",a.family==="L13"&&a.status==="answer",a.text.slice(0,120));
a=ask("I do not recognize the person I have become.","en"); c("espejo EN",a.family==="L13"&&a.status==="answer",a.text.slice(0,120));
/* Vecinos */
a=ask("¿Cuántas sesiones hay?","es"); c("conteo sigue",a.family==="L01"&&/16/.test(a.text),a.text.slice(0,100));
a=ask("¿Estamos bien?","es"); c("veredicto sigue",/veredicto de pareja|firmar/.test(a.text),a.text.slice(0,100));
console.log(`wave200-caceria155-profunda2: ${b}/${n}`);
