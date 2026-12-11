import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
for(const [q,l] of [["Estoy preocupada por el vuelo.","es"],["I am worried about the flight.","en"],["Estoy ansiosa por el banco.","es"]] as const){const a=ask(q,l);check(q,a.status==="answer",a.text);}
let a=ask("¿Cuándo sale mi vuelo?","es");check("vuelo dato fuera",a.status!=="answer",a.text);
a=ask("¿Y el examen?","es");check("examen sin ancla",a.status!=="answer",a.text);
console.log(`wave192-caceria149-preocupacion: ${breaks}/${total}`);
