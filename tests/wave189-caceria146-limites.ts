import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
for(const [q,l] of [["El diario me pesa hoy.","es"],["The journal feels heavy today.","en"],["Las sesiones no dicen todo.","es"],["Sessions do not say everything.","en"]] as const){const a=ask(q,l);check(q,a.status==="answer"&&!/fuera del espacio|outside the space|Base:|Basis:/.test(a.text),a.text);}
let a=ask("¿Cuántas sesiones hay?","es");check("dato",/16 sesiones/.test(a.text),a.text);
console.log(`wave189-caceria146-limites: ${breaks}/${total}`);
