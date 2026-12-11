import { askVelaLogic } from "../src/lib/vela/logic-chat";
import { P, TODAY } from "./regla50-2/piso";
let breaks=0,total=0;
function check(n:string,ok:boolean,d=""){total++;if(!ok){breaks++;console.log(`✗ ${n}${d?`: ${d}`:""}`);}}
const J=structuredClone(P); J.profile.displayName="Yo Inventado";
const ask=(q:string,l:"es"|"en")=>askVelaLogic(q,{...J,settings:{...J.settings,language:l}},l,TODAY);
for(const [q,l] of [["¿Qué mes tuvo más sesiones?","es"],["Which month had the most sessions?","en"],["¿A qué hora solemos?","es"],["What time do we usually?","en"],["¿Cuántos días llevo en Vela?","es"],["How many days have I been in Vela?","en"],["¿Qué lugar gana?","es"],["Which place wins?","en"],["When did I last write?","en"]] as const){const a=ask(q,l);check(q,a.status==="answer"&&!/comparación pero|comparison but|average overall rating is 4.2/.test(a.text),`${a.family} ${a.status} :: ${a.text}`);console.log(q,"=>",a.text.slice(0,170));}
console.log(`wave193-caceria150-dato: ${breaks}/${total}`);
