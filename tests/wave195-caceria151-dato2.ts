import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let b=0,n=0; const c=(s:string,o:boolean,d="")=>{n++;if(!o){b++;console.log("✗",s,d);}};
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
for(const [q,l] of [["¿Cuál fue el mes más flojo?","es"],["Which was the quietest month?","en"],["¿Qué día del mes se repite?","es"],["What day of the month repeats?","en"],["¿Cuántas semanas sin nada?","es"],["How many weeks with nothing?","en"],["¿Cuántas notas tengo?","es"],["How many notes do I have?","en"]] as const){const a=ask(q,l);c(q,a.status==="answer",`${a.family} ${a.status} ${a.text}`);console.log(q,"=>",a.text.slice(0,190));}
console.log(`wave195-caceria151-dato2: ${b}/${n}`);
