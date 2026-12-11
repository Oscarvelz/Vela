import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,lang:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:lang}},lang,TODAY);
for(const [q,l] of [["¿Y el tráfico?","es"],["And the traffic?","en"],["How was the game?","en"],["¿Y el volcán?","es"],["And the volcano?","en"]] as const){const a=ask(q,l);check(q+" fuera",a.status!=="answer",`${a.status} ${a.text}`);}
for(const [q,l] of [["Llevo toda la semana despertando antes de tiempo con la cabeza llena de cosas que no sé ordenar.","es"],["All week I have been waking early with my head full of things I cannot sort.","en"],["¿Me cuentas algo?","es"],["¿Qué viene ahora?","es"],["What comes next?","en"]] as const){const a=ask(q,l);check(q,a.status==="answer",`${a.status} ${a.text}`);}
console.log(`wave190-caceria147-ancla: ${breaks}/${total}`);
