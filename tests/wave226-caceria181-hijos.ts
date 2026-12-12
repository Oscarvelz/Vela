import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("When was my daughter born?","en"); c("daughter born",/Hija Inventada/.test(a.text)&&/2018/.test(a.text),a.text.slice(0,130));
a=ask("What is my son called?","en"); c("son called",/Hijo Inventado/.test(a.text),a.text.slice(0,130));
a=ask("How old is my daughter?","en"); c("daughter age",/7 years old/.test(a.text),a.text.slice(0,120));
a=ask("How old is my son?","en"); c("son age",/6 years old/.test(a.text),a.text.slice(0,120));
a=ask("¿Quién es la mayor?","es"); c("mayor",/Hija Inventada/.test(a.text),a.text.slice(0,120));
a=ask("Who is the eldest?","en"); c("eldest",/Hija Inventada/.test(a.text),a.text.slice(0,120));
a=ask("¿Los niños salen en el diario?","es"); c("salen",/guarda 2 hijos/.test(a.text),a.text.slice(0,140));
a=ask("Do the kids show up in the journal?","en"); c("show up",/stores 2 children/.test(a.text),a.text.slice(0,140));
/* Firmes */
a=ask("¿Cuándo nació mi hija?","es"); c("hija sigue",/Hija Inventada/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántos hijos tengo?","es"); c("cuántos sigue",/trae 2 hijos/.test(a.text),a.text.slice(0,90));
console.log(`wave226-caceria181-hijos: ${b}/${n}`);
