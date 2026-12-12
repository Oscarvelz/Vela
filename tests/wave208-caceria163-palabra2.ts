import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿En qué texto aparece puerto?","es"); c("aparece puerto ES",/Marta Inventada/.test(a.text)&&/puerto/.test(a.text),a.text.slice(0,140));
a=ask("In what text does puerto appear?","en"); c("aparece puerto EN",/Marta Inventada/.test(a.text),a.text.slice(0,140));
a=ask("¿Qué palabra se repite en lo mío?","es"); c("repite ES",/se repite/.test(a.text)&&/faro/.test(a.text),a.text.slice(0,140));
a=ask("What word repeats in mine?","en"); c("repite EN",/repeat/.test(a.text)&&/faro/.test(a.text),a.text.slice(0,140));
a=ask("¿Mi palabra aparece en lo de ella?","es"); c("mi palabra ES",!/palabra «aparece» aparece en 0/.test(a.text)&&/palabra/.test(a.text),a.text.slice(0,160));
a=ask("Does my word appear in hers?","en"); c("my word EN",a.family==="L16",a.text.slice(0,140));
/* Vecinos */
a=ask("¿Quién escribió «puerto»?","es"); c("puerto 162 sigue",/La escribió Marta Inventada/.test(a.text),a.text.slice(0,110));
a=ask("¿Quién escribió faro?","es"); c("faro sigue",/La escribió Yo Inventado/.test(a.text),a.text.slice(0,110));
console.log(`wave208-caceria163-palabra2: ${b}/${n}`);
