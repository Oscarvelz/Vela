import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
let a=ask("¿Qué dice la nota de septiembre?","es"); c("nota sept",/La nota menciona el faro dos veces/.test(a.text),a.text.slice(0,150));
a=ask("What does the September note say?","en"); c("sept note",/La nota menciona el faro dos veces/.test(a.text),a.text.slice(0,150));
a=ask("¿Qué apunté la primera vez?","es"); c("apunté primera",/La palabra clave es faro/.test(a.text)&&/3 ago 2026/.test(a.text),a.text.slice(0,150));
a=ask("What did I jot down the first time?","en"); c("jot first",/La palabra clave es faro/.test(a.text),a.text.slice(0,150));
a=ask("¿Qué palabra dejé en mi nota?","es"); c("palabra dejé",a.family==="L16"&&/faro/.test(a.text),a.text.slice(0,150));
a=ask("Where is what she wrote?","en"); c("where she wrote",/Su palabra clave es puerto/.test(a.text),a.text.slice(0,150));
a=ask("¿Dónde está lo que ella escribió?","es"); c("dónde ella",/Su palabra clave es puerto/.test(a.text),a.text.slice(0,130));
/* Firmes */
a=ask("¿Qué dice lo último que escribí?","es"); c("último sigue",a.family==="L16",a.text.slice(0,80));
a=ask("¿Ella escribió algo bonito?","es"); c("bonito sigue",/Su palabra clave es puerto/.test(a.text),a.text.slice(0,100));
console.log(`wave224-caceria179-notas: ${b}/${n}`);
