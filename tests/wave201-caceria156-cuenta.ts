import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const absent:[string,"es"|"en"][]=[["¿Cuántas veces soñé con ella?","es"],["How many times did I dream about her?","en"],["¿Cuántas veces lloré?","es"],["How many times did I cry?","en"],["¿Cuántas veces dije su nombre?","es"],["How many times did I say her name?","en"],["¿Cuántas veces pensé en dejarlo todo?","es"],["How many times did I think about leaving everything?","en"],["¿Cuántas veces reí?","es"],["How many times did I laugh?","en"],["¿Cuántas veces la extrañé?","es"]];
for(const [q,l] of absent){const a=ask(q,l);c(q,/no lo guarda|does not store/.test(a.text),`${a.family} :: ${a.text.slice(0,110)}`);}
/* El total y los alcances siguen */
let a=ask("¿Cuántas veces nos vimos?","es"); c("vernos total",/Fueron 16 veces/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántas veces fuimos al hotel?","es"); c("hotel alcance",/8 veces en hotel/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántas sesiones hay?","es"); c("censo",a.family==="L01"&&/16/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántas veces fingí estar bien?","es"); c("fingí sigue honesto",/no lo guarda|does not store|no guarda el diario/.test(a.text),a.text.slice(0,100));
console.log(`wave201-caceria156-cuenta: ${b}/${n}`);
