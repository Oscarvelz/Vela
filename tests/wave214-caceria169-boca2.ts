import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("Did she come last time?","en"); c("come EN",/does not store that/.test(a.text)&&!/^Yes/.test(a.text),a.text.slice(0,140));
a=ask("¿Ella se vino la última vez?","es"); c("se vino ES",/no lo guarda el diario/.test(a.text),a.text.slice(0,140));
a=ask("How many times bareback so far?","en"); c("bareback",/11/.test(a.text)&&/10/.test(a.text),a.text.slice(0,140));
a=ask("¿Sin forro cuántas?","es"); c("sin forro",/Sin condón fueron 11/.test(a.text)&&/10/.test(a.text),a.text.slice(0,140));
a=ask("No glove, how many?","en"); c("no glove",/Without a condom there were 11/.test(a.text),a.text.slice(0,140));
a=ask("¿Anoche hubo algo?","es"); c("anoche ES",/Cena larga falsa/.test(a.text)&&/28 nov 2026/.test(a.text),a.text.slice(0,140));
a=ask("Did anything happen last night?","en"); c("anoche EN",/Cena larga falsa/.test(a.text),a.text.slice(0,140));
a=ask("¿Y en la cama?","es"); c("cama ES",/Ninguna sesión trae el cuarto/.test(a.text),a.text.slice(0,140));
a=ask("And in bed?","en"); c("bed EN",/No session carries the bedroom/.test(a.text),a.text.slice(0,140));
/* Firmes */
a=ask("¿Cuándo pisamos por última vez?","es"); c("pisar sigue",/27 nov 2026/.test(a.text),a.text.slice(0,100));
a=ask("When did we last hook up?","en"); c("hook up sigue",/Nov 27, 2026/.test(a.text),a.text.slice(0,100));
a=ask("¿A pelo cuántas van ya?","es"); c("a pelo",/10/.test(a.text),a.text.slice(0,120));
console.log(`wave214-caceria169-boca2: ${b}/${n}`);
