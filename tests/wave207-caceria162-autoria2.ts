import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Quién escribió «puerto»?","es"); c("puerto ES",/La escribió Marta Inventada/.test(a.text),a.text.slice(0,130));
a=ask("Who wrote puerto?","en"); c("puerto EN",/Marta Inventada wrote it/.test(a.text),a.text.slice(0,130));
a=ask("Who has written more, her or me?","en"); c("comparación EN",/wrote more/.test(a.text),a.text.slice(0,130));
a=ask("¿Quién ha escrito más, ella o yo?","es"); c("comparación ES",/escribió más/.test(a.text),a.text.slice(0,130));
a=ask("¿Qué escribió Marta la primera vez?","es"); c("primera Marta",/La primera vez/.test(a.text)&&/puerto/.test(a.text),a.text.slice(0,150));
a=ask("What did I write the first time?","en"); c("primera yo",/The first time/.test(a.text)&&/faro/.test(a.text),a.text.slice(0,150));
a=ask("¿Cuántas palabras escribió Marta?","es"); c("palabras Marta",/5 palabras en 1 texto/.test(a.text),a.text.slice(0,130));
a=ask("How many words did Marta write?","en"); c("words Marta",/5 words in 1 text/.test(a.text),a.text.slice(0,130));
/* Vecinos */
a=ask("¿Qué escribió Marta la última vez?","es"); c("última Marta sigue",/última voz/.test(a.text),a.text.slice(0,110));
a=ask("¿Quién escribió «faro»?","es"); c("faro dueño",/La escribió Yo Inventado/.test(a.text),a.text.slice(0,110));
console.log(`wave207-caceria162-autoria2: ${b}/${n}`);
