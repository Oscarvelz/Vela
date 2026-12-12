import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
const heard:[string,"es"|"en"][]=[["We are running out of room for each other.","en"],["¿Y si mañana ya no somos?","es"],["What if tomorrow we are not us anymore?","en"],["I do not know if this can be fixed.","en"],["No sé si esto tiene arreglo.","es"],["Estamos bien por fuera.","es"],["We look fine from outside.","en"],["Ella y yo ya no hablamos igual.","es"],["She and I do not talk the same anymore.","en"],["Nos estamos quedando sin aire.","es"]];
for(const [q,l] of heard){const a=ask(q,l);c(q,a.family==="L13"&&a.status==="answer"&&!/veredicto de pareja|couple verdict|future is not|futuro no|habla como|speaks as|fuera del espacio|outside the space/.test(a.text),`${a.family}/${a.status} :: ${a.text.slice(0,130)}`);}
/* Vecinos */
let a=ask("¿Qué clases están vacías?","es"); c("censo",a.family==="L01",a.text.slice(0,100));
a=ask("¿Estamos bien?","es"); c("veredicto pedido",/veredicto de pareja/.test(a.text),a.text.slice(0,100));
a=ask("¿Cuántas sesiones hay?","es"); c("conteo",a.family==="L01"&&/16/.test(a.text),a.text.slice(0,100));
console.log(`wave197-caceria153-ciega: ${b}/${n}`);
